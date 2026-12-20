import { readFile } from "node:fs/promises";
const files={levels:"levels/levels.json",cars:"catalog/cars.json",drivers:"catalog/drivers.json",helmets:"catalog/helmets.json",costumes:"catalog/costumes.json",wheels:"catalog/wheels.json",parts:"catalog/parts.json",audio:"catalog/audio.json"};
const required={levels:["id","number","name","championship","timeOfDay","layout","challenge","obstacles","traffic","rewards"],cars:["id","name","category","model","unlock","stats"],drivers:["id","name","model","unlock"],helmets:["id","name","model","unlock"],costumes:["id","name","model","unlock"],wheels:["id","name","model","unlock"],parts:["id","name","category","price","unlock"],audio:["id","label","default","min","max"]};
const catalogs={};
for(const [name,path] of Object.entries(files)){
 const data=JSON.parse(await readFile(path,"utf8")),items=Array.isArray(data)?data:data.items;
 if(!Array.isArray(items))throw new Error(path+": expected items array");
 const ids=new Set();
 for(const [index,item] of items.entries()){
  for(const key of required[name])if(item[key]==null)throw new Error(path+": item "+index+" missing "+key);
  if(!item.id||ids.has(item.id))throw new Error(path+": missing or duplicate id "+item.id);ids.add(item.id);
  if(name==="levels"){
   const points=item.layout.controlPoints;
   if(!Array.isArray(points)||points.length<8)throw new Error(item.id+": needs at least 8 track points");
   if(!Array.isArray(item.layout.elevationProfile)||item.layout.elevationProfile.length!==points.length||item.layout.elevationProfile.some(v=>!Number.isFinite(v)))throw new Error(item.id+": invalid elevation profile");
   for(const point of points)if(!Array.isArray(point)||point.length!==2||point.some(v=>!Number.isFinite(v)||v<0||v>1))throw new Error(item.id+": invalid normalized control point");
   if(!Number.isFinite(item.challenge.targetSeconds)||item.challenge.laps<1||!Number.isFinite(item.layout.lengthMeters)||item.layout.lengthMeters<500)throw new Error(item.id+": invalid challenge or circuit length");
   if(!Array.isArray(item.obstacles)||!item.obstacles.length||item.obstacles.some(h=>!Number.isFinite(h.progress)||h.progress<0||h.progress>1||![-1,0,1].includes(h.lane)))throw new Error(item.id+": invalid hazard configuration");
   if(!Number.isFinite(item.traffic.vehicles)||item.traffic.vehicles<0||item.traffic.vehicles>8)throw new Error(item.id+": invalid traffic configuration");
  }
  if(["cars","drivers","helmets","costumes","wheels"].includes(name)&&!item.model.startsWith("/assets/"))throw new Error(item.id+": model must be under /assets/");
  if(name==="cars"&&Object.values(item.stats).some(v=>!Number.isFinite(v)||v<=0))throw new Error(item.id+": invalid vehicle stats");
  if(name==="parts"&&Object.values(item.effects||{}).some(v=>!Number.isFinite(v)||v<=0))throw new Error(item.id+": invalid tuning effect");
  if(name==="audio"&&(item.default<0||item.default>1||item.min<0||item.max>1||item.min>item.max))throw new Error(item.id+": invalid audio range");
 }
 catalogs[name]=items;
}
if(catalogs.levels.length!==30)throw new Error("Expected exactly 30 levels; got "+catalogs.levels.length);
const layouts=new Set(catalogs.levels.map(x=>JSON.stringify(x.layout.controlPoints)));
if(layouts.size!==30)throw new Error("Every level must have unique circuit geometry");
if(catalogs.cars.length<10)throw new Error("Expected at least 10 cars");
console.log("CONTENT VALIDATION PASSED");for(const [name,items] of Object.entries(catalogs))console.log(name+": "+items.length);console.log("unique circuit layouts: "+layouts.size);