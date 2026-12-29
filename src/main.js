import * as THREE from '../node_modules/three/build/three.module.js';

const canvas = document.querySelector('#game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090d18);
scene.fog = new THREE.FogExp2(0x090d18, 0.009);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 700);
camera.position.set(0, 3.5, 10);

scene.add(new THREE.HemisphereLight(0xb4c7ff, 0x171822, 1.15));
const sun = new THREE.DirectionalLight(0xffd3ae, 2.6);
sun.position.set(-18, 32, 18);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -25; sun.shadow.camera.right = 25;
sun.shadow.camera.top = 25; sun.shadow.camera.bottom = -25;
sun.shadow.camera.far = 100;
scene.add(sun);

// Road, shoulders and reflective lane marks
const world = new THREE.Group();
scene.add(world);
const roadGeo = new THREE.PlaneGeometry(18, 520, 18, 520);
const roadMat = new THREE.MeshStandardMaterial({ color: 0x171a20, roughness: 0.72, metalness: 0.18 });
const road = new THREE.Mesh(roadGeo, roadMat);
road.rotation.x = -Math.PI / 2;
road.position.set(0, 0, -220);
road.receiveShadow = true;
world.add(road);

const shoulderMat = new THREE.MeshStandardMaterial({ color: 0x4a4e55, roughness: 0.9 });
for (const side of [-1, 1]) {
  const shoulder = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 520), shoulderMat);
  shoulder.rotation.x = -Math.PI / 2;
  shoulder.position.set(side * 10.6, 0.01, -220);
  world.add(shoulder);
}

for (const x of [-5.35, 5.35]) {
  for (let z = 20; z > -500; z -= 7.4) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.075, 0.018, 3.8),
      new THREE.MeshStandardMaterial({
        color: x < 0 ? 0xcfd5dc : 0xf2f3f5,
        emissive: x < 0 ? 0x293746 : 0x3b4149,
        emissiveIntensity: 0.24,
        roughness: 0.35
      })
    );
    line.position.set(x, 0.025, z);
    world.add(line);
  }
}

function makeBarrier(side) {
  const g = new THREE.Group();
  const railMat = new THREE.MeshStandardMaterial({ color: 0x69717d, metalness: 0.82, roughness: 0.25 });
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.65, 520), railMat);
  rail.position.set(side * 9, 0.5, -220);
  rail.castShadow = true;
  g.add(rail);
  for (let z = 15; z > -500; z -= 8) {
    const lamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.11, 1.7),
      new THREE.MeshBasicMaterial({ color: side < 0 ? 0xff4f7d : 0x67d6ff })
    );
    lamp.position.set(side * 8.84, 0.82, z);
    g.add(lamp);
  }
  world.add(g);
}
makeBarrier(-1); makeBarrier(1);

// Layered skyline and roadside structures
const city = new THREE.Group();
scene.add(city);
for (let i = 0; i < 90; i++) {
  const side = i % 2 ? 1 : -1;
  const w = 3.2 + Math.random() * 5;
  const h = 5 + Math.random() * 20;
  const d = 4 + Math.random() * 7;
  const building = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: i % 4 ? 0x151925 : 0x1b202d, roughness: 0.62, metalness: 0.32 })
  );
  building.position.set(side * (14 + Math.random() * 15), h / 2, 20 - i * 6.5);
  building.castShadow = true;
  building.receiveShadow = true;
  city.add(building);

  const edge = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.06, 0.055, d + 0.06),
    new THREE.MeshBasicMaterial({ color: i % 5 ? 0x4c86a1 : 0xa84d68 })
  );
  edge.position.set(building.position.x, h - 0.1, building.position.z);
  city.add(edge);
}

// Player vehicle
const player = new THREE.Group();
scene.add(player);
player.position.set(0, 0.75, 4);
const hullMat = new THREE.MeshPhysicalMaterial({ color: 0x8f9aaa, metalness: 0.88, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12 });
const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.8, 8, 16), hullMat);
hull.rotation.x = Math.PI / 2;
hull.scale.set(0.92, 0.72, 1.12);
hull.castShadow = true;
player.add(hull);
const canopy = new THREE.Mesh(
  new THREE.SphereGeometry(0.48, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
  new THREE.MeshPhysicalMaterial({ color: 0x182a3a, metalness: 0.7, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.88 })
);
canopy.position.set(0, 0.5, -0.15);
player.add(canopy);
for (const x of [-0.78, 0.78]) {
  const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 0.85, 16), new THREE.MeshStandardMaterial({ color: 0x3b4654, metalness: 0.9, roughness: 0.18 }));
  engine.rotation.x = Math.PI / 2;
  engine.position.set(x, -0.1, 0.55);
  player.add(engine);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.7, 12), new THREE.MeshBasicMaterial({ color: 0x63d9ff, transparent: true, opacity: 0.85 }));
  flame.rotation.x = -Math.PI / 2;
  flame.position.set(x, -0.1, 1.17);
  flame.name = 'flame';
  player.add(flame);
}

// Gates and finish portal
const gates = [];
for (let i = 0; i < 12; i++) {
  const g = new THREE.Group();
  const x = (Math.random() - 0.5) * 10;
  g.position.set(x, 0, -18 - i * 20);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x343e4d, emissive: i % 3 === 0 ? 0x8b1d43 : 0x1d6a86, emissiveIntensity: 0.7, metalness: 0.75, roughness: 0.24 });
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.3, 0.28), ringMat);
    post.position.set(side * 5.15, 2.65, 0); post.castShadow = true; g.add(post);
  }
  const top = new THREE.Mesh(new THREE.BoxGeometry(10.55, 0.28, 0.28), ringMat); top.position.y = 5.2; g.add(top);
  const field = new THREE.Mesh(new THREE.PlaneGeometry(9.85, 4.75), new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xff4f7d : 0x56caee, transparent: true, opacity: 0.09, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  field.position.y = 2.55; g.add(field);
  g.userData = { passed: false, x };
  gates.push(g); scene.add(g);
}
const portal = new THREE.Group(); portal.position.set(0, 0, -258); scene.add(portal);
for (let r = 4; r < 7; r += 0.7) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.09, 8, 64), new THREE.MeshBasicMaterial({ color: r < 5 ? 0xff4f7d : 0x67dff5, transparent: true, opacity: 0.78 }));
  ring.position.y = 4.5; portal.add(ring);
}

let keys = {}, playing = false, finished = false, score = 0, energy = 100;
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if (e.key.toLowerCase() === 'r') reset(); });
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
canvas.addEventListener('pointermove', e => { if (playing) keys.mx = (e.clientX / innerWidth - 0.5) * 2; });
document.querySelector('#play').onclick = () => { document.querySelector('#start').classList.add('hidden'); playing = true; };
document.querySelector('#again').onclick = reset;
function reset() { location.reload(); }
function toast(text) { const t = document.querySelector('#toast'); t.textContent = text; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 900); }

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.033);
  const t = clock.elapsedTime;
  if (playing && !finished) {
    const turbo = (keys.shift || keys.shiftleft || keys.shiftright) && energy > 2;
    const speed = turbo ? 24 : 14;
    energy = turbo ? Math.max(0, energy - 30 * dt) : Math.min(100, energy + 12 * dt);
    let mx = 0;
    if (keys.a || keys.arrowleft) mx -= 1;
    if (keys.d || keys.arrowright) mx += 1;
    if (keys.mx !== undefined) mx = mx || keys.mx * 0.55;
    player.position.x += mx * 11 * dt;
    player.position.x = Math.max(-7.2, Math.min(7.2, player.position.x));
    player.position.z -= speed * dt;
    player.rotation.z += ((-mx * 0.22) - player.rotation.z) * 6 * dt;
    player.rotation.x += ((turbo ? -0.12 : 0) - player.rotation.x) * 6 * dt;
    camera.position.x += (player.position.x * 0.34 - camera.position.x) * 3 * dt;
    camera.position.y += (3.5 + (turbo ? 0.15 : 0) - camera.position.y) * 4 * dt;
    camera.position.z = player.position.z + 10;
    camera.lookAt(player.position.x * 0.34, 1.45, player.position.z - 12);

    document.querySelector('#speedlines').style.opacity = turbo ? 0.45 : 0;
    document.querySelector('#speed').textContent = String(Math.round(energy));
    document.querySelector('#score').textContent = String(Math.floor(score)).padStart(4, '0');
    score += speed * dt * 10;
    const progress = Math.max(0, Math.min(100, (4 - player.position.z) / 262 * 100));
    document.querySelector('#progress').style.width = progress + '%';

    for (const g of gates) {
      if (!g.userData.passed && g.position.z > player.position.z - 1.2 && g.position.z < player.position.z + 1.2) {
        g.userData.passed = true;
        if (Math.abs(player.position.x - g.userData.x) < 4.35) { score += 250; toast('CHECKPOINT'); }
        else { score -= 100; energy = Math.max(0, energy - 12); toast('ENERGIA PERDIDA'); }
      }
    }
    if (player.position.z < -256) {
      finished = true; playing = false;
      document.querySelector('#finalScore').textContent = 'PONTUAÇÃO ' + String(Math.floor(score)).padStart(4, '0');
      document.querySelector('#finish').classList.remove('hidden');
    }
  }
  player.position.y = 0.75 + (playing ? Math.sin(t * 4) * 0.035 : Math.sin(t * 1.5) * 0.012);
  player.children.forEach(child => { if (child.name === 'flame') { child.scale.y = 0.65 + Math.sin(t * 18) * 0.15; child.material.opacity = playing ? 0.75 : 0.45; } });
  portal.children.forEach((ring, i) => { ring.rotation.z = t * (i % 2 ? -0.25 : 0.25); });
  renderer.render(scene, camera);
}
animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
