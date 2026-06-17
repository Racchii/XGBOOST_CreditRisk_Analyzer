import WaterfallChart from '../charts/WaterfallChart.jsx'

function getRiskConfig(prob) {
  if (prob < 0.15) return { color: 'var(--color-green)', glow: 'var(--color-green-glow)', verdict: 'APPROVED', grade: 'A', cls: 'approved', text: 'Applicant displays outstanding credit scores and minimal debt load. The XGBoost ensemble projects negligible risk of default. Loan is approved automatically.' }
  if (prob < 0.30) return { color: 'var(--color-green)', glow: 'var(--color-green-glow)', verdict: 'APPROVED', grade: 'B', cls: 'approved', text: 'Applicant shows healthy financials and solid credit history. Slight risk offsets due to current debt levels, but remains within target parameters. Approved.' }
  if (prob < 0.45) return { color: 'var(--color-orange)', glow: 'var(--color-orange-glow)', verdict: 'REFER', grade: 'C', cls: 'refer', text: 'Applicant is borderline. Elevated debt-to-income ratio or shorter credit history noted. Manual underwriter referral recommended to verify employment.' }
  if (prob < 0.65) return { color: 'var(--color-red)', glow: 'var(--color-red-glow)', verdict: 'DECLINED', grade: 'D', cls: 'declined', text: 'High probability of delinquency computed. Combination of low credit score, history of defaults, and high relative debt levels trigger negative decision guidelines.' }
  return { color: 'var(--color-red)', glow: 'var(--color-red-glow)', verdict: 'DECLINED', grade: 'F', cls: 'declined', text: 'Critical Risk Level. Applicant has severe defaults on file and high debt leverage. Underwriting model rejects loan request immediately to prevent capital impairment.' }
}

function getFicoLevel(score) {
  if (score >= 750) return 'Super Prime'
  if (score >= 680) return 'Prime'
  if (score >= 620) return 'Near Prime'
  if (score >= 550) return 'Subprime'
  return 'Poor'
}

function getDtiFlag(dti) {
  if (dti < 0.3)  return { text: 'Optimal (<30%)',    cls: 'bold text-green' }
  if (dti <= 0.45) return { text: 'Moderate (30-45%)', cls: 'bold text-orange' }
  return { text: 'Elevated (>45%)', cls: 'bold text-red' }
}

export default function DecisionTab({ probability, logOdds, shapSteps, inputs }) {
  const prob   = probability ?? 0
  const cfg    = getRiskConfig(prob)
  const offset = 314 - prob * 314
  const dti    = getDtiFlag(inputs.debt_to_income)
  const fico   = getFicoLevel(inputs.credit_score)

  return (
    <div className="tab-pane">
      <div className="decision-grid">

        {/* Gauge */}
        <div className="dashboard-card main-gauge-card">
          <div className="card-header-clean"><h3>Default Probability Gauge</h3></div>
          <div className="gauge-container">
            <svg className="gauge-ring" viewBox="0 0 120 120">
              <circle className="gauge-base" cx="60" cy="60" r="50"/>
              <circle className="gauge-fill" cx="60" cy="60" r="50"
                style={{ strokeDashoffset: offset, stroke: cfg.color, filter: `drop-shadow(0 0 6px ${cfg.glow})` }}/>
            </svg>
            <div className="gauge-center">
              <span className="gauge-value">{(prob * 100).toFixed(1)}%</span>
              <span className="gauge-label">Risk Probability</span>
            </div>
          </div>
          <div className="risk-bar-legend">
            <div className="legend-tick tick-low">Low Risk</div>
            <div className="legend-tick tick-med">Medium Risk</div>
            <div className="legend-tick tick-high">High Risk</div>
          </div>
        </div>

        {/* Decision Card */}
        <div className="dashboard-card decision-outcome-card">
          <div className="card-header-clean"><h3>Engine Decision &amp; Credit Grade</h3></div>
          <div className="outcome-content">
            <div className="grade-badge"
              style={{ borderColor: cfg.color, color: cfg.color, boxShadow: `0 0 20px ${cfg.glow}`, backgroundColor: cfg.color.replace(')', ', 0.04)').replace('var(', 'rgba(') }}>
              {cfg.grade}
            </div>
            <div className="decision-details">
              <div className={`status-badge ${cfg.cls}`}>
                <span className="badge-icon">{cfg.cls === 'approved' ? '✓' : cfg.cls === 'refer' ? '!' : '✗'}</span>
                <span>{cfg.verdict}</span>
              </div>
              <div className="details-list">
                <div className="detail-row">
                  <span>Underwriting Threshold:</span>
                  <span className="bold">30.0% Max Risk</span>
                </div>
                <div className="detail-row">
                  <span>FICO Grade Level:</span>
                  <span className="bold">{fico}</span>
                </div>
                <div className="detail-row">
                  <span>DTI Flag:</span>
                  <span className={dti.cls}>{dti.text}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="decision-advice">{cfg.text}</div>
        </div>

        {/* SHAP Waterfall */}
        <div className="dashboard-card waterfall-card">
          <div className="card-header-clean">
            <h3>Decision Explainer (SHAP Attribution)</h3>
            <p className="subtitle-text">Quantifies how each factor pushes the final risk score up (+) or down (-) relative to the baseline risk.</p>
          </div>
          <div className="waterfall-chart-wrapper">
            <WaterfallChart steps={shapSteps} />
          </div>
        </div>

      </div>
    </div>
  )
}
