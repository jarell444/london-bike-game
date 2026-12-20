// Enterable Baitman Lock-Up Garage (Safe House) — Wardrobe Outfits & E-Bike Showroom

// Door coordinates outside the Baitman Cul-de-Sac Lock-Up Garage (aligned with exterior side door & shutter)
export const LOCKUP_DOOR_OUTSIDE = { x: -84, y: 426 };

export const OUTFIT_CATALOG = [
  {
    id: 'royal_blue',
    name: 'Sodden Royal Blue',
    price: 0,
    swatch: '#2965e8',
    desc: 'Your trusty Liverpool arrival tracksuit — royal blue with white sleeve stripes.',
    hue: null, // Original sprite colours
    satMul: 1,
    valMul: 1,
  },
  {
    id: 'stealth_charcoal',
    name: 'Stealth Charcoal',
    price: 150,
    swatch: '#3a424e',
    desc: 'Low-profile dark slate tracksuit built for rainy night getaways.',
    hue: 215,
    satMul: 0.18,
    valMul: 0.56,
  },
  {
    id: 'bateson_green',
    name: 'Baitman Forest Green',
    price: 200,
    swatch: '#2e7d47',
    desc: 'Deep British racing-green tracksuit that blends straight into Baitman Park.',
    hue: 142,
    satMul: 0.78,
    valMul: 0.84,
  },
  {
    id: 'east_burgundy',
    name: 'East End Burgundy',
    price: 250,
    swatch: '#9c2d3e',
    desc: 'Rich crimson-burgundy fit that stands out under the Victorian streetlamps.',
    hue: 350,
    satMul: 0.84,
    valMul: 0.86,
  },
  {
    id: 'volt_gold',
    name: 'High-Vis Volt Gold',
    price: 350,
    swatch: '#d9a426',
    desc: 'Flashy amber-gold tracksuit for fearless high-speed lane splitting.',
    hue: 42,
    satMul: 0.92,
    valMul: 1.05,
  },
];

export const BIKE_CATALOG = [
  {
    id: 'starter',
    name: 'Cluck-Run Commuter',
    price: 0,
    badge: 'STARTER',
    swatch: '#4de0b8',
    desc: 'Reliable black fat-tyre e-bike with mint battery pack. Balanced for tight alleys.',
    stats: 'Base Speed · Balanced Handling',
    batteryHue: null, // Original mint teal
  },
  {
    id: 'scrambler',
    name: 'Baitman Street-Scrambler',
    price: 650,
    badge: 'TIER 2',
    swatch: '#f5a623',
    desc: 'Tuned twin-hub scrambler with amber battery cells. +15% speed, +18% torque & grippier tyres.',
    stats: '+15% Speed · +18% Torque · +12% Boost',
    batteryHue: 36, // Glowing amber pack
  },
  {
    id: 'stealth',
    name: 'Thames Stealth-Volt X',
    price: 1400,
    badge: 'TIER 3',
    swatch: '#c06bff',
    desc: 'Illegal custom 72V street weapon with neon-violet pack. +28% speed, +32% torque & +25% boost.',
    stats: '+28% Speed · +32% Torque · +25% Boost',
    batteryHue: 278, // Electric violet pack
  },
];

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const s = max === 0 ? 0 : d / max;
  return [h, s, max];
}

function hsvToRgb(h, s, v) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

// Dynamically recolours the blue tracksuit (& optional bike battery pack) onto offscreen canvases
export function buildStyledRiderSprites(textures, outfitId, bikeModelId) {
  const outfit = OUTFIT_CATALOG.find((o) => o.id === outfitId) || OUTFIT_CATALOG[0];
  const bikeModel = BIKE_CATALOG.find((b) => b.id === bikeModelId) || BIKE_CATALOG[0];

  const recolourImage = (img, recolourBattery) => {
    if (!img) return null;
    if (outfit.hue === null && (!recolourBattery || bikeModel.batteryHue === null)) {
      return img;
    }
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const cctx = c.getContext('2d');
    cctx.drawImage(img, 0, 0);
    const data = cctx.getImageData(0, 0, c.width, c.height);
    const d = data.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const [h, s, v] = rgbToHsv(d[i], d[i + 1], d[i + 2]);

      // 1. Royal-blue tracksuit pixels (hue ~195..245, saturated)
      if (outfit.hue !== null && h >= 195 && h <= 250 && s >= 0.30 && v >= 0.22) {
        const [nr, ng, nb] = hsvToRgb(
          outfit.hue,
          Math.min(1, s * outfit.satMul),
          Math.min(1, v * outfit.valMul)
        );
        d[i] = nr; d[i + 1] = ng; d[i + 2] = nb;
      }
      // 2. Mint-teal e-bike battery strip pixels (hue ~145..185, saturated)
      else if (recolourBattery && bikeModel.batteryHue !== null && h >= 142 && h <= 188 && s >= 0.28 && v >= 0.35) {
        const [nr, ng, nb] = hsvToRgb(bikeModel.batteryHue, Math.min(1, s * 1.15), Math.min(1, v * 1.05));
        d[i] = nr; d[i + 1] = ng; d[i + 2] = nb;
      }
    }
    cctx.putImageData(data, 0, 0);
    return c;
  };

  return {
    riderBike: recolourImage(textures.riderBike, true),
    riderWalk: recolourImage(textures.riderWalk, false),
    riderIndoorWalk: recolourImage(textures.riderIndoorWalk, false),
    riderSide: recolourImage(textures.riderSide, false),
  };
}

export class LockupInterior {
  constructor(textures) {
    this.t = textures;
    this.width = 384;
    this.height = 216;

    // Spawn just inside the bottom-right wooden pedestrian side door!
    this.player = {
      x: 304,
      y: 148,
      heading: -Math.PI / 2,
      stride: 0,
      walking: false,
      radius: 7,
    };

    // Walkable obstacle boxes matching lockupInterior.png (384x216)
    this.colliders = [
      { x: 40, y: 18, w: 120, h: 56 },  // Locker, clothes rail & leaning mirror (top-left)
      { x: 182, y: 18, w: 158, h: 72 }, // E-bike charging bays & tool workbench (top-right)
      { x: 39, y: 102, w: 20, h: 28 },  // Fridge
      { x: 60, y: 111, w: 59, h: 19 },  // Sofa seat
      { x: 68, y: 136, w: 62, h: 24 },  // Crate table
      { x: 146, y: 144, w: 96, h: 24 }, // Corrugated roller-shutter interior housing (bottom-center)
    ];

    // Interactive floor pads: Wardrobe (top-left), Bikes (top-right), Exit at bottom-right wooden door!
    this.zones = {
      wardrobe: { x: 112, y: 92, r: 28 },
      bikes: { x: 258, y: 102, r: 30 },
      exit: { x: 304, y: 156, r: 22 },
    };
  }

  enter() {
    this.player.x = 304;
    this.player.y = 142;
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

    // Room floor bounds inside the brick perimeter walls of lockupInterior.png
    let nx = Math.max(40 + this.player.radius, Math.min(344 - this.player.radius, this.player.x + vx * dt));
    let ny = Math.max(24 + this.player.radius, Math.min(162 - this.player.radius, this.player.y + vy * dt));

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
    if (Math.hypot(p.x - this.zones.wardrobe.x, p.y - this.zones.wardrobe.y) < this.zones.wardrobe.r) {
      return { id: 'wardrobe', verb: 'OPEN', sub: 'WARDROBE', key: 'E', label: 'OPEN WARDROBE · OUTFITS' };
    }
    if (Math.hypot(p.x - this.zones.bikes.x, p.y - this.zones.bikes.y) < this.zones.bikes.r) {
      return { id: 'bikes', verb: 'OPEN', sub: 'BIKE BAY', key: 'E', label: 'OPEN BIKE BAY · SWAP / BUY' };
    }
    if (Math.hypot(p.x - this.zones.exit.x, p.y - this.zones.exit.y) < this.zones.exit.r) {
      return { id: 'exit', verb: 'EXIT', sub: 'BAITMAN', key: 'E', label: 'EXIT TO BAITMAN CUL-DE-SAC' };
    }
    return null;
  }

  draw(ctx, t, world) {
    const cw = ctx.canvas.width;
    const ch = ctx.canvas.height;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0e131a';
    ctx.fillRect(0, 0, cw, ch);

    // Zoomed-out full-room view matching One Plop's crisp proportions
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

    if (this.t.lockupInterior) {
      ctx.drawImage(this.t.lockupInterior, 0, 0, this.width, this.height);
    }

    const p = this.player;
    const nearWardrobe = Math.hypot(p.x - this.zones.wardrobe.x, p.y - this.zones.wardrobe.y) < this.zones.wardrobe.r;
    const nearBikes = Math.hypot(p.x - this.zones.bikes.x, p.y - this.zones.bikes.y) < this.zones.bikes.r;
    const nearExit = Math.hypot(p.x - this.zones.exit.x, p.y - this.zones.exit.y) < this.zones.exit.r;

    this._drawFloorPad(ctx, this.zones.wardrobe.x, this.zones.wardrobe.y, '#f6c445', '246, 196, 69', t, nearWardrobe);
    this._drawFloorPad(ctx, this.zones.bikes.x, this.zones.bikes.y, '#4de0b8', '77, 224, 184', t, nearBikes);
    this._drawFloorPad(ctx, this.zones.exit.x, this.zones.exit.y, '#e2e8f0', '226, 232, 240', t, nearExit);

    // Draw rider on foot with matching outfit & silky 8-frame 3/4 walking animation
    world.drawRiderIndoors(
      ctx,
      this.player.x,
      this.player.y,
      this.player.heading,
      this.player.stride,
      this.player.walking
    );

    if (p.y < 111 && this.t.lockupInterior) {
      // Clip to the leather backrest and arms, excluding floor around the cushions.
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(61, 111);
      ctx.lineTo(62, 108);
      ctx.lineTo(64, 107);
      ctx.lineTo(65, 102);
      ctx.lineTo(68, 100);
      ctx.lineTo(112, 100);
      ctx.lineTo(115, 103);
      ctx.lineTo(115, 108);
      ctx.lineTo(118, 111);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(this.t.lockupInterior, 60, 98, 59, 13, 60, 98, 59, 13);
      ctx.restore();
    }
    ctx.restore();

    const toNorm = (zx, zy) => ({
      nx: (ox + zx * fitScale) / cw,
      ny: (oy + (zy - 14) * fitScale) / ch,
    });
    return {
      wardrobe: { ...toNorm(this.zones.wardrobe.x, this.zones.wardrobe.y - 30), active: nearWardrobe },
      bikes: { ...toNorm(this.zones.bikes.x, this.zones.bikes.y), active: nearBikes },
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
