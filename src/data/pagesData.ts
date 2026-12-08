export interface SolutionProduct {
  id: string;
  category: 'Operations' | 'Finance' | 'Workforce' | 'Intelligence';
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  recommendedTier: 'Starter' | 'Professional' | 'Enterprise';
}

export interface FeatureDetail {
  id: string;
  number: string;
  group: 'Core Platform' | 'Integrations' | 'Security & Continuity';
  title: string;
  description: string;
  metric: string;
}

export interface CoreValue {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface StoryMilestone {
  year: string;
  title: string;
  description: string;
}

export interface CategorizedFaqItem {
  id: string;
  category: 'Billing & Plans' | 'Scaling & Migration' | 'Security & Gateway';
  question: string;
  answer: string;
}

export const SOLUTIONS_CATALOG: SolutionProduct[] = [
  {
    id: 'pos-retail-core',
    category: 'Operations',
    name: 'Retail & POS Core',
    tagline: 'Sub-second counter checkout synced with live multi-branch stock.',
    description:
      'Barcode billing, split tenders, and automatic warehouse deduction across every storefront.',
    highlights: [
      'Offline-resilient counter billing & cloud reconciliation',
      'Multi-warehouse stock transfers & reorder alerts',
      'Serial, batch, and expiry tracking',
    ],
    recommendedTier: 'Starter',
  },
  {
    id: 'finance-e-invoicing',
    category: 'Finance',
    name: 'Ledger & Tax Engine',
    tagline: 'Double-entry accounting, payables, and automated e-invoicing.',
    description:
      'Unifies branch sales journals, supplier orders, and tax filings in one audit-ready ledger.',
    highlights: [
      'Live consolidated P&L and branch margin views',
      'Automated recurring invoices & aging reminders',
      'Tax-authority compliant digital receipt schemas',
    ],
    recommendedTier: 'Professional',
  },
  {
    id: 'hrms-payroll',
    category: 'Workforce',
    name: 'Workforce & Payroll',
    tagline: 'Branch shift rosters, attendance logs, and automated payroll runs.',
    description:
      'Coordinate staff schedules across locations and disburse payroll tied directly to branch cost centers.',
    highlights: [
      'Role-based branch attendance & shift tracking',
      'Automated commissions, deductions & tax rules',
      'Downloadable digital payslips & audit logs',
    ],
    recommendedTier: 'Professional',
  },
  {
    id: 'executive-bi',
    category: 'Intelligence',
    name: 'Executive BI & Forecasting',
    tagline: 'Cross-branch telemetry, demand modeling, and SQL feeds.',
    description:
      'Cohort analytics, SKU velocity tracking, and direct warehouse connectors for enterprise leadership.',
    highlights: [
      'Branch-to-branch margin & shrinkage benchmarks',
      '90-day inventory demand & cashflow projections',
      'REST API, webhooks & BI warehouse exports',
    ],
    recommendedTier: 'Enterprise',
  },
];

export const PLATFORM_FEATURES: FeatureDetail[] = [
  {
    id: 'multi-branch-sync',
    number: '01',
    group: 'Core Platform',
    title: 'Real-Time Ledger Sync',
    description:
      'Sales, stock transfers, and supplier receipts update central ledgers in under 180ms.',
    metric: '< 180ms sync latency',
  },
  {
    id: 'granular-rbac',
    number: '02',
    group: 'Core Platform',
    title: 'Granular Role Policies',
    description:
      'Branch-scoped access for cashiers, warehouse leads, and auditors with immutable logs.',
    metric: 'Custom role matrix',
  },
  {
    id: 'rest-webhooks',
    number: '03',
    group: 'Integrations',
    title: 'REST API & Webhooks',
    description:
      'Connect storefronts, couriers, and external accounting tools with signed JSON webhooks.',
    metric: '99.98% API uptime',
  },
  {
    id: 'erp-bridges',
    number: '04',
    group: 'Integrations',
    title: 'Enterprise ERP Bridges',
    description:
      'Custom connectors for SAP, NetSuite, SQL databases, and regional payment processors.',
    metric: 'Dedicated bridge SLA',
  },
  {
    id: 'encrypted-backups',
    number: '05',
    group: 'Security & Continuity',
    title: 'Point-in-Time Backups',
    description:
      'Daily backups on Starter, hourly snapshots on Professional, and 365-day Enterprise vaults.',
    metric: 'Up to 365-day retention',
  },
  {
    id: 'sso-compliance',
    number: '06',
    group: 'Security & Continuity',
    title: 'SAML 2.0 SSO & Audit Trails',
    description:
      'Centralize login with Okta, Azure AD, or Google Workspace alongside cryptographic audit logs.',
    metric: 'TLS 1.3 + AES-256',
  },
];

export const ABOUT_VALUES: CoreValue[] = [
  {
    id: 'clarity',
    number: '01',
    title: 'Operational Clarity',
    description:
      'Surface real-time cashflow and branch stock levels immediately—never wait for month-end.',
  },
  {
    id: 'transparency',
    number: '02',
    title: 'Transparent Economics',
    description:
      'Clear monthly or yearly subscriptions with upfront seat and branch limits and zero hidden fees.',
  },
  {
    id: 'reliability',
    number: '03',
    title: 'Zero-Downtime Resilience',
    description:
      'Engineered to keep peak retail checkouts and regional warehouses running uninterrupted.',
  },
  {
    id: 'partnership',
    number: '04',
    title: 'Engineering Accountability',
    description:
      'Direct specialist response from 24-hour Starter SLAs to 15-minute Enterprise architect care.',
  },
];

export const STORY_MILESTONES: StoryMilestone[] = [
  {
    year: '2021',
    title: 'Founded for Operational Unity',
    description:
      'Started to replace disconnected POS counters, manual spreadsheets, and brittle local servers.',
  },
  {
    year: '2023',
    title: 'Multi-Branch Cloud Core',
    description:
      'Launched unified inventory, double-entry accounting, and automated e-invoicing in one cloud suite.',
  },
  {
    year: '2025',
    title: 'Enterprise API Ecosystem',
    description:
      'Added custom ERP bridges, private VPC clusters, and 99.98% regional availability.',
  },
  {
    year: '2026',
    title: 'Self-Service Governance',
    description:
      'Powering single stores and global fleets with transparent subscriptions and instant multi-branch provisioning.',
  },
];

export const CATEGORIZED_FAQS: CategorizedFaqItem[] = [
  {
    id: 'billing-cycles',
    category: 'Billing & Plans',
    question: 'How do Monthly and Yearly subscription plans work?',
    answer:
      'Subscribe month-to-month or choose Yearly billing for an automatic 15% discount. Both include managed hosting, updates, and automated backups.',
  },
  {
    id: 'no-lifetime',
    category: 'Billing & Plans',
    question: 'Does Synoracle offer one-time purchases or lifetime licenses?',
    answer:
      'No. Synoracle uses a recurring cloud subscription model so every organization receives continuous security patches, tax updates, and live support.',
  },
  {
    id: 'enterprise-pricing',
    category: 'Billing & Plans',
    question: 'How is Enterprise pricing calculated?',
    answer:
      'Enterprise proposals are tailored around active users, branches, custom integrations, and dedicated VPC hosting—delivered within one business day.',
  },
  {
    id: 'upgrade-downgrade',
    category: 'Scaling & Migration',
    question: 'Can we upgrade or downgrade our plan later?',
    answer:
      'Yes. Upgrade immediately with prorated billing through our billing team, or schedule a tier adjustment for your next renewal cycle.',
  },
  {
    id: 'onboarding-migration',
    category: 'Scaling & Migration',
    question: 'How long does it take to migrate branches onto Synoracle?',
    answer:
      'Starter teams launch within 48 hours via CSV templates. Professional and Enterprise clients receive dedicated zero-downtime migration care.',
  },
  {
    id: 'cancellation-data',
    category: 'Security & Gateway',
    question: 'What happens if we cancel our subscription?',
    answer:
      'Request cancellation anytime through our billing desk with zero exit fees. Access continues through your paid cycle with full invoice and ledger export.',
  },
  {
    id: 'payment-security',
    category: 'Security & Gateway',
    question: 'How will payments and renewals work with our billing gateway?',
    answer:
      'Synoracle supports tokenized PCI-DSS gateway checkout (cards, ACH, bank transfers) and dispatches automatic renewal notices 7 days and 48 hours prior.',
  },
];
