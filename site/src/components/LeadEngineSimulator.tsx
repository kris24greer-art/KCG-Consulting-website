import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Bell, MessageSquare, PhoneMissed, Play, RotateCcw, Star } from 'lucide-react';
import { SIMULATOR_SCENARIOS, type SimulatorNicheId } from '../data/studioData';
import { trackSiteEvent } from '../utils/siteAnalytics';
import { Reveal } from './Reveal';

interface LeadEngineSimulatorProps {
  customBusiness: string;
  onCustomBusinessChange: (value: string) => void;
  onRequestLiveDemo: () => void;
}

const BEATS = [
  { time: '0:00', title: 'Missed call on a job', icon: PhoneMissed },
  { time: '0:15', title: 'Auto text in your name', icon: MessageSquare },
  { time: '0:22', title: 'Lead alert to your cell', icon: Bell },
  { time: 'Post-job', title: '1-tap Google review', icon: Star },
] as const;

export function LeadEngineSimulator({
  customBusiness,
  onCustomBusinessChange,
  onRequestLiveDemo,
}: LeadEngineSimulatorProps) {
  const [nicheId, setNicheId] = useState<SimulatorNicheId>('trades');
  const [stepIdx, setStepIdx] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const timersRef = useRef<number[]>([]);

  const scenario =
    SIMULATOR_SCENARIOS.find((s) => s.id === nicheId) ?? SIMULATOR_SCENARIOS[0];

  const activeBizName = customBusiness.trim().replace(/\.+$/, '') || scenario.defaultBusinessName;
  const autoTextReply = scenario.autoTextTemplate.replace('{{BIZ}}', activeBizName);
  const reviewInvite = scenario.reviewTemplate.replace('{{BIZ}}', activeBizName);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const playSimulation = () => {
    trackSiteEvent('simulator_play', scenario.label);
    clearTimers();
    setIsPlaying(true);
    setStepIdx(0);
    [950, 2050, 3200].forEach((delay, idx) => {
      const id = window.setTimeout(() => {
        setStepIdx(idx + 1);
        if (idx === 2) setIsPlaying(false);
      }, delay);
      timersRef.current.push(id);
    });
  };

  const resetSimulation = () => {
    clearTimers();
    setIsPlaying(false);
    setStepIdx(0);
  };

  const progress = ((stepIdx + 1) / BEATS.length) * 100;

  return (
    <section
      id="demo"
      className="bg-[#161a18] ambient-sage text-[#ebe8e0] border-t border-white/[0.06] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="type-sm font-medium text-[#a9c2b3] mb-3">
                Interactive 60-second demo
              </p>
              <h2 className="type-heading text-[#ebe8e0]">
                Watch a missed call turn into a booked job.
              </h2>
              <p className="mt-4 type-body text-[#888a84]">
                Most callers hang up instead of leaving a voicemail. Type your business name below
                and see how fast your phone replies.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Choose business type"
              className="grid grid-cols-2 sm:inline-flex rounded border border-white/10 bg-[#1b201e] p-1 gap-1"
            >
              {SIMULATOR_SCENARIOS.map((item) => (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={nicheId === item.id}
                  onClick={() => {
                    trackSiteEvent('simulator_niche', item.label);
                    clearTimers();
                    setIsPlaying(false);
                    setNicheId(item.id);
                    setStepIdx(1);
                  }}
                  className={`rounded px-3.5 py-2 type-sm font-medium whitespace-nowrap t-surface ${
                    nicheId === item.id
                      ? 'bg-[#8fa899] text-[#0f1311]'
                      : 'text-[#888a84] hover:text-[#ebe8e0]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delayMs={90}>
          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
            {/* Left: Personalizer + Play Controls + Clean Timeline */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <label
                  htmlFor="sim-biz-input"
                  className="block text-xs font-medium uppercase tracking-wider text-[#888a84]"
                >
                  Test with your own business name
                </label>
                <input
                  id="sim-biz-input"
                  type="text"
                  maxLength={42}
                  value={customBusiness}
                  onChange={(e) => onCustomBusinessChange(e.target.value)}
                  placeholder={scenario.defaultBusinessName}
                  className="mt-2 h-11 w-full rounded border border-white/12 bg-[#1b201e] px-4 type-sm text-[#ebe8e0] placeholder:text-[#666963] focus:border-[#a9c2b3] focus:outline-none t-surface"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={playSimulation}
                  disabled={isPlaying}
                  className="inline-flex h-11 items-center gap-2 rounded bg-[#8fa899] px-5 type-sm font-medium text-[#0f1311] hover:bg-[#7c9686] disabled:opacity-60 t-surface"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isPlaying ? 'Playing sequence...' : 'Play 60-second demo'}</span>
                </button>
                <button
                  type="button"
                  onClick={resetSimulation}
                  aria-label="Reset simulation"
                  className="inline-flex h-11 items-center gap-1.5 rounded border border-white/12 px-4 type-sm text-[#888a84] hover:text-[#ebe8e0] hover:border-white/25 t-surface"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="h-0.5 w-full rounded bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[#a9c2b3] t-width"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {BEATS.map((beat, idx) => {
                  const Icon = beat.icon;
                  const active = stepIdx === idx;
                  return (
                    <button
                      key={beat.title}
                      type="button"
                      onClick={() => {
                        clearTimers();
                        setIsPlaying(false);
                        setStepIdx(idx);
                      }}
                      className={`w-full py-4 px-1 text-left flex items-center justify-between gap-4 t-surface ${
                        active ? 'text-[#ebe8e0]' : 'text-[#888a84] hover:text-[#ebe8e0]'
                      }`}
                    >
                      <span className="flex items-center gap-3.5">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border t-surface ${
                            active
                              ? 'border-[#a9c2b3] bg-[#8fa899]/20 text-[#a9c2b3]'
                              : 'border-white/10 bg-[#1b201e] text-[#888a84]'
                          }`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className={`type-sm ${active ? 'font-semibold' : 'font-medium'}`}>
                          {beat.title}
                        </span>
                      </span>
                      <span className="type-sm tabular text-[#a9c2b3]">{beat.time}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-xs text-[#888a84]">
                  Want to test this live on your own phone?
                </span>
                <button
                  type="button"
                  onClick={onRequestLiveDemo}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#a9c2b3] hover:text-[#ebe8e0] t-surface"
                >
                  <span>
                    Request a live demo
                    {customBusiness.trim() ? ` for ${customBusiness.trim()}` : ''}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Right: Brushed-Titanium Smartphone Frame */}
            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="w-full max-w-[390px] rounded-[2.25rem] border border-white/14 bg-[#1b201e] p-3 shadow-2xl">
                <div className="rounded-[1.7rem] bg-[#121514] border border-white/[0.07] overflow-hidden">
                  <div className="flex items-center justify-between px-6 pt-3.5 pb-2 text-[11px] font-medium text-[#b9b8b0] tabular">
                    <span>2:14</span>
                    <div
                      aria-hidden="true"
                      className="h-4 w-20 rounded-full bg-[#1e2421] border border-white/[0.06]"
                    />
                    <span>5G</span>
                  </div>

                  <div className="border-b border-white/[0.08] px-5 py-3 text-center">
                    <p className="type-sm font-semibold text-[#ebe8e0] truncate">{activeBizName}</p>
                    <p className="text-[11px] text-[#888a84]">Verified local text · No voice bot</p>
                  </div>

                  <div className="p-4 space-y-3 min-h-[340px]">
                    <div className="rounded-xl bg-[#181d1b] border border-white/[0.08] px-3.5 py-2.5 flex items-start gap-2.5">
                      <PhoneMissed
                        className="h-4 w-4 text-[#a9c2b3] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="text-xs leading-relaxed">
                        <span className="font-medium text-[#ebe8e0]">
                          Missed call · {scenario.callerName}
                        </span>
                        <p className="text-[#888a84] mt-0.5">{scenario.missedContext}</p>
                      </div>
                    </div>

                    {stepIdx >= 1 && (
                      <div className="space-y-2.5">
                        <div className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-[#8fa899] px-3.5 py-2.5 text-[#0f1311]">
                          <p className="text-[10px] font-semibold opacity-75 tabular mb-0.5">
                            Auto text · 0:15
                          </p>
                          <p className="text-xs leading-relaxed font-medium">{autoTextReply}</p>
                        </div>

                        <div className="mr-auto max-w-[86%] rounded-2xl rounded-tl-sm bg-[#212825] border border-white/[0.07] px-3.5 py-2.5 text-[#ebe8e0]">
                          <p className="text-[10px] text-[#888a84] tabular mb-0.5">
                            {scenario.callerName} · 0:21
                          </p>
                          <p className="text-xs leading-relaxed text-[#dcd9d1]">
                            {scenario.callerReply}
                          </p>
                        </div>
                      </div>
                    )}

                    {stepIdx >= 2 && (
                      <div className="rounded-xl bg-[#1e2421] border border-[#a9c2b3]/35 px-3.5 py-2.5 flex items-start gap-2.5">
                        <Bell
                          className="h-4 w-4 text-[#a9c2b3] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="text-xs leading-relaxed">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#a9c2b3] tabular">
                            Owner cell alert · 0:22
                          </span>
                          <p className="text-[#ebe8e0] mt-0.5">{scenario.ownerAlert}</p>
                        </div>
                      </div>
                    )}

                    {stepIdx >= 3 && (
                      <div className="rounded-xl bg-[#181d1b] border border-white/10 px-3.5 py-2.5 flex items-start gap-2.5">
                        <Star
                          className="h-4 w-4 text-[#a9c2b3] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="text-xs leading-relaxed">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#a9c2b3]">
                            1-Tap Google review
                          </span>
                          <p className="text-[#b9b8b0] mt-0.5">{reviewInvite}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pb-3 pt-1 flex justify-center">
                    <div aria-hidden="true" className="h-1 w-24 rounded-full bg-white/15" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
