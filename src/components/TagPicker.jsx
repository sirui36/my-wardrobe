import './TagPicker.css';

export default function TagPicker({ options, selected, onChange, label }) {
  return (
    <div className="tag-picker">
      <p className="tag-picker-label">{label}</p>
      <div className="tag-picker-list">
        {options.map((opt) => {
          const isOn = selected === opt.value;
          return (
            <button
              key={opt.id || opt.value}
              className={`tag-btn ${isOn ? 'on' : ''}`}
              onClick={() => onChange(isOn ? null : opt.value)}
            >
              {opt.value}
            </button>
          );
        })}
      </div>
    </div>
  );
}
