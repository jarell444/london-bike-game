import { BARRENWELL } from './barrenwell.js';
// Enterable One Plop Corner Shop Interior & E-Bike Upgrade Catalog

export const CORNER_SHOPS = [
  { name: 'One Plop', x: 324, y: 360, texture: 'plopInterior', exit: 'MEWS ST', outside: 'Mews Backstreet' },
  { name: 'Bossman Fuels', prompt: 'BOSSMAN', x: 247, y: 952, texture: 'bossmanInterior', exit: 'FORECOURT', outside: 'the Bossman forecourt' },
  { ...BARRENWELL.happySlapper, texture:'ashrafInterior', exit:'STREET', outside:'Old Market Road',
    welcome:'Ashraf · Mind the crates, mate. Just had a delivery.', quote:'Ashraf · Card machine’s working today. Make the most of it.' },
  { ...BARRENWELL.chicken, texture:'chickenInterior', exit:'STREET', outside:'Old Market Road',
    welcome:'Cluck Around · Collecting? Orders at the till, mate.', quote:'Cluck Around · You after a shift? We’re full up. Can do you a curry though.' },
];

export const UPGRADE_PRICES = [100, 175, 275, 400, 550];

export const UPGRADE_CATALOG = [
  {
    id: 'motor',
    name: 'Motor · Top Speed',
    maxLevel: 5,
    prices: UPGRADE_PRICES,
    stepPct: 5,
    desc: '+5% top cruise & boost speed per level.',
  },
  {
    id: 'torque',
    name: 'Torque · Acceleration',
    maxLevel: 5,
    prices: UPGRADE_PRICES,
    stepPct: 5,
    desc: '+5% launch punch & throttle pickup per level.',
  },
  {
    id: 'battery',
    name: 'Battery · E-Boost',
    maxLevel: 5,
    prices: UPGRADE_PRICES,
    stepPct: 5,
    desc: '+5% longer E-Boost duration & faster recharge per level.',
  },
  {
    id: 'tyres',
    name: 'Tyres · Wet Grip',
    maxLevel: 5,
    prices: UPGRADE_PRICES,
    stepPct: 5,
    desc: '+5% sharper cornering & wet-tarmac drift control per level.',
  },
];

export const BAG_MAX_PER_ITEM = 5;

export const TILL_CATALOG = [
  {
    id: 'slush',
    name: 'Blue Raspberry Slush',
    shortName: 'Blue Slush',
    price: 25,
    duration: 45,
    buffName: 'SUGAR RUSH',
    accent: '#38bdf8',
    iconKey: 'itemSlush',
    desc: 'Instant full E-Boost + 12% top speed & 35% faster boost recharge for 45 seconds.',
  },
  {
    id: 'beers',
    name: '4-Pack of Tinnies',
    shortName: '4-Pack Beers',
    price: 40,
    duration: 60,
    buffName: 'DUTCH COURAGE',
    accent: '#4de0b8',
    iconKey: 'itemBeers',
    desc: 'Double near-miss cash payouts (£10) & a wider near-miss window (plus a cheeky swagger) for 60 seconds.',
  },
  {
    id: 'meal',
    name: 'Microwave Curry',
    shortName: 'Ding Curry',
    price: 55,
    duration: 90,
    buffName: 'PROPER FUEL',
    accent: '#ff9d3b',
    iconKey: 'itemMeal',
    desc: 'Half-speed E-Boost drain & softened traffic/wall bump slowdown for a full 90 seconds.',
  },
  {
    id: 'cigs',
    name: '20 Deck Cigarettes',
    shortName: '20 Deck',
    price: 75,
    duration: 60,
    buffName: 'COOL HEAD',
    accent: '#f05a5a',
    iconKey: 'itemCigs',
    desc: 'Shake off pursuers 50% faster during chases, plus sharper cornering & wet grip for 60 seconds.',
  },
];

export class CornerShopInterior {
  constructor(textures, shop) {
    this.shop = shop;
    this.t = textures;
    this.width = 384;
    this.height = 216;

    this.player = {
      x: 282,
      y: 168,
      heading: -Math.PI / 2,
      stride: 0,
      walking: false,
      radius: 7,
    };

    // Walkable obstacle boxes matching plopInterior.png (384x216)
    this.colliders = [
      { x: 34, y: 76, w: 32, h: 120 },   // Drinks chillers (left wall)
      { x: 36, y: 22, w: 140, h: 70 },   // Till counter (top-left)
      { x: 184, y: 22, w: 72, h: 42 },   // Newspapers & top shelf
      { x: 260, y: 22, w: 90, h: 102 },  // Fenced E-Bike Upgrade Bay (top-right)
      { x: 112, y: 106, w: 36, h: 68 },  // Crisp aisle 1
      { x: 190, y: 106, w: 36, h: 68 },  // Drinks aisle 2
      { x: 324, y: 120, w: 26, h: 44 },  // Cardboard boxes (right wall)
    ];

    if (shop.texture === 'bossmanInterior') {
      // Match the coffee machine, bins, stock boxes and oil display in the kiosk.
      this.colliders = [
        { x: 34, y: 76, w: 30, h: 122 },
        { x: 36, y: 22, w: 139, h: 68 },
        { x: 177, y: 70, w: 12, h: 20 },
        { x: 188, y: 22, w: 66, h: 44 },
        { x: 260, y: 22, w: 90, h: 102 },
        { x: 115, y: 122, w: 29, h: 55 },
        { x: 145, y: 146, w: 13, h: 17 },
        { x: 132, y: 173, w: 17, h: 14 },
        { x: 194, y: 122, w: 27, h: 55 },
        { x: 225, y: 158, w: 12, h: 19 },
        { x: 335, y: 117, w: 16, h: 53 },
      ];
    }

    this.zones = {
      till: shop.texture === 'bossmanInterior' ? { x: 96, y: 104, r: 28 } : { x: 118, y: 98, r: 28 },
      bench: { x: 298, y: 132, r: 30 },
      exit: { x: 304, y: 184, r: 22 },
    };
    if (shop.welcome) {
      const chicken=shop.texture==='chickenInterior';
      this.colliders=(chicken ? [
        [0,0,290,117],[290,0,94,69],[0,70,70,131],[330,70,54,102],[84,182,141,34]
      ] : [
        [0,0,195,94],[195,0,189,79],[285,75,99,18],[0,107,45,82],
        [103,151,38,37],[209,151,38,37],[345,106,39,70]
      ]).map(([x,y,w,h])=>({x,y,w,h}));
      this.zones.till={x:chicken?112:115,y:chicken?133:111,r:25};
      this.zones.exit.x=chicken?310:302;
      this.zones.bench=null;
    }
  }

  enter() {
    this.player.x = 282;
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

    let nx = Math.max(36 + this.player.radius, Math.min(348 - this.player.radius, this.player.x + vx * dt));
    let ny = Math.max(24 + this.player.radius, Math.min(194 - this.player.radius, this.player.y + vy * dt));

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

  getActivePrompt() {
    const p = this.player;
    if (this.zones.bench && Math.hypot(p.x - this.zones.bench.x, p.y - this.zones.bench.y) < this.zones.bench.r) {
      return { id: 'bench', verb: 'OPEN', sub: 'UPGRADES', key: 'E', label: 'OPEN E-BIKE UPGRADE BENCH' };
    }
    if (Math.hypot(p.x - this.zones.till.x, p.y - this.zones.till.y) < this.zones.till.r) {
      return { id: 'till', verb: 'OPEN', sub: this.shop.keeper?.toUpperCase() || 'TILL', key: 'E', label: 'BROWSE TILL & DRINKS' };
    }
    if (Math.hypot(p.x - this.zones.exit.x, p.y - this.zones.exit.y) < this.zones.exit.r) {
      return { id: 'exit', verb: 'EXIT', sub: this.shop.exit, key: 'E', label: 'EXIT TO ' + this.shop.outside.toUpperCase() };
    }
    return null;
  }

  draw(ctx, t, world) {
    const cw = ctx.canvas.width;
    const ch = ctx.canvas.height;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0e131a';
    ctx.fillRect(0, 0, cw, ch);

    // Zoom out slightly (~0.80x) and leave top breathing room so the entire shop + clerk are always unobstructed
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

    // Subtle outer shadow frame around the room
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(-4, -3, this.width + 8, this.height + 8);

    if (this.t[this.shop.texture]) {
      ctx.drawImage(this.t[this.shop.texture], 0, 0, this.width, this.height);
    }

    // Sleek glowing floor pads for Till, Upgrade Bay, and Exit (HD labels rendered via DOM overlay)
    const p = this.player;
    const nearBench = this.zones.bench && Math.hypot(p.x - this.zones.bench.x, p.y - this.zones.bench.y) < this.zones.bench.r;
    const nearTill = Math.hypot(p.x - this.zones.till.x, p.y - this.zones.till.y) < this.zones.till.r;
    const nearExit = Math.hypot(p.x - this.zones.exit.x, p.y - this.zones.exit.y) < this.zones.exit.r;

    if (this.zones.bench) this._drawFloorPad(ctx, this.zones.bench.x, this.zones.bench.y, '#4de0b8', '77, 224, 184', t, nearBench);
    this._drawFloorPad(ctx, this.zones.till.x, this.zones.till.y, '#f6c445', '246, 196, 69', t, nearTill);
    this._drawFloorPad(ctx, this.zones.exit.x, this.zones.exit.y, '#e2e8f0', '226, 232, 240', t, nearExit);

    // Draw rider on foot with full matching walking animation
    world.drawRiderIndoors(
      ctx,
      this.player.x,
      this.player.y,
      this.player.heading,
      this.player.stride,
      this.player.walking,
      ["ashrafInterior","chickenInterior"].includes(this.shop.texture) ? 1.25 : 1
    );

    if (this.shop.texture==='ashrafInterior' && p.y<151) {
      for(const x of [103,209]) ctx.drawImage(this.t.ashrafInterior,x*2,276,76,26,x,138,38,13);
    }
    // The raised shelf tops hide the rider's feet in the rear walkway.
    if (this.shop.texture === 'bossmanInterior' && p.y < 122) {
      for (const [x, w] of [[115, 29], [194, 27]]) {
        ctx.drawImage(this.t.bossmanInterior, x, 106, w, 16, x, 106, w, 16);
      }
    }

    ctx.restore();

    // Return normalized canvas coordinates (0..1) for crisp HD HTML label positioning
    const toNorm = (zx, zy) => ({
      nx: (ox + zx * fitScale) / cw,
      ny: (oy + (zy - 14) * fitScale) / ch,
    });
    return {
      till: { ...toNorm(this.zones.till.x, this.zones.till.y), active: nearTill },
      upgrades: this.zones.bench && { ...toNorm(this.zones.bench.x, this.zones.bench.y), active: nearBench },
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
