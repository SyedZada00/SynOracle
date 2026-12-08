import { AppRoute } from '../hooks/useRouter';

export interface StoryStage {
  id: 'discover' | 'imagine' | 'build' | 'transform' | 'connect';
  number: string;
  phase: string;
  headline: string;
  summary: string;
  deliverable: string;
  metricLabel: string;
  metricValue: string;
  targetRoute: AppRoute;
  ctaLabel: string;
  accentHex: string;
  glowRgba: string;
  ringAngle: number;
}

export interface EnterpriseStatItem {
  id: string;
  number: string;
  category: string;
  label: string;
  numericValue: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  unitContext: string;
  description: string;
  span: 'hero' | 'tall' | 'standard';
  /**
   * Set to false for verified platform SLAs/specifications already defined in Synoracle plans,
   * or true for organization-level values you can edit directly below.
   */
  isEditablePlaceholder?: boolean;
}

export const STORYTELLING_STAGES: StoryStage[] = [
  {
    id: 'discover',
    number: '01',
    phase: 'Discover',
    headline: 'Audit operational friction across every branch',
    summary:
      'Map disconnected point-of-sale counters, delayed stock reconciliations, and manual spreadsheets into one clear operational blueprint.',
    deliverable: 'Branch & workflow diagnostic',
    metricLabel: 'Discovery Focus',
    metricValue: 'Multi-Branch Visibility',
    targetRoute: '/about',
    ctaLabel: 'Explore Our Approach',
    accentHex: '#6366F1',
    glowRgba: 'rgba(99, 102, 241, 0.34)',
    ringAngle: 0,
  },
  {
    id: 'imagine',
    number: '02',
    phase: 'Imagine',
    headline: 'Architect one cloud ledger for sales, stock, and payroll',
    summary:
      'Design role-based branch permissions, automated tax templates, and recurring billing logic without on-premise server overhead.',
    deliverable: 'Unified cloud architecture',
    metricLabel: 'Cost Structure',
    metricValue: '15% Yearly Savings',
    targetRoute: '/pricing',
    ctaLabel: 'Compare Plan Tiers',
    accentHex: '#7C3AED',
    glowRgba: 'rgba(124, 58, 237, 0.38)',
    ringAngle: 42,
  },
  {
    id: 'build',
    number: '03',
    phase: 'Build',
    headline: 'Deploy modular retail, finance, and workforce suites',
    summary:
      'Launch sub-second counter billing, double-entry e-invoicing, and branch payroll on resilient regional infrastructure.',
    deliverable: '4 integrated cloud suites',
    metricLabel: 'Regional Uptime',
    metricValue: '99.98% Measured SLA',
    targetRoute: '/solutions',
    ctaLabel: 'Inspect Core Modules',
    accentHex: '#8B5CF6',
    glowRgba: 'rgba(139, 92, 246, 0.42)',
    ringAngle: 88,
  },
  {
    id: 'transform',
    number: '04',
    phase: 'Transform',
    headline: 'Accelerate month-end financial close across locations',
    summary:
      'Eliminate manual Friday inventory reconciliations and surface real-time margin forecasts directly inside executive dashboards.',
    deliverable: 'Live ledger consolidation',
    metricLabel: 'Close Efficiency',
    metricValue: '42% Faster Close',
    targetRoute: '/features',
    ctaLabel: 'See Platform Capabilities',
    accentHex: '#3B82F6',
    glowRgba: 'rgba(59, 130, 246, 0.34)',
    ringAngle: 132,
  },
  {
    id: 'connect',
    number: '05',
    phase: 'Connect',
    headline: 'Unify storefronts, ERPs, and cloud backups in real time',
    summary:
      'Link existing ERPs, signed REST webhooks, and SAML SSO with automated encrypted vaults and round-the-clock engineering support.',
    deliverable: 'Open API & gateway ecosystem',
    metricLabel: 'Sync Speed',
    metricValue: '< 180ms Latency',
    targetRoute: '/contact',
    ctaLabel: 'Scope Your Rollout',
    accentHex: '#22D3EE',
    glowRgba: 'rgba(34, 211, 238, 0.30)',
    ringAngle: 176,
  },
];

/**
 * Editable Enterprise Statistics Configuration.
 * Verified platform SLAs & specs are paired with clearly flagged editable organization slots
 * (`isEditablePlaceholder: true`) so you can update company-specific totals in one place
 * without inventing unverified claims.
 */
export const ENTERPRISE_STATISTICS: EnterpriseStatItem[] = [
  {
    id: 'uptime-sla',
    number: '01',
    category: 'Platform Reliability',
    label: 'Measured Regional Cluster Uptime',
    numericValue: 99.98,
    decimals: 2,
    suffix: '%',
    unitContext: 'Multi-zone cloud continuity · Verified SLA',
    description:
      'Continuous high-availability operations across retail storefronts, warehouses, and accounting workspaces with automated failover.',
    span: 'hero',
    isEditablePlaceholder: false,
  },
  {
    id: 'sync-latency',
    number: '02',
    category: 'Data Velocity',
    label: 'Cross-Branch Ledger Sync',
    numericValue: 180,
    decimals: 0,
    prefix: '< ',
    suffix: 'ms',
    unitContext: 'Average regional API round-trip',
    description:
      'Sub-second counter checkouts and stock deductions synchronized immediately to central finance ledgers.',
    span: 'tall',
    isEditablePlaceholder: false,
  },
  {
    id: 'month-end-close',
    number: '03',
    category: 'Financial Impact',
    label: 'Faster Month-End Consolidation',
    numericValue: 42,
    decimals: 0,
    suffix: '%',
    unitContext: 'Measured multi-branch close gain',
    description:
      'Automated journal reconciliation replaces manual branch spreadsheet rollups.',
    span: 'standard',
    isEditablePlaceholder: false,
  },
  {
    id: 'cloud-suites',
    number: '04',
    category: 'Modular Coverage',
    label: 'Integrated Cloud Software Suites',
    numericValue: 4,
    decimals: 0,
    unitContext: 'POS · Finance · Payroll · Executive BI',
    description:
      'Core business modules engineered on one unified subscription core—expandable as operations grow.',
    span: 'standard',
    isEditablePlaceholder: true,
  },
  {
    id: 'years-engineering',
    number: '05',
    category: 'Platform Heritage',
    label: 'Years Engineering Cloud Operations',
    numericValue: 5,
    decimals: 0,
    suffix: '+',
    unitContext: 'Founded 2021 · Continuous releases',
    description:
      'Dedicated to replacing fragmented legacy servers with predictable, cloud-native multi-branch software.',
    span: 'standard',
    isEditablePlaceholder: true,
  },
  {
    id: 'backup-vault',
    number: '06',
    category: 'Data Continuity',
    label: 'Enterprise Vault Retention',
    numericValue: 365,
    decimals: 0,
    suffix: ' Days',
    unitContext: 'Geo-redundant encrypted snapshots',
    description:
      'Point-in-time recovery across Starter (30d), Professional (90d), and Enterprise (365d) tiers.',
    span: 'standard',
    isEditablePlaceholder: false,
  },
];
