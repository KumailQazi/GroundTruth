import { useEffect, useState } from 'react'
import { CheckCircle2, PackagePlus, Sparkles } from 'lucide-react'
import { REALM_PATHS } from '../lib/networks'

interface ColdchainActionsProps {
  latestHeight: number | null
  disabled: boolean
  onExecute: (pkgPath: string, func: string, args: string[], sendUgnot?: string) => Promise<void>
}

const ESCROW_PRESETS = [
  { label: '0.5 GNOT', ugnot: '500000' },
  { label: '1 GNOT', ugnot: '1000000' },
  { label: '5 GNOT', ugnot: '5000000' },
]

export function ColdchainActions({ latestHeight, disabled, onExecute }: ColdchainActionsProps) {
  const [sensorID, setSensorID] = useState('cold-insulin-01')
  const [seller, setSeller] = useState('')
  const [minMilli, setMinMilli] = useState('2000')
  const [maxMilli, setMaxMilli] = useState('8000')
  const [maxExcursions, setMaxExcursions] = useState('0')
  const [startHeight, setStartHeight] = useState('')
  const [endHeight, setEndHeight] = useState('')
  const [escrowUgnot, setEscrowUgnot] = useState('1000000')
  const [settleId, setSettleId] = useState('1')

  useEffect(() => {
    if (latestHeight && !startHeight && !endHeight) {
      setStartHeight(String(latestHeight))
      setEndHeight(String(latestHeight + 10))
    }
  }, [latestHeight, startHeight, endHeight])

  const windowSize = Number(endHeight) - Number(startHeight)
  const windowValid = Number(startHeight) > 0 && windowSize > 0 && windowSize <= 64

  const inputCls =
    'w-full px-3 py-2 rounded-lg bg-[#07090E] border border-[#1F293D] text-zinc-100 font-mono text-xs focus:outline-none focus:border-emerald-400'
  const labelCls = 'block text-[11px] font-medium text-zinc-400 mb-1'

  return (
    <section className="bg-[#0E131D] border border-[#1F293D] rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[#1F293D] flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-white tracking-tight">Escrow Studio</h2>
        {latestHeight && (
          <button
            type="button"
            onClick={() => {
              setStartHeight(String(latestHeight))
              setEndHeight(String(latestHeight + 10))
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#141B29] hover:bg-[#1C2538] border border-[#1F293D] text-[11px] text-emerald-300 font-medium"
          >
            <Sparkles size={11} /> Sync +10 block window
          </button>
        )}
      </div>

      <div className="p-5 space-y-5">
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (!windowValid) return
            void onExecute(
              REALM_PATHS.coldchain,
              'OpenShipment',
              [
                sensorID.trim(),
                seller.trim(),
                minMilli.trim(),
                maxMilli.trim(),
                maxExcursions.trim(),
                startHeight.trim(),
                endHeight.trim(),
              ],
              `${escrowUgnot.trim()}ugnot`,
            )
          }}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
              <PackagePlus size={13} /> Open Shipment
            </span>
            <div className="flex gap-1.5">
              {ESCROW_PRESETS.map((p) => (
                <button
                  key={p.ugnot}
                  type="button"
                  onClick={() => setEscrowUgnot(p.ugnot)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono border ${
                    escrowUgnot === p.ugnot
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-[#07090E] text-zinc-400 border-[#1F293D]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Sensor ID</label>
              <input className={inputCls} value={sensorID} onChange={(e) => setSensorID(e.target.value)} required />
            </div>
            <div>
              <label className={labelCls}>Seller Address</label>
              <input className={inputCls} placeholder="g1..." value={seller} onChange={(e) => setSeller(e.target.value)} required />
            </div>
            <div>
              <label className={labelCls}>Safe Band (mC: 2000 = 2.0 °C)</label>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" className={inputCls} value={minMilli} onChange={(e) => setMinMilli(e.target.value)} required />
                <input type="number" className={inputCls} value={maxMilli} onChange={(e) => setMaxMilli(e.target.value)} required />
              </div>
            </div>
            <div>
              <label className={labelCls}>Max Excursions / Escrow (ugnot)</label>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" className={inputCls} value={maxExcursions} onChange={(e) => setMaxExcursions(e.target.value)} required />
                <input type="number" className={inputCls} value={escrowUgnot} onChange={(e) => setEscrowUgnot(e.target.value)} required />
              </div>
            </div>
            <div>
              <label className={labelCls}>Start Block</label>
              <input type="number" className={inputCls} value={startHeight} onChange={(e) => setStartHeight(e.target.value)} required />
            </div>
            <div>
              <label className={labelCls}>
                End Block {Number.isFinite(windowSize) ? `(${windowSize}/64 blocks)` : ''}
              </label>
              <input type="number" className={inputCls} value={endHeight} onChange={(e) => setEndHeight(e.target.value)} required />
            </div>
          </div>

          {!windowValid && startHeight && endHeight && (
            <p className="text-xs text-amber-400">
              Window must be 1 to 64 blocks (`startHeight &gt; 0` and `endHeight &gt; startHeight`).
            </p>
          )}

          <button
            type="submit"
            disabled={disabled || !windowValid}
            className="w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 text-slate-950 font-semibold text-xs transition-colors"
          >
            Lock Escrow &amp; Open Shipment
          </button>
        </form>

        <form
          className="pt-4 border-t border-[#1F293D] flex flex-col sm:flex-row gap-3 items-end"
          onSubmit={(e) => {
            e.preventDefault()
            void onExecute(REALM_PATHS.coldchain, 'Settle', [settleId.trim()])
          }}
        >
          <div className="flex-1 w-full">
            <label className={labelCls}>Permissionless Settlement (Shipment ID)</label>
            <input type="number" min="1" className={inputCls} value={settleId} onChange={(e) => setSettleId(e.target.value)} required />
          </div>
          <button
            type="submit"
            disabled={disabled}
            className="w-full sm:w-auto px-5 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-40 text-slate-950 font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <CheckCircle2 size={14} /> Settle
          </button>
        </form>
      </div>
    </section>
  )
}
