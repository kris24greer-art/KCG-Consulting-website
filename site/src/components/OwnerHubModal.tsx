import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Lock, X } from 'lucide-react';
import { STUDIO } from '../data/studioData';
import { KcgMark } from './KcgMark';

interface OwnerHubModalProps {
  open: boolean;
  onClose: () => void;
}

const OWNER_PIN_HASH_STORAGE_KEY = 'kcg_owner_pin_hash_v2';
const OWNER_SESSION_KEY = 'kcg_owner_hub_session_v2';
const SESSION_TTL_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const COOLDOWN_SECONDS = 30;

function getExpectedHash(): string {
  try {
    const custom = window.localStorage.getItem(OWNER_PIN_HASH_STORAGE_KEY);
    if (custom && /^[a-f0-9]{64}$/.test(custom)) {
      return custom;
    }
  } catch {
    // Ignore storage read errors
  }
  return STUDIO.ownerPinHash;
}

async function computePinHash(pin: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${STUDIO.ownerPinSalt}${pin.trim()}`);
  const digest = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function OwnerHubModal({ open, onClose }: OwnerHubModalProps) {
  const [pin, setPin] = useState('');
  const [checking, setChecking] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setPin('');
    setErrorMsg('');
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 100);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const id = window.setInterval(() => {
      setCooldownLeft((sec) => (sec <= 1 ? 0 : sec - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldownLeft]);

  if (!open) return null;

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    if (checking || cooldownLeft > 0) return;
    const clean = pin.trim();
    if (!/^\d{4,8}$/.test(clean)) {
      setErrorMsg('Invalid PIN.');
      return;
    }

    setChecking(true);
    setErrorMsg('');
    try {
      const candidate = await computePinHash(clean);
      const expected = getExpectedHash();
      let diff = candidate.length ^ expected.length;
      for (let i = 0; i < Math.min(candidate.length, expected.length); i += 1) {
        diff |= candidate.charCodeAt(i) ^ expected.charCodeAt(i);
      }

      if (diff === 0) {
        try {
          window.sessionStorage.setItem(
            OWNER_SESSION_KEY,
            JSON.stringify({ hash: expected, exp: Date.now() + SESSION_TTL_MS })
          );
        } catch {
          // Ignore storage errors
        }
        window.location.assign(STUDIO.ownerHubUrl);
        return;
      }

      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      setPin('');
      if (nextFails >= MAX_ATTEMPTS) {
        setCooldownLeft(COOLDOWN_SECONDS);
        setFailedAttempts(0);
        setErrorMsg(`Too many attempts. Try again in ${COOLDOWN_SECONDS}s.`);
      } else {
        setErrorMsg('Invalid PIN.');
      }
    } finally {
      setChecking(false);
    }
  };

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
      <div className="w-full max-w-sm rounded-lg border border-white/14 bg-[#121514] text-[#ebe8e0] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4 bg-[#1b201e]">
          <div className="flex items-center gap-3 min-w-0">
            <KcgMark className="h-7 w-7" />
            <div className="min-w-0">
              <h2 id="owner-hub-title" className="type-subhead text-[#ebe8e0]">
                KCG Owner Hub
              </h2>
              <p className="text-xs text-[#888a84]">Private access</p>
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

        <div className="p-6 space-y-5">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-[#a9c2b3] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="type-subhead text-[#ebe8e0]">Authorized access only</p>
              <p className="mt-1 type-sm text-[#888a84]">
                Enter your private Owner PIN to open the KCG Consulting CRM hub.
              </p>
            </div>
          </div>

          <form onSubmit={(e) => void handleUnlock(e)} className="space-y-4">
            <div>
              <label htmlFor="owner-pin-input" className="block type-sm text-[#b9b8b0]">
                Owner PIN
              </label>
              <input
                ref={inputRef}
                id="owner-pin-input"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                maxLength={8}
                disabled={checking || cooldownLeft > 0}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, '').slice(0, 8));
                  setErrorMsg('');
                }}
                placeholder="Enter PIN"
                className="mt-1.5 h-11 w-full rounded border border-white/18 bg-[#1b201e] px-3.5 type-body tabular tracking-widest text-[#ebe8e0] placeholder:text-[#666963] placeholder:tracking-normal focus:border-[#a9c2b3] focus:outline-none disabled:opacity-50"
              />
              {cooldownLeft > 0 ? (
                <p role="alert" className="mt-1.5 text-xs text-[#a9c2b3] tabular">
                  Locked for {cooldownLeft}s.
                </p>
              ) : errorMsg ? (
                <p role="alert" className="mt-1.5 text-xs text-[#a9c2b3]">
                  {errorMsg}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={checking || cooldownLeft > 0 || pin.length < 4}
              className="inline-flex h-11 w-full items-center justify-center rounded bg-[#8fa899] px-5 type-sm font-medium text-[#0f1311] hover:bg-[#7c9686] disabled:opacity-45 t-surface"
            >
              {checking ? 'Verifying...' : 'Open Owner Hub'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
