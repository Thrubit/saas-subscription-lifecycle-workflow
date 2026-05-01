exports.handler = async (event) => {
  const { subscriptionId, tenantId, cancellationReason } = event;

  console.log(`Processing cancellation for subscriptionId: ${subscriptionId}, tenant: ${tenantId}`);

  await new Promise((resolve) => setTimeout(resolve, 500));

  // Subscriptions with an active dispute or within 24 hours of provisioning are not eligible
  const inDisputeWindow = false; // In real implementation: check billing records
  const eligible = !inDisputeWindow;

  const effectiveDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  console.log(`Cancellation eligibility for ${subscriptionId}: ${eligible ? "ELIGIBLE" : "INELIGIBLE"}`);

  return {
    subscriptionId,
    tenantId,
    eligible,
    cancellationReason: cancellationReason || "Customer requested",
    effectiveDate,
    gracePeriodDays: 0,
    dataRetentionDays: 30,
    status: eligible ? "CANCELLATION_SCHEDULED" : "CANCELLATION_BLOCKED"
  };
};
