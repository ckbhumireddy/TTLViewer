import { useMemo, useState } from 'react';
import { Filter } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { shortenUri } from '../../utils/labelUtils';

export function RootClassSelector() {
  const ontologyModel = useAppStore((s) => s.ontologyModel);
  const centerClassUri = useAppStore((s) => s.centerClassUri);
  const setCenterClass = useAppStore((s) => s.setCenterClass);
  const [search, setSearch] = useState('');

  const sortedClasses = useMemo(() => {
    if (!ontologyModel) return [];
    const classes = Array.from(ontologyModel.classes.values());
    return classes.sort((a, b) => {
      if (a.isRoot !== b.isRoot) return a.isRoot ? -1 : 1;
      return a.label.localeCompare(b.label);
    });
  }, [ontologyModel]);

  const filteredClasses = useMemo(() => {
    if (!search) return sortedClasses;
    const lower = search.toLowerCase();
    return sortedClasses.filter(
      (cls) =>
        cls.label.toLowerCase().includes(lower) ||
        cls.uri.toLowerCase().includes(lower)
    );
  }, [sortedClasses, search]);

  if (!ontologyModel || ontologyModel.classes.size === 0) return null;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
        <Filter size={16} />
        Center on Class
      </h3>

      <input
        type="text"
        placeholder="Search classes..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      <div className="max-h-48 overflow-y-auto">
        <button
          onClick={() => setCenterClass(null)}
          className={`w-full text-left px-2 py-1 text-sm rounded transition-colors ${
            !centerClassUri
              ? 'bg-blue-100 text-blue-700 font-medium'
              : 'hover:bg-gray-100 text-gray-600'
          }`}
        >
          Show All Classes
        </button>
        {filteredClasses.map((cls) => (
          <button
            key={cls.uri}
            onClick={() => setCenterClass(cls.uri)}
            className={`w-full text-left px-2 py-1 text-sm rounded transition-colors flex items-center gap-1.5 ${
              centerClassUri === cls.uri
                ? 'bg-blue-100 text-blue-700 font-medium'
                : 'hover:bg-gray-100 text-gray-600'
            }`}
            title={cls.uri}
          >
            {cls.isRoot && (
              <span className="inline-block w-2 h-2 rounded-full bg-green-500 shrink-0" />
            )}
            <span className="truncate">
              {shortenUri(cls.uri, ontologyModel.prefixes)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
