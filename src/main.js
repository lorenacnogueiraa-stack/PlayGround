import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160/build/three.module.js';

const canvas=document.querySelector('#game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.toneMapping=THREE.ACESFilfilmicToneMapping; renderer.toneMappingExposure=1.15;
renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x070b14); scene.fog=new THREE.FogExp2(0x070b14,.012);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,1000); camera.position.set(0,3.2,9);

scene.add(new THREE.HemisphereLight(0x92baff,0x182238,1.4));
const sun=new THREE.DirectionalLight(0xffc9a5,2.4); sun.position.set(-20,30,20); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const road=new THREE.Group(); scene.add(road);
const roadGeo=new THREE.BoxGeometry(16,.12,400);
const roadMat=new THREE.MeshStandardMaterial({color:0x111827,roughness:.42,metalness:.65});
const roadMesh=new THREE.Mesh(roadGeo,roadMat); roadMesh.position.z=-180; roadMesh.receiveShadow=true; road.add(roadMesh);

function laneLine(x,z,side=1){const g=new THREE.BoxGeometry(.08,.025,3.8);const m=new THREE.MeshStandardMaterial({color:side>0?0x32a8d8:0xc72b58,emissive:side>0?0x126a8a:0x74142f,emissiveIntensity:2});for(let i=0;i<55;i++){const p=new THREE.Mesh(g,m);p.position.set(x,.09,z-i*7.4);road.add(p)}}
laneLine(-5.35,-50); laneLine(5.35,-50,-1);

function barrier(x,z){const g=new THREE.Group();const rail=new THREE.Mesh(new THREE.BoxGeometry(.22,1.2,400),new THREE.MeshStandardMaterial({color:0x263449,metalness:.8,roughness:.22}));rail.position.set(x,.55,z-180);rail.castShadow=true;g.add(rail);for(let i=0;i<55;i++){const light=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,1.8),new THREE.MeshBasicMaterial({color:x<0?0xff336d:0x47d7ff}));light.position.set(x+(x<0?.12:-.12),.95,z-i*7.4);g.add(light)}road.add(g)}
barrier(-8,-40); barrier(8,-40);

// Buildings and distant skyline
const city=new THREE.Group(); scene.add(city);
for(let i=0;i<80;i++){
 const side=i%2?1:-1; const w=3+Math.random()*5, h=4+Math.random()*18, d=3+Math.random()*8;
 const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:0x111726,roughness:.7,metalness:.25}));
 b.position.set(side*(12+Math.random()*14),h/2,-i*5-Math.random()*4); city.add(b);
 const edge=new THREE.Mesh(new THREE.BoxGeometry(w+.05,.08,d+.05),new THREE.MeshBasicMaterial({color:i%3?0x16829b:0x8f3158}));edge.position.set(b.position.x,h,b.position.z);city.add(edge);
}

// Player hover bike
const player=new THREE.Group(); scene.add(player); player.position.set(0,.8,4);
const hull=new THREE.Mesh(new THREE.CapsuleGeometry(.55,1.8,6,10),new THREE.MeshStandardMaterial({color:0x9ba7b7,metalness:.9,roughness:.18}));hull.rotation.x=Math.PI/2;hull.scale.set(.9,.7,1.15);hull.castShadow=true;player.add(hull);
const canopy=new THREE.Mesh(new THREE.SphereGeometry(.48,20,12,0,Math.PI*2,0,Math.PI*.55),new THREE.MeshPhysicalMaterial({color:0x101a28,metalness:.75,roughness:.08,clearcoat:1,transparent:true,opacity:.92}));canopy.position.set(0,.5,-.15);player.add(canopy);
const glowMat=new THREE.MeshBasicMaterial({color:0xff336d});for(const x of [-.75,.75]){const engine=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,.8,12),glowMat);engine.rotation.x=Math.PI/2;engine.position.set(x,-.1,.55);player.add(engine)}

// Gates and portal
const gates=[];
for(let i=0;i<12;i++){
 const g=new THREE.Group(); const x=(Math.random()-.5)*9; g.position.set(x,0,-18-i*20);
 const ringMat=new THREE.MeshStandardMaterial({color:0x26344d,emissive:i%3===0?0x5e1028:0x113c55,emissiveIntensity:.8,metalness:.7,roughness:.25});
 for(const side of [-1,1]){const post=new THREE.Mesh(new THREE.BoxGeometry(.25,5,.25),ringMat);post.position.set(side*5.1,2.5,0);g.add(post)}
 const top=new THREE.Mesh(new THREE.BoxGeometry(10.45,.25,.25),ringMat);top.position.y=5;g.add(top);
 const field=new THREE.Mesh(new THREE.PlaneGeometry(9.8,4.6),new THREE.MeshBasicMaterial({color:i%3===0?0xff336d:0x36c5ec,transparent:true,opacity:.12,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));field.position.y=2.5;g.add(field);
 g.userData={passed:false,x}; gates.push(g);scene.add(g);
}
const portal=new THREE.Group();portal.position.set(0,0,-258);scene.add(portal);
for(let r=4;r<7;r+=.7){const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.12,8,64),new THREE.MeshBasicMaterial({color:r<5?0xff336d:0x67dff5,transparent:true,opacity:.8}));ring.position.y=4.5;portal.add(ring)}

let keys={},playing=false,finished=false,score=0,energy=100,checkpoint=0;
addEventListener('keydown',e=>{keys[e.key.toLower]=true;if(e.key.toLower==='r')reset()});addEventListener('keyup',e=>keys[e.key.toLower]=false);
canvas.addEventListener('pointermove',e=>{if(!playing)return;keys.mx=(e.clientX/innerWidth-.5)*2});

document.querySelector('#play').onclick=()=>{document.querySelector('#start').classList.add('hidden');playing=true};
document.querySelector('#again').onclick=reset;
function reset(){location.reload()}
function toast(text){const t=document.querySelector('#toast');t.textContent=text;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),900)}

const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.033);const t=clock.elapsedTime;
 if(playing&&!finished){
  const turbo=keys.shift&&energy>2; const speed=turbo?24:14;
  if(turbo)energy-=30*dt;else energy=Math.min(100,energy+12*dt);
  let mx=0;if(keys.a||keys.arrowleft)mx-=1;if(keys.d||keys.arrowright)mx+=1;if(keys.mx!==undefined)mx=keys.mx*.55;
  player.position.x+=mx*11*dt;player.position.x=Math.max(-7.2,Math.min(7.2,player.position.x));
  player.position.z-=speed*dt; player.rotation.z+=((-mx*.22)-player.rotation.z)*6*dt; player.rotation.x+=((turbo?-.12:0)-player.rotation.x)*6*dt;
  camera.position.x+=(player.position.x*.35-camera.position.x)*3*dt;camera.position.y+=(3.2+turbo*.2-camera.position.y)*4*dt;camera.position.z=player.position.z+10;
  camera.lookAt(player.position.x*.35,1.5,player.position.z-12);
  road.position.z=0; city.position.z=0;
  document.querySelector('#speedlines').style.opacity=turbo?.45:0;
  document.querySelector('#speed').textContent=Math.round(energy); document.querySelector('#score').textContent=String(Math.floor(score)).padStart(4,'0');
  score+=speed*dt*10;
  const progress=Math.max(0,Math.min(100,(4-player.position.z)/262*100));document.querySelector('#progress').style.width=progress+'%';
  for(let i=0;i<gates.length;i++){const g=gates[i];if(!g.userData.passed&&g.position.z>player.position.z-1&&g.position.z<player.position.z+1){g.userData.passed=true;if(Math.abs(player.position.x-g.userData.x)<4.5){score+=250;toast('CHECKPOINT');checkpoint=i+1}else{score-=100;toast('ENERGIA PERDIDA');energy-=12}}}
  if(player.position.z<-256){finished=true;playing=false;document.querySelector('#finalScore').textContent='PONTUAÇÃO '+String(Math.floor(score)).padStart(4,'0');document.querySelector('#finish').classList.remove('hidden')}
 }
 const sunPulse=.8+Math.sin(t*2)*.12;city.children.forEach((o,i)=>{if(o.material&&o.material.emissive)o.material.emissiveIntensity=sunPulse});
 player.position.y=.8+(!playing?0:Math.sin(t*4)*.04);
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
