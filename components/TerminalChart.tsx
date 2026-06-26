import { createChart, ColorType, IChartApi, AreaSeries } from 'lightweight-charts'
import { useEffect, useRef } from 'react'

type TerminalChartProps = {
  points: Array<{ time: string; value: number }>
}

export default function TerminalChart({ points }: TerminalChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<IChartApi | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const chart = createChart(containerRef.current, {
      height: 260,
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#7f8ba8'
      },
      grid: {
        vertLines: { color: 'rgba(255,255,255,0.04)' },
        horzLines: { color: 'rgba(255,255,255,0.04)' }
      },
      rightPriceScale: {
        borderColor: 'rgba(255,255,255,0.08)'
      },
      timeScale: {
        borderColor: 'rgba(255,255,255,0.08)'
      },
      crosshair: {
        vertLine: { color: 'rgba(0,229,255,0.3)' },
        horzLine: { color: 'rgba(0,229,255,0.3)' }
      }
    })

    const areaSeries = chart.addSeries(AreaSeries, {
      lineColor: '#00E5FF',
      topColor: 'rgba(0,229,255,0.22)',
      bottomColor: 'rgba(0,229,255,0.01)',
      lineWidth: 2
    })

    areaSeries.setData(points)
    chart.timeScale().fitContent()
    chartRef.current = chart

    const observer = new ResizeObserver(() => {
      if (!containerRef.current) return
      chart.applyOptions({ width: containerRef.current.clientWidth })
    })
    observer.observe(containerRef.current)

    return () => {
      observer.disconnect()
      chart.remove()
      chartRef.current = null
    }
  }, [points])

  return <div ref={containerRef} className="terminal-chart" />
}
