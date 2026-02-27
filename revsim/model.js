/**
 * Subscription Revenue Simulator — Financial Modeling Engine
 * Models: Churn, LTV, ARR, CAC, revenue projections
 */

const MODEL = {
  /**
   * LTV = (Monthly Price) / (Monthly Churn %)
   * Assumes constant churn; simplified cohort model.
   */
  ltv(price, churnPct) {
    if (!churnPct || churnPct <= 0) return Infinity;
    const churnDecimal = churnPct / 100;
    return price / churnDecimal;
  },

  /**
   * LTV:CAC ratio — healthy SaaS typically > 3x
   */
  ltvToCac(ltv, cac) {
    if (!cac || cac <= 0) return Infinity;
    return ltv / cac;
  },

  /**
   * Months to recover CAC from monthly contribution margin (price per customer)
   */
  cacPaybackMonths(price, cac) {
    if (!price || price <= 0) return Infinity;
    return cac / price;
  },

  /**
   * Project 12 months of MRR, customers, and ARR
   * - Churn applies to existing base each month
   * - New customers = Ad Spend / CAC, scaled by growth rate
   */
  project12Months({
    price,
    churnPct,
    adSpend,
    growthRatePct,
    initialCustomers = 100,
    cac = 150,
  }) {
    const churn = Math.min(1, Math.max(0, (churnPct || 0) / 100));
    const growth = 1 + (growthRatePct || 0) / 100;
    const cacEffective = Math.max(1, cac);
    const baseAcquisition = adSpend / cacEffective;

    const months = [];
    let customers = Math.max(0, initialCustomers);
    let cumulativeAdSpend = 0;

    for (let m = 1; m <= 12; m++) {
      cumulativeAdSpend += adSpend;
      const newCustomers = Math.floor(baseAcquisition * Math.pow(growth, m - 1));
      const churned = Math.floor(customers * churn);
      customers = Math.max(0, customers - churned + newCustomers);
      const mrr = customers * price;
      const arr = mrr * 12;

      months.push({
        month: m,
        customers,
        mrr,
        arr,
        newCustomers,
        churned,
        cumulativeAdSpend,
      });
    }

    return months;
  },

  /**
   * ARR at month 12
   */
  arrAtMonth12(projection) {
    if (!projection || projection.length < 12) return 0;
    return projection[11].arr;
  },

  /**
   * Format currency for display
   */
  formatCurrency(val) {
    if (val >= 1e6) return `$${(val / 1e6).toFixed(2)}M`;
    if (val >= 1e3) return `$${(val / 1e3).toFixed(1)}K`;
    return `$${Math.round(val)}`;
  },

  /**
   * Format months (for payback)
   */
  formatMonths(val) {
    if (val === Infinity || val > 1000) return '—';
    return `${val.toFixed(1)} mo`;
  },
};
