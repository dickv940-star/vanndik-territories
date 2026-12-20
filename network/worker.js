import { DurableObject } from "cloudflare:workers";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") return Response.json({ ok: true, service: "VANNDIK TERRITORIES controller relay", maxPlayers: 6, transport: "WebSocket" });
    const roomCode = url.pathname.split("/")[2];
    if (url.pathname.split("/").length !== 3 || !/^[A-Z0-9]{6,16}$/i.test(roomCode || "")) return new Response("VANNDIK TERRITORIES controller relay");
    if (request.headers.get("Upgrade") !== "websocket") return new Response("WebSocket upgrade required", { status: 426 });
    return env.ROOMS.get(env.ROOMS.idFromName(roomCode.toUpperCase())).fetch(request);
  },
};

export class GameRoom extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.ctx = ctx; this.env = env; this.sessions = new Map(); }
  async fetch(request) {
    const url = new URL(request.url), role = url.searchParams.get("role"), token = url.searchParams.get("token") || "";
    const peerId = url.searchParams.get("peer") || crypto.randomUUID();
    if (!["host", "controller"].includes(role) || token.length < 24) return new Response("Invalid room credentials", { status: 401 });
    const savedToken = await this.ctx.storage.get("roomToken");
    const active = [...this.sessions.values()];
    if (role === "host") {
      if (savedToken && savedToken !== token) return new Response("Room already exists", { status: 409 });
      if (active.some(s => s.role === "host")) return new Response("Host already connected", { status: 409 });
      await this.ctx.storage.put("roomToken", token);
    } else {
      if (!savedToken || savedToken !== token) return new Response("Invalid room invitation", { status: 403 });
      if (active.filter(s => s.role === "controller").length >= 6) return new Response("Room is full", { status: 409 });
    }
    const pair = new WebSocketPair(), client = pair[0], server = pair[1];
    server.accept();
    const used = new Set(active.filter(s => s.role === "controller").map(s => s.seat));
    const seat = role === "controller" ? [1,2,3,4,5,6].find(n => !used.has(n)) : 0;
    const session = { role, peerId, seat, joinedAt: Date.now() };
    this.sessions.set(server, session);
    server.addEventListener("message", event => this.handleMessage(server, event.data));
    server.addEventListener("close", () => this.removeSession(server));
    server.addEventListener("error", () => this.removeSession(server));
    const count = active.filter(s => s.role === "controller").length + (role === "controller" ? 1 : 0);
    server.send(JSON.stringify({ type: "connected", role, peerId, seat, count, maxPlayers: 6 }));
    if (role === "controller") this.sendToHosts({ type: "player-joined", peerId, seat, count });
    else for (const s of active) if (s.role === "controller") this.safeSend(server, { type: "player-joined", peerId: s.peerId, seat: s.seat, count });
    return new Response(null, { status: 101, webSocket: client });
  }
  handleMessage(socket, raw) {
    const sender = this.sessions.get(socket); if (!sender) return;
    let m; try { m = JSON.parse(typeof raw === "string" ? raw : new TextDecoder().decode(raw)); } catch { return; }
    if (!m || !["input", "race-state", "ping"].includes(m.type)) return;
    if (m.type === "input" && sender.role !== "controller") return;
    if (m.type === "race-state" && sender.role !== "host") return;
    const payload = JSON.stringify({ type: m.type, peerId: sender.peerId, seat: sender.seat, state: m.state || null, timestamp: Date.now() });
    if (payload.length > 4096) return;
    if (m.type === "input") this.sendToHosts(JSON.parse(payload));
    if (m.type === "race-state") this.sendToControllers(JSON.parse(payload));
    if (m.type === "ping") this.safeSend(socket, { type: "pong", timestamp: Date.now() });
  }
  sendToHosts(message) { for (const [ws,s] of this.sessions) if (s.role === "host") this.safeSend(ws,message); }
  sendToControllers(message) { for (const [ws,s] of this.sessions) if (s.role === "controller") this.safeSend(ws,message); }
  safeSend(ws, message) { try { ws.send(JSON.stringify(message)); } catch {} }
  async removeSession(ws) {
    const info = this.sessions.get(ws); if (!info) return;
    this.sessions.delete(ws);
    const count = [...this.sessions.values()].filter(s => s.role === "controller").length;
    if (info.role === "controller") this.sendToHosts({ type: "player-left", peerId: info.peerId, seat: info.seat, count });
    if (info.role === "host") {
      this.sendToControllers({ type: "host-left" });
      for (const [peer,s] of this.sessions) if (s.role === "controller") { try { peer.close(4001,"Host disconnected"); } catch {} }
      await this.ctx.storage.delete("roomToken");
    }
  }
}