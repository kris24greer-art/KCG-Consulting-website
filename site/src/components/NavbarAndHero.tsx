import { useEffect, useState } from 'react';
import { ArrowDownRight, Menu, Phone, X } from 'lucide-react';
import { HERO_PROOF_POINTS, STUDIO } from '../data/studioData';
import { KcgMark } from './KcgMark';

interface NavbarAndHeroProps {
  onOpenOwnerHub: () => void;
}

const NAV_LINKS = [
  { href: '#demo', label: 'Demo' },
  { href: '#work', label: 'Work' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#about', label: 'About' },
];

export function NavbarAndHero({ onOpenOwnerHub }: NavbarAndHeroProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 t-surface ${
          scrolled
            ? 'bg-[#121514]/92 backdrop-blur-md border-b border-white/[0.08]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex h-[74px] max-w-6xl items-center justify-between px-5 sm:px-8">
          <a
            href="#top"
            className="flex items-center gap-3 text-[#ebe8e0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a9c2b3] rounded"
          >
            <KcgMark className="h-7.5 w-7.5" />
            <span className="font-display text-xl tracking-tight text-[#ebe8e0]">
              {STUDIO.name}
            </span>
          </a>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-9">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="type-sm text-[#888a84] hover:text-[#ebe8e0] t-surface"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-6">
            <a
              href={STUDIO.phoneHref}
              className="inline-flex items-center gap-2 type-sm tabular text-[#ebe8e0] hover:text-[#a9c2b3] t-surface"
            >
              <Phone className="h-3.5 w-3.5 text-[#a9c2b3]" aria-hidden="true" />
              <span>{STUDIO.phoneDisplay}</span>
            </a>
            <a
              href="#contact"
              className="inline-flex h-10 items-center justify-center rounded bg-[#8fa899] px-5 type-sm font-medium text-[#0f1311] hover:bg-[#7c9686] t-surface"
            >
              Get started
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-11 w-11 items-center justify-center rounded border border-white/15 text-[#ebe8e0] lg:hidden hover:border-white/30 t-surface"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 bg-[#121514]/97 backdrop-blur-md flex flex-col justify-between p-6 lg:hidden"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <KcgMark className="h-7.5 w-7.5" />
              <span className="font-display text-xl text-[#ebe8e0]">{STUDIO.name}</span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="flex h-11 w-11 items-center justify-center rounded border border-white/15 text-[#ebe8e0]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex flex-col gap-6 py-8">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="font-display text-3xl text-[#ebe8e0] hover:text-[#a9c2b3] t-surface"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenOwnerHub();
              }}
              className="text-left type-sm text-[#888a84] hover:text-[#ebe8e0] t-surface pt-2"
            >
              Owner Hub
            </button>
          </nav>

          <div className="space-y-4 border-t border-white/10 pt-6">
            <a
              href={STUDIO.phoneHref}
              className="flex items-center gap-2.5 type-body tabular text-[#ebe8e0]"
            >
              <Phone className="h-4 w-4 text-[#a9c2b3]" aria-hidden="true" />
              <span>{STUDIO.phoneDisplay}</span>
            </a>
            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className="flex h-12 w-full items-center justify-center rounded bg-[#8fa899] px-6 type-sm font-medium text-[#0f1311] hover:bg-[#7c9686] t-surface"
            >
              Get started
            </a>
          </div>
        </div>
      )}

      <section
        id="top"
        className="relative min-h-[100dvh] w-full overflow-hidden bg-[#121514] flex flex-col justify-between"
      >
        <img
          src={STUDIO.heroImageSrc}
          alt="KCG Consulting matte slate studio desk overlooking misty Pacific Northwest evergreens"
          className="absolute inset-0 h-full w-full object-cover object-[72%_center] sm:object-center opacity-75"
          fetchPriority="high"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#121514]/97 via-[#121514]/84 to-[#121514]/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#121514] via-transparent to-[#121514]/65"
        />

        <div className="relative z-10 flex-1 flex items-center">
          <div className="mx-auto w-full max-w-6xl px-5 pt-32 pb-16 sm:px-8 lg:py-32">
            <div className="max-w-2xl">
              <h1 className="hero-enter font-display text-[clamp(2.8rem,6.2vw,5.15rem)] font-normal leading-[1.03] tracking-[-0.025em] text-[#ebe8e0]">
                Websites that <em className="italic text-[#a9c2b3]">earn</em> the call.
                <br />
                Systems that never <em className="italic text-[#a9c2b3]">miss</em> one.
              </h1>

              <p className="hero-enter-delay-1 mt-7 max-w-lg type-body text-[#b9b8b0]">
                Custom mobile-first websites and automatic 60-second missed-call text-back crafted
                in {STUDIO.region} with zero agency bloat.
              </p>

              <div className="hero-enter-delay-2 mt-10 flex flex-wrap items-center gap-7">
                <a
                  href="#demo"
                  className="inline-flex h-12 items-center justify-center rounded bg-[#8fa899] px-7 type-sm font-medium text-[#0f1311] hover:bg-[#7c9686] t-surface"
                >
                  Try the 60-second demo
                </a>
                <a
                  href="#pricing"
                  className="inline-flex items-center gap-2 type-sm text-[#ebe8e0] hover:text-[#a9c2b3] t-surface"
                >
                  <span>View pricing</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet Low-Glare Proof Seam */}
        <div className="relative z-10 border-t border-white/[0.08] bg-[#121514]/80 backdrop-blur-sm">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-5 pb-20 sm:py-5 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:divide-x sm:divide-white/[0.08]">
            {HERO_PROOF_POINTS.map((item, idx) => (
              <div
                key={item.label}
                className={idx > 0 ? 'sm:pl-8 flex items-baseline gap-3' : 'flex items-baseline gap-3'}
              >
                <span className="font-display text-xl text-[#a9c2b3] tabular whitespace-nowrap shrink-0">
                  {item.metric}
                </span>
                <span className="type-sm text-[#888a84]">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
