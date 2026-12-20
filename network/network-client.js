// VANNDIK TERRITORIES — host-side WebSocket relay for up to six phone controllers.
export class VanndikNetworkHost {
  constructor({ signalUrl, onStatus = () => {}, onInput = () => {}, onPlayers = () => {} }) {
    Object.assign(this, { signalUrl, onStatus, onInput, onPlayers });
    this.ws = null; this.room = null; this.token = null; this.players = new Map();
  }
  async createRoom() {
    this.room = crypto.randomUUID().replaceAll("-","").slice(0,10).toUpperCase();
    this.token = Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2,"0")).join("");
    const url = new URL(this.signalUrl); url.pathname = "/signal/" + this.room;
    url.searchParams.set("role","host"); url.searchParams.set("token",this.token);
    this.ws = new WebSocket(url);
    this.ws.onopen = () => this.onStatus("waiting");
    this.ws.onmessage = e => this.handleMessage(JSON.parse(e.data));
    this.ws.onerror = () => this.onStatus("error");
    this.ws.onclose = () => this.onStatus("disconnected");
    await new Promise((resolve,reject) => {
      const timer = setTimeout(() => reject(new Error("Signaling timeout")),12000);
      this.ws.addEventListener("message", e => {
        const m = JSON.parse(e.data);
        if (m.type === "connected") { clearTimeout(timer); resolve(); }
      });
      this.ws.addEventListener("error", () => { clearTimeout(timer); reject(new Error("Tidak dapat menghubungi server controller.")); }, { once:true });
    });
    const invite = new URL("controller.html",location.href);
    invite.searchParams.set("room",this.room); invite.searchParams.set("token",this.token); invite.searchParams.set("signal",this.signalUrl);
    return { room:this.room, token:this.token, inviteUrl:invite.href };
  }
  handleMessage(m) {
    if (m.type === "player-joined") { this.players.set(m.peerId,{seat:m.seat}); this.onPlayers(this.players.size, Array.from(this.players.entries()).map(([peerId,p])=>({peerId,seat:p.seat}))); this.onStatus("playing"); }
    if (m.type === "player-left") { this.players.delete(m.peerId); this.onPlayers(this.players.size, Array.from(this.players.entries()).map(([peerId,p])=>({peerId,seat:p.seat}))); }
    if (m.type === "input") this.onInput(m.peerId,{seat:m.seat,state:m.state,timestamp:m.timestamp});
  }
  broadcastState(state) { if(this.ws?.readyState===WebSocket.OPEN)this.ws.send(JSON.stringify({type:"race-state",state})); }
  close() { this.ws?.close(); this.ws=null; this.players.clear(); this.onPlayers(0); this.onStatus("closed"); }
}