import { Parser, type Quad } from 'n3';

export interface ParseResult {
  quads: Quad[];
  prefixes: Record<string, string>;
  errors: string[];
}

/**
 * Preprocess TTL content to fix common syntax issues:
 * - Remove RDF/XML-style `rdf:resource="..."` attributes (invalid in Turtle)
 * - Add missing prefix declarations for commonly used but undeclared prefixes
 */
function preprocessTtl(input: string): string {
  // Remove rdf:resource="..." patterns (RDF/XML syntax erroneously embedded in TTL)
  // These appear as: `; prov:wasDerivedFrom rdf:resource="#something"`
  // Replace the whole `rdf:resource="..."` with a proper Turtle IRI
  let processed = input.replace(
    /rdf:resource="([^"]*)"/g,
    (_match, uri: string) => {
      // Convert to a Turtle IRI reference
      return `<${uri}>`;
    }
  );

  // Collect declared prefixes
  const declaredPrefixes = new Set<string>();
  const prefixRegex = /@prefix\s+(\w*):/g;
  let m;
  while ((m = prefixRegex.exec(processed)) !== null) {
    declaredPrefixes.add(m[1]);
  }

  // Common prefixes that may be used but not declared
  const knownPrefixes: Record<string, string> = {
    prov: 'http://www.w3.org/ns/prov#',
    skos: 'http://www.w3.org/2004/02/skos/core#',
    dc: 'http://purl.org/dc/elements/1.1/',
    dct: 'http://purl.org/dc/terms/',
    dcterms: 'http://purl.org/dc/terms/',
    foaf: 'http://xmlns.com/foaf/0.1/',
    schema: 'http://schema.org/',
    vann: 'http://purl.org/vocab/vann/',
    label: 'http://purl.org/net/vocab/2004/03/label#',
  };

  // Find prefixes used in the content but not declared
  const usedPrefixRegex = /(?:^|[\s;,])(\w+):/gm;
  const missingPrefixes: string[] = [];
  while ((m = usedPrefixRegex.exec(processed)) !== null) {
    const prefix = m[1];
    if (
      !declaredPrefixes.has(prefix) &&
      knownPrefixes[prefix] &&
      !missingPrefixes.includes(prefix)
    ) {
      missingPrefixes.push(prefix);
    }
  }

  // Prepend missing prefix declarations
  if (missingPrefixes.length > 0) {
    const declarations = missingPrefixes
      .map((p) => `@prefix ${p}: <${knownPrefixes[p]}> .`)
      .join('\n');
    processed = declarations + '\n' + processed;
  }

  return processed;
}

/**
 * Parse a TTL/RDF string into quads and prefixes using N3.js
 */
export function parseRdf(input: string): ParseResult {
  const errors: string[] = [];
  let quads: Quad[] = [];
  const prefixes: Record<string, string> = {};

  const processed = preprocessTtl(input);
  const parser = new Parser();

  try {
    quads = parser.parse(processed);

    // Extract prefixes from the parser's internal state
    // (the callback-based API doesn't reliably fire in newer N3.js versions)
    const internalPrefixes = (parser as any)._prefixes;
    if (internalPrefixes) {
      for (const [key, value] of Object.entries(internalPrefixes)) {
        if (typeof value === 'string') {
          prefixes[key] = value;
        } else if (value && typeof (value as any).value === 'string') {
          prefixes[key] = (value as any).value;
        }
      }
    }
  } catch (e) {
    errors.push(e instanceof Error ? e.message : 'Unknown parse error');
  }

  return { quads, prefixes, errors };
}
