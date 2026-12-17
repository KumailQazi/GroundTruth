import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ExternalLink, RefreshCw } from 'lucide-react'
import { MAINNET_ADD_TXS, NETWORKS, type NetworkId } from '../lib/networks'

interface MarkdownPanelProps {
  title: string
  subtitle: string
  pkgPath: string
  network: NetworkId
  markdown: string
  loading: boolean
  error: string
  onRefresh: () => void
  subpathControl?: React.ReactNode
}

export function MarkdownPanel({
  title,
  subtitle,
  pkgPath,
  network,
  markdown,
  loading,
  error,
  onRefresh,
  subpathControl,
}: MarkdownPanelProps) {
  const gnowebUrl = `${NETWORKS[network].gnowebBase}/${pkgPath.replace(/^gno\.land\//, '')}`

  return (
    <section className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
      <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-900">
        <div>
          <h2 className="text-base font-semibold text-slate-100">{title}</h2>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Refresh Render()"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <a
            href={gnowebUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-400 text-xs font-medium transition-colors"
          >
            gnoweb <ExternalLink size={13} />
          </a>
        </div>
      </div>

      {subpathControl && (
        <div className="px-5 py-2.5 border-b border-slate-800/80 bg-slate-950/40">
          {subpathControl}
        </div>
      )}

      <div className="p-5 overflow-x-auto flex-1">
        {loading && !markdown ? (
          <p className="text-sm text-slate-400">Querying {network} via abci_query...</p>
        ) : error ? (
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-amber-950/40 border border-amber-700/50 text-amber-200 text-xs">
              {error}
            </div>
            {network === 'gnoland-1' && (
              <div className="text-xs text-slate-300 space-y-2">
                <p className="text-slate-400">
                  All 3 <code className="text-emerald-400">MsgAddPackage</code> transactions are confirmed on{' '}
                  <code className="text-sky-400">gnoland-1</code> (parked inert pending GovDAO activation):
                </p>
                <ul className="space-y-1.5 font-mono text-[11px]">
                  {MAINNET_ADD_TXS.map((tx) => (
                    <li key={tx.txHash} className="bg-slate-950/70 p-2 rounded border border-slate-800">
                      <span className="text-sky-400">{tx.pkg}</span> · h={tx.height} ·{' '}
                      <span className="text-emerald-400 break-all">{tx.txHash}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="gno-markdown text-sm text-slate-200 leading-relaxed">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
          </div>
        )}
      </div>
    </section>
  )
}
