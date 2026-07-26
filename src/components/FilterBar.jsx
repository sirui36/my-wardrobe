import './FilterBar.css';

const FILTER_GROUPS = [
  { key: 'category', label: '款式' },
  { key: 'material', label: '材质' },
  { key: 'color', label: '颜色' },
  { key: 'thickness', label: '厚薄' },
];

export default function FilterBar({ tags, filters, onChange }) {
  const activeGroup = filters._group || null;

  const handleGroupClick = (key) => {
    if (activeGroup === key) {
      onChange({ ...filters, _group: null });
    } else {
      onChange({ ...filters, _group: key });
    }
  };

  const handleValueClick = (key, value) => {
    const next = { ...filters, _group: null };
    if (filters[key] === value) {
      delete next[key];
    } else {
      next[key] = value;
    }
    onChange(next);
  };

  const hasActive = Object.keys(filters).some((k) => k !== '_group' && filters[k]);

  return (
    <div className="filter-bar">
      <div className="filter-bar-row">
        {FILTER_GROUPS.map(({ key, label }) => {
          const isOn = filters[key];
          return (
            <button
              key={key}
              className={`filter-chip ${isOn ? 'on' : ''} ${activeGroup === key ? 'active' : ''}`}
              onClick={() => handleGroupClick(key)}
            >
              {isOn ? filters[key] : label}
            </button>
          );
        })}
        {hasActive && (
          <button
            className="filter-clear"
            onClick={() => onChange({ _group: null })}
          >
            清除
          </button>
        )}
      </div>

      {activeGroup && (
        <div className="filter-dropdown">
          {(tags[activeGroup] || []).map((t) => (
            <button
              key={t.id}
              className={`filter-chip ${filters[activeGroup] === t.value ? 'on' : ''}`}
              onClick={() => handleValueClick(activeGroup, t.value)}
            >
              {t.value}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
