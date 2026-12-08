export type BillingCycle = 'monthly' | 'yearly';

export type PlanId = 'starter' | 'professional' | 'enterprise';

export type SubscriptionStatus = 'active' | 'pending_cancellation' | 'trialing';

export interface PlanTier {
  id: PlanId;
  name: string;
  tagline: string;
  audience: string;
  monthlyPrice: number | null; // null indicates custom enterprise quote
  yearlyMonthlyEquivalent: number | null;
  yearlyTotal: number | null;
  annualSavingsAmount: number | null;
  highlighted?: boolean;
  highlightLabel?: string;
  limits: {
    users: string;
    branches: string;
    supportSla: string;
  };
  features: string[];
  ctaLabel: string;
}

export interface ComparisonRow {
  id: string;
  category:
    | 'Number of users'
    | 'Number of branches'
    | 'Software features'
    | 'Reports and analytics'
    | 'Customer support'
    | 'Integrations'
    | 'Data backup';
  metric: string;
  starter: string;
  professional: string;
  enterprise: string;
}

export interface BenefitItem {
  id: string;
  number: string;
  title: string;
  description: string;
  outcome: string;
}

export interface WhySynoracleItem {
  id: string;
  title: string;
  metric: string;
  metricContext: string;
  description: string;
  span?: 'wide' | 'standard';
}

export interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  role: string;
  company: string;
  impactMetric: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface PaymentRecord {
  id: string;
  invoiceNumber: string;
  date: string;
  planName: string;
  billingCycle: BillingCycle;
  amount: number;
  currency: string;
  status: 'Paid' | 'Scheduled' | 'Refunded';
  paymentReference: string;
}

export interface RenewalReminders {
  sevenDaysBeforeEmail: boolean;
  twoDaysBeforeAlert: boolean;
  invoiceReceiptAutoSend: boolean;
}

export interface CustomerSubscription {
  accountId: string;
  companyName: string;
  contactEmail: string;
  planId: PlanId;
  billingCycle: BillingCycle;
  status: SubscriptionStatus;
  startDate: string;
  nextRenewalDate: string;
  cancelAtPeriodEnd: boolean;
  cancellationReason?: string;
  activeUsers: number;
  activeBranches: number;
  reminders: RenewalReminders;
  paymentHistory: PaymentRecord[];
}

export interface SalesInquiryPayload {
  fullName: string;
  workEmail: string;
  companyName: string;
  phone: string;
  teamSize: string;
  branchCount: string;
  billingPreference: BillingCycle;
  requirements: string;
}

export interface CheckoutHandoffPayload {
  planId: PlanId;
  billingCycle: BillingCycle;
  accountId: string;
  returnUrl: string;
  cancelUrl: string;
  estimatedAmountUsd: number;
  discountAppliedPercent: number;
}
