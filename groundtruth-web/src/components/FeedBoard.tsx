import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Check, Copy, ExternalLink, RefreshCw, ShieldAlert, Thermometer } from 'lucide-react'
import { MAINNET_ADD_TXS, NETWORKS, REALM_PATHS, type NetworkId } from '../lib/networks'
import { formatGnot, parseGroundtruthMarkdown } from '../lib/parseRender'

interface FeedBoardProps {
  network: NetworkId
  markdown: string
  loading: boolean
  error: string
  onRefresh: () => void
  onSwitchToOnyx: () => void
  onPrefillDispute: (witnessAddr: string, height: string) => void
}

export function FeedBoard({
  network,
  markdown,
  loading,
  error,
  onRefresh,
  onSwitchToOnyx,
  onPrefillDispute,
}: FeedBoardProps) {
  const [view, setView] = useState<'visual' | 'raw'>('visual')
  const [copiedAddr, setCopiedAddr] = useState('')
  const { sensors, witnesses } = parseGroundtruthMarkdown(markdown)
  const gnowebUrl = `${NETWORKS[network].gnowebBase}/${REALM_PATHS.groundtruth.replace(/^gno\.land\//, '')}`

  function copyAddress(addr: string) {
    void navigator.clipboard.writeText(addr)
    setCopiedAddr(addr)
    setTimeout(() => setCopiedAddr(''), 1500)
  }

  return (
    <section className="bg-[#0E131D] border border-[#1F293D] rounded-2xl overflow-hidden flex flex-col">
      <div className="px-5 py-4 border-b border-[#1F293D] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
            <Thermometer size={16} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white tracking-tight">Sensor &amp; Witness Feed</h2>
            <p className="text-[11px] font-mono text-zinc-400">groundtruth/v1</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-[#07090E] border border-[#1F293D] rounded-lg p-0.5 text-[11px]">
            {(['visual', 'raw'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setView(mode)}
                className={`px-2.5 py-1 rounded-md font-medium capitalize transition-colors ${
                  view === mode ? 'bg-[#1C2538] text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="p-2 rounded-lg bg-[#141B29] hover:bg-[#1C2538] text-zinc-300 border border-[#1F293D] transition-colors"
            title="Refresh"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <a
            href={gnowebUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#141B29] hover:bg-[#1C2538] text-sky-400 border border-[#1F293D] text-xs font-medium transition-colors"
          >
            gnoweb <ExternalLink size={12} />
          </a>
        </div>
      </div>

      <div className="p-5 flex-1">
        {loading && !markdown ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-14 rounded-xl bg-[#141B29]" />
            <div className="h-16 rounded-xl bg-[#141B29]" />
            <div className="h-16 rounded-xl bg-[#141B29]" />
          </div>
        ) : error ? (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex flex-wrap items-center justify-between gap-2">
              <span>{error}</span>
              {network === 'gnoland-1' && (
                <button
                  type="button"
                  onClick={onSwitchToOnyx}
                  className="px-2.5 py-1 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-[11px]"
                >
                  Open Live onyx-1 Demo
                </button>
              )}
            </div>
            {network === 'gnoland-1' && (
              <div className="space-y-2">
                <p className="text-xs text-zinc-400">
                  Confirmed <code className="font-mono text-emerald-400">MsgAddPackage</code> transactions on{' '}
                  <code className="font-mono text-sky-400">gnoland-1</code> (parked inert pending GovDAO activation):
                </p>
                {MAINNET_ADD_TXS.map((tx) => (
                  <div
                    key={tx.txHash}
                    className="p-2.5 rounded-xl bg-[#07090E] border border-[#1F293D] font-mono text-[11px]"
                  >
                    <div className="flex items-center justify-between text-sky-400">
                      <span>{tx.pkg}</span>
                      <span className="text-zinc-500">block #{tx.height}</span>
                    </div>
                    <div className="text-emerald-400 truncate mt-0.5">{tx.txHash}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : view === 'raw' ? (
          <div className="gno-markdown text-xs text-zinc-300 overflow-x-auto">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
          </div>
        ) : sensors.length === 0 && witnesses.length === 0 ? (
          <div className="p-4 rounded-xl bg-[#141B29] border border-[#1F293D] text-xs text-zinc-300 flex flex-wrap items-center justify-between gap-2">
            <span>No sensors or witnesses found on {network}.</span>
            {network === 'gnoland-1' && (
              <button
                type="button"
                onClick={onSwitchToOnyx}
                className="px-2.5 py-1 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-[11px]"
              >
                Open Live onyx-1 Demo
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {sensors.map((sensor) => (
              <div
                key={sensor.id}
                className="p-3.5 rounded-xl bg-[#141B29] border border-[#1F293D] flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-white">{sensor.id}</span>
                    <span className="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 font-mono text-[11px]">
                      {sensor.metric} ({sensor.unit})
                    </span>
                  </div>
                  <div className="text-xs text-zinc-400 mt-1 font-mono">
                    Last block #{sensor.lastHeight} · Target 2.0 °C – 8.0 °C
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-zinc-400">Quorum</div>
                  <div className="font-mono text-sm font-semibold text-emerald-400">
                    {witnesses.filter((w) => w.status === 'ACTIVE').length}/{sensor.witnesses} active
                  </div>
                </div>
              </div>
            ))}

            <div className="space-y-2">
              <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Staked Witness Nodes
              </div>
              {witnesses.map((w) => {
                const isSlashed = w.status === 'SLASHED'
                return (
                  <div
                    key={w.address}
                    className={`p-3.5 rounded-xl border transition-colors ${
                      isSlashed
                        ? 'bg-red-950/20 border-red-500/30'
                        : 'bg-[#07090E]/70 border-[#1F293D] hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isSlashed ? 'bg-red-500' : 'bg-emerald-400'
                          }`}
                        />
                        <span className="font-mono text-xs text-zinc-200">
                          {w.address.slice(0, 10)}...{w.address.slice(-6)}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyAddress(w.address)}
                          className="text-zinc-500 hover:text-zinc-200 transition-colors"
                          title="Copy address"
                        >
                          {copiedAddr === w.address ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide ${
                            isSlashed
                              ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                              : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          {w.status}
                        </span>
                        <span className="font-mono text-xs font-medium text-zinc-200">
                          {formatGnot(w.stakeUgnot)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-400 font-mono">
                      <span>
                        Accepted: <strong className="text-zinc-200">{w.accepted}</strong> · Conflicts:{' '}
                        <strong className={w.conflicts > 0 ? 'text-amber-400' : 'text-zinc-200'}>
                          {w.conflicts}
                        </strong>
                      </span>
                      {w.conflicts > 0 && !isSlashed && (
                        <button
                          type="button"
                          onClick={() => onPrefillDispute(w.address, sensors[0]?.lastHeight ?? '')}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 font-sans font-medium"
                        >
                          <ShieldAlert size={11} /> Dispute
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
