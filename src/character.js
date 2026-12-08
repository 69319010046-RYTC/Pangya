import * as THREE from 'three';

function createAnimeFaceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffe0c8';
  ctx.fillRect(0, 0, 256, 256);

  // Soft blush
  ctx.fillStyle = 'rgba(255, 130, 145, 0.32)';
  ctx.beginPath();
  ctx.ellipse(68, 152, 18, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(188, 152, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Anime eyes (iris + pupil + highlight)
  [84, 172].forEach((cx) => {
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.ellipse(cx, 126, 15, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.ellipse(cx, 130, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 5, 118, 5, 0, Math.PI * 2);
    ctx.arc(cx + 4, 135, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Eyebrows
  ctx.strokeStyle = '#4e342e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(84, 98, 16, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(172, 98, 16, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();

  // Cute smile
  ctx.strokeStyle = '#c86b5e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 166, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPapperFaceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f5deb3';
  ctx.fillRect(0, 0, 256, 256);

  // Crisp round eyes
  ctx.fillStyle = '#3e2723';
  ctx.beginPath();
  ctx.arc(80, 112, 13, 0, Math.PI * 2);
  ctx.arc(176, 112, 13, 0, Math.PI * 2);
  ctx.fill();

  // Eye shine
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(76, 107, 4, 0, Math.PI * 2);
  ctx.arc(172, 107, 4, 0, Math.PI * 2);
  ctx.fill();

  // :3 cat mouth
  ctx.strokeStyle = '#3e2723';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(112, 140, 16, 0, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(144, 140, 16, 0, Math.PI);
  ctx.stroke();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(255, 105, 135, 0.45)';
  ctx.beginPath();
  ctx.ellipse(52, 144, 16, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(204, 144, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedBoxGeometry(width, height, depth, radius = 0.1) {
  const shape = new THREE.Shape();
  const w = width / 2 - radius;
  const h = height / 2 - radius;
  shape.moveTo(-w, -h - radius);
  shape.lineTo(w, -h - radius);
  shape.quadraticCurveTo(w + radius, -h - radius, w + radius, -h);
  shape.lineTo(w + radius, h);
  shape.quadraticCurveTo(w + radius, h + radius, w, h + radius);
  shape.lineTo(-w, h + radius);
  shape.quadraticCurveTo(-w - radius, h + radius, -w - radius, h);
  shape.lineTo(-w - radius, -h);
  shape.quadraticCurveTo(-w - radius, -h - radius, -w, -h - radius);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - radius * 2,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: radius,
    bevelThickness: radius,
  });
  geo.center();
  return geo;
}

export function createCharacters(scene) {
  const playerGroup = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffe0c8, roughness: 0.72, metalness: 0.02 });
  const poloWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65, metalness: 0.05 });
  const poloGrayMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.65, metalness: 0.05 });
  const skirtMat = new THREE.MeshStandardMaterial({ color: 0xd32f2f, roughness: 0.6, metalness: 0.05 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x4e342e, roughness: 0.78 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x8d5b2c, roughness: 0.82 });
  const sneakerMat = new THREE.MeshStandardMaterial({ color: 0x1e88e5, roughness: 0.55, metalness: 0.08 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });

  // Legs (Stylized Anime Chibi proportions)
  const legGeo = new THREE.CapsuleGeometry(0.12, 0.62, 8, 14);
  const leftLeg = new THREE.Mesh(legGeo, skinMat);
  leftLeg.position.set(-0.18, 0.5, 0);
  leftLeg.castShadow = true;
  playerGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, skinMat);
  rightLeg.position.set(0.18, 0.5, 0);
  rightLeg.castShadow = true;
  playerGroup.add(rightLeg);

  // Blue Sneakers
  [-0.18, 0.18].forEach((lx) => {
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.18, 6, 12), sneakerMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(lx, 0.11, 0.08);
    shoe.castShadow = true;
    playerGroup.add(shoe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.36), soleMat);
    sole.position.set(lx, 0.03, 0.08);
    playerGroup.add(sole);
  });

  // Red Pleated Short Skirt
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 0.42, 24), skirtMat);
  skirt.position.set(0, 1.02, 0);
  skirt.castShadow = true;
  playerGroup.add(skirt);

  // White-Gray Sleeveless Polo Shirt
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.46, 10, 18), poloWhiteMat);
  torso.position.set(0, 1.54, 0);
  torso.castShadow = true;
  playerGroup.add(torso);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 8, 20), poloGrayMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.9, 0);
  playerGroup.add(collar);

  // Head + Anime Face
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 24), skinMat);
  head.position.set(0, 2.34, 0);
  head.castShadow = true;
  playerGroup.add(head);

  const facePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.46),
    new THREE.MeshStandardMaterial({ map: createAnimeFaceTexture(), roughness: 0.7 })
  );
  facePlane.position.set(0, 2.31, 0.38);
  playerGroup.add(facePlane);

  // Hair
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), hairMat);
  hairBack.position.set(0, 2.4, -0.07);
  hairBack.castShadow = true;
  playerGroup.add(hairBack);

  // Brown Wide-Brimmed Hat
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.8, 0.06, 28), hatMat);
  brim.position.set(0, 2.66, 0);
  brim.rotation.x = -0.1;
  brim.castShadow = true;
  playerGroup.add(brim);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.36, 20), hatMat);
  crown.position.set(0, 2.86, -0.02);
  crown.rotation.x = -0.1;
  crown.castShadow = true;
  playerGroup.add(crown);

  // Swing Pivot (shoulders + arms + club)
  const clubPivot = new THREE.Group();
  clubPivot.position.set(0, 1.78, 0.12);

  const armGeo = new THREE.CapsuleGeometry(0.085, 0.54, 8, 12);
  const armL = new THREE.Mesh(armGeo, skinMat);
  armL.position.set(-0.28, -0.25, 0.22);
  armL.rotation.x = -0.7;
  armL.rotation.z = 0.28;
  armL.castShadow = true;
  clubPivot.add(armL);

  const armR = new THREE.Mesh(armGeo, skinMat);
  armR.position.set(0.28, -0.25, 0.22);
  armR.rotation.x = -0.7;
  armR.rotation.z = -0.28;
  armR.castShadow = true;
  clubPivot.add(armR);

  // Shiny Metallic Golf Club
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 1.55, 10),
    new THREE.MeshStandardMaterial({ color: 0x37474f, roughness: 0.3, metalness: 0.8 })
  );
  shaft.position.set(0, -0.95, 0.42);
  shaft.rotation.x = 0.22;
  shaft.castShadow = true;
  clubPivot.add(shaft);

  const clubHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.14, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xdce4ec, roughness: 0.18, metalness: 0.92 })
  );
  clubHead.position.set(0, -1.68, 0.62);
  clubHead.castShadow = true;
  clubPivot.add(clubHead);

  playerGroup.add(clubPivot);

  // Papper Mascot (Rounded Box + 3D Cat Ears + Crisp Face)
  const papelGroup = new THREE.Group();
  const bagMat = new THREE.MeshStandardMaterial({ color: 0xf5deb3, roughness: 0.8, metalness: 0.02 });
  const bag = new THREE.Mesh(createRoundedBoxGeometry(0.95, 1.1, 0.65, 0.1), bagMat);
  bag.position.set(0, 0.58, 0);
  bag.castShadow = true;
  bag.receiveShadow = true;
  papelGroup.add(bag);

  const papelFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.76),
    new THREE.MeshStandardMaterial({ map: createPapperFaceTexture(), roughness: 0.75 })
  );
  papelFace.position.set(0, 0.6, 0.34);
  papelGroup.add(papelFace);

  const earGeo = new THREE.ConeGeometry(0.18, 0.32, 12);
  const earL = new THREE.Mesh(earGeo, bagMat);
  earL.position.set(-0.3, 1.24, 0);
  earL.rotation.z = 0.15;
  earL.castShadow = true;
  papelGroup.add(earL);

  const earR = new THREE.Mesh(earGeo, bagMat);
  earR.position.set(0.3, 1.24, 0);
  earR.rotation.z = -0.15;
  earR.castShadow = true;
  papelGroup.add(earR);

  scene.add(playerGroup);
  scene.add(papelGroup);

  return { playerGroup, clubPivot, papelGroup };
}
