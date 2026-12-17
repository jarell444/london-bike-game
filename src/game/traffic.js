// Two-Way UK Left-Hand London Traffic & Ambient Strolling Pedestrians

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
  constructor() {
    this.outer = buildLoopMeta(OUTER_LOOP);
    this.inner = buildLoopMeta(INNER_LOOP);
    this.bateson = buildLoopMeta(BATESON_LOOP);

    this.vehicles = [
      this._makeVehicle('cab', this.outer, 140, 56),
      this._makeVehicle('van', this.outer, 820, 50),
      this._makeVehicle('hatch', this.outer, 1480, 58, '#8d99a8', '#5e6b7a'),
      this._makeVehicle('cab', this.inner, 220, 55),
      this._makeVehicle('hatch', this.inner, 1080, 57, '#344c6e', '#22334d'),
      // Bateson residential traffic
      this._makeVehicle('cab', this.bateson, 160, 52),
      this._makeVehicle('hatch', this.bateson, 920, 50, '#5a7060', '#3d4f43'),
    ];

    // Strolling London locals on the pavements & in Bateson Park
    this.peds = [
      { x: 220, y: 79, min: 170, max: 350, axis: 'x', dir: 1, speed: 17, coat: '#596b52', hair: '#2e2621', stride: 0, startle: 0 },
      { x: 640, y: 78, min: 520, max: 715, axis: 'x', dir: -1, speed: 19, coat: '#734b5c', hair: '#1d1c1f', stride: 4, startle: 0 },
      { x: 170, y: 451, min: 90, max: 340, axis: 'x', dir: 1, speed: 16, coat: '#4c5f78', hair: '#6b4c35', stride: 8, startle: 0 },
      { x: 560, y: 451, min: 430, max: 660, axis: 'x', dir: -1, speed: 18, coat: '#8a6b43', hair: '#232024', stride: 12, startle: 0 },
      { x: 374, y: 245, min: 215, max: 342, axis: 'y', dir: 1, speed: 15, coat: '#3c5e63', hair: '#2c231e', stride: 6, startle: 0 },
      // Bateson locals
      { x: -240, y: 78, min: -430, max: -60, axis: 'x', dir: 1, speed: 16, coat: '#63536e', hair: '#2c231e', stride: 2, startle: 0 },
      { x: -535, y: 302, min: -580, max: -502, axis: 'x', dir: 1, speed: 13, coat: '#4c6e58', hair: '#4a3728', stride: 5, startle: 0 },
      { x: -400, y: 302, min: -438, max: -362, axis: 'x', dir: -1, speed: 14, coat: '#7a5c44', hair: '#1e1c20', stride: 9, startle: 0 },
    ];

    this.popups = [];
  }

  _makeVehicle(kind, loop, startDist, baseSpeed, bodyColor = '#1c2128', roofColor = '#2a313b') {
    const pos = sampleLoop(loop, startDist);
    return {
      kind, // 'cab' | 'van' | 'hatch'
      loop,
      dist: startDist,
      x: pos.x,
      y: pos.y,
      angle: pos.angle,
      speed: baseSpeed,
      baseSpeed,
      braking: false,
      length: kind === 'van' ? 40 : kind === 'cab' ? 34 : 30,
      width: kind === 'van' ? 18 : 16,
      bodyColor: kind === 'van' ? '#b8322c' : kind === 'cab' ? '#1c2128' : bodyColor,
      roofColor: kind === 'van' ? '#d4423b' : kind === 'cab' ? '#282f3a' : roofColor,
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
        const inCloseZone = Math.abs(lx) < halfL + 12 && Math.abs(ly) < halfW + 12;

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
          bike.vx = (wx / len) * Math.max(45, bike.speed * 0.55);
          bike.vy = (wy / len) * Math.max(45, bike.speed * 0.55);

          if (v.hornCooldown <= 0) {
            v.hornCooldown = 2.2;
            if (callbacks.onHorn) callbacks.onHorn();
          }
          if (callbacks.onBump) callbacks.onBump(0.85);
        } else if (inCloseZone && v.nearMissCooldown <= 0 && bike.speed > 78) {
          // Arm candidate while closely passing at speed — do NOT pay out yet!
          v.nearMissCandidate = true;
        } else if (!inCloseZone && v.nearMissCandidate) {
          // Cleanly cleared the vehicle without hitting it -> award Near-Miss!
          v.nearMissCandidate = false;
          v.nearMissCooldown = 3.5;
          this.popups.push({ x: bike.x, y: bike.y - 16, text: 'NEAR MISS +£5 & BOOST', life: 1.25 });
          if (callbacks.onNearMiss) callbacks.onNearMiss(5);
        }
      } else {
        v.nearMissCandidate = false;
      }
    }

    // 2. Update strolling pedestrians
    for (const p of this.peds) {
      if (p.startle > 0) p.startle -= dt;
      const move = p.speed * (p.startle > 0 ? 1.55 : 1) * dt;
      p.stride += move;
      if (p.axis === 'x') {
        p.x += p.dir * move;
        if (p.x > p.max) { p.x = p.max; p.dir = -1; }
        if (p.x < p.min) { p.x = p.min; p.dir = 1; }
      } else {
        p.y += p.dir * move;
        if (p.y > p.max) { p.y = p.max; p.dir = -1; }
        if (p.y < p.min) { p.y = p.min; p.dir = 1; }
      }
      if (playerActive && bike.speed > 45) {
        if (Math.hypot(bike.x - p.x, bike.y - p.y) < 22) {
          p.startle = 1.2;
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
      const heading = p.axis === 'x' ? (p.dir > 0 ? 0 : Math.PI) : (p.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
      const bob = Math.sin(p.stride * 0.32) * 1.4;
      const px = Math.round(p.x);
      const py = Math.round(p.y);

      ctx.save();
      ctx.translate(px, py);
      ctx.fillStyle = 'rgba(10, 14, 20, 0.4)';
      ctx.beginPath();
      ctx.ellipse(1, 2.5, 5, 6, heading, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(heading);
      // Shoulders/coat
      ctx.fillStyle = '#12161d';
      ctx.fillRect(-4, -6, 8, 12);
      ctx.fillStyle = p.coat;
      ctx.fillRect(-3, -5, 6, 10);
      // Head
      ctx.fillStyle = '#12161d';
      ctx.beginPath();
      ctx.arc(Math.round(bob * 0.3), 0, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p.hair;
      ctx.beginPath();
      ctx.arc(Math.round(bob * 0.3), 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawVehicles(ctx) {
    for (const v of this.vehicles) {
      const hl = v.length / 2;
      const hw = v.width / 2;

      ctx.save();
      ctx.translate(Math.round(v.x), Math.round(v.y));
      ctx.rotate(v.angle);

      // Ground drop shadow
      ctx.fillStyle = 'rgba(8, 12, 18, 0.48)';
      ctx.fillRect(-hl + 2, -hw + 2, v.length, v.width);

      // Outer body + dark 1px outline
      ctx.fillStyle = '#0e1218';
      ctx.fillRect(-hl - 1, -hw - 1, v.length + 2, v.width + 2);
      ctx.fillStyle = v.bodyColor;
      ctx.fillRect(-hl, -hw, v.length, v.width);

      // Windscreen & rear window
      ctx.fillStyle = '#3c5266';
      ctx.fillRect(hl - 9, -hw + 2, 5, v.width - 4);
      ctx.fillStyle = '#6c8da6';
      ctx.fillRect(hl - 8, -hw + 3, 2, v.width - 6);

      if (v.kind !== 'van') {
        ctx.fillStyle = '#314454';
        ctx.fillRect(-hl + 3, -hw + 2, 4, v.width - 4);
      }

      // Roof cabin panel
      ctx.fillStyle = v.roofColor;
      const roofX = v.kind === 'van' ? -hl + 2 : -hl + 8;
      const roofW = v.kind === 'van' ? v.length - 12 : v.length - 18;
      ctx.fillRect(roofX, -hw + 2, roofW, v.width - 4);

      // London Black Cab iconic glowing amber TAXI roof light!
      if (v.kind === 'cab') {
        ctx.fillStyle = '#12161d';
        ctx.fillRect(2, -3.5, 4, 7);
        ctx.fillStyle = '#ffbe3d';
        ctx.fillRect(2.5, -2.5, 3, 5);
      }

      // Red van roof ribs
      if (v.kind === 'van') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        for (let rx = -hl + 6; rx < hl - 13; rx += 5) {
          ctx.fillRect(rx, -hw + 3, 1, v.width - 6);
        }
      }

      // Twin warm headlights
      ctx.fillStyle = '#fff5cc';
      ctx.fillRect(hl - 1, -hw + 2, 2, 3);
      ctx.fillRect(hl - 1, hw - 5, 2, 3);

      // Red tail lights (brighter when braking!)
      ctx.fillStyle = v.braking ? '#ff3b3b' : '#a82525';
      ctx.fillRect(-hl - 1, -hw + 2, 2, 3);
      ctx.fillRect(-hl - 1, hw - 5, 2, 3);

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
