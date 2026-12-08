import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";

interface VercelRequest extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface TokenPayload {
  u: string;
  r: "admin";
  m: "password" | "google";
  exp: number;
}

interface StoredAdminCredential {
  username: string;
  salt: string;
  hash: string;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 10;

const failedLoginTracker = new Map<string, { count: number; resetAt: number }>();
let ephemeralAdmin: StoredAdminCredential | null = null;
let ephemeralGoogleOwner: string | null = null;
const ephemeralFallbackSecret = crypto.randomBytes(32).toString("hex");

function sendJson(res: ServerResponse, statusCode: number, data: unknown): void {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}

function loadFirebaseApiKey(): string | null {
  try {
    const candidates = [
      path.resolve(process.cwd(), "firebase-applet-config.json"),
      path.resolve(process.cwd(), "dist", "firebase-applet-config.json"),
    ];
    for (const configPath of candidates) {
      if (fs.existsSync(configPath)) {
        const parsed = JSON.parse(fs.readFileSync(configPath, "utf-8")) as { apiKey?: unknown };
        if (typeof parsed.apiKey === "string" && parsed.apiKey.trim().length > 0) {
          return parsed.apiKey.trim();
        }
      }
    }
    return null;
  } catch {
    return null;
  }
}

const FIREBASE_API_KEY = loadFirebaseApiKey();

function isPlaceholderValue(value: string | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^(MY_|YOUR_|PLACEHOLDER|CHANGEME|<.*>)/i.test(trimmed);
}

function isEnvPasswordConfigured(): boolean {
  return !isPlaceholderValue(process.env.P2K3_ADMIN_PASSWORD);
}

function hasCustomEnvUsername(): boolean {
  return !isPlaceholderValue(process.env.P2K3_ADMIN_USERNAME);
}

function getEnvAdminUsername(): string {
  if (hasCustomEnvUsername()) {
    return process.env.P2K3_ADMIN_USERNAME!.trim().toLowerCase();
  }
  return "admin.p2k3";
}

function getEnvAllowedGoogleEmails(): string[] {
  const raw = process.env.P2K3_ALLOWED_GOOGLE_EMAILS;
  if (!raw || isPlaceholderValue(raw)) return [];
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

function getSigningKey(): string {
  const explicit = process.env.SESSION_SECRET?.trim();
  if (explicit && explicit.length >= 16) return explicit;
  if (isEnvPasswordConfigured()) {
    return crypto
      .createHash("sha256")
      .update(`${process.env.P2K3_ADMIN_PASSWORD!.trim()}:${getEnvAdminUsername()}`)
      .digest("hex");
  }
  return ephemeralFallbackSecret;
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash("sha256").update(a).digest();
  const digestB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function hashPasswordScrypt(password: string, salt?: string): { salt: string; hash: string } {
  const usedSalt = salt ?? crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, usedSalt, 64).toString("hex");
  return { salt: usedSalt, hash: derived };
}

function verifyScryptPassword(password: string, salt: string, expectedHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function createSignedToken(username: string, authMethod: "password" | "google"): string {
  const payload: TokenPayload = {
    u: username,
    r: "admin",
    m: authMethod,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSigningKey()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyBearerToken(req: VercelRequest): TokenPayload | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const raw = authHeader.slice(7).trim();
  const parts = raw.split(".");
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSigningKey())
    .update(encoded)
    .digest("base64url");

  if (!timingSafeTextEqual(providedSig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf-8")) as TokenPayload;
    if (
      typeof parsed.u !== "string" ||
      parsed.r !== "admin" ||
      (parsed.m !== "password" && parsed.m !== "google") ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function buildUserPayload(payload: TokenPayload) {
  return {
    username: payload.u,
    role: payload.r,
    authMethod: payload.m,
    envManaged: isEnvPasswordConfigured() && ephemeralAdmin === null,
    hasPasswordAccount: Boolean(ephemeralAdmin),
    storedUsername: ephemeralAdmin?.username ?? null,
  };
}

function isValidUsername(username: string): boolean {
  return /^[a-zA-Z0-9._@-]{3,60}$/.test(username);
}

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim().length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

function checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = failedLoginTracker.get(clientKey);
  if (!entry || now > entry.resetAt) return { allowed: true, retryAfterSec: 0 };
  if (entry.count >= RATE_LIMIT_MAX_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordFailedLogin(clientKey: string): void {
  const now = Date.now();
  const entry = failedLoginTracker.get(clientKey);
  if (!entry || now > entry.resetAt) {
    failedLoginTracker.set(clientKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return;
  }
  entry.count += 1;
}

async function readBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body !== undefined) {
    if (typeof req.body === "string") {
      try {
        const parsed = JSON.parse(req.body);
        return typeof parsed === "object" && parsed !== null
          ? (parsed as Record<string, unknown>)
          : {};
      } catch {
        return {};
      }
    }
    if (typeof req.body === "object" && req.body !== null) {
      return req.body as Record<string, unknown>;
    }
    return {};
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    req.on("data", (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes <= 1024 * 1024) {
        chunks.push(chunk);
      }
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf-8").trim();
        if (!raw) {
          resolve({});
          return;
        }
        const parsed = JSON.parse(raw);
        resolve(
          typeof parsed === "object" && parsed !== null ? (parsed as Record<string, unknown>) : {}
        );
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

function getAction(req: VercelRequest): string {
  const queryAction = req.query?.action;
  if (typeof queryAction === "string") return queryAction;
  if (Array.isArray(queryAction) && queryAction.length > 0) return queryAction[0];
  const urlPath = (req.url || "").split("?")[0];
  const segments = urlPath.split("/").filter(Boolean);
  return segments[segments.length - 1] || "";
}

async function verifyFirebaseIdToken(idToken: string): Promise<{ email: string } | null> {
  if (!FIREBASE_API_KEY || !idToken || idToken.length > 8192) return null;
  const endpoint = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(
    FIREBASE_API_KEY
  )}`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  if (!response.ok) return null;
  const data = (await response.json()) as {
    users?: Array<{ email?: string; emailVerified?: boolean; disabled?: boolean }>;
  };
  const user = data.users?.[0];
  if (!user || user.disabled || !user.email || !user.emailVerified) return null;
  return { email: user.email.trim().toLowerCase() };
}

export default async function handler(req: VercelRequest, res: ServerResponse): Promise<void> {
  const action = getAction(req);

  if (action === "status" && req.method === "GET") {
    const envConfigured = isEnvPasswordConfigured();
    const initialized = envConfigured || ephemeralAdmin !== null;
    const verified = verifyBearerToken(req);

    sendJson(res, 200, {
      initialized,
      envConfigured,
      envUsesDefaultUsername: envConfigured && !hasCustomEnvUsername(),
      googleAuthAvailable: Boolean(FIREBASE_API_KEY),
      authenticated: Boolean(verified),
      user: verified ? buildUserPayload(verified) : null,
    });
    return;
  }

  if (action === "setup" && req.method === "POST") {
    if (isEnvPasswordConfigured() || ephemeralAdmin !== null) {
      sendJson(res, 409, {
        error: "Akun admin sudah aktif. Silakan masuk menggunakan username dan password.",
      });
      return;
    }

    const body = await readBody(req);
    const rawUsername = typeof body.username === "string" ? body.username.trim() : "";
    const rawPassword = typeof body.password === "string" ? body.password : "";

    if (!isValidUsername(rawUsername)) {
      sendJson(res, 400, {
        error: "Username harus 3–60 karakter (huruf, angka, titik, @, garis bawah, atau tanda hubung).",
      });
      return;
    }

    if (rawPassword.length < 8 || rawPassword.length > 128) {
      sendJson(res, 400, { error: "Password minimal 8 karakter dan maksimal 128 karakter." });
      return;
    }

    const normalizedUsername = rawUsername.toLowerCase();
    const { salt, hash } = hashPasswordScrypt(rawPassword);
    ephemeralAdmin = { username: normalizedUsername, salt, hash };

    const token = createSignedToken(normalizedUsername, "password");
    sendJson(res, 201, {
      token,
      user: buildUserPayload({
        u: normalizedUsername,
        r: "admin",
        m: "password",
        exp: Date.now() + SESSION_TTL_MS,
      }),
    });
    return;
  }

  if (action === "login" && req.method === "POST") {
    const clientKey = getClientIp(req);
    const rateCheck = checkRateLimit(clientKey);
    if (!rateCheck.allowed) {
      sendJson(res, 429, {
        error: `Terlalu banyak percobaan gagal. Coba lagi dalam ${Math.ceil(rateCheck.retryAfterSec / 60)} menit.`,
      });
      return;
    }

    const envConfigured = isEnvPasswordConfigured();
    if (!envConfigured && !ephemeralAdmin) {
      sendJson(res, 400, {
        error: "Akun admin belum diatur. Tambahkan P2K3_ADMIN_USERNAME dan P2K3_ADMIN_PASSWORD di Environment Variables.",
      });
      return;
    }

    const body = await readBody(req);
    const rawUsername = typeof body.username === "string" ? body.username.trim() : "";
    const rawPassword = typeof body.password === "string" ? body.password : "";

    if (!rawUsername || !rawPassword || rawUsername.length > 80 || rawPassword.length > 128) {
      sendJson(res, 400, { error: "Username dan password wajib diisi." });
      return;
    }

    const normalizedUsername = rawUsername.toLowerCase();
    let authenticated = false;

    if (ephemeralAdmin) {
      const userMatches = timingSafeTextEqual(normalizedUsername, ephemeralAdmin.username);
      const passMatches = verifyScryptPassword(rawPassword, ephemeralAdmin.salt, ephemeralAdmin.hash);
      if (userMatches && passMatches) authenticated = true;
    }

    if (!authenticated && envConfigured) {
      const userMatches = timingSafeTextEqual(normalizedUsername, getEnvAdminUsername());
      const passMatches = timingSafeTextEqual(rawPassword, process.env.P2K3_ADMIN_PASSWORD!.trim());
      if (userMatches && passMatches) authenticated = true;
    }

    if (!authenticated) {
      recordFailedLogin(clientKey);
      sendJson(res, 401, { error: "Username atau password salah." });
      return;
    }

    failedLoginTracker.delete(clientKey);
    const token = createSignedToken(normalizedUsername, "password");
    sendJson(res, 200, {
      token,
      user: buildUserPayload({
        u: normalizedUsername,
        r: "admin",
        m: "password",
        exp: Date.now() + SESSION_TTL_MS,
      }),
    });
    return;
  }

  if (action === "google" && req.method === "POST") {
    const clientKey = getClientIp(req);
    const rateCheck = checkRateLimit(clientKey);
    if (!rateCheck.allowed) {
      sendJson(res, 429, {
        error: `Terlalu banyak percobaan gagal. Coba lagi dalam ${Math.ceil(rateCheck.retryAfterSec / 60)} menit.`,
      });
      return;
    }

    if (!FIREBASE_API_KEY) {
      sendJson(res, 503, { error: "Autentikasi Google belum tersedia di server." });
      return;
    }

    const body = await readBody(req);
    const idToken = typeof body.idToken === "string" ? body.idToken.trim() : "";
    if (!idToken) {
      sendJson(res, 400, { error: "Token verifikasi Google tidak ditemukan." });
      return;
    }

    try {
      const verifiedGoogle = await verifyFirebaseIdToken(idToken);
      if (!verifiedGoogle) {
        recordFailedLogin(clientKey);
        sendJson(res, 401, { error: "Verifikasi akun Google gagal. Silakan coba lagi." });
        return;
      }

      const envAllowlist = getEnvAllowedGoogleEmails();
      if (envAllowlist.length > 0) {
        if (!envAllowlist.includes(verifiedGoogle.email)) {
          sendJson(res, 403, {
            error: "Akun Google ini tidak terdaftar dalam daftar akses Rapat Komite K3.",
          });
          return;
        }
      } else if (!ephemeralGoogleOwner) {
        ephemeralGoogleOwner = verifiedGoogle.email;
      } else if (ephemeralGoogleOwner !== verifiedGoogle.email) {
        sendJson(res, 403, {
          error: "Akun Google ini belum diberi izin akses. Tambahkan email di P2K3_ALLOWED_GOOGLE_EMAILS.",
        });
        return;
      }

      failedLoginTracker.delete(clientKey);
      const token = createSignedToken(verifiedGoogle.email, "google");
      sendJson(res, 200, {
        token,
        user: buildUserPayload({
          u: verifiedGoogle.email,
          r: "admin",
          m: "google",
          exp: Date.now() + SESSION_TTL_MS,
        }),
      });
      return;
    } catch {
      sendJson(res, 502, { error: "Gagal memverifikasi sesi Google ke server autentikasi." });
      return;
    }
  }

  if (action === "credentials" && req.method === "POST") {
    const verified = verifyBearerToken(req);
    if (!verified) {
      sendJson(res, 401, { error: "Sesi tidak valid atau telah berakhir. Silakan login kembali." });
      return;
    }

    if (isEnvPasswordConfigured()) {
      sendJson(res, 403, {
        error:
          "Password permanen dikelola di Environment Variables Vercel (P2K3_ADMIN_USERNAME & P2K3_ADMIN_PASSWORD). Ubah langsung di menu Settings → Environment Variables Vercel lalu Redeploy.",
      });
      return;
    }

    const body = await readBody(req);
    const rawUsername = typeof body.username === "string" ? body.username.trim() : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";

    if (!isValidUsername(rawUsername)) {
      sendJson(res, 400, { error: "Username minimal 3 karakter." });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      sendJson(res, 400, { error: "Password baru minimal 8 karakter." });
      return;
    }

    if (verified.m === "password" && ephemeralAdmin) {
      if (!currentPassword || !verifyScryptPassword(currentPassword, ephemeralAdmin.salt, ephemeralAdmin.hash)) {
        sendJson(res, 401, { error: "Password saat ini tidak sesuai." });
        return;
      }
    }

    const normalizedUsername = rawUsername.toLowerCase();
    const { salt, hash } = hashPasswordScrypt(newPassword);
    ephemeralAdmin = { username: normalizedUsername, salt, hash };

    const nextUsername = verified.m === "google" ? verified.u : normalizedUsername;
    const token = createSignedToken(nextUsername, verified.m);
    sendJson(res, 200, {
      token,
      user: buildUserPayload({
        u: nextUsername,
        r: "admin",
        m: verified.m,
        exp: Date.now() + SESSION_TTL_MS,
      }),
      message: `Username "${normalizedUsername}" dan password berhasil diperbarui.`,
    });
    return;
  }

  if (action === "logout" && req.method === "POST") {
    sendJson(res, 200, { ok: true });
    return;
  }

  sendJson(res, 404, { error: "Endpoint autentikasi tidak ditemukan." });
}
