type AuthorityChartProps = {
  title: string
  data: Array<{ timestamp: string; value: number }>
}

export default function AuthorityChart({ title, data }: AuthorityChartProps) {
  const width = 320
  const height = 120
  const padding = 16
  const points = data.map((point, index) => {
    const x = padding + (index * (width - padding * 2)) / Math.max(data.length - 1, 1)
    return { ...point, x }
  })

  const values = data.map((point) => point.value)
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const range = max - min || 1

  const path = points
    .map((point, index) => {
      const y = height - padding - ((point.value - min) / range) * (height - padding * 2)
      return `${index === 0 ? 'M' : 'L'} ${point.x} ${y}`
    })
    .join(' ')

  return (
    <div style={{ width, padding: 16, borderRadius: 18, background: '#10152b', border: '1px solid rgba(255,255,255,0.08)' }}>
      <div style={{ marginBottom: 10, color: '#e2e8f0', fontWeight: 700 }}>{title}</div>
      <svg width={width} height={height} style={{ display: 'block' }}>
        <defs>
          <linearGradient id="fill-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7bd6ff" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#7bd6ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${path} L ${points[points.length - 1]?.x ?? 0} ${height - padding} L ${points[0]?.x ?? 0} ${height - padding} Z`} fill="url(#fill-gradient)" stroke="none" />
        <path d={path} fill="none" stroke="#7bd6ff" strokeWidth="2" />
        {points.map((point, index) => {
          const y = height - padding - ((point.value - min) / range) * (height - padding * 2)
          return <circle key={index} cx={point.x} cy={y} r="3" fill="#d9f7ff" />
        })}
      </svg>
      <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', color: '#7a83a9', fontSize: 12 }}>
        <span>{data[0]?.timestamp ?? ''}</span>
        <span>{data[data.length - 1]?.timestamp ?? ''}</span>
      </div>
    </div>
  )
}
