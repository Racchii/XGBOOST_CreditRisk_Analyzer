import { useEffect, useRef } from 'react'
import { Chart } from 'chart.js/auto'

export default function WaterfallChart({ steps }) {
  const canvasRef = useRef(null)
  const chartRef  = useRef(null)

  useEffect(() => {
    if (!steps || !steps.length || !canvasRef.current) return
    if (chartRef.current) chartRef.current.destroy()

    const labels = steps.map(d => d.label)
    const data   = steps.map(d => [parseFloat(d.start.toFixed(1)), parseFloat(d.end.toFixed(1))])
    const bgColors = steps.map(d =>
      d.cls === 'base' || d.cls === 'final'
        ? 'rgba(56,189,248,0.4)'
        : d.value >= 0 ? 'rgba(244,63,94,0.45)' : 'rgba(16,185,129,0.45)'
    )
    const borderColors = steps.map(d =>
      d.cls === 'base' || d.cls === 'final'
        ? '#38bdf8'
        : d.value >= 0 ? '#f43f5e' : '#10b981'
    )

    chartRef.current = new Chart(canvasRef.current, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Attribution %', data, backgroundColor: bgColors, borderColor: borderColors, borderWidth: 1.5, borderRadius: 4, borderSkipped: false }] },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => {
            const item = steps[ctx.dataIndex]
            if (item.cls === 'base' || item.cls === 'final') return `Probability: ${item.end.toFixed(1)}%`
            const sign = item.value >= 0 ? '+' : ''
            return `Impact: ${sign}${item.value.toFixed(1)}%`
          }}}
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#94a3b8', font: { size: 10 } } },
          y: { min: 0, max: 100, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', callback: v => v + '%' } }
        }
      }
    })
    return () => chartRef.current?.destroy()
  }, [steps])

  return <canvas ref={canvasRef} />
}
