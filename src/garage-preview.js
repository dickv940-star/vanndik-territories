import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js";
const host=document.getElementById("vt-car-preview");if(!host)throw new Error("Garage preview mount missing");
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));renderer.setSize(host.clientWidth,host.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;host.append(renderer.domElement);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,host.clientWidth/host.clientHeight,.1,60);camera.position.set(5,3.2,6.5);camera.lookAt(0,.7,0);
scene.add(new THREE.HemisphereLight(0xd7efff,0x172332,2));const key=new THREE.DirectionalLight(0xffffff,2.4);key.position.set(3,6,4);scene.add(key);
const floor=new THREE.Mesh(new THREE.CircleGeometry(5,48),new THREE.MeshStandardMaterial({color:0x132535,roughness:.8}));floor.rotation.x=-Math.PI/2;floor.position.y=-.08;scene.add(floor);
const loader=new GLTFLoader();let current=null,paintMaterial=null,loadedMaterials=[],catalogs=null,selected=null,paint="#65e6ed",wheel="wheel-forged-5-spoke",busy=false,lastId="";
const mat=(color,metalness=0,roughness=.5)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
function fallbackCar(item){
 const root=new THREE.Group(),body=mat(paint,.62,.24),glass=mat(0x142b3d,.3,.16),rubber=mat(0x080b10),rim=mat(0xb6c4cf,.8,.24),dark=mat(0x18232e,.45);
 const variant=Number(item?.modelVariant||0),width=variant===8?1.12:variant===9?1.08:1,length=variant===9?4.8:variant===3?4.5:4.1;
 const lower=new THREE.Mesh(new THREE.BoxGeometry(width,.48,length),body);lower.position.y=.58;root.add(lower);
 const hood=new THREE.Mesh(new THREE.BoxGeometry(width*.92,.18,length*.34),body);hood.position.set(0,.85,-length*.31);root.add(hood);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(width*.68,.55,length*.38),glass);cabin.position.set(0,1.02,.02);root.add(cabin);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(width*.63,.1,length*.24),body);roof.position.set(0,1.31,.03);root.add(roof);
 for(const x of [-width*.54,width*.54])for(const z of [-length*.29,length*.29]){
  const tire=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.24,20),rubber);tire.rotation.z=Math.PI/2;tire.position.set(x,.42,z);root.add(tire);
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.255,20),rim);wheel.rotation.z=Math.PI/2;wheel.position.set(x*1.01,.42,z);root.add(wheel);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.27,12),dark);hub.rotation.z=Math.PI/2;hub.position.set(x*1.02,.42,z);root.add(hub);
 }
 const spoiler=new THREE.Mesh(new THREE.BoxGeometry(width*1.05,.08,.25),dark);spoiler.position.set(0,1.1,length*.43);root.add(spoiler);
 root.userData.paint=body;root.userData.rim=rim;return root;
}
function resolve(path){return new URL(path.replace(/^\/+/, ""),document.baseURI).href}
async function update(detail={}){
 if(busy||!catalogs)return;busy=true;
 try{
  selected=detail.car||selected||catalogs.cars.find(x=>x.id===document.getElementById("vt-car")?.value)||catalogs.cars[0];
  paint=detail.paint||localStorage.getItem("vt_car_paint")||paint;wheel=detail.wheels||wheel;
  let model=null;
  if(selected?.model){try{const gltf=await loader.loadAsync(resolve(selected.model));model=gltf.scene;const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3()),scale=4.4/Math.max(size.x,size.z,.1);model.scale.setScalar(scale);model.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);loadedMaterials=[];model.traverse(o=>{if(o.isMesh){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(/body|paint|shell/i.test(m.name||""))loadedMaterials.push(m)})}})}catch{model=null}}
  if(!model)model=fallbackCar(selected);
  if(current)scene.remove(current);current=model;scene.add(current);
  if(current.userData.paint)current.userData.paint.color.set(paint);loadedMaterials.forEach(m=>m.color?.set(paint));
  const wheelColors={"wheel-forged-5-spoke":0xb6c4cf,"wheel-split-7-spoke":0x8c9eac,"wheel-aero-disc":0x293642,"wheel-deep-dish":0xb58a4c,"wheel-track-multi-spoke":0xd0d6db,"wheel-carbon-turbine":0x303b46};
  if(current.userData.rim)current.userData.rim.color.setHex(wheelColors[wheel]||0xb6c4cf);
 }finally{busy=false}
}
window.addEventListener("vanndik-catalogs-ready",()=>{catalogs=window.__vanndikCatalogs;update()});
window.addEventListener("vanndik-car-change",e=>update(e.detail));
window.addEventListener("vanndik-paint-change",e=>{paint=e.detail.color;if(current?.userData.paint)current.userData.paint.color.set(paint);loadedMaterials.forEach(m=>m.color?.set(paint))});
if(window.__vanndikCatalogs){catalogs=window.__vanndikCatalogs;update({paint:localStorage.getItem("vt_car_paint"),wheels:JSON.parse(localStorage.getItem("vt_wheels")||"null")})}
new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix()}).observe(host);
function frame(){if(host.getClientRects().length){if(current)current.rotation.y+=.003;renderer.render(scene,camera)}requestAnimationFrame(frame)}frame();
