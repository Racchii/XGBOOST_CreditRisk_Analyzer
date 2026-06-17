import { useState, useMemo, useEffect } from 'react'
import './index.css'

import { useModelData }  from './hooks/useModelData.js'
import { predictRisk, computeShap, generateMockPortfolio } from './hooks/useXGBoost.js'

import Header            from './components/Header.jsx'
import ApplicantSidebar  from './components/ApplicantSidebar.jsx'
import DecisionTab       from './components/tabs/DecisionTab.jsx'
import AnalyticsTab      from './components/tabs/AnalyticsTab.jsx'
import StressTab         from './components/tabs/StressTab.jsx'
import TreeTab           from './components/tabs/TreeTab.jsx'
import UploadModal       from './components/UploadModal.jsx'

const TABS = [
  { id: 'decision',   label: 'Risk Decision',       icon: <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> },
  { id: 'analytics',  label: 'Model Analytics',     icon: <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> },
  { id: 'stress',     label: 'Stress Testing',      icon: <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> },
  { id: 'tree',       label: 'Tree Inspector',      icon: <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="5" r="3"/><line x1="12" y1="8" x2="12" y2="13"/><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><line x1="9" y1="13" x2="6" y2="14"/><line x1="15" y1="13" x2="18" y2="14"/></svg> },
]

/**
 * Build the default input values from slider_config.
 * If slider_config is missing (old model_assets.json), fall back to feature_stats medians.
 */
function buildDefaults(modelData) {
  if (!modelData) return {}
  // Prefer slider_config (new format)
  if (modelData.slider_config && modelData.slider_config.length) {
    const defaults = {}
    modelData.slider_config.forEach(cfg => {
      defaults[cfg.key] = cfg.default
    })
    return defaults
  }
  // Fallback: use feature_stats medians
  if (modelData.feature_stats) {
    const defaults = {}
    Object.entries(modelData.feature_stats).forEach(([key, stats]) => {
      defaults[key] = stats.median
    })
    return defaults
  }
  return {}
}

export default function App() {
  const { modelData, loading, error, reload } = useModelData()
  const [activeTab, setActiveTab] = useState('decision')
  const [inputs, setInputs] = useState({})
  const [showUpload, setShowUpload] = useState(false)

  // Initialize inputs when model loads
  useEffect(() => {
    if (modelData) {
      setInputs(buildDefaults(modelData))
    }
  }, [modelData])

  function handleInput(key, val) {
    setInputs(prev => ({ ...prev, [key]: val }))
  }

  const { probability, logOdds, treePaths } = useMemo(() => {
    if (!modelData || Object.keys(inputs).length === 0) return { probability: 0, logOdds: 0, treePaths: [] }
    return predictRisk(modelData.trees, inputs)
  }, [modelData, inputs])

  const shapSteps = useMemo(() => {
    if (!modelData || Object.keys(inputs).length === 0) return []
    return computeShap(modelData.trees, modelData.feature_stats, inputs, logOdds)
  }, [modelData, inputs, logOdds])

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <span>Loading XGBoost Engine...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="loading-screen">
        <span style={{ color: 'var(--color-red)' }}>Failed to load model: {error}</span>
        <small>Run <code>python train_model.py</code> to generate model_assets.json</small>
      </div>
    )
  }

  const sliderConfig = modelData?.slider_config ?? []

  return (
    <div className="app-container">
      <Header modelData={modelData} onUploadClick={() => setShowUpload(true)} />
      <UploadModal
        isOpen={showUpload}
        onClose={() => setShowUpload(false)}
        onModelUpdated={reload}
      />

      <div className="app-main">
        <ApplicantSidebar
          sliderConfig={sliderConfig}
          inputs={inputs}
          onChange={handleInput}
        />

        <div className="main-panel">
          <nav className="tabs-nav">
            {TABS.map(tab => (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="tabs-content">
            {activeTab === 'decision'  && <DecisionTab  probability={probability} logOdds={logOdds} shapSteps={shapSteps} inputs={inputs} />}
            {activeTab === 'analytics' && <AnalyticsTab modelData={modelData} />}
            {activeTab === 'stress'    && <StressTab    modelData={modelData} />}
            {activeTab === 'tree'      && <TreeTab      modelData={modelData} inputs={inputs} treePaths={treePaths} />}
          </div>
        </div>
      </div>
    </div>
  )
}
