import { useMemo, useState } from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import {
  CORE_TIERS,
  FOUNDING_DISCOUNT_ACTIVE,
  PLAIN_TERMS,
  POWER_ADDONS,
  SMART_BUNDLE,
  STUDIO,
  TIER3_OVERHAUL,
  type AddonId,
  type CoreTierId,
  type PricingSelectionTransfer,
} from '../data/studioData';
import { Reveal } from './Reveal';

interface PricingAndAddOnsProps {
  onSelectPlan: (selection: PricingSelectionTransfer) => void;
}

export function PricingAndAddOns({ onSelectPlan }: PricingAndAddOnsProps) {
  const [selectedCore, setSelectedCore] = useState<CoreTierId>('tier2');
  const [addons, setAddons] = useState<Record<AddonId, boolean>>({
    aiConcierge: false,
    crmHub: false,
  });

  const foundingApplied = FOUNDING_DISCOUNT_ACTIVE;

  const toggleAddon = (id: AddonId) => {
    setAddons((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const applySmartBundle = () => {
    setSelectedCore('tier2');
    setAddons({ aiConcierge: true, crmHub: true });
  };

  const summary = useMemo(() => {
    const tier = CORE_TIERS[selectedCore];
    const baseSetup = foundingApplied ? tier.foundingSetup : tier.standardSetup;
    const aiSetup = addons.aiConcierge ? POWER_ADDONS.aiConcierge.setupFee : 0;
    const crmSetup = addons.crmHub ? POWER_ADDONS.crmHub.setupFee : 0;
    const setupTotal = baseSetup + aiSetup + crmSetup;

    const isSmartBundle = selectedCore === 'tier2' && addons.aiConcierge && addons.crmHub;
    const rawMonthly =
      tier.monthlyRate +
      (addons.aiConcierge ? POWER_ADDONS.aiConcierge.monthlyRate : 0) +
      (addons.crmHub ? POWER_ADDONS.crmHub.monthlyRate : 0);
    const monthlyTotal = isSmartBundle ? SMART_BUNDLE.monthlyTotal : rawMonthly;

    const parts = [tier.shortName];
    if (addons.aiConcierge) parts.push('AI Concierge');
    if (addons.crmHub) parts.push('Connected CRM');

    const label = isSmartBundle ? 'Tier 2 Smart Bundle (Lead Engine + AI + CRM)' : parts.join(' + ');
    const contract6MoValue = setupTotal + monthlyTotal * STUDIO.initialCommitmentMonths;

    return {
      setupTotal,
      monthlyTotal,
      isSmartBundle,
      label,
      contract6MoValue,
    };
  }, [selectedCore, foundingApplied, addons]);

  const carrySelection = () => {
    onSelectPlan({
      mode: 'core',
      label: summary.label,
      summaryLine: `${summary.label} · $${summary.setupTotal.toLocaleString()} setup + $${summary.monthlyTotal}/mo${
        foundingApplied ? ' (Founding $500 off)' : ''
      }`,
      contract6MoValue: summary.contract6MoValue,
    });
  };

  const carryOverhaul = () => {
    onSelectPlan({
      mode: 'overhaul',
      label: 'Tier 3: Full Business Suite Overhaul',
      summaryLine: 'Tier 3: Full Business Suite Overhaul · Free 15-Min Systems Audit',
      contract6MoValue:
        (foundingApplied ? TIER3_OVERHAUL.setupWithCredit : TIER3_OVERHAUL.setupStart) +
        TIER3_OVERHAUL.monthlyStart * STUDIO.initialCommitmentMonths,
    });
  };

  return (
    <section
      id="pricing"
      className="bg-[#161a18] ambient-sage text-[#ebe8e0] border-t border-white/[0.06] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="type-sm font-medium text-[#a9c2b3] mb-3">Plans &amp; pricing</p>
              <h2 className="type-heading text-[#ebe8e0]">
                Simple tiers. Clear differences.
              </h2>
              <p className="mt-3 type-body text-[#888a84]">
                Select a core plan below, toggle optional add-ons if you need them, or book a free
                systems audit for a full overhaul.
              </p>
            </div>

            {foundingApplied && (
              <div className="rounded border border-[#8fa899]/30 bg-[#1b201e] px-4 py-3 type-sm tabular">
                <span className="font-medium text-[#ebe8e0]">Founding Local Rate:</span>{' '}
                <span className="text-[#a9c2b3]">$500 off setup</span>{' '}
                <span className="text-[#888a84]">(first 5 partners)</span>
              </div>
            )}
          </div>
        </Reveal>

        {/* Clean 3-Column Tier Grid (Zero Redundant Duplicate Buttons) */}
        <Reveal delayMs={80}>
          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3 items-stretch">
            {(['tier1', 'tier2'] as CoreTierId[]).map((id) => {
              const tier = CORE_TIERS[id];
              const active = selectedCore === id;
              const isFlagship = id === 'tier2';
              const setup = foundingApplied ? tier.foundingSetup : tier.standardSetup;

              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCore(id)}
                  className={`rounded-lg border text-left p-7 flex flex-col justify-between t-surface ${
                    isFlagship ? 'border-t-2 border-t-[#a9c2b3]' : ''
                  } ${
                    active
                      ? 'border-[#a9c2b3]/70 bg-[#212825] shadow-xl'
                      : isFlagship
                      ? 'border-white/14 bg-[#1d2320] hover:border-[#a9c2b3]/45'
                      : 'border-white/[0.08] bg-[#181d1b] hover:border-white/20'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-xs font-medium tracking-wide uppercase ${
                          isFlagship ? 'text-[#a9c2b3]' : 'text-[#888a84]'
                        }`}
                      >
                        {tier.tag}
                      </p>
                      <span
                        className={`text-xs font-medium ${
                          active ? 'text-[#a9c2b3]' : 'text-[#888a84]'
                        }`}
                      >
                        {active ? 'Selected' : 'Select'}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-2xl text-[#ebe8e0]">{tier.name}</h3>
                    <p className="mt-2 type-sm text-[#888a84]">{tier.tagline}</p>

                    <div className="mt-6 border-y border-white/[0.08] py-5 tabular">
                      <p className="font-display text-4xl text-[#ebe8e0]">
                        ${tier.monthlyRate}
                        <span className="type-sm font-body text-[#888a84]"> / mo</span>
                      </p>
                      <p className="mt-1.5 type-sm text-[#b9b8b0]">
                        Setup:{' '}
                        {foundingApplied && (
                          <span className="line-through text-[#888a84] mr-1.5">
                            ${tier.standardSetup.toLocaleString()}
                          </span>
                        )}
                        <span className="text-[#a9c2b3] font-medium">
                          ${setup.toLocaleString()}
                          {foundingApplied ? ' Founding' : ''}
                        </span>
                      </p>
                    </div>

                    <ul className="mt-6 space-y-3">
                      {tier.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 type-sm text-[#d6d3cb]">
                          <Check
                            className="h-4 w-4 shrink-0 text-[#a9c2b3] mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-4">
                    <span
                      className={`flex h-10 w-full items-center justify-center gap-2 rounded type-sm font-medium t-surface ${
                        active
                          ? 'bg-[#8fa899]/20 border border-[#a9c2b3]/60 text-[#ebe8e0]'
                          : 'border border-white/12 text-[#b9b8b0]'
                      }`}
                    >
                      {active ? (
                        <>
                          <Check className="h-4 w-4 text-[#a9c2b3]" aria-hidden="true" />
                          <span>Selected foundation</span>
                        </>
                      ) : (
                        <span>Choose {id === 'tier1' ? 'Tier 1' : 'Tier 2'}</span>
                      )}
                    </span>
                  </div>
                </button>
              );
            })}

            {/* Tier 3: Dedicated Full Suite Overhaul */}
            <div className="rounded-lg border border-white/[0.08] bg-[#181d1b] p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium tracking-wide uppercase text-[#888a84]">
                  {TIER3_OVERHAUL.tag}
                </p>
                <h3 className="mt-2 font-display text-2xl text-[#ebe8e0]">
                  {TIER3_OVERHAUL.name}
                </h3>
                <p className="mt-2 type-sm text-[#888a84]">{TIER3_OVERHAUL.tagline}</p>

                <div className="mt-6 border-y border-white/[0.08] py-5 tabular">
                  <p className="font-display text-4xl text-[#ebe8e0]">
                    From ${TIER3_OVERHAUL.monthlyStart}
                    <span className="type-sm font-body text-[#888a84]"> / mo</span>
                  </p>
                  <p className="mt-1.5 type-sm text-[#b9b8b0]">
                    Overhaul:{' '}
                    <span className="text-[#a9c2b3] font-medium">
                      From $
                      {(foundingApplied
                        ? TIER3_OVERHAUL.setupWithCredit
                        : TIER3_OVERHAUL.setupStart
                      ).toLocaleString()}
                    </span>{' '}
                    <span className="text-[#888a84]">(50/50 split)</span>
                  </p>
                </div>

                <ul className="mt-6 space-y-3">
                  {TIER3_OVERHAUL.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 type-sm text-[#d6d3cb]">
                      <Check
                        className="h-4 w-4 shrink-0 text-[#a9c2b3] mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-4">
                <button
                  type="button"
                  onClick={carryOverhaul}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded border border-white/16 bg-white/[0.03] type-sm font-medium text-[#ebe8e0] hover:border-[#a9c2b3] hover:text-[#a9c2b3] t-surface"
                >
                  <span>{TIER3_OVERHAUL.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Optional Add-Ons & Single Unified Continue Bar */}
        <Reveal delayMs={120}>
          <div className="mt-10 rounded-lg border border-white/[0.09] bg-[#1b201e] p-6 sm:p-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="font-display text-2xl text-[#ebe8e0]">
                Optional add-ons for Tier 1 or Tier 2
              </h3>
              <p className="type-sm text-[#888a84]">Bolt on at launch or anytime later</p>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {(['aiConcierge', 'crmHub'] as AddonId[]).map((id) => {
                const addon = POWER_ADDONS[id];
                const active = addons[id];
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleAddon(id)}
                    className={`rounded border p-5 text-left flex flex-col justify-between t-surface ${
                      active
                        ? 'border-[#a9c2b3] bg-[#212825]'
                        : 'border-white/[0.08] bg-[#151917] hover:border-white/20'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <span className="block type-subhead text-[#ebe8e0]">{addon.name}</span>
                          <span className="block text-xs text-[#888a84] tabular mt-0.5">
                            ${addon.setupFee} one-time setup
                          </span>
                        </div>
                        <span className="shrink-0 font-display text-xl text-[#a9c2b3] tabular">
                          +${addon.monthlyRate}/mo
                        </span>
                      </div>
                      <p className="mt-3 type-sm text-[#888a84]">{addon.summary}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs font-medium">
                      <span className={active ? 'text-[#a9c2b3]' : 'text-[#888a84]'}>
                        {active ? 'Included in total below' : 'Click to add'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#ebe8e0]">
                        {active ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#a9c2b3]" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            <span>Add</span>
                          </>
                        )}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Single Clean Action Dock */}
            <div className="mt-6 border-t border-white/[0.08] pt-6 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1 tabular">
                <p className="type-subhead text-[#ebe8e0]">{summary.label}</p>
                <p className="type-sm text-[#b9b8b0]">
                  Setup:{' '}
                  <span className="font-semibold text-[#ebe8e0]">
                    ${summary.setupTotal.toLocaleString()}
                  </span>{' '}
                  · Monthly:{' '}
                  {summary.isSmartBundle && (
                    <span className="line-through text-[#888a84] mr-1.5">
                      ${SMART_BUNDLE.separateMonthly}/mo
                    </span>
                  )}
                  <span className="font-semibold text-[#a9c2b3]">${summary.monthlyTotal}/mo</span>
                  {summary.isSmartBundle ? (
                    <span className="text-[#a9c2b3]">
                      {' '}
                      (Save ${SMART_BUNDLE.monthlySavings}/mo with Smart Bundle)
                    </span>
                  ) : (
                    <span className="text-[#888a84]">
                      {' '}
                      · Bundle Tier 2 + both add-ons for ${SMART_BUNDLE.monthlyTotal}/mo
                    </span>
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {!summary.isSmartBundle && (
                  <button
                    type="button"
                    onClick={applySmartBundle}
                    className="inline-flex h-11 items-center justify-center rounded border border-white/15 px-4 type-sm font-medium text-[#ebe8e0] hover:border-[#a9c2b3] t-surface"
                  >
                    Bundle for $549/mo
                  </button>
                )}
                <button
                  type="button"
                  onClick={carrySelection}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded bg-[#8fa899] px-6 type-sm font-medium text-[#0f1311] hover:bg-[#7c9686] t-surface"
                >
                  <span>Continue with this plan</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Quiet 3-Column Terms */}
        <Reveal delayMs={150}>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3 border-t border-white/[0.07] pt-8">
            {PLAIN_TERMS.map((term) => (
              <div key={term.title}>
                <p className="type-sm font-semibold text-[#ebe8e0]">{term.title}</p>
                <p className="mt-1 type-sm text-[#888a84]">{term.detail}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
