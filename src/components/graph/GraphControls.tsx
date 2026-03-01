import { ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import type { Network } from 'vis-network';

interface GraphControlsProps {
  networkRef: React.RefObject<Network | null>;
}

export function GraphControls({ networkRef }: GraphControlsProps) {
  const handleZoomIn = () => {
    const net = networkRef.current;
    if (net) {
      const scale = net.getScale();
      net.moveTo({ scale: scale * 1.3, animation: { duration: 200, easingFunction: 'easeInOutQuad' } });
    }
  };

  const handleZoomOut = () => {
    const net = networkRef.current;
    if (net) {
      const scale = net.getScale();
      net.moveTo({ scale: scale / 1.3, animation: { duration: 200, easingFunction: 'easeInOutQuad' } });
    }
  };

  const handleFit = () => {
    const net = networkRef.current;
    if (net) {
      net.fit({ animation: { duration: 300, easingFunction: 'easeInOutQuad' } });
    }
  };

  return (
    <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-2 z-10">
      <button
        onClick={handleZoomIn}
        className="p-1.5 rounded hover:bg-gray-100 transition-colors"
        title="Zoom In"
      >
        <ZoomIn size={18} className="text-gray-600" />
      </button>
      <button
        onClick={handleZoomOut}
        className="p-1.5 rounded hover:bg-gray-100 transition-colors"
        title="Zoom Out"
      >
        <ZoomOut size={18} className="text-gray-600" />
      </button>
      <button
        onClick={handleFit}
        className="p-1.5 rounded hover:bg-gray-100 transition-colors"
        title="Fit to Screen"
      >
        <Maximize size={18} className="text-gray-600" />
      </button>
    </div>
  );
}
