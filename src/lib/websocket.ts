import type { ServerWebSocket } from "bun";

const clients = new Set<ServerWebSocket<unknown>>();

export interface WebSocketMessage {
  type: string;
  payload?: unknown;
}

export function addClient(ws: ServerWebSocket<unknown>): void {
  clients.add(ws);
  console.log(`[WS] Client connected. Total: ${clients.size}`);
}

export function removeClient(ws: ServerWebSocket<unknown>): void {
  clients.delete(ws);
  console.log(`[WS] Client disconnected. Total: ${clients.size}`);
}

export function broadcast(message: WebSocketMessage): void {
  const messageStr = JSON.stringify(message);
  console.log(`[WS] Broadcasting to ${clients.size} clients:`, message);

  for (const client of clients) {
    try {
      client.send(messageStr);
    } catch (error) {
      console.error("[WS] Error sending message:", error);
      clients.delete(client);
    }
  }
}

export function sendToClient(
  ws: ServerWebSocket<unknown>,
  message: WebSocketMessage,
): void {
  try {
    ws.send(JSON.stringify(message));
  } catch (error) {
    console.error("[WS] Error sending message:", error);
  }
}

export function getClientCount(): number {
  return clients.size;
}

export function broadcastEvidenceReady(evidenceId: number): void {
  broadcast({ type: "EVIDENCE_READY", payload: { evidenceId } });
}

export function broadcastEvidenceProcessing(evidenceId: number): void {
  broadcast({ type: "EVIDENCE_PROCESSING", payload: { evidenceId } });
}

export function broadcastEvidenceError(
  evidenceId: number,
  error: string,
): void {
  broadcast({ type: "EVIDENCE_ERROR", payload: { evidenceId, error } });
}
