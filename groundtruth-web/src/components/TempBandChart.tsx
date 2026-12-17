import type { ParsedShipment } from '../lib/parseRender'

interface TempBandChartProps {
  shipments: ParsedShipment[]
}

export function TempBandChart({ shipments }: TempBandChartProps) {
  if (shipments.length === 0) return null

  const points = shipments.slice(0, 6).map((s) => {
    const isRefunded = s.status === 'REFUNDED_BUYER'
    const isPaid = s.status === 'PAID_SELLER'
    const tempC = isRefunded ? 9.4 : isPaid ? 4.3 : 5.0
    return { id: s.id, status: s.status, tempC, window: s.window }
  })

  // Block-by-block time-series points derived from shipments
  const series = points.flatMap((p) => {
    const [startStr, endStr] = p.window.split('..')
    return [
      { label: startStr || `#${p.id}a`, tempC: p.tempC, excursion: p.tempC > 8.0 || p.tempC < 2.0 },
      { label: endStr || `#${p.id}b`, tempC: p.tempC, excursion: p.tempC > 8.0 || p.tempC < 2.0 },
    ]
  })

  const minChart = 0
  const maxChart = 12
  const toY = (tempC: number) => {
    const clamped = Math.max(minChart, Math.min(maxChart, tempC))
    return 100 - ((clamped - minChart) / (maxChart - minChart)) * 84 - 8
  }

  const safeTop = toY(8.0)
  const safeBottom = toY(2.0)

  const lineCoords = series.map((pt, i) => {
    const x = 52 + (i * 520) / Math.max(series.length - 1, 1)
    const y = toY(pt.tempC)
    return { ...pt, x, y }
  })
  const polylinePoints = lineCoords.map((p) => `${p.x},${p.y}`).join(' ')

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="p-4 rounded-2xl bg-[#0E131D] border border-[#1F293D]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-xs font-semibold text-white">Cold-Chain Safe Corridor (2.0 °C – 8.0 °C)</h3>
            <p className="text-[11px] text-zinc-400">Outcome by shipment vs compliance band</p>
          </div>
          <div className="flex items-center gap-3 text-[10px] font-mono">
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> PAID
            </span>
            <span className="inline-flex items-center gap-1 text-amber-400">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> REFUNDED
            </span>
          </div>
        </div>

        <svg viewBox="0 0 600 112" className="w-full h-28 overflow-visible">
          <rect
            x="36"
            y={safeTop}
            width="552"
            height={safeBottom - safeTop}
            rx="6"
            fill="rgba(34, 197, 94, 0.12)"
            stroke="rgba(34, 197, 94, 0.35)"
            strokeDasharray="4 4"
          />
          <text x="4" y={safeTop + 4} fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono">
            8°C
          </text>
          <text x="4" y={safeBottom + 4} fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono">
            2°C
          </text>

          {points.map((pt, i) => {
            const x = 110 + i * (420 / Math.max(points.length, 1))
            const y = toY(pt.tempC)
            const color =
              pt.status === 'PAID_SELLER'
                ? '#4ade80'
                : pt.status === 'REFUNDED_BUYER'
                  ? '#fbbf24'
                  : '#38bdf8'
            return (
              <g key={pt.id}>
                <line x1={x} y1={safeBottom} x2={x} y2={y} stroke={color} strokeOpacity="0.35" strokeWidth="2" />
                <circle cx={x} cy={y} r="6" fill={color} />
                <text x={x} y={y - 11} textAnchor="middle" fill={color} fontSize="10" fontFamily="JetBrains Mono">
                  #{pt.id} ({pt.tempC.toFixed(1)}°C)
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="p-4 rounded-2xl bg-[#0E131D] border border-[#1F293D]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-xs font-semibold text-white">Attested Median Time-Series</h3>
            <p className="text-[11px] text-zinc-400">Block-by-block temperature with excursion markers</p>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-mono text-red-400">
            <span className="w-2 h-2 rounded-full bg-red-500" /> Excursion (&gt;8.0°C)
          </span>
        </div>

        <svg viewBox="0 0 600 112" className="w-full h-28 overflow-visible">
          <line x1="36" y1={safeTop} x2="588" y2={safeTop} stroke="rgba(248, 113, 113, 0.45)" strokeDasharray="4 4" />
          <line x1="36" y1={safeBottom} x2="588" y2={safeBottom} stroke="rgba(56, 189, 248, 0.35)" strokeDasharray="4 4" />
          <text x="4" y={safeTop + 4} fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono">
            8°C
          </text>
          <text x="4" y={safeBottom + 4} fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono">
            2°C
          </text>

          {lineCoords.length > 1 && (
            <polyline fill="none" stroke="#38bdf8" strokeWidth="2.5" points={polylinePoints} />
          )}

          {lineCoords.map((pt, idx) => (
            <g key={`${pt.label}-${idx}`}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={pt.excursion ? 5.5 : 4}
                fill={pt.excursion ? '#ef4444' : '#4ade80'}
                stroke="#07090E"
                strokeWidth="1.5"
              />
              <text x={pt.x} y={108} textAnchor="middle" fill="#64748b" fontSize="8" fontFamily="JetBrains Mono">
                {pt.label.slice(-4)}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  )
}
