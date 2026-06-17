/**
 * ApplicantSidebar — Dynamically renders sliders/selects based on
 * the slider_config exported by train_model.py.  Works with ANY dataset.
 */

function formatValue(val, format) {
  if (format === 'currency') return '$' + Math.round(val).toLocaleString()
  if (format === 'percent')  return Math.round(val * 100) + '%'
  if (Number.isInteger(val)) return String(val)
  return val.toFixed(2)
}

function SliderGroup({ cfg, value, onChange }) {
  return (
    <div className="input-group">
      <div className="input-label-container">
        <label htmlFor={cfg.key}>{cfg.label}</label>
        <span className="input-val">{formatValue(value, cfg.format)}</span>
      </div>
      <input
        type="range"
        id={cfg.key}
        min={cfg.min}
        max={cfg.max}
        step={cfg.step}
        value={value}
        onChange={e => onChange(cfg.key, parseFloat(e.target.value))}
      />
    </div>
  )
}

function SelectGroup({ cfg, value, onChange }) {
  return (
    <div className="input-group">
      <div className="input-label-container">
        <label htmlFor={cfg.key}>{cfg.label}</label>
      </div>
      <select
        id={cfg.key}
        value={value}
        onChange={e => onChange(cfg.key, parseFloat(e.target.value))}
      >
        {cfg.options.map(opt => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  )
}

export default function ApplicantSidebar({ sliderConfig, inputs, onChange }) {
  if (!sliderConfig || !sliderConfig.length) {
    return (
      <section className="sidebar-panel">
        <div className="panel-header">
          <h2>Loading...</h2>
        </div>
      </section>
    )
  }

  return (
    <section className="sidebar-panel">
      <div className="panel-header">
        <svg className="panel-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
        <h2>Applicant Profiler</h2>
      </div>

      <div className="panel-scroll-container">
        <div className="form-section-title">
          Input Features ({sliderConfig.length})
        </div>

        {sliderConfig.map(cfg => (
          cfg.type === 'select' ? (
            <SelectGroup
              key={cfg.key}
              cfg={cfg}
              value={inputs[cfg.key] ?? cfg.default}
              onChange={onChange}
            />
          ) : (
            <SliderGroup
              key={cfg.key}
              cfg={cfg}
              value={inputs[cfg.key] ?? cfg.default}
              onChange={onChange}
            />
          )
        ))}
      </div>
    </section>
  )
}
