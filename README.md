<p align="center">
  <a href="https://thrubit.io"><img src="https://thrubit.io/wp-content/uploads/thrubit-logo-dark.svg" alt="Thrubit Logo" width="220" /></a>
</p>

<h1>SaaS Subscription Lifecycle Workflow</h1>

A complete example of a SaaS subscription management workflow built with AWS Step Functions, Lambda, and SQS, designed for local development and debugging with **Thrubit**.

## Project Overview
This project demonstrates how to orchestrate a multi-step SaaS subscription lifecycle including:
- Subscription validation
- Tenant account creation
- Billing setup
- Resource provisioning
- Activation
- SQS-based event notifications
- Cancellation with async billing confirmation
- Payment retry with dead-letter queuing

It provides everything needed to run the workflows locally (with mock SQS) or deploy to AWS via SAM.

## Included Components
- **Lambda Functions** — Node.js handlers for each workflow step  
- **Event Payloads** — JSON files for testing functions individually  
- **State Machine Definitions** — Four ASL models covering the full subscription lifecycle  
- **template.yaml** — SAM template defining all resources including SQS queues  
- **README.md** — Project outline and usage instructions  

## Directory Structure
```
statemachines/  # State Machines
lambdas/        # Lambda handlers
events/         # event.json files
template.yaml   # SAM deployment template
README.md       # This outline
```

## State Machines

### `SubscriptionOnboarding`
Full tenant onboarding flow:
1. **ValidateSubscription** — validates required fields and plan type
2. **CreateTenantAccount** — provisions a tenant account record
3. **SetupBilling** — configures billing plan and pricing
4. **ProvisionResources** — allocates cloud resources (DB, storage, CDN)
5. **ActivateSubscription** — marks the subscription as ACTIVE
6. **SendWelcomeNotification** — sends `SUBSCRIPTION_ACTIVATED` event to SQS

### `SubscriptionCancellation`
Cancellation flow with SQS-based event queuing:
1. **ValidateCancellation** — checks eligibility and sets effective date
2. **QueueCancellationEvent** — sends `SUBSCRIPTION_CANCELLATION_REQUESTED` to SQS
3. **QueueBillingStop** — sends `STOP_BILLING` command to billing queue using `sqs:sendMessage.waitForTaskToken`
4. **ProcessFinalBilling** — runs a final billing Lambda

### `ExpressTrialActivation`
Low-latency EXPRESS workflow for trial sign-ups:
1. **ValidateTrialEligibility** — validates the trial request
2. **ActivateTrial** — activates a 14-day trial subscription
3. **SendTrialWelcome** — sends `TRIAL_ACTIVATED` event to SQS

### `PaymentRetryWorkflow`
Payment processing with SQS dead-letter queuing:
1. **ProcessPayment** — attempts payment via Lambda
2. **QueuePaymentConfirmation** — sends `PAYMENT_SUCCEEDED` event to SQS on success
3. **QueuePaymentRetry** — sends `PAYMENT_FAILED` event to retry DLQ on decline
4. Retry count tracking with `MaxRetriesExceeded` terminal state

## SQS Integration Patterns

This project demonstrates three SQS integration patterns:

| Pattern | Resource ARN | Use Case |
|--------|-------------|----------|
| **Sync send** | `arn:aws:states:::sqs:sendMessage` | Fire-and-forget event notifications |
| **Async with task token** | `arn:aws:states:::sqs:sendMessage.waitForTaskToken` | Wait for external billing system confirmation |
| **Delayed send** | `sqs:sendMessage` with `DelaySeconds` | Deferred payment retry scheduling |

### Example SQS State (sync)
```json
"SendWelcomeNotification": {
  "Type": "Task",
  "Resource": "arn:aws:states:::sqs:sendMessage",
  "Parameters": {
    "QueueUrl": "https://sqs.us-east-1.amazonaws.com/123456789012/subscription-events",
    "MessageBody": {
      "event": "SUBSCRIPTION_ACTIVATED",
      "subscriptionId.$": "$.subscriptionId"
    }
  },
  "ResultPath": "$.notification",
  "Next": "SubscriptionActivated"
}
```

### Example SQS State (waitForTaskToken)
```json
"QueueBillingStop": {
  "Type": "Task",
  "Resource": "arn:aws:states:::sqs:sendMessage.waitForTaskToken",
  "Parameters": {
    "QueueUrl": "https://sqs.us-east-1.amazonaws.com/123456789012/billing-commands",
    "MessageBody": {
      "command": "STOP_BILLING",
      "taskToken.$": "$$.Task.Token"
    }
  }
}
```

## Local Testing with Mock SQS

Thrubit supports mock SQS mode for local development — no real AWS queues needed.

1. Open Thrubit  
2. Go to **Settings → AWS**  
3. Toggle **Mock SQS** to **Mock**  
4. Import `template.yaml`  
5. Load any event from `/events`  
6. Execute the workflow locally

In mock mode, all `sqs:sendMessage` states return a simulated `MessageId` without making real AWS calls. The `waitForTaskToken` variant completes immediately rather than waiting for a callback.

## Local Testing with Real SQS

To run against real AWS SQS queues:
1. Deploy the queues: `sam deploy --guided`  
2. Update the `QueueUrl` values in the ASL files with your account's queue URLs  
3. Set **Mock SQS** to **Real AWS** in Thrubit Settings  
4. Ensure your configured AWS profile has `sqs:SendMessage` permission

## Deploying with SAM

```bash
sam build
sam deploy --guided
```

The SAM template provisions all SQS queues and Step Functions state machines with the required IAM policies.

---

<a href="https://thrubit.io"><img src="https://img.shields.io/badge/Built%20for-Thrubit-35c2f8?style=for-the-badge"></a>
<img src="https://img.shields.io/badge/AWS-Lambda-F38B00?style=for-the-badge">
<img src="https://img.shields.io/badge/AWS-Step%20Functions-DD3446?style=for-the-badge">
<img src="https://img.shields.io/badge/AWS-SQS-FF4F8B?style=for-the-badge">
