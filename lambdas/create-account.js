exports.handler = async (event) => {
  const { subscriptionId, tenantId, email, plan, companyName } = event;

  console.log(`Creating tenant account for tenantId: ${tenantId}, subscriptionId: ${subscriptionId}`);

  await new Promise((resolve) => setTimeout(resolve, 800));

  const accountId = `acct_${tenantId}_${Date.now()}`;

  console.log(`Tenant account created: ${accountId}`);

  return {
    accountId,
    tenantId,
    subscriptionId,
    email,
    companyName: companyName || "Unknown",
    plan,
    createdAt: new Date().toISOString(),
    status: "CREATED",
    settings: {
      maxUsers: plan === "enterprise" ? 500 : plan === "pro" ? 50 : 5,
      storageGb: plan === "enterprise" ? 1000 : plan === "pro" ? 100 : 10,
      apiRateLimit: plan === "enterprise" ? 10000 : plan === "pro" ? 1000 : 100
    }
  };
};
