import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import express from "express";
import type { NextFunction, Request, Response } from "express";

interface StoredAdminCredential {
  username: string;
  salt: string;
  hash: string;
}

interface PersistedAuthStore {
  admin: StoredAdminCredential | null;
  allowedGoogleEmails: string[];
}

interface SessionRecord {
  username: string;
  role: "admin";
  authMethod: "password" | "google";
  expiresAt: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === "production";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_ATTEMPTS = 10;
const AUTH_STORE_PATH = path.resolve(process.cwd(), ".p2k3-auth.json");

// Session signing secret from env with ephemeral in-memory random fallback
const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString("hex");

function loadFirebaseApiKey(): string | null {
  try {
    const configPath = path.resolve(process.cwd(), "firebase-applet-config.json");
    if (!fs.existsSync(configPath)) return null;
    const parsed = JSON.parse(fs.readFileSync(configPath, "utf-8")) as { apiKey?: unknown };
    return typeof parsed.apiKey === "string" && parsed.apiKey.trim().length > 0
      ? parsed.apiKey.trim()
      : null;
  } catch {
    return null;
  }
}

const FIREBASE_API_KEY = loadFirebaseApiKey();

function loadAuthStore(): PersistedAuthStore {
  try {
    if (!fs.existsSync(AUTH_STORE_PATH)) {
      return { admin: null, allowedGoogleEmails: [] };
    }
    const raw = JSON.parse(fs.readFileSync(AUTH_STORE_PATH, "utf-8")) as Partial<PersistedAuthStore>;
    const admin =
      raw.admin &&
      typeof raw.admin.username === "string" &&
      typeof raw.admin.salt === "string" &&
      typeof raw.admin.hash === "string"
        ? raw.admin
        : null;
    const allowedGoogleEmails = Array.isArray(raw.allowedGoogleEmails)
      ? raw.allowedGoogleEmails
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim().toLowerCase())
          .filter(Boolean)
      : [];
    return { admin, allowedGoogleEmails };
  } catch {
    return { admin: null, allowedGoogleEmails: [] };
  }
}

function saveAuthStore(store: PersistedAuthStore): void {
  try {
    fs.writeFileSync(AUTH_STORE_PATH, JSON.stringify(store, null, 2), {
      encoding: "utf-8",
      mode: 0o600,
    });
  } catch {
    // Fallback gracefully to in-memory storage if filesystem is read-only
  }
}

const authStore: PersistedAuthStore = loadAuthStore();
const activeSessions = new Map<string, SessionRecord>();
const failedLoginTracker = new Map<string, RateLimitEntry>();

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

function timingSafeTextEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash("sha256").update(a).digest();
  const digestB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function signSessionToken(sessionId: string): string {
  const sig = crypto
    .createHmac("sha256", SESSION_SIGNING_KEY)
    .update(sessionId)
    .digest("base64url");
  return `${sessionId}.${sig}`;
}

function pruneExpiredRecords(now: number): void {
  for (const [id, record] of activeSessions.entries()) {
    if (now > record.expiresAt) activeSessions.delete(id);
  }
  for (const [key, entry] of failedLoginTracker.entries()) {
    if (now > entry.resetAt) failedLoginTracker.delete(key);
  }
}

function createSession(username: string, authMethod: "password" | "google"): string {
  const now = Date.now();
  if (activeSessions.size > 200) {
    pruneExpiredRecords(now);
  }
  const sessionId = crypto.randomBytes(32).toString("base64url");
  activeSessions.set(sessionId, {
    username,
    role: "admin",
    authMethod,
    expiresAt: now + SESSION_TTL_MS,
  });
  return signSessionToken(sessionId);
}

function buildUserPayload(session: SessionRecord) {
  return {
    username: session.username,
    role: session.role,
    authMethod: session.authMethod,
    envManaged: isEnvPasswordConfigured() && authStore.admin === null,
    hasPasswordAccount: Boolean(authStore.admin),
    storedUsername: authStore.admin?.username ?? null,
  };
}

function extractBearerSession(req: Request): { sessionId: string; session: SessionRecord } | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const rawToken = authHeader.slice(7).trim();
  const parts = rawToken.split(".");
  if (parts.length !== 2) return null;

  const [sessionId, providedSig] = parts;
  if (!sessionId || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", SESSION_SIGNING_KEY)
    .update(sessionId)
    .digest("base64url");

  if (!timingSafeTextEqual(providedSig, expectedSig)) return null;

  const record = activeSessions.get(sessionId);
  if (!record) return null;

  if (Date.now() > record.expiresAt) {
    activeSessions.delete(sessionId);
    return null;
  }

  return { sessionId, session: record };
}

function getClientKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || "unknown";
}

function checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = failedLoginTracker.get(clientKey);
  if (!entry || now > entry.resetAt) {
    return { allowed: true, retryAfterSec: 0 };
  }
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

function clearFailedLogin(clientKey: string): void {
  failedLoginTracker.delete(clientKey);
}

function isValidUsername(username: string): boolean {
  return /^[a-zA-Z0-9._@-]{3,60}$/.test(username);
}

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const verified = extractBearerSession(req);
  if (!verified) {
    res.status(401).json({ error: "Sesi tidak valid atau telah berakhir. Silakan login kembali." });
    return;
  }
  res.locals.authSession = verified;
  next();
}

async function verifyFirebaseIdToken(
  idToken: string
): Promise<{ email: string; displayName: string | null } | null> {
  if (!FIREBASE_API_KEY || !idToken || idToken.length > 8192) {
    return null;
  }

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
    users?: Array<{
      email?: string;
      emailVerified?: boolean;
      displayName?: string;
      disabled?: boolean;
    }>;
  };

  const user = data.users?.[0];
  if (!user || user.disabled || !user.email || !user.emailVerified) {
    return null;
  }

  return {
    email: user.email.trim().toLowerCase(),
    displayName: typeof user.displayName === "string" ? user.displayName : null,
  };
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "1mb" }));
  app.use("/api/auth", (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });

  // GET /api/auth/status
  app.get("/api/auth/status", (req: Request, res: Response) => {
    const envConfigured = isEnvPasswordConfigured();
    const initialized = envConfigured || authStore.admin !== null;
    const verified = extractBearerSession(req);

    res.json({
      initialized,
      envConfigured,
      envUsesDefaultUsername: envConfigured && !hasCustomEnvUsername(),
      googleAuthAvailable: Boolean(FIREBASE_API_KEY),
      authenticated: Boolean(verified),
      user: verified ? buildUserPayload(verified.session) : null,
    });
  });

  // POST /api/auth/setup — one-time first-run admin setup when no password account exists yet
  app.post("/api/auth/setup", (req: Request, res: Response) => {
    if (isEnvPasswordConfigured() || authStore.admin !== null) {
      res.status(409).json({
        error: "Akun admin sudah aktif. Silakan masuk menggunakan username dan password.",
      });
      return;
    }

    const rawUsername = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const rawPassword = typeof req.body?.password === "string" ? req.body.password : "";

    if (!isValidUsername(rawUsername)) {
      res.status(400).json({
        error: "Username harus 3–60 karakter (huruf, angka, titik, @, garis bawah, atau tanda hubung).",
      });
      return;
    }

    if (rawPassword.length < 8 || rawPassword.length > 128) {
      res.status(400).json({
        error: "Password minimal 8 karakter dan maksimal 128 karakter.",
      });
      return;
    }

    const normalizedUsername = rawUsername.toLowerCase();
    const { salt, hash } = hashPasswordScrypt(rawPassword);
    authStore.admin = { username: normalizedUsername, salt, hash };
    saveAuthStore(authStore);

    const token = createSession(normalizedUsername, "password");
    const session: SessionRecord = {
      username: normalizedUsername,
      role: "admin",
      authMethod: "password",
      expiresAt: Date.now() + SESSION_TTL_MS,
    };

    res.status(201).json({
      token,
      user: buildUserPayload(session),
    });
  });

  // POST /api/auth/login — username & password authentication
  app.post("/api/auth/login", (req: Request, res: Response) => {
    const clientKey = getClientKey(req);
    const rateCheck = checkRateLimit(clientKey);
    if (!rateCheck.allowed) {
      res.status(429).json({
        error: `Terlalu banyak percobaan gagal. Coba lagi dalam ${Math.ceil(rateCheck.retryAfterSec / 60)} menit.`,
      });
      return;
    }

    const envConfigured = isEnvPasswordConfigured();
    if (!envConfigured && !authStore.admin) {
      res.status(400).json({
        error: "Akun admin belum diatur. Silakan buat username dan password awal terlebih dahulu.",
      });
      return;
    }

    const rawUsername = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const rawPassword = typeof req.body?.password === "string" ? req.body.password : "";

    if (!rawUsername || !rawPassword || rawUsername.length > 80 || rawPassword.length > 128) {
      res.status(400).json({ error: "Username dan password wajib diisi." });
      return;
    }

    const normalizedUsername = rawUsername.toLowerCase();
    let authenticated = false;

    if (authStore.admin) {
      const userMatches = timingSafeTextEqual(normalizedUsername, authStore.admin.username);
      const passMatches = verifyScryptPassword(
        rawPassword,
        authStore.admin.salt,
        authStore.admin.hash
      );
      if (userMatches && passMatches) {
        authenticated = true;
      }
    }

    if (!authenticated && envConfigured) {
      const expectedUsername = getEnvAdminUsername();
      const expectedPassword = process.env.P2K3_ADMIN_PASSWORD!.trim();
      const userMatches = timingSafeTextEqual(normalizedUsername, expectedUsername);
      const passMatches = timingSafeTextEqual(rawPassword, expectedPassword);
      if (userMatches && passMatches) {
        authenticated = true;
      }
    }

    if (!authenticated) {
      recordFailedLogin(clientKey);
      res.status(401).json({ error: "Username atau password salah." });
      return;
    }

    clearFailedLogin(clientKey);
    const token = createSession(normalizedUsername, "password");
    const session: SessionRecord = {
      username: normalizedUsername,
      role: "admin",
      authMethod: "password",
      expiresAt: Date.now() + SESSION_TTL_MS,
    };

    res.json({
      token,
      user: buildUserPayload(session),
    });
  });

  // POST /api/auth/google — server-verified Google Sign-In via Firebase Identity Toolkit
  app.post("/api/auth/google", async (req: Request, res: Response) => {
    const clientKey = getClientKey(req);
    const rateCheck = checkRateLimit(clientKey);
    if (!rateCheck.allowed) {
      res.status(429).json({
        error: `Terlalu banyak percobaan gagal. Coba lagi dalam ${Math.ceil(rateCheck.retryAfterSec / 60)} menit.`,
      });
      return;
    }

    if (!FIREBASE_API_KEY) {
      res.status(503).json({ error: "Autentikasi Google belum tersedia di server." });
      return;
    }

    const idToken = typeof req.body?.idToken === "string" ? req.body.idToken.trim() : "";
    if (!idToken) {
      res.status(400).json({ error: "Token verifikasi Google tidak ditemukan." });
      return;
    }

    try {
      const verifiedGoogle = await verifyFirebaseIdToken(idToken);
      if (!verifiedGoogle) {
        recordFailedLogin(clientKey);
        res.status(401).json({ error: "Verifikasi akun Google gagal. Silakan coba lagi." });
        return;
      }

      const envAllowlist = getEnvAllowedGoogleEmails();
      if (envAllowlist.length > 0) {
        if (!envAllowlist.includes(verifiedGoogle.email)) {
          res.status(403).json({
            error: "Akun Google ini tidak terdaftar dalam daftar akses Rapat Komite K3.",
          });
          return;
        }
      } else if (authStore.allowedGoogleEmails.length === 0) {
        // First verified Google sign-in claims portal ownership
        authStore.allowedGoogleEmails = [verifiedGoogle.email];
        saveAuthStore(authStore);
      } else if (!authStore.allowedGoogleEmails.includes(verifiedGoogle.email)) {
        res.status(403).json({
          error: "Akun Google ini belum diberi izin akses oleh admin Rapat Komite K3.",
        });
        return;
      }

      clearFailedLogin(clientKey);
      const token = createSession(verifiedGoogle.email, "google");
      const session: SessionRecord = {
        username: verifiedGoogle.email,
        role: "admin",
        authMethod: "google",
        expiresAt: Date.now() + SESSION_TTL_MS,
      };

      res.json({
        token,
        user: buildUserPayload(session),
      });
    } catch {
      res.status(502).json({ error: "Gagal memverifikasi sesi Google ke server autentikasi." });
    }
  });

  // POST /api/auth/credentials — create or update username & password (authenticated admin only)
  app.post("/api/auth/credentials", requireAuth, (req: Request, res: Response) => {
    const verified = res.locals.authSession as { sessionId: string; session: SessionRecord };
    const rawUsername = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const currentPassword =
      typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
    const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

    if (!isValidUsername(rawUsername)) {
      res.status(400).json({
        error: "Username harus 3–60 karakter (huruf, angka, titik, @, garis bawah, atau tanda hubung).",
      });
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: "Password baru minimal 8 karakter dan maksimal 128 karakter." });
      return;
    }

    // When signed in with password and a stored password already exists, require current password verification
    if (verified.session.authMethod === "password" && authStore.admin) {
      if (!currentPassword) {
        res.status(400).json({ error: "Password saat ini wajib diisi untuk konfirmasi." });
        return;
      }
      const currentValid = verifyScryptPassword(
        currentPassword,
        authStore.admin.salt,
        authStore.admin.hash
      );
      if (!currentValid) {
        res.status(401).json({ error: "Password saat ini tidak sesuai." });
        return;
      }
    }

    const normalizedUsername = rawUsername.toLowerCase();
    const { salt, hash } = hashPasswordScrypt(newPassword);
    authStore.admin = { username: normalizedUsername, salt, hash };
    saveAuthStore(authStore);

    // Rotate session token and invalidate older sessions
    activeSessions.clear();
    const nextUsername =
      verified.session.authMethod === "google" ? verified.session.username : normalizedUsername;
    const nextToken = createSession(nextUsername, verified.session.authMethod);
    const nextSession: SessionRecord = {
      username: nextUsername,
      role: "admin",
      authMethod: verified.session.authMethod,
      expiresAt: Date.now() + SESSION_TTL_MS,
    };

    res.json({
      token: nextToken,
      user: buildUserPayload(nextSession),
      message: `Username "${normalizedUsername}" dan password login berhasil disimpan.`,
    });
  });

  // POST /api/auth/logout
  app.post("/api/auth/logout", (req: Request, res: Response) => {
    const verified = extractBearerSession(req);
    if (verified) {
      activeSessions.delete(verified.sessionId);
    }
    res.json({ ok: true });
  });

  // Mount Vite middleware in development or serve built dist in production
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build artifacts not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Rapat Komite K3 server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
