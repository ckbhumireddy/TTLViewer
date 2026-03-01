/**
 * Shorten a full URI to a prefixed form (e.g. "foaf:Person")
 * Falls back to extracting the local name after # or last /
 */
export function shortenUri(uri: string, prefixes: Record<string, string>): string {
  for (const [prefix, ns] of Object.entries(prefixes)) {
    if (uri.startsWith(ns)) {
      return `${prefix}:${uri.slice(ns.length)}`;
    }
  }
  return getLocalName(uri);
}

/**
 * Extract the local name from a URI (part after # or last /)
 */
export function getLocalName(uri: string): string {
  const hashIndex = uri.lastIndexOf('#');
  if (hashIndex !== -1) return uri.slice(hashIndex + 1);
  const slashIndex = uri.lastIndexOf('/');
  if (slashIndex !== -1) return uri.slice(slashIndex + 1);
  return uri;
}
