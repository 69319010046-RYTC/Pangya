import * as THREE from 'three';

function createFaceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffd1a9';
  ctx.fillRect(0, 0, 128, 128);

  // Anime eyes
  ctx.fillStyle = '#263238';
  ctx.beginPath();
  ctx.ellipse(42, 64, 7, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(86, 64, 7, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eye highlights
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(40, 60, 2.5, 0, Math.PI * 2);
  ctx.arc(84, 60, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.strokeStyle = '#c66957';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(64, 84, 10, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  return new THREE.CanvasTexture(canvas);
}

function createPapelFaceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f5deb3';
  ctx.fillRect(0, 0, 128, 128);

  // Cute round eyes
  ctx.fillStyle = '#3e2723';
  ctx.beginPath();
  ctx.arc(40, 56, 7, 0, Math.PI * 2);
  ctx.arc(88, 56, 7, 0, Math.PI * 2);
  ctx.fill();

  // :3 cat mouth
  ctx.strokeStyle = '#3e2723';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(56, 70, 8, 0, Math.PI);
  ctx.arc(72, 70, 8, 0, Math.PI);
  ctx.stroke();

  // Blush
  ctx.fillStyle = 'rgba(255, 110, 130, 0.45)';
  ctx.beginPath();
  ctx.arc(26, 72, 8, 0, Math.PI * 2);
  ctx.arc(102, 72, 8, 0, Math.PI * 2);
  ctx.fill();

  return new THREE.CanvasTexture(canvas);
}

export function createCharacters(scene) {
  const playerGroup = new THREE.Group();

  const skinMat = new THREE.MeshLambertMaterial({ color: 0xffd1a9 });
  const shortsMat = new THREE.MeshLambertMaterial({ color: 0xc62828 });
  const shirtMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const hairMat = new THREE.MeshLambertMaterial({ color: 0x4e342e });
  const hatMat = new THREE.MeshLambertMaterial({ color: 0xc4903c });
  const sandalMat = new THREE.MeshLambertMaterial({ color: 0x1e88e5 });

  // Legs (smooth capsules)
  const legGeo = new THREE.CapsuleGeometry(0.14, 0.75, 6, 12);
  const leftLeg = new THREE.Mesh(legGeo, skinMat);
  leftLeg.position.set(-0.2, 0.55, 0);
  playerGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, skinMat);
  rightLeg.position.set(0.2, 0.55, 0);
  playerGroup.add(rightLeg);

  // Sandals
  const sandalGeo = new THREE.BoxGeometry(0.26, 0.1, 0.42);
  const sL = new THREE.Mesh(sandalGeo, sandalMat);
  sL.position.set(-0.2, 0.06, 0.08);
  playerGroup.add(sL);

  const sR = new THREE.Mesh(sandalGeo, sandalMat);
  sR.position.set(0.2, 0.06, 0.08);
  playerGroup.add(sR);

  // Red Shorts
  const shorts = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.55, 16), shortsMat);
  shorts.position.set(0, 1.18, 0);
  playerGroup.add(shorts);

  // White T-Shirt (rounded torso)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.55, 8, 16), shirtMat);
  torso.position.set(0, 1.85, 0);
  torso.castShadow = true;
  playerGroup.add(torso);

  // Head + Anime Face
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 20), skinMat);
  head.position.set(0, 2.65, 0);
  head.castShadow = true;
  playerGroup.add(head);

  const facePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.46),
    new THREE.MeshBasicMaterial({ map: createFaceTexture() })
  );
  facePlane.position.set(0, 2.62, 0.36);
  playerGroup.add(facePlane);

  // Hair
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), hairMat);
  hairBack.position.set(0, 2.72, -0.06);
  playerGroup.add(hairBack);

  // Cowboy/Straw Hat
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.78, 0.07, 24), hatMat);
  brim.position.set(0, 2.95, 0);
  brim.rotation.x = -0.12;
  playerGroup.add(brim);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.38, 16), hatMat);
  crown.position.set(0, 3.15, -0.02);
  crown.rotation.x = -0.12;
  playerGroup.add(crown);

  // Arms holding club
  const armGeo = new THREE.CapsuleGeometry(0.1, 0.65, 6, 10);
  const armL = new THREE.Mesh(armGeo, skinMat);
  armL.position.set(-0.34, 1.75, 0.25);
  armL.rotation.x = -0.7;
  armL.rotation.z = 0.25;
  playerGroup.add(armL);

  const armR = new THREE.Mesh(armGeo, skinMat);
  armR.position.set(0.34, 1.75, 0.25);
  armR.rotation.x = -0.7;
  armR.rotation.z = -0.25;
  playerGroup.add(armR);

  // Golf Club Pivot
  const clubPivot = new THREE.Group();
  clubPivot.position.set(0, 1.55, 0.45);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 1.65, 8),
    new THREE.MeshLambertMaterial({ color: 0x37474f })
  );
  shaft.position.set(0, -0.82, 0.15);
  shaft.rotation.x = 0.25;
  clubPivot.add(shaft);

  const clubHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.14, 0.34),
    new THREE.MeshPhongMaterial({ color: 0xb0bec5, shininess: 80 })
  );
  clubHead.position.set(0, -1.6, 0.38);
  clubPivot.add(clubHead);

  playerGroup.add(clubPivot);

  // Papel Caddie (cute cat-face paper bag)
  const papelGroup = new THREE.Group();
  const bagMat = new THREE.MeshLambertMaterial({ color: 0xf5deb3 });
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.65), bagMat);
  bag.position.set(0, 0.58, 0);
  bag.castShadow = true;
  papelGroup.add(bag);

  const papelFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.85, 0.85),
    new THREE.MeshBasicMaterial({ map: createPapelFaceTexture() })
  );
  papelFace.position.set(0, 0.6, 0.33);
  papelGroup.add(papelFace);

  const earGeo = new THREE.ConeGeometry(0.18, 0.32, 4);
  const earL = new THREE.Mesh(earGeo, bagMat);
  earL.position.set(-0.32, 1.28, 0);
  papelGroup.add(earL);

  const earR = new THREE.Mesh(earGeo, bagMat);
  earR.position.set(0.32, 1.28, 0);
  papelGroup.add(earR);

  scene.add(playerGroup);
  scene.add(papelGroup);

  return { playerGroup, clubPivot, papelGroup };
}
