import { useEffect, useState } from 'react'
import { ShieldAlert, Thermometer, UserPlus, PlusCircle } from 'lucide-react'
import { REALM_PATHS } from '../lib/networks'

type Tab = 'reading' | 'dispute' | 'sensor' | 'witness'

interface GroundtruthActionsProps {
  latestHeight: number | null
  disabled: boolean
  onExecute: (pkgPath: string, func: string, args: string[], sendUgnot?: string) => Promise<void>
}

export function GroundtruthActions({ latestHeight, disabled, onExecute }: GroundtruthActionsProps) {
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

  useEffect(() => {
    if (latestHeight && !height) {
      setHeight(String(latestHeight))
    }
    if (latestHeight && !disputeHeight) {
      setDisputeHeight(String(latestHeight))
    }
  }, [latestHeight, height, disputeHeight])

  const inputCls =
    'w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-sky-400'
  const labelCls = 'block text-xs font-medium text-slate-400 mb-1'

  return (
    <section className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800 bg-slate-900 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-100">Groundtruth Feed Actions</h2>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'reading', label: 'Submit Reading', icon: Thermometer },
            { id: 'dispute', label: 'Dispute', icon: ShieldAlert },
            { id: 'sensor', label: 'New Sensor', icon: PlusCircle },
            { id: 'witness', label: 'Add Witness', icon: UserPlus },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as Tab)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                tab === id
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 space-y-4">
        {tab === 'reading' && (
          <form
            className="space-y-3"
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Sensor ID</label>
                <input className={inputCls} value={sensorID} onChange={(e) => setSensorID(e.target.value)} required />
              </div>
              <div>
                <label className={labelCls}>
                  Value (mC — e.g. 4200 = 4.2 °C)
                </label>
                <input
                  type="number"
                  className={inputCls}
                  value={valueMilli}
                  onChange={(e) => setValueMilli(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelCls}>
                  Height {latestHeight ? `(tip: ${latestHeight})` : ''}
                </label>
                <input
                  type="number"
                  className={inputCls}
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelCls}>Nonce</label>
                <input
                  type="number"
                  className={inputCls}
                  value={nonce}
                  onChange={(e) => setNonce(e.target.value)}
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={disabled}
              className="w-full py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors"
            >
              Submit Attested Reading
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
            <p className="text-xs text-slate-400">
              Coordinate-only anti-framing dispute: slashes equivocating witness stake and awards a 20% bounty.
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
              className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors"
            >
              Dispute Equivocation (20% Bounty)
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
                <input
                  type="number"
                  className={inputCls}
                  value={minInterval}
                  onChange={(e) => setMinInterval(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelCls}>Min Witnesses (quorum)</label>
                <input
                  type="number"
                  className={inputCls}
                  value={minWitnesses}
                  onChange={(e) => setMinWitnesses(e.target.value)}
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={disabled}
              className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors"
            >
              Register Sensor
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
            <p className="text-xs text-slate-400">
              Owner-gated admission: bonds <code className="text-emerald-400">1,000,000 ugnot</code> (1 GNOT) per witness.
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
              className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors"
            >
              Register &amp; Bond Witness (1 GNOT)
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
