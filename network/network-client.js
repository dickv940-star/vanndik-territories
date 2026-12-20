// VANNDIK TERRITORIES — host-side WebRTC controller bridge.
// The Worker relays only WebRTC setup messages. Gameplay input travels over
// encrypted WebRTC data channels when direct peer connectivity is possible.
export class VanndikNetworkHost {
  constructor({ signalUrl, onStatus = () => {}, onInput = () => {}, onPlayers = () => {} }) {
    this.signalUrl = signalUrl; this.onStatus = onStatus; this.onInput = onInput; this.onPlayers = onPlayers;
    this.ws = null; this.peers = new Map(); this.room = null; this.token = null; this.hostId = null;
  }
  async createRoom() {
    this.room = crypto.randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase();
    this.token = Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2, "0")).join("");
    const url = new URL(this.signalUrl); url.pathname = "/signal/" + this.room;
    url.searchParams.set("role", "host"); url.searchParams.set("token", this.token);
    this.ws = new WebSocket(url);
    this.ws.onopen = () => this.onStatus("waiting");
    this.ws.onmessage = event => this.handleSignal(JSON.parse(event.data));
    this.ws.onerror = () => this.onStatus("error");
    this.ws.onclose = () => this.onStatus("disconnected");
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Signaling timeout")), 12000);
      this.ws.addEventListener("message", event => {
        const data = JSON.parse(event.data);
        if (data.type === "connected") { clearTimeout(timer); this.hostId = data.peerId; resolve(); }
      });
      this.ws.addEventListener("error", () => { clearTimeout(timer); reject(new Error("Tidak dapat menghubungi server penghubung.")); }, { once: true });
    });
    const invite = new URL("controller.html", location.href);
    invite.searchParams.set("room", this.room); invite.searchParams.set("token", this.token);
    invite.searchParams.set("signal", this.signalUrl);
    return { room: this.room, token: this.token, inviteUrl: invite.href };
  }
  send(to, type, data = {}) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify({ to, type, ...data }));
  }
  async handleSignal(message) {
    if (message.type === "peer-joined") return this.connectPeer(message.peerId);
    if (message.type === "answer" || message.type === "ice") {
      const peer = this.peers.get(message.from); if (!peer) return;
      try {
        if (message.type === "answer") await peer.pc.setRemoteDescription(message.description);
        else if (message.candidate) await peer.pc.addIceCandidate(message.candidate);
      } catch { this.onStatus("peer-error"); }
    }
    if (message.type === "peer-left") {
      const peer = this.peers.get(message.peerId); peer?.pc.close(); this.peers.delete(message.peerId);
      this.onPlayers(this.peers.size);
    }
  }
  async connectPeer(peerId) {
    if (this.peers.has(peerId) || this.peers.size >= 6) return;
    const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
    const channel = pc.createDataChannel("vanndik-controller", { ordered: false, maxRetransmits: 0 });
    this.peers.set(peerId, { pc, channel });
    channel.onmessage = event => { try { this.onInput(peerId, JSON.parse(event.data)); } catch {} };
    channel.onopen = () => { this.onPlayers(this.peers.size); this.onStatus("playing"); };
    channel.onclose = () => this.onPlayers(this.peers.size);
    pc.onicecandidate = event => { if (event.candidate) this.send(peerId, "ice", { candidate: event.candidate }); };
    pc.onconnectionstatechange = () => {
      if (["failed", "disconnected", "closed"].includes(pc.connectionState)) {
        this.peers.delete(peerId); this.onPlayers(this.peers.size);
      }
    };
    const offer = await pc.createOffer(); await pc.setLocalDescription(offer);
    this.send(peerId, "offer", { description: pc.localDescription }); this.onPlayers(this.peers.size);
  }
  broadcastState(state) {
    const payload = JSON.stringify({ type: "race-state", state });
    for (const { channel } of this.peers.values()) if (channel.readyState === "open") channel.send(payload);
  }
  close() {
    for (const { pc } of this.peers.values()) pc.close();
    this.peers.clear(); this.ws?.close(); this.ws = null; this.onPlayers(0); this.onStatus("closed");
  }
}
