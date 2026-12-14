import { useEffect } from 'react';
import { X } from 'lucide-react';
import { STUDIO } from '../data/studioData';
import { KcgMark } from './KcgMark';

export type LegalDocTab = 'privacy' | 'terms';

interface LegalModalProps {
  openTab: LegalDocTab | null;
  onChangeTab: (tab: LegalDocTab) => void;
  onClose: () => void;
}

export function LegalModal({ openTab, onChangeTab, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!openTab) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [openTab, onClose]);

  if (!openTab) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d100f]/88 backdrop-blur-md p-4"
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-lg border border-white/14 bg-[#121514] text-[#ebe8e0] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] bg-[#1b201e] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <KcgMark className="h-6.5 w-6.5" />
            <div className="min-w-0">
              <h2 id="legal-modal-title" className="type-subhead text-[#ebe8e0]">
                {openTab === 'privacy' ? 'Privacy Policy & SMS Compliance' : 'Terms of Service'}
              </h2>
              <p className="text-xs text-[#888a84]">{STUDIO.name} · Updated 2026</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal document"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-white/14 text-[#ebe8e0] hover:border-white/30 t-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-white/[0.08] bg-[#161a18] px-5 py-2.5 sm:px-6">
          <div
            role="tablist"
            aria-label="Switch legal document"
            className="inline-flex rounded border border-white/10 bg-[#121514] p-1 gap-1"
          >
            <button
              role="tab"
              type="button"
              aria-selected={openTab === 'privacy'}
              onClick={() => onChangeTab('privacy')}
              className={`rounded px-3.5 py-1.5 text-xs font-medium t-surface ${
                openTab === 'privacy'
                  ? 'bg-[#8fa899] text-[#0f1311]'
                  : 'text-[#888a84] hover:text-[#ebe8e0]'
              }`}
            >
              Privacy Policy
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={openTab === 'terms'}
              onClick={() => onChangeTab('terms')}
              className={`rounded px-3.5 py-1.5 text-xs font-medium t-surface ${
                openTab === 'terms'
                  ? 'bg-[#8fa899] text-[#0f1311]'
                  : 'text-[#888a84] hover:text-[#ebe8e0]'
              }`}
            >
              Terms of Service
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6 space-y-5 type-sm text-[#b9b8b0] leading-relaxed">
          {openTab === 'privacy' ? (
            <>
              <section className="space-y-1.5">
                <h3 className="type-subhead text-[#ebe8e0]">1. Information We Collect</h3>
                <p>
                  When you submit a demo request, systems audit inquiry, or chat message with{' '}
                  {STUDIO.name}, we collect only the contact details you choose to provide (such as
                  your business name, name, mobile number, email address, and project notes). We do
                  not collect sensitive personal data such as Social Security numbers, tax filings,
                  or payment card numbers through our website contact form.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="type-subhead text-[#ebe8e0]">
                  2. SMS &amp; Mobile Information Privacy (A2P 10DLC)
                </h3>
                <p>
                  If you opt in to receive text messages from {STUDIO.name}, your phone number is
                  used solely to send your requested demo link, appointment updates, or direct
                  project follow-ups.{' '}
                  <strong className="text-[#ebe8e0] font-medium">
                    No mobile information or SMS opt-in consent will ever be shared with, sold to,
                    or transferred to third parties or affiliates for marketing or promotional
                    purposes.
                  </strong>
                </p>
                <p>
                  Message frequency varies by conversation. Message and data rates may apply. Reply{' '}
                  <strong className="text-[#ebe8e0] font-medium">STOP</strong> at any time to opt
                  out of SMS messages, or reply{' '}
                  <strong className="text-[#ebe8e0] font-medium">HELP</strong> for assistance.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="type-subhead text-[#ebe8e0]">3. Data Requests &amp; Contact</h3>
                <p>
                  To request removal or export of your contact details, email{' '}
                  <a href={STUDIO.emailHref} className="text-[#a9c2b3] underline">
                    {STUDIO.email}
                  </a>{' '}
                  or call/text <span className="tabular text-[#ebe8e0]">{STUDIO.phoneDisplay}</span>
                  .
                </p>
              </section>
            </>
          ) : (
            <>
              <section className="space-y-1.5">
                <h3 className="type-subhead text-[#ebe8e0]">
                  1. Core Plans, Add-Ons &amp; Initial 6-Month Term
                </h3>
                <p>
                  Core website and lead-engine subscriptions (Tier 1, Tier 2, and Tier 3 Full
                  Business Suite Overhauls) begin with a 6-month initial service commitment starting
                  on the verified launch date to cover custom build labor, hosting infrastructure,
                  and US carrier A2P 10DLC setup. Following Month 6, plans roll automatically
                  month-to-month and may be canceled with 30 days written notice.
                </p>
                <p>
                  Optional Power Add-Ons (Built-In Website AI Concierge and Connected Business CRM
                  Hub) bill monthly alongside your core plan and may be canceled with 30 days
                  written notice after the initial 6-month core term.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="type-subhead text-[#ebe8e0]">
                  2. Domain &amp; Brand Ownership
                </h3>
                <p>
                  Clients retain 100% ownership of their domain name, logos, photography, and
                  customer contact records at all times. Written service agreements outline exact
                  licensing terms for custom site assets. Active telecom lines and third-party
                  automation services remain active while monthly service is maintained.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="type-subhead text-[#ebe8e0]">
                  3. Website AI Concierge &amp; Governing Law
                </h3>
                <p>
                  Automated web concierge replies are informational only and do not constitute
                  binding quotes or legal, tax, medical, or insurance advice. {STUDIO.name} does not
                  deploy autonomous daytime AI voice robots on client phone lines unless explicitly
                  contracted in writing. Agreements are governed by Oregon law.
                </p>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
