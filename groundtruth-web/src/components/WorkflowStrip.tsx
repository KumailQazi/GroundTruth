import { useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Coins,
  Eye,
  Flame,
  Scale,
  ShieldAlert,
  Snowflake,
  Thermometer,
  Undo2,
  XCircle,
} from 'lucide-react'

export function WorkflowStrip() {
  const [showPoster, setShowPoster] = useState(false)

  return (
    <section className="p-4 rounded-2xl bg-[#0E131D] border border-[#1F293D] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Snowflake size={15} className="text-sky-400" />
          <h3 className="text-xs font-semibold text-white tracking-tight">
            How Groundtruth Works — Visual Story
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setShowPoster((v) => !v)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#141B29] hover:bg-[#1C2538] border border-[#1F293D] text-[11px] text-sky-300 font-medium"
        >
          <Eye size={12} /> {showPoster ? 'Hide Infographic' : 'Infographic'}
        </button>
      </div>

      {/* Picture-first 4-panel visual storyboard (understandable without reading prose) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Panel 1: 3 Sensors vote */}
        <div className="relative p-3.5 rounded-xl bg-[#07090E]/90 border border-[#1F293D] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
            <span>1. 3 SENSORS</span>
            <span className="text-sky-400">1 GNOT EACH</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-[11px]">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
              <Thermometer size={16} className="mx-auto mb-1" />
              4.2°C
            </div>
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
              <Thermometer size={16} className="mx-auto mb-1" />
              4.4°C
            </div>
            <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300">
              <Thermometer size={16} className="mx-auto mb-1" />
              15.8°C
            </div>
          </div>
          <div className="text-[11px] text-zinc-400 text-center">2 agree · 1 outlier</div>
          <ArrowRight
            size={14}
            className="hidden lg:block absolute -right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 z-10 bg-[#07090E] rounded-full"
          />
        </div>

        {/* Panel 2: Median & Liar Slashed */}
        <div className="relative p-3.5 rounded-xl bg-[#07090E]/90 border border-[#1F293D] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
            <span>2. CONSENSUS</span>
            <span className="text-emerald-400">MEDIAN</span>
          </div>
          <div className="flex items-center justify-center gap-3 py-1">
            <div className="flex flex-col items-center">
              <Scale size={22} className="text-sky-400" />
              <span className="font-mono text-sm font-bold text-emerald-400 mt-1">4.3°C</span>
            </div>
            <div className="h-10 w-px bg-[#1F293D]" />
            <div className="flex flex-col items-center text-red-400">
              <div className="flex items-center gap-1">
                <ShieldAlert size={18} />
                <XCircle size={14} />
              </div>
              <span className="font-mono text-[11px] mt-1">Liar → 0 GNOT</span>
            </div>
          </div>
          <div className="text-[11px] text-zinc-400 text-center">Cheat = stake slashed</div>
          <ArrowRight
            size={14}
            className="hidden lg:block absolute -right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 z-10 bg-[#07090E] rounded-full"
          />
        </div>

        {/* Panel 3: Safe (2-8°C) -> Seller Paid */}
        <div className="relative p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-[10px] font-mono text-emerald-300">
            <span>3. SAFE (2–8°C)</span>
            <CheckCircle2 size={13} />
          </div>
          <div className="flex items-center justify-center gap-2.5 py-1 font-mono">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-sm font-bold">
              4.3°C
            </span>
            <ArrowRight size={15} className="text-emerald-400" />
            <div className="flex items-center gap-1 text-emerald-300 text-xs font-bold">
              <Coins size={18} /> PAID
            </div>
          </div>
          <div className="text-[11px] text-emerald-300/80 text-center">Seller gets 5.0 GNOT</div>
          <ArrowRight
            size={14}
            className="hidden lg:block absolute -right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 z-10 bg-[#07090E] rounded-full"
          />
        </div>

        {/* Panel 4: Spoiled (>8°C) -> Buyer Refunded */}
        <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-[10px] font-mono text-amber-300">
            <span>4. SPOILED (&gt;8°C)</span>
            <Flame size={13} />
          </div>
          <div className="flex items-center justify-center gap-2.5 py-1 font-mono">
            <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-sm font-bold">
              9.4°C
            </span>
            <ArrowRight size={15} className="text-amber-400" />
            <div className="flex items-center gap-1 text-amber-300 text-xs font-bold">
              <Undo2 size={18} /> REFUND
            </div>
          </div>
          <div className="text-[11px] text-amber-300/80 text-center">Buyer gets 5.0 GNOT back</div>
        </div>
      </div>

      {showPoster && (
        <div className="rounded-xl overflow-hidden border border-[#1F293D] bg-[#07090E]">
          <img
            src="/architecture.jpg"
            alt="Groundtruth 4-Stage Architecture Diagram"
            className="w-full h-auto block"
          />
        </div>
      )}
    </section>
  )
}
