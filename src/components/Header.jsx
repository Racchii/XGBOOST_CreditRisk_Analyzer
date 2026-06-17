export default function Header({ modelData, onUploadClick }) {
  const auc = modelData ? (modelData.metrics.auc * 100).toFixed(1) + '%' : '—'
  const f1 = modelData ? (modelData.metrics.f1 * 100).toFixed(1) + '%' : '—'
  const datasetName = modelData?.dataset_info?.name || 'No dataset'

  return (
    <header className="app-header">
      <div className="header-logo">
        <div className="logo-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>
        <div className="logo-text">
          <h1>Credit Risk Analyzer</h1>
          <span className="logo-subtitle">XGBoost Engine</span>
        </div>
      </div>

      <div className="header-stats">
        <div className="stat-pill">
          <span className="pill-label">Dataset</span>
          <span className="pill-value" style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {datasetName}
          </span>
        </div>
        <div className="stat-pill">
          <span className="pill-label">AUC-ROC</span>
          <span className="pill-value text-green">{auc}</span>
        </div>
        <div className="stat-pill">
          <span className="pill-label">F1-Score</span>
          <span className="pill-value">{f1}</span>
        </div>
        <button className="upload-btn" onClick={onUploadClick} title="Upload custom dataset">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          Upload CSV
        </button>
        <div className="status-indicator">
          <span className="status-dot" />
          <span className="status-text">Engine Online</span>
        </div>
      </div>
    </header>
  )
}
