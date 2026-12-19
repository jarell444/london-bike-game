import { pickDestinations, routeSeconds } from './destinations.js';

// Enterable Leroy's House Interior (No. 28 Bateson Rd), Mission 2 ("Green Run") & Repeatable Side Hustles

export const LEROY_DOOR_OUTSIDE = { x: -397, y: 74 };

function maybeBingChow(text, chance = 0.38) {
  if (Math.random() >= chance) return text;
  const variants = [' Bing-chow.', ' Go on then — bing-chow.', ' Bing-chow!'];
  return text + variants[Math.floor(Math.random() * variants.length)];
}

export class LeroyInterior {
  constructor(textures) {
    this.t = textures;
    this.width = 384;
    this.height = 216;

    // Spawn cleanly on the floorboards right inside the bottom-center dark-plum front door
    this.player = {
      x: 192,
      y: 132,
      heading: -Math.PI / 2,
      stride: 0,
      walking: false,
      radius: 7,
    };

    // Walkable obstacle boxes tightly matched to plastered leroyInterior.png (384x216)
    this.colliders = [
      { x: 36, y: 40, w: 116, h: 48 },   // Top-left floor lamp & leather sofa
      { x: 86, y: 90, w: 52, h: 32 },    // Living room coffee table
      { x: 32, y: 76, w: 34, h: 86 },    // Left TV cabinet & radiator
      { x: 42, y: 138, w: 44, h: 26 },   // Bottom-left cardboard box & newspapers
      { x: 216, y: 48, w: 88, h: 68 },   // Leroy's L-shaped CCTV desk & seated Leroy
      { x: 298, y: 56, w: 54, h: 108 },  // Right duffel bag, boxes, steel safe & bar heater
    ];

    // Interactive zones: Leroy's CCTV Desk + Front Door Exit
    this.zones = {
      desk: { x: 244, y: 124, r: 34 },
      exit: { x: 192, y: 138, r: 22 },
    };
  }

  enter() {
    this.player.x = 192;
    this.player.y = 132;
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

    let nx = Math.max(38 + this.player.radius, Math.min(346 - this.player.radius, this.player.x + vx * dt));
    let ny = Math.max(66 + this.player.radius, Math.min(144 - this.player.radius, this.player.y + vy * dt));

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

  getActivePrompt(m2Status, hustle) {
    const p = this.player;
    if (Math.hypot(p.x - this.zones.desk.x, p.y - this.zones.desk.y) < this.zones.desk.r) {
      if (m2Status === 'invite_open') {
        return { id: 'desk', verb: 'WORK', sub: 'LEROY', label: 'TALK TO LEROY' };
      }
      if (m2Status === 'return_cash') {
        return { id: 'desk', verb: 'HAND IN', sub: '£550 CASH', label: 'HAND CASH TO LEROY' };
      }
      if (m2Status === 'complete') {
        if (hustle && hustle.active) {
          if (hustle.active.stage === 'return') {
            return { id: 'desk', verb: 'HAND IN', sub: 'GET PAID', label: 'COLLECT CUT FROM LEROY' };
          }
          return { id: 'desk', verb: 'JOB', sub: 'IN PROGRESS', label: 'CHECK ACTIVE HUSTLE' };
        }
        return { id: 'desk', verb: 'WORK', sub: 'SIDE HUSTLE', label: 'GRAB RANDOM JOB FROM LEROY' };
      }
      return { id: 'desk', verb: 'TALK', sub: 'LEROY', label: 'TALK TO LEROY' };
    }
    if (Math.hypot(p.x - this.zones.exit.x, p.y - this.zones.exit.y) < this.zones.exit.r) {
      return { id: 'exit', verb: 'EXIT', sub: 'BATESON RD', label: 'EXIT TO BATESON RD' };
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

    // Leroy is painted natively seated in his swivel chair in leroyInterior.png!
    if (this.t.leroyInterior) {
      ctx.drawImage(this.t.leroyInterior, 0, 0, this.width, this.height);
    }

    // Subtle soft ambient shimmer from the 3 CCTV monitors
    const flicker = 0.08 + 0.04 * Math.sin(t * 6.2);
    const cctvGlow = ctx.createRadialGradient(256, 62, 4, 256, 66, 36);
    cctvGlow.addColorStop(0, `rgba(110, 224, 255, ${flicker.toFixed(2)})`);
    cctvGlow.addColorStop(1, 'rgba(110, 224, 255, 0)');
    ctx.fillStyle = cctvGlow;
    ctx.fillRect(216, 32, 84, 68);

    const p = this.player;
    const nearDesk = Math.hypot(p.x - this.zones.desk.x, p.y - this.zones.desk.y) < this.zones.desk.r;
    const nearExit = Math.hypot(p.x - this.zones.exit.x, p.y - this.zones.exit.y) < this.zones.exit.r;

    this._drawFloorPad(ctx, this.zones.desk.x, this.zones.desk.y, '#c084fc', '192, 132, 252', t, nearDesk);
    this._drawFloorPad(ctx, this.zones.exit.x, this.zones.exit.y, '#e2e8f0', '226, 232, 240', t, nearExit);

    world.drawRiderIndoors(
      ctx,
      this.player.x,
      this.player.y,
      this.player.heading,
      this.player.stride,
      this.player.walking,
      1.28
    );

    ctx.restore();

    const toNorm = (zx, zy) => ({
      nx: (ox + zx * fitScale) / cw,
      ny: (oy + (zy - 14) * fitScale) / ch,
    });
    return {
      desk: { ...toNorm(this.zones.desk.x, this.zones.desk.y), active: nearDesk },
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

export class GreenRunMission {
  constructor() {
    // 'locked' | 'awaiting_call' | 'invite_open' | 'active_drops' | 'return_cash' | 'complete'
    this.status = 'locked';
    this.callDelay = 1.2;
    this.cashHeld = 0;
    this.drops = [];
  }

  syncFromSave(saveData) {
    if (saveData.mission2Done) {
      this.status = 'complete';
      this.drops = [];
      this.cashHeld = 0;
    } else if (saveData.leroyCalled) {
      this.status = 'invite_open';
      this.drops = [];
      this.cashHeld = 0;
    } else if (saveData.mission1Done && saveData.visitedLockup) {
      this.status = 'awaiting_call';
      this.callDelay = 1.2;
      this.drops = [];
      this.cashHeld = 0;
    } else {
      this.status = 'locked';
      this.callDelay = 1.2;
      this.drops = [];
      this.cashHeld = 0;
    }
  }

  onLockupVisited() {
    if (this.status === 'locked') {
      this.status = 'awaiting_call';
      this.callDelay = 1.1;
    }
  }

  isHouseUnlocked() {
    return (
      this.status === 'invite_open' ||
      this.status === 'active_drops' ||
      this.status === 'return_cash' ||
      this.status === 'complete'
    );
  }

  isActiveJob() {
    return this.status === 'active_drops' || this.status === 'return_cash';
  }

  tickCallTimer(dt, canRing) {
    if (this.status !== 'awaiting_call' || !canRing) return false;
    this.callDelay -= dt;
    if (this.callDelay <= 0) {
      this.status = 'invite_open';
      return true;
    }
    return false;
  }

  startDrops() {
    this.witnessed = false;
    this.status = 'active_drops';
    this.cashHeld = 0;
    this.drops = [
      {
        id: 'park',
        name: 'Bateson Park',
        x: -440,
        y: 268,
        cash: 250,
        variant: 1,
        heading: Math.PI * 0.72,
        done: false,
      },
      {
        id: 'alley',
        name: 'Alley across from Cluck Off',
        x: 380,
        y: 274,
        cash: 300,
        variant: 3,
        heading: -Math.PI / 2,
        done: false,
      },
    ];
  }

  getRemainingDrops() {
    return this.drops.filter((d) => !d.done);
  }

  getNearbyDrop(bike) {
    if (this.status !== 'active_drops') return null;
    for (const d of this.drops) {
      if (d.done) continue;
      if (Math.hypot(bike.x - d.x, bike.y - d.y) < 34) {
        return d;
      }
    }
    return null;
  }

  completeDrop(dropId) {
    const d = this.drops.find((item) => item.id === dropId && !item.done);
    if (!d) return null;
    d.done = true;
    this.cashHeld += d.cash;
    const remaining = this.getRemainingDrops().length;
    if (remaining === 0) {
      this.status = 'return_cash';
    }
    return { drop: d, remaining, cashHeld: this.cashHeld };
  }

  completeAtLeroy() {
    this.status = 'complete';
    this.drops = [];
    this.cashHeld = 0;
    return { payout: 250 };
  }

  getObjectiveText() {
    if (this.status === 'active_drops') {
      const rem = this.getRemainingDrops();
      if (rem.length === 2) return 'Drop bags: Bateson Park & Cluck Off Alley (0/2)';
      if (rem.length === 1) return `Drop last bag: ${rem[0].name} (1/2)`;
    }
    if (this.status === 'return_cash') {
      return `Return £${this.cashHeld} cash to Leroy's House`;
    }
    return null;
  }

  getActiveTargets() {
    if (this.status === 'active_drops') {
      return this.getRemainingDrops().map((d) => ({
        x: d.x,
        y: d.y,
        label: d.id === 'park' ? 'PARK' : 'ALLEY',
        color: '#4de0b8',
      }));
    }
    if (this.status === 'return_cash') {
      return [{ x: LEROY_DOOR_OUTSIDE.x, y: LEROY_DOOR_OUTSIDE.y, label: "LEROY'S", color: '#c084fc' }];
    }
    return [];
  }

  drawWorld(ctx, t, textures, activeMarker = null) {
    if (this.status !== 'active_drops') return;
    const pulse = 0.5 + 0.5 * Math.sin(t * 5.2);
    const sheet = textures && textures.deliveryCustomers;

    for (const d of this.drops) {
      if (d.done) continue;
      const alreadyMarked =
        activeMarker && Math.hypot(activeMarker.x - d.x, activeMarker.y - d.y) < 4;

      ctx.save();
      if (!alreadyMarked) {
        const grad = ctx.createRadialGradient(d.x, d.y, 2, d.x, d.y, 17 + pulse * 4);
        grad.addColorStop(0, 'rgba(77, 224, 184, 0.42)');
        grad.addColorStop(1, 'rgba(77, 224, 184, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 17 + pulse * 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(77, 224, 184, ${(0.55 + pulse * 0.4).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 10 + pulse * 2.5, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(10, 14, 20, 0.46)';
      ctx.beginPath();
      ctx.ellipse(d.x + 1, d.y + 3, 6.5, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      if (sheet) {
        const fw = Math.floor(sheet.width / 4);
        const fh = sheet.height;
        const bob = Math.sin(t * 3.8 + d.variant) * 0.45;
        ctx.translate(Math.round(d.x), Math.round(d.y + bob));
        ctx.rotate(d.heading + Math.PI / 2);
        ctx.drawImage(sheet, d.variant * fw, 0, fw, fh, -11, -11, 22, 22);
      } else {
        ctx.fillStyle = '#4de0b8';
        ctx.beginPath();
        ctx.arc(d.x, d.y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (!alreadyMarked) {
        const cy = d.y - 17 - pulse * 2.5;
        ctx.save();
        ctx.fillStyle = '#4de0b8';
        ctx.strokeStyle = '#10151c';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(d.x, cy + 5);
        ctx.lineTo(d.x - 4.5, cy);
        ctx.lineTo(d.x + 4.5, cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}

// === Repeatable Leroy Random Side Hustles (Post-Mission 2) ===

const HUSTLE_DROP_SPOTS = [
  { id: 'park_fountain', name: 'Bateson Park Fountain', x: -440, y: 268, heading: Math.PI * 0.72 },
  { id: 'park_south', name: 'Bateson Park South', x: -512, y: 344, heading: -Math.PI * 0.3 },
  { id: 'cut_alley', name: 'Station Cut-Through', x: 380, y: 274, heading: -Math.PI / 2 },
  { id: 'north_spur', name: 'Bateson North Spur', x: -518, y: -24, heading: Math.PI / 2 },
  { id: 'west_lane', name: 'West Lane Corner', x: 112, y: 278, heading: Math.PI },
  { id: 'east_lane', name: 'East Lane', x: 644, y: 282, heading: 0 },
  { id: 'mews_east', name: 'Mews East Corner', x: 562, y: 448, heading: -Math.PI / 2 },
  { id: 'culdesac', name: 'Bateson Cul-de-Sac', x: -56, y: 452, heading: Math.PI },
  // South Expansion — Car Park, Petrol Forecourt, Kebab Van & Moorfields Estate!
  { id: 'wharf_carpark', name: 'South Wharf Car Park', x: 512, y: 1126, heading: Math.PI },
  { id: 'bossman_kiosk', name: 'Bossman Fuels Forecourt', x: 247, y: 956, heading: Math.PI / 2 },
  { id: 'kebab_corner', name: 'Crystal Kebab', x: 578, y: 924, heading: -Math.PI / 2 },
  { id: 'moorfields_green', name: 'Moorfields Courtyard', x: -460, y: 1068, heading: 0 },
  { id: 'slopsburys', name: 'Outside Slopsburys', x: -185, y: 1278, heading: Math.PI / 2 },
];

const SNATCH_PATROLS = [
  { name: 'Sodden Green High St', y: 78, minX: 430, maxX: 675, vertical: false },
  { name: 'Bateson Road West', y: 78, minX: -820, maxX: -480, vertical: false },
  { name: 'Mews Backstreet', y: 450, minX: 155, maxX: 595, vertical: false },
  { name: 'Bateson Park South Rd', y: 404, minX: -610, maxX: -345, vertical: false },
  // South Expansion patrols along South Embankment, Riverside Way & Moorfields South Ring
  { name: 'South Embankment', y: 826, minX: -780, maxX: -40, vertical: false },
  { name: 'Riverside Way', y: 826, minX: 140, maxX: 610, vertical: false },
  { name: 'Moorfields South Ring', y: 1310, minX: -760, maxX: -60, vertical: false },
];

const STASH_SPOTS = [
  { id: 'st_alley', name: 'Cut-Through Alley', x: 380, y: 298 },
  { id: 'st_spur', name: 'North Spur Barrier', x: -518, y: -56 },
  { id: 'st_park_nw', name: 'Bateson Park Bench', x: -548, y: 252 },
  { id: 'st_park_se', name: 'Bateson Park Oak', x: -392, y: 346 },
  { id: 'st_mews_w', name: 'Mews West Corner', x: 146, y: 452 },
  { id: 'st_east_s', name: 'East Lane South', x: 694, y: 472 },
  { id: 'st_station', name: 'Behind Station Sign', x: 256, y: 76 },
  { id: 'st_bateson_e', name: 'Bateson Park East', x: -244, y: 302 },
  // South Expansion hidden envelopes
  { id: 'st_estate_mid', name: 'Moorfields Courtyard', x: -410, y: 1068 },
  { id: 'st_wharf_wall', name: 'South Wharf Car Park', x: 398, y: 1158 },
  { id: 'st_bossman', name: 'Bossman Fuels Totem', x: 332, y: 1256 },
  { id: 'st_west_ring', name: 'Western Ring Riverbank', x: -840, y: 744 },
];

const SNATCH_SHOUTS = [
  'OI! HE’S NICKED MY PHONE!', 'STOP THAT LITTLE PRICK!', 'HELP! POLICE!', 'YOU FUCKING THIEF!', 'HE’S ON THE BIKE!',
  'OI! MY PHONE!',
  'STOP HIM!!',
  'THIEF!! GET BACK HERE!',
  'MY BRAND NEW IPHONE!!',
];

export class LeroyHustleManager {
  constructor(world, bike, audio) {
    this.world = world;
    this.bike = bike;
    this.audio = audio;
    this.active = null;
    this.lastType = null;
  }

  cancel() {
    if (this.active && this.active.type === 'phone_snatch' && this.active.stage === 'chase') {
      this.audio.setChaseMode(false);
    }
    this.active = null;
  }

  isChasing() {
    return Boolean(this.active && this.active.type === 'phone_snatch' && this.active.stage === 'chase');
  }

  startRandomHustle() {
    const types = ['bag_run', 'phone_snatch', 'stash_sweep'];
    const choices = this.lastType ? types.filter((t) => t !== this.lastType) : types;
    const chosen = choices[Math.floor(Math.random() * choices.length)];
    this.lastType = chosen;

    if (chosen === 'bag_run') {
      const spots = pickDestinations(LEROY_DOOR_OUTSIDE, HUSTLE_DROP_SPOTS, 2);
      const basePay = 165 + Math.floor(Math.random() * 55); // £165–£219
      this.active = {
        type: 'bag_run',
        stage: 'work', // 'work' | 'return'
        basePay,
        elapsed: 0,
        drops: spots.map((s, i) => ({
          ...s,
          variant: (i * 2 + Math.floor(Math.random() * 2)) % 4,
          done: false,
        })),
      };
      const line = maybeBingChow(
        `Got two quick bags needing dropped — one at ${spots[0].name}, one at ${spots[1].name}. Get the cash back to my desk and I'll cut you £${basePay} plus a speed tip.`
      );
      return {
        script: [
          { speaker: 'LEROY', tag: "LEROY'S HUSTLE · BAG RUN", accent: '#c084fc', pitch: 185, text: line },
        ],
        finalLabel: 'TAKE BAGS',
      };
    }

    if (chosen === 'phone_snatch') {
      const patrol = SNATCH_PATROLS[Math.floor(Math.random() * SNATCH_PATROLS.length)];
      const pay = 225 + Math.floor(Math.random() * 76); // £225–£300
      const startX = (patrol.minX + patrol.maxX) * 0.5;
      this.active = {
        type: 'phone_snatch',
        stage: 'snatch', // 'snatch' | 'chase' | 'return'
        pay,
        areaName: patrol.name,
        target: {
          x: startX,
          y: patrol.y,
          minX: patrol.minX,
          maxX: patrol.maxX,
          dir: Math.random() < 0.5 ? 1 : -1,
          heading: 0,
          stride: 0,
          variant: Math.floor(Math.random() * 4),
        },
        chaseElapsed: 0,
        escapeProgress: 0,
        hasLOS: true,
        shoutText: '',
        shoutTimer: 0,
        lastSeenX: startX,
        lastSeenY: patrol.y,
      };
      const line = maybeBingChow(
        `Just clocked a flash punter on the cameras strolling down ${patrol.name} waving a brand-new phone about. Snatch it, shake him off, and bring it back here for £${pay}.`
      );
      return {
        script: [
          { speaker: 'LEROY', tag: "LEROY'S HUSTLE · PHONE SNATCH", accent: '#c084fc', pitch: 185, text: line },
        ],
        finalLabel: 'ON IT',
      };
    }

    // stash_sweep
    const picks = pickDestinations(LEROY_DOOR_OUTSIDE, STASH_SPOTS, 2);
    // Either envelope can be collected first. The return trip is untimed.
    const timeLimit = Math.max(42, routeSeconds(LEROY_DOOR_OUTSIDE, picks),
      routeSeconds(LEROY_DOOR_OUTSIDE, [...picks].reverse()));
    const pay = 185 + Math.floor(Math.random() * 76); // £185–£260
    this.active = {
      type: 'stash_sweep',
      stage: 'work', // 'work' | 'return'
      pay,
      timeLimit,
      timeLeft: timeLimit,
      stashes: picks.map((s) => ({ ...s, done: false })),
    };
    const line = maybeBingChow(
      `One of my runners left two cash envelopes tucked at ${picks[0].name} and ${picks[1].name}. Sweep both before anyone spots 'em and race 'em back here for £${pay}.`
    );
    return {
      script: [
        { speaker: 'LEROY', tag: "LEROY'S HUSTLE · STASH SWEEP", accent: '#c084fc', pitch: 185, text: line },
      ],
      finalLabel: 'RIDE OUT',
    };
  }

  buildReturnPayout() {
    if (!this.active || this.active.stage !== 'return') return null;
    const job = this.active;
    let total = job.pay || job.basePay || 180;
    let bonus = 0;
    let subtitle = '';

    if (job.type === 'bag_run') {
      bonus = job.elapsed < 26 ? 40 : job.elapsed < 40 ? 20 : 0;
      total = job.basePay + bonus;
      subtitle = bonus > 0 ? `+£${total} (+£${bonus} FAST RUN)` : `+£${total} · BAG RUN`;
    } else if (job.type === 'phone_snatch') {
      subtitle = `+£${total} · CLEAN SNATCH`;
    } else {
      subtitle = `+£${total} · STASH SWEEP`;
    }

    const lines = {
      bag_run: job.witnessed
        ? `My buyer had to leg it past the Old Bill! Here's your £${total}. Next time, have a look round first, yeah?`
        : `Clean drops, every quid accounted for. Here's your £${total} cut — pop back whenever you want another earner.`,
      phone_snatch: `Mint condition, not even a cracked screen! Here's £${total} straight in your hand, lad.`,
      stash_sweep: `Both envelopes safe and dry. Proper rapid that — here's your £${total} share.`,
    };
    const text = maybeBingChow(lines[job.type] || `Nice work, here's £${total}.`, 0.35);
    this.active = null;
    return {
      total,
      subtitle,
      script: [
        { speaker: 'LEROY', tag: "LEROY'S HOUSE", accent: '#c084fc', pitch: 185, text },
      ],
    };
  }

  getObjectiveText() {
    if (!this.active) return null;
    const j = this.active;
    if (j.stage === 'return') return "Return to Leroy's House (L) for your cut";
    if (j.type === 'bag_run') {
      const rem = j.drops.filter((d) => !d.done);
      return rem.length === 2
        ? `Bag Run: ${rem[0].name} & ${rem[1].name}`
        : `Bag Run: Drop at ${rem[0].name} (1/2)`;
    }
    if (j.type === 'phone_snatch') {
      return j.stage === 'chase'
        ? 'Shake the victim — break line of sight!'
        : `Snatch phone on ${j.areaName}`;
    }
    if (j.type === 'stash_sweep') {
      const rem = j.stashes.filter((s) => !s.done);
      return `Stash Sweep: Grab ${rem.length} envelope${rem.length === 1 ? '' : 's'} fast!`;
    }
    return null;
  }

  getActiveTargets() {
    if (!this.active) return [];
    const j = this.active;
    if (j.stage === 'return') {
      return [{ x: LEROY_DOOR_OUTSIDE.x, y: LEROY_DOOR_OUTSIDE.y, color: '#c084fc', dot: false }];
    }
    if (j.type === 'bag_run') {
      return j.drops
        .filter((d) => !d.done)
        .map((d) => ({ x: d.x, y: d.y, color: '#4de0b8', dot: true }));
    }
    if (j.type === 'phone_snatch') {
      if (j.stage === 'snatch') {
        return [{ x: j.target.x, y: j.target.y, color: '#f6c445', dot: true }];
      }
      return [{ x: j.target.x, y: j.target.y, color: '#f05a5a', dot: true }];
    }
    if (j.type === 'stash_sweep') {
      return j.stashes
        .filter((s) => !s.done)
        .map((s) => ({ x: s.x, y: s.y, color: '#38bdf8', dot: true }));
    }
    return [];
  }

  getNearbyAction(bike) {
    if (!this.active) return null;
    const j = this.active;
    if (j.type === 'bag_run' && j.stage === 'work' && bike.speed < 48) {
      for (const d of j.drops) {
        if (!d.done && Math.hypot(bike.x - d.x, bike.y - d.y) < 34) {
          return { kind: 'bag_drop', target: d, verb: 'DROP OFF', sub: 'BUYER' };
        }
      }
    }
    if (j.type === 'phone_snatch' && j.stage === 'snatch') {
      if (Math.hypot(bike.x - j.target.x, bike.y - j.target.y) < 36) {
        return { kind: 'snatch', target: j.target, verb: 'SNATCH', sub: 'PHONE' };
      }
    }
    if (j.type === 'stash_sweep' && j.stage === 'work') {
      for (const s of j.stashes) {
        if (!s.done && Math.hypot(bike.x - s.x, bike.y - s.y) < 34) {
          return { kind: 'stash', target: s, verb: 'GRAB', sub: 'STASH' };
        }
      }
    }
    return null;
  }

  triggerAction(bike, callbacks) {
    const act = this.getNearbyAction(bike);
    if (!act) return false;
    const j = this.active;

    if (act.kind === 'bag_drop') {
      act.target.done = true;
      const rem = j.drops.filter((d) => !d.done).length;
      if (rem === 0) {
        j.stage = 'return';
        callbacks.onBanner('ALL DROPPED', "RETURN TO LEROY'S HOUSE", 2.8, { slim: true, sfx: 'delivery' });
        callbacks.onToast("Bags dropped! Race back to Leroy's desk (L) for your cut.", 3.2);
      } else {
        callbacks.onBanner('BAG DROPPED', '1 DROP LEFT', 2.4, { slim: true, sfx: 'delivery' });
      }
      if (callbacks.onCrime?.('bag_drop', act.target)) j.witnessed = true;
      callbacks.onObjective(this.getObjectiveText());
      return true;
    }

    if (act.kind === 'snatch') {
      j.stage = 'chase';
      j.chaseElapsed = 0;
      j.escapeProgress = 0;
      j.hasLOS = true;
      j.shoutText = SNATCH_SHOUTS[Math.floor(Math.random() * SNATCH_SHOUTS.length)];
      j.shoutTimer = 2.6;
      j.lastSeenX = bike.x;
      j.lastSeenY = bike.y;
      this.audio.playSnatch();
      this.audio.setChaseMode(true);
      if (callbacks.onCrime) callbacks.onCrime('phone_snatch', j.target);
      callbacks.onShake(5.5);
      callbacks.onObjective(this.getObjectiveText());
      callbacks.onToast('Phone snatched! Break line of sight through the park or alleys!', 3.2);
      return true;
    }

    if (act.kind === 'stash') {
      return this._collectStash(act.target, callbacks);
    }

    return false;
  }

  _collectStash(s, callbacks) {
    if (!this.active || s.done) return false;
    s.done = true;
    const rem = this.active.stashes.filter((x) => !x.done).length;
    if (rem === 0) {
      this.active.stage = 'return';
      callbacks.onBanner('STASHES SECURED', "RETURN TO LEROY'S HOUSE", 2.8, { slim: true, sfx: 'delivery' });
      callbacks.onToast("Both envelopes grabbed! Bring them back to Leroy's desk (L).", 3.2);
    } else {
      callbacks.onBanner('ENVELOPE GRABBED', '1 STASH LEFT', 2.2, { slim: true, sfx: 'delivery' });
    }
    if (callbacks.onCrime) callbacks.onCrime('stash');
    callbacks.onObjective(this.getObjectiveText());
    return true;
  }

  update(dt, bike, callbacks) {
    if (!this.active) return;
    const j = this.active;

    if (j.type === 'bag_run' && j.stage === 'work') {
      j.elapsed += dt;
      return;
    }

    if (j.type === 'stash_sweep' && j.stage === 'work') {
      j.timeLeft -= dt;
      // Convenient auto-scoop if rolling right over a stash package!
      for (const s of j.stashes) {
        if (!s.done && Math.hypot(bike.x - s.x, bike.y - s.y) < 18) {
          this._collectStash(s, callbacks);
          if (!this.active || this.active.stage !== 'work') return;
        }
      }
      if (j.timeLeft <= 0) {
        this.active = null;
        this.audio.playCaught();
        callbacks.onToast("Too slow! Someone lifted the stash — head back to Leroy for another job.", 3.6);
        callbacks.onObjective('Free Ride · Cluck Off / One Plop / Lock-Up');
      }
      return;
    }

    if (j.type === 'phone_snatch') {
      const tgt = j.target;
      if (j.stage === 'snatch') {
        tgt.x += tgt.dir * 26 * dt;
        tgt.stride += 26 * dt;
        if (tgt.x >= tgt.maxX) { tgt.x = tgt.maxX; tgt.dir = -1; }
        if (tgt.x <= tgt.minX) { tgt.x = tgt.minX; tgt.dir = 1; }
        tgt.heading = tgt.dir > 0 ? 0 : Math.PI;
        return;
      }

      if (j.stage === 'chase') {
        j.chaseElapsed += dt;
        if (j.shoutTimer > 0) j.shoutTimer -= dt;

        const dist = Math.hypot(bike.x - tgt.x, bike.y - tgt.y);
        const los = dist < 245 && this.world.hasLineOfSight(tgt.x, tgt.y, bike.x, bike.y);
        j.hasLOS = los;
        if (los) {
          j.lastSeenX = bike.x;
          j.lastSeenY = bike.y;
          if (j.shoutTimer <= 0 && dist < 170) {
            j.shoutText = SNATCH_SHOUTS[Math.floor(Math.random() * SNATCH_SHOUTS.length)];
            j.shoutTimer = 3.0;
          }
        }

        // Direct sprint pursuit when in sight, or toward last known spot
        const goalX = los ? bike.x : j.lastSeenX;
        const goalY = los ? bike.y : j.lastSeenY;
        const dx = goalX - tgt.x;
        const dy = goalY - tgt.y;
        const gd = Math.hypot(dx, dy);
        if (gd > 4) {
          const speed = los ? 88 : 74;
          const stepX = (dx / gd) * speed * dt;
          const stepY = (dy / gd) * speed * dt;
          const res = this.world.resolveCircle(tgt.x + stepX, tgt.y + stepY, 6);
          tgt.x = res.x;
          tgt.y = res.y;
          tgt.heading = Math.atan2(dy, dx);
          tgt.stride += speed * dt;
        }

        // Escape meter fills fast when out of sight or far away (Cool Head boosts by +50%!)
        const cigsMul = (bike.cigsTimer || 0) > 0 ? 1.5 : 1.0;
        if (!los) {
          j.escapeProgress = Math.min(100, j.escapeProgress + (dist > 220 ? 32 : 24) * cigsMul * dt);
        } else if (dist > 210) {
          j.escapeProgress = Math.min(100, j.escapeProgress + 12 * cigsMul * dt);
        } else {
          j.escapeProgress = Math.max(0, j.escapeProgress - 16 * dt);
        }

        // Caught check (with fair 1.4s snatch grace period!)
        if (j.chaseElapsed > 1.4 && dist < 17) {
          this.audio.setChaseMode(false);
          this.audio.playCaught();
          this.active = null;
          callbacks.onShake(7);
          callbacks.onToast('Caught! Dropped the phone — head back to Leroy for another job.', 3.6);
          callbacks.onObjective('Free Ride · Cluck Off / One Plop / Lock-Up');
          return;
        }

        // Escaped!
        if (j.escapeProgress >= 100) {
          this.audio.setChaseMode(false);
          j.stage = 'return';
          callbacks.onBanner('CLEAN GETAWAY', "TAKE PHONE TO LEROY'S", 2.8, { slim: true, sfx: 'delivery' });
          callbacks.onToast("Lost him! Ride back to Leroy's House (L) to get paid.", 3.4);
          callbacks.onObjective(this.getObjectiveText());
        }
      }
    }
  }

  drawWorld(ctx, t, textures, activeMarker = null) {
    if (!this.active) return;
    const j = this.active;
    const pulse = 0.5 + 0.5 * Math.sin(t * 5.4);
    const sheet = textures && textures.deliveryCustomers;

    if (j.type === 'bag_run' && j.stage === 'work') {
      for (const d of j.drops) {
        if (d.done) continue;
        const alreadyMarked =
          activeMarker && Math.hypot(activeMarker.x - d.x, activeMarker.y - d.y) < 4;
        this._drawCustomerNode(ctx, d.x, d.y, d.heading, d.variant, '#4de0b8', '77, 224, 184', pulse, t, sheet, alreadyMarked);
      }
      return;
    }

    if (j.type === 'phone_snatch' && (j.stage === 'snatch' || j.stage === 'chase')) {
      const tgt = j.target;
      const col = j.stage === 'chase' ? '#f05a5a' : '#f6c445';
      const rgb = j.stage === 'chase' ? '240, 90, 90' : '246, 196, 69';
      const SNATCH_STYLES = [
        { coatDark: '#7a2029', coatMid: '#ab2e3a', coatHi: '#cf4856', hand: '#e0b896', hair: '#231e1a', hairHi: '#423932', collar: '#1a1d24', shoe: '#23262e', shoeTip: '#e2e8f0' }, // Red designer puffer
        { coatDark: '#7a5c1d', coatMid: '#ab822b', coatHi: '#cfa242', hand: '#8a6046', hair: '#1d1b20', hairHi: '#3d3944', capPeak: true, collar: '#2a2216', shoe: '#22242a', shoeTip: '#d8dfe8' }, // Mustard bomber + cap
        { coatDark: '#1e3554', coatMid: '#2d4f7a', coatHi: '#4470a8', hand: '#d8a982', hair: '#6b4d2c', hairHi: '#946d42', collar: '#e2d7be', shoe: '#1f1d1c', shoeTip: '#524b47' }, // Navy trench + cream scarf
        { coatDark: '#7a7568', coatMid: '#a8a291', coatHi: '#ccc6b4', hand: '#c99770', hair: '#2a221c', hairHi: '#4a3d33', collar: '#32363d', shoe: '#242830', shoeTip: '#ffffff' }, // Flash cream tracksuit
      ];
      const style = SNATCH_STYLES[tgt.variant % SNATCH_STYLES.length];
      const isChasing = j.stage === 'chase';
      const alreadyMarked =
        !isChasing && activeMarker && Math.hypot(activeMarker.x - tgt.x, activeMarker.y - tgt.y) < 4;

      // Only draw our own ring during chases or when drawObjectiveMarker isn't already marking this victim
      if (!alreadyMarked) {
        ctx.save();
        const grad = ctx.createRadialGradient(tgt.x, tgt.y, 2, tgt.x, tgt.y, 16 + pulse * 4);
        grad.addColorStop(0, `rgba(${rgb}, 0.42)`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(tgt.x, tgt.y, 16 + pulse * 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(${rgb}, ${(0.55 + pulse * 0.4).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(tgt.x, tgt.y, 10 + pulse * 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Animated overhead walking (or 1.25x sprinting!) character — zero floating!
      if (this.world.drawAnimatedNPC) {
        this.world.drawAnimatedNPC(ctx, tgt.x, tgt.y, tgt.heading, tgt.stride, true, style, isChasing ? 1.25 : 1.0);
      }

      // Tiny glowing smartphone in their hand before you snatch it!
      if (!isChasing) {
        const px = tgt.x + Math.cos(tgt.heading) * 6.5 - Math.sin(tgt.heading) * 4.5;
        const py = tgt.y + Math.sin(tgt.heading) * 6.5 + Math.cos(tgt.heading) * 4.5;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(Math.round(px - 1.5), Math.round(py - 2), 3, 4);
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(Math.round(px - 1), Math.round(py - 1.5), 2, 3);
      }

      // Single floating chevron ONLY when drawObjectiveMarker isn't already drawing one above this NPC!
      if (!alreadyMarked) {
        const cy = tgt.y - 16 - pulse * 2.5;
        ctx.save();
        ctx.fillStyle = col;
        ctx.strokeStyle = '#10151c';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(tgt.x, cy + 5);
        ctx.lineTo(tgt.x - 4.5, cy);
        ctx.lineTo(tgt.x + 4.5, cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      if (isChasing && j.shoutTimer > 0 && j.shoutText) {
        ctx.save();
        ctx.font = 'bold 7px monospace';
        const tw = ctx.measureText(j.shoutText).width;
        const bx = Math.round(tgt.x - tw / 2 - 4);
        const by = Math.round(tgt.y - 25);
        ctx.fillStyle = 'rgba(20, 14, 18, 0.9)';
        ctx.fillRect(bx, by, tw + 8, 12);
        ctx.strokeStyle = '#f05a5a';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, tw + 7, 11);
        ctx.fillStyle = '#ffd5d5';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(j.shoutText, tgt.x, by + 6);
        ctx.restore();
      }
      return;
    }

    if (j.type === 'stash_sweep' && j.stage === 'work') {
      for (const s of j.stashes) {
        if (s.done) continue;
        ctx.save();
        const grad = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, 15 + pulse * 4);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0.48)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 15 + pulse * 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(56, 189, 248, ${(0.55 + pulse * 0.4).toFixed(2)})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 9 + pulse * 2.2, 0, Math.PI * 2);
        ctx.stroke();

        // Crisp brown cash envelope / parcel pixel prop
        ctx.fillStyle = 'rgba(10, 14, 20, 0.5)';
        ctx.fillRect(Math.round(s.x - 5), Math.round(s.y - 2), 11, 8);
        ctx.fillStyle = '#c89a5b';
        ctx.fillRect(Math.round(s.x - 5), Math.round(s.y - 4), 10, 7);
        ctx.fillStyle = '#e8c488';
        ctx.fillRect(Math.round(s.x - 4), Math.round(s.y - 3), 8, 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(Math.round(s.x - 1), Math.round(s.y - 4), 2, 7);
        ctx.restore();
      }
    }
  }

  _drawCustomerNode(ctx, x, y, heading, variant, hex, rgb, pulse, t, sheet, skipMarker = false) {
    ctx.save();
    if (!skipMarker) {
      const grad = ctx.createRadialGradient(x, y, 2, x, y, 16 + pulse * 4);
      grad.addColorStop(0, `rgba(${rgb}, 0.42)`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, 16 + pulse * 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(${rgb}, ${(0.55 + pulse * 0.4).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(x, y, 10 + pulse * 2.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(10, 14, 20, 0.46)';
    ctx.beginPath();
    ctx.ellipse(x + 1, y + 3, 6.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (sheet) {
      const fw = Math.floor(sheet.width / 4);
      const fh = sheet.height;
      const bob = Math.sin(t * 4.2 + variant) * 0.45;
      ctx.translate(Math.round(x), Math.round(y + bob));
      ctx.rotate(heading + Math.PI / 2);
      ctx.drawImage(sheet, variant * fw, 0, fw, fh, -11, -11, 22, 22);
    } else {
      ctx.fillStyle = hex;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (!skipMarker) {
      const cy = y - 16 - pulse * 2.5;
      ctx.save();
      ctx.fillStyle = hex;
      ctx.strokeStyle = '#10151c';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, cy + 5);
      ctx.lineTo(x - 4.5, cy);
      ctx.lineTo(x + 4.5, cy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}
