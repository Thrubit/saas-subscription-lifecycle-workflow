exports.handler = async (event) => {
  const { subscriptionId, tenantId, plan, paymentMethod } = event;

  console.log(`Setting up billing for subscriptionId: ${subscriptionId}, plan: ${plan}`);

  await new Promise((resolve) => setTimeout(resolve, 600));

  const planPricing = {
    trial: { amount: 0, currency: "USD", interval: "monthly" },
    starter: { amount: 2900, currency: "USD", interval: "monthly" },
    pro: { amount: 9900, currency: "USD", interval: "monthly" },
    enterprise: { amount: 49900, currency: "USD", interval: "monthly" }
  };

  const pricing = planPricing[plan?.toLowerCase()] || planPricing.starter;
  const billingAccountId = `bill_${subscriptionId}_${Date.now()}`;

  console.log(`Billing configured: ${billingAccountId}, amount: ${pricing.amount} ${pricing.currency}/${pricing.interval}`);

  return {
    billingAccountId,
    subscriptionId,
    tenantId,
    plan,
    amount: pricing.amount,
    currency: pricing.currency,
    interval: pricing.interval,
    nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    status: "ACTIVE",
    paymentMethodAttached: !!paymentMethod
  };
};
