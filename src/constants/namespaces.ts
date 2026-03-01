export const RDF = {
  prefix: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#',
  type: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type',
  Property: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#Property',
} as const;

export const RDFS = {
  prefix: 'http://www.w3.org/2000/01/rdf-schema#',
  Class: 'http://www.w3.org/2000/01/rdf-schema#Class',
  subClassOf: 'http://www.w3.org/2000/01/rdf-schema#subClassOf',
  label: 'http://www.w3.org/2000/01/rdf-schema#label',
  comment: 'http://www.w3.org/2000/01/rdf-schema#comment',
  domain: 'http://www.w3.org/2000/01/rdf-schema#domain',
  range: 'http://www.w3.org/2000/01/rdf-schema#range',
} as const;

export const OWL = {
  prefix: 'http://www.w3.org/2002/07/owl#',
  Class: 'http://www.w3.org/2002/07/owl#Class',
  ObjectProperty: 'http://www.w3.org/2002/07/owl#ObjectProperty',
  DatatypeProperty: 'http://www.w3.org/2002/07/owl#DatatypeProperty',
  equivalentClass: 'http://www.w3.org/2002/07/owl#equivalentClass',
  Ontology: 'http://www.w3.org/2002/07/owl#Ontology',
  NamedIndividual: 'http://www.w3.org/2002/07/owl#NamedIndividual',
  FunctionalProperty: 'http://www.w3.org/2002/07/owl#FunctionalProperty',
  InverseFunctionalProperty: 'http://www.w3.org/2002/07/owl#InverseFunctionalProperty',
  TransitiveProperty: 'http://www.w3.org/2002/07/owl#TransitiveProperty',
  SymmetricProperty: 'http://www.w3.org/2002/07/owl#SymmetricProperty',
} as const;

export const XSD = {
  prefix: 'http://www.w3.org/2001/XMLSchema#',
} as const;

export const PROV = {
  prefix: 'http://www.w3.org/ns/prov#',
  wasDerivedFrom: 'http://www.w3.org/ns/prov#wasDerivedFrom',
} as const;
