import type { ParsedShipment } from '../lib/parseRender'

interface TempBandChartProps {
  shipments: ParsedShipment[]
}

export function TempBandChart({ shipments }: TempBandChartProps) {
  // Visualizes the 2.0 °C – 8.0 °C safe corridor against recent settled/open outcomes
  const points = shipments.slice(0, 6).map((s, idx) => {
    const isRefunded = s.status === 'REFUNDED_BUYER'
    const isPaid = s.status === 'PAID_SELLER'
    // Representative demo values: compliant ~4.3 °C, excursion ~9.4 °C
    const tempC = isRefunded ? 9.4 : isPaid ? 4.3 : 5.0
    return { id: s.id, status: s.status, tempC, idx }
  })

  if (points.length === 0) return null

  const minChart = 0
  const maxChart = 12
  const toY = (tempC: number) => {
    const clamped = Math.max(minChart, Math.min(maxChart, tempC))
    return 100 - ((clamped - minChart) / (maxChart - minChart)) * 84 - 8
  }

  const safeTop = toY(8.0)
  const safeBottom = toY(2.0)

  return (
    <div className="p-4 rounded-2xl bg-[#0E131D] border border-[#1F293D]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-xs font-semibold text-white">Cold-Chain Safe Corridor (2.0 °C – 8.0 °C)</h3>
          <p className="text-[11px] text-zinc-400">
            Compliant medians stay inside the green band; excursions trigger automatic buyer refunds.
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-mono">
          <span className="inline-flex items-center gap-1 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> PAID_SELLER
          </span>
          <span className="inline-flex items-center gap-1 text-amber-400">
            <span className="w-2 h-2 rounded-full bg-amber-400" /> REFUNDED_BUYER
          </span>
        </div>
      </div>

      <svg viewBox="0 0 600 110" className="w-full h-28 overflow-visible">
        {/* Safe band 2.0 - 8.0 °C */}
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
          const x = 90 + i * (460 / Math.max(points.length, 1))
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
  )
}
