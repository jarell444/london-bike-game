// Two-Way UK Left-Hand London Traffic & Ambient Strolling Pedestrians
import { drawPerson } from './world.js';

// Outer Clockwise Loop (UK left-hand lanes)
const OUTER_LOOP = [
  { x: 46, y: 118 },
  { x: 714, y: 118 },
  { x: 714, y: 425 },
  { x: 46, y: 425 },
];

// Inner Counter-Clockwise Loop (UK left-hand lanes)
const INNER_LOOP = [
  { x: 674, y: 170 },
  { x: 86, y: 170 },
  { x: 86, y: 387 },
  { x: 674, y: 387 },
];

// Bateson Park Clockwise Residential Loop (UK left-hand lanes)
const BATESON_LOOP = [
  { x: -670, y: 118 },
  { x: -270, y: 118 },
  { x: -270, y: 460 },
  { x: -670, y: 460 },
];

// South Ring Clockwise Loop (South Embankment -> East Wharf -> South Ring -> Western Ring Rd)
const SOUTH_RING_LOOP = [
  { x: -913, y: 749 },
  { x: 714, y: 749 },
  { x: 714, y: 1383 },
  { x: -913, y: 1383 },
];

// River Bridges Counter-Clockwise Loop (High St -> West Bridge -> Riverside Way -> East Bridge)
const BRIDGE_LOOP = [
  { x: 674, y: 170 },
  { x: 86, y: 170 },
  { x: 86, y: 794 },
  { x: 674, y: 794 },
];

function buildLoopMeta(pts) {
  const segs = [];
  let total = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    segs.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, len, angle: Math.atan2(b.y - a.y, b.x - a.x), start: total });
    total += len;
  }
  return { segs, total };
}

function sampleLoop(meta, dist) {
  const d = ((dist % meta.total) + meta.total) % meta.total;
  for (const s of meta.segs) {
    if (d <= s.start + s.len) {
      const t = (d - s.start) / s.len;
      return {
        x: s.ax + (s.bx - s.ax) * t,
        y: s.ay + (s.by - s.ay) * t,
        angle: s.angle,
      };
    }
  }
  const s = meta.segs[0];
  return { x: s.ax, y: s.ay, angle: s.angle };
}

function wrapAng(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export class TrafficManager {
  constructor(textures = {}) {
    this.t = textures;
    this.outer = buildLoopMeta(OUTER_LOOP);
    this.inner = buildLoopMeta(INNER_LOOP);
    this.bateson = buildLoopMeta(BATESON_LOOP);
    this.southRing = buildLoopMeta(SOUTH_RING_LOOP);
    this.bridgeLoop = buildLoopMeta(BRIDGE_LOOP);

    this.vehicles = [
      this._makeVehicle('cab', 'carCab', this.outer, 140, 56),
      this._makeVehicle('van', 'carVanRed', this.outer, 820, 50),
      this._makeVehicle('hatch', 'carHatchBlue', this.outer, 1480, 58),
      this._makeVehicle('cab', 'carCab', this.inner, 220, 55),
      this._makeVehicle('van', 'carVanWhite', this.inner, 1080, 53),
      // Bateson residential traffic
      this._makeVehicle('cab', 'carCab', this.bateson, 160, 52),
      this._makeVehicle('hatch', 'carHatchGreen', this.bateson, 920, 50),
      // South Ring Road & Moorfields / Wharf perimeter traffic
      this._makeVehicle('cab', 'carCab', this.southRing, 240, 56),
      this._makeVehicle('van', 'carVanWhite', this.southRing, 1700, 52),
      this._makeVehicle('hatch', 'carHatchBlue', this.southRing, 3200, 58),
      // Bridge commuters crossing West Bridge & East Bridge!
      this._makeVehicle('van', 'carVanRed', this.bridgeLoop, 620, 52),
      this._makeVehicle('hatch', 'carHatchGreen', this.bridgeLoop, 1840, 56),
    ];

    // Strolling London locals on the pavements & in Bateson Park (varied London outfits!)
    const PED_STYLES = [
      { coatDark: '#364532', coatMid: '#4f6349', coatHi: '#6b8264', hand: '#d8a982', hair: '#2c221b', hairHi: '#4a392d', collar: '#242e21', shoe: '#262a30', shoeTip: '#8e96a0' },
      { coatDark: '#4d2b3a', coatMid: '#6e3f53', coatHi: '#8f556e', hand: '#e0b896', hair: '#593324', hairHi: '#804c37', collar: '#c4b89e', shoe: '#241e1d', shoeTip: '#4d413f' },
      { coatDark: '#26364d', coatMid: '#395070', coatHi: '#526f96', hand: '#8a6046', hair: '#2e333b', hairHi: '#4d5561', capPeak: true, collar: '#1a2536', shoe: '#232830', shoeTip: '#d8dfe8' },
      { coatDark: '#6b5026', coatMid: '#947036', coatHi: '#b88f4b', hand: '#d9ac84', hair: '#231f24', hairHi: '#423a44', collar: '#4a371a', shoe: '#2b241f', shoeTip: '#54473d' },
      { coatDark: '#233b40', coatMid: '#34575e', coatHi: '#4a7780', hand: '#c99770', hair: '#7a5c38', hairHi: '#a37e50', hatRim: '#543e24', collar: '#1a2b2e', shoe: '#262a30', shoeTip: '#cfd6df' },
      { coatDark: '#3c3147', coatMid: '#564766', coatHi: '#736087', hand: '#e0b592', hair: '#2c231e', hairHi: '#4f4037', collar: '#8c3b46', shoe: '#1f2228', shoeTip: '#484e59' },
      { coatDark: '#2d4736', coatMid: '#42664f', coatHi: '#5b876b', hand: '#91674c', hair: '#4a3728', hairHi: '#6e523c', collar: '#203327', shoe: '#282c33', shoeTip: '#d0d7e0' },
      { coatDark: '#593b29', coatMid: '#7d543c', coatHi: '#9e6d50', hand: '#d9ae89', hair: '#1e1c20', hairHi: '#3d3942', capPeak: true, collar: '#3d281c', shoe: '#24201d', shoeTip: '#594e47' },
    ];
    this.peds = [
      { x: 220, y: 79, min: 170, max: 350, axis: 'x', dir: 1, speed: 17, style: PED_STYLES[0], stride: 0, startle: 0 },
      { x: 640, y: 78, min: 520, max: 715, axis: 'x', dir: -1, speed: 19, style: PED_STYLES[1], stride: 4, startle: 0 },
      { x: 170, y: 451, min: 90, max: 340, axis: 'x', dir: 1, speed: 16, style: PED_STYLES[2], stride: 8, startle: 0 },
      { x: 560, y: 451, min: 430, max: 660, axis: 'x', dir: -1, speed: 18, style: PED_STYLES[3], stride: 12, startle: 0 },
      { x: 374, y: 245, min: 215, max: 342, axis: 'y', dir: 1, speed: 15, style: PED_STYLES[4], stride: 6, startle: 0 },
      // Bateson street local
      { x: -240, y: 78, min: -430, max: -60, axis: 'x', dir: 1, speed: 16, style: PED_STYLES[5], stride: 2, startle: 0 },
      // Moorfields Estate Courtyard & Nicer Local locals
      { x: -620, y: 1068, min: -790, max: -460, axis: 'x', dir: 1, speed: 15, style: PED_STYLES[2], stride: 5, startle: 0 },
      { x: -410, y: 920, min: 850, max: 1260, axis: 'y', dir: 1, speed: 14, style: PED_STYLES[4], stride: 9, startle: 0 },
      { x: -220, y: 1286, min: -330, max: -70, axis: 'x', dir: -1, speed: 16, style: PED_STYLES[0], stride: 3, startle: 0 },
      // South Embankment riverside walker & Late-Night Kebab Van regular!
      { x: -260, y: 830, min: -740, max: -40, axis: 'x', dir: 1, speed: 17, style: PED_STYLES[3], stride: 7, startle: 0 },
      { x: 568, y: 922, min: 545, max: 612, axis: 'x', dir: 1, speed: 11, style: PED_STYLES[7], stride: 2, startle: 0 },
      // Bateson Park varied multi-waypoint strollers (wander cross paths, diagonal shortcuts & pause by fountain/benches!)
      {
        mode: 'park',
        node: 0,
        prevNode: 2,
        targetNode: 4,
        x: -560,
        y: 302,
        heading: 0,
        speed: 13.5,
        pauseTimer: 0,
        style: PED_STYLES[6],
        stride: 3,
        startle: 0,
      },
      {
        mode: 'park',
        node: 5,
        prevNode: 1,
        targetNode: 7,
        x: -446,
        y: 280,
        heading: Math.PI * 0.6,
        speed: 15,
        pauseTimer: 1.4,
        style: PED_STYLES[7],
        stride: 8,
        startle: 0,
      },
      {
        mode: 'park',
        node: 3,
        prevNode: 6,
        targetNode: 8,
        x: -470,
        y: 374,
        heading: -Math.PI / 2,
        speed: 12.2,
        pauseTimer: 0.6,
        style: PED_STYLES[1],
        stride: 1,
        startle: 0,
      },
    ];

    this.parkNodes = [
      { x: -574, y: 302, adj: [4, 8, 9], pause: 0.35 },        // 0: West Gate
      { x: -366, y: 302, adj: [5, 10, 11], pause: 0.35 },      // 1: East Gate
      { x: -470, y: 224, adj: [6, 8, 10], pause: 0.35 },       // 2: North Gate
      { x: -470, y: 380, adj: [7, 9, 11], pause: 0.35 },       // 3: South Gate
      { x: -498, y: 302, adj: [0, 6, 7], pause: 0.55 },        // 4: Fountain West
      { x: -442, y: 302, adj: [1, 6, 7], pause: 0.55 },        // 5: Fountain East
      { x: -470, y: 274, adj: [2, 4, 5, 8, 10], pause: 0.6 },  // 6: Fountain North
      { x: -470, y: 330, adj: [3, 4, 5, 9, 11], pause: 0.6 },  // 7: Fountain South
      { x: -536, y: 256, adj: [0, 2, 6], pause: 0.45 },        // 8: NW Diagonal Lawn
      { x: -536, y: 348, adj: [0, 3, 7], pause: 0.45 },        // 9: SW Diagonal Lawn
      { x: -404, y: 256, adj: [1, 2, 6], pause: 0.45 },        // 10: NE Diagonal Lawn
      { x: -404, y: 348, adj: [1, 3, 7], pause: 0.45 },        // 11: SE Diagonal Lawn
    ];

    this.popups = [];
  }

  _makeVehicle(kind, spriteKey, loop, startDist, baseSpeed) {
    const pos = sampleLoop(loop, startDist);
    return {
      kind, // 'cab' | 'van' | 'hatch'
      spriteKey,
      loop,
      dist: startDist,
      x: pos.x,
      y: pos.y,
      angle: pos.angle,
      speed: baseSpeed,
      baseSpeed,
      braking: false,
      length: kind === 'van' ? 42 : kind === 'cab' ? 38 : 34,
      width: kind === 'van' ? 20 : kind === 'cab' ? 19 : 17,
      hornCooldown: 0,
      nearMissCooldown: 0,
      nearMissCandidate: false,
    };
  }

  update(dt, bike, playerActive, callbacks = {}) {
    // 1. Update vehicles
    for (const v of this.vehicles) {
      if (v.hornCooldown > 0) v.hornCooldown -= dt;
      if (v.nearMissCooldown > 0) v.nearMissCooldown -= dt;

      let targetSpeed = v.baseSpeed;
      v.braking = false;

      // Brake smoothly if player bike is directly ahead in our lane
      if (playerActive) {
        const dx = bike.x - v.x;
        const dy = bike.y - v.y;
        const fwd = dx * Math.cos(v.angle) + dy * Math.sin(v.angle);
        const side = Math.abs(-dx * Math.sin(v.angle) + dy * Math.cos(v.angle));
        if (fwd > 8 && fwd < 58 && side < 17) {
          targetSpeed = 0;
          v.braking = true;
          if (v.hornCooldown <= 0 && fwd < 44 && bike.speed > 10) {
            v.hornCooldown = 3.2;
            if (callbacks.onHorn) callbacks.onHorn();
          }
        }
      }

      // Brake if another vehicle on the same loop is close ahead
      for (const other of this.vehicles) {
        if (other === v || other.loop !== v.loop) continue;
        const gap = ((other.dist - v.dist) % v.loop.total + v.loop.total) % v.loop.total;
        if (gap > 0 && gap < 72) {
          targetSpeed = Math.min(targetSpeed, other.speed * 0.6);
          v.braking = true;
        }
      }

      const accel = v.braking ? 140 : 48;
      if (v.speed < targetSpeed) v.speed = Math.min(targetSpeed, v.speed + accel * dt);
      else v.speed = Math.max(targetSpeed, v.speed - accel * dt);

      v.dist = (v.dist + v.speed * dt) % v.loop.total;
      const sample = sampleLoop(v.loop, v.dist);
      v.x = sample.x;
      v.y = sample.y;
      const diff = wrapAng(sample.angle - v.angle);
      v.angle = wrapAng(v.angle + diff * Math.min(1, dt * 8));

      // Bike vs Vehicle bumper collision & Clean-Pass Near-Miss detection
      if (playerActive) {
        const dx = bike.x - v.x;
        const dy = bike.y - v.y;
        const cos = Math.cos(-v.angle);
        const sin = Math.sin(-v.angle);
        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;

        const halfL = v.length / 2 + bike.radius - 1;
        const halfW = v.width / 2 + bike.radius - 1;
        const beersOn = (bike.beersTimer || 0) > 0;
        const mealOn = (bike.mealTimer || 0) > 0;
        const nearMargin = beersOn ? 18 : 12;
        const inCloseZone = Math.abs(lx) < halfL + nearMargin && Math.abs(ly) < halfW + nearMargin;

        if (Math.abs(lx) < halfL && Math.abs(ly) < halfW) {
          // Soft elastic bounce off the bumper — immediately cancels any pending near-miss!
          v.nearMissCandidate = false;
          v.nearMissCooldown = 2.8;

          const penX = halfL - Math.abs(lx);
          const penY = halfW - Math.abs(ly);
          let pushLx = 0;
          let pushLy = 0;
          if (penX < penY) pushLx = lx >= 0 ? penX : -penX;
          else pushLy = ly >= 0 ? penY : -penY;

          const rCos = Math.cos(v.angle);
          const rSin = Math.sin(v.angle);
          const wx = pushLx * rCos - pushLy * rSin;
          const wy = pushLx * rSin + pushLy * rCos;

          bike.x += wx;
          bike.y += wy;
          const len = Math.hypot(wx, wy) || 1;
          const keepMul = mealOn ? 0.8 : 0.55;
          bike.vx = (wx / len) * Math.max(mealOn ? 58 : 45, bike.speed * keepMul);
          bike.vy = (wy / len) * Math.max(mealOn ? 58 : 45, bike.speed * keepMul);

          if (v.hornCooldown <= 0) {
            v.hornCooldown = 2.2;
            if (callbacks.onHorn) callbacks.onHorn();
          }
          if (callbacks.onBump) callbacks.onBump(mealOn ? 0.45 : 0.85);
        } else if (inCloseZone && v.nearMissCooldown <= 0 && bike.speed > (beersOn ? 68 : 78)) {
          // Arm candidate while closely passing at speed — do NOT pay out yet!
          v.nearMissCandidate = true;
        } else if (!inCloseZone && v.nearMissCandidate) {
          // Cleanly cleared the vehicle without hitting it -> award Near-Miss!
          v.nearMissCandidate = false;
          v.nearMissCooldown = 3.5;
          const bonus = beersOn ? 10 : 5;
          const label = beersOn ? 'DUTCH COURAGE +£10 & BOOST' : 'NEAR MISS +£5 & BOOST';
          this.popups.push({ x: bike.x, y: bike.y - 16, text: label, life: 1.25 });
          if (callbacks.onNearMiss) callbacks.onNearMiss(bonus);
        }
      } else {
        v.nearMissCandidate = false;
      }
    }

    // 2. Update strolling pedestrians (street pavers + multi-waypoint Bateson Park visitors)
    for (const p of this.peds) {
      if (p.startle > 0) p.startle -= dt;
      if (p.mode === 'park') {
        if (p.pauseTimer > 0 && p.startle <= 0) {
          p.pauseTimer -= dt;
          p.walking = false;
        } else {
          const tgt = this.parkNodes[p.targetNode];
          const dx = tgt.x - p.x;
          const dy = tgt.y - p.y;
          const dist = Math.hypot(dx, dy);
          const move = p.speed * (p.startle > 0 ? 1.65 : 1) * dt;
          if (dist <= move + 1.5) {
            p.x = tgt.x;
            p.y = tgt.y;
            const choices = tgt.adj.filter((id) => id !== p.prevNode);
            const pool = choices.length > 0 ? choices : tgt.adj;
            p.prevNode = p.targetNode;
            p.node = p.targetNode;
            p.targetNode = pool[Math.floor(Math.random() * pool.length)];
            if (p.startle <= 0 && Math.random() < (tgt.pause || 0.4)) {
              p.pauseTimer = 1.2 + Math.random() * 2.4;
              p.walking = false;
            } else {
              p.walking = true;
            }
          } else {
            p.x += (dx / dist) * move;
            p.y += (dy / dist) * move;
            p.stride += move;
            const desired = Math.atan2(dy, dx);
            p.heading += wrapAng(desired - p.heading) * Math.min(1, 9 * dt);
            p.walking = true;
          }
        }
      } else {
        const move = p.speed * (p.startle > 0 ? 1.55 : 1) * dt;
        p.stride += move;
        p.walking = true;
        if (p.axis === 'x') {
          p.x += p.dir * move;
          if (p.x > p.max) { p.x = p.max; p.dir = -1; }
          if (p.x < p.min) { p.x = p.min; p.dir = 1; }
        } else {
          p.y += p.dir * move;
          if (p.y > p.max) { p.y = p.max; p.dir = -1; }
          if (p.y < p.min) { p.y = p.min; p.dir = 1; }
        }
      }
      if (playerActive && bike.speed > 45) {
        if (Math.hypot(bike.x - p.x, bike.y - p.y) < 22) {
          p.startle = 1.2;
          p.pauseTimer = 0;
        }
      }
    }

    // 3. Update floating near-miss popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].y -= 14 * dt;
      this.popups[i].life -= dt;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }
  }

  drawPedestrians(ctx) {
    for (const p of this.peds) {
      const heading =
        p.mode === 'park'
          ? p.heading
          : p.axis === 'x'
            ? (p.dir > 0 ? 0 : Math.PI)
            : (p.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
      const isWalking = p.mode === 'park' ? Boolean(p.walking) : true;
      drawPerson(ctx, p.x, p.y, heading, p.stride, isWalking, p.style, p.startle > 0 ? 1.25 : 0.95);
    }
  }

  drawVehicles(ctx) {
    for (const v of this.vehicles) {
      const hl = v.length / 2;
      const hw = v.width / 2;
      const sprite = this.t[v.spriteKey];

      ctx.save();
      ctx.translate(Math.round(v.x), Math.round(v.y));
      ctx.rotate(v.angle);

      // Soft rounded ground drop shadow
      ctx.fillStyle = 'rgba(8, 12, 18, 0.5)';
      ctx.beginPath();
      ctx.roundRect(-hl + 2, -hw + 2.5, v.length, v.width, 4);
      ctx.fill();

      if (sprite) {
        // Draw detailed top-down pixel-art vehicle sprite (slightly wider than collider for mirrors)
        const dw = v.length + 4;
        const dh = v.width + 4;
        ctx.drawImage(sprite, -dw / 2, -dh / 2, dw, dh);

        // Live glowing brake lamps when braking
        if (v.braking) {
          ctx.fillStyle = '#ff3b3b';
          ctx.fillRect(-hl - 1, -hw + 2, 2, 3);
          ctx.fillRect(-hl - 1, hw - 5, 2, 3);
        }
      } else {
        ctx.fillStyle = '#1c2128';
        ctx.fillRect(-hl, -hw, v.length, v.width);
      }

      ctx.restore();
    }
  }

  drawHeadlights(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const v of this.vehicles) {
      ctx.save();
      ctx.translate(v.x, v.y);
      ctx.rotate(v.angle);
      const hl = v.length / 2;
      const beam = ctx.createRadialGradient(hl + 4, 0, 2, hl + 26, 0, 52);
      beam.addColorStop(0, 'rgba(255, 240, 195, 0.28)');
      beam.addColorStop(0.55, 'rgba(230, 238, 255, 0.09)');
      beam.addColorStop(1, 'rgba(230, 238, 255, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(hl, -6);
      ctx.lineTo(hl + 52, -20);
      ctx.lineTo(hl + 52, 20);
      ctx.lineTo(hl, 6);
      ctx.closePath();
      ctx.fill();

      // Subtle red tail glow when braking
      if (v.braking) {
        const tg = ctx.createRadialGradient(-hl - 2, 0, 1, -hl - 4, 0, 18);
        tg.addColorStop(0, 'rgba(255, 55, 55, 0.28)');
        tg.addColorStop(1, 'rgba(255, 55, 55, 0)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(-hl - 3, 0, 18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  drawPopups(ctx) {
    for (const p of this.popups) {
      const alpha = Math.min(1, p.life / 0.5);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 7px monospace';
      const w = Math.ceil(ctx.measureText(p.text).width) + 8;
      const bx = Math.round(p.x - w / 2);
      const by = Math.round(p.y - 10);
      ctx.fillStyle = 'rgba(14, 19, 27, 0.9)';
      ctx.fillRect(bx, by, w, 11);
      ctx.fillStyle = '#4de0b8';
      ctx.textBaseline = 'top';
      ctx.fillText(p.text, bx + 4, by + 2);
      ctx.restore();
    }
  }
}
