import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS, STUDIO } from '../data/studioData';
import { Reveal } from './Reveal';

export function AboutAndFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="about"
      className="bg-[#121514] topo-field text-[#ebe8e0] border-t border-white/[0.06] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 items-start">
            {/* Left: Founder Portrait (Matches Slate Palette Naturally) */}
            <div className="lg:col-span-5">
              <p className="type-sm font-medium text-[#a9c2b3] mb-3">Who you work with</p>
              <h2 className="type-heading text-[#ebe8e0]">
                One local partner. No call centers.
              </h2>

              <figure className="mt-8 overflow-hidden rounded-lg border border-white/10 bg-[#1b201e] max-w-sm">
                <img
                  src={STUDIO.founderPhotoSrc}
                  alt="Kris Greer, Founder of KCG Consulting"
                  loading="lazy"
                  className="aspect-[4/4.2] w-full object-cover object-top"
                />
                <figcaption className="flex items-center justify-between gap-3 border-t border-white/[0.08] px-4 py-3 type-sm">
                  <span className="font-medium text-[#ebe8e0]">{STUDIO.founder}</span>
                  <span className="text-[#888a84]">Founder · {STUDIO.region}</span>
                </figcaption>
              </figure>

              <p className="mt-6 type-body text-[#888a84] max-w-md">
                Built on handshake values and plain talk. When you need a photo swapped, pricing
                updated, or a new workflow wired in, you text Kris directly instead of opening a
                ticket with an out-of-state agency.
              </p>
            </div>

            {/* Right: Non-Repetitive 4-Question FAQ Accordion */}
            <div className="lg:col-span-7 lg:pt-12">
              <h3 className="font-display text-2xl text-[#ebe8e0] mb-6">Common questions</h3>
              <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {FAQ_ITEMS.map((faq, idx) => {
                  const isOpen = openIdx === idx;
                  return (
                    <div key={faq.question}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenIdx(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 py-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a9c2b3]"
                      >
                        <span className="type-subhead text-[#ebe8e0]">{faq.question}</span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-[#888a84] t-transform ${
                            isOpen ? 'rotate-180 text-[#a9c2b3]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="pb-5 pr-6 type-body text-[#888a84]">{faq.answer}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
