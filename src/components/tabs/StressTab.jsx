import { useState, useMemo } from 'react'
import { predictRisk, generateMockPortfolio } from '../../hooks/useXGBoost.js'
import StressDistributionChart from '../charts/StressDistributionChart.jsx'

const DEFAULT_STRESS = { unemployment: 0, rate_hike: 0, fico_drift: 0 }

export default function StressTab({ modelData }) {
  const [stress, setStress] = useState(DEFAULT_STRESS)

  const portfolio = useMemo(() => generateMockPortfolio(200), [])

  const { origProbs, stressProbs, origMetrics, stressMetrics } = useMemo(() => {
    if (!modelData) return {}
    const trees = modelData.trees

    const origProbs = portfolio.map(p => predictRisk(trees, p).probability)

    const stressProbs = portfolio.map(p => {
      const s = {
        ...p,
        income:       p.income * (1 - stress.unemployment * 0.004),
        debt_to_income: Math.min(0.95, p.debt_to_income + stress.rate_hike * 0.003),
        credit_score:   Math.max(300, p.credit_score - stress.fico_drift * 2),
      }
      return predictRisk(trees, s).probability
    })

    function ratingBuckets(probs) {
      const buckets = { A: 0, B: 0, C: 0, D: 0, F: 0 }
      probs.forEach(p => {
        if (p < 0.15) buckets.A++
        else if (p < 0.30) buckets.B++
        else if (p < 0.45) buckets.C++
        else if (p < 0.65) buckets.D++
        else buckets.F++
      })
      return buckets
    }

    const avgOrig   = origProbs.reduce((s, p) => s + p, 0) / origProbs.length
    const avgStress = stressProbs.reduce((s, p) => s + p, 0) / stressProbs.length
    const highRiskOrig   = origProbs.filter(p => p >= 0.45).length
    const highRiskStress = stressProbs.filter(p => p >= 0.45).length
    const capitalLoss = (avgStress - avgOrig) * 100

    return {
      origProbs, stressProbs,
      origMetrics:   { avg: avgOrig,   highRisk: highRiskOrig,   buckets: ratingBuckets(origProbs) },
      stressMetrics: { avg: avgStress, highRisk: highRiskStress, buckets: ratingBuckets(stressProbs), capitalLoss },
    }
  }, [modelData, portfolio, stress])

  function setStressVal(key, val) {
    setStress(prev => ({ ...prev, [key]: val }))
  }

  if (!modelData) return null

  const capitalLoss = stressMetrics?.capitalLoss ?? 0
  const highRiskDelta = (stressMetrics?.highRisk ?? 0) - (origMetrics?.highRisk ?? 0)

  return (
    <div className="tab-pane">
      <div className="stress-grid">

        {/* Controls */}
        <div className="dashboard-card stress-controls-card">
          <div className="card-header-clean"><h3>Macro Stress Controls</h3></div>

          <div className="stress-slider-group">
            <div className="input-label-container">
              <label>Unemployment Shock</label>
              <span className="input-val">+{stress.unemployment}%</span>
            </div>
            <input type="range" min={0} max={20} step={1} value={stress.unemployment}
              onChange={e => setStressVal('unemployment', +e.target.value)} />
            <span className="stress-help">Reduces applicant incomes proportionally</span>
          </div>

          <div className="stress-slider-group">
            <div className="input-label-container">
              <label>Rate Hike (Fed Funds)</label>
              <span className="input-val">+{stress.rate_hike}bps</span>
            </div>
            <input type="range" min={0} max={50} step={1} value={stress.rate_hike}
              onChange={e => setStressVal('rate_hike', +e.target.value)} />
            <span className="stress-help">Increases debt-to-income ratios</span>
          </div>

          <div className="stress-slider-group">
            <div className="input-label-container">
              <label>FICO Score Drift</label>
              <span className="input-val">-{stress.fico_drift * 2} pts</span>
            </div>
            <input type="range" min={0} max={50} step={1} value={stress.fico_drift}
              onChange={e => setStressVal('fico_drift', +e.target.value)} />
            <span className="stress-help">Simulates broad credit score deterioration</span>
          </div>

          <button className="stress-reset-btn" onClick={() => setStress(DEFAULT_STRESS)}>
            ↺ Reset All Dials
          </button>
        </div>

        {/* Impact Panel */}
        <div className="dashboard-card stress-impact-card">
          <div className="card-header-clean">
            <h3>Portfolio Impact Dashboard</h3>
            <p className="subtitle-text">200 synthetic applicants stress-tested in real time.</p>
          </div>

          <div className="stress-metrics-strip">
            <div className="stress-metric-pill">
              <span className="pill-label">Avg Default Risk</span>
              <span className="metric-value" style={{ fontSize: '1.3rem', color: 'var(--color-primary)' }}>
                {((stressMetrics?.avg ?? 0) * 100).toFixed(1)}%
              </span>
              <span className="stress-help" style={{ color: capitalLoss > 0 ? 'var(--color-red)' : 'var(--color-green)' }}>
                {capitalLoss >= 0 ? '+' : ''}{capitalLoss.toFixed(1)}pp vs baseline
              </span>
            </div>
            <div className="stress-metric-pill">
              <span className="pill-label">High-Risk Loans</span>
              <span className="metric-value" style={{ fontSize: '1.3rem', color: highRiskDelta > 0 ? 'var(--color-red)' : 'var(--color-green)' }}>
                {stressMetrics?.highRisk ?? 0} / 200
              </span>
              <span className="stress-help" style={{ color: highRiskDelta > 0 ? 'var(--color-red)' : 'var(--color-green)' }}>
                {highRiskDelta >= 0 ? '+' : ''}{highRiskDelta} vs baseline
              </span>
            </div>
            <div className="stress-metric-pill">
              <span className="pill-label">Grade A Loans</span>
              <span className="metric-value" style={{ fontSize: '1.3rem' }}>{stressMetrics?.buckets?.A ?? 0}</span>
              <span className="stress-help">Baseline: {origMetrics?.buckets?.A ?? 0}</span>
            </div>
            <div className="stress-metric-pill">
              <span className="pill-label">Grade F Loans</span>
              <span className="metric-value" style={{ fontSize: '1.3rem', color: (stressMetrics?.buckets?.F ?? 0) > (origMetrics?.buckets?.F ?? 0) ? 'var(--color-red)' : 'var(--color-green)' }}>
                {stressMetrics?.buckets?.F ?? 0}
              </span>
              <span className="stress-help">Baseline: {origMetrics?.buckets?.F ?? 0}</span>
            </div>
          </div>

          <div className="stress-chart-wrapper">
            <StressDistributionChart origProbs={origProbs} stressProbs={stressProbs} />
          </div>
        </div>

      </div>
    </div>
  )
}
