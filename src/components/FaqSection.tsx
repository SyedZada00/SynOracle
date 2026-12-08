import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/pricingData';
import { RevealBlock } from './MotionPrimitives';

export function FaqSection() {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="faq" className="border-t border-violet-500/15 bg-[#060412]/70 py-16 lg:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="text-center">
          <p className="text-sm font-medium text-violet-300">Frequently Asked Questions</p>
          <h2 className="mt-2 font-display text-[clamp(1.6rem,4.5vw,2.5rem)] font-bold tracking-tight text-white [text-wrap:balance]">
            Billing, scaling, and support clarity
          </h2>
        </RevealBlock>

        <RevealBlock delay={0.08}>
          <div className="mt-10 divide-y divide-violet-500/15 rounded-2xl border border-violet-500/20 bg-[#0A071A]/90">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="px-5 py-4 sm:px-6 sm:py-5">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 rounded-md text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                  >
                    <span className="font-display text-base font-semibold text-white sm:text-lg">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-violet-300 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="mt-3 pr-6 text-sm leading-relaxed text-slate-300">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
