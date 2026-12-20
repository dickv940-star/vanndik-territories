import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js";
const host=document.getElementById("vt-avatar-view");if(!host)throw new Error("Driver preview mount missing");
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(host.clientWidth,host.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;host.append(renderer.domElement);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,host.clientWidth/host.clientHeight,.1,50);camera.position.set(0,1.55,5.6);
scene.add(new THREE.HemisphereLight(0xc7e7ff,0x172333,2));const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(2,4,3);scene.add(key);
const floor=new THREE.Mesh(new THREE.CircleGeometry(2.2,48),new THREE.MeshStandardMaterial({color:0x142333,roughness:.8}));floor.rotation.x=-Math.PI/2;floor.position.y=-.03;scene.add(floor);
const loader=new GLTFLoader();let avatar=null,driverModel=null,helmetModel=null,costumeModel=null,catalogs=null,loadout={driver:"driver-vanndik-candidate-01",helmet:"helmet-carbon-black",costume:"costume-rookie-suit"},busy=false;try{loadout={driver:JSON.parse(localStorage.getItem("vt_driver")||"\\\"driver-vanndik-candidate-01\\\""),helmet:JSON.parse(localStorage.getItem("vt_helmet")||"\\\"helmet-carbon-black\\\""),costume:JSON.parse(localStorage.getItem("vt_costume")||"\\\"costume-rookie-suit\\\"")}}catch{}
const material=(color,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness:.65,metalness});
function suitColor(id){if(id.includes("red"))return 0x9c2430;if(id.includes("blue"))return 0x234c83;if(id.includes("white"))return 0xc7d0d8;if(id.includes("stealth")||id.includes("black"))return 0x171e28;return 0x1c5360}
function helmetColor(id){if(id.includes("red"))return 0xb52b32;if(id.includes("white")||id.includes("arctic"))return 0xdce5ed;if(id.includes("gold"))return 0xa77c28;if(id.includes("blue"))return 0x1d4c82;if(id.includes("cyan"))return 0x22aab8;return 0x151d29}
function fallbackAvatar(){
 const root=new THREE.Group(),suit=material(suitColor(loadout.costume)),skin=material(0x9a735e),helmet=material(helmetColor(loadout.helmet),.25),visor=material(0x0b1b2b,.35);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.31,.62,5,10),suit);torso.position.y=1.03;root.add(torso);
 const pelvis=new THREE.Mesh(new THREE.BoxGeometry(.5,.28,.28),suit);pelvis.position.y=.59;root.add(pelvis);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.19,16,12),skin);head.position.y=1.53;root.add(head);
 const helmetShell=new THREE.Mesh(new THREE.SphereGeometry(.235,20,14,0,Math.PI*2,0,Math.PI*.72),helmet);helmetShell.position.set(0,1.58,0);root.add(helmetShell);
 const visorMesh=new THREE.Mesh(new THREE.SphereGeometry(.21,16,10,0,Math.PI*2,Math.PI*.28,Math.PI*.3),visor);visorMesh.position.set(0,1.58,-.055);root.add(visorMesh);
 for(const x of [-.43,.43]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.53,4,8),suit);arm.position.set(x,1.04,-.015);arm.rotation.z=x>0?-.13:.13;root.add(arm);const glove=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),material(0x111820));glove.position.set(x*1.08,.72,-.02);root.add(glove);}
 for(const x of [-.16,.16]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.62,4,8),suit);leg.position.set(x,.27,0);root.add(leg);const boot=new THREE.Mesh(new THREE.BoxGeometry(.22,.13,.38),material(0x111820));boot.position.set(x,.07,-.07);root.add(boot);}
 return root;
}
function normalize(model,height){const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3()),scale=height/Math.max(size.y,.01);model.scale.setScalar(scale);model.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);return model}
async function loadAsset(path,height){if(!path)return null;const url=new URL(path.replace(/^\/+/, ""),document.baseURI).href;const gltf=await loader.loadAsync(url);return normalize(gltf.scene,height)}
function replaceAvatar(root){if(avatar)scene.remove(avatar);avatar=root;scene.add(root)}
async function update(){
 if(busy||!catalogs)return;busy=true;
 try{
  const d=catalogs.drivers.find(x=>x.id===loadout.driver),h=catalogs.helmets.find(x=>x.id===loadout.helmet),c=catalogs.costumes.find(x=>x.id===loadout.costume);
  let base=null;try{base=await loadAsset(d?.model,1.8)}catch{}
  if(!base)base=fallbackAvatar();
  if(costumeModel){base.remove(costumeModel);costumeModel=null}
  if(helmetModel){base.remove(helmetModel);helmetModel=null}
  try{if(c?.model)costumeModel=await loadAsset(c.model,1.72)}catch{}
  if(costumeModel)base.add(costumeModel);
  try{if(h?.model)helmetModel=await loadAsset(h.model,.42)}catch{}
  if(helmetModel){helmetModel.position.y=1.55;base.add(helmetModel)}
  replaceAvatar(base);
 }finally{busy=false}
}
window.addEventListener("vanndik-catalogs-ready",()=>{catalogs=window.__vanndikCatalogs;update()});
window.addEventListener("vanndik-loadout-change",e=>{loadout={...loadout,...e.detail};update()});if(window.__vanndikCatalogs){catalogs=window.__vanndikCatalogs;update()}
new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix()}).observe(host);
function frame(){if(avatar)avatar.rotation.y=Math.sin(performance.now()*.00045)*.18;renderer.render(scene,camera);requestAnimationFrame(frame)}frame();
