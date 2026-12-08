import * as THREE from 'three';
import { buildCourse, getZoneAt, HOLE_POS, TEE_POS } from './course.js';
import { createCharacters } from './character.js';
import { BallPhysics, CLUBS } from './physics.js';

// --- Scene Setup ---
const container = document.getElementById('game-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x55b4ff);
scene.fog = new THREE.Fog(0x7ec8ff, 180, 650);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.5, 1200);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

// Lighting (Bright Coastal Sunlight)
const hemiLight = new THREE.HemisphereLight(0xdff4ff, 0x3b7d3b, 0.95);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfff7e0, 1.35);
dirLight.position.set(50, 110, 45);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
dirLight.shadow.camera.near = 10;
dirLight.shadow.camera.far = 300;
dirLight.shadow.camera.left = -60;
dirLight.shadow.camera.right = 60;
dirLight.shadow.camera.top = 60;
dirLight.shadow.camera.bottom = -60;
scene.add(dirLight);

// Build Course & Characters
buildCourse(scene);
const { playerGroup, clubPivot, papelGroup } = createCharacters(scene);

// Golf Ball
const ballMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.24, 16, 16),
  new THREE.MeshLambertMaterial({ color: 0xffffff })
);
ballMesh.castShadow = true;
scene.add(ballMesh);

// Aim Guide Line
const aimLineGeo = new THREE.BufferGeometry().setFromPoints([
  new THREE.Vector3(0, 0.2, 0),
  new THREE.Vector3(0, 0.2, -30),
]);
const aimLineMat = new THREE.LineBasicMaterial({ color: 0xffff00, transparent: true, opacity: 0.75 });
const aimLine = new THREE.Line(aimLineGeo, aimLineMat);
scene.add(aimLine);

// --- Game State ---
const physics = new BallPhysics();
let stroke = 1;
let clubIndex = 0;
let aimAngle = 0; // radians, 0 = -Z
let topView = false;
let wind = { speed: 0, angle: 0, vx: 0, vz: 0 };

// Swing Gauge State: 'IDLE' | 'POWER_UP' | 'IMPACT_BACK'
let swingState = 'IDLE';
let gaugePos = 0.11; // 0.11 is the Pangya sweet spot (0..1)
let gaugeDir = 1;
let lockedPower = 0;
let swingAnimTimer = 0;

// DOM Elements
const strokeEl = document.getElementById('stroke-count');
const zoneEl = document.getElementById('zone-name');
const distEl = document.getElementById('dist-to-hole');
const elevEl = document.getElementById('elev-to-hole');
const windArrowEl = document.getElementById('wind-arrow');
const windSpeedEl = document.getElementById('wind-speed');
const clubNameEl = document.getElementById('club-name');
const clubMaxEl = document.getElementById('club-max');
const tickMidEl = document.getElementById('tick-mid');
const tickMaxEl = document.getElementById('tick-max');
const gaugeHintEl = document.getElementById('gauge-hint');
const gaugePowerTextEl = document.getElementById('gauge-power-text');
const gaugeFillEl = document.getElementById('gauge-fill');
const gaugeCursorEl = document.getElementById('gauge-cursor');
const gaugeMarkerEl = document.getElementById('gauge-power-marker');
const gaugeBarEl = document.getElementById('gauge-bar');
const bannerEl = document.getElementById('center-banner');
const scorecardModal = document.getElementById('scorecard-modal');
const scoreTitleEl = document.getElementById('score-title');
const finalStrokesEl = document.getElementById('final-strokes');
const finalScoreEl = document.getElementById('final-score');
const playAgainBtn = document.getElementById('play-again-btn');
const minimapCanvas = document.getElementById('minimap');
const minimapCtx = minimapCanvas.getContext('2d');
const spinBallEl = document.getElementById('spin-ball');
const spinDotEl = document.getElementById('spin-dot');

function randomizeWind() {
  wind.speed = +(Math.random() * 6.5 + 0.5).toFixed(1);
  wind.angle = Math.random() * Math.PI * 2;
  wind.vx = Math.sin(wind.angle) * wind.speed;
  wind.vz = -Math.cos(wind.angle) * wind.speed;
  windSpeedEl.textContent = wind.speed.toFixed(1);
  windArrowEl.style.transform = `rotate(${THREE.MathUtils.radToDeg(wind.angle)}deg)`;
}

function showBanner(text, duration = 1600) {
  bannerEl.textContent = text;
  bannerEl.classList.remove('hidden');
  setTimeout(() => bannerEl.classList.add('hidden'), duration);
}

function aimTowardsHole() {
  const dx = HOLE_POS.x - physics.pos.x;
  const dz = HOLE_POS.z - physics.pos.z;
  aimAngle = Math.atan2(dx, -dz);
}

function updateClubUI() {
  const club = CLUBS[clubIndex];
  clubNameEl.textContent = club.name;
  clubMaxEl.textContent = `${club.maxYards}y`;
  tickMidEl.textContent = `${Math.round(club.maxYards / 2)}y`;
  tickMaxEl.textContent = `${club.maxYards}y`;
}

function resetHole() {
  stroke = 1;
  clubIndex = 0;
  physics.pos.set(TEE_POS.x, 0.25, TEE_POS.z);
  physics.vel.set(0, 0, 0);
  physics.isMoving = false;
  physics.inHole = false;
  swingState = 'IDLE';
  gaugePos = 0.11;
  gaugeFillEl.style.width = '0%';
  gaugeMarkerEl.style.display = 'none';
  gaugeCursorEl.style.left = '11%';
  gaugeHintEl.textContent = 'กด Space หรือ คลิก เพื่อเริ่มตี';
  gaugePowerTextEl.textContent = '0%';
  scorecardModal.classList.add('hidden');
  randomizeWind();
  aimTowardsHole();
  updateClubUI();
  updateHUD();
}

function updateHUD() {
  strokeEl.textContent = stroke;
  const zone = getZoneAt(physics.pos.x, physics.pos.z);
  zoneEl.textContent = zone.name;

  const dist = Math.round(Math.hypot(HOLE_POS.x - physics.pos.x, HOLE_POS.z - physics.pos.z));
  distEl.textContent = `${dist}y`;
  elevEl.textContent = `${(HOLE_POS.y - physics.pos.y).toFixed(2)}m`;

  // Draw Minimap
  minimapCtx.clearRect(0, 0, 130, 170);
  // Fairway strip
  minimapCtx.fillStyle = '#3cb854';
  minimapCtx.fillRect(42, 12, 46, 146);
  // Green
  minimapCtx.fillStyle = '#74f27a';
  minimapCtx.beginPath();
  minimapCtx.arc(65 + HOLE_POS.x * 0.4, 20, 12, 0, Math.PI * 2);
  minimapCtx.fill();
  // Flag
  minimapCtx.fillStyle = '#ff3b30';
  minimapCtx.beginPath();
  minimapCtx.arc(65 + HOLE_POS.x * 0.4, 20, 4, 0, Math.PI * 2);
  minimapCtx.fill();
  // Ball
  const bx = 65 + physics.pos.x * 0.4;
  const bz = 152 + (physics.pos.z / 380) * 132;
  minimapCtx.fillStyle = '#ffffff';
  minimapCtx.beginPath();
  minimapCtx.arc(bx, bz, 4, 0, Math.PI * 2);
  minimapCtx.fill();
}

function handleSwingInput() {
  if (physics.isMoving || physics.inHole) return;

  if (swingState === 'IDLE') {
    swingState = 'POWER_UP';
    gaugePos = 0.11;
    gaugeDir = 1;
    gaugeMarkerEl.style.display = 'none';
    gaugeHintEl.textContent = 'กดอีกครั้งเพื่อกำหนดความแรง!';
  } else if (swingState === 'POWER_UP') {
    lockedPower = Math.max(0.08, (gaugePos - 0.11) / 0.89);
    swingState = 'IMPACT_BACK';
    gaugeDir = -1;
    gaugeMarkerEl.style.left = `${gaugePos * 100}%`;
    gaugeMarkerEl.style.display = 'block';
    gaugeHintEl.textContent = 'กดให้ตรงจุดสีชมพู (Pangya Zone)!';
  } else if (swingState === 'IMPACT_BACK') {
    const diff = gaugePos - 0.11;
    const isPangya = Math.abs(diff) <= 0.025;
    const accuracyOffset = isPangya ? 0 : THREE.MathUtils.clamp(diff * 6, -1, 1);

    if (isPangya) {
      showBanner('PANGYA!');
    } else if (Math.abs(diff) > 0.06) {
      showBanner(diff < 0 ? 'HOOK!' : 'SLICE!', 1000);
    }

    swingState = 'IDLE';
    swingAnimTimer = 0.4;
    gaugeHintEl.textContent = 'ลูกกำลังลอย...';

    const powerBonus = isPangya ? 1.05 : 1.0;
    physics.launch(CLUBS[clubIndex], lockedPower * powerBonus, aimAngle, accuracyOffset, wind);
  }
}

// --- Input Listeners ---
const keys = {};
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'Space') {
    e.preventDefault();
    handleSwingInput();
  }
  if (e.code === 'KeyV') {
    topView = !topView;
  }
  if (!physics.isMoving && swingState === 'IDLE') {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      clubIndex = Math.max(0, clubIndex - 1);
      updateClubUI();
    }
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      clubIndex = Math.min(CLUBS.length - 1, clubIndex + 1);
      updateClubUI();
    }
  }
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

gaugeBarEl.addEventListener('click', handleSwingInput);

spinBallEl.addEventListener('click', (e) => {
  const rect = spinBallEl.getBoundingClientRect();
  const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  physics.spin.x = THREE.MathUtils.clamp(nx, -0.8, 0.8);
  physics.spin.y = THREE.MathUtils.clamp(-ny, -0.8, 0.8);
  spinDotEl.style.left = `${50 + physics.spin.x * 35}%`;
  spinDotEl.style.top = `${50 - physics.spin.y * 35}%`;
});

playAgainBtn.addEventListener('click', resetHole);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Main Loop ---
let lastTime = performance.now();
let wasMoving = false;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // Aiming
  if (!physics.isMoving && swingState === 'IDLE') {
    if (keys['ArrowLeft'] || keys['KeyA']) aimAngle -= 0.9 * dt;
    if (keys['ArrowRight'] || keys['KeyD']) aimAngle += 0.9 * dt;
  }

  // Swing Gauge Update
  if (swingState === 'POWER_UP') {
    gaugePos += gaugeDir * 0.95 * dt;
    if (gaugePos >= 1.0) {
      gaugePos = 1.0;
      gaugeDir = -1;
    } else if (gaugePos <= 0.11 && gaugeDir === -1) {
      swingState = 'IDLE';
      gaugeHintEl.textContent = 'กด Space หรือ คลิก เพื่อเริ่มตี';
    }
  } else if (swingState === 'IMPACT_BACK') {
    gaugePos += gaugeDir * 1.15 * dt;
    if (gaugePos <= 0.02) {
      // Missed completely -> auto-hit with slice
      handleSwingInput();
    }
  }

  // Update Gauge UI
  gaugeCursorEl.style.left = `${gaugePos * 100}%`;
  if (swingState === 'POWER_UP') {
    const pct = Math.round(((gaugePos - 0.11) / 0.89) * 100);
    gaugeFillEl.style.width = `${Math.max(0, (gaugePos - 0.11) * 100)}%`;
    gaugePowerTextEl.textContent = `${Math.max(0, pct)}%`;
  }

  // Physics Update
  physics.update(
    dt,
    () => {
      stroke += 1; // Water penalty
      showBanner('WATER HAZARD +1', 1500);
    },
    () => {
      const diff = stroke - 4;
      let title = 'PAR';
      if (stroke === 1) title = 'HOLE IN ONE!';
      else if (diff === -2) title = 'EAGLE!';
      else if (diff === -1) title = 'BIRDIE!';
      else if (diff === 1) title = 'BOGEY';
      else if (diff >= 2) title = `+${diff}`;

      scoreTitleEl.textContent = title;
      finalStrokesEl.textContent = stroke;
      finalScoreEl.textContent = diff === 0 ? 'E' : diff > 0 ? `+${diff}` : `${diff}`;
      scorecardModal.classList.remove('hidden');
    }
  );

  // Detect ball stop -> next stroke
  if (wasMoving && !physics.isMoving && !physics.inHole) {
    stroke += 1;
    gaugeHintEl.textContent = 'กด Space หรือ คลิก เพื่อเริ่มตี';
    gaugeFillEl.style.width = '0%';
    gaugeMarkerEl.style.display = 'none';
    gaugeCursorEl.style.left = '11%';
    gaugePowerTextEl.textContent = '0%';
    aimTowardsHole();
    randomizeWind();

    // Auto-select Putter on Green
    if (getZoneAt(physics.pos.x, physics.pos.z).name === 'Green') {
      clubIndex = CLUBS.length - 1;
      updateClubUI();
    }
    updateHUD();
  }
  wasMoving = physics.isMoving;

  // Update Ball & Character Positions
  ballMesh.position.copy(physics.pos);

  if (!physics.isMoving) {
    playerGroup.visible = true;
    playerGroup.position.set(
      physics.pos.x - Math.cos(aimAngle) * 1.6,
      0,
      physics.pos.z - Math.sin(aimAngle) * 1.6
    );
    playerGroup.rotation.y = -aimAngle;

    papelGroup.position.set(
      playerGroup.position.x + 2.6,
      0.15 + Math.sin(now * 0.003) * 0.14,
      playerGroup.position.z + 1.2
    );
    papelGroup.rotation.y = -aimAngle + 0.3;

    // Aim Line
    aimLine.visible = true;
    const lineLen = Math.min(40, CLUBS[clubIndex].maxYards * 0.3);
    aimLine.position.copy(physics.pos);
    aimLine.rotation.y = -aimAngle;
    aimLine.scale.z = lineLen / 30;
  } else {
    aimLine.visible = false;
  }

  // Swing animation
  if (swingAnimTimer > 0) {
    swingAnimTimer -= dt;
    clubPivot.rotation.z = -0.35 + Math.sin(swingAnimTimer * 15) * 1.2;
  } else {
    clubPivot.rotation.z = -0.35;
  }

  // Camera
  if (topView) {
    camera.position.set(physics.pos.x, 95, physics.pos.z + 35);
    camera.lookAt(HOLE_POS.x, 0, HOLE_POS.z);
  } else if (physics.isMoving) {
    camera.position.lerp(
      new THREE.Vector3(physics.pos.x - Math.sin(aimAngle) * 12, physics.pos.y + 6, physics.pos.z + Math.cos(aimAngle) * 12),
      0.1
    );
    camera.lookAt(physics.pos);
  } else {
    const camDist = 11;
    camera.position.set(
      physics.pos.x - Math.sin(aimAngle) * camDist,
      physics.pos.y + 4.5,
      physics.pos.z + Math.cos(aimAngle) * camDist
    );
    camera.lookAt(
      physics.pos.x + Math.sin(aimAngle) * 20,
      physics.pos.y + 1.5,
      physics.pos.z - Math.cos(aimAngle) * 20
    );
  }

  renderer.render(scene, camera);
}

resetHole();
requestAnimationFrame(animate);
