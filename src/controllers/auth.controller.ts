import { Hono } from "hono";
import { auth } from "@/lib/auth";
import { authRateLimiter } from "@/middlewares";

export const authRouter = new Hono()
  .use("/*", authRateLimiter)
  .on(["POST", "GET"], "/*", (c) => auth.handler(c.req.raw));
