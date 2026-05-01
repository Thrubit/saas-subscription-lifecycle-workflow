exports.handler = async (event) => {
  const sub = event.subscription || event;

  console.log("Validating subscription request:", sub);

  const missingFields = [];
  if (!sub.subscriptionId) missingFields.push("subscriptionId");
  if (!sub.tenantId) missingFields.push("tenantId");
  if (!sub.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sub.email)) missingFields.push("email");
  if (!sub.plan) missingFields.push("plan");

  const validPlans = ["starter", "pro", "enterprise", "trial"];
  const isPlanValid = validPlans.includes((sub.plan || "").toLowerCase());
  if (sub.plan && !isPlanValid) missingFields.push("plan (must be one of: " + validPlans.join(", ") + ")");

  const isValid = missingFields.length === 0;

  await new Promise((resolve) => setTimeout(resolve, 500));

  console.log(
    `Validation result for subscription ${sub.subscriptionId || "N/A"}: ${
      isValid ? "VALID" : "INVALID"
    }${!isValid ? `, issues: ${missingFields.join(", ")}` : ""}`
  );

  return {
    isValid,
    missingFields,
    message: isValid
      ? "Subscription request is valid"
      : `Validation failed: ${missingFields.join(", ")}`,
    subscriptionId: sub.subscriptionId,
    tenantId: sub.tenantId,
    plan: sub.plan
  };
};
