import type { OntologyModel, OntologyClass, VisNode, VisEdge, VisGraphData } from '../types/ontology';
import { VIS_COLORS, PROV_TYPE_COLORS, PROV_DEFAULT_COLOR } from '../constants/colors';
import { getLocalName } from './labelUtils';

/**
 * Determine PROV type: view vs table.
 * View if: local name starts with "View_" OR derivedFrom URI contains "/views/"
 * Table if: has derivedFrom but not a view
 * null if: no derivedFrom and no View_ prefix
 */
function getProvType(cls: OntologyClass): 'table' | 'view' | null {
  const localName = getLocalName(cls.uri).toLowerCase();
  if (localName.startsWith('view_')) return 'view';
  if (cls.derivedFrom && cls.derivedFrom.toLowerCase().includes('/views/')) return 'view';
  if (cls.derivedFrom) return 'table';
  return null;
}

function getNodeColor(provType: 'table' | 'view' | null): { bg: string; border: string } {
  if (provType && PROV_TYPE_COLORS[provType]) return PROV_TYPE_COLORS[provType];
  return PROV_DEFAULT_COLOR;
}

function makeNode(
  uri: string,
  _prefixes: Record<string, string>,
  cls: OntologyClass,
  isCenter: boolean,
): VisNode {
  const shortName = getLocalName(uri);
  const displayLabel = cls.label && cls.label !== shortName && cls.label.length > 0
    ? `${shortName}\n(${cls.label})`
    : shortName;

  if (isCenter) {
    return {
      id: uri,
      label: displayLabel,
      color: {
        background: VIS_COLORS.centerNode,
        border: '#E05555',
        highlight: { background: VIS_COLORS.centerNode, border: VIS_COLORS.selectedBorder },
      },
      font: { size: 16, color: '#343434', bold: { color: '#343434' } },
      size: 30,
      shape: 'dot',
      borderWidth: 3,
      title: uri,
    };
  }

  const provType = getProvType(cls);
  const { bg, border } = getNodeColor(provType);
  return {
    id: uri,
    label: displayLabel,
    color: {
      background: bg,
      border,
      highlight: { background: bg, border: VIS_COLORS.selectedBorder },
    },
    font: { size: 14, color: '#343434' },
    size: 25,
    shape: 'dot',
    borderWidth: 2,
    title: uri,
  };
}

/** Count edges per class to find the most-connected one */
export function computeEdgeCounts(model: OntologyModel): Map<string, number> {
  const counts = new Map<string, number>();
  for (const cls of model.classes.keys()) counts.set(cls, 0);
  for (const op of model.objectProperties) {
    counts.set(op.domain, (counts.get(op.domain) || 0) + 1);
    counts.set(op.range, (counts.get(op.range) || 0) + 1);
  }
  for (const cls of model.classes.values()) {
    for (const sup of cls.superClasses) {
      counts.set(cls.uri, (counts.get(cls.uri) || 0) + 1);
      counts.set(sup, (counts.get(sup) || 0) + 1);
    }
  }
  return counts;
}

/** Find the most-connected class URI */
export function findMostConnectedClass(model: OntologyModel): string | null {
  const counts = computeEdgeCounts(model);
  let best = '';
  let max = 0;
  for (const [uri, count] of counts) {
    if (count > max) { max = count; best = uri; }
  }
  return best || null;
}

/**
 * Build a 1-hop neighborhood graph centered on centerClassUri.
 */
export function buildCenterClassGraph(
  model: OntologyModel,
  centerClassUri: string,
): VisGraphData {
  const { classes, objectProperties, prefixes } = model;
  const centerClass = classes.get(centerClassUri);
  if (!centerClass) return { nodes: [], edges: [] };

  const neighborUris = new Set<string>();
  const edges: VisEdge[] = [];

  // subClassOf: center -> superclass
  for (const superUri of centerClass.superClasses) {
    if (classes.has(superUri)) {
      neighborUris.add(superUri);
      edges.push({
        id: `sub-${centerClassUri}-${superUri}`,
        from: centerClassUri,
        to: superUri,
        label: 'subClassOf',
        color: { color: VIS_COLORS.incomingEdge, highlight: VIS_COLORS.incomingEdge },
        arrows: { to: { enabled: true, scaleFactor: 0.8 } },
        dashes: true,
        width: 2,
        font: { size: 10, color: '#555', strokeWidth: 2, strokeColor: '#fff' },
      });
    }
  }

  // subClassOf: child -> center
  for (const [uri, cls] of classes) {
    if (uri === centerClassUri) continue;
    if (cls.superClasses.includes(centerClassUri)) {
      neighborUris.add(uri);
      edges.push({
        id: `sub-${uri}-${centerClassUri}`,
        from: uri,
        to: centerClassUri,
        label: 'subClassOf',
        color: { color: VIS_COLORS.incomingEdge, highlight: VIS_COLORS.incomingEdge },
        arrows: { to: { enabled: true, scaleFactor: 0.8 } },
        dashes: true,
        width: 2,
        font: { size: 10, color: '#555', strokeWidth: 2, strokeColor: '#fff' },
      });
    }
  }

  // equivalentClass
  for (const eqUri of centerClass.equivalentClasses) {
    if (classes.has(eqUri)) {
      neighborUris.add(eqUri);
      edges.push({
        id: `eq-${centerClassUri}-${eqUri}`,
        from: centerClassUri,
        to: eqUri,
        label: 'equivalentClass',
        color: { color: VIS_COLORS.equivalentEdge, highlight: VIS_COLORS.equivalentEdge },
        arrows: { to: { enabled: false } },
        dashes: true,
        width: 1.5,
        font: { size: 10, color: '#555', strokeWidth: 2, strokeColor: '#fff' },
      });
    }
  }

  // Object properties where center is domain (outgoing)
  for (const op of objectProperties) {
    if (op.domain === centerClassUri && classes.has(op.range)) {
      neighborUris.add(op.range);
      edges.push({
        id: `op-${op.uri}-${op.domain}-${op.range}`,
        from: centerClassUri,
        to: op.range,
        label: getLocalName(op.uri),
        color: { color: VIS_COLORS.outgoingEdge, highlight: VIS_COLORS.outgoingEdge },
        arrows: { to: { enabled: true, scaleFactor: 0.8 } },
        width: 2,
        font: { size: 10, color: '#555', strokeWidth: 2, strokeColor: '#fff' },
      });
    }
    // Object properties where center is range (incoming)
    if (op.range === centerClassUri && classes.has(op.domain)) {
      neighborUris.add(op.domain);
      edges.push({
        id: `op-${op.uri}-${op.domain}-${op.range}`,
        from: op.domain,
        to: centerClassUri,
        label: getLocalName(op.uri),
        color: { color: VIS_COLORS.incomingEdge, highlight: VIS_COLORS.incomingEdge },
        arrows: { to: { enabled: true, scaleFactor: 0.8 } },
        width: 2,
        font: { size: 10, color: '#555', strokeWidth: 2, strokeColor: '#fff' },
      });
    }
  }

  // Edges between neighbors
  for (const op of objectProperties) {
    if (neighborUris.has(op.domain) && neighborUris.has(op.range)) {
      const edgeId = `op-${op.uri}-${op.domain}-${op.range}`;
      if (!edges.some((e) => e.id === edgeId)) {
        edges.push({
          id: edgeId,
          from: op.domain,
          to: op.range,
          label: getLocalName(op.uri),
          color: { color: '#aaa', highlight: '#888' },
          arrows: { to: { enabled: true, scaleFactor: 0.6 } },
          width: 1,
          font: { size: 9, color: '#999', strokeWidth: 2, strokeColor: '#fff' },
        });
      }
    }
  }

  // Build nodes
  const nodes: VisNode[] = [
    makeNode(centerClassUri, prefixes, centerClass, true),
  ];
  for (const uri of neighborUris) {
    const cls = classes.get(uri);
    if (cls) {
      nodes.push(makeNode(uri, prefixes, cls, false));
    }
  }

  return { nodes, edges };
}

/**
 * Build a full graph showing all classes (fallback when no center is selected).
 */
export function buildFullGraph(model: OntologyModel): VisGraphData {
  const { classes, objectProperties, prefixes } = model;
  const edgeCounts = computeEdgeCounts(model);

  let centralUri = '';
  let maxCount = 0;
  for (const [uri, count] of edgeCounts) {
    if (count > maxCount) { maxCount = count; centralUri = uri; }
  }

  const nodes: VisNode[] = [];
  for (const [uri, cls] of classes) {
    nodes.push(makeNode(uri, prefixes, cls, uri === centralUri));
  }

  const edges: VisEdge[] = [];

  for (const [uri, cls] of classes) {
    for (const superUri of cls.superClasses) {
      if (classes.has(superUri)) {
        edges.push({
          id: `sub-${uri}-${superUri}`,
          from: uri,
          to: superUri,
          label: 'subClassOf',
          color: { color: VIS_COLORS.incomingEdge, highlight: VIS_COLORS.incomingEdge },
          arrows: { to: { enabled: true, scaleFactor: 0.8 } },
          dashes: true,
          width: 2,
          font: { size: 10, color: '#555', strokeWidth: 2, strokeColor: '#fff' },
        });
      }
    }
    for (const eqUri of cls.equivalentClasses) {
      if (classes.has(eqUri) && uri < eqUri) {
        edges.push({
          id: `eq-${uri}-${eqUri}`,
          from: uri,
          to: eqUri,
          label: 'equivalentClass',
          color: { color: VIS_COLORS.equivalentEdge, highlight: VIS_COLORS.equivalentEdge },
          arrows: { to: { enabled: false } },
          dashes: true,
          width: 1.5,
          font: { size: 10, color: '#555', strokeWidth: 2, strokeColor: '#fff' },
        });
      }
    }
  }

  for (const op of objectProperties) {
    if (classes.has(op.domain) && classes.has(op.range)) {
      edges.push({
        id: `op-${op.uri}-${op.domain}-${op.range}`,
        from: op.domain,
        to: op.range,
        label: getLocalName(op.uri),
        color: { color: VIS_COLORS.outgoingEdge, highlight: VIS_COLORS.outgoingEdge },
        arrows: { to: { enabled: true, scaleFactor: 0.8 } },
        width: 2,
        font: { size: 10, color: '#555', strokeWidth: 2, strokeColor: '#fff' },
      });
    }
  }

  return { nodes, edges };
}
