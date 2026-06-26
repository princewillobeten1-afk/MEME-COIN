import React from 'react'

type DataPoint = {
  day: string
  value: number
}

type Series = {
  label: string
  color: string
  data: DataPoint[]
}

type Props = {
  series: Series[]
}

const COLORS = ['#f97316', '#34d399', '#60a5fa', '#e879f9', '#facc15']

export function MultiLineAuthorityChart({ series }: Props) {
  const width = 760
  const height = 320
  const padding = 40

  const allDays = Array.from(
    new Set(series.flatMap((s) => s.data.map((point) => point.day)))
  ).sort()

  const maxValue = Math.max(1, ...series.flatMap((s) => s.data.map((point) => point.value)))

  const xScale = (day: string) => {
    const index = allDays.indexOf(day)
    return padding + (index / Math.max(1, allDays.length - 1)) * (width - padding * 2)
  }

  const yScale = (value: number) => {
    return height - padding - (value / maxValue) * (height - padding * 2)
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg width={width} height={height} style={{ width: '100%', height: 'auto' }}>
        <g>
          {allDays.map((day, idx) => {
            const x = xScale(day)
            return (
              <g key={day}>
                <line x1={x} y1={padding} x2={x} y2={height - padding} stroke="#2d3748" strokeWidth={0.5} />
                <text x={x} y={height - padding + 18} fill="#cbd5e1" fontSize={10} textAnchor="middle">
                  {day}
                </text>
              </g>
            )
          })}
        </g>

        <g>
          {Array.from({ length: 5 }).map((_, index) => {
            const y = padding + (index / 4) * (height - padding * 2)
            return (
              <g key={index}>
                <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#2d3748" strokeWidth={0.5} />
                <text x={padding - 8} y={y + 4} fill="#cbd5e1" fontSize={10} textAnchor="end">
                  {Math.round(maxValue - (index / 4) * maxValue)}
                </text>
              </g>
            )
          })}
        </g>

        {series.map((seriesItem, seriesIndex) => {
          const path = seriesItem.data
            .map((point, pointIndex) => {
              const x = xScale(point.day)
              const y = yScale(point.value)
              return `${pointIndex === 0 ? 'M' : 'L'} ${x} ${y}`
            })
            .join(' ')

          const color = COLORS[seriesIndex % COLORS.length]

          return (
            <g key={seriesItem.label}>
              <path d={path} fill="none" stroke={color} strokeWidth={2} />
              {seriesItem.data.map((point) => (
                <circle
                  key={`${seriesItem.label}-${point.day}`}
                  cx={xScale(point.day)}
                  cy={yScale(point.value)}
                  r={3}
                  fill={color}
                />
              ))}
            </g>
          )
        })}
      </svg>

      <div style={{ marginTop: 12, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {series.map((seriesItem, seriesIndex) => (
          <div key={seriesItem.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 14, height: 14, background: COLORS[seriesIndex % COLORS.length], display: 'inline-block', borderRadius: 2 }} />
            <span style={{ color: '#e2e8f0' }}>{seriesItem.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
