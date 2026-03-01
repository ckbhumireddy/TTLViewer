import { useMemo } from 'react';
import { ArrowUpRight, ArrowDownLeft, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { shortenUri } from '../../utils/labelUtils';

export function DetailPanel() {
  const ontologyModel = useAppStore((s) => s.ontologyModel);
  const selectedClassUri = useAppStore((s) => s.selectedClassUri);
  const selectClass = useAppStore((s) => s.selectClass);
  const setCenterClass = useAppStore((s) => s.setCenterClass);

  const selectedClass = useMemo(() => {
    if (!ontologyModel || !selectedClassUri) return null;
    return ontologyModel.classes.get(selectedClassUri) ?? null;
  }, [ontologyModel, selectedClassUri]);

  const { outgoing, incoming } = useMemo(() => {
    if (!ontologyModel || !selectedClassUri) return { outgoing: [], incoming: [] };
    return {
      outgoing: ontologyModel.objectProperties.filter(
        (op) => op.domain === selectedClassUri
      ),
      incoming: ontologyModel.objectProperties.filter(
        (op) => op.range === selectedClassUri
      ),
    };
  }, [ontologyModel, selectedClassUri]);

  const prefixes = ontologyModel?.prefixes ?? {};

  if (!selectedClass) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <p className="text-sm text-gray-400 text-center">
          Click a class node in the graph to view its details
        </p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-4">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold text-gray-800">
            {shortenUri(selectedClass.uri, prefixes)}
          </h2>
          <p className="text-xs text-gray-400 break-all mt-0.5">
            {selectedClass.uri}
          </p>
        </div>
        <button
          onClick={() => selectClass(null)}
          className="p-1 rounded hover:bg-gray-100 transition-colors"
        >
          <X size={16} className="text-gray-400" />
        </button>
      </div>

      {/* Label & Comment */}
      {selectedClass.label && selectedClass.label !== shortenUri(selectedClass.uri, prefixes) && (
        <div className="mb-3">
          <p className="text-xs font-medium text-gray-500">Label</p>
          <p className="text-sm text-gray-700">{selectedClass.label}</p>
        </div>
      )}
      {selectedClass.comment && (
        <div className="mb-3">
          <p className="text-xs font-medium text-gray-500">Comment</p>
          <p className="text-sm text-gray-600">{selectedClass.comment}</p>
        </div>
      )}

      {/* Superclasses */}
      {selectedClass.superClasses.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-medium text-gray-500 mb-1">Superclasses</p>
          <div className="flex flex-wrap gap-1">
            {selectedClass.superClasses.map((uri) => (
              <button
                key={uri}
                onClick={() => setCenterClass(uri)}
                className="px-2 py-0.5 text-xs bg-orange-100 text-orange-700 rounded hover:bg-orange-200 transition-colors"
              >
                {shortenUri(uri, prefixes)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Equivalent Classes */}
      {selectedClass.equivalentClasses.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-medium text-gray-500 mb-1">
            Equivalent Classes
          </p>
          <div className="flex flex-wrap gap-1">
            {selectedClass.equivalentClasses.map((uri) => (
              <button
                key={uri}
                onClick={() => setCenterClass(uri)}
                className="px-2 py-0.5 text-xs bg-teal-100 text-teal-700 rounded hover:bg-teal-200 transition-colors"
              >
                {shortenUri(uri, prefixes)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Data Properties */}
      {selectedClass.datatypeProperties.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-medium text-gray-500 mb-2">
            Data Properties
          </p>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-1 text-gray-500 font-medium">
                  Property
                </th>
                <th className="text-left py-1 text-gray-500 font-medium">
                  Range
                </th>
              </tr>
            </thead>
            <tbody>
              {selectedClass.datatypeProperties.map((dp) => (
                <tr key={dp.uri} className="border-b border-gray-100">
                  <td className="py-1 text-gray-700">
                    {shortenUri(dp.uri, prefixes)}
                  </td>
                  <td className="py-1 text-gray-500">
                    {dp.range ? shortenUri(dp.range, prefixes) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Outgoing Object Properties */}
      {outgoing.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
            <ArrowUpRight size={12} />
            Outgoing Relationships
          </p>
          {outgoing.map((op) => (
            <div key={op.uri} className="flex items-center gap-1.5 py-1 text-xs">
              <span className="text-purple-600 font-medium">
                {shortenUri(op.uri, prefixes)}
              </span>
              <span className="text-gray-400">→</span>
              <button
                onClick={() => setCenterClass(op.range)}
                className="text-blue-600 hover:underline"
              >
                {shortenUri(op.range, prefixes)}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Incoming Object Properties */}
      {incoming.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
            <ArrowDownLeft size={12} />
            Incoming Relationships
          </p>
          {incoming.map((op) => (
            <div key={op.uri} className="flex items-center gap-1.5 py-1 text-xs">
              <button
                onClick={() => setCenterClass(op.domain)}
                className="text-blue-600 hover:underline"
              >
                {shortenUri(op.domain, prefixes)}
              </button>
              <span className="text-gray-400">→</span>
              <span className="text-purple-600 font-medium">
                {shortenUri(op.uri, prefixes)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
