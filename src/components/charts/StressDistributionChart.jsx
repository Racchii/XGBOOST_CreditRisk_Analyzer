import { useEffect, useRef } from 'react'
import { Chart } from 'chart.js/auto'

export default function StressDistributionChart({ origProbs, stressProbs }) {
  const ref = useRef(null); const chart = useRef(null)

  useEffect(() => {
    if (!origProbs || !stressProbs || !ref.current) return
    chart.current?.destroy()

    const bins = Array(10).fill(0).map((_, i) => `${i*10}-${(i+1)*10}%`)
    const orig   = Array(10).fill(0)
    const stress = Array(10).fill(0)
    origProbs.forEach(p => { orig[Math.min(9, Math.floor(p * 10))]++ })
    stressProbs.forEach(p => { stress[Math.min(9, Math.floor(p * 10))]++ })

    chart.current = new Chart(ref.current, {
      type: 'line',
      data: { labels: bins, datasets: [
        { label: 'Base Portfolio', data: orig, borderColor: '#38bdf8', backgroundColor: 'rgba(56,189,248,0.05)', borderWidth: 2, tension: 0.4, fill: true },
        { label: 'Stressed Portfolio', data: stress, borderColor: '#f43f5e', backgroundColor: 'rgba(244,63,94,0.05)', borderWidth: 2, tension: 0.4, fill: true }
      ]},
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#94a3b8' } } }, scales: { x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#94a3b8' }, title: { display: true, text: 'Default Probability Brackets', color: '#94a3b8' } }, y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#94a3b8' }, title: { display: true, text: 'No. of Active Loans', color: '#94a3b8' } } } }
    })
    return () => chart.current?.destroy()
  }, [origProbs, stressProbs])

  return <canvas ref={ref} />
}
