import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, MessageSquare, Send, X } from 'lucide-react';
import { CONCIERGE_KNOWLEDGE, STUDIO, type AgentPrefillData } from '../data/studioData';
import { trackSiteEvent } from '../utils/siteAnalytics';
import { KcgMark } from './KcgMark';

interface ChatMessage {
  role: 'assistant' | 'user';
  text: string;
  actionLabel?: string;
  prefillData?: AgentPrefillData;
}

interface WorkerResponse {
  reply?: string;
  suggestedAction?: {
    label?: string;
    tab?: string;
  };
  prefillData?: AgentPrefillData;
}

interface ConciergeDrawerProps {
  onJumpToContact: (prefill?: AgentPrefillData) => void;
}

const QUICK_PROMPTS = [
  'How does the 60-second text-back work?',
  'What is included in the $549 Smart Bundle?',
  'How fast can my new site go live?',
];

function getLocalFallbackReply(prompt: string): string {
  const q = prompt.toLowerCase();
  if (q.includes('bundle') || q.includes('549') || q.includes('add-on') || q.includes('crm')) {
    return 'Our Tier 2 Smart Bundle combines the Website + 60-Sec Lead Engine ($349/mo), Built-In Website AI Concierge ($99/mo), and Connected Business CRM Hub ($149/mo) for $549/mo total, saving $48 every month. You can also start with Tier 1 ($149/mo) or Tier 2 ($349/mo) and add modules anytime.';
  }
  if (q.includes('fast') || q.includes('launch') || q.includes('live') || q.includes('long')) {
    return 'Most Tier 1 and Tier 2 websites launch within 5 to 7 business days once we have your logo, photos, and business details. Tier 2 US carrier SMS registration typically clears in 5 to 14 business days.';
  }
  if (q.includes('own') || q.includes('cancel') || q.includes('term')) {
    return 'You own 100% of your domain, logo, and photos from Day 1. Core plans carry a simple 6-month initial term, then roll month-to-month with 30 days notice.';
  }
  if (q.includes('60') || q.includes('missed') || q.includes('text') || q.includes('robot')) {
    return 'When you cannot answer a call on a job or with a customer, Tier 2 sends a natural text message in your business name within 60 seconds and alerts your cell with the lead details. We never put daytime voice robots on your phone line.';
  }
  return `Happy to help. You can compare all plans right in the Pricing section, or call or text Kris directly at ${STUDIO.phoneDisplay} for a quick live walkthrough.`;
}

export function ConciergeDrawer({ onJumpToContact }: ConciergeDrawerProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Hi, I am the KCG Website Concierge. Ask anything about our plans, 60-second text-back, add-ons, or launch timeline.',
    },
  ]);

  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => inputRef.current?.focus(), 140);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(t);
    };
  }, [open]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const sendMessage = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || sending) return;

    const nextHistory: ChatMessage[] = [...messages, { role: 'user', text: clean }];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 12000);
      const res = await fetch(STUDIO.workerEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.slice(-10).map((m) => ({ role: m.role, text: m.text })),
          siteContext: {
            businessName: STUDIO.name,
            location: STUDIO.region,
            phone: STUDIO.phoneDisplay,
            hours: STUDIO.hours,
            knowledgeBase: CONCIERGE_KNOWLEDGE,
          },
        }),
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      if (!res.ok) throw new Error('Worker error');
      const data = (await res.json()) as WorkerResponse;
      const reply = data.reply?.trim() || getLocalFallbackReply(clean);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: reply,
          actionLabel: data.suggestedAction?.label?.trim() || undefined,
          prefillData: data.prefillData,
        },
      ]);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', text: getLocalFallbackReply(clean) }]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => {
            trackSiteEvent('concierge_open');
            setOpen(true);
          }}
          aria-label="Open KCG Website Concierge"
          className="fixed right-5 bottom-5 z-40 inline-flex h-12 items-center gap-2.5 rounded-full border border-white/14 bg-[#1b201e]/95 backdrop-blur-md px-5 type-sm font-medium text-[#ebe8e0] shadow-2xl hover:border-[#a9c2b3] t-surface"
        >
          <span className="h-2 w-2 rounded-full bg-[#a9c2b3]" aria-hidden="true" />
          <MessageSquare className="h-4 w-4 text-[#a9c2b3]" aria-hidden="true" />
          <span>Ask KCG</span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="KCG Website AI Concierge"
          className="fixed inset-x-4 bottom-4 sm:inset-x-auto sm:right-6 sm:bottom-6 z-50 w-auto sm:w-[390px] max-h-[82vh] flex flex-col rounded-xl border border-white/14 bg-[#161a18] text-[#ebe8e0] shadow-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#1b201e] px-4 py-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <KcgMark className="h-6.5 w-6.5" />
              <div className="min-w-0">
                <p className="type-sm font-semibold text-[#ebe8e0] truncate">KCG Concierge</p>
                <p className="text-[11px] text-[#888a84]">Live 24/7 KCG AI Assistant</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close concierge"
              className="flex h-8 w-8 items-center justify-center rounded border border-white/12 text-[#b9b8b0] hover:text-[#ebe8e0] t-surface"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[260px]">
            {messages.map((msg, idx) => (
              <div key={`${msg.role}-${idx}`} className="space-y-2">
                <div
                  className={
                    msg.role === 'user'
                      ? 'ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#8fa899] px-3.5 py-2.5 text-xs font-medium text-[#0f1311] leading-relaxed'
                      : 'mr-auto max-w-[90%] rounded-2xl rounded-tl-sm border border-white/[0.08] bg-[#1e2421] px-3.5 py-2.5 text-xs text-[#dcd9d1] leading-relaxed'
                  }
                >
                  {msg.text}
                </div>

                {msg.role === 'assistant' && msg.actionLabel && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onJumpToContact(msg.prefillData);
                    }}
                    className="inline-flex items-center gap-1.5 rounded border border-[#8fa899]/50 bg-[#8fa899]/15 px-3 py-1.5 text-xs font-medium text-[#a9c2b3] hover:bg-[#8fa899]/25 hover:text-[#ebe8e0] t-surface"
                  >
                    <span>{msg.actionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}

            {sending && (
              <div className="mr-auto rounded-2xl rounded-tl-sm border border-white/[0.08] bg-[#1e2421] px-3.5 py-2.5 text-xs text-[#888a84]">
                Typing...
              </div>
            )}

            {messages.length === 1 && (
              <div className="pt-2 space-y-1.5">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="block w-full rounded border border-white/10 bg-[#1b201e] px-3 py-2 text-left text-xs text-[#b9b8b0] hover:border-[#a9c2b3]/60 hover:text-[#ebe8e0] t-surface"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-white/[0.06] bg-[#161a18] px-4 py-2 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-[#888a84]">Want a live preview for your business?</span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onJumpToContact();
              }}
              className="font-medium text-[#a9c2b3] hover:text-[#ebe8e0] t-surface"
            >
              Request free demo &rarr;
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-white/[0.08] bg-[#1b201e] p-3 flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about pricing, add-ons, or launch..."
              className="h-10 flex-1 rounded border border-white/12 bg-[#121514] px-3 text-xs text-[#ebe8e0] placeholder:text-[#666963] focus:border-[#a9c2b3] focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-[#8fa899] text-[#0f1311] hover:bg-[#7c9686] disabled:opacity-45 t-surface"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
