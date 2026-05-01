exports.handler = async (event) => {
  const { subscriptionId, tenantId, plan, account } = event;
  const accountPayload = account?.Payload || {};

  console.log(`Provisioning cloud resources for tenantId: ${tenantId}, plan: ${plan}`);

  await new Promise((resolve) => setTimeout(resolve, 1200));

  const maxUsers = accountPayload.settings?.maxUsers || 5;
  const storageGb = accountPayload.settings?.storageGb || 10;

  const resources = {
    namespace: `tenant-${tenantId}`,
    databaseCluster: `db-${tenantId}`,
    storageBucket: `storage-${tenantId}-${subscriptionId}`,
    cdnDistribution: `cdn-${tenantId}`,
    apiGatewayKey: `key_${Date.now()}`,
    allocatedStorage: storageGb,
    maxSeats: maxUsers
  };

  console.log(`Resources provisioned for ${tenantId}:`, JSON.stringify(resources, null, 2));

  return {
    subscriptionId,
    tenantId,
    resources,
    provisionedAt: new Date().toISOString(),
    status: "PROVISIONED"
  };
};
