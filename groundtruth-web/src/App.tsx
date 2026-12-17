import { useCallback, useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Radio, ShieldCheck, Wallet } from 'lucide-react'
import { AuditModal } from './components/AuditModal'
import { ColdchainActions } from './components/ColdchainActions'
import { EscrowBoard } from './components/EscrowBoard'
import { FeedBoard } from './components/FeedBoard'
import { GroundtruthActions } from './components/GroundtruthActions'
import { TempBandChart } from './components/TempBandChart'
import { WorkflowStrip } from './components/WorkflowStrip'
import { callRealmWithAdena, connectAdenaWallet, type AdenaAccount } from './lib/adena'
import { formatGnoError } from './lib/errors'
import { fetchLatestHeight, fetchRender } from './lib/gno'
import { NETWORKS, REALM_PATHS, type NetworkId } from './lib/networks'
import { formatGnot, parseColdchainMarkdown, parseGroundtruthMarkdown, type ParsedShipment } from './lib/parseRender'

export default function App() {
  const [network, setNetwork] = useState<NetworkId>('onyx-1')
  const [account, setAccount] = useState<AdenaAccount | null>(null)
  const [latestHeight, setLatestHeight] = useState<number | null>(null)

  const [gtMarkdown, setGtMarkdown] = useState('')
  const [gtError, setGtError] = useState('')
  const [ccMarkdown, setCcMarkdown] = useState('')
  const [ccError, setCcError] = useState('')
  const [loading, setLoading] = useState(true)

  const [prefillDispute, setPrefillDispute] = useState<{ witness: string; height: string } | null>(null)
  const [auditShipment, setAuditShipment] = useState<ParsedShipment | null>(null)
  const [livePoll, setLivePoll] = useState(true)
  const [txNotice, setTxNotice] = useState<{ kind: 'info' | 'ok' | 'err'; text: string } | null>(null)
  const [busyTx, setBusyTx] = useState(false)

  const loadAll = useCallback(async () => {
    setLoading(true)
    const [heightRes, gtRes, ccRes] = await Promise.allSettled([
      fetchLatestHeight(network),
      fetchRender(network, REALM_PATHS.groundtruth, 'sensor/cold-insulin-01'),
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
  }, [network])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  useEffect(() => {
    if (!livePoll) return
    const timer = setInterval(() => {
      void loadAll()
    }, 15000)
    return () => clearInterval(timer)
  }, [livePoll, loadAll])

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
        text: formatGnoError(err),
      })
    } finally {
      setBusyTx(false)
    }
  }

  const { witnesses } = parseGroundtruthMarkdown(gtMarkdown)
  const shipments = parseColdchainMarkdown(ccMarkdown)
  const activeWitnesses = witnesses.filter((w) => w.status === 'ACTIVE').length
  const slashedWitnesses = witnesses.filter((w) => w.status === 'SLASHED').length
  const totalEscrowed = shipments.reduce((sum, s) => sum + s.escrowUgnot, 0)

  return (
    <div className="min-h-screen bg-[#07090E] text-zinc-100">
      <header className="border-b border-[#1F293D] bg-[#07090E]/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Groundtruth" className="w-9 h-9 rounded-xl border border-[#1F293D]" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">Groundtruth</h1>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-mono text-emerald-300">
                  <ShieldCheck size={11} /> Gno.land
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 hidden sm:block">
                If the temp proof says it spoiled, the escrow refunds itself.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setLivePoll((v) => !v)}
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-mono transition-colors ${
                livePoll
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-[#0E131D] border-[#1F293D] text-zinc-400'
              }`}
              title="Toggle 15s auto-refresh"
            >
              <Radio size={12} className={livePoll ? 'animate-pulse' : ''} />
              {livePoll ? 'Live 15s' : 'Paused'}
            </button>

            <div className="flex bg-[#0E131D] border border-[#1F293D] rounded-xl p-0.5 text-xs">
              {(['onyx-1', 'gnoland-1'] as const).map((net) => (
                <button
                  key={net}
                  type="button"
                  onClick={() => setNetwork(net)}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    network === net ? 'bg-sky-400 text-slate-950 font-semibold' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {net}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void handleConnect()}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                account
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                  : 'bg-sky-400 hover:bg-sky-300 text-slate-950'
              }`}
            >
              <Wallet size={14} />
              {account ? `${account.address.slice(0, 7)}...${account.address.slice(-4)}` : 'Connect Adena'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Bento KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-[#0E131D] border border-[#1F293D]">
            <div className="text-[11px] text-zinc-400">Network Tip ({network})</div>
            <div className="mt-1 font-mono text-lg font-bold text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              {latestHeight ? `#${latestHeight.toLocaleString()}` : '—'}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0E131D] border border-[#1F293D]">
            <div className="text-[11px] text-zinc-400">Witness Quorum</div>
            <div className="mt-1 font-mono text-lg font-bold text-emerald-400">
              {activeWitnesses}/{witnesses.length || 3} Active
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0E131D] border border-[#1F293D]">
            <div className="text-[11px] text-zinc-400">Equivocators Slashed</div>
            <div className="mt-1 font-mono text-lg font-bold text-amber-400">
              {slashedWitnesses} Caught
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0E131D] border border-[#1F293D]">
            <div className="text-[11px] text-zinc-400">Escrow Volume</div>
            <div className="mt-1 font-mono text-lg font-bold text-sky-400">
              {totalEscrowed > 0 ? formatGnot(totalEscrowed) : '0 GNOT'}
            </div>
          </div>
        </div>

        {/* 3-Step Quick Guide Bar */}
        <div className="px-4 py-3 rounded-2xl bg-[#0E131D] border border-[#1F293D] flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-[#141B29] text-sky-300 font-mono text-[11px]">
              1. Connect Adena
            </span>
            <span>→</span>
            <span className="px-2 py-0.5 rounded-md bg-[#141B29] text-emerald-300 font-mono text-[11px]">
              2. Pick 4.2 °C / 9.4 °C preset
            </span>
            <span>→</span>
            <span className="px-2 py-0.5 rounded-md bg-[#141B29] text-amber-300 font-mono text-[11px]">
              3. Open or Settle Shipment
            </span>
          </div>
          <span className="font-mono text-[11px] text-zinc-500">{NETWORKS[network].statusNote}</span>
        </div>

        {txNotice && (
          <div
            className={`p-3.5 rounded-2xl border text-xs flex items-center gap-2.5 ${
              txNotice.kind === 'ok'
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                : txNotice.kind === 'err'
                  ? 'bg-red-950/40 border-red-500/40 text-red-200'
                  : 'bg-sky-950/40 border-sky-500/40 text-sky-200'
            }`}
          >
            {txNotice.kind === 'ok' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span className="break-all font-mono">{txNotice.text}</span>
          </div>
        )}

        <WorkflowStrip />

        <TempBandChart shipments={shipments} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FeedBoard
            network={network}
            markdown={gtMarkdown}
            loading={loading}
            error={gtError}
            onRefresh={() => void loadAll()}
            onSwitchToOnyx={() => setNetwork('onyx-1')}
            onPrefillDispute={(witness, h) => setPrefillDispute({ witness, height: h })}
          />
          <EscrowBoard
            network={network}
            markdown={ccMarkdown}
            loading={loading}
            error={ccError}
            canTransact={!busyTx && !!account}
            onRefresh={() => void loadAll()}
            onSwitchToOnyx={() => setNetwork('onyx-1')}
            onSettle={(id) => void handleExecute(REALM_PATHS.coldchain, 'Settle', [id])}
            onInspectProof={(shipment) => setAuditShipment(shipment)}
          />
        </div>

        <AuditModal
          shipment={auditShipment}
          witnesses={witnesses}
          network={network}
          onClose={() => setAuditShipment(null)}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GroundtruthActions
            latestHeight={latestHeight}
            disabled={busyTx || !account}
            prefillDispute={prefillDispute}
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
