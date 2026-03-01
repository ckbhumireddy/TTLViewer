export const VIS_COLORS = {
  centerNode: '#FF6B6B',
  outgoingEdge: '#2B7CE9',
  incomingEdge: '#51CF66',
  equivalentEdge: '#00ACC1',
  selectedBorder: '#FF6D00',
} as const;

/** PROV derivation type colors — based on prov:wasDerivedFrom URI */
export const PROV_TYPE_COLORS: Record<string, { bg: string; border: string }> = {
  table: { bg: '#90CAF9', border: '#1565C0' },   // blue — derived from table
  view:  { bg: '#A5D6A7', border: '#2E7D32' },   // green — derived from view
};

/** Fallback for classes with no prov:wasDerivedFrom */
export const PROV_DEFAULT_COLOR = { bg: '#CE93D8', border: '#7B1FA2' }; // purple

export const LEGEND_ITEMS = [
  { label: 'Center Class', color: VIS_COLORS.centerNode, type: 'node' as const },
  { label: 'Table Entity', color: PROV_TYPE_COLORS.table.bg, type: 'node' as const },
  { label: 'View Entity', color: PROV_TYPE_COLORS.view.bg, type: 'node' as const },
  { label: 'Other', color: PROV_DEFAULT_COLOR.bg, type: 'node' as const },
  { label: 'Outgoing Relationship', color: VIS_COLORS.outgoingEdge, type: 'edge' as const },
  { label: 'Incoming / subClassOf', color: VIS_COLORS.incomingEdge, type: 'edge' as const },
  { label: 'Equivalent Class', color: VIS_COLORS.equivalentEdge, type: 'edge' as const },
];
