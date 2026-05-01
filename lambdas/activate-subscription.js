exports.handler = async (event) => {
  const { subscriptionId, tenantId, plan } = event;

  console.log(`Activating subscription: ${subscriptionId} for tenant: ${tenantId}`);

  await new Promise((resolve) => setTimeout(resolve, 400));

  const trialDays = event.trialDays || null;
  const now = new Date();
  const activatedAt = now.toISOString();
  const trialEndsAt = trialDays
    ? new Date(now.getTime() + trialDays * 24 * 60 * 60 * 1000).toISOString()
    : null;

  console.log(`Subscription ${subscriptionId} activated at ${activatedAt}${trialEndsAt ? `, trial ends: ${trialEndsAt}` : ""}`);

  return {
    subscriptionId,
    tenantId,
    plan: plan || "trial",
    status: "ACTIVE",
    activatedAt,
    ...(trialEndsAt ? { trialEndsAt } : {}),
    features: {
      ssoEnabled: plan === "enterprise",
      advancedAnalytics: plan === "pro" || plan === "enterprise",
      prioritySupport: plan === "enterprise"
    }
  };
};
