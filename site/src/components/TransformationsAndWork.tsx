import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ArrowUpRight, MoveHorizontal } from 'lucide-react';
import { BEFORE_AFTER_CASES, LIVE_DEMO_LINKS } from '../data/studioData';
import { trackSiteEvent } from '../utils/siteAnalytics';
import { Reveal } from './Reveal';

export function TransformationsAndWork() {
  const [activePairIdx, setActivePairIdx] = useState(0);
  const [sliderPos, setSliderPos] = useState(50);
  const [draggingSlider, setDraggingSlider] = useState(false);
  const sliderRef = useRef<HTMLDivElement | null>(null);

  const activeCase = BEFORE_AFTER_CASES[activePairIdx];

  const updateSliderFromClientX = useCallback((clientX: number) => {
    const el = sliderRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(4, Math.min(96, Math.round(pct * 10) / 10)));
  }, []);

  const handleSliderPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingSlider(true);
    updateSliderFromClientX(e.clientX);
  };

  const handleSliderPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingSlider) return;
    updateSliderFromClientX(e.clientX);
  };

  const handleSliderPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingSlider) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDraggingSlider(false);
  };

  const handleSliderKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSliderPos((p) => Math.max(4, p - 4));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSliderPos((p) => Math.min(96, p + 4));
    }
  };

  return (
    <section
      id="work"
      className="bg-[#121514] topo-field text-[#ebe8e0] border-t border-white/[0.06] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="type-sm font-medium text-[#a9c2b3] mb-3">Selected work</p>
              <h2 className="type-heading text-[#ebe8e0]">
                Drag across to see the difference.
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Choose transformation example"
              className="grid grid-cols-1 sm:inline-flex rounded border border-white/10 bg-[#1b201e] p-1 gap-1"
            >
              {BEFORE_AFTER_CASES.map((item, idx) => (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={activePairIdx === idx}
                  onClick={() => {
                    setActivePairIdx(idx);
                    setSliderPos(50);
                  }}
                  className={`rounded px-4 py-2 type-sm font-medium text-left sm:text-center whitespace-nowrap t-surface ${
                    activePairIdx === idx
                      ? 'bg-[#8fa899] text-[#0f1311]'
                      : 'text-[#888a84] hover:text-[#ebe8e0]'
                  }`}
                >
                  {item.title}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="mt-10 overflow-hidden rounded-lg border border-white/12 bg-[#1b201e]">
            <div className="grid grid-cols-2 sm:grid-cols-3 items-center border-b border-white/[0.1] bg-[#161a18] px-4 py-3.5 sm:px-6 gap-2">
              <button
                type="button"
                onClick={() => setSliderPos(92)}
                className="inline-flex items-center gap-2.5 text-left group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a9c2b3] rounded"
              >
                <span className="inline-flex items-center rounded border border-white/20 bg-[#232926] px-3 py-1 text-xs sm:text-sm font-bold tracking-[0.12em] uppercase text-[#ebe8e0] group-hover:border-white/40 t-surface">
                  Before
                </span>
                <span className="hidden sm:inline type-sm text-[#b9b8b0] group-hover:text-[#ebe8e0] t-surface">
                  Original site
                </span>
              </button>

              <span className="hidden sm:block text-center text-xs font-medium uppercase tracking-[0.14em] text-[#888a84]">
                Drag to compare
              </span>

              <button
                type="button"
                onClick={() => setSliderPos(8)}
                className="inline-flex items-center justify-end gap-2.5 text-right group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a9c2b3] rounded"
              >
                <span className="hidden sm:inline type-sm font-medium text-[#ebe8e0] group-hover:text-[#a9c2b3] t-surface">
                  KCG Consulting build
                </span>
                <span className="inline-flex items-center rounded bg-[#8fa899] px-3 py-1 text-xs sm:text-sm font-bold tracking-[0.12em] uppercase text-[#0f1311] group-hover:bg-[#a9c2b3] t-surface">
                  After
                </span>
              </button>
            </div>

            <div
              ref={sliderRef}
              role="slider"
              tabIndex={0}
              aria-label={`Before and after comparison for ${activeCase.title}`}
              aria-valuemin={4}
              aria-valuemax={96}
              aria-valuenow={Math.round(sliderPos)}
              onPointerDown={handleSliderPointerDown}
              onPointerMove={handleSliderPointerMove}
              onPointerUp={handleSliderPointerUp}
              onKeyDown={handleSliderKeyDown}
              className="relative aspect-[16/9] w-full overflow-hidden select-none touch-none cursor-ew-resize focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a9c2b3]"
            >
              {BEFORE_AFTER_CASES.map((item, idx) => {
                const visible = idx === activePairIdx;
                return (
                  <div
                    key={item.id}
                    aria-hidden={!visible}
                    className={`absolute inset-0 t-surface ${
                      visible ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  >
                    <img
                      src={item.afterSrc}
                      alt={item.afterAlt}
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                    <div
                      className="absolute inset-0"
                      style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                    >
                      <img
                        src={item.beforeSrc}
                        alt={item.beforeAlt}
                        draggable={false}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                );
              })}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 z-30 w-[2.5px] bg-[#a9c2b3] shadow-[0_0_16px_rgba(169,194,179,0.55)]"
                style={{ left: `${sliderPos}%` }}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#a9c2b3] bg-[#121514]/95 text-[#ebe8e0] shadow-xl">
                  <MoveHorizontal className="h-5 w-5" />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-white/[0.08] px-5 py-4 sm:px-6">
              <p className="type-sm text-[#888a84]">{activeCase.caption}</p>
              <div className="flex items-center gap-3 sm:w-48 shrink-0">
                <label htmlFor="ba-range" className="text-xs font-medium text-[#888a84]">
                  Slide
                </label>
                <input
                  id="ba-range"
                  type="range"
                  min={4}
                  max={96}
                  value={Math.round(sliderPos)}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  className="w-full accent-[#8fa899] cursor-pointer"
                />
              </div>
            </div>
          </div>
        </Reveal>

        {/* Live Hosted Demo Plates */}
        <Reveal delayMs={120}>
          <div className="mt-20 pt-14 border-t border-white/[0.07]">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-8">
              <h3 className="font-display text-2xl sm:text-3xl text-[#ebe8e0]">
                Tap through live builds
              </h3>
              <span className="type-sm text-[#888a84]">
                Different aesthetics crafted for each industry
              </span>
            </div>

            <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
              {LIVE_DEMO_LINKS.map((demo) => (
                <a
                  key={demo.id}
                  href={demo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackSiteEvent('demo_click', demo.title)}
                  className="group block rounded-lg border border-white/10 bg-[#1b201e] overflow-hidden hover:border-[#a9c2b3]/55 t-surface"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#121514] border-b border-white/[0.07]">
                    <img
                      src={demo.imageSrc}
                      alt={demo.imageAlt}
                      loading="lazy"
                      className="h-full w-full object-cover object-top group-hover:scale-[1.03] t-transform"
                    />
                  </div>
                  <div className="p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#a9c2b3]">{demo.niche}</span>
                      <ArrowUpRight
                        className="h-4 w-4 text-[#888a84] group-hover:text-[#a9c2b3] t-surface"
                        aria-hidden="true"
                      />
                    </div>
                    <h4 className="mt-2 font-display text-xl text-[#ebe8e0] group-hover:text-[#a9c2b3] t-surface">
                      {demo.title}
                    </h4>
                    <p className="mt-1.5 type-sm text-[#888a84]">{demo.description}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
