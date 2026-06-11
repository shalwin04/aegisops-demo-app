# AegisOps Demo Application

This is a demonstration application with **intentional bugs** for testing the AegisOps GitHub integration and AI-powered code fix capabilities.

## Intentional Bugs

### payment-service.ts

| Bug | Description | Incident Example |
|-----|-------------|------------------|
| NullPointerException | `processPayment` doesn't check if user exists | "NullPointerException in payment-service when user is null" |
| Division by Zero | `calculateFee` divides by amount without checking for zero | "Division by zero error in payment fee calculation" |
| Missing Error Handling | Database operations have no try-catch | "Unhandled database exception in payment processing" |
| Connection Pool Exhaustion | Creates new connections without limits | "Connection pool exhausted, all database connections in use" |
| Missing Timeout | External API calls have no timeout | "Gateway timeout when processing payments" |

### api-service.ts

| Bug | Description | Incident Example |
|-----|-------------|------------------|
| SQL Injection | Uses string concatenation for queries | "SQL injection vulnerability detected in search endpoint" |
| Missing Validation | Accepts any data without validation | "Invalid data accepted in user creation" |
| No Rate Limiting | Vulnerable to DDoS attacks | "API service overwhelmed by excessive requests" |
| Sensitive Data Logging | Logs passwords to console | "Security audit: sensitive data found in logs" |
| Hardcoded Credentials | Database password in source code | "Security scan detected hardcoded credentials" |

## Testing with AegisOps

### Setup

1. **Push to GitHub**
   ```bash
   cd demo-app
   git init
   git add .
   git commit -m "Initial demo app with bugs"
   git remote add origin https://github.com/YOUR_USERNAME/aegis-demo-app.git
   git push -u origin main
   ```

2. **Connect GitHub in AegisOps**
   - Go to Settings → GitHub
   - Enter your Personal Access Token (PAT)
   - Click "Connect"

3. **Create Service Mapping**
   - Map `payment` service to `YOUR_USERNAME/aegis-demo-app`
   - Map `api` service to `YOUR_USERNAME/aegis-demo-app`

### Test Scenarios

1. **NullPointerException Fix**
   ```
   Incident: "NullPointerException in payment-service.ts when processing payments for non-existent users"
   Affected Services: payment
   ```
   Expected: AegisOps detects missing null check and proposes fix

2. **SQL Injection Fix**
   ```
   Incident: "SQL injection vulnerability detected in api-service search endpoint"
   Affected Services: api
   ```
   Expected: AegisOps detects string concatenation and proposes parameterized queries

3. **Security Issue Fix**
   ```
   Incident: "Security audit found hardcoded credentials in api-service"
   Affected Services: api
   ```
   Expected: AegisOps proposes environment variable usage

## Expected PR Results

When AegisOps analyzes these bugs, it will:
1. Fetch the relevant file from GitHub
2. Use Claude to analyze and generate a fix
3. Show a diff preview for human approval
4. Create a Pull Request with the fix on approval

Example fix for NullPointerException:
```diff
- console.log(`Processing payment for ${user.name}`);
+ if (!user) {
+   return { success: false, error: "User not found" };
+ }
+ console.log(`Processing payment for ${user.name}`);
```

## License

MIT - This is a demo application for testing purposes only.
