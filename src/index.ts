import type { ServerWebSocket } from "bun";
import { Hono } from "hono";
import { logger } from "hono/logger";
import { authRouter, casesRouter, evidenceRouter } from "@/controllers";
import { addClient, removeClient, sendToClient } from "@/lib/websocket";
import {
  corsMiddleware,
  generalRateLimiter,
  securityHeaders,
} from "@/middlewares";

const app = new Hono();

app.use("*", logger());
app.use("*", corsMiddleware);
app.use("*", securityHeaders);
app.use("*", generalRateLimiter);

app.get("/", (c) =>
  c.json({
    success: true,
    message: "CaseVault API is running",
    version: "1.0.0",
  }),
);

app.get("/health", (c) =>
  c.json({
    success: true,
    status: "healthy",
    timestamp: new Date().toISOString(),
  }),
);

app.route("/api/auth", authRouter);
app.route("/api/cases", casesRouter);
app.route("/api/evidence", evidenceRouter);

app.notFound((c) =>
  c.json(
    {
      success: false,
      error: "Not Found",
      message: `Route ${c.req.method} ${c.req.path} not found`,
    },
    404,
  ),
);

app.onError((err, c) => {
  console.error("[Error]", err);
  return c.json(
    {
      success: false,
      error: "Internal Server Error",
      message:
        process.env.NODE_ENV === "production"
          ? "Something went wrong"
          : err.message,
    },
    500,
  );
});

const wsHandlers = {
  open(ws: ServerWebSocket<unknown>) {
    addClient(ws);
    sendToClient(ws, {
      type: "CONNECTED",
      payload: { message: "Connected to CaseVault WebSocket" },
    });
  },

  message(ws: ServerWebSocket<unknown>, message: string | Buffer) {
    try {
      const data = JSON.parse(message.toString());
      if (data.type === "PING") {
        sendToClient(ws, { type: "PONG" });
      }
    } catch (error) {
      console.error("[WS] Error parsing message:", error);
    }
  },

  close(ws: ServerWebSocket<unknown>) {
    removeClient(ws);
  },

  error(ws: ServerWebSocket<unknown>, error: Error) {
    console.error("[WS] WebSocket error:", error);
    removeClient(ws);
  },
};

const server = Bun.serve({
  port: Number(process.env.APP_PORT) || 3000,
  fetch(req, server) {
    const url = new URL(req.url);

    if (url.pathname === "/ws") {
      const upgraded = server.upgrade(req);
      if (!upgraded) {
        return new Response("WebSocket upgrade failed", { status: 400 });
      }
      return undefined;
    }

    return app.fetch(req, server);
  },
  websocket: wsHandlers,
});

console.log(`🚀 CaseVault API running on http://localhost:${server.port}`);
console.log(`🔌 WebSocket available at ws://localhost:${server.port}/ws`);
