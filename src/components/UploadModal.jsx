import { useState, useRef } from 'react'

const STATES = { IDLE: 'idle', UPLOADING: 'uploading', TRAINING: 'training', DONE: 'done', ERROR: 'error' }

export default function UploadModal({ isOpen, onClose, onModelUpdated }) {
  const [state, setState] = useState(STATES.IDLE)
  const [file, setFile] = useState(null)
  const [targetCol, setTargetCol] = useState('')
  const [columns, setColumns] = useState([])
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [maxDepth, setMaxDepth] = useState(4)
  const [nEstimators, setNEstimators] = useState(8)
  const fileRef = useRef(null)

  function reset() {
    setState(STATES.IDLE)
    setFile(null)
    setTargetCol('')
    setColumns([])
    setResult(null)
    setError('')
  }

  function handleClose() {
    reset()
    onClose()
  }

  async function handleFileSelect(e) {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setError('')
    setColumns([])
    setTargetCol('')

    // Preview columns
    const formData = new FormData()
    formData.append('file', f)
    try {
      const res = await fetch('/api/columns', { method: 'POST', body: formData })
      const data = await res.json()
      if (data.error) {
        setError(data.error)
      } else {
        setColumns(data.columns || [])
      }
    } catch {
      // Server might not be running — columns preview is optional
      setColumns([])
    }
  }

  async function handleTrain() {
    if (!file) return

    setState(STATES.UPLOADING)
    setError('')

    const formData = new FormData()
    formData.append('file', file)
    if (targetCol) formData.append('target', targetCol)
    formData.append('max_depth', maxDepth)
    formData.append('n_estimators', nEstimators)

    try {
      setState(STATES.TRAINING)
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()

      if (!res.ok || data.error) {
        setState(STATES.ERROR)
        setError(data.error || 'Training failed')
        return
      }

      setState(STATES.DONE)
      setResult(data)

      // Notify parent to reload model
      if (onModelUpdated) {
        setTimeout(() => onModelUpdated(), 500)
      }
    } catch (err) {
      setState(STATES.ERROR)
      setError('Could not reach the API server. Make sure to run: python server.py')
    }
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Upload Custom Dataset</h2>
          <button className="modal-close" onClick={handleClose}>&times;</button>
        </div>

        <div className="modal-body">
          {/* Step 1: File selection */}
          <div className="upload-zone" onClick={() => fileRef.current?.click()}>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.xls,.xlsx"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
            <div className="upload-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="40" height="40">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <p className="upload-text">
              {file ? file.name : 'Click to select a CSV or Excel file'}
            </p>
            {file && <span className="upload-size">{(file.size / 1024).toFixed(1)} KB</span>}
          </div>

          {/* Column preview & target selection */}
          {columns.length > 0 && (
            <div className="columns-section">
              <label className="config-label">Select Target Column (binary 0/1):</label>
              <select
                className="config-select"
                value={targetCol}
                onChange={e => setTargetCol(e.target.value)}
              >
                <option value="">Auto-detect</option>
                {columns.map(c => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({c.dtype}) — e.g. "{c.sample}"
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Hyperparameters */}
          {file && (
            <div className="config-row">
              <div className="config-item">
                <label className="config-label">Max Depth</label>
                <input type="number" className="config-input" min={1} max={10}
                  value={maxDepth} onChange={e => setMaxDepth(+e.target.value)} />
              </div>
              <div className="config-item">
                <label className="config-label">Estimators</label>
                <input type="number" className="config-input" min={1} max={50}
                  value={nEstimators} onChange={e => setNEstimators(+e.target.value)} />
              </div>
            </div>
          )}

          {/* Error */}
          {error && <div className="upload-error">{error}</div>}

          {/* Training progress */}
          {state === STATES.TRAINING && (
            <div className="training-status">
              <div className="loading-spinner" style={{ width: 28, height: 28 }} />
              <span>Training XGBoost model...</span>
            </div>
          )}

          {/* Results */}
          {state === STATES.DONE && result && (
            <div className="training-result">
              <div className="result-header">Training Complete!</div>
              <div className="result-metrics">
                <div className="result-metric">
                  <span className="result-label">AUC-ROC</span>
                  <span className="result-value">{(result.metrics?.auc * 100).toFixed(1)}%</span>
                </div>
                <div className="result-metric">
                  <span className="result-label">F1-Score</span>
                  <span className="result-value">{(result.metrics?.f1 * 100).toFixed(1)}%</span>
                </div>
                <div className="result-metric">
                  <span className="result-label">Features</span>
                  <span className="result-value">{result.feature_count}</span>
                </div>
                <div className="result-metric">
                  <span className="result-label">Records</span>
                  <span className="result-value">{result.dataset_info?.records?.toLocaleString()}</span>
                </div>
              </div>
              {result.log && (
                <pre className="result-log">{result.log}</pre>
              )}
            </div>
          )}
        </div>

        <div className="modal-footer">
          {state === STATES.DONE ? (
            <button className="btn-primary" onClick={handleClose}>
              Close & View Dashboard
            </button>
          ) : (
            <button
              className="btn-primary"
              disabled={!file || state === STATES.TRAINING}
              onClick={handleTrain}
            >
              {state === STATES.TRAINING ? 'Training...' : 'Upload & Train Model'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
