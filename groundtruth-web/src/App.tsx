import { useCallback, useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Wallet } from 'lucide-react'
import { ColdchainActions } from './components/ColdchainActions'
import { GroundtruthActions } from './components/GroundtruthActions'
import { MarkdownPanel } from './components/MarkdownPanel'
import { callRealmWithAdena, connectAdenaWallet, type AdenaAccount } from './lib/adena'
import { fetchLatestHeight, fetchRender } from './lib/gno'
import { NETWORKS, REALM_PATHS, type NetworkId } from './lib/networks'

export default function App() {
  const [network, setNetwork] = useState<NetworkId>('onyx-1')
  const [account, setAccount] = useState<AdenaAccount | null>(null)
  const [latestHeight, setLatestHeight] = useState<number | null>(null)
  const [sensorSubpath, setSensorSubpath] = useState('sensor/cold-insulin-01')

  const [gtMarkdown, setGtMarkdown] = useState('')
  const [gtError, setGtError] = useState('')
  const [ccMarkdown, setCcMarkdown] = useState('')
  const [ccError, setCcError] = useState('')
  const [loading, setLoading] = useState(true)

  const [txNotice, setTxNotice] = useState<{ kind: 'info' | 'ok' | 'err'; text: string } | null>(null)
  const [busyTx, setBusyTx] = useState(false)

  const loadAll = useCallback(async () => {
    setLoading(true)
    const [heightRes, gtRes, ccRes] = await Promise.allSettled([
      fetchLatestHeight(network),
      fetchRender(network, REALM_PATHS.groundtruth, sensorSubpath),
      fetchRender(network, REALM_PATHS.coldchain, ''),
    ])

    if (heightRes.status === 'fulfilled') setLatestHeight(heightRes.value)
    else setLatestHeight(null)

    if (gtRes.status === 'fulfilled') {
      setGtMarkdown(gtRes.value)
      setGtError('')
    } else {
      setGtMarkdown('')
      setGtError(gtRes.reason instanceof Error ? gtRes.reason.message : 'Failed to load Groundtruth')
    }

    if (ccRes.status === 'fulfilled') {
      setCcMarkdown(ccRes.value)
      setCcError('')
    } else {
      setCcMarkdown('')
      setCcError(ccRes.reason instanceof Error ? ccRes.reason.message : 'Failed to load ColdChain')
    }
    setLoading(false)
  }, [network, sensorSubpath])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  async function handleConnect() {
    try {
      const acc = await connectAdenaWallet()
      setAccount(acc)
      setTxNotice({ kind: 'ok', text: `Connected ${acc.name} (${acc.address})` })
    } catch (err) {
      setTxNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Adena connection failed',
      })
    }
  }

  async function handleExecute(pkgPath: string, func: string, args: string[], sendUgnot?: string) {
    if (!account) {
      setTxNotice({ kind: 'err', text: 'Connect Adena wallet first.' })
      return
    }
    setBusyTx(true)
    setTxNotice({ kind: 'info', text: `Awaiting Adena signature for ${func}...` })
    try {
      const txHash = await callRealmWithAdena({
        caller: account.address,
        pkgPath,
        func,
        args,
        sendUgnot,
      })
      setTxNotice({ kind: 'ok', text: `${func} confirmed! TX: ${txHash}` })
      setTimeout(() => void loadAll(), 2500)
    } catch (err) {
      setTxNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : `${func} failed`,
      })
    } finally {
      setBusyTx(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Groundtruth" className="w-9 h-9 rounded-lg border border-slate-700" />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">Groundtruth</h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Attested Real-World Sensors &amp; ColdChain Escrow on Gno.land
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-xs">
              {(['onyx-1', 'gnoland-1'] as const).map((net) => (
                <button
                  key={net}
                  type="button"
                  onClick={() => setNetwork(net)}
                  className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                    network === net ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {net}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void handleConnect()}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                account
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              }`}
            >
              <Wallet size={15} />
              {account ? `${account.address.slice(0, 8)}...${account.address.slice(-5)}` : 'Connect Adena'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
              <span className="font-semibold text-slate-200">{NETWORKS[network].label}</span>
              {latestHeight && (
                <span className="text-slate-400 font-mono">· block #{latestHeight}</span>
              )}
            </div>
            <p className="text-slate-400">{NETWORKS[network].statusNote}</p>
          </div>
          <div className="font-mono text-[11px] text-slate-400 space-y-0.5">
            <div>p/attest: {REALM_PATHS.attest}</div>
            <div>groundtruth/v1 &amp; coldchain/v1</div>
          </div>
        </div>

        {txNotice && (
          <div
            className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 ${
              txNotice.kind === 'ok'
                ? 'bg-emerald-950/40 border-emerald-600/50 text-emerald-200'
                : txNotice.kind === 'err'
                  ? 'bg-red-950/40 border-red-600/50 text-red-200'
                  : 'bg-sky-950/40 border-sky-600/50 text-sky-200'
            }`}
          >
            {txNotice.kind === 'ok' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span className="break-all">{txNotice.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MarkdownPanel
            title="Groundtruth Sensor Feed"
            subtitle={REALM_PATHS.groundtruth}
            pkgPath={REALM_PATHS.groundtruth}
            network={network}
            markdown={gtMarkdown}
            loading={loading}
            error={gtError}
            onRefresh={() => void loadAll()}
            subpathControl={
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Render view:</span>
                {['', 'sensor/cold-insulin-01'].map((path) => (
                  <button
                    key={path || 'root'}
                    type="button"
                    onClick={() => setSensorSubpath(path)}
                    className={`px-2.5 py-1 rounded font-mono text-[11px] ${
                      sensorSubpath === path
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {path || 'root ("")'}
                  </button>
                ))}
              </div>
            }
          />

          <MarkdownPanel
            title="ColdChain Parametric Escrow"
            subtitle={REALM_PATHS.coldchain}
            pkgPath={REALM_PATHS.coldchain}
            network={network}
            markdown={ccMarkdown}
            loading={loading}
            error={ccError}
            onRefresh={() => void loadAll()}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GroundtruthActions
            latestHeight={latestHeight}
            disabled={busyTx || !account}
            onExecute={handleExecute}
          />
          <ColdchainActions
            latestHeight={latestHeight}
            disabled={busyTx || !account}
            onExecute={handleExecute}
          />
        </div>
      </main>
    </div>
  )
}
