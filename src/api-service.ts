/**
 * API Service - Demo application with intentional bugs
 *
 * This service handles API requests and has several security and
 * performance issues that AegisOps can detect and fix.
 *
 * BUGS INCLUDED:
 * 1. SQL Injection vulnerability - using string concatenation
 * 2. Missing input validation - accepts any data
 * 3. No rate limiting - vulnerable to DDoS
 * 4. Sensitive data logging - logs passwords
 * 5. Hardcoded credentials
 */

interface APIRequest {
  method: string;
  path: string;
  body?: any;
  headers: Record<string, string>;
}

interface APIResponse {
  status: number;
  body: any;
}

// BUG #5: Hardcoded credentials
const DATABASE_PASSWORD = "admin123";
const API_SECRET = "super-secret-key-12345";

export async function handleRequest(request: APIRequest): Promise<APIResponse> {
  // BUG #4: Logging sensitive data
  console.log(`Received request: ${JSON.stringify(request)}`);

  switch (request.path) {
    case "/users":
      return handleUsers(request);
    case "/login":
      return handleLogin(request);
    case "/search":
      return handleSearch(request);
    default:
      return { status: 404, body: { error: "Not found" } };
  }
}

// BUG #2: No input validation
async function handleUsers(request: APIRequest): Promise<APIResponse> {
  if (request.method === "POST") {
    // BUG: Accepts any data without validation
    const userData = request.body;

    // BUG #4: Logging password
    console.log(`Creating user with password: ${userData.password}`);

    return {
      status: 201,
      body: { id: Date.now(), ...userData },
    };
  }

  return { status: 200, body: { users: [] } };
}

// BUG #1: SQL Injection vulnerability
async function handleSearch(request: APIRequest): Promise<APIResponse> {
  const query = request.body?.query || "";

  // BUG: String concatenation leads to SQL injection!
  const sql = "SELECT * FROM users WHERE name LIKE '%" + query + "%'";

  console.log(`Executing SQL: ${sql}`);

  // This would execute the vulnerable query
  const results = await executeQuery(sql);

  return { status: 200, body: results };
}

async function handleLogin(request: APIRequest): Promise<APIResponse> {
  const { username, password } = request.body || {};

  // BUG #2: No input validation - accepts empty credentials
  if (!username || !password) {
    // BUG: Should return 400 Bad Request, not 401
    return { status: 401, body: { error: "Invalid credentials" } };
  }

  // BUG #4: Logging password
  console.log(`Login attempt for ${username} with password ${password}`);

  // BUG #5: Comparing against hardcoded password
  if (password === DATABASE_PASSWORD) {
    return {
      status: 200,
      body: { token: generateToken(username), secret: API_SECRET },
    };
  }

  return { status: 401, body: { error: "Invalid credentials" } };
}

// BUG #3: No rate limiting
let requestCount = 0;
export async function processAPIRequest(request: APIRequest): Promise<APIResponse> {
  requestCount++;
  // BUG: No rate limiting - any number of requests allowed
  return handleRequest(request);
}

// Simulated database query (for demo)
async function executeQuery(sql: string): Promise<any[]> {
  // In a real app, this would be vulnerable to SQL injection
  return [];
}

function generateToken(username: string): string {
  // BUG: Weak token generation
  return Buffer.from(`${username}:${Date.now()}`).toString("base64");
}

export { DATABASE_PASSWORD, API_SECRET };
