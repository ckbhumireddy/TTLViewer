import { useState } from 'react';
import { useAppStore } from './store/useAppStore';
import { FileUploader } from './components/input/FileUploader';
import { TextPasteInput } from './components/input/TextPasteInput';
import { OntologyGraph } from './components/graph/OntologyGraph';
import { StatsPanel } from './components/panels/StatsPanel';
import { RootClassSelector } from './components/panels/RootClassSelector';
import { DetailPanel } from './components/panels/DetailPanel';
import { Upload, FileText } from 'lucide-react';

type InputMode = 'upload' | 'paste';

export default function App() {
  const [inputMode, setInputMode] = useState<InputMode>('upload');
  const parseAndVisualize = useAppStore((s) => s.parseAndVisualize);
  const selectedClassUri = useAppStore((s) => s.selectedClassUri);

  return (
    <div className="h-screen flex bg-gray-100 overflow-hidden">
      {/* Left Sidebar */}
      <div className="w-72 shrink-0 bg-white border-r border-gray-200 flex flex-col overflow-y-auto">
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-lg font-bold text-gray-800">
            Ontology Viewer
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">RDF / TTL Visualizer</p>
        </div>

        {/* Input Mode Tabs */}
        <div className="p-4 flex flex-col gap-3">
          <div className="flex rounded-lg overflow-hidden border border-gray-200">
            <button
              onClick={() => setInputMode('upload')}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors ${
                inputMode === 'upload'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Upload size={14} />
              Upload
            </button>
            <button
              onClick={() => setInputMode('paste')}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors ${
                inputMode === 'paste'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              <FileText size={14} />
              Paste
            </button>
          </div>

          {inputMode === 'upload' ? (
            <FileUploader onFileContent={parseAndVisualize} />
          ) : (
            <TextPasteInput onVisualize={parseAndVisualize} />
          )}
        </div>

        {/* Stats & Root selector */}
        <div className="p-4 pt-0 flex flex-col gap-3">
          <StatsPanel />
          <RootClassSelector />
        </div>
      </div>

      {/* Center: Graph */}
      <div className="flex-1 min-w-0 h-full">
        <OntologyGraph />
      </div>

      {/* Right: Detail Panel — only when a class is selected */}
      {selectedClassUri && (
        <div className="w-80 shrink-0 bg-white border-l border-gray-200 overflow-y-auto">
          <DetailPanel />
        </div>
      )}
    </div>
  );
}
