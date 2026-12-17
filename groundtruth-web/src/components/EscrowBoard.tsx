import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ArrowUpRight, CheckCircle2, ExternalLink, FileCheck2, Package, RefreshCw } from 'lucide-react'
import { NETWORKS, REALM_PATHS, type NetworkId } from '../lib/networks'
import { formatBoundsC, formatGnot, parseColdchainMarkdown, type ParsedShipment } from '../lib/parseRender'

interface EscrowBoardProps {
  network: NetworkId
  markdown: string
  loading: boolean
  error: string
  canTransact: boolean
  onRefresh: () => void
  onSwitchToOnyx: () => void
  onSettle: (shipmentId: string) => void
  onInspectProof: (shipment: ParsedShipment) => void
}

export function EscrowBoard({
  network,
  markdown,
  loading,
  error,
  canTransact,
  onRefresh,
  onSwitchToOnyx,
  onSettle,
  onInspectProof,
}: EscrowBoardProps) {
  const [view, setView] = useState<'visual' | 'raw'>('visual')
  const shipments = parseColdchainMarkdown(markdown)
  const gnowebUrl = `${NETWORKS[network].gnowebBase}/${REALM_PATHS.coldchain.replace(/^gno\.land\//, '')}`

  return (
    <section className="bg-[#0E131D] border border-[#1F293D] rounded-2xl overflow-hidden flex flex-col">
      <div className="px-5 py-4 border-b border-[#1F293D] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
            <Package size={16} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white tracking-tight">ColdChain Escrow</h2>
            <p className="text-[11px] font-mono text-zinc-400">coldchain/v1</p>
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
            <div className="h-24 rounded-xl bg-[#141B29]" />
            <div className="h-24 rounded-xl bg-[#141B29]" />
          </div>
        ) : error ? (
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
        ) : view === 'raw' ? (
          <div className="gno-markdown text-xs text-zinc-300 overflow-x-auto">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
          </div>
        ) : shipments.length === 0 ? (
          <p className="text-sm text-zinc-400">No shipments opened yet.</p>
        ) : (
          <div className="space-y-3">
            {shipments.map((s) => {
              const paid = s.status === 'PAID_SELLER'
              const refunded = s.status === 'REFUNDED_BUYER'
              const open = s.status === 'OPEN'
              return (
                <div
                  key={s.id}
                  className="p-4 rounded-xl bg-[#141B29] border border-[#1F293D] space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#07090E] text-zinc-300 border border-[#1F293D]">
                        #{s.id}
                      </span>
                      <span className="font-mono text-sm font-semibold text-white">{s.sensor}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectProof(s)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#07090E] hover:bg-[#1C2538] border border-[#1F293D] text-[11px] text-sky-300 font-medium"
                      >
                        <FileCheck2 size={11} /> Proof
                      </button>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide ${
                          paid
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : refunded
                              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                        }`}
                      >
                        {s.status}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="bg-[#07090E]/80 rounded-lg p-2 border border-[#1F293D]">
                      <div className="text-[10px] text-zinc-500 uppercase">Escrow</div>
                      <div className="font-mono font-semibold text-white mt-0.5">
                        {formatGnot(s.escrowUgnot)}
                      </div>
                    </div>
                    <div className="bg-[#07090E]/80 rounded-lg p-2 border border-[#1F293D]">
                      <div className="text-[10px] text-zinc-500 uppercase">Safe Band</div>
                      <div className="font-mono text-sky-300 mt-0.5">{formatBoundsC(s.bounds)}</div>
                    </div>
                    <div className="bg-[#07090E]/80 rounded-lg p-2 border border-[#1F293D]">
                      <div className="text-[10px] text-zinc-500 uppercase">Excursions</div>
                      <div
                        className={`font-mono font-semibold mt-0.5 ${
                          s.excursions > 0 ? 'text-amber-400' : 'text-emerald-400'
                        }`}
                      >
                        {s.excursions}
                      </div>
                    </div>
                    <div className="bg-[#07090E]/80 rounded-lg p-2 border border-[#1F293D]">
                      <div className="text-[10px] text-zinc-500 uppercase">Blocks</div>
                      <div className="font-mono text-zinc-300 mt-0.5 truncate" title={s.window}>
                        {s.window}
                      </div>
                    </div>
                  </div>

                  {open && (
                    <button
                      type="button"
                      disabled={!canTransact}
                      onClick={() => onSettle(s.id)}
                      className="w-full py-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <CheckCircle2 size={14} /> Settle Shipment #{s.id} <ArrowUpRight size={13} />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
