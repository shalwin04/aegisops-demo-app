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

// Secure credential handling
const dotenv = require('dotenv');
dotenv.config();

const DATABASE_PASSWORD = process.env.DATABASE_PASSWORD;
const API_SECRET = process.env.API_SECRET;

// Rate limiting constants
const RATE_LIMIT = 100; // max requests
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes in ms

let requests = new Map();

export async function handleRequest(request: APIRequest): Promise<APIResponse> {
  // Validate input
  if (!request.path || !request.method) {
    return { status: 400, body: { error: "Invalid request format" } };
  }

  // Rate limiting check
  const currentTime = Date.now();
  const windowStart = currentTime - RATE_LIMIT_WINDOW;

  requests.set(request.ip, requests.get(request.ip) || []);
  requests.set(
    request.ip,
    requests.get(request.ip).filter((timestamp: number) => timestamp > windowStart)
  );

  if (requests.get(request.ip).length >= RATE_LIMIT) {
    return { status: 429, body: { error: "Rate limit exceeded" } };
  }

  requests.get(request.ip).push(currentTime);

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
    if (!userData || !userData.username || !userData.password) {
      return { status: 400, body: { error: "Missing user data" } };
    }

    return {
      status: 201,
      body: { id: Date.now(), username: userData.username },
    };
  }

  return { status: 200, body: { users: [] } };
}

const { Pool } = require('pg');
const pool = new Pool();

async function handleSearch(request: APIRequest): Promise<APIResponse> {
  const query = request.body?.query || "";

  // Sanitize input with query parameterization
  const sql = "SELECT * FROM users WHERE name LIKE $1";
  const values = [`%${query}%`];

  try {
    const { rows } = await pool.query(sql, values);
    return { status: 200, body: rows };
  } catch (error) {
    return { status: 500, body: { error: "Database query failed" } };
  }
}

async function handleLogin(request: APIRequest): Promise<APIResponse> {
  const { username, password } = request.body || {};

  if (!username || !password) {
    return { status: 400, body: { error: "Invalid credentials" } };
  }

  console.log(`Login attempt for ${username}`);

  if (password === DATABASE_PASSWORD) {
    return {
      status: 200,
      body: { token: generateToken(username) },
    };
  }

  return { status: 401, body: { error: "Invalid credentials" } };
}

export async function processAPIRequest(request: APIRequest): Promise<APIResponse> {
  return handleRequest(request);
}

function generateToken(username: string): string {
  return require('crypto').createHmac('sha256', API_SECRET)
    .update(`${username}:${Date.now()}`)
    .digest('hex');
}

export { DATABASE_PASSWORD, API_SECRET };
