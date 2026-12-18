import { pickDestinations, routeSeconds } from './destinations.js';

// Enterable Cluck Off Takeaway Interior & Repeatable Doorstep Delivery Hustle

// Exterior bottom-right entrance door of Cluck Off (building x: 68..188, y: -48..64)
export const CLUCK_OFF_DOOR_OUTSIDE = { x: 168, y: 74 };

// Curated delivery drop-offs ONLY at buildings with clearly visible front doors!
export const DELIVERY_SPOTS = [
  // Sodden Green High Street
  { id: 'pub', name: 'The Soggy Duck · High St', x: 586, y: 74, doorX: 586, doorY: 62 },
  { id: 'books', name: 'Books & Curios · High St', x: 664, y: 74, doorX: 664, doorY: 62 },
  // Sodden Green Mews Backstreet
  { id: 'barbers', name: 'Sodden Barbers · Mews', x: 154, y: 358, doorX: 154, doorY: 347 },
  { id: 'launderette', name: 'Coin Launderette · Mews', x: 472, y: 358, doorX: 472, doorY: 347 },
  { id: 'cafe', name: 'Sodden Cafe · Mews', x: 614, y: 358, doorX: 614, doorY: 347 },
  // Bateson Road Semi-Detached Houses (including Western extension)
  { id: 'bateson_4', name: 'No. 4 Bateson Road', x: -4, y: 74, doorX: -4, doorY: 62 },
  { id: 'bateson_12', name: 'No. 12 Bateson Road', x: -136, y: 74, doorX: -136, doorY: 62 },
  { id: 'bateson_20', name: 'No. 20 Bateson Road', x: -270, y: 74, doorX: -270, doorY: 62 },
  { id: 'bateson_44', name: 'No. 44 Bateson Road', x: -654, y: 74, doorX: -654, doorY: 62 },
  { id: 'bateson_62', name: 'No. 62 Bateson Road', x: -888, y: 74, doorX: -888, doorY: 62 },
  // Bateson Park Terrace
  { id: 'bateson_park', name: 'Bateson Park Terraces', x: -176, y: 334, doorX: -176, doorY: 323 },
  // Moorfields Estate Council Flats & Slopsburys (visible residential/shop doors only — no car parks!)
  { id: 'moorfields_a', name: 'Moorfields Flats · Block A', x: -732, y: 1004, doorX: -732, doorY: 992 },
  { id: 'moorfields_b', name: 'Moorfields Flats · Block B', x: -282, y: 1004, doorX: -282, doorY: 992 },
  { id: 'moorfields_c', name: 'Moorfields Flats · Block C', x: -732, y: 1274, doorX: -732, doorY: 1262 },
  { id: 'slopsburys', name: 'Slopsburys · Moorfields', x: -185, y: 1274, doorX: -185, doorY: 1262 },
];

export class CluckOffInterior {
  constructor(textures) {
    this.t = textures;
    this.width = 384;
    this.height = 216;

    // Spawn just inside the bottom-right CLUCK OFF doormat
    this.player = {
      x: 304,
      y: 168,
      heading: -Math.PI / 2,
      stride: 0,
      walking: false,
      radius: 7,
    };

    // Walkable obstacle boxes matching cluckOffInterior.png (384x216)
    this.colliders = [
      { x: 40, y: 20, w: 304, h: 102 },  // Serving counter, drinks chiller & kitchen behind it
      { x: 38, y: 120, w: 46, h: 68 },   // Left takeaway dining tables & bin
      { x: 310, y: 92, w: 38, h: 72 },   // Right storage box shelves
      { x: 134, y: 178, w: 80, h: 20 },  // Red counter bar stools along front window
    ];

    // Interactive zones: Counter (Counter Bloke & delivery pickup) + Exit doormat
    this.zones = {
      counter: { x: 162, y: 130, r: 38 },
      exit: { x: 304, y: 184, r: 24 },
    };
  }

  enter() {
    this.player.x = 304;
    this.player.y = 166;
    this.player.heading = -Math.PI / 2;
    this.player.stride = 0;
    this.player.walking = false;
  }

  update(dt, input) {
    const speed = 78;
    const vx = input.x * speed;
    const vy = input.y * speed;
    const moving = input.mag > 0.1;
    this.player.walking = moving;

    if (moving) {
      this.player.heading = Math.atan2(vy, vx);
      this.player.stride += Math.hypot(vx, vy) * dt;
    }

    let nx = Math.max(40 + this.player.radius, Math.min(344 - this.player.radius, this.player.x + vx * dt));
    let ny = Math.max(122 + this.player.radius, Math.min(194 - this.player.radius, this.player.y + vy * dt));

    for (const box of this.colliders) {
      const cx = Math.max(box.x, Math.min(nx, box.x + box.w));
      const cy = Math.max(box.y, Math.min(ny, box.y + box.h));
      const dx = nx - cx;
      const dy = ny - cy;
      const distSq = dx * dx + dy * dy;
      const r = this.player.radius;
      if (distSq < r * r) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          nx += (dx / dist) * (r - dist);
          ny += (dy / dist) * (r - dist);
        }
      }
    }

    this.player.x = nx;
    this.player.y = ny;
  }

  getActivePrompt(missionState, hasActiveDelivery) {
    const p = this.player;
    if (Math.hypot(p.x - this.zones.counter.x, p.y - this.zones.counter.y) < this.zones.counter.r) {
      if (missionState === 'ride_to_shop') {
        return { id: 'counter', verb: 'TALK', sub: 'COUNTER BLOKE', label: 'TALK TO COUNTER BLOKE' };
      }
      if (missionState === 'complete') {
        if (hasActiveDelivery) {
          return { id: 'counter', verb: 'ORDER', sub: 'IN PROGRESS', label: 'CHECK ACTIVE DELIVERY' };
        }
        return { id: 'counter', verb: 'WORK', sub: 'DELIVERY RUN', label: 'GRAB DELIVERY ORDER (£50–£150)' };
      }
      return { id: 'counter', verb: 'TALK', sub: 'COUNTER BLOKE', label: 'TALK TO COUNTER BLOKE' };
    }
    if (Math.hypot(p.x - this.zones.exit.x, p.y - this.zones.exit.y) < this.zones.exit.r) {
      return { id: 'exit', verb: 'EXIT', sub: 'HIGH STREET', label: 'EXIT TO HIGH STREET' };
    }
    return null;
  }

  draw(ctx, t, world) {
    const cw = ctx.canvas.width;
    const ch = ctx.canvas.height;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0e131a';
    ctx.fillRect(0, 0, cw, ch);

    const padTop = 26;
    const padBottom = 10;
    const padX = 16;
    const availW = Math.max(120, cw - padX * 2);
    const availH = Math.max(100, ch - padTop - padBottom);
    const fitScale = Math.min(availW / this.width, availH / this.height, 0.84);

    const drawW = Math.round(this.width * fitScale);
    const drawH = Math.round(this.height * fitScale);
    const ox = Math.floor((cw - drawW) / 2);
    const oy = Math.floor(padTop + (availH - drawH) / 2);

    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(fitScale, fitScale);
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(-4, -3, this.width + 8, this.height + 8);

    if (this.t.cluckOffInterior) {
      ctx.drawImage(this.t.cluckOffInterior, 0, 0, this.width, this.height);
    }

    const p = this.player;
    const nearCounter = Math.hypot(p.x - this.zones.counter.x, p.y - this.zones.counter.y) < this.zones.counter.r;
    const nearExit = Math.hypot(p.x - this.zones.exit.x, p.y - this.zones.exit.y) < this.zones.exit.r;

    this._drawFloorPad(ctx, this.zones.counter.x, this.zones.counter.y, '#f6c445', '246, 196, 69', t, nearCounter);
    this._drawFloorPad(ctx, this.zones.exit.x, this.zones.exit.y, '#e2e8f0', '226, 232, 240', t, nearExit);

    world.drawRiderIndoors(
      ctx,
      this.player.x,
      this.player.y,
      this.player.heading,
      this.player.stride,
      this.player.walking,
      1.18
    );

    ctx.restore();

    const toNorm = (zx, zy) => ({
      nx: (ox + zx * fitScale) / cw,
      ny: (oy + (zy - 14) * fitScale) / ch,
    });
    return {
      counter: { ...toNorm(this.zones.counter.x, this.zones.counter.y), active: nearCounter },
      exit: { ...toNorm(this.zones.exit.x, this.zones.exit.y), active: nearExit },
    };
  }

  _drawFloorPad(ctx, x, y, hex, rgb, t, active) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);
    const r = (active ? 11 : 9) + pulse * 1.4;

    ctx.save();
    const grad = ctx.createRadialGradient(x, y, 1, x, y, r + 5);
    grad.addColorStop(0, `rgba(${rgb}, ${active ? 0.44 : 0.26})`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r + 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(${rgb}, ${active ? 0.95 : 0.68})`;
    ctx.lineWidth = active ? 1.5 : 1;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export class DeliveryManager {
  constructor() {
    this.active = null;      // Current hot-food delivery job
    this.entering = null;    // Post-delivery customer walking back into their house
    this.lastSpotId = null;
    this.completedCount = 0;
  }

  startRandomOrder() {
    const pool = DELIVERY_SPOTS.filter((s) => s.id !== this.lastSpotId);
    const [spot] = pickDestinations(CLUCK_OFF_DOOR_OUTSIDE, pool);
    this.lastSpotId = spot.id;

    // Straight-line + street factor distance from Cluck Off (168, 74)
    const dist = Math.hypot(spot.x - CLUCK_OFF_DOOR_OUTSIDE.x, spot.y - CLUCK_OFF_DOOR_OUTSIDE.y);
    const distNorm = Math.max(0, Math.min(1, (dist - 160) / 1180));

    // Scales cleanly from £50 (short slow drop) up to £150 (long cross-river fast drop)
    const basePay = Math.round(50 + distNorm * 55);   // £50 .. £105
    const maxTip = Math.round(25 + distNorm * 20);    // +£25 .. +£45
    const timeLimit = Math.max(Math.round(16 + distNorm * 22), routeSeconds(CLUCK_OFF_DOOR_OUTSIDE, [spot]));

    this.active = {
      spot,
      customerIdx: Math.floor(Math.random() * 4),
      basePay,
      maxTip,
      timeLimit,
      timeLeft: timeLimit,
      condition: 100,
      damageCooldown: 0,
      elapsed: 0,
    };
    return this.active;
  }

  cancel() {
    this.active = null;
    this.entering = null;
  }

  update(dt) {
    if (this.active) {
      this.active.damageCooldown = Math.max(0, this.active.damageCooldown - dt);
      this.active.elapsed += dt;
      this.active.timeLeft = Math.max(0, this.active.timeLeft - dt);
    }
    if (this.entering) {
      this.entering.timer += dt;
      if (this.entering.timer >= this.entering.duration) {
        this.entering = null;
      }
    }
  }

  isNearCustomer(bike) {
    if (!this.active) return false;
    return Math.hypot(bike.x - this.active.spot.x, bike.y - this.active.spot.y) < 38;
  }

  damageFood(impact) {
    const job = this.active;
    if (!job || job.damageCooldown > 0 || impact < 0.35) return null;
    const loss = impact >= 0.9 ? 40 : impact >= 0.65 ? 25 : 10;
    job.condition = Math.max(0, job.condition - loss);
    job.damageCooldown = 0.85;
    if (!job.condition) this.cancel();
    return { condition: job.condition, loss };
  }

  completeDelivery() {
    if (!this.active) return null;
    const job = this.active;
    const speedRatio = job.timeLimit > 0 ? Math.max(0, Math.min(1, job.timeLeft / job.timeLimit)) : 0;
    const onTime = job.timeLeft > 0;
    const fraction = job.condition / 100;
    const tip = Math.round(speedRatio * job.maxTip);
    const gross = onTime ? Math.min(150, job.basePay + tip) : job.basePay / 2;
    const total = Math.round(gross * fraction);

    // Trigger short customer animation walking back through their front door!
    this.entering = {
      x: job.spot.x,
      startY: job.spot.y,
      doorX: job.spot.doorX,
      doorY: job.spot.doorY,
      customerIdx: job.customerIdx,
      timer: 0,
      duration: 1.25,
    };

    this.active = null;
    this.completedCount += 1;
    return {
      total,
      basePay: job.basePay,
      tip: onTime ? total - Math.round(job.basePay * fraction) : 0,
      condition: job.condition,
      spotName: job.spot.name,
      onTime,
    };
  }

  getObjectiveMarker() {
    if (!this.active) return null;
    return { x: this.active.spot.x, y: this.active.spot.y, color: '#f6c445' };
  }

  draw(ctx, textures, t, bike, world) {
    const sheet = textures.deliveryCustomers;
    const cell = 28;
    const size = 22;

    // 1. Waiting hungry customer standing outside their visible front door
    if (this.active) {
      const s = this.active.spot;
      const pulse = 0.5 + 0.5 * Math.sin(t * 5);

      // Subtle glowing golden drop-off ring on the pavement
      ctx.save();
      ctx.strokeStyle = `rgba(246, 196, 69, ${(0.55 + pulse * 0.35).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(s.x, s.y + 4, 12 + pulse * 2, 0, Math.PI * 2);
      ctx.stroke();

      // Ground shadow
      ctx.fillStyle = 'rgba(8, 12, 18, 0.45)';
      ctx.beginPath();
      ctx.ellipse(s.x + 1, s.y + 3, 7, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Face slightly toward approaching rider (otherwise face south toward the street)
      const dx = bike.x - s.x;
      const dy = bike.y - s.y;
      const dist = Math.hypot(dx, dy);
      const heading = dist < 130 ? Math.atan2(dy, dx) : Math.PI / 2;
      const bob = Math.sin(t * 4.2) * 0.7;

      ctx.translate(Math.round(s.x), Math.round(s.y + bob));
      ctx.rotate(heading);
      if (sheet) {
        ctx.drawImage(sheet, this.active.customerIdx * cell, 0, cell, cell, -size / 2, -size / 2, size, size);
      }
      ctx.restore();

      if (dist < 115 && world) {
        world.drawSpeechBubble(ctx, s.x, s.y - 14, dist < 44 ? 'CHEERS MATE!' : 'OVER HERE!');
      }
    }

    // 2. Post-delivery animation: customer takes the bag, turns to their door, steps inside!
    if (this.entering) {
      const e = this.entering;
      const p = Math.min(1, e.timer / e.duration);
      // 0..0.22: turn toward door; 0.22..0.82: walk to doorstep; 0.82..1.0: slip inside door
      const walkT = Math.max(0, Math.min(1, (p - 0.18) / 0.68));
      const curX = e.x + (e.doorX - e.x) * walkT;
      const curY = e.startY + (e.doorY - e.startY) * walkT;
      const sway = walkT > 0 && walkT < 1 ? Math.sin(p * 26) * 0.16 : 0;
      const alpha = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1;

      // Warm indoor doorway light spilling onto the doorstep as they open their front door!
      if (p > 0.35) {
        const doorGlow = p < 0.82 ? Math.min(1, (p - 0.35) / 0.25) : Math.max(0, 1 - (p - 0.82) / 0.18);
        ctx.save();
        ctx.fillStyle = `rgba(255, 212, 118, ${(doorGlow * 0.45).toFixed(2)})`;
        ctx.fillRect(Math.round(e.doorX) - 7, Math.round(e.doorY) - 2, 14, 9);
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(Math.round(curX), Math.round(curY));

      // Ground shadow
      ctx.fillStyle = 'rgba(8, 12, 18, 0.38)';
      ctx.beginPath();
      ctx.ellipse(1, 2.5, 6.5, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Facing north (-PI/2) into their doorway
      ctx.rotate(-Math.PI / 2 + sway);
      if (sheet) {
        ctx.drawImage(sheet, e.customerIdx * cell, 0, cell, cell, -size / 2, -size / 2, size, size);
      }

      // Little brown Cluck Off takeaway bag in their right hand!
      ctx.fillStyle = '#181410';
      ctx.fillRect(4, 4, 6, 5);
      ctx.fillStyle = '#c89d66';
      ctx.fillRect(5, 5, 4, 3);
      ctx.fillStyle = '#f6c445';
      ctx.fillRect(6, 6, 2, 1);
      ctx.restore();
    }
  }
}
