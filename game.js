import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const host = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9cc8d2);
scene.fog = new THREE.Fog(0x9cc8d2, 45, 190);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, .1, 350);
camera.position.set(0,5.6,10);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe4f7ff,0x657b56,2.0));
const sun = new THREE.DirectionalLight(0xfff0ce,2.2);
sun.position.set(-25,35,15); sun.castShadow=true; scene.add(sun);

const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const roadMat=mat(0x343b3e), lineMat=mat(0xf4e7bd), grassMat=mat(0x63875a), hillMat=mat(0x7d9b70), trunkMat=mat(0x65472f), leafMat=mat(0x315d45), carMat=mat(0xe6a83d);
const road = new THREE.Mesh(new THREE.PlaneGeometry(13,260),roadMat);
road.rotation.x=-Math.PI/2; road.position.set(0,-.04,-105); road.receiveShadow=true; scene.add(road);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400,400),grassMat);
ground.rotation.x=-Math.PI/2; ground.position.y=-.12; scene.add(ground);
for(let x of [-6.2,6.2]){
 const edge=new THREE.Mesh(new THREE.BoxGeometry(.13,.04,260),lineMat);edge.position.set(x,.01,-105);scene.add(edge);
}
const dashes=[];
for(let z=12;z>-240;z-=10){const d=new THREE.Mesh(new THREE.BoxGeometry(.16,.035,4.5),lineMat);d.position.set(0,.015,z);scene.add(d);dashes.push(d)}
for(let i=0;i<18;i++){
 const h= new THREE.Mesh(new THREE.SphereGeometry(1,18,12),hillMat);
 h.scale.set(12+Math.random()*14,4+Math.random()*8,8+Math.random()*12);
 h.position.set((i%2?1:-1)*(22+Math.random()*25),h.scale.y-1,-i*18-15);scene.add(h);
}
const trees=[];
for(let i=0;i<58;i++){
 const side=i%2?1:-1, z=-i*8-10;
 const group=new THREE.Group();
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,2.2,7),trunkMat);trunk.position.y=1.1;trunk.castShadow=true;group.add(trunk);
 const crown=new THREE.Mesh(new THREE.ConeGeometry(1.35,3.2,8),leafMat);crown.position.y=3.1;crown.castShadow=true;group.add(crown);
 group.position.set(side*(10+Math.random()*5),0,z);scene.add(group);trees.push(group);
}
// Detailed starter SUV model (front of car points toward negative Z)
const car=new THREE.Group();
const tireMat=mat(0x171b1d), rimMat=mat(0xb9c5c7,.35), glassMat=new THREE.MeshStandardMaterial({color:0x284653,roughness:.25,metalness:.15});
const darkMat=mat(0x252b2d), lampMat=new THREE.MeshStandardMaterial({color:0xfff0c2,emissive:0xffd77a,emissiveIntensity:1.1});
const tailMat=new THREE.MeshStandardMaterial({color:0xa8201c,emissive:0x5a0805,emissiveIntensity:.55});
const lowerBody=new THREE.Mesh(new THREE.BoxGeometry(1.92,.38,3.55),darkMat);lowerBody.position.y=.58;lowerBody.castShadow=true;car.add(lowerBody);
const body=new THREE.Mesh(new THREE.BoxGeometry(1.88,.68,3.35),carMat);body.position.y=.83;body.castShadow=true;car.add(body);
const hood=new THREE.Mesh(new THREE.BoxGeometry(1.78,.12,1.05),carMat);hood.position.set(0,1.18,-1.05);car.add(hood);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.48,.76,1.72),glassMat);cabin.position.set(0,1.48,.05);cabin.castShadow=true;car.add(cabin);
const roof=new THREE.Mesh(new THREE.BoxGeometry(1.5,.12,1.72),carMat);roof.position.set(0,1.88,.05);car.add(roof);
const frontBumper=new THREE.Mesh(new THREE.BoxGeometry(1.92,.2,.2),darkMat);frontBumper.position.set(0,.52,-1.78);car.add(frontBumper);
const rearBumper=frontBumper.clone();rearBumper.position.z=1.78;car.add(rearBumper);
for(const x of [-.66,.66]){
 const head=new THREE.Mesh(new THREE.BoxGeometry(.42,.2,.08),lampMat);head.position.set(x,.98,-1.72);car.add(head);
 const tail=new THREE.Mesh(new THREE.BoxGeometry(.38,.2,.08),tailMat);tail.position.set(x,.98,1.72);car.add(tail);
 const mirror=new THREE.Mesh(new THREE.BoxGeometry(.2,.16,.28),darkMat);mirror.position.set(x*1.28,1.43,-.42);car.add(mirror);
}
const wheels=[];
for(const x of [-1,1])for(const z of [-1.12,1.12]){
 const pivot=new THREE.Group();pivot.position.set(x,.43,z);car.add(pivot);
 const tire=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.25,20),tireMat);tire.rotation.z=Math.PI/2;tire.castShadow=true;pivot.add(tire);
 const rim=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.265,16),rimMat);rim.rotation.z=Math.PI/2;pivot.add(rim);
 wheels.push({pivot,tire,front:z<0});
}
car.position.set(0,0,4);scene.add(car);
camera.lookAt(0,1,-12);

let speed=0, steer=0, active=false, paused=false, distance=0;
const speedEl=document.querySelector('#speed'), menu=document.querySelector('#menu'), multi=document.querySelector('#multiPanel'), hud=document.querySelector('#hud');
function toast(msg){const t=document.querySelector('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1700)}
function start(){menu.classList.add('hidden');multi.classList.add('hidden');hud.classList.remove('hidden');active=true;paused=false;toast('Your journey begins!')}
document.querySelector('#startBtn').onclick=start;
document.querySelector('#multiBtn').onclick=()=>{menu.classList.add('hidden');multi.classList.remove('hidden')};
document.querySelector('#backMulti').onclick=()=>{multi.classList.add('hidden');menu.classList.remove('hidden')};
document.querySelector('#homeBtn').onclick=()=>{active=false;hud.classList.add('hidden');multi.classList.add('hidden');menu.classList.remove('hidden');speed=0};
document.querySelector('#pauseBtn').onclick=()=>{paused=!paused;document.querySelector('#pauseBtn').textContent=paused?'▶ RESUME':'Ⅱ PAUSE';toast(paused?'Paused':'Back on the road')};

const held={left:false,right:false,gas:false,brake:false};
function bind(id,key){const el=document.querySelector('#'+id);const on=e=>{e.preventDefault();held[key]=true};const off=e=>{e.preventDefault();held[key]=false};el.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,off));}
bind('leftBtn','left');bind('rightBtn','right');bind('gasBtn','gas');bind('brakeBtn','brake');
addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='a')held.left=true;if(e.key==='ArrowRight'||e.key==='d')held.right=true;if(e.key==='ArrowUp'||e.key==='w')held.gas=true;if(e.key==='ArrowDown'||e.key==='s')held.brake=true});
addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='a')held.left=false;if(e.key==='ArrowRight'||e.key==='d')held.right=false;if(e.key==='ArrowUp'||e.key==='w')held.gas=false;if(e.key==='ArrowDown'||e.key==='s')held.brake=false});

const clock=new THREE.Clock();
function loop(){
 requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.04);
 if(active&&!paused){
  // Acceleration, coasting drag and braking
  if(held.gas)speed=Math.min(160,speed+34*dt);
  else speed=Math.max(0,speed-3.8*dt);
  if(held.brake)speed=Math.max(0,speed-72*dt);
  // Left input moves the car left; right input moves it right.
  const target=(held.right?1:0)-(held.left?1:0);
  const steerResponse=1-Math.exp(-dt*7);
  steer=THREE.MathUtils.lerp(steer,target,steerResponse);
  const speedFactor=.25+speed/160;
  car.position.x=THREE.MathUtils.clamp(car.position.x+steer*dt*(1.25+speed*.052),-4.9,4.9);
  car.rotation.y=THREE.MathUtils.lerp(car.rotation.y,-steer*.16*speedFactor,1-Math.exp(-dt*5));
  car.rotation.z=THREE.MathUtils.lerp(car.rotation.z,-steer*.055*speedFactor,1-Math.exp(-dt*6));
  wheels.forEach(w=>{w.tire.rotation.x-=speed*dt*.018;if(w.front)w.pivot.rotation.y=THREE.MathUtils.lerp(w.pivot.rotation.y,-steer*.28,1-Math.exp(-dt*8));});
  const travel=speed*dt*.075;distance+=travel;
  dashes.forEach(d=>{d.position.z+=travel;if(d.position.z>15)d.position.z-=250});
  trees.forEach(t=>{t.position.z+=travel;if(t.position.z>15)t.position.z-=470});
  camera.position.x=THREE.MathUtils.lerp(camera.position.x,car.position.x*.38,dt*2);
  camera.lookAt(car.position.x*.2,1,-12);
 }
 speedEl.innerHTML=`${Math.round(speed)} <small>km/h</small>`;
 renderer.render(scene,camera);
}
loop();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
if('serviceWorker' in navigator && location.protocol!=='file:'){addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
