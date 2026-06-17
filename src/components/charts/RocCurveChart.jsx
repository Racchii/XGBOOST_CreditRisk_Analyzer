import { useEffect, useRef } from 'react'
import { Chart } from 'chart.js/auto'

export default function RocCurveChart({ rocPoints, auc }) {
  const ref = useRef(null); const chart = useRef(null)
  useEffect(() => {
    if (!rocPoints || !ref.current) return
    chart.current?.destroy()
    chart.current = new Chart(ref.current, {
      type: 'line',
      data: { datasets: [
        { label: `XGBoost ROC (AUC = ${auc ? (auc*100).toFixed(1)+'%' : '—'})`, data: rocPoints.map(p => ({ x: p.fpr, y: p.tpr })), borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.05)', borderWidth: 2.5, fill: true, tension: 0.1, pointRadius: 1, pointHoverRadius: 4 },
        { label: 'Random Guess', data: [{ x: 0, y: 0 }, { x: 1, y: 1 }], borderColor: 'rgba(255,255,255,0.2)', borderDash: [5,5], borderWidth: 1.5, pointRadius: 0, fill: false }
      ]},
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#94a3b8' } } }, scales: { x: { type: 'linear', min: 0, max: 1, title: { display: true, text: 'False Positive Rate', color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#94a3b8' } }, y: { min: 0, max: 1, title: { display: true, text: 'True Positive Rate', color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#94a3b8' } } } }
    })
    return () => chart.current?.destroy()
  }, [rocPoints, auc])
  return <canvas ref={ref} />
}
