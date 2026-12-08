import * as THREE from 'three';
import { getZoneAt, HOLE_POS } from './course.js';

export const CLUBS = [
  { name: '1W', maxYards: 230, loftDeg: 13, speed: 68 },
  { name: '3W', maxYards: 200, loftDeg: 17, speed: 61 },
  { name: '5I', maxYards: 165, loftDeg: 26, speed: 53 },
  { name: '7I', maxYards: 140, loftDeg: 34, speed: 47 },
  { name: 'PW', maxYards: 105, loftDeg: 46, speed: 39 },
  { name: 'PT', maxYards: 35, loftDeg: 0, speed: 24 },
];

export const GRAVITY = 28; // tuned for yard-scale feel

export class BallPhysics {
  constructor() {
    this.pos = new THREE.Vector3(0, 0.25, 0);
    this.vel = new THREE.Vector3(0, 0, 0);
    this.lastSafePos = new THREE.Vector3(0, 0.25, 0);
    this.isMoving = false;
    this.inHole = false;
    this.spin = { x: 0, y: 0 }; // x: side spin, y: top/back spin
  }

  launch(club, powerRatio, aimAngle, accuracyOffset, wind) {
    this.lastSafePos.copy(this.pos);
    this.isMoving = true;
    this.inHole = false;

    const zone = getZoneAt(this.pos.x, this.pos.z);
    const effectivePower = powerRatio * zone.powerMult;

    // Accuracy offset (-1 to +1) causes hook/slice angle deviation
    const deviationAngle = accuracyOffset * 0.22;
    const finalAngle = aimAngle + deviationAngle;

    const dirX = Math.sin(finalAngle);
    const dirZ = -Math.cos(finalAngle);

    if (club.name === 'PT') {
      // Putting: pure ground roll
      const speed = club.speed * Math.max(0.08, effectivePower);
      this.vel.set(dirX * speed, 0, dirZ * speed);
      this.pos.y = 0.2;
      return;
    }

    const loftRad = THREE.MathUtils.degToRad(club.loftDeg);
    const speed = club.speed * Math.max(0.1, effectivePower);
    const horizSpeed = speed * Math.cos(loftRad);
    const vertSpeed = speed * Math.sin(loftRad);

    this.vel.set(dirX * horizSpeed, vertSpeed, dirZ * horizSpeed);
    this.wind = wind;
  }

  update(dt, onWaterHazard, onHoleIn) {
    if (!this.isMoving) return;

    // Air or ground?
    const onGround = this.pos.y <= 0.25 && this.vel.y <= 0.5;

    if (!onGround) {
      // Gravity
      this.vel.y -= GRAVITY * dt;

      // Wind influence while airborne
      if (this.wind) {
        this.vel.x += this.wind.vx * 0.35 * dt;
        this.vel.z += this.wind.vz * 0.35 * dt;
      }

      // Side spin curve
      if (this.spin.x !== 0) {
        this.vel.x += this.spin.x * 4.5 * dt;
      }
    }

    this.pos.addScaledVector(this.vel, dt);

    // Ground collision
    if (this.pos.y <= 0.22) {
      this.pos.y = 0.22;
      const zone = getZoneAt(this.pos.x, this.pos.z);

      if (zone.name === 'Water') {
        this.isMoving = false;
        this.vel.set(0, 0, 0);
        this.pos.copy(this.lastSafePos);
        if (onWaterHazard) onWaterHazard();
        return;
      }

      if (Math.abs(this.vel.y) > 2.2) {
        // Bounce
        this.vel.y = -this.vel.y * zone.bounce;
        this.vel.x *= 0.82;
        this.vel.z *= 0.82;
      } else {
        // Rolling
        this.vel.y = 0;
        const frictionFactor = Math.pow(zone.friction, dt * 60);
        this.vel.x *= frictionFactor;
        this.vel.z *= frictionFactor;
      }

      // Check Hole Cup
      const distToHole = Math.hypot(this.pos.x - HOLE_POS.x, this.pos.z - HOLE_POS.z);
      const speedHoriz = Math.hypot(this.vel.x, this.vel.z);
      if (distToHole <= 0.85 && speedHoriz < 14) {
        this.isMoving = false;
        this.inHole = true;
        this.pos.set(HOLE_POS.x, 0.1, HOLE_POS.z);
        this.vel.set(0, 0, 0);
        if (onHoleIn) onHoleIn();
        return;
      }

      // Stop threshold
      if (speedHoriz < 0.25 && Math.abs(this.vel.y) < 0.1) {
        this.isMoving = false;
        this.vel.set(0, 0, 0);
      }
    }
  }
}
