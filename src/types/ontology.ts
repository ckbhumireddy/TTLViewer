export interface OntologyClass {
  uri: string;
  label: string;
  comment: string;
  superClasses: string[];       // URIs of parent classes (rdfs:subClassOf)
  equivalentClasses: string[];  // URIs of equivalent classes (owl:equivalentClass)
  datatypeProperties: OntologyDatatypeProperty[];
  isRoot: boolean;              // true if no superclass within the ontology
  derivedFrom?: string;         // prov:wasDerivedFrom target URI
}

export interface OntologyObjectProperty {
  uri: string;
  label: string;
  domain: string;   // class URI
  range: string;    // class URI
}

export interface OntologyDatatypeProperty {
  uri: string;
  label: string;
  range: string;    // datatype URI (e.g. xsd:string)
}

export interface OntologyStats {
  tripleCount: number;
  classCount: number;
  objectPropertyCount: number;
  datatypePropertyCount: number;
  namespaces: string[];
}

export interface OntologyModel {
  classes: Map<string, OntologyClass>;
  objectProperties: OntologyObjectProperty[];
  stats: OntologyStats;
  prefixes: Record<string, string>;
}

export interface VisNode {
  id: string;
  label: string;
  color: {
    background: string;
    border: string;
    highlight: { background: string; border: string };
  };
  font: { size: number; color: string; bold?: boolean | { color: string } };
  size: number;
  shape: string;
  borderWidth: number;
  title?: string;
}

export interface VisEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  color: { color: string; highlight: string };
  arrows: { to: { enabled: boolean; scaleFactor?: number } };
  dashes?: boolean;
  width?: number;
  font?: { size: number; color: string; strokeWidth: number; strokeColor: string };
}

export interface VisGraphData {
  nodes: VisNode[];
  edges: VisEdge[];
}
