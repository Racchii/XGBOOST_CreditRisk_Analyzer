import RocCurveChart         from '../charts/RocCurveChart.jsx'
import PrCurveChart          from '../charts/PrCurveChart.jsx'
import FeatureImportanceChart from '../charts/FeatureImportanceChart.jsx'

function MetricCard({ title, value, desc, color }) {
  return (
    <div className="metric-card">
      <h3>{title}</h3>
      <div className="metric-value" style={{ color: color || 'var(--color-primary)' }}>{value}</div>
      <div className="metric-desc">{desc}</div>
    </div>
  )
}

function ConfusionMatrix({ cm }) {
  if (!cm) return null
  const [[tn, fp], [fn, tp]] = cm
  return (
    <div className="confusion-matrix-container">
      <div className="cm-grid">
        <div className="cm-label" />
        <div className="cm-label header">Predicted: No Default</div>
        <div className="cm-label header">Predicted: Default</div>

        <div className="cm-label row-header">Actual:<br/>No Default</div>
        <div className="cm-cell tn-cell">
          <span className="cell-count text-green">{tn.toLocaleString()}</span>
          <span className="cell-label">True Negative</span>
          <span className="cell-explain">Correctly denied risk</span>
        </div>
        <div className="cm-cell fp-cell">
          <span className="cell-count text-danger">{fp.toLocaleString()}</span>
          <span className="cell-label">False Positive</span>
          <span className="cell-explain">Wrongly flagged</span>
        </div>

        <div className="cm-label row-header">Actual:<br/>Default</div>
        <div className="cm-cell fn-cell">
          <span className="cell-count text-danger">{fn.toLocaleString()}</span>
          <span className="cell-label">False Negative</span>
          <span className="cell-explain">Missed default</span>
        </div>
        <div className="cm-cell tp-cell">
          <span className="cell-count text-green">{tp.toLocaleString()}</span>
          <span className="cell-label">True Positive</span>
          <span className="cell-explain">Caught default</span>
        </div>
      </div>
    </div>
  )
}

export default function AnalyticsTab({ modelData }) {
  if (!modelData) return null
  const { metrics, roc_curve, pr_curve, feature_importances } = modelData

  return (
    <div className="tab-pane">
      <div className="analytics-top-grid">
        <MetricCard title="AUC-ROC"   value={(metrics.auc   * 100).toFixed(2) + '%'} desc="Area under ROC curve" color="var(--color-green)" />
        <MetricCard title="F1-Score"  value={(metrics.f1    * 100).toFixed(2) + '%'} desc="Harmonic mean precision/recall" />
        <MetricCard title="Precision" value={(metrics.precision * 100).toFixed(2) + '%'} desc="Of predicted defaults, % correct" />
        <MetricCard title="Recall"    value={(metrics.recall    * 100).toFixed(2) + '%'} desc="Of actual defaults, % caught" color="var(--color-orange)" />
      </div>

      <div className="analytics-charts-grid">
        <div className="dashboard-card">
          <div className="card-header-clean"><h3>ROC Curve</h3></div>
          <div className="chart-wrapper">
            <RocCurveChart rocPoints={roc_curve} auc={metrics.auc} />
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-header-clean"><h3>Precision-Recall Curve</h3></div>
          <div className="chart-wrapper">
            <PrCurveChart prPoints={pr_curve} />
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-header-clean">
            <h3>Global Feature Importance</h3>
            <p className="subtitle-text">Relative contribution of each feature to model decisions (gain-based).</p>
          </div>
          <div className="chart-wrapper" style={{ height: '260px' }}>
            <FeatureImportanceChart importances={feature_importances} />
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-header-clean"><h3>Confusion Matrix</h3></div>
          <ConfusionMatrix cm={metrics.confusion_matrix} />
        </div>
      </div>
    </div>
  )
}
