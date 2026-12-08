import {
  BenefitItem,
  ComparisonRow,
  FaqItem,
  PlanTier,
  TestimonialItem,
  WhySynoracleItem,
} from '../types/subscription';

export const YEARLY_DISCOUNT_PERCENT = 15;

export const PLAN_TIERS: PlanTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'Essential cloud operations for single-branch teams.',
    audience: 'Small businesses',
    monthlyPrice: 79,
    yearlyMonthlyEquivalent: 67, // 15% off $79 -> $67.15 rounded cleanly to $67
    yearlyTotal: 804,
    annualSavingsAmount: 144,
    limits: {
      users: 'Up to 5 users',
      branches: '1 branch included',
      supportSla: 'Standard email & ticket (24h)',
    },
    features: [
      'Core billing, inventory & invoice automation',
      'Role-based access for up to 5 users',
      'Single-branch storefront & stock ledger',
      'Standard daily financial & stock reports',
      'Daily encrypted backups (30-day retention)',
      'Standard customer support',
    ],
    ctaLabel: 'Select Starter Plan',
  },
  {
    id: 'professional',
    name: 'Professional',
    tagline: 'Multi-branch sync, live analytics, and priority support.',
    audience: 'Growing businesses',
    monthlyPrice: 189,
    yearlyMonthlyEquivalent: 161, // 15% off $189 -> $160.65 rounded cleanly to $161
    yearlyTotal: 1932,
    annualSavingsAmount: 336,
    highlighted: true,
    highlightLabel: 'Most Popular',
    limits: {
      users: 'Up to 25 users',
      branches: 'Up to 5 branches included',
      supportSla: 'Priority 24/7 chat & phone (< 2h)',
    },
    features: [
      'Full ERP, POS, procurement & payroll suite',
      'Multi-branch stock transfers & shared ledgers',
      'Live executive BI & margin forecasting',
      'REST API, webhooks & accounting sync',
      'Hourly incremental backups (90-day retention)',
      'Priority onboarding & migration care',
    ],
    ctaLabel: 'Select Professional Plan',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'Custom architecture, unlimited scale, and dedicated SLA.',
    audience: 'Large organizations',
    monthlyPrice: null,
    yearlyMonthlyEquivalent: null,
    yearlyTotal: null,
    annualSavingsAmount: null,
    limits: {
      users: 'Custom unlimited seats',
      branches: 'Unlimited multi-region branches',
      supportSla: 'Dedicated architect (15-min SLA)',
    },
    features: [
      'Custom module engineering & workflow rules',
      'Dedicated cloud cluster or private VPC',
      'Custom ERP, SQL & payment gateway bridges',
      'SAML 2.0 SSO, audit trails & custom policies',
      'Geo-redundant backups (365-day vault)',
      '24/7 hotline & quarterly architecture reviews',
    ],
    ctaLabel: 'Contact Sales',
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    id: 'users',
    category: 'Number of users',
    metric: 'Active staff & admin seats',
    starter: 'Up to 5 users',
    professional: 'Up to 25 users',
    enterprise: 'Custom / Unlimited seats',
  },
  {
    id: 'branches',
    category: 'Number of branches',
    metric: 'Operational locations & warehouses',
    starter: '1 branch',
    professional: 'Up to 5 branches',
    enterprise: 'Unlimited branches & regions',
  },
  {
    id: 'features-core',
    category: 'Software features',
    metric: 'Core operations, invoicing & inventory',
    starter: 'Essential suite',
    professional: 'Full multi-branch suite + HRMS',
    enterprise: 'Full suite + custom modules',
  },
  {
    id: 'features-workflows',
    category: 'Software features',
    metric: 'Approval rules & role matrix',
    starter: 'Standard roles',
    professional: 'Custom branch permissions',
    enterprise: 'Granular SSO & policy engine',
  },
  {
    id: 'analytics',
    category: 'Reports and analytics',
    metric: 'Reporting & forecasting dashboards',
    starter: 'Daily & monthly reports',
    professional: 'Live BI & margin forecasts',
    enterprise: 'Custom SQL/BI warehouse feeds',
  },
  {
    id: 'support',
    category: 'Customer support',
    metric: 'Channels & response SLA',
    starter: 'Email & ticket (24h SLA)',
    professional: 'Priority 24/7 (< 2h SLA)',
    enterprise: 'Dedicated architect (15-min SLA)',
  },
  {
    id: 'integrations',
    category: 'Integrations',
    metric: 'APIs & external connectors',
    starter: 'CSV import/export & tax templates',
    professional: 'REST API, webhooks & accounting sync',
    enterprise: 'Custom ERP, SAP & bespoke bridges',
  },
  {
    id: 'backup',
    category: 'Data backup',
    metric: 'Automated backup & retention',
    starter: 'Daily backups (30 days)',
    professional: 'Hourly backups (90 days)',
    enterprise: 'Real-time geo-redundant (365 days)',
  },
];

export const SUBSCRIPTION_BENEFITS: BenefitItem[] = [
  {
    id: 'predictable-opex',
    number: '01',
    title: 'Predictable Recurring Spend',
    description:
      'Replace upfront server costs with clear monthly or annual pricing and 15% yearly savings.',
    outcome: '15% annual discount',
  },
  {
    id: 'continuous-releases',
    number: '02',
    title: 'Zero-Downtime Updates',
    description:
      'Security patches, tax rules, and platform upgrades roll out automatically in the background.',
    outcome: 'Weekly improvements included',
  },
  {
    id: 'instant-scaling',
    number: '03',
    title: 'Instant Branch Scaling',
    description:
      'Add storefronts, warehouses, or user seats anytime directly inside your Synoracle workspace.',
    outcome: 'Provision in < 3 minutes',
  },
  {
    id: 'managed-security',
    number: '04',
    title: 'Managed Cloud Continuity',
    description:
      'TLS encryption, isolated tenant storage, and point-in-time recovery keep ledgers safe.',
    outcome: '99.98% uptime guarantee',
  },
];

export const WHY_SYNORACLE_ITEMS: WhySynoracleItem[] = [
  {
    id: 'unified-ledger',
    title: 'One Core Across Every Branch',
    metric: '42% faster',
    metricContext: 'Month-end financial close',
    description:
      'Synchronize POS sales, warehouse stock, payroll, and tax-ready ledgers in real time.',
    span: 'wide',
  },
  {
    id: 'built-for-speed',
    title: 'Sub-Second Sync Speed',
    metric: '< 180ms',
    metricContext: 'Average regional API response',
    description:
      'Built for peak retail checkouts and distribution hubs with zero counter lag.',
    span: 'standard',
  },
  {
    id: 'transparent-billing',
    title: 'Zero Lock-In Architecture',
    metric: '100% portable',
    metricContext: 'Full CSV/JSON ledger export',
    description:
      'Switch billing cycles, adjust tiers, or export complete historical records anytime.',
    span: 'standard',
  },
  {
    id: 'gateway-ready',
    title: 'Audit-Ready Billing Control',
    metric: '7-day + 48h',
    metricContext: 'Advance renewal notices',
    description:
      'Download itemized HTML invoices, configure renewal alerts, and control subscription billing seamlessly.',
    span: 'wide',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    quote:
      'Automated branch transfers eliminated manual Friday stock reconciliations and cut inventory discrepancies by 68% in six weeks.',
    name: 'Tariq Mahmood',
    role: 'Chief Operating Officer',
    company: 'Al-Noor Distribution Group',
    impactMetric: '68% fewer stock discrepancies · 6 weeks',
  },
  {
    id: 't2',
    quote:
      'Moving to Synoracle yearly billing lowered our annual software spend by 22% with live visibility across all five retail branches.',
    name: 'Hannah Lindqvist',
    role: 'VP of Finance',
    company: 'Nordic Craft Retail',
    impactMetric: '22% lower software spend · 5 branches',
  },
  {
    id: 't3',
    quote:
      'Their onboarding engineers bridged our legacy ERP and customs portal in 19 days without interrupting a single active shipment.',
    name: 'David Chen',
    role: 'Director of Systems',
    company: 'Pacific Freight & Logistics',
    impactMetric: '19-day zero-downtime ERP bridge',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'billing-cycles',
    question: 'How do Monthly and Yearly subscription plans work?',
    answer:
      'Choose flexible month-to-month billing or switch to Yearly for an automatic 15% discount. Both include managed hosting, updates, and automated backups.',
  },
  {
    id: 'upgrade-downgrade',
    question: 'Can we upgrade or downgrade our plan later?',
    answer:
      'Yes. Upgrade from Starter to Professional anytime through our billing desk or Contact Sales with prorated adjustments for your next renewal.',
  },
  {
    id: 'no-lifetime',
    question: 'Does Synoracle offer one-time purchases or lifetime licenses?',
    answer:
      'No. Synoracle operates strictly on recurring cloud subscriptions so every customer continuously receives security patches, compliance updates, and live support.',
  },
  {
    id: 'enterprise-pricing',
    question: 'How is Enterprise pricing calculated?',
    answer:
      'Enterprise quotes are scoped around active user seats, branch count, custom integrations, and dedicated VPC requirements—delivered within one business day.',
  },
  {
    id: 'cancellation-data',
    question: 'What happens if we cancel our subscription?',
    answer:
      'Schedule cancellation anytime through our billing desk with zero exit fees. Access continues through your paid period with full invoice and data export.',
  },
  {
    id: 'payment-security',
    question: 'How are payments and renewal alerts handled?',
    answer:
      'Synoracle is structured for tokenized PCI-DSS checkout gateways and sends automatic renewal reminders 7 days and 48 hours before each billing date.',
  },
];
