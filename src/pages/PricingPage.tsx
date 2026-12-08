import { useRef } from 'react';
import { useGlobeViewportZone } from '../context/SceneContext';
import { PricingSection } from '../components/PricingSection';
import { ComparisonTable } from '../components/ComparisonTable';
import { FaqSection } from '../components/FaqSection';
import { RevealBlock } from '../components/MotionPrimitives';
import { BillingCycle, PlanTier } from '../types/subscription';

interface PricingPageProps {
  billingCycle: BillingCycle;
  onChangeBillingCycle: (cycle: BillingCycle) => void;
  onSelectPlan: (plan: PlanTier) => void;
  onContactSales: () => void;
}

export function PricingPage({
  billingCycle,
  onChangeBillingCycle,
  onSelectPlan,
  onContactSales,
}: PricingPageProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  useGlobeViewportZone('pricing-hero', heroRef);

  return (
    <div className="relative overflow-x-clip">
      {/* Page Header */}
      <section
        ref={heroRef}
        className="relative border-b border-violet-500/15 pt-10 pb-8 text-center sm:pt-14 lg:pt-16"
      >
        <RevealBlock className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-violet-300">
            Synoracle Subscriptions · Monthly &amp; Yearly
          </p>
          <h1 className="mt-2 font-display text-[clamp(1.85rem,5.2vw,3rem)] font-bold leading-[1.12] tracking-tight text-white syn-text-glow [text-wrap:balance]">
            Predictable cloud pricing built to{' '}
            <span className="syn-gradient-text">grow with your branches</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-slate-300 sm:text-base">
            Save 15% on yearly billing, compare plan specifications side by side, and scale
            seamlessly as your organization expands.
          </p>
        </RevealBlock>
      </section>

      <PricingSection
        billingCycle={billingCycle}
        onChangeBillingCycle={onChangeBillingCycle}
        onSelectPlan={onSelectPlan}
        onContactSales={onContactSales}
      />

      <ComparisonTable />

      <FaqSection />
    </div>
  );
}
