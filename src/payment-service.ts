/**
 * Payment Service - Demo application with intentional bugs
 *
 * This service processes payments and has several bugs that AegisOps
 * can detect and fix when incidents are reported.
 *
 * BUGS INCLUDED:
 * 1. NullPointerException - processPayment doesn't check for null user
 * 2. Division by zero - calculateFee doesn't handle zero amount
 * 3. Missing error handling - database operations have no try-catch
 * 4. Connection pool exhaustion - no connection limits
 * 5. Timeout issues - no timeout on external API calls
 */

interface User {
  id: string;
  name: string;
  email: string;
  balance: number;
}

interface Payment {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  status: "pending" | "completed" | "failed";
  createdAt: Date;
}

interface PaymentResult {
  success: boolean;
  transactionId?: string;
  error?: string;
}

// Simulated database
const users = new Map<string, User>();
const payments = new Map<string, Payment>();

// BUG #1: No null check on user - will throw NullPointerException
export async function processPayment(
  userId: string,
  amount: number,
  currency: string
): Promise<PaymentResult> {
  const user = users.get(userId);

  // BUG: No null check! This will crash if user doesn't exist
  console.log(`Processing payment for ${user.name}`);

  // BUG: No balance validation
  if (user.balance < amount) {
    return { success: false, error: "Insufficient balance" };
  }

  const paymentId = `PAY-${Date.now()}`;

  // BUG #3: No try-catch around database operation
  await savePaymentToDatabase({
    id: paymentId,
    userId,
    amount,
    currency,
    status: "pending",
    createdAt: new Date(),
  });

  // BUG #5: No timeout on external API call
  const externalResult = await callExternalPaymentGateway(amount, currency);

  if (externalResult.success) {
    user.balance -= amount;
    return { success: true, transactionId: paymentId };
  }

  return { success: false, error: externalResult.error };
}

// BUG #2: Division by zero when amount is 0
export function calculateFee(amount: number, feePercentage: number): number {
  // BUG: No check for zero amount - will cause issues in downstream calculations
  const fee = (amount * feePercentage) / 100;
  const feePerUnit = fee / amount; // Division by zero if amount is 0!

  return Math.round(fee * 100) / 100;
}

// BUG #4: No connection pooling or limits
const connections: any[] = [];

export async function getConnection(): Promise<any> {
  // BUG: Creates new connection every time, never closes them
  const connection = await createNewConnection();
  connections.push(connection);
  return connection;
}

// BUG: This function lacks retry logic for transient failures
async function callExternalPaymentGateway(
  amount: number,
  currency: string
): Promise<{ success: boolean; error?: string }> {
  // Simulate external API call with no timeout
  return new Promise((resolve) => {
    setTimeout(() => {
      if (Math.random() > 0.1) {
        resolve({ success: true });
      } else {
        resolve({ success: false, error: "Gateway timeout" });
      }
    }, 1000);
  });
}

async function savePaymentToDatabase(payment: Payment): Promise<void> {
  // Simulate database save
  payments.set(payment.id, payment);
}

async function createNewConnection(): Promise<any> {
  // Simulate connection creation
  return { id: Date.now(), active: true };
}

// Export for testing
export { users, payments };
