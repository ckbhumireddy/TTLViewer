import { create } from 'zustand';
import type { OntologyModel, VisGraphData } from '../types/ontology';
import { parseRdf } from '../utils/rdfParser';
import { extractOntology } from '../utils/ontologyExtractor';
import { buildCenterClassGraph, buildFullGraph, findMostConnectedClass } from '../utils/graphTransformer';

interface AppState {
  // Input
  rawContent: string;

  // Parsed model
  ontologyModel: OntologyModel | null;
  parseErrors: string[];

  // Graph
  graphData: VisGraphData;
  selectedClassUri: string | null;
  centerClassUri: string | null;

  // Actions
  setRawContent: (content: string) => void;
  parseAndVisualize: (content: string) => void;
  selectClass: (uri: string | null) => void;
  setCenterClass: (uri: string | null) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  rawContent: '',
  ontologyModel: null,
  parseErrors: [],
  graphData: { nodes: [], edges: [] },
  selectedClassUri: null,
  centerClassUri: null,

  setRawContent: (content) => set({ rawContent: content }),

  parseAndVisualize: (content) => {
    const { quads, prefixes, errors } = parseRdf(content);

    if (errors.length > 0 && quads.length === 0) {
      set({ parseErrors: errors, ontologyModel: null, graphData: { nodes: [], edges: [] } });
      return;
    }

    const model = extractOntology(quads, prefixes);

    // Auto-select most-connected class as center
    const centerUri = findMostConnectedClass(model);
    const graphData = centerUri
      ? buildCenterClassGraph(model, centerUri)
      : buildFullGraph(model);

    set({
      rawContent: content,
      ontologyModel: model,
      parseErrors: errors,
      graphData,
      selectedClassUri: centerUri,
      centerClassUri: centerUri,
    });
  },

  selectClass: (uri) => set({ selectedClassUri: uri }),

  setCenterClass: (uri) => {
    const { ontologyModel } = get();
    if (!ontologyModel) return;

    if (uri && ontologyModel.classes.has(uri)) {
      const graphData = buildCenterClassGraph(ontologyModel, uri);
      set({ centerClassUri: uri, selectedClassUri: uri, graphData });
    } else {
      const graphData = buildFullGraph(ontologyModel);
      set({ centerClassUri: null, selectedClassUri: null, graphData });
    }
  },
}));
