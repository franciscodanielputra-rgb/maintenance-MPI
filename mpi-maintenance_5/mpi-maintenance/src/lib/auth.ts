import { cookies } from "next/headers";

export const SESSION_COOKIE = "mpi_session";
const MAX_AGE_SECONDS = 60 * 60 * 12; // 12 jam

export type UserRole = "maintenance" | "manager";

export interface AppUser {
  username: string;
  password: string;
  role: UserRole;
  displayName: string;
}

/**
 * Daftar akun internal (statis, tanpa tabel user terpisah — cukup untuk
 * pemakaian 1 divisi). Bisa dioverride lewat .env bila perlu ganti
 * username/password tanpa mengubah kode.
 */
export const USERS: AppUser[] = [
  {
    username: process.env.AUTH_USER1_USERNAME || "maintenance",
    password: process.env.AUTH_USER1_PASSWORD || "mtc123",
    role: "maintenance",
    displayName: "Tim Maintenance",
  },
  {
    username: process.env.AUTH_USER2_USERNAME || "manager",
    password: process.env.AUTH_USER2_PASSWORD || "manager123",
    role: "manager",
    displayName: "Manager",
  },
];

function getSecret() {
  return process.env.SESSION_SECRET || "dev-only-secret-change-me";
}

// Catatan: dipakai Web Crypto API (globalThis.crypto.subtle), bukan modul
// "crypto" bawaan Node.js, supaya fungsi ini bisa jalan baik di runtime
// Node.js (server biasa) MAUPUN di Edge Runtime (dipakai Next.js untuk
// middleware.ts) — modul "crypto" Node.js tidak tersedia di Edge Runtime.

async function getHmacKey() {
  const keyData = new TextEncoder().encode(getSecret());
  return crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

function bytesToHex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(hex: string) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substring(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

async function sign(value: string): Promise<string> {
  const key = await getHmacKey();
  const signatureBuffer = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return bytesToHex(signatureBuffer);
}

async function verify(value: string, signatureHex: string): Promise<boolean> {
  try {
    const key = await getHmacKey();
    const signatureBytes = hexToBytes(signatureHex);
    return await crypto.subtle.verify("HMAC", key, signatureBytes, new TextEncoder().encode(value));
  } catch {
    return false;
  }
}

function base64UrlEncode(str: string) {
  const base64 = btoa(unescape(encodeURIComponent(str)));
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(str: string) {
  const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  return decodeURIComponent(escape(atob(padded)));
}

/** Membuat token sesi "payload.signature" untuk user yang berhasil login. */
export async function createSessionToken(user: AppUser): Promise<string> {
  const payload = JSON.stringify({
    u: user.username,
    r: user.role,
    n: user.displayName,
    t: Date.now(),
  });
  const encoded = base64UrlEncode(payload);
  const signature = await sign(encoded);
  return `${encoded}.${signature}`;
}

export interface SessionPayload {
  u: string;
  r: UserRole;
  n: string;
  t: number;
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  if (!token) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;

  const isValid = await verify(encoded, signature);
  if (!isValid) return null;

  try {
    const payload = JSON.parse(base64UrlDecode(encoded));
    const ageSeconds = (Date.now() - payload.t) / 1000;
    if (ageSeconds > MAX_AGE_SECONDS) return null;
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

/** Mencocokkan username/password terhadap daftar USERS. Mengembalikan data user jika cocok. */
export function checkCredentials(username: string, password: string): AppUser | null {
  const match = USERS.find((u) => u.username === username && u.password === password);
  return match ?? null;
}

export async function getSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export const SESSION_MAX_AGE = MAX_AGE_SECONDS;
