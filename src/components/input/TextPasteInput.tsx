import { useState } from 'react';
import { Play } from 'lucide-react';

interface TextPasteInputProps {
  onVisualize: (content: string) => void;
}

export function TextPasteInput({ onVisualize }: TextPasteInputProps) {
  const [text, setText] = useState('');

  const handleVisualize = () => {
    if (text.trim()) {
      onVisualize(text);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste your TTL / RDF content here..."
        className="w-full h-32 p-3 border border-gray-300 rounded-lg text-sm font-mono resize-y bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        onClick={handleVisualize}
        disabled={!text.trim()}
        className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
      >
        <Play size={16} />
        Visualize
      </button>
    </div>
  );
}
