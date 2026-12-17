import { useEffect, useState } from 'react'
import { CheckCircle2, PackagePlus } from 'lucide-react'
import { REALM_PATHS } from '../lib/networks'

interface ColdchainActionsProps {
  latestHeight: number | null
  disabled: boolean
  onExecute: (pkgPath: string, func: string, args: string[], sendUgnot?: string) => Promise<void>
}

export function ColdchainActions({ latestHeight, disabled, onExecute }: ColdchainActionsProps) {
  const [sensorID, setSensorID] = useState('cold-insulin-01')
  const [seller, setSeller] = useState('')
  const [minMilli, setMinMilli] = useState('2000')
  const [maxMilli, setMaxMilli] = useState('8000')
  const [maxExcursions, setMaxExcursions] = useState('0')
  const [startHeight, setStartHeight] = useState('')
  const [endHeight, setEndHeight] = useState('')
  const [escrowUgnot, setEscrowUgnot] = useState('5000000')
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
    'w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-emerald-400'
  const labelCls = 'block text-xs font-medium text-slate-400 mb-1'

  return (
    <section className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800 bg-slate-900 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-100">ColdChain Escrow Actions</h2>
        <span className="text-xs text-slate-400">Max window: 64 blocks</span>
      </div>

      <div className="p-5 space-y-6">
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
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            <PackagePlus size={14} /> Open Parametric Shipment
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Sensor ID (temp_c / mC)</label>
              <input className={inputCls} value={sensorID} onChange={(e) => setSensorID(e.target.value)} required />
            </div>
            <div>
              <label className={labelCls}>Seller Address</label>
              <input
                className={inputCls}
                placeholder="g1..."
                value={seller}
                onChange={(e) => setSeller(e.target.value)}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Min / Max Temp (mC)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  className={inputCls}
                  value={minMilli}
                  onChange={(e) => setMinMilli(e.target.value)}
                  required
                />
                <input
                  type="number"
                  className={inputCls}
                  value={maxMilli}
                  onChange={(e) => setMaxMilli(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>Max Excursions / Escrow (ugnot)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  className={inputCls}
                  value={maxExcursions}
                  onChange={(e) => setMaxExcursions(e.target.value)}
                  required
                />
                <input
                  type="number"
                  className={inputCls}
                  value={escrowUgnot}
                  onChange={(e) => setEscrowUgnot(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>Start Height</label>
              <input
                type="number"
                className={inputCls}
                value={startHeight}
                onChange={(e) => setStartHeight(e.target.value)}
                required
              />
            </div>
            <div>
              <label className={labelCls}>
                End Height {Number.isFinite(windowSize) ? `(${windowSize} blocks)` : ''}
              </label>
              <input
                type="number"
                className={inputCls}
                value={endHeight}
                onChange={(e) => setEndHeight(e.target.value)}
                required
              />
            </div>
          </div>
          {!windowValid && startHeight && endHeight && (
            <p className="text-xs text-amber-400">
              Window must be 1 to 64 blocks (startHeight &gt; 0 and endHeight &gt; startHeight).
            </p>
          )}
          <button
            type="submit"
            disabled={disabled || !windowValid}
            className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors"
          >
            Lock Escrow &amp; Open Shipment
          </button>
        </form>

        <form
          className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row gap-3 items-end"
          onSubmit={(e) => {
            e.preventDefault()
            void onExecute(REALM_PATHS.coldchain, 'Settle', [settleId.trim()])
          }}
        >
          <div className="flex-1 w-full">
            <label className={labelCls}>Permissionless Settlement (Shipment ID)</label>
            <input
              type="number"
              min="1"
              className={inputCls}
              value={settleId}
              onChange={(e) => setSettleId(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={disabled}
            className="w-full sm:w-auto px-5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <CheckCircle2 size={15} /> Settle Shipment
          </button>
        </form>
      </div>
    </section>
  )
}
