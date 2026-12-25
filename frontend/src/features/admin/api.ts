// Server only. The browser never calls the API and never sees the token
const apiUrl = () => process.env.API_URL ?? "http://localhost:8000";

export type AdminUser = { full_name: string; email: string; role: "admin" | "student" };

export type SignInError = "invalid" | "notAdmin" | "unavailable";

const call = (path: string, init: RequestInit) =>
  fetch(`${apiUrl()}/api/v1${path}`, { ...init, cache: "no-store", signal: AbortSignal.timeout(5000) });

/** The user the token belongs to, or null if the API rejects it. Throws if the API cannot answer */
export async function fetchUser(token: string): Promise<AdminUser | null> {
  const response = await call("/auth/me", { headers: { authorization: `Bearer ${token}` } });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error(`The API answered ${response.status}`);
  return response.json();
}

/** A token for an administrator, or the reason there is none */
export async function authenticate(
  email: string,
  password: string,
): Promise<{ token: string } | { error: SignInError }> {
  try {
    const response = await call("/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    // 422 is an address the API cannot read
    if (response.status === 401 || response.status === 422) return { error: "invalid" };
    if (response.status === 403) return { error: "notAdmin" };
    if (!response.ok) return { error: "unavailable" };

    const { access_token: token } = await response.json();
    const user = await fetchUser(token);
    return user?.role === "admin" ? { token } : { error: "notAdmin" };
  } catch {
    return { error: "unavailable" };
  }
}
