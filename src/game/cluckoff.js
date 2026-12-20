import { chooseLook, paintCivilian } from './civilians.js';
import { jobStops, northernStops, streetDistance } from './destinations.js';

// Enterable Cluck Off Takeaway Interior & Repeatable Doorstep Delivery Hustle

// Exterior bottom-right entrance door of Cluck Off (building x: 68..188, y: -48..64)
export const CLUCK_OFF_DOOR_OUTSIDE = { x: 168, y: 74 };

// Curated delivery drop-offs ONLY at buildings with clearly visible front doors!
export const DELIVERY_SPOTS = [
  ...northernStops.map(stop=>({...stop,seconds:Math.ceil(streetDistance(CLUCK_OFF_DOOR_OUTSIDE,stop)/66)+5})) ,
  // Sodden Green High Street
  { id: 'pub', seconds: 8, name: 'The Soggy Duck · High St', x: 546, y: 74, doorX: 546, doorY: 62 },
  { id: 'books', seconds: 9, name: 'Books & Curios · High St', x: 589, y: 74, doorX: 589, doorY: 62 },
  // Sodden Green Mews Backstreet
  { id: 'barbers', seconds: 9, name: 'Sodden Barbers · Mews', x: 154, y: 362, doorX: 154, doorY: 347 },
  { id: 'launderette', seconds: 11, name: 'Coin Launderette · Mews', x: 472, y: 362, doorX: 472, doorY: 347 },
  { id: 'cafe', seconds: 12, name: 'Sodden Cafe · Mews', x: 614, y: 362, doorX: 614, doorY: 347 },
  // Baitman Street Semi-Detached Houses (including Western extension)
  { id: 'bateson_4', seconds: 10, name: 'No. 4 Baitman Street', x: -4, y: 74, doorX: -4, doorY: 62 },
  { id: 'bateson_12', seconds: 11, name: 'No. 12 Baitman Street', x: -136, y: 74, doorX: -136, doorY: 62 },
  { id: 'bateson_20', seconds: 12, name: 'No. 20 Baitman Street', x: -270, y: 74, doorX: -270, doorY: 62 },
  { id: 'bateson_44', seconds: 15, name: 'No. 44 Baitman Street', x: -654, y: 74, doorX: -654, doorY: 62 },
  { id: 'bateson_62', seconds: 18, name: 'No. 62 Baitman Street', x: -888, y: 74, doorX: -888, doorY: 62 },
  // Moorfields Estate Council Flats & Slopsburys (visible residential/shop doors only — no car parks!)
  { id: 'moorfields_a', seconds: 25, name: 'Moorfields Flats · Block A', x: -718, y: 1004, doorX: -732, doorY: 992 },
  { id: 'moorfields_b', seconds: 23, name: 'Moorfields Flats · Block B', x: -282, y: 1004, doorX: -282, doorY: 992 },
  { id: 'moorfields_c', seconds: 30, name: 'Moorfields Flats · Block C', x: -732, y: 1274, doorX: -732, doorY: 1262 },
  { id: 'slopsburys', seconds: 27, name: 'Slopsburys · Moorfields', x: -185, y: 1274, doorX: -185, doorY: 1262 },
].map(s=>({...s,seconds:Math.round(s.seconds*.83)}));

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

    // Interactive zones: Counter (Craig & delivery pickup) + Exit doormat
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
        return { id: 'counter', verb: 'TALK', sub: 'CRAIG', label: 'TALK TO CRAIG' };
      }
      if (missionState === 'complete') {
        if (hasActiveDelivery) {
          return { id: 'counter', verb: 'ORDER', sub: 'IN PROGRESS', label: 'CHECK ACTIVE DELIVERY' };
        }
        return { id: 'counter', verb: 'WORK', sub: 'DELIVERY RUN', label: 'GRAB DELIVERY ORDER (£50–£180)' };
      }
      return { id: 'counter', verb: 'TALK', sub: 'CRAIG', label: 'TALK TO CRAIG' };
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

export const CUSTOMER_LINES = {
  excellent: [
    "Fucking hell, you fly here or what?",
    "Still piping hot! Legend, mate.",
    "Bruv, I literally just ordered.",
    "Nah, you're getting five stars for that.",
    "That's what I'm talking about, my guy!",
    "You need a job at Royal Mail, sort them out.",
    "Absolute baller. Keep the change.",
    "Chicken's hotter than my missus. Cheers!",
  ],
  good: [
    "Nice one, mate.",
    "Cheers boss, have a good one.",
    "Little bit squashed but it'll do.",
    "Sound, been looking forward to this.",
    "Where's the garlic mayo? Ah, whatever.",
    "Safe, my guy.",
    "Not bad for Cluck Off, actually.",
    "Cheers. Mind yourself on that bike.",
  ],
  poor: [
    "Did you come via fucking Manchester?",
    "Mate, my drink's wearing my chips.",
    "You been doing wheelies with my dinner?",
    "What am I meant to do with this?",
    "Brilliant. Cold chicken. Lovely.",
    "I've aged about six years waiting for that.",
    "Next time I'll just fucking walk there.",
    "You ain't getting a tip, I'll tell you that.",
  ],
  terrible: [
    "What the fuck is that supposed to be?",
    "Did you run it over yourself, you prick?",
    "My burger's flatter than your tyres, mate.",
    "You taking the absolute piss?",
    "Fuck off, I'm getting a refund.",
    "Looks like you've been sat on it, you muppet.",
    "I've seen better scran in a fucking bin.",
    "Tell Cluck Off they can actually cluck off.",
    "Where's the rest of it, you hungry bastard?",
    "My nan delivers quicker and she's fucking dead.",
  ],
  police: [
    "Why the fuck have you brought the police to my house?",
    "Mate, I ordered chicken, not a crime scene.",
    "Is that siren for you?",
    "Just give me the bag and fuck off, quick!",
  ],
};

export function customerMood(job) {
  if (job.condition <= 40 || job.elapsed >= job.timeLimit * 1.4) return 'terrible';
  if (job.condition < 80 || job.timeLeft <= 0) return 'poor';
  if (job.condition === 100 && job.timeLeft >= job.timeLimit * 0.3) return 'excellent';
  return 'good';
}

export class DeliveryManager {
  constructor(residents = []) {
    this.residents = residents;
    this.active = null;      // Current hot-food delivery job
    this.entering = null;    // Post-delivery customer walking back into their house
    this.lastSpotId = null;
    this.completedCount = 0;
    this.recentLines = [];
  }

  startRandomOrder() {
    const pool = DELIVERY_SPOTS.filter((s) => s.id !== this.lastSpotId);
    const [spot] = jobStops(this,CLUCK_OFF_DOOR_OUTSIDE, pool);
    this.lastSpotId = spot.id;

    // Straight-line + street factor distance from Cluck Off (168, 74)
    const dist = Math.hypot(spot.x - CLUCK_OFF_DOOR_OUTSIDE.x, spot.y - CLUCK_OFF_DOOR_OUTSIDE.y);
    const distNorm = Math.max(0, Math.min(1, (dist - 160) / 1180));

    // Scales cleanly from £50 (short slow drop) up to £180 with northern mileage
    const basePay = Math.round(50 + distNorm * 55) + (spot.north ? Math.round(spot.seconds*.8) : 0);
    const maxTip = Math.round(25 + distNorm * 20);    // +£25 .. +£45
    // Street layout and bridge detours matter more than straight-line distance.
    const timeLimit = spot.seconds;

    this.active = {
      spot,
      customerIdx: chooseLook(spot, this.residents),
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

  customerReaction(job, heat) {
    const mood = heat > 0 && Math.random() < 0.25 ? 'police' : customerMood(job);
    const choices = CUSTOMER_LINES[mood].filter(line => !this.recentLines.includes(line));
    const line = choices[Math.floor(Math.random() * choices.length)];
    this.recentLines.push(line);
    if (this.recentLines.length > 3) this.recentLines.shift();
    return line;
  }

  completeDelivery(heat = 0) {
    if (!this.active) return null;
    const job = this.active;
    const speedRatio = job.timeLimit > 0 ? Math.max(0, Math.min(1, job.timeLeft / job.timeLimit)) : 0;
    const onTime = job.timeLeft > 0;
    const fraction = job.condition / 100;
    const tip = Math.round(speedRatio * job.maxTip);
    const gross = onTime ? Math.min(job.spot.north ? 180 : 150, job.basePay + tip) : job.basePay / 2;
    const total = Math.round(gross * fraction);

    // Trigger short customer animation walking back through their front door!
    this.entering = {
      x: job.spot.x,
      startY: job.spot.y,
      doorX: job.spot.doorX,
      doorY: job.spot.doorY,
      customerIdx: job.customerIdx,
      timer: 0,
      duration: 3,
      line: this.customerReaction(job, heat),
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
      paintCivilian(ctx, textures, this.active.customerIdx);
      ctx.restore();

      if (dist < 115 && world) {
        world.drawSpeechBubble(ctx, s.x, s.y - 14, dist < 44 ? 'THAT MINE?' : 'OVER HERE!');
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
      ctx.rotate(Math.atan2(e.doorY - e.startY, e.doorX - e.x));
      paintCivilian(ctx, textures, e.customerIdx, walkT > 0 && walkT < 1 ? walkT * Math.hypot(e.doorX-e.x, e.doorY-e.startY) : 0);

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
