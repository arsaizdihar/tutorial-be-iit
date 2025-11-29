import type { Context, Next } from "hono";
import { type AuthSession, auth } from "@/lib/auth";

declare module "hono" {
  interface ContextVariableMap {
    user: AuthSession["user"];
    session: AuthSession["session"];
  }
}

export async function protectRoute(c: Context, next: Next) {
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session) {
    return c.json(
      {
        success: false,
        error: "Unauthorized",
        message: "You must be logged in to access this resource",
      },
      401,
    );
  }

  c.set("user", session.user);
  c.set("session", session.session);

  await next();
}

export async function optionalAuth(c: Context, next: Next) {
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (session) {
    c.set("user", session.user);
    c.set("session", session.session);
  }

  await next();
}
