import { DurableObject } from "cloudflare:workers";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") return Response.json({ ok: true, service: "VANNDIK TERRITORIES signaling", transport: "WebSocket signaling + WebRTC P2P", maxControllers: 6 });
    const match = url.pathname.match(/^\/signal\/([A-Z0-9]{6,16})$/i);
    if (!match) return new Response("VANNDIK TERRITORIES signaling service");
    if (request.headers.get("Upgrade") !== "websocket") return new Response("WebSocket upgrade required", { status: 426 });
    return env.ROOMS.get(env.ROOMS.idFromName(match[1].toUpperCase())).fetch(request);
  },
};

export class GameRoom extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.ctx = ctx; this.sessions = new Map(); }
  async fetch(request) {
    const url = new URL(request.url), role = url.searchParams.get("role"), token = url.searchParams.get("token") || "";
    const peerId = url.searchParams.get("peer") || crypto.randomUUID();
    if (!["host", "controller"].includes(role) || token.length < 24) return new Response("Invalid room credentials", { status: 401 });
    const savedToken = await this.ctx.storage.get("roomToken");
    const hosts = [...this.sessions.values()].filter(s => s.role === "host");
    const controllers = [...this.sessions.values()].filter(s => s.role === "controller");
    if (role === "host") {
      if (savedToken && savedToken !== token) return new Response("Room already exists", { status: 409 });
      if (hosts.length) return new Response("Host already connected", { status: 409 });
      await this.ctx.storage.put("roomToken", token);
    } else {
      if (!savedToken || savedToken !== token) return new Response("Invalid room invitation", { status: 403 });
      if (controllers.length >= 6) return new Response("Room is full (6 controllers maximum)", { status: 409 });
    }
    const pair = new WebSocketPair(), client = pair[0], server = pair[1];
    server.accept();
    const session = { role, peerId, joinedAt: Date.now() };
    this.sessions.set(server, session);
    server.addEventListener("message", event => this.handleMessage(server, event.data));
    server.addEventListener("close", () => this.removeSession(server));
    server.addEventListener("error", () => this.removeSession(server));
    server.send(JSON.stringify({ type: "connected", role, peerId, count: controllers.length }));
    if (role === "controller") {
      for (const [socket, info] of this.sessions) if (info.role === "host") this.safeSend(socket, { type: "peer-joined", peerId });
    } else {
      for (const info of controllers) this.safeSend(server, { type: "peer-joined", peerId: info.peerId });
    }
    return new Response(null, { status: 101, webSocket: client });
  }
  handleMessage(socket, raw) {
    const sender = this.sessions.get(socket); if (!sender) return;
    let message; try { message = JSON.parse(typeof raw === "string" ? raw : new TextDecoder().decode(raw)); } catch { return; }
    if (!message || !["offer", "answer", "ice", "input", "ping"].includes(message.type)) return;
    if (message.type === "offer" && sender.role !== "host") return;
    if (message.type === "answer" && sender.role !== "controller") return;
    if (message.type === "input" && sender.role !== "controller") return;
    const target = String(message.to || ""); let recipient = null;
    for (const [candidate, info] of this.sessions) if (target ? info.peerId === target : info.role !== sender.role) { recipient = candidate; break; }
    if (!recipient) return;
    const payload = JSON.stringify({ ...message, from: sender.peerId });
    if (payload.length > 8192) return;
    this.safeSend(recipient, JSON.parse(payload));
  }
  safeSend(socket, payload) { try { socket.send(JSON.stringify(payload)); } catch {} }
  async removeSession(socket) {
    const info = this.sessions.get(socket); if (!info) return;
    this.sessions.delete(socket);
    for (const [peer, other] of this.sessions) {
      this.safeSend(peer, { type: "peer-left", peerId: info.peerId });
      if (info.role === "host" && other.role === "controller") { try { peer.close(4001, "Host disconnected"); } catch {} }
    }
    if (info.role === "host") await this.ctx.storage.delete("roomToken");
  }
}
