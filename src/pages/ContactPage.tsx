import { useRef } from 'react';
import { useGlobeViewportZone } from '../context/SceneContext';
import { ContactSalesSection } from '../components/ContactSalesSection';
import { RevealBlock } from '../components/MotionPrimitives';
import { BillingCycle, PlanId } from '../types/subscription';

interface ContactPageProps {
  defaultBillingCycle: BillingCycle;
  selectedPlanId?: PlanId | null;
  selectedCycle?: BillingCycle | null;
  onClearSelectedPlan?: () => void;
}

export function ContactPage({
  defaultBillingCycle,
  selectedPlanId = null,
  selectedCycle = null,
  onClearSelectedPlan,
}: ContactPageProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  useGlobeViewportZone('contact-hero', heroRef);

  return (
    <div className="relative overflow-x-clip">
      <section ref={heroRef} className="relative pt-10 pb-4 text-center sm:pt-14 lg:pt-16">
        <RevealBlock className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-violet-300">Contact Synoracle</p>
          <h1 className="mt-2 font-display text-[clamp(1.85rem,5.2vw,3rem)] font-bold leading-[1.12] tracking-tight text-white syn-text-glow [text-wrap:balance]">
            Talk with our <span className="syn-gradient-text">solutions &amp; billing team</span>
          </h1>
          <p className="mt-4 text-sm text-slate-300 sm:text-base">
            Activate a subscription tier, request an Enterprise quote, or schedule a guided branch
            walkthrough.
          </p>
        </RevealBlock>
      </section>

      <ContactSalesSection
        defaultBillingCycle={defaultBillingCycle}
        selectedPlanId={selectedPlanId}
        selectedCycle={selectedCycle}
        onClearSelectedPlan={onClearSelectedPlan}
      />
    </div>
  );
}
