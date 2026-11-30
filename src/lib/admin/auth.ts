import { AdminUser } from "./types";

const ADMIN_EMAIL = process.env.ADMIN_DEV_EMAIL || "admin@aastharealatorshomes.com";
const ADMIN_PASSWORD = process.env.ADMIN_DEV_PASSWORD || "Admin@Aastha2026!";
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || "aastha_admin_secret_key_2026_ncr_realators";
export const ADMIN_COOKIE_NAME = "aastha_admin_token";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: "super_admin" | "admin";
  exp: number;
}

/**
 * Validates admin credentials
 */
export function validateAdminCredentials(email: string, pass: string): AdminUser | null {
  if (email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() && pass === ADMIN_PASSWORD) {
    return {
      id: "admin_master_1",
      email: ADMIN_EMAIL,
      name: "Aastha Admin Desk",
      role: "super_admin",
    };
  }
  return null;
}

/**
 * Returns development login credentials (only for dev button)
 */
export function getDevCredentials() {
  return {
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  };
}

/**
 * Simple Base64URL encoding
 */
function base64UrlEncode(str: string): string {
  return Buffer.from(str)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4) {
    base64 += "=";
  }
  return Buffer.from(base64, "base64").toString("utf8");
}

/**
 * Signs a payload with HMAC SHA-256
 */
async function signHmac(data: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return Buffer.from(signature)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

/**
 * Generates signed session token valid for 7 days
 */
export async function createAdminToken(user: AdminUser): Promise<string> {
  const payload: SessionPayload = {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  };

  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64UrlEncode(JSON.stringify(payload));
  const data = `${header}.${body}`;
  const signature = await signHmac(data, SESSION_SECRET);

  return `${data}.${signature}`;
}

/**
 * Verifies session token
 */
export async function verifyAdminToken(token?: string | null): Promise<SessionPayload | null> {
  if (!token || typeof token !== "string") return null;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [header, body, signature] = parts;
    const data = `${header}.${body}`;
    const expectedSignature = await signHmac(data, SESSION_SECRET);

    if (signature !== expectedSignature) {
      return null;
    }

    const payload: SessionPayload = JSON.parse(base64UrlDecode(body));
    if (Date.now() > payload.exp) {
      return null; // Expired
    }

    return payload;
  } catch {
    return null;
  }
}
