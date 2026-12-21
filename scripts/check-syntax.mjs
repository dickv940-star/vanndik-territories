import { readFile } from "node:fs/promises";

const html = await readFile("index.html", "utf8");
const importMap = html.match(/<script type="importmap">([\s\S]*?)<\/script>/);
if (importMap) JSON.parse(importMap[1]);

const inline = [...html.matchAll(/<script(?: type="module")?>([\s\S]*?)<\/script>/g)].map(x => x[1]).filter(x => x.trim());
for (const [i, source] of inline.entries()) {
  const code = source.replace(/^import\s+[\s\S]*?;\s*/gm, "").replace(/^export\s+/gm, "");
  new Function(code);
  console.log("inline script " + i + ": syntax OK");
}
for (const path of ["src/content-registry.js","src/game-ui.js","src/driver-preview.js","src/garage-preview.js","src/audio-engine.js","src/vehicle-model.js","network/network-client.js"]) {
  const source = await readFile(path, "utf8");
  const code = source.replace(/^import\s+[\s\S]*?;\s*/gm, "").replace(/^export\s+/gm, "");
  if (path === "src/game-ui.js") new Function("return (async()=>{" + code + "})");
  else new Function(code);
  console.log(path + ": syntax OK");
}
console.log("GAME SYNTAX CHECK PASSED");
