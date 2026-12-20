import { DrainRing } from "@/components/drain-ring";
import { PreviewChrome } from "@/components/preview-chrome";
import { SAMPLE_URL } from "@/lib/sample";

export function HeroPreview() {
  return (
    <PreviewChrome url={SAMPLE_URL}>
      <div className="app-shell">
        <aside className="app-side">
          <p className="px-2 pb-3 text-sm font-semibold text-white">Summit Forum</p>
          <p className="px-2 pb-1 text-[10px] uppercase tracking-wider text-stone-500">Forum</p>
          {["Home", "Agenda", "Timer", "5%", "Deep Dive", "Parking Lot", "Goals"].map((item) => (
            <span key={item} className={`app-nav-item ${item === "Home" ? "active" : ""}`}>
              {item}
            </span>
          ))}
        </aside>
        <div className="app-main space-y-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-stone-500">EO Midwest</p>
              <p className="text-lg font-semibold text-stone-900">Good afternoon, Alex</p>
            </div>
            <span className="badge badge-amber">Private</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-[1.2fr_0.8fr]">
            <div className="mini-card p-3">
              <p className="text-[11px] uppercase tracking-wider text-stone-500">Next meeting</p>
              <p className="mt-1 text-sm font-semibold text-stone-900">Forum Meeting</p>
              <p className="text-xs text-stone-500">Thu, Jan 15 · 12:00–4:00 PM</p>
              <p className="mt-2 text-xs text-stone-600">The Foundry Room · 7 attending</p>
              <div className="mt-3 border-t border-stone-100 pt-2 text-xs text-amber-800">Open agenda →</div>
            </div>
            <div className="mini-card flex flex-col items-center justify-center p-3 text-stone-900">
              <p className="text-[11px] uppercase tracking-wider text-stone-500">Meeting timer</p>
              <DrainRing progress={0.62} tone="#059669" size={108} stroke={7}>
                <p className="text-xl font-semibold tabular-nums">4:12</p>
              </DrainRing>
              <p className="text-[11px] text-stone-500">5% · Alex Rivera</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="mini-card p-3">
              <p className="text-xs font-semibold text-stone-900">My goals</p>
              <p className="mt-2 text-xs text-stone-700">Close two wholesale accounts</p>
              <p className="mt-1 text-[11px] text-stone-500">1-month · wager: host the next social</p>
            </div>
            <div className="mini-card p-3">
              <p className="text-xs font-semibold text-stone-900">Parking lot</p>
              <p className="mt-2 border-l-2 border-amber-400 pl-2 text-xs text-stone-700">
                Should I step back from daily ops?
              </p>
              <span className="badge badge-eq mt-2">EQ</span>
            </div>
          </div>
        </div>
      </div>
    </PreviewChrome>
  );
}
