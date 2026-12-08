import { useEffect, useState, FormEvent } from 'react';
import {
  CheckCircle2,
  Send,
  Building2,
  Mail,
  PhoneCall,
  Sparkles,
  Download,
  X,
} from 'lucide-react';
import { PLAN_TIERS, YEARLY_DISCOUNT_PERCENT } from '../data/pricingData';
import { getPlanAmount, subscriptionService } from '../services/subscriptionService';
import { BillingCycle, PlanId } from '../types/subscription';
import { MagneticButton } from './MagneticButton';
import { RevealBlock } from './MotionPrimitives';

interface ContactSalesSectionProps {
  defaultBillingCycle: BillingCycle;
  selectedPlanId?: PlanId | null;
  selectedCycle?: BillingCycle | null;
  onClearSelectedPlan?: () => void;
}

export function ContactSalesSection({
  defaultBillingCycle,
  selectedPlanId = null,
  selectedCycle = null,
  onClearSelectedPlan,
}: ContactSalesSectionProps) {
  const effectiveCycle = selectedCycle ?? defaultBillingCycle;
  const activePlan = selectedPlanId
    ? PLAN_TIERS.find((p) => p.id === selectedPlanId) ?? null
    : null;

  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [teamSize, setTeamSize] = useState(
    selectedPlanId === 'starter'
      ? 'Up to 5 users'
      : selectedPlanId === 'professional'
      ? 'Up to 25 users'
      : '25–100 users'
  );
  const [branchCount, setBranchCount] = useState(
    selectedPlanId === 'starter'
      ? '1 branch'
      : selectedPlanId === 'professional'
      ? 'Up to 5 branches'
      : '5–15 branches'
  );
  const [billingPreference, setBillingPreference] = useState<BillingCycle>(effectiveCycle);
  const [requirements, setRequirements] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    setBillingPreference(selectedCycle ?? defaultBillingCycle);
    if (selectedPlanId === 'starter') {
      setTeamSize('Up to 5 users');
      setBranchCount('1 branch');
    } else if (selectedPlanId === 'professional') {
      setTeamSize('Up to 25 users');
      setBranchCount('Up to 5 branches');
    }
  }, [selectedPlanId, selectedCycle, defaultBillingCycle]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !companyName.trim()) {
      setError('Please enter your full name and company name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(workEmail.trim())) {
      setError('Please enter a valid work email address.');
      return;
    }

    const planSummary = activePlan
      ? `[Selected Plan: ${activePlan.name} — ${billingPreference.toUpperCase()}] `
      : '';

    const result = subscriptionService.submitSalesInquiry({
      fullName: fullName.trim(),
      workEmail: workEmail.trim(),
      companyName: companyName.trim(),
      phone: phone.trim(),
      teamSize,
      branchCount,
      billingPreference,
      requirements: `${planSummary}${requirements.trim()}`.trim(),
    });

    setSubmittedRef(result.inquiryId);
  };

  const handleDownloadQuotePreview = () => {
    if (!activePlan || activePlan.id === 'enterprise') return;
    const today = new Date().toISOString().split('T')[0];
    const amount = getPlanAmount(activePlan.id, billingPreference);
    const currentSub = subscriptionService.getSubscription();

    subscriptionService.downloadInvoice(
      {
        id: `quote_${Date.now()}`,
        invoiceNumber: submittedRef || `SYN-EST-${today.replace(/-/g, '')}`,
        date: today,
        planName: `${activePlan.name} (${
          billingPreference === 'yearly' ? 'Yearly' : 'Monthly'
        })`,
        billingCycle: billingPreference,
        amount,
        currency: 'USD',
        status: 'Scheduled',
        paymentReference: 'PENDING-PROVISIONING',
      },
      {
        ...currentSub,
        companyName: companyName.trim() || 'Prospective Organization',
        contactEmail: workEmail.trim() || 'billing@organization.example',
      }
    );
  };

  const resetForm = () => {
    setSubmittedRef(null);
    setFullName('');
    setWorkEmail('');
    setCompanyName('');
    setPhone('');
    setRequirements('');
    setError(null);
  };

  const selectedMonthlyRate =
    activePlan && activePlan.monthlyPrice !== null
      ? billingPreference === 'yearly'
        ? activePlan.yearlyMonthlyEquivalent
        : activePlan.monthlyPrice
      : null;

  return (
    <section
      id="contact-sales"
      className="overflow-x-clip border-t border-violet-500/15 py-14 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="syn-glass relative overflow-hidden rounded-3xl p-5 sm:p-10 lg:p-12">
          <div className="relative grid gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Selected Plan Summary + Sales Value Proposition */}
            <div className="min-w-0 lg:col-span-5">
              {activePlan && (
                <div className="syn-glass-featured mb-7 rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300">
                      <Sparkles className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                      <span>Selected Subscription Tier</span>
                    </div>
                    {onClearSelectedPlan && (
                      <button
                        type="button"
                        onClick={onClearSelectedPlan}
                        aria-label="Clear selected plan"
                        className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-slate-300 transition-colors hover:bg-violet-500/20 hover:text-white cursor-pointer"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>

                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-white">
                      Synoracle {activePlan.name}
                    </h3>
                    {selectedMonthlyRate !== null ? (
                      <span className="font-mono-tabular text-lg font-bold text-cyan-300">
                        ${selectedMonthlyRate}/mo
                      </span>
                    ) : (
                      <span className="font-mono-tabular text-sm font-semibold text-violet-200">
                        Custom Quote
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-slate-300">
                    {activePlan.limits.users} · {activePlan.limits.branches}
                    {billingPreference === 'yearly' && activePlan.yearlyTotal !== null
                      ? ` · $${activePlan.yearlyTotal.toLocaleString('en-US')}/yr (${YEARLY_DISCOUNT_PERCENT}% off)`
                      : ''}
                  </p>
                </div>
              )}

              <p className="text-sm font-medium text-violet-300">
                {activePlan ? 'Subscription Onboarding & Sales' : 'Enterprise & Custom Sales'}
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.6rem,4.5vw,2.4rem)] font-bold tracking-tight text-white [text-wrap:balance]">
                {activePlan
                  ? `Activate your ${activePlan.name} deployment`
                  : 'Scope a tailored Synoracle deployment'}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                Need branch onboarding, custom ERP bridges, or dedicated VPC hosting? Connect
                directly with our solutions architects and billing desk.
              </p>

              <div className="mt-8 space-y-5 border-t border-violet-500/15 pt-7 text-sm">
                <div className="flex items-start gap-3.5">
                  <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-white">Custom Architecture Scoping</div>
                    <div className="mt-0.5 text-xs text-slate-400">
                      Line-item proposal and provisioning delivered within 1 business day.
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <PhoneCall className="mt-0.5 h-5 w-5 shrink-0 text-indigo-400" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-white">Direct Engineering Contact</div>
                    <div className="mt-0.5 text-xs text-slate-400">
                      +1 (800) 555-0194 · Mon–Sat, 09:00–20:00 UTC
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-white">Enterprise &amp; Billing Desk</div>
                    <div className="mt-0.5 text-xs text-slate-400 break-all">
                      enterprise@synoracle.example
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Validated Scoping & Subscription Request Form */}
            <div className="min-w-0 lg:col-span-7">
              {submittedRef ? (
                <div className="flex h-full flex-col justify-center rounded-2xl border border-violet-500/35 bg-[#0A071A]/95 p-8 text-center">
                  <CheckCircle2
                    className="mx-auto h-11 w-11 text-violet-300"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 font-display text-2xl font-bold text-white">
                    {activePlan ? `${activePlan.name} request received` : 'Enterprise request received'}
                  </h3>
                  <p className="mt-2 text-sm text-slate-300">
                    Thank you, <span className="font-semibold text-white">{fullName}</span>. Our
                    solutions team will contact{' '}
                    <span className="text-violet-300">{workEmail}</span> with onboarding and
                    checkout details for <span className="text-white">{companyName}</span>.
                  </p>
                  <p className="font-mono-tabular mt-4 text-xs text-slate-400">
                    Reference ID: {submittedRef}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    {activePlan && activePlan.id !== 'enterprise' && (
                      <button
                        type="button"
                        onClick={handleDownloadQuotePreview}
                        className="syn-btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>Download Quote Invoice</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={resetForm}
                      className="rounded-lg border border-violet-500/30 bg-[#120D28] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-violet-400/60 cursor-pointer"
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-4 rounded-2xl border border-violet-500/20 bg-[#070513]/95 p-5 sm:p-7"
                >
                  {error && (
                    <div
                      role="alert"
                      className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-200"
                    >
                      {error}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sales-name" className="block text-xs font-medium text-slate-300">
                        Full Name *
                      </label>
                      <input
                        id="sales-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ahsan Tariq"
                        className="mt-1.5 w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="sales-email" className="block text-xs font-medium text-slate-300">
                        Work Email *
                      </label>
                      <input
                        id="sales-email"
                        type="email"
                        required
                        value={workEmail}
                        onChange={(e) => setWorkEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="mt-1.5 w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sales-company" className="block text-xs font-medium text-slate-300">
                        Company Name *
                      </label>
                      <input
                        id="sales-company"
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Synoracle Enterprise Client"
                        className="mt-1.5 w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="sales-phone" className="block text-xs font-medium text-slate-300">
                        Phone Number
                      </label>
                      <input
                        id="sales-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 555 234 5678"
                        className="mt-1.5 w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="sales-users" className="block text-xs font-medium text-slate-300">
                        Estimated Users
                      </label>
                      <select
                        id="sales-users"
                        value={teamSize}
                        onChange={(e) => setTeamSize(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
                      >
                        <option>Up to 5 users</option>
                        <option>Up to 25 users</option>
                        <option>25–100 users</option>
                        <option>100–500 users</option>
                        <option>500+ users</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sales-branches" className="block text-xs font-medium text-slate-300">
                        Branches
                      </label>
                      <select
                        id="sales-branches"
                        value={branchCount}
                        onChange={(e) => setBranchCount(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
                      >
                        <option>1 branch</option>
                        <option>Up to 5 branches</option>
                        <option>5–15 branches</option>
                        <option>15–50 branches</option>
                        <option>50+ branches</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sales-cycle" className="block text-xs font-medium text-slate-300">
                        Billing Preference
                      </label>
                      <select
                        id="sales-cycle"
                        value={billingPreference}
                        onChange={(e) => setBillingPreference(e.target.value as BillingCycle)}
                        className="mt-1.5 w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
                      >
                        <option value="yearly">Yearly (15% savings)</option>
                        <option value="monthly">Monthly</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sales-req" className="block text-xs font-medium text-slate-300">
                      Integration &amp; Deployment Notes
                    </label>
                    <textarea
                      id="sales-req"
                      rows={3}
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      placeholder="Share ERP integrations, compliance requirements, or target rollout timeline..."
                      className="mt-1.5 w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                    />
                  </div>

                  <MagneticButton variant="primary" type="submit" className="w-full">
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {activePlan
                        ? `Request ${activePlan.name} Activation`
                        : 'Request Enterprise Proposal'}
                    </span>
                  </MagneticButton>
                </form>
              )}
            </div>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
