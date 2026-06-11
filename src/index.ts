/**
 * Demo Application Entry Point
 *
 * This is a demonstration application with intentional bugs
 * for testing AegisOps incident detection and code fix capabilities.
 */

import { processPayment, calculateFee } from "./payment-service";
import { handleRequest, processAPIRequest } from "./api-service";

console.log("Demo Application Starting...");
console.log("");
console.log("This application has intentional bugs for AegisOps testing:");
console.log("");
console.log("payment-service.ts:");
console.log("  - NullPointerException on missing user");
console.log("  - Division by zero in calculateFee");
console.log("  - No error handling on database operations");
console.log("  - Connection pool exhaustion");
console.log("  - No timeout on external API calls");
console.log("");
console.log("api-service.ts:");
console.log("  - SQL Injection vulnerability");
console.log("  - Missing input validation");
console.log("  - No rate limiting");
console.log("  - Sensitive data logging (passwords)");
console.log("  - Hardcoded credentials");
console.log("");
console.log("To test with AegisOps:");
console.log("1. Push this repo to GitHub");
console.log("2. Connect your GitHub account in AegisOps");
console.log("3. Map 'payment' service to this repository");
console.log("4. Submit an incident like:");
console.log('   "NullPointerException in payment-service when processing payments"');
console.log("5. AegisOps will detect the bug and propose a fix!");
console.log("");

// Export for potential testing
export { processPayment, calculateFee, handleRequest, processAPIRequest };
