// VANNDIK balanced mixed-class procedural vehicle model.
// Original geometry generated locally with Three.js; no external model/API dependency.
export function createVehicleModel(THREE, color = "#65e6ed", modelIndex = 0) {
  const root = new THREE.Group();
  const profiles = [
    [1.92,4.55,1.28,1.00, true], [1.96,4.48,1.26,1.02,false],
    [2.00,4.62,1.23,.96,true], [1.94,4.50,1.22,.92,false],
    [2.02,4.60,1.30,1.02,true], [2.04,4.68,1.34,1.08,false],
    [1.90,4.38,1.28,1.04,false], [1.98,4.52,1.30,1.03,true],
    [2.08,4.72,1.38,1.12,false], [2.12,4.86,1.32,.98,false]
  ];
  const [w,L,h,cabinScale,wing] = profiles[Math.abs(modelIndex|0)%profiles.length];
  const paint = new THREE.MeshPhysicalMaterial({color,metalness:.66,roughness:.24,clearcoat:1,clearcoatRoughness:.12});
  const glass = new THREE.MeshPhysicalMaterial({color:0x142c3d,metalness:.18,roughness:.13,clearcoat:1,transparent:true,opacity:.9});
  const rubber = new THREE.MeshStandardMaterial({color:0x090c10,roughness:.92});
  const rim = new THREE.MeshStandardMaterial({color:0xb8c5ce,metalness:.88,roughness:.23});
  const dark = new THREE.MeshStandardMaterial({color:0x18212a,metalness:.42,roughness:.46});
  const carbon = new THREE.MeshStandardMaterial({color:0x10161d,metalness:.5,roughness:.36});
  const chrome = new THREE.MeshStandardMaterial({color:0xaab8c2,metalness:.9,roughness:.2});
  const head = new THREE.MeshStandardMaterial({color:0xeafaff,emissive:0xb9eaff,emissiveIntensity:2.3});
  const tail = new THREE.MeshStandardMaterial({color:0xff251b,emissive:0xff1008,emissiveIntensity:2});
  const add=(geo,material,x,y,z,rx=0,ry=0,rz=0,parent=root)=>{
    const mesh=new THREE.Mesh(geo,material);mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);
    mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
  };
  // Tapered body shell: front of vehicle faces negative Z.
  const shape=new THREE.Shape();
  shape.moveTo(-w*.34,-L*.49);shape.quadraticCurveTo(-w*.51,-L*.47,-w*.5,-L*.34);
  shape.lineTo(-w*.5,L*.34);shape.quadraticCurveTo(-w*.48,L*.49,-w*.31,L*.5);
  shape.lineTo(w*.31,L*.5);shape.quadraticCurveTo(w*.48,L*.49,w*.5,L*.34);
  shape.lineTo(w*.5,-L*.34);shape.quadraticCurveTo(w*.51,-L*.47,w*.34,-L*.49);shape.closePath();
  const shell=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.43,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.10,bevelThickness:.09}),paint);
  shell.rotation.x=-Math.PI/2;shell.position.y=.55;root.add(shell);shell.castShadow=true;shell.receiveShadow=true;
  add(new THREE.BoxGeometry(w*.96,.19,L*.28),paint,0,.83,-L*.31);
  add(new THREE.BoxGeometry(w*.98,.20,L*.23),paint,0,.84,L*.34);
  add(new THREE.BoxGeometry(w*1.08,.12,.42),carbon,0,.42,-L*.49);
  add(new THREE.BoxGeometry(w*1.02,.14,.38),carbon,0,.42,L*.49);
  // Cabin and glazing, sized differently for sports, GT and hypercar silhouettes.
  const cw=w*.70*cabinScale, cl=L*.39;
  const cabinShape=new THREE.Shape();cabinShape.moveTo(-cw*.5,0);cabinShape.lineTo(-cw*.39,.62);
  cabinShape.quadraticCurveTo(0,.78,cw*.39,.62);cabinShape.lineTo(cw*.5,0);cabinShape.closePath();
  const cabin=new THREE.Mesh(new THREE.ExtrudeGeometry(cabinShape,{depth:cl,bevelEnabled:true,bevelSegments:2,bevelSize:.035,bevelThickness:.025}),glass);
  cabin.position.set(0,1.02,-cl*.5);root.add(cabin);cabin.castShadow=true;
  add(new THREE.BoxGeometry(cw*.88,.09,cl*.48,3,2,3),paint,0,1.69,.02);
  for(const x of [-1,1]){
    add(new THREE.BoxGeometry(.065,.53,.075),paint,x*cw*.46,1.38,-cl*.43,-.15,0,0);
    add(new THREE.BoxGeometry(.065,.53,.075),paint,x*cw*.46,1.38,cl*.43,.15,0,0);
    add(new THREE.BoxGeometry(.06,.42,.065),paint,x*cw*.46,1.35,0);
  }
  // Layered side glazing and subtle window seals add believable cabin depth.
  const sideGlass=new THREE.MeshPhysicalMaterial({color:0x102332,metalness:.12,roughness:.19,clearcoat:.85,transparent:true,opacity:.78});
  for(const side of [-1,1]){
    const pane=add(new THREE.BoxGeometry(.018,.37,cl*.72),sideGlass,side*cw*.485,1.36,0,0,0,0);
    add(new THREE.BoxGeometry(.035,.035,cl*.76),carbon,side*cw*.505,1.36,0);
    add(new THREE.BoxGeometry(.035,.035,cl*.76),carbon,side*cw*.505,1.16,0);
    add(new THREE.BoxGeometry(.035,.36,.035),carbon,side*cw*.505,1.34,-cl*.36);
    add(new THREE.BoxGeometry(.035,.36,.035),carbon,side*cw*.505,1.34,cl*.36);
  }
  // Windscreen wipers and roof antenna.
  for(const side of [-1,1])add(new THREE.BoxGeometry(.025,.025,.48),dark,side*.19,1.03,-cl*.49,0,side*.13,0);
  add(new THREE.ConeGeometry(.035,.24,7),carbon,0,1.83,.36,Math.PI,0,0);
  // Dashboard, seats and steering wheel visible through the windows.
  const interior=new THREE.Group();root.add(interior);
  add(new THREE.BoxGeometry(cw*.84,.10,cl*.78),dark,0,1.02,0,0,0,0,interior);
  for(const x of [-.31,.31]){
    add(new THREE.BoxGeometry(.27,.34,.30),carbon,x,1.17,-.12,0,0,0,interior);
    add(new THREE.BoxGeometry(.25,.07,.26),dark,x,1.35,-.12,0,0,0,interior);
  }
  add(new THREE.BoxGeometry(cw*.78,.07,.12),dark,0,1.20,-.43,0,0,0,interior);
  add(new THREE.TorusGeometry(.13,.018,8,20),chrome,-.30,1.20,-.39,Math.PI/2,0,0,interior);
  // Hood creases, side skirts, mirrors and door handles.
  for(const x of [-1,1]){
    add(new THREE.BoxGeometry(.026,.018,L*.28),chrome,x*w*.30,.96,-L*.28);
    add(new THREE.BoxGeometry(.12,.055,L*.55),carbon,x*w*.52,.49,0);
    add(new THREE.BoxGeometry(.16,.12,.24),paint,x*w*.53,1.18,-.52,0,0,x>0?-.16:.16);
    add(new THREE.BoxGeometry(.08,.03,.08),chrome,x*w*.54,1.08,.20);
    add(new THREE.BoxGeometry(.12,.16,.25),carbon,x*w*.43,.69,.60);
  }
  for(let i=0;i<3;i++)add(new THREE.BoxGeometry(.16,.025,.30),dark,(i-1)*.20,.96,-L*.32);
  // Grille, LED lamps, rear light bar and exhaust tips.
  add(new THREE.BoxGeometry(w*.48,.16,.06),dark,0,.66,-L*.505);
  for(let i=0;i<9;i++)add(new THREE.BoxGeometry(.018,.12,.012),chrome,(i-4)*.09,.66,-L*.52);
  for(const x of [-1,1]){
    add(new THREE.BoxGeometry(.42,.12,.07),dark,x*w*.34,.83,-L*.48);
    add(new THREE.BoxGeometry(.35,.045,.035),head,x*w*.34,.85,-L*.50);
    add(new THREE.BoxGeometry(.39,.11,.06),dark,x*w*.34,.78,L*.48);
    add(new THREE.BoxGeometry(.34,.04,.035),tail,x*w*.34,.80,L*.50);
    add(new THREE.CylinderGeometry(.075,.075,.20,14),chrome,x*w*.30,.50,L*.49,Math.PI/2);
  }
  // Rear aero varies by vehicle class.
  if(wing){
    add(new THREE.BoxGeometry(w*1.02,.09,.24),paint,0,1.48,L*.40);
    for(const x of [-1,1])add(new THREE.BoxGeometry(.075,.30,.10),carbon,x*w*.34,1.32,L*.40);
  } else {
    add(new THREE.BoxGeometry(w*.78,.09,.22),paint,0,1.12,L*.43);
  }
  // Four complete wheel assemblies with brake discs, calipers and multi-spoke rims.
  const wheelGroups=[],spokes=[];
  for(const x of [-1,1])for(const z of [-L*.29,L*.29]){
    const wheel=new THREE.Group();wheel.position.set(x*(w*.515),.49,z);root.add(wheel);wheelGroups.push(wheel);
    const cyl=(radius,width,material,segments=28)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,width,segments),material);m.rotation.z=Math.PI/2;m.castShadow=true;m.receiveShadow=true;wheel.add(m);return m;};
    cyl(.405,.29,rubber,32);cyl(.292,.305,dark,28);cyl(.255,.31,rim,28);
    cyl(.19,.316,chrome,24);
    const disc=cyl(.225,.32,new THREE.MeshStandardMaterial({color:0x65717a,metalness:.82,roughness:.32}),32);
    // Ventilated rotor face, hub fasteners and realistic sidewall rings.
    const rotorMat=new THREE.MeshStandardMaterial({color:0x737d84,metalness:.86,roughness:.29});
    for(let k=0;k<12;k++){
      const a=k*Math.PI/6;
      const vent=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.012,8),dark);
      vent.rotation.z=Math.PI/2;vent.position.set(.168,Math.sin(a)*.176,Math.cos(a)*.176);wheel.add(vent);
    }
    for(let k=0;k<5;k++){
      const a=k*Math.PI*2/5;
      const bolt=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.018,8),chrome);
      bolt.rotation.z=Math.PI/2;bolt.position.set(.178,Math.sin(a)*.095,Math.cos(a)*.095);wheel.add(bolt);
    }
    const sidewall=new THREE.Mesh(new THREE.TorusGeometry(.345,.012,6,36),rubber);
    sidewall.position.x=.151;sidewall.rotation.y=Math.PI/2;wheel.add(sidewall);
    const caliper=new THREE.Mesh(new THREE.BoxGeometry(.11,.20,.12),new THREE.MeshStandardMaterial({color:0xb53b32,metalness:.45,roughness:.4}));
    caliper.position.set(.17,.04,.20);wheel.add(caliper);
    for(let k=0;k<10;k++){
      const a=k*Math.PI/5;
      const spoke=new THREE.Mesh(new THREE.BoxGeometry(.035,.245,.035),rim);
      spoke.position.set(.165,Math.sin(a)*.12,Math.cos(a)*.12);spoke.rotation.x=a;wheel.add(spoke);spokes.push(spoke);
    }
    cyl(.075,.33,chrome,18);
    const treadMat=new THREE.MeshStandardMaterial({color:0x252a30,roughness:1});
    for(let k=0;k<18;k++){
      const a=k*Math.PI/9;
      const tread=new THREE.Mesh(new THREE.BoxGeometry(.012,.018,.22),treadMat);
      tread.position.set(0,Math.sin(a)*.398,Math.cos(a)*.398);tread.rotation.x=a;wheel.add(tread);
    }
    // Rounded wheel arch lips follow the tyre radius.
    const arch=add(new THREE.TorusGeometry(.48,.055,8,32,Math.PI),paint,x,.63,z);
    arch.rotation.y=Math.PI/2;arch.scale.set(1.03,1,.9);
  }
  // Rear diffuser channels, exhaust surrounds and aerodynamic undertray.
  add(new THREE.BoxGeometry(w*.82,.08,L*.72),carbon,0,.34,0);
  for(const x of [-1,-.5,0,.5,1]){
    const fin=new THREE.Mesh(new THREE.BoxGeometry(.045,.16,.62),carbon);
    fin.position.set(x*w*.39,.34,L*.43);root.add(fin);
  }
  for(const x of [-1,1]){
    add(new THREE.TorusGeometry(.09,.018,8,16),dark,x*w*.30,.50,L*.505,Math.PI/2,0,0);
  }
  // Ground-facing diffuser details and front splitter fins.
  for(let i=0;i<5;i++)add(new THREE.BoxGeometry(.045,.12,.30),carbon,(i-2)*.28,.34,L*.45);
  root.userData.paint=paint;root.userData.rimMaterial=rim;root.userData.spokes=spokes;root.userData.wheelGroups=wheelGroups;
  root.userData.suspensionParts=root.children.filter(o=>o.isMesh);
  root.userData.modelClass=wing?"track/supercar":"road/GT";
  return root;
}
