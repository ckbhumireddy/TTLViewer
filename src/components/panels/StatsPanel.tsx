import { useAppStore } from '../../store/useAppStore';
import { AlertTriangle, BarChart3 } from 'lucide-react';

export function StatsPanel() {
  const ontologyModel = useAppStore((s) => s.ontologyModel);
  const parseErrors = useAppStore((s) => s.parseErrors);

  if (!ontologyModel && parseErrors.length === 0) return null;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
        <BarChart3 size={16} />
        Statistics
      </h3>

      {parseErrors.length > 0 && (
        <div className="mb-3 p-2 bg-red-50 rounded border border-red-200">
          <div className="flex items-center gap-1.5 text-red-600 text-xs font-medium mb-1">
            <AlertTriangle size={14} />
            Parse Errors
          </div>
          {parseErrors.map((err, i) => (
            <p key={i} className="text-xs text-red-500 break-all">
              {err}
            </p>
          ))}
        </div>
      )}

      {ontologyModel && (
        <div className="grid grid-cols-2 gap-2 text-sm">
          <StatItem label="Triples" value={ontologyModel.stats.tripleCount} />
          <StatItem label="Classes" value={ontologyModel.stats.classCount} />
          <StatItem
            label="Object Props"
            value={ontologyModel.stats.objectPropertyCount}
          />
          <StatItem
            label="Data Props"
            value={ontologyModel.stats.datatypePropertyCount}
          />
        </div>
      )}

      {ontologyModel && ontologyModel.stats.namespaces.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-xs font-medium text-gray-500 mb-1">Namespaces</p>
          <div className="max-h-24 overflow-y-auto">
            {ontologyModel.stats.namespaces.map((ns) => (
              <p key={ns} className="text-xs text-gray-400 truncate" title={ns}>
                {ns}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatItem({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-gray-50 rounded p-2">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-lg font-semibold text-gray-800">{value}</p>
    </div>
  );
}
