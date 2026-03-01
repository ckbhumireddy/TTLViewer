import { LEGEND_ITEMS } from '../../constants/colors';

export function Legend() {
  return (
    <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg shadow-md p-3 z-10">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
        Legend
      </h3>
      <div className="flex flex-col gap-1.5">
        {LEGEND_ITEMS.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            {item.type === 'node' ? (
              <span
                className="inline-block w-5 h-3.5 rounded"
                style={{ backgroundColor: item.color, border: '1px solid rgba(0,0,0,0.2)' }}
              />
            ) : (
              <svg width="20" height="8" className="shrink-0">
                <line x1="0" y1="4" x2="16" y2="4" stroke={item.color} strokeWidth="2" />
                <polygon points="14,1 20,4 14,7" fill={item.color} />
              </svg>
            )}
            <span className="text-xs text-gray-600">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
