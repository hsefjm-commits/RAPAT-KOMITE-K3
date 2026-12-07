export interface AuthUser {
  username: string;
  role: "admin";
  authMethod: "password" | "google";
  envManaged: boolean;
  hasPasswordAccount: boolean;
  storedUsername: string | null;
}

export interface AuthStatusResponse {
  initialized: boolean;
  envConfigured: boolean;
  envUsesDefaultUsername: boolean;
  googleAuthAvailable: boolean;
  authenticated: boolean;
  user: AuthUser | null;
}

// Keep session bearer token strictly in JS memory (never in localStorage or sessionStorage)
let sessionToken: string | null = null;

export function getAuthHeaders(): Record<string, string> {
  return sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {};
}

async function parseJsonSafe<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchAuthStatus(): Promise<AuthStatusResponse> {
  const res = await fetch("/api/auth/status", {
    method: "GET",
    headers: {
      ...getAuthHeaders(),
    },
  });
  const data = await parseJsonSafe<AuthStatusResponse>(res);
  if (!res.ok || !data) {
    throw new Error(
      `Gagal memeriksa status autentikasi server (kode ${res.status}). Pastikan pembaruan terbaru sudah di-push ke GitHub dan di-redeploy.`
    );
  }
  if (!data.authenticated) {
    sessionToken = null;
  }
  return data;
}

export async function setupAdminAccount(
  username: string,
  password: string
): Promise<AuthUser> {
  const res = await fetch("/api/auth/setup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  const data = await parseJsonSafe<{ token?: string; user?: AuthUser; error?: string }>(res);
  if (!res.ok || !data?.token || !data?.user) {
    throw new Error(data?.error || "Gagal membuat akun admin.");
  }
  sessionToken = data.token;
  return data.user;
}

export async function loginWithCredentials(
  username: string,
  password: string
): Promise<AuthUser> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  const data = await parseJsonSafe<{ token?: string; user?: AuthUser; error?: string }>(res);
  if (!res.ok || !data?.token || !data?.user) {
    throw new Error(data?.error || "Username atau password salah.");
  }
  sessionToken = data.token;
  return data.user;
}

export async function loginWithGoogleToken(idToken: string): Promise<AuthUser> {
  const res = await fetch("/api/auth/google", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });

  const data = await parseJsonSafe<{ token?: string; user?: AuthUser; error?: string }>(res);
  if (!res.ok || !data?.token || !data?.user) {
    throw new Error(data?.error || "Gagal masuk dengan akun Google.");
  }
  sessionToken = data.token;
  return data.user;
}

export async function updateAdminCredentials(params: {
  username: string;
  currentPassword?: string;
  newPassword: string;
}): Promise<{ user: AuthUser; message: string }> {
  const res = await fetch("/api/auth/credentials", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(params),
  });

  const data = await parseJsonSafe<{
    token?: string;
    user?: AuthUser;
    message?: string;
    error?: string;
  }>(res);
  if (!res.ok || !data?.user) {
    throw new Error(data?.error || "Gagal menyimpan username dan password.");
  }
  if (data.token) {
    sessionToken = data.token;
  }
  return {
    user: data.user,
    message: data.message || "Username dan password berhasil diperbarui.",
  };
}

export async function logoutSession(): Promise<void> {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
      },
    });
  } finally {
    sessionToken = null;
  }
}
