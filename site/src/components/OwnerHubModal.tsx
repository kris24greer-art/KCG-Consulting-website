import { useEffect, useState, type FormEvent } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { STUDIO, type OwnerHubLeadPreview } from '../data/studioData';
import { KcgMark } from './KcgMark';

interface OwnerHubModalProps {
  open: boolean;
  onClose: () => void;
  leads: OwnerHubLeadPreview[];
}

export function OwnerHubModal({ open, onClose, leads }: OwnerHubModalProps) {
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (pin.trim() === STUDIO.ownerPin) {
      setUnlocked(true);
      setError(false);
    } else {
      setError(true);
    }
  };

  const quickDemoUnlock = () => {
    setPin(STUDIO.ownerPin);
    setUnlocked(true);
    setError(false);
  };

  const activeMrr = 847;
  const targetMrr = 8000;
  const mrrPercent = Math.min(100, Math.round((activeMrr / targetMrr) * 100));
  const totalPipelineValue = leads.reduce((sum, l) => sum + l.contractValue6Mo, 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-hub-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d100f]/88 backdrop-blur-md p-4"
    >
      <div
        className={`w-full ${
          unlocked ? 'max-w-3xl' : 'max-w-md'
        } max-h-[90vh] overflow-y-auto rounded-lg border border-white/14 bg-[#121514] text-[#ebe8e0] shadow-2xl`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4 sm:px-6 bg-[#1b201e]">
          <div className="flex items-center gap-3 min-w-0">
            <KcgMark className="h-7 w-7" />
            <div className="min-w-0">
              <h2 id="owner-hub-title" className="type-subhead text-[#ebe8e0]">
                KCG Owner Hub
              </h2>
              <p className="text-xs text-[#888a84]">Private CRM snapshot</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Owner Hub modal"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-white/14 text-[#ebe8e0] hover:border-white/30 t-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!unlocked ? (
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-3">
              <Lock className="h-5 w-5 text-[#a9c2b3] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="type-subhead text-[#ebe8e0]">Enter Owner PIN</p>
                <p className="mt-1 type-sm text-[#888a84]">
                  View active MRR progress, Founding Partner spots, and live website inquiries.
                </p>
              </div>
            </div>

            <form onSubmit={handleUnlock} className="space-y-4">
              <div>
                <label htmlFor="owner-pin-input" className="block type-sm text-[#b9b8b0]">
                  4-digit PIN (default: 2026)
                </label>
                <input
                  id="owner-pin-input"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    setError(false);
                  }}
                  placeholder="2026"
                  className="mt-1.5 h-11 w-full rounded border border-white/18 bg-[#1b201e] px-3.5 type-body tabular tracking-widest text-[#ebe8e0] focus:border-[#a9c2b3] focus:outline-none"
                />
                {error && (
                  <p className="mt-1.5 type-sm text-[#a9c2b3]">
                    Incorrect PIN. Use 2026 to unlock the snapshot.
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center rounded bg-[#8fa899] px-5 type-sm font-medium text-[#0f1311] hover:bg-[#7c9686] t-surface"
              >
                Unlock Owner Hub
              </button>
            </form>

            <div className="border-t border-white/[0.08] pt-4 text-center">
              <button
                type="button"
                onClick={quickDemoUnlock}
                className="type-sm text-[#a9c2b3] hover:text-[#ebe8e0] t-surface"
              >
                Unlock with demo PIN (2026)
              </button>
            </div>
          </div>
        ) : (
          <div className="p-5 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 tabular">
              <div className="rounded border border-white/10 bg-[#1b201e] p-4">
                <p className="text-xs text-[#888a84]">Active MRR vs $8k Goal</p>
                <p className="mt-1 font-display text-2xl text-[#ebe8e0]">
                  ${activeMrr.toLocaleString()}{' '}
                  <span className="text-xs font-body text-[#888a84]">
                    / ${targetMrr.toLocaleString()}
                  </span>
                </p>
                <div className="mt-3 h-1.5 w-full rounded bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#8fa899] t-width"
                    style={{ width: `${mrrPercent}%` }}
                  />
                </div>
              </div>

              <div className="rounded border border-white/10 bg-[#1b201e] p-4">
                <p className="text-xs text-[#888a84]">Founding spots</p>
                <p className="mt-1 font-display text-2xl text-[#a9c2b3]">
                  {STUDIO.foundingSpotsClaimed} of {STUDIO.foundingSpotsTotal} used
                </p>
                <p className="mt-1.5 text-xs text-[#888a84]">2 spots open</p>
              </div>

              <div className="rounded border border-white/10 bg-[#1b201e] p-4">
                <p className="text-xs text-[#888a84]">6-month pipeline</p>
                <p className="mt-1 font-display text-2xl text-[#ebe8e0]">
                  ${totalPipelineValue.toLocaleString()}
                </p>
                <p className="mt-1.5 text-xs text-[#888a84]">{leads.length} tracked leads</p>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="type-subhead text-[#ebe8e0]">Live Pipeline</h3>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#a9c2b3]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Synced with contact form</span>
                </span>
              </div>

              <div className="overflow-x-auto rounded border border-white/10 bg-[#1b201e]">
                <table className="w-full min-w-[500px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-xs text-[#888a84]">
                      <th className="py-3 px-4 font-medium">Business</th>
                      <th className="py-3 px-4 font-medium">Plan</th>
                      <th className="py-3 px-4 font-medium">Stage</th>
                      <th className="py-3 px-4 font-medium text-right">6-mo value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.08] type-sm">
                    {leads.map((lead) => (
                      <tr key={lead.id}>
                        <td className="py-3 px-4">
                          <span className="block font-medium text-[#ebe8e0]">
                            {lead.businessName}
                          </span>
                          <span className="block text-xs text-[#888a84]">
                            {lead.ownerName} · {lead.submittedAt}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#b9b8b0] tabular">{lead.planLabel}</td>
                        <td className="py-3 px-4 text-[#a9c2b3]">{lead.stage}</td>
                        <td className="py-3 px-4 text-right tabular text-[#ebe8e0] font-medium">
                          ${lead.contractValue6Mo.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4 text-xs text-[#888a84]">
              <span>New form inquiries send to {STUDIO.email} and appear here.</span>
              <div className="flex items-center gap-4">
                <a
                  href="/crm.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#a9c2b3] hover:text-[#ebe8e0] t-surface"
                >
                  Open Full CRM &rarr;
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setUnlocked(false);
                    setPin('');
                  }}
                  className="text-[#ebe8e0] hover:text-[#a9c2b3] t-surface"
                >
                  Lock Hub
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
