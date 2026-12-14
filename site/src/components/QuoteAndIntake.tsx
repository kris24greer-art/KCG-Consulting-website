import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, CheckCircle2, Copy, Mail, MessageSquare, Phone, X } from 'lucide-react';
import {
  FOUNDING_DISCOUNT_ACTIVE,
  STUDIO,
  TIER3_OVERHAUL,
  type AgentPrefillData,
  type OwnerHubLeadPreview,
  type PricingSelectionTransfer,
} from '../data/studioData';
import type { LegalDocTab } from './LegalModal';
import { Reveal } from './Reveal';

interface QuoteAndIntakeProps {
  attachedSelection: PricingSelectionTransfer | null;
  prefillBusinessName: string;
  agentPrefill: AgentPrefillData | null;
  focusNonce: number;
  onDismissSelection: () => void;
  onNewLeadRecorded: (lead: OwnerHubLeadPreview) => void;
  onOpenLegal: (tab: LegalDocTab) => void;
}

type IntakeTab = 'demo' | 'audit';

interface SubmittedRecord {
  businessName: string;
  ownerName: string;
  phone: string;
  email: string;
  notes: string;
  planSummary: string;
  smsOptIn: boolean;
  isAudit: boolean;
}

function formatUsPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export function QuoteAndIntake({
  attachedSelection,
  prefillBusinessName,
  agentPrefill,
  focusNonce,
  onDismissSelection,
  onNewLeadRecorded,
  onOpenLegal,
}: QuoteAndIntakeProps) {
  const [activeTab, setActiveTab] = useState<IntakeTab>('demo');
  const [businessName, setBusinessName] = useState('');
  const [userEditedBusiness, setUserEditedBusiness] = useState(false);
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [smsOptIn, setSmsOptIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmittedRecord | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const bizInputRef = useRef<HTMLInputElement | null>(null);
  const ownerInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!userEditedBusiness) {
      setBusinessName(prefillBusinessName);
    }
  }, [prefillBusinessName, userEditedBusiness]);

  useEffect(() => {
    if (!agentPrefill) return;
    if (agentPrefill.name?.trim()) setOwnerName(agentPrefill.name.trim());
    if (agentPrefill.phone?.trim()) setPhone(formatUsPhone(agentPrefill.phone));
    if (agentPrefill.email?.trim()) setEmail(agentPrefill.email.trim());
    const agentContext = [agentPrefill.serviceType, agentPrefill.notes]
      .filter((v): v is string => Boolean(v && v.trim()))
      .join(' · ');
    if (agentContext) {
      setNotes(agentContext);
    }
    setSubmitted(null);
    setSubmitError(null);
  }, [agentPrefill]);

  useEffect(() => {
    if (!attachedSelection) return;
    setActiveTab(attachedSelection.mode === 'overhaul' ? 'audit' : 'demo');
    setSubmitted(null);
    setSubmitError(null);
  }, [attachedSelection]);

  useEffect(() => {
    if (focusNonce === 0 || submitted) return;
    const t = window.setTimeout(() => {
      if ((businessName || prefillBusinessName).trim()) {
        ownerInputRef.current?.focus({ preventScroll: true });
      } else {
        bizInputRef.current?.focus({ preventScroll: true });
      }
    }, 520);
    return () => window.clearTimeout(t);
  }, [focusNonce, submitted, businessName, prefillBusinessName]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const safeBiz = businessName.trim() || 'Local Business';
    const safeOwner = ownerName.trim() || 'Business Owner';
    const safePhone = phone.trim() || '(541) 555-0192';
    const cleanEmail = email.trim();
    const cleanNotes = notes.trim();
    const isAudit = activeTab === 'audit';

    const planLabel = isAudit
      ? 'Tier 3: Full Suite Overhaul'
      : attachedSelection?.label ?? 'Tier 2: Website + 60-Sec Lead Engine';
    const planSummary = isAudit
      ? 'Free 15-Min Systems Audit (Tier 3 Full Suite Overhaul)'
      : attachedSelection?.summaryLine ?? 'Live 60-second website & text-back demo';
    const defaultTier2Setup = FOUNDING_DISCOUNT_ACTIVE ? 995 : 1495;
    const defaultTier3Setup = FOUNDING_DISCOUNT_ACTIVE
      ? TIER3_OVERHAUL.setupWithCredit
      : TIER3_OVERHAUL.setupStart;
    const contractValue = isAudit
      ? defaultTier3Setup + TIER3_OVERHAUL.monthlyStart * STUDIO.initialCommitmentMonths
      : attachedSelection?.contract6MoValue ??
        defaultTier2Setup + 349 * STUDIO.initialCommitmentMonths;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const payload: Record<string, string | boolean> = {
        access_key: STUDIO.web3formsAccessKey,
        subject: `New KCG Consulting ${isAudit ? '15-Min Audit' : 'Live Demo'} Request: ${safeBiz}`,
        from_name: 'KCG Consulting (kcgconsultingor.com)',
        business_name: safeBiz,
        name: safeOwner,
        phone: safePhone,
        inquiry_type: isAudit ? 'Free 15-Min Systems Audit' : 'Live Website & Text-Back Demo',
        requested_plan: planSummary,
        sms_opt_in: smsOptIn ? 'Yes (opted in on kcgconsultingor.com)' : 'No',
        source_website: 'https://kcgconsultingor.com',
        botcheck: false,
      };
      if (cleanEmail) payload.email = cleanEmail;
      if (cleanNotes) payload.notes = cleanNotes;

      const res = await fetch(STUDIO.web3formsEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { success?: boolean; message?: string };
      if (!res.ok || !data.success) {
        throw new Error(
          data.message || `Could not send right now. Please call or text ${STUDIO.phoneDisplay}.`
        );
      }

      onNewLeadRecorded({
        id: `lead-${Date.now()}`,
        businessName: safeBiz,
        ownerName: safeOwner,
        phone: safePhone,
        email: cleanEmail || undefined,
        planLabel,
        inquiry: isAudit ? 'audit' : 'demo',
        notes: cleanNotes || undefined,
        stage: isAudit ? '15-Min Audit Requested' : 'Demo Requested',
        contractValue6Mo: contractValue,
        submittedAt: 'Just now',
      });

      setCopiedSummary(false);
      setSubmitted({
        businessName: safeBiz,
        ownerName: safeOwner,
        phone: safePhone,
        email: cleanEmail,
        notes: cleanNotes,
        planSummary,
        smsOptIn,
        isAudit,
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : `Could not reach ${STUDIO.email} right now. Please text ${STUDIO.phoneDisplay}.`;
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const buildSummaryText = (rec: SubmittedRecord) =>
    [
      `Business: ${rec.businessName}`,
      `Name: ${rec.ownerName}`,
      `Phone: ${rec.phone}`,
      rec.email ? `Email: ${rec.email}` : null,
      `Request: ${rec.planSummary}`,
      rec.notes ? `Notes: ${rec.notes}` : null,
      rec.smsOptIn ? 'SMS updates: Opted in' : null,
    ]
      .filter(Boolean)
      .join('\n');

  const handleCopySummary = async () => {
    if (!submitted) return;
    try {
      await navigator.clipboard.writeText(buildSummaryText(submitted));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2400);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <section
      id="contact"
      className="bg-[#161a18] ambient-sage text-[#ebe8e0] border-t border-white/[0.06] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
            {/* Left: Direct Contact */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="type-sm font-medium text-[#a9c2b3] mb-3">Start a conversation</p>
                <h2 className="type-heading text-[#ebe8e0]">
                  See it on your phone before you spend a dollar.
                </h2>
                <p className="mt-4 type-body text-[#888a84]">
                  Request a tailored live demo or book a quick 15-minute systems audit. No pressure,
                  no spam, and straight answers directly from Kris.
                </p>
              </div>

              <div className="space-y-3 border-t border-white/[0.08] pt-6 type-sm">
                <a
                  href={STUDIO.phoneHref}
                  className="flex items-center gap-3 tabular font-medium text-[#ebe8e0] hover:text-[#a9c2b3] t-surface"
                >
                  <Phone className="h-4 w-4 text-[#a9c2b3]" aria-hidden="true" />
                  <span>{STUDIO.phoneDisplay} · Call or text</span>
                </a>
                <a
                  href={STUDIO.emailHref}
                  className="flex items-center gap-3 text-[#b9b8b0] hover:text-[#ebe8e0] t-surface"
                >
                  <Mail className="h-4 w-4 text-[#a9c2b3]" aria-hidden="true" />
                  <span>{STUDIO.email}</span>
                </a>
                <p className="text-[#888a84] tabular pt-1">{STUDIO.hours}</p>
              </div>
            </div>

            {/* Right: Clean Single-Screen Form with Web3Forms Delivery & A2P 10DLC Optional SMS Consent */}
            <div className="lg:col-span-7">
              <div className="mb-4">
                <div
                  role="tablist"
                  aria-label="Choose inquiry type"
                  className="grid grid-cols-2 sm:inline-flex rounded border border-white/10 bg-[#1b201e] p-1 gap-1"
                >
                  <button
                    role="tab"
                    type="button"
                    aria-selected={activeTab === 'demo'}
                    onClick={() => {
                      setActiveTab('demo');
                      setSubmitted(null);
                      setSubmitError(null);
                    }}
                    className={`rounded px-4 py-2 type-sm font-medium whitespace-nowrap t-surface ${
                      activeTab === 'demo'
                        ? 'bg-[#8fa899] text-[#0f1311]'
                        : 'text-[#888a84] hover:text-[#ebe8e0]'
                    }`}
                  >
                    Request live demo
                  </button>
                  <button
                    role="tab"
                    type="button"
                    aria-selected={activeTab === 'audit'}
                    onClick={() => {
                      setActiveTab('audit');
                      setSubmitted(null);
                      setSubmitError(null);
                    }}
                    className={`rounded px-4 py-2 type-sm font-medium whitespace-nowrap t-surface ${
                      activeTab === 'audit'
                        ? 'bg-[#8fa899] text-[#0f1311]'
                        : 'text-[#888a84] hover:text-[#ebe8e0]'
                    }`}
                  >
                    Free 15-min audit
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#1b201e] p-6 sm:p-8">
                {submitted ? (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <CheckCircle2
                          className="h-5 w-5 text-[#a9c2b3] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div>
                          <h3 className="font-display text-2xl text-[#ebe8e0]">
                            Sent for {submitted.businessName}
                          </h3>
                          <p className="mt-1 type-sm text-[#888a84] tabular">
                            {submitted.ownerName} · {submitted.phone}
                            {submitted.email ? ` · ${submitted.email}` : ''}
                          </p>
                          <p className="mt-2 type-sm font-medium text-[#a9c2b3] tabular">
                            {submitted.planSummary}
                          </p>
                          <p className="mt-1.5 text-xs text-[#888a84]">
                            Delivered directly to {STUDIO.email}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSubmitted(null)}
                        className="rounded border border-white/15 px-3.5 py-2 type-sm font-medium text-[#ebe8e0] hover:border-white/30 t-surface"
                      >
                        Send another
                      </button>
                    </div>

                    <div className="border-t border-white/[0.08] pt-5">
                      <p className="text-xs font-medium uppercase tracking-wider text-[#a9c2b3] mb-3">
                        What happens next
                      </p>
                      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3 type-sm">
                        <li className="rounded border border-white/[0.07] bg-[#151917] p-3.5">
                          <span className="text-xs font-semibold text-[#a9c2b3] tabular">01</span>
                          <p className="mt-1 text-[#ebe8e0] font-medium">Quick review</p>
                          <p className="mt-0.5 text-xs text-[#888a84]">
                            Kris looks over your current website and call flow.
                          </p>
                        </li>
                        <li className="rounded border border-white/[0.07] bg-[#151917] p-3.5">
                          <span className="text-xs font-semibold text-[#a9c2b3] tabular">02</span>
                          <p className="mt-1 text-[#ebe8e0] font-medium">
                            {submitted.isAudit ? '15-min call' : 'Live mobile preview'}
                          </p>
                          <p className="mt-0.5 text-xs text-[#888a84]">
                            {submitted.isAudit
                              ? 'We pick a quick slot to map out your easiest wins.'
                              : 'You get a tailored link you can test on your own phone.'}
                          </p>
                        </li>
                        <li className="rounded border border-white/[0.07] bg-[#151917] p-3.5">
                          <span className="text-xs font-semibold text-[#a9c2b3] tabular">03</span>
                          <p className="mt-1 text-[#ebe8e0] font-medium">Zero pressure</p>
                          <p className="mt-0.5 text-xs text-[#888a84]">
                            Move forward only if you love how it looks and works.
                          </p>
                        </li>
                      </ol>
                    </div>

                    <div className="border-t border-white/[0.08] pt-5 flex flex-wrap items-center gap-3">
                      <a
                        href={`sms:+15414145546?body=${encodeURIComponent(
                          `Hi Kris, I just requested a ${
                            submitted.isAudit ? '15-min audit' : 'live demo'
                          } for ${submitted.businessName} (${submitted.planSummary}).`
                        )}`}
                        className="inline-flex h-10 items-center gap-2 rounded bg-[#8fa899] px-4 type-sm font-medium text-[#0f1311] hover:bg-[#7c9686] t-surface"
                      >
                        <MessageSquare className="h-4 w-4" aria-hidden="true" />
                        <span>Text Kris now</span>
                      </a>
                      <a
                        href={`mailto:${STUDIO.email}?subject=${encodeURIComponent(
                          `${submitted.isAudit ? '15-Min Audit' : 'Live Demo'} Request: ${
                            submitted.businessName
                          }`
                        )}&body=${encodeURIComponent(buildSummaryText(submitted))}`}
                        className="inline-flex h-10 items-center gap-2 rounded border border-white/15 px-4 type-sm font-medium text-[#ebe8e0] hover:border-[#a9c2b3] t-surface"
                      >
                        <Mail className="h-4 w-4 text-[#a9c2b3]" aria-hidden="true" />
                        <span>Email summary</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => void handleCopySummary()}
                        className="inline-flex h-10 items-center gap-2 rounded border border-white/12 px-3.5 type-sm text-[#b9b8b0] hover:text-[#ebe8e0] hover:border-white/25 t-surface"
                      >
                        {copiedSummary ? (
                          <>
                            <Check className="h-4 w-4 text-[#a9c2b3]" aria-hidden="true" />
                            <span className="text-[#a9c2b3]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" aria-hidden="true" />
                            <span>Copy details</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                    {attachedSelection && (
                      <div className="flex items-start justify-between gap-3 rounded border border-[#8fa899]/40 bg-[#8fa899]/10 px-4 py-3">
                        <p className="type-sm text-[#ebe8e0] tabular">
                          <span className="font-semibold text-[#a9c2b3]">Selected:</span>{' '}
                          {attachedSelection.summaryLine}
                        </p>
                        <button
                          type="button"
                          onClick={onDismissSelection}
                          aria-label="Clear attached plan"
                          className="text-[#888a84] hover:text-[#ebe8e0]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="c-biz" className="block type-sm font-medium text-[#b9b8b0]">
                          Business name
                        </label>
                        <input
                          ref={bizInputRef}
                          id="c-biz"
                          type="text"
                          required
                          autoComplete="organization"
                          value={businessName}
                          onChange={(e) => {
                            setUserEditedBusiness(true);
                            setBusinessName(e.target.value);
                          }}
                          placeholder="Your company name"
                          className="mt-1.5 h-11 w-full rounded border border-white/12 bg-[#121514] px-3.5 type-sm text-[#ebe8e0] placeholder:text-[#666963] focus:border-[#a9c2b3] focus:outline-none t-surface"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="c-owner"
                          className="block type-sm font-medium text-[#b9b8b0]"
                        >
                          Your name
                        </label>
                        <input
                          ref={ownerInputRef}
                          id="c-owner"
                          type="text"
                          required
                          autoComplete="name"
                          value={ownerName}
                          onChange={(e) => setOwnerName(e.target.value)}
                          placeholder="First and last name"
                          className="mt-1.5 h-11 w-full rounded border border-white/12 bg-[#121514] px-3.5 type-sm text-[#ebe8e0] placeholder:text-[#666963] focus:border-[#a9c2b3] focus:outline-none t-surface"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="c-phone"
                          className="block type-sm font-medium text-[#b9b8b0]"
                        >
                          Mobile phone
                        </label>
                        <input
                          id="c-phone"
                          type="tel"
                          required
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => setPhone(formatUsPhone(e.target.value))}
                          placeholder="(541) 555-0192"
                          className="mt-1.5 h-11 w-full rounded border border-white/12 bg-[#121514] px-3.5 type-sm tabular text-[#ebe8e0] placeholder:text-[#666963] focus:border-[#a9c2b3] focus:outline-none t-surface"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="c-email"
                          className="block type-sm font-medium text-[#b9b8b0]"
                        >
                          Email (optional)
                        </label>
                        <input
                          id="c-email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@yourbusiness.com"
                          className="mt-1.5 h-11 w-full rounded border border-white/12 bg-[#121514] px-3.5 type-sm text-[#ebe8e0] placeholder:text-[#666963] focus:border-[#a9c2b3] focus:outline-none t-surface"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="c-notes" className="block type-sm font-medium text-[#b9b8b0]">
                        Anything you want us to look at? (optional)
                      </label>
                      <textarea
                        id="c-notes"
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={
                          activeTab === 'audit'
                            ? 'Paper forms, CRM goals, or best time for a 15-minute call...'
                            : 'Current website link or what you want to fix first...'
                        }
                        className="mt-1.5 w-full rounded border border-white/12 bg-[#121514] p-3.5 type-sm text-[#ebe8e0] placeholder:text-[#666963] focus:border-[#a9c2b3] focus:outline-none t-surface"
                      />
                    </div>

                    {/* A2P 10DLC Optional Unchecked SMS Consent */}
                    <div className="rounded border border-white/[0.08] bg-[#121514]/70 p-3.5">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={smsOptIn}
                          onChange={(e) => setSmsOptIn(e.target.checked)}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-[#8fa899] cursor-pointer"
                        />
                        <span className="text-xs leading-relaxed text-[#888a84]">
                          Optional: Text me my live demo link and appointment updates from{' '}
                          {STUDIO.name}. Message frequency varies; msg &amp; data rates may apply.
                          Reply STOP to opt out, HELP for help. Mobile numbers are never shared with
                          third parties for marketing. See our{' '}
                          <button
                            type="button"
                            onClick={() => onOpenLegal('privacy')}
                            className="text-[#a9c2b3] underline hover:text-[#ebe8e0] t-surface"
                          >
                            Privacy Policy
                          </button>{' '}
                          and{' '}
                          <button
                            type="button"
                            onClick={() => onOpenLegal('terms')}
                            className="text-[#a9c2b3] underline hover:text-[#ebe8e0] t-surface"
                          >
                            Terms
                          </button>
                          .
                        </span>
                      </label>
                    </div>

                    {submitError && (
                      <div
                        role="alert"
                        className="rounded border border-white/15 bg-[#121514] px-4 py-3 text-xs text-[#dcd9d1]"
                      >
                        <p>{submitError}</p>
                        <p className="mt-1 text-[#888a84]">
                          You can also reach Kris directly at{' '}
                          <a href={STUDIO.phoneHref} className="text-[#a9c2b3] underline tabular">
                            {STUDIO.phoneDisplay}
                          </a>{' '}
                          or{' '}
                          <a href={STUDIO.emailHref} className="text-[#a9c2b3] underline">
                            {STUDIO.email}
                          </a>
                          .
                        </p>
                      </div>
                    )}

                    <div className="pt-1">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex h-12 w-full sm:w-auto items-center justify-center rounded bg-[#8fa899] px-8 type-sm font-medium text-[#0f1311] hover:bg-[#7c9686] disabled:opacity-60 t-surface"
                      >
                        {submitting
                          ? 'Sending request...'
                          : activeTab === 'audit'
                          ? 'Book my free 15-min audit'
                          : 'Send my live demo'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
