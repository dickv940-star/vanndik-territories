import { DurableObject } from "cloudflare:workers";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (url.pathname === "/health") {
      return Response.json({ ok: true, service: "VANNDIK TERRITORIES signaling", protocol: "WebSocket + WebRTC", maxControllers: 6 }, { headers: cors });
    }
    const match = url.pathname.match(/^\/signal\/([a-zA-Z0-9_-]{6,32})$/);
    if (!match) return new Response("VANNDIK signaling service", { headers: cors });
    if (request.headers.get("Upgrade") !== "websocket") return new Response("WebSocket upgrade required", { status: 426, headers: cors });
    const roomId = match[1];
    const id = env.ROOMS.idFromName(roomId);
    return env.ROOMS.get(id).fetch(request);
  },
};

export class GameRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx = ctx;
    this.env = env;
  }

  async fetch(request) {
    const url = new URL(request.url);
    const role = url.searchParams.get("role");
    const token = url.searchParams.get("token") || "";
    const peerId = url.searchParams.get("peer") || crypto.randomUUID();
    if (!["host", "controller"].includes(role) || token.length < 24) return new Response("Invalid room credentials", { status: 401 });
    const savedToken = await this.ctx.storage.get("roomToken");
    if (role === "host") {
      if (savedToken && savedToken !== token) return new Response("Room already exists", { status: 409 });
      await this.ctx.storage.put("roomToken", token);
    } else if (!savedToken || savedToken !== token) {
      return new Response("Invalid room code", { status: 403 });
    }

    const sockets = this.ctx.getWebSockets();
    const hosts = sockets.filter((ws) => ws.deserializeAttachment()?.role === "host");
    const controllers = sockets.filter((ws) => ws.deserializeAttachment()?.role === "controller");
    if (role === "host" && hosts.length) return new Response("Host already connected", { status: 409 });
    if (role === "controller" && controllers.length >= 6) return new Response("Room is full (6 controllers maximum)", { status: 409 });

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.serializeAttachment({ role, peerId, joinedAt: Date.now() });
    server.accept();
    server.send(JSON.stringify({ type: "connected", role, peerId, count: controllers.length }));
    if (role === "controller") {
      for (const ws of hosts) ws.send(JSON.stringify({ type: "peer-joined", peerId }));
    } else {
      for (const ws of controllers) server.send(JSON.stringify({ type: "peer-joined", peerId: ws.deserializeAttachment()?.peerId }));
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, raw) {
    let message;
    try { message = JSON.parse(typeof raw === "string" ? raw : new TextDecoder().decode(raw)); }
    catch { return; }
    const attachment = ws.deserializeAttachment();
    if (!attachment || !message || typeof message.type !== "string") return;
    const allowed = new Set(["offer", "answer", "ice", "input", "leave", "ping"]);
    if (!allowed.has(message.type)) return;
    const target = String(message.to || "");
    if (message.type === "input" && attachment.role !== "controller") return;
    if (message.type === "offer" && attachment.role !== "host") return;
    if (message.type === "answer" && attachment.role !== "controller") return;
    const peers = this.ctx.getWebSockets();
    const recipient = target
      ? peers.find((candidate) => candidate.deserializeAttachment()?.peerId === target)
      : peers.find((candidate) => candidate.deserializeAttachment()?.role === (attachment.role === "host" ? "controller" : "host"));
    if (!recipient) return;
    const payload = JSON.stringify({ ...message, from: attachment.peerId });
    if (payload.length > 8192) return;
    try { recipient.send(payload); } catch {}
  }

  async webSocketClose(ws) {
    const attachment = ws.deserializeAttachment();
    if (!attachment) return;
    for (const peer of this.ctx.getWebSockets()) {
      try { peer.send(JSON.stringify({ type: "peer-left", peerId: attachment.peerId })); } catch {}
    }
    if (attachment.role === "host") {
      await this.ctx.storage.delete("roomToken");
      for (const peer of this.ctx.getWebSockets()) {
        try { peer.close(4001, "Host disconnected"); } catch {}
      }
    }
  }

  async webSocketError(ws) {
    try { ws.close(1011, "Signaling error"); } catch {}
  }
}
