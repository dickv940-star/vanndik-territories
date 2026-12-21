// VANNDIK TERRITORIES content registry. Static JSON catalogs keep content separate from gameplay.
const CATALOGS = {
  levels: "./levels/levels.json",
  customCircuits: "./catalog/custom-circuits.json",
  cars: "./catalog/cars.json",
  drivers: "./catalog/drivers.json",
  helmets: "./catalog/helmets.json",
  costumes: "./catalog/costumes.json",
  wheels: "./catalog/wheels.json",
  parts: "./catalog/parts.json",
  audio: "./catalog/audio.json"
};
const required = {
  levels: ["id","number","name","championship","timeOfDay","layout","challenge"],
  customCircuits: ["id","number","name","championship","timeOfDay","layout","challenge"],
  cars: ["id","name","category","model","unlock","stats"],
  drivers: ["id","name","model","unlock"],
  helmets: ["id","name","model","unlock"],
  costumes: ["id","name","model","unlock"],
  wheels: ["id","name","model","unlock"],
  parts: ["id","name","category","price","unlock"],
  audio: ["id","label","default","min","max"]
};
export async function loadCatalog(name, fetcher = fetch) {
  if (!Object.hasOwn(CATALOGS, name)) throw new Error("Unknown catalog: " + name);
  const response = await fetcher(CATALOGS[name], { cache: "no-cache" });
  if (!response.ok) throw new Error("Catalog load failed (" + name + "): HTTP " + response.status);
  const data = await response.json();
  const items = Array.isArray(data) ? data : data.items;
  if (!Array.isArray(items)) throw new Error("Catalog must contain an items array: " + name);
  const seen = new Set();
  for (const item of items) {
    for (const key of required[name]) if (item[key] === undefined || item[key] === null) throw new Error(name + " item missing " + key);
    if (seen.has(item.id)) throw new Error("Duplicate " + name + " id: " + item.id);
    seen.add(item.id);
    if (name === "levels" && (!Array.isArray(item.layout.controlPoints) || item.layout.controlPoints.length < 8)) throw new Error("Invalid circuit geometry: " + item.id);
    if (["cars","drivers","helmets","costumes","wheels"].includes(name) && !validateAssetPath(item.model)) throw new Error("Invalid model asset path: " + item.id);
  }
  return items;
}
export async function loadAllCatalogs() {
  const names = Object.keys(CATALOGS);
  const entries = await Promise.all(names.map(async name => [name, await loadCatalog(name)]));
  return Object.fromEntries(entries);
}
export function validateAssetPath(path) {
  return typeof path === "string" && path.startsWith("/assets/") && !path.includes("..") && /\.(glb|gltf|webp|png|jpg|jpeg|mp3|ogg|wav)$/i.test(path);
}
