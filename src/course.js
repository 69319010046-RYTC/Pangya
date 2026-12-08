import * as THREE from 'three';

export const HOLE_POS = new THREE.Vector3(15, 0, -380);
export const TEE_POS = new THREE.Vector3(0, 0, 0);

export function getZoneAt(x, z) {
  const distToHole = Math.hypot(x - HOLE_POS.x, z - HOLE_POS.z);
  if (distToHole <= 18) {
    return { name: 'Green', friction: 0.985, bounce: 0.25, powerMult: 1.0 };
  }

  const distBunker1 = Math.hypot(x - (HOLE_POS.x - 18), z - (HOLE_POS.z + 18));
  const distBunker2 = Math.hypot(x - (HOLE_POS.x + 20), z - (HOLE_POS.z + 10));
  if (distBunker1 <= 9 || distBunker2 <= 8) {
    return { name: 'Bunker', friction: 0.68, bounce: 0.12, powerMult: 0.65 };
  }

  if (Math.hypot(x - TEE_POS.x, z - TEE_POS.z) <= 8) {
    return { name: 'Tee Box', friction: 0.94, bounce: 0.45, powerMult: 1.0 };
  }

  const t = Math.max(0, Math.min(1, -z / 380));
  const centerX = t * 15 + Math.sin(t * Math.PI) * -12;
  const distFromCenter = Math.abs(x - centerX);

  if (z <= 12 && z >= -395 && distFromCenter <= 16) {
    return { name: 'Fairway', friction: 0.95, bounce: 0.48, powerMult: 1.0 };
  }

  if (z <= 25 && z >= -410 && distFromCenter <= 38) {
    return { name: 'Rough', friction: 0.84, bounce: 0.3, powerMult: 0.82 };
  }

  return { name: 'Water', friction: 0.5, bounce: 0.0, powerMult: 0.0 };
}

function createGrassTexture(color1, color2, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const stripeH = 32;
  for (let y = 0; y < 256; y += stripeH) {
    const grad = ctx.createLinearGradient(0, y, 0, y + stripeH);
    const c = (y / stripeH) % 2 === 0 ? color1 : color2;
    grad.addColorStop(0, c);
    grad.addColorStop(1, color2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, 256, stripeH);
  }
  // Subtle grass grain
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let i = 0; i < 600; i++) {
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSandTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
  grad.addColorStop(0, '#fae5a5');
  grad.addColorStop(1, '#e6c878');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = 'rgba(180, 140, 70, 0.18)';
  for (let i = 0; i < 900; i++) {
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMushroomCapTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e53935';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#ffe082';
  const spots = [
    [40, 50, 22], [130, 40, 26], [210, 70, 18],
    [80, 130, 24], [175, 140, 28], [45, 200, 20],
    [140, 210, 22], [220, 195, 16],
  ];
  spots.forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#0d6efd');
  grad.addColorStop(0.55, '#4fc3f7');
  grad.addColorStop(1, '#b3e5fc');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  const clouds = [[100, 180, 45], [140, 175, 55], [190, 185, 40], [340, 140, 50], [390, 135, 60], [440, 145, 38]];
  clouds.forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildCourse(scene) {
  const group = new THREE.Group();

  // Sky Dome
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(750, 32, 20),
    new THREE.MeshBasicMaterial({ map: createSkyTexture(), side: THREE.BackSide })
  );
  group.add(sky);

  // Ocean
  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(1500, 1500),
    new THREE.MeshStandardMaterial({ color: 0x039be5, roughness: 0.2, metalness: 0.15 })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(0, -1.5, -200);
  ocean.receiveShadow = true;
  group.add(ocean);

  // Island Rough Base
  const rough = new THREE.Mesh(
    new THREE.BoxGeometry(78, 1.6, 440),
    new THREE.MeshStandardMaterial({ map: createGrassTexture('#2e8b3c', '#257331', 6, 24), roughness: 0.92 })
  );
  rough.position.set(6, -0.8, -195);
  rough.receiveShadow = true;
  group.add(rough);

  // Fairway
  const fairwayMat = new THREE.MeshStandardMaterial({
    map: createGrassTexture('#4cd964', '#3ec456', 2, 2),
    roughness: 0.85,
  });
  const segments = 26;
  for (let i = 0; i < segments; i++) {
    const t = i / segments;
    const z = -t * 370;
    const cx = t * 15 + Math.sin(t * Math.PI) * -12;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 0.22, 24), fairwayMat);
    seg.position.set(cx, 0.02, z);
    seg.receiveShadow = true;
    group.add(seg);
  }

  // Tee Box Mat
  const teeRing = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 5.6, 0.08, 36),
    new THREE.MeshStandardMaterial({ color: 0xfdd835, roughness: 0.7 })
  );
  teeRing.position.set(0, 0.05, 0);
  teeRing.receiveShadow = true;
  group.add(teeRing);

  const teeInner = new THREE.Mesh(
    new THREE.CylinderGeometry(4.3, 4.3, 0.1, 36),
    new THREE.MeshStandardMaterial({ color: 0x00b0ff, roughness: 0.7 })
  );
  teeInner.position.set(0, 0.06, 0);
  teeInner.receiveShadow = true;
  group.add(teeInner);

  // Green
  const green = new THREE.Mesh(
    new THREE.CylinderGeometry(18, 18, 0.16, 40),
    new THREE.MeshStandardMaterial({ map: createGrassTexture('#69f0ae', '#56d896', 3, 3), roughness: 0.75 })
  );
  green.position.set(HOLE_POS.x, 0.04, HOLE_POS.z);
  green.receiveShadow = true;
  group.add(green);

  // Hole Cup & Flag
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.22, 16),
    new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 })
  );
  cup.position.set(HOLE_POS.x, 0.06, HOLE_POS.z);
  group.add(cup);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 9, 8),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.5 })
  );
  pole.position.set(HOLE_POS.x, 4.5, HOLE_POS.z);
  pole.castShadow = true;
  group.add(pole);

  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 1.7),
    new THREE.MeshStandardMaterial({ color: 0xff3b30, side: THREE.DoubleSide, roughness: 0.7 })
  );
  flag.position.set(HOLE_POS.x + 1.5, 8.1, HOLE_POS.z);
  group.add(flag);

  // Cyan Hole Beam
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 130, 12),
    new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.42 })
  );
  beam.position.set(HOLE_POS.x, 65, HOLE_POS.z);
  group.add(beam);

  // Bunkers
  const bunkerMat = new THREE.MeshStandardMaterial({ map: createSandTexture(), roughness: 0.95 });
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 0.12, 24), bunkerMat);
  b1.position.set(HOLE_POS.x - 18, 0.03, HOLE_POS.z + 18);
  b1.receiveShadow = true;
  group.add(b1);

  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 0.12, 24), bunkerMat);
  b2.position.set(HOLE_POS.x + 20, 0.03, HOLE_POS.z + 10);
  b2.receiveShadow = true;
  group.add(b2);

  // Giant Spotted Mushrooms
  const capMat = new THREE.MeshStandardMaterial({ map: createMushroomCapTexture(), roughness: 0.65 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0xfff8e1, roughness: 0.8 });
  [
    { x: 18, z: -18, h: 10, r: 4.5 },
    { x: 24, z: -24, h: 14, r: 6.2 },
    { x: 15, z: -30, h: 8, r: 3.6 },
    { x: 28, z: -14, h: 11, r: 4.8 },
  ].forEach((m) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.95, m.h, 12), stemMat);
    stem.position.set(m.x, m.h / 2, m.z);
    stem.castShadow = true;
    group.add(stem);

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(m.r, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      capMat
    );
    cap.position.set(m.x, m.h - 0.3, m.z);
    cap.castShadow = true;
    group.add(cap);
  });

  // Lighthouse
  const lhBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.4, 3.8, 22, 16),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 })
  );
  lhBase.position.set(55, 10, -190);
  lhBase.castShadow = true;
  group.add(lhBase);

  const lhTop = new THREE.Mesh(
    new THREE.ConeGeometry(3.1, 4.5, 16),
    new THREE.MeshStandardMaterial({ color: 0xe53935, roughness: 0.6 })
  );
  lhTop.position.set(55, 23, -190);
  group.add(lhTop);

  // Floating Golden Rings
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xffd54f,
    emissive: 0xff8f00,
    emissiveIntensity: 0.25,
    metalness: 0.7,
    roughness: 0.25,
  });
  [-110, -165].forEach((rz, idx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.35, 12, 28), ringMat);
    ring.position.set(-4 + idx * 5, 5.5, rz);
    group.add(ring);
  });

  // Trees & Palm Trees
  for (let i = 0; i < 14; i++) {
    addTree(group, -24 - (i % 3) * 5, -15 - i * 26, 1.0 + (i % 2) * 0.3);
  }
  for (let i = 0; i < 9; i++) {
    addPalmTree(group, 27 + (i % 2) * 6, -45 - i * 38);
  }

  scene.add(group);
  return group;
}

function addTree(group, x, z, scale = 1) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45 * scale, 0.75 * scale, 5 * scale, 10),
    new THREE.MeshStandardMaterial({ color: 0x6d4c41, roughness: 0.9 })
  );
  trunk.position.set(x, 2.5 * scale, z);
  trunk.castShadow = true;
  group.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.85 });
  const l1 = new THREE.Mesh(new THREE.SphereGeometry(2.8 * scale, 12, 10), leafMat);
  l1.position.set(x, 6.0 * scale, z);
  l1.castShadow = true;
  group.add(l1);

  const l2 = new THREE.Mesh(new THREE.SphereGeometry(2.0 * scale, 10, 8), leafMat);
  l2.position.set(x + 1.2 * scale, 7.2 * scale, z + 0.5 * scale);
  group.add(l2);
}

function addPalmTree(group, x, z) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.55, 9, 8),
    new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.9 })
  );
  trunk.position.set(x, 4.5, z);
  trunk.rotation.z = 0.08;
  trunk.castShadow = true;
  group.add(trunk);

  const frondMat = new THREE.MeshStandardMaterial({ color: 0x43a047, roughness: 0.8 });
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4.2, 6), frondMat);
    frond.position.set(x - 0.3 + Math.cos(angle) * 1.6, 8.8, z + Math.sin(angle) * 1.6);
    frond.rotation.z = -Math.PI / 2.4;
    frond.rotation.y = -angle;
    group.add(frond);
  }
}
