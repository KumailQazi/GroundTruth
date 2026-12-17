import { useState } from 'react'
import { Check, Copy, ExternalLink, ShieldCheck, X } from 'lucide-react'
import { MAINNET_ADD_TXS, NETWORKS, REALM_PATHS, type NetworkId } from '../lib/networks'
import { formatBoundsC, formatGnot, type ParsedShipment, type ParsedWitness } from '../lib/parseRender'

interface AuditModalProps {
  shipment: ParsedShipment | null
  witnesses: ParsedWitness[]
  network: NetworkId
  onClose: () => void
}

export function AuditModal({ shipment, witnesses, network, onClose }: AuditModalProps) {
  const [copied, setCopied] = useState(false)
  if (!shipment) return null

  const verdictReason =
    shipment.status === 'PAID_SELLER'
      ? 'Zero temperature excursions across the block window, intact witness quorum, and zero unresolved equivocation conflicts.'
      : shipment.status === 'REFUNDED_BUYER'
        ? `Fail-closed refund triggered (${shipment.excursions} excursion(s) / insufficient valid quorum coverage / unresolved conflict).`
        : 'Escrow open — awaiting window endHeight and permissionless Settle() call.'

  const proofPayload = JSON.stringify(
    {
      protocol: 'Groundtruth / ColdChain',
      network,
      realm: REALM_PATHS.coldchain,
      feedRealm: REALM_PATHS.groundtruth,
      shipmentId: `#${shipment.id}`,
      sensorId: shipment.sensor,
      blockWindow: shipment.window,
      boundsMilliC: shipment.bounds,
      escrowUgnot: shipment.escrowUgnot,
      excursions: shipment.excursions,
      status: shipment.status,
      verdictReason,
      witnesses: witnesses.map((w) => ({
        address: w.address,
        status: w.status,
        stakeUgnot: w.stakeUgnot,
        conflicts: w.conflicts,
      })),
    },
    null,
    2,
  )

  function copyProof() {
    void navigator.clipboard.writeText(proofPayload)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const gnowebUrl = `${NETWORKS[network].gnowebBase}/${REALM_PATHS.coldchain.replace(/^gno\.land\//, '')}`

  const isOnyx = network === 'onyx-1'
  const shipmentTx =
    isOnyx && shipment.id === '1'
      ? { hash: '4wqRo6eiLsAekjiW0uNSEzzCxqRMFj6AzkOmAAB90sI=', height: '1882164', median: '4.3 °C' }
      : isOnyx && shipment.id === '2'
        ? { hash: 'v4ZYx2/cFo5hfHmqXRvEeewpw1ihrg3PEjS8WXCstfU=', height: '1882174', median: '9.4 °C' }
        : null

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="audit-certificate w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#0E131D] border border-[#1F293D] rounded-2xl shadow-2xl">
        <div className="px-5 py-4 border-b border-[#1F293D] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">
              On-Chain Attestation Certificate · Shipment #{shipment.id}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-[#141B29]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="p-3.5 rounded-xl bg-[#141B29] border border-[#1F293D] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-zinc-400">Settlement Verdict</span>
              <span
                className={`px-2 py-0.5 rounded-full font-semibold ${
                  shipment.status === 'PAID_SELLER'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : shipment.status === 'REFUNDED_BUYER'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-sky-500/20 text-sky-300'
                }`}
              >
                {shipment.status}
              </span>
            </div>
            <p className="text-zinc-300 leading-relaxed">{verdictReason}</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 font-mono">
            <div className="p-2.5 rounded-lg bg-[#07090E] border border-[#1F293D]">
              <div className="text-[10px] text-zinc-500">SENSOR</div>
              <div className="text-white mt-0.5">{shipment.sensor}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-[#07090E] border border-[#1F293D]">
              <div className="text-[10px] text-zinc-500">ESCROW</div>
              <div className="text-emerald-400 mt-0.5">{formatGnot(shipment.escrowUgnot)}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-[#07090E] border border-[#1F293D]">
              <div className="text-[10px] text-zinc-500">SAFE BAND</div>
              <div className="text-sky-300 mt-0.5">{formatBoundsC(shipment.bounds)}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-[#07090E] border border-[#1F293D]">
              <div className="text-[10px] text-zinc-500">BLOCK WINDOW</div>
              <div className="text-zinc-200 mt-0.5">{shipment.window}</div>
            </div>
          </div>

          {shipmentTx && (
            <div className="p-2.5 rounded-lg bg-[#07090E] border border-[#1F293D] font-mono text-[11px] space-y-1">
              <div className="text-zinc-400">
                Median: <span className="text-white">{shipmentTx.median}</span> · Settled block:{' '}
                <span className="text-white">#{shipmentTx.height}</span>
              </div>
              <div className="truncate text-emerald-400">TX: {shipmentTx.hash}</div>
            </div>
          )}

          {witnesses.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-medium text-zinc-400">Verifying Witnesses</div>
              <div className="p-2.5 rounded-lg bg-[#07090E] border border-[#1F293D] font-mono text-[11px] space-y-1">
                {witnesses.map((w) => (
                  <div key={w.address} className="flex items-center justify-between gap-2">
                    <span className="text-zinc-300 truncate">
                      {w.address.slice(0, 12)}...{w.address.slice(-6)}
                    </span>
                    <span className={w.status === 'SLASHED' ? 'text-red-400' : 'text-emerald-400'}>
                      {w.status} · {formatGnot(w.stakeUgnot)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="text-[11px] font-medium text-zinc-400">
              {network === 'onyx-1' ? 'Onyx-1 Proven TXs' : 'Mainnet MsgAddPackage TXs'}
            </div>
            <div className="p-2.5 rounded-lg bg-[#07090E] border border-[#1F293D] font-mono text-[11px] space-y-1 text-zinc-300">
              {network === 'onyx-1' ? (
                <>
                  <div>PAID_SELLER: <span className="text-emerald-400">4wqRo6eiLsAekjiW0uNSEzzCxqRMFj6AzkOmAAB90sI=</span></div>
                  <div>REFUNDED_BUYER: <span className="text-amber-400">v4ZYx2/cFo5hfHmqXRvEeewpw1ihrg3PEjS8WXCstfU=</span></div>
                  <div>SLASH (20% bounty): <span className="text-sky-400">6aUE6eigg+C/0ZPzoMHMUtqZrvv+/8Nurd+0CMBGUvo=</span></div>
                </>
              ) : (
                MAINNET_ADD_TXS.map((t) => (
                  <div key={t.txHash} className="truncate">
                    {t.pkg}: <span className="text-sky-400">{t.txHash}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copyProof}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141B29] hover:bg-[#1C2538] border border-[#1F293D] text-zinc-200 font-medium"
              >
                {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                {copied ? 'Copied JSON' : 'Copy JSON'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141B29] hover:bg-[#1C2538] border border-[#1F293D] text-zinc-200 font-medium"
              >
                Print / Save PDF
              </button>
            </div>
            <a
              href={gnowebUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold"
            >
              Verify on gnoweb <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
