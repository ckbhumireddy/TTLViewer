import { useEffect, useRef } from 'react';
import { Network } from 'vis-network';
import { DataSet } from 'vis-data';
import { useAppStore } from '../../store/useAppStore';
import { GraphControls } from './GraphControls';
import { Legend } from './Legend';
import type { VisNode, VisEdge } from '../../types/ontology';

export function OntologyGraph() {
  const containerRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<Network | null>(null);
  const nodesRef = useRef<DataSet<VisNode>>(new DataSet());
  const edgesRef = useRef<DataSet<VisEdge>>(new DataSet());
  const graphData = useAppStore((s) => s.graphData);
  const setCenterClass = useAppStore((s) => s.setCenterClass);
  const selectClass = useAppStore((s) => s.selectClass);

  // Initialize network once
  useEffect(() => {
    if (!containerRef.current) return;

    const options = {
      physics: {
        enabled: true,
        solver: 'barnesHut' as const,
        barnesHut: {
          gravitationalConstant: -1500,
          centralGravity: 0.15,
          springLength: 200,
          springConstant: 0.02,
          damping: 0.3,
          avoidOverlap: 0.1,
        },
        maxVelocity: 15,
        minVelocity: 0.75,
        timestep: 0.35,
        stabilization: {
          enabled: true,
          iterations: 500,
          updateInterval: 25,
          fit: true,
        },
      },
      interaction: {
        hover: true,
        tooltipDelay: 200,
        zoomView: true,
        dragView: true,
        navigationButtons: false,
        keyboard: false,
      },
      edges: {
        smooth: {
          type: 'continuous' as const,
          roundness: 0.5,
        },
        font: {
          align: 'middle' as const,
        },
      },
      nodes: {
        shape: 'dot',
        font: {
          face: 'system-ui, -apple-system, sans-serif',
        },
      },
    };

    const network = new Network(
      containerRef.current,
      { nodes: nodesRef.current, edges: edgesRef.current },
      options,
    );

    networkRef.current = network;

    // Click node → re-center graph around that node
    network.on('click', (params) => {
      if (params.nodes.length > 0) {
        const nodeId = params.nodes[0] as string;
        setCenterClass(nodeId);
      } else {
        selectClass(null);
      }
    });

    return () => {
      network.destroy();
      networkRef.current = null;
    };
  }, [setCenterClass, selectClass]);

  // Update data when graphData changes
  useEffect(() => {
    const nodes = nodesRef.current;
    const edges = edgesRef.current;

    nodes.clear();
    edges.clear();

    if (graphData.nodes.length > 0) {
      // Pre-position nodes in a circle so they start spread out
      const count = graphData.nodes.length;
      const radius = Math.max(150, count * 40);
      const positioned = graphData.nodes.map((node, i) => {
        const angle = (2 * Math.PI * i) / count;
        return {
          ...node,
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius,
        };
      });

      nodes.add(positioned);
      edges.add(graphData.edges);

      // Stabilize fully off-screen, then fit
      const network = networkRef.current;
      if (network) {
        network.stabilize(500);
        network.once('stabilizationIterationsDone', () => {
          network.fit({ animation: { duration: 300, easingFunction: 'easeInOutQuad' } });
        });
      }
    }
  }, [graphData]);

  const hasElements = graphData.nodes.length > 0;

  return (
    <div
      className="relative overflow-hidden"
      style={{ width: '100%', height: '100%', background: 'linear-gradient(180deg, #E3F2FD 0%, #BBDEFB 100%)' }}
    >
      <div
        ref={containerRef}
        style={{ width: '100%', height: '100%' }}
      />
      {hasElements && (
        <>
          <GraphControls networkRef={networkRef} />
          <Legend />
        </>
      )}
      {!hasElements && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p className="text-gray-500 text-lg">
            Upload or paste an ontology to visualize
          </p>
        </div>
      )}
    </div>
  );
}
