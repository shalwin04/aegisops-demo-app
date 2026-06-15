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

const DATABASE_PASSWORD = process.env.DATABASE_PASSWORD || "defaultpassword";
const API_SECRET = process.env.API_SECRET || "defaultsecretkey";

export async function handleRequest(request: APIRequest): Promise<APIResponse> {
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

async function handleUsers(request: APIRequest): Promise<APIResponse> {
  if (request.method === "POST") {
    const userData = request.body;
    
    if (!userData.username || !userData.password) {
      return { status: 400, body: { error: "Missing username or password" } };
    }

    return {
      status: 201,
      body: { id: Date.now(), ...userData },
    };
  }

  return { status: 200, body: { users: [] } };
}

async function handleSearch(request: APIRequest): Promise<APIResponse> {
  const query = request.body?.query || "";
  const escapedQuery = query.replace(/'/g, "''");
  const sql = `SELECT * FROM users WHERE name LIKE '%${escapedQuery}%'`;

  const results = await executeQuery(sql);

  return { status: 200, body: results };
}

async function handleLogin(request: APIRequest): Promise<APIResponse> {
  const { username, password } = request.body || {};

  if (!username || !password) {
    return { status: 400, body: { error: "Invalid credentials" } };
  }

  if (password === DATABASE_PASSWORD) {
    return {
      status: 200,
      body: { token: generateToken(username) },
    };
  }

  return { status: 401, body: { error: "Invalid credentials" } };
}

let requestCount = 0;
let lastRequestTime = 0;
const RATE_LIMIT_INTERVAL = 1000;
const MAX_REQUESTS_PER_INTERVAL = 10;

export async function processAPIRequest(request: APIRequest): Promise<APIResponse> {
  const currentTime = Date.now();
  if (currentTime - lastRequestTime > RATE_LIMIT_INTERVAL) {
    requestCount = 0;
    lastRequestTime = currentTime;
  }
  requestCount++;
  if (requestCount > MAX_REQUESTS_PER_INTERVAL) {
    return { status: 429, body: { error: "Too Many Requests" } };
  }
  return handleRequest(request);
}

async function executeQuery(sql: string): Promise<any[]> {
  return [];
}

function generateToken(username: string): string {
  return Buffer.from(`${username}:${Date.now()}`).toString("base64");
}

export { DATABASE_PASSWORD, API_SECRET };
