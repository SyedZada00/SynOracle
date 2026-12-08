import { PLAN_TIERS } from '../data/pricingData';
import {
  BillingCycle,
  CheckoutHandoffPayload,
  CustomerSubscription,
  PaymentRecord,
  PlanId,
  RenewalReminders,
  SalesInquiryPayload,
} from '../types/subscription';

const STORAGE_KEY = 'synoracle_customer_subscription_v1';
const INQUIRIES_KEY = 'synoracle_sales_inquiries_v1';

const DEFAULT_SUBSCRIPTION: CustomerSubscription = {
  accountId: 'SYN-ACCT-84920',
  companyName: 'Meridian Commerce Ltd.',
  contactEmail: 'billing@meridiancommerce.example',
  planId: 'professional',
  billingCycle: 'yearly',
  status: 'active',
  startDate: '2026-01-15',
  nextRenewalDate: '2027-01-15',
  cancelAtPeriodEnd: false,
  activeUsers: 18,
  activeBranches: 4,
  reminders: {
    sevenDaysBeforeEmail: true,
    twoDaysBeforeAlert: true,
    invoiceReceiptAutoSend: true,
  },
  paymentHistory: [
    {
      id: 'pay_01',
      invoiceNumber: 'INV-2026-0115',
      date: '2026-01-15',
      planName: 'Professional (Yearly)',
      billingCycle: 'yearly',
      amount: 1932,
      currency: 'USD',
      status: 'Paid',
      paymentReference: 'GW-REF-90421A',
    },
    {
      id: 'pay_02',
      invoiceNumber: 'INV-2025-1215',
      date: '2025-12-15',
      planName: 'Starter (Monthly)',
      billingCycle: 'monthly',
      amount: 79,
      currency: 'USD',
      status: 'Paid',
      paymentReference: 'GW-REF-78104B',
    },
    {
      id: 'pay_03',
      invoiceNumber: 'INV-2025-1115',
      date: '2025-11-15',
      planName: 'Starter (Monthly)',
      billingCycle: 'monthly',
      amount: 79,
      currency: 'USD',
      status: 'Paid',
      paymentReference: 'GW-REF-66219C',
    },
  ],
};

function addPeriodToDate(isoDate: string, cycle: BillingCycle): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '2027-01-15';
  }
  if (cycle === 'yearly') {
    date.setFullYear(date.getFullYear() + 1);
  } else {
    date.setMonth(date.getMonth() + 1);
  }
  return date.toISOString().split('T')[0];
}

export function getPlanAmount(planId: PlanId, cycle: BillingCycle): number {
  const plan = PLAN_TIERS.find((p) => p.id === planId);
  if (!plan || plan.monthlyPrice === null || plan.yearlyTotal === null) {
    return 0;
  }
  return cycle === 'yearly' ? plan.yearlyTotal : plan.monthlyPrice;
}

/**
 * Future-ready Subscription Service Layer.
 * Replace localStorage persistence with authenticated REST/GraphQL calls
 * to `/api/subscriptions/*` and payment gateway checkout endpoints when wiring backend.
 */
export const subscriptionService = {
  getSubscription(): CustomerSubscription {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SUBSCRIPTION));
        return DEFAULT_SUBSCRIPTION;
      }
      return JSON.parse(raw) as CustomerSubscription;
    } catch {
      return DEFAULT_SUBSCRIPTION;
    }
  },

  saveSubscription(sub: CustomerSubscription): CustomerSubscription {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sub));
    } catch {
      // Ignore storage quota errors in private browsing contexts
    }
    return sub;
  },

  /**
   * Prepares a structured payload for an external Payment Gateway Checkout Session
   * (e.g. Stripe Checkout, PayFast, or Adyen) without processing fake cards client-side.
   */
  buildCheckoutHandoffPayload(
    planId: PlanId,
    billingCycle: BillingCycle,
    accountId: string
  ): CheckoutHandoffPayload {
    const estimatedAmountUsd = getPlanAmount(planId, billingCycle);
    return {
      planId,
      billingCycle,
      accountId,
      returnUrl: `${window.location.origin}/?portal=active&checkout=ready`,
      cancelUrl: `${window.location.origin}/#pricing`,
      estimatedAmountUsd,
      discountAppliedPercent: billingCycle === 'yearly' ? 15 : 0,
    };
  },

  changePlan(
    current: CustomerSubscription,
    nextPlanId: PlanId,
    nextCycle: BillingCycle
  ): CustomerSubscription {
    const plan = PLAN_TIERS.find((p) => p.id === nextPlanId);
    const amount = getPlanAmount(nextPlanId, nextCycle);
    const today = new Date().toISOString().split('T')[0];
    const nextRenewalDate = addPeriodToDate(today, nextCycle);

    const newInvoice: PaymentRecord = {
      id: `pay_${Date.now()}`,
      invoiceNumber: `INV-${today.replace(/-/g, '').slice(0, 6)}-${Math.floor(
        1000 + Math.random() * 9000
      )}`,
      date: today,
      planName: `${plan?.name ?? nextPlanId} (${
        nextCycle === 'yearly' ? 'Yearly' : 'Monthly'
      })`,
      billingCycle: nextCycle,
      amount,
      currency: 'USD',
      status: 'Scheduled',
      paymentReference: 'PENDING-GATEWAY-AUTH',
    };

    const updated: CustomerSubscription = {
      ...current,
      planId: nextPlanId,
      billingCycle: nextCycle,
      status: 'active',
      cancelAtPeriodEnd: false,
      cancellationReason: undefined,
      nextRenewalDate,
      activeUsers: nextPlanId === 'starter' ? Math.min(current.activeUsers, 5) : current.activeUsers,
      activeBranches:
        nextPlanId === 'starter' ? 1 : Math.min(current.activeBranches, nextPlanId === 'professional' ? 5 : 12),
      paymentHistory: [newInvoice, ...current.paymentHistory],
    };

    return this.saveSubscription(updated);
  },

  updateReminders(
    current: CustomerSubscription,
    reminders: RenewalReminders
  ): CustomerSubscription {
    const updated: CustomerSubscription = {
      ...current,
      reminders,
    };
    return this.saveSubscription(updated);
  },

  requestCancellation(
    current: CustomerSubscription,
    reason: string
  ): CustomerSubscription {
    const updated: CustomerSubscription = {
      ...current,
      status: 'pending_cancellation',
      cancelAtPeriodEnd: true,
      cancellationReason: reason,
    };
    return this.saveSubscription(updated);
  },

  reactivateSubscription(current: CustomerSubscription): CustomerSubscription {
    const updated: CustomerSubscription = {
      ...current,
      status: 'active',
      cancelAtPeriodEnd: false,
      cancellationReason: undefined,
    };
    return this.saveSubscription(updated);
  },

  downloadInvoice(record: PaymentRecord, subscription: CustomerSubscription): void {
    const invoiceContent = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Synoracle Invoice ${record.invoiceNumber}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0f172a; max-width: 720px; margin: 40px auto; padding: 32px; border: 1px solid #cbd5e1; border-radius: 12px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 24px; }
  .brand { font-size: 22px; font-weight: 700; letter-spacing: 0.04em; color: #0f172a; }
  .sub { font-size: 13px; color: #475569; margin-top: 4px; }
  .meta { text-align: right; font-size: 13px; color: #334155; }
  table { width: 100%; border-collapse: collapse; margin: 24px 0; }
  th, td { text-align: left; padding: 12px 10px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
  th { color: #475569; font-weight: 600; background: #f8fafc; }
  .right { text-align: right; font-variant-numeric: tabular-nums; }
  .total-row td { font-weight: 700; font-size: 16px; border-top: 2px solid #0f172a; border-bottom: none; }
  .footer { margin-top: 32px; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 16px; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">SYNORACLE TECHNOLOGIES</div>
      <div class="sub">Enterprise Cloud Operations &amp; Subscription Billing</div>
    </div>
    <div class="meta">
      <div><strong>Invoice:</strong> ${record.invoiceNumber}</div>
      <div><strong>Issue Date:</strong> ${record.date}</div>
      <div><strong>Status:</strong> ${record.status}</div>
    </div>
  </div>
  <div>
    <strong>Billed To:</strong><br />
    ${subscription.companyName}<br />
    Account ID: ${subscription.accountId}<br />
    ${subscription.contactEmail}
  </div>
  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th>Billing Cycle</th>
        <th>Gateway Reference</th>
        <th class="right">Amount (${record.currency})</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Synoracle ${record.planName} Subscription</td>
        <td>${record.billingCycle === 'yearly' ? 'Annual (15% Savings)' : 'Monthly'}</td>
        <td>${record.paymentReference}</td>
        <td class="right">$${record.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
      </tr>
      <tr class="total-row">
        <td colspan="3">Total (${record.currency})</td>
        <td class="right">$${record.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
      </tr>
    </tbody>
  </table>
  <div class="footer">
    Generated by Synoracle Technologies Billing Desk. Payment gateway settlement reference: ${record.paymentReference}.
  </div>
</body>
</html>`;

    const blob = new Blob([invoiceContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${record.invoiceNumber}-Synoracle.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  submitSalesInquiry(payload: SalesInquiryPayload): { inquiryId: string; receivedAt: string } {
    const inquiryId = `SYN-INQ-${Math.floor(100000 + Math.random() * 900000)}`;
    const receivedAt = new Date().toISOString();
    try {
      const existingRaw = localStorage.getItem(INQUIRIES_KEY);
      const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
      localStorage.setItem(
        INQUIRIES_KEY,
        JSON.stringify([{ inquiryId, receivedAt, ...payload }, ...existing])
      );
    } catch {
      // Ignore storage error
    }
    return { inquiryId, receivedAt };
  },
};
