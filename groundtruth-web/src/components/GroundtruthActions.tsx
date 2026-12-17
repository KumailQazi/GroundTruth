import { useEffect, useState } from 'react'
import { Layers, PlusCircle, ShieldAlert, Thermometer, UserPlus } from 'lucide-react'
import { REALM_PATHS } from '../lib/networks'

type Tab = 'reading' | 'batch' | 'dispute' | 'sensor' | 'witness'

interface GroundtruthActionsProps {
  latestHeight: number | null
  disabled: boolean
  prefillDispute?: { witness: string; height: string } | null
  onExecute: (pkgPath: string, func: string, args: string[], sendUgnot?: string) => Promise<void>
}

const TEMP_PRESETS = [
  { label: 'Safe 4.2 °C', milli: 4200, tone: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  { label: 'Spoiled 9.4 °C', milli: 9400, tone: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  { label: 'Outlier 15.0 °C', milli: 15000, tone: 'bg-red-500/15 text-red-300 border-red-500/30' },
]

export function GroundtruthActions({
  latestHeight,
  disabled,
  prefillDispute,
  onExecute,
}: GroundtruthActionsProps) {
  const [tab, setTab] = useState<Tab>('reading')

  const [sensorID, setSensorID] = useState('cold-insulin-01')
  const [valueMilli, setValueMilli] = useState('4200')
  const [height, setHeight] = useState('')
  const [nonce, setNonce] = useState('1')

  const [disputeWitness, setDisputeWitness] = useState('')
  const [disputeHeight, setDisputeHeight] = useState('')

  const [metric, setMetric] = useState('temp_c')
  const [unit, setUnit] = useState('mC')
  const [minInterval, setMinInterval] = useState('0')
  const [minWitnesses, setMinWitnesses] = useState('3')

  const [witnessAddr, setWitnessAddr] = useState('')

  const [batchRoot, setBatchRoot] = useState('')
  const [batchCount, setBatchCount] = useState('4')
  const [batchFrom, setBatchFrom] = useState('')
  const [batchTo, setBatchTo] = useState('')

  useEffect(() => {
    if (latestHeight && !height) setHeight(String(latestHeight))
    if (latestHeight && !disputeHeight) setDisputeHeight(String(latestHeight))
    if (latestHeight && !batchFrom && !batchTo) {
      setBatchFrom(String(Math.max(1, latestHeight - 4)))
      setBatchTo(String(latestHeight))
    }
  }, [latestHeight, height, disputeHeight, batchFrom, batchTo])

  useEffect(() => {
    if (prefillDispute) {
      setTab('dispute')
      setDisputeWitness(prefillDispute.witness)
      if (prefillDispute.height) setDisputeHeight(prefillDispute.height)
    }
  }, [prefillDispute])

  const tempC = (Number(valueMilli || 0) / 1000).toFixed(1)
  const inSafeBand = Number(valueMilli) >= 2000 && Number(valueMilli) <= 8000

  const inputCls =
    'w-full px-3 py-2 rounded-lg bg-[#07090E] border border-[#1F293D] text-zinc-100 font-mono text-xs focus:outline-none focus:border-sky-400'
  const labelCls = 'block text-[11px] font-medium text-zinc-400 mb-1'

  return (
    <section className="bg-[#0E131D] border border-[#1F293D] rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[#1F293D] flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-white tracking-tight">Witness &amp; Sensor Studio</h2>
        <div className="flex flex-wrap gap-1 bg-[#07090E] border border-[#1F293D] rounded-lg p-0.5">
          {[
            { id: 'reading', label: 'Reading', icon: Thermometer },
            { id: 'batch', label: 'Batch', icon: Layers },
            { id: 'dispute', label: 'Dispute', icon: ShieldAlert },
            { id: 'sensor', label: 'Sensor', icon: PlusCircle },
            { id: 'witness', label: 'Witness', icon: UserPlus },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as Tab)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                tab === id ? 'bg-[#1C2538] text-sky-300' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon size={12} />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5">
        {tab === 'reading' && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              void onExecute(REALM_PATHS.groundtruth, 'SubmitReading', [
                sensorID.trim(),
                valueMilli.trim(),
                height.trim(),
                nonce.trim(),
              ])
            }}
          >
            <div className="p-3.5 rounded-xl bg-[#141B29] border border-[#1F293D] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-400">Temperature Probe</span>
                <span
                  className={`font-mono text-sm font-bold ${
                    inSafeBand ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {tempC} °C ({valueMilli} mC)
                </span>
              </div>
              <input
                type="range"
                min={-5000}
                max={20000}
                step={100}
                value={Number(valueMilli) || 0}
                onChange={(e) => setValueMilli(e.target.value)}
                className="w-full accent-sky-400 cursor-pointer"
              />
              <div className="flex flex-wrap gap-2">
                {TEMP_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setValueMilli(String(p.milli))}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-opacity hover:opacity-90 ${p.tone}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelCls}>Sensor ID</label>
                <input className={inputCls} value={sensorID} onChange={(e) => setSensorID(e.target.value)} required />
              </div>
              <div>
                <label className={labelCls}>
                  Block Height {latestHeight ? `(tip ${latestHeight})` : ''}
                </label>
                <input type="number" className={inputCls} value={height} onChange={(e) => setHeight(e.target.value)} required />
              </div>
              <div>
                <label className={labelCls}>Nonce</label>
                <input type="number" className={inputCls} value={nonce} onChange={(e) => setNonce(e.target.value)} required />
              </div>
            </div>

            <button
              type="submit"
              disabled={disabled}
              className="w-full py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-40 text-slate-950 font-semibold text-xs tracking-wide transition-colors"
            >
              Sign &amp; Submit Attested Reading
            </button>
          </form>
        )}

        {tab === 'batch' && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault()
              void onExecute(REALM_PATHS.groundtruth, 'SubmitBatch', [
                sensorID.trim(),
                batchRoot.trim(),
                batchCount.trim(),
                batchFrom.trim(),
                batchTo.trim(),
              ])
            }}
          >
            <p className="text-xs text-zinc-400">
              Anchor a Merkle batch commitment (<code className="font-mono text-sky-300">BatchRoot</code>, max 32 leaves).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Sensor ID</label>
                <input className={inputCls} value={sensorID} onChange={(e) => setSensorID(e.target.value)} required />
              </div>
              <div>
                <label className={labelCls}>Count (1..32)</label>
                <input type="number" min="1" max="32" className={inputCls} value={batchCount} onChange={(e) => setBatchCount(e.target.value)} required />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Merkle Root (64-char hex)</label>
                <input
                  className={inputCls}
                  placeholder="64 hex characters..."
                  value={batchRoot}
                  onChange={(e) => setBatchRoot(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelCls}>From Height</label>
                <input type="number" className={inputCls} value={batchFrom} onChange={(e) => setBatchFrom(e.target.value)} required />
              </div>
              <div>
                <label className={labelCls}>To Height</label>
                <input type="number" className={inputCls} value={batchTo} onChange={(e) => setBatchTo(e.target.value)} required />
              </div>
            </div>
            <button
              type="submit"
              disabled={disabled}
              className="w-full py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-40 text-slate-950 font-semibold text-xs transition-colors"
            >
              Submit Batch Commitment
            </button>
          </form>
        )}

        {tab === 'dispute' && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault()
              void onExecute(REALM_PATHS.groundtruth, 'DisputeEquivocation', [
                sensorID.trim(),
                disputeWitness.trim(),
                disputeHeight.trim(),
              ])
            }}
          >
            <p className="text-xs text-zinc-400">
              Coordinate-only anti-framing slash: takes zero value args and pays a 20% disputer bounty.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelCls}>Sensor ID</label>
                <input className={inputCls} value={sensorID} onChange={(e) => setSensorID(e.target.value)} required />
              </div>
              <div>
                <label className={labelCls}>Witness Address</label>
                <input
                  className={inputCls}
                  placeholder="g1..."
                  value={disputeWitness}
                  onChange={(e) => setDisputeWitness(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelCls}>Conflict Height</label>
                <input
                  type="number"
                  className={inputCls}
                  value={disputeHeight}
                  onChange={(e) => setDisputeHeight(e.target.value)}
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={disabled}
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-semibold text-xs transition-colors"
            >
              Slash Equivocating Witness (20% Bounty)
            </button>
          </form>
        )}

        {tab === 'sensor' && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault()
              void onExecute(REALM_PATHS.groundtruth, 'RegisterSensor', [
                sensorID.trim(),
                metric.trim(),
                unit.trim(),
                minInterval.trim(),
                minWitnesses.trim(),
              ])
            }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Sensor ID</label>
                <input className={inputCls} value={sensorID} onChange={(e) => setSensorID(e.target.value)} required />
              </div>
              <div>
                <label className={labelCls}>Metric / Unit</label>
                <div className="grid grid-cols-2 gap-2">
                  <input className={inputCls} value={metric} onChange={(e) => setMetric(e.target.value)} required />
                  <input className={inputCls} value={unit} onChange={(e) => setUnit(e.target.value)} required />
                </div>
              </div>
              <div>
                <label className={labelCls}>Min Interval (blocks)</label>
                <input type="number" className={inputCls} value={minInterval} onChange={(e) => setMinInterval(e.target.value)} required />
              </div>
              <div>
                <label className={labelCls}>Min Witnesses</label>
                <input type="number" className={inputCls} value={minWitnesses} onChange={(e) => setMinWitnesses(e.target.value)} required />
              </div>
            </div>
            <button
              type="submit"
              disabled={disabled}
              className="w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 text-slate-950 font-semibold text-xs transition-colors"
            >
              Register New Sensor
            </button>
          </form>
        )}

        {tab === 'witness' && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault()
              void onExecute(
                REALM_PATHS.groundtruth,
                'RegisterWitness',
                [sensorID.trim(), witnessAddr.trim()],
                '1000000ugnot',
              )
            }}
          >
            <p className="text-xs text-zinc-400">
              Bonds <code className="font-mono text-emerald-400">1.0 GNOT</code> (`1000000 ugnot`) for an authorized witness address.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Sensor ID</label>
                <input className={inputCls} value={sensorID} onChange={(e) => setSensorID(e.target.value)} required />
              </div>
              <div>
                <label className={labelCls}>Witness Address</label>
                <input
                  className={inputCls}
                  placeholder="g1..."
                  value={witnessAddr}
                  onChange={(e) => setWitnessAddr(e.target.value)}
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={disabled}
              className="w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 text-slate-950 font-semibold text-xs transition-colors"
            >
              Bond Witness (1.0 GNOT)
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
