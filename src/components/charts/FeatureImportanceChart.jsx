import { useEffect, useRef } from 'react'
import { Chart } from 'chart.js/auto'
import { getFeatureName } from '../../hooks/useXGBoost.js'

export default function FeatureImportanceChart({ importances }) {
  const ref = useRef(null); const chart = useRef(null)
  useEffect(() => {
    if (!importances || !ref.current) return
    chart.current?.destroy()
    const sorted = Object.entries(importances).sort((a, b) => b[1] - a[1])
    chart.current = new Chart(ref.current, {
      type: 'bar',
      data: { labels: sorted.map(f => getFeatureName(f[0])), datasets: [{ data: sorted.map(f => f[1] * 100), backgroundColor: 'rgba(56,189,248,0.25)', borderColor: '#38bdf8', borderWidth: 1.5, borderRadius: 4 }] },
      options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#94a3b8', callback: v => v + '%' } }, y: { grid: { display: false }, ticks: { color: '#94a3b8' } } } }
    })
    return () => chart.current?.destroy()
  }, [importances])
  return <canvas ref={ref} />
}
