import { Lock } from 'lucide-react';
import { STUDIO } from '../data/studioData';
import { KcgMark } from './KcgMark';
import type { LegalDocTab } from './LegalModal';

interface FooterProps {
  onOpenOwnerHub: () => void;
  onOpenLegal: (tab: LegalDocTab) => void;
}

export function Footer({ onOpenOwnerHub, onOpenLegal }: FooterProps) {
  return (
    <footer className="bg-[#121514] text-[#ebe8e0] border-t border-white/[0.07] py-12">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex items-center gap-2.5">
            <KcgMark className="h-6.5 w-6.5" />
            <span className="font-display text-lg text-[#ebe8e0]">{STUDIO.name}</span>
          </div>
          <span className="type-sm text-[#888a84]">{STUDIO.region}</span>
          <a
            href={STUDIO.phoneHref}
            className="type-sm tabular text-[#b9b8b0] hover:text-[#a9c2b3] t-surface"
          >
            {STUDIO.phoneDisplay}
          </a>
          <a
            href={STUDIO.emailHref}
            className="type-sm text-[#b9b8b0] hover:text-[#ebe8e0] t-surface"
          >
            {STUDIO.email}
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-5 type-sm text-[#888a84] pr-0 sm:pr-28">
          <button
            type="button"
            onClick={() => onOpenLegal('privacy')}
            className="hover:text-[#ebe8e0] t-surface"
          >
            Privacy
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal('terms')}
            className="hover:text-[#ebe8e0] t-surface"
          >
            Terms
          </button>
          <button
            type="button"
            onClick={onOpenOwnerHub}
            className="inline-flex items-center gap-1.5 hover:text-[#a9c2b3] t-surface"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Owner Hub</span>
          </button>
          <span>&copy; 2026 {STUDIO.name}</span>
        </div>
      </div>
    </footer>
  );
}
