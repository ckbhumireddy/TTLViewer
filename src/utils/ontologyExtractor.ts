import type { Quad } from 'n3';
import type {
  OntologyModel,
  OntologyClass,
  OntologyObjectProperty,
  OntologyDatatypeProperty,
  OntologyStats,
} from '../types/ontology';
import { RDF, RDFS, OWL, XSD, PROV } from '../constants/namespaces';
import { getLocalName } from './labelUtils';

const EXCLUDED_NAMESPACES = [
  RDF.prefix,
  RDFS.prefix,
  OWL.prefix,
  XSD.prefix,
  'http://www.w3.org/XML/1998/namespace',
];

/** Built-in metaclasses that indicate explicit class/property declarations */
const META_TYPES = new Set<string>([
  RDFS.Class,
  OWL.Class,
  OWL.ObjectProperty,
  OWL.DatatypeProperty,
  OWL.Ontology,
  OWL.NamedIndividual,
  OWL.FunctionalProperty,
  OWL.InverseFunctionalProperty,
  OWL.TransitiveProperty,
  OWL.SymmetricProperty,
  RDF.Property,
]);

function isUserClass(uri: string): boolean {
  return !EXCLUDED_NAMESPACES.some((ns) => uri.startsWith(ns));
}

function ensureClass(classes: Map<string, OntologyClass>, uri: string): OntologyClass {
  let cls = classes.get(uri);
  if (!cls) {
    cls = {
      uri,
      label: getLocalName(uri),
      comment: '',
      superClasses: [],
      equivalentClasses: [],
      datatypeProperties: [],
      isRoot: true,
    };
    classes.set(uri, cls);
  }
  return cls;
}

/**
 * Extract an OntologyModel from parsed quads.
 * Two-pass approach:
 *   1) Identify classes and properties by rdf:type
 *   2) Populate relationships, labels, comments
 */
export function extractOntology(
  quads: Quad[],
  prefixes: Record<string, string>
): OntologyModel {
  const classes = new Map<string, OntologyClass>();
  const objectProperties: OntologyObjectProperty[] = [];
  const objectPropertyMap = new Map<
    string,
    { uri: string; label: string; domain: string; range: string }
  >();
  const datatypePropertyMap = new Map<
    string,
    { uri: string; label: string; domain: string; range: string }
  >();
  const namespaceSet = new Set<string>();

  // Track instance-of relationships for the detail panel
  const instanceTypes = new Map<string, string[]>(); // instance URI -> class URIs

  // Pass 1: Identify classes and property declarations
  for (const quad of quads) {
    const subj = quad.subject.value;
    const pred = quad.predicate.value;
    const obj = quad.object.value;

    // Collect namespaces
    collectNamespace(subj, namespaceSet);
    collectNamespace(obj, namespaceSet);

    if (pred === RDF.type) {
      if ((obj === RDFS.Class || obj === OWL.Class) && isUserClass(subj)) {
        // Explicitly declared class
        ensureClass(classes, subj);
      } else if (obj === OWL.ObjectProperty) {
        if (!objectPropertyMap.has(subj)) {
          objectPropertyMap.set(subj, {
            uri: subj,
            label: getLocalName(subj),
            domain: '',
            range: '',
          });
        }
      } else if (obj === OWL.DatatypeProperty || obj === RDF.Property) {
        if (!datatypePropertyMap.has(subj)) {
          datatypePropertyMap.set(subj, {
            uri: subj,
            label: getLocalName(subj),
            domain: '',
            range: '',
          });
        }
      } else if (isUserClass(obj) && !META_TYPES.has(obj)) {
        // Implicit class: something is typed as this class (e.g. "X a hobbit:Benchmark")
        ensureClass(classes, obj);
        // Track instance relationship
        if (isUserClass(subj)) {
          if (!instanceTypes.has(subj)) instanceTypes.set(subj, []);
          instanceTypes.get(subj)!.push(obj);
        }
      }
    }
  }

  // Pass 2: Populate relationships, labels, comments, domains, ranges
  for (const quad of quads) {
    const subj = quad.subject.value;
    const pred = quad.predicate.value;
    const obj = quad.object.value;

    // subClassOf
    if (pred === RDFS.subClassOf && isUserClass(subj) && isUserClass(obj)) {
      const childClass = ensureClass(classes, subj);
      ensureClass(classes, obj);
      if (!childClass.superClasses.includes(obj)) {
        childClass.superClasses.push(obj);
      }
    }

    // equivalentClass
    if (pred === OWL.equivalentClass && isUserClass(subj) && isUserClass(obj)) {
      const cls1 = ensureClass(classes, subj);
      const cls2 = ensureClass(classes, obj);
      if (!cls1.equivalentClasses.includes(obj)) {
        cls1.equivalentClasses.push(obj);
      }
      if (!cls2.equivalentClasses.includes(subj)) {
        cls2.equivalentClasses.push(subj);
      }
    }

    // Labels
    if (pred === RDFS.label) {
      const cls = classes.get(subj);
      if (cls) cls.label = obj;

      const op = objectPropertyMap.get(subj);
      if (op) op.label = obj;

      const dp = datatypePropertyMap.get(subj);
      if (dp) dp.label = obj;
    }

    // Comments
    if (pred === RDFS.comment) {
      const cls = classes.get(subj);
      if (cls) cls.comment = obj;
    }

    // prov:wasDerivedFrom
    if (pred === PROV.wasDerivedFrom) {
      const cls = classes.get(subj);
      if (cls) cls.derivedFrom = obj;
    }

    // Domain / Range for object properties
    if (pred === RDFS.domain) {
      const op = objectPropertyMap.get(subj);
      if (op) op.domain = obj;
      const dp = datatypePropertyMap.get(subj);
      if (dp) dp.domain = obj;
    }
    if (pred === RDFS.range) {
      const op = objectPropertyMap.get(subj);
      if (op) op.range = obj;
      const dp = datatypePropertyMap.get(subj);
      if (dp) dp.range = obj;
    }
  }

  // Pass 3: Infer object properties from instance-level relationships.
  // When instance A (of class X) has a predicate pointing to instance B (of class Y),
  // infer an object property from class X to class Y.
  const inferredObjProps = new Set<string>(); // "pred|domain|range" dedup key
  for (const quad of quads) {
    const subj = quad.subject.value;
    const pred = quad.predicate.value;
    const obj = quad.object.value;

    if (pred === RDF.type || pred === RDFS.label || pred === RDFS.comment ||
        pred === RDFS.subClassOf || pred === RDFS.domain || pred === RDFS.range ||
        pred === OWL.equivalentClass) {
      continue;
    }

    const subjTypes = instanceTypes.get(subj);
    const objTypes = instanceTypes.get(obj);

    if (subjTypes && objTypes && isUserClass(pred)) {
      for (const domainClass of subjTypes) {
        for (const rangeClass of objTypes) {
          const key = `${pred}|${domainClass}|${rangeClass}`;
          if (!inferredObjProps.has(key) && domainClass !== rangeClass) {
            inferredObjProps.add(key);
            // Add to objectPropertyMap if not already declared
            if (!objectPropertyMap.has(pred)) {
              objectPropertyMap.set(pred, {
                uri: pred,
                label: getLocalName(pred),
                domain: domainClass,
                range: rangeClass,
              });
            }
          }
        }
      }
    }
  }

  // Mark root classes (no superclass within the ontology)
  for (const cls of classes.values()) {
    cls.isRoot = cls.superClasses.length === 0;
  }

  // Assign datatype properties to their domain classes
  for (const dp of datatypePropertyMap.values()) {
    if (dp.domain && classes.has(dp.domain)) {
      const cls = classes.get(dp.domain)!;
      const dtProp: OntologyDatatypeProperty = {
        uri: dp.uri,
        label: dp.label,
        range: dp.range,
      };
      cls.datatypeProperties.push(dtProp);
    }
  }

  // Build object properties list (only those with valid domain/range classes)
  for (const op of objectPropertyMap.values()) {
    if (op.domain && op.range) {
      // Ensure domain and range classes exist (implicit classes)
      if (isUserClass(op.domain)) ensureClass(classes, op.domain);
      if (isUserClass(op.range)) ensureClass(classes, op.range);

      objectProperties.push({
        uri: op.uri,
        label: op.label,
        domain: op.domain,
        range: op.range,
      });
    }
  }

  // Filter out RDF/RDFS/OWL namespaces from collected namespaces
  const userNamespaces = Array.from(namespaceSet).filter(
    (ns) => !EXCLUDED_NAMESPACES.some((excluded) => ns.startsWith(excluded))
  );

  const stats: OntologyStats = {
    tripleCount: quads.length,
    classCount: classes.size,
    objectPropertyCount: objectProperties.length,
    datatypePropertyCount: datatypePropertyMap.size,
    namespaces: userNamespaces,
  };

  return { classes, objectProperties, stats, prefixes };
}

function collectNamespace(uri: string, set: Set<string>): void {
  const hashIndex = uri.lastIndexOf('#');
  if (hashIndex !== -1) {
    set.add(uri.slice(0, hashIndex + 1));
    return;
  }
  const slashIndex = uri.lastIndexOf('/');
  if (slashIndex !== -1) {
    set.add(uri.slice(0, slashIndex + 1));
  }
}
