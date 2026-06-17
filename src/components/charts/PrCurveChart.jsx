import { useEffect, useRef } from 'react'
import { Chart } from 'chart.js/auto'

export default function PrCurveChart({ prPoints }) {
  const ref = useRef(null); const chart = useRef(null)
  useEffect(() => {
    if (!prPoints || !ref.current) return
    chart.current?.destroy()
    chart.current = new Chart(ref.current, {
      type: 'line',
      data: { datasets: [{ label: 'Precision-Recall Curve', data: prPoints.map(p => ({ x: p.recall, y: p.precision })), borderColor: '#38bdf8', backgroundColor: 'rgba(56,189,248,0.05)', borderWidth: 2.5, fill: true, tension: 0.1, pointRadius: 1 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { type: 'linear', min: 0, max: 1, title: { display: true, text: 'Recall (Sensitivity)', color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#94a3b8' } }, y: { min: 0, max: 1.05, title: { display: true, text: 'Precision', color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#94a3b8' } } } }
    })
    return () => chart.current?.destroy()
  }, [prPoints])
  return <canvas ref={ref} />
}
