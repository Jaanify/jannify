import { cookies, headers } from "next/headers";
import { getDb } from "../../../lib/db";
import {
  checkLoginRateLimit,
  clearFailedLogins,
  createSession,
  getSessionCookieOptions,
  recordFailedLogin,
  ROLE_PERMISSIONS,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "../../../lib/auth";

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const email = String(payload?.email || "").trim().toLowerCase();
  const password = String(payload?.password || "");

  const hdrs = await headers();
  const clientIp = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rateKey = `${clientIp}:${email}`;
  const rateCheck = checkLoginRateLimit(rateKey);

  if (!rateCheck.allowed) {
    return Response.json(
      {
        error: `Too many failed attempts. Please try again in ${rateCheck.retryAfterSeconds} seconds.`,
      },
      { status: 429 },
    );
  }

  if (!email || !password) {
    return Response.json(
      { error: "Email and password are required." },
      { status: 400 },
    );
  }

  const db = getDb();
  const user = db
    .prepare("SELECT * FROM admin_users WHERE email = ?")
    .get(email);

  if (!user || !user.is_active || !verifyPassword(password, user.password_hash)) {
    recordFailedLogin(rateKey);
    return Response.json(
      { error: "Invalid email or password." },
      { status: 401 },
    );
  }

  clearFailedLogins(rateKey);
  const { rawToken, expiresAt } = createSession(user.id);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, getSessionCookieOptions(expiresAt));

  return Response.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: ROLE_PERMISSIONS[user.role] || [],
    },
  });
}
