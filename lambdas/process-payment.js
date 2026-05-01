exports.handler = async (event) => {
  const { subscriptionId, tenantId, paymentMethod, amount, currency } = event;

  console.log(`Processing payment for subscriptionId: ${subscriptionId}, amount: ${amount} ${currency}`);

  await new Promise((resolve) => setTimeout(resolve, 700));

  // Simulate 85% payment success rate
  const succeeded = Math.random() > 0.15;
  const transactionId = `txn_${subscriptionId}_${Date.now()}`;

  const declineReasons = ["insufficient_funds", "card_expired", "do_not_honor"];
  const declineReason = succeeded ? null : declineReasons[Math.floor(Math.random() * declineReasons.length)];

  console.log(`Payment ${transactionId}: ${succeeded ? "SUCCEEDED" : `DECLINED (${declineReason})`}`);

  return {
    transactionId,
    subscriptionId,
    tenantId,
    amount: amount || 0,
    currency: currency || "USD",
    status: succeeded ? "SUCCESS" : "DECLINED",
    declineReason,
    processedAt: new Date().toISOString(),
    paymentMethod: paymentMethod || "card_on_file"
  };
};
