// Enterable One Plop Corner Shop Interior & E-Bike Upgrade Catalog

export const ONE_PLOP_DOOR_OUTSIDE = { x: 324, y: 360 };

export const UPGRADE_CATALOG = [
  {
    id: 'motor',
    name: 'Dodgy Hub Motor',
    price: 300,
    badge: 'PERMANENT',
    desc: '+22% top speed & punchier acceleration. Definitely not road-legal.',
  },
  {
    id: 'battery',
    name: 'Overclocked Lithium Pack',
    price: 250,
    badge: 'PERMANENT',
    desc: '+50% E-Boost duration & faster recharge between bursts.',
  },
  {
    id: 'tyres',
    name: 'Wet-Grip Slicks',
    price: 200,
    badge: 'PERMANENT',
    desc: 'Tighter cornering & cleaner high-speed drifts on wet London tarmac.',
  },
  {
    id: 'slush',
    name: 'Blue Slush Energy Can',
    price: 50,
    badge: 'CONSUMABLE',
    desc: 'Instant full E-Boost + 45s sugar-rush speed kick outside.',
    consumable: true,
  },
];

export class OnePlopInterior {
  constructor(textures) {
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

    this.zones = {
      till: { x: 118, y: 98, r: 28 },
      bench: { x: 298, y: 132, r: 30 },
      exit: { x: 304, y: 184, r: 22 },
    };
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
    if (Math.hypot(p.x - this.zones.bench.x, p.y - this.zones.bench.y) < this.zones.bench.r) {
      return { id: 'bench', key: 'E', label: 'OPEN E-BIKE UPGRADE BENCH' };
    }
    if (Math.hypot(p.x - this.zones.till.x, p.y - this.zones.till.y) < this.zones.till.r) {
      return { id: 'till', key: 'E', label: 'BROWSE TILL & DRINKS' };
    }
    if (Math.hypot(p.x - this.zones.exit.x, p.y - this.zones.exit.y) < this.zones.exit.r) {
      return { id: 'exit', key: 'E', label: 'EXIT TO MEWS BACKSTREET' };
    }
    return null;
  }

  draw(ctx, t) {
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

    if (this.t.plopInterior) {
      ctx.drawImage(this.t.plopInterior, 0, 0, this.width, this.height);
    }

    // Sleek glowing floor beacons for Till, Upgrade Bay, and Exit
    const p = this.player;
    const nearBench = Math.hypot(p.x - this.zones.bench.x, p.y - this.zones.bench.y) < this.zones.bench.r;
    const nearTill = Math.hypot(p.x - this.zones.till.x, p.y - this.zones.till.y) < this.zones.till.r;
    const nearExit = Math.hypot(p.x - this.zones.exit.x, p.y - this.zones.exit.y) < this.zones.exit.r;

    this._drawBeacon(ctx, this.zones.bench.x, this.zones.bench.y, '#4de0b8', '77, 224, 184', 'UPGRADES', t, nearBench);
    this._drawBeacon(ctx, this.zones.till.x, this.zones.till.y, '#f6c445', '246, 196, 69', 'TILL', t, nearTill);
    this._drawBeacon(ctx, this.zones.exit.x, this.zones.exit.y, '#e2e8f0', '226, 232, 240', 'EXIT', t, nearExit);

    // Draw player walking on foot (blue tracksuit + balaclava)
    const px = Math.round(this.player.x);
    const py = Math.round(this.player.y);
    const bob = this.player.walking ? Math.sin(this.player.stride * 0.35) * 1.5 : 0;

    ctx.fillStyle = 'rgba(10, 14, 20, 0.42)';
    ctx.beginPath();
    ctx.ellipse(px + 1, py + 3, 6, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(px, py + Math.round(bob * 0.4));
    ctx.rotate(this.player.heading + Math.PI / 2);
    ctx.fillStyle = '#141920';
    ctx.fillRect(-7, -4, 14, 9);
    ctx.fillStyle = '#2452c7';
    ctx.fillRect(-6, -3, 12, 7);
    ctx.fillStyle = '#161b22';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d3540';
    ctx.fillRect(-2, -3, 4, 2);
    ctx.restore();

    ctx.restore();
  }

  _drawBeacon(ctx, x, y, hex, rgb, label, t, active) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);
    const r = (active ? 11 : 9) + pulse * 1.5;

    ctx.save();
    // Soft glowing floor pad
    const grad = ctx.createRadialGradient(x, y, 1, x, y, r + 5);
    grad.addColorStop(0, `rgba(${rgb}, ${active ? 0.42 : 0.25})`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r + 5, 0, Math.PI * 2);
    ctx.fill();

    // Clean solid thin ring + center dot
    ctx.strokeStyle = `rgba(${rgb}, ${active ? 0.95 : 0.65})`;
    ctx.lineWidth = active ? 1.5 : 1;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Clean floating pill badge with subtle bob
    const bob = Math.sin(t * 4.5) * 1.4;
    ctx.font = 'bold 6.5px sans-serif';
    const tw = Math.ceil(ctx.measureText(label).width);
    const pw = tw + 10;
    const ph = 11;
    const bx = Math.round(x - pw / 2);
    const by = Math.round(y - r - 14 + bob);

    ctx.fillStyle = 'rgba(14, 19, 27, 0.9)';
    ctx.beginPath();
    ctx.roundRect(bx, by, pw, ph, 3);
    ctx.fill();

    ctx.strokeStyle = active ? hex : `rgba(${rgb}, 0.65)`;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Tiny downward triangle pointer
    ctx.fillStyle = active ? hex : `rgba(${rgb}, 0.75)`;
    ctx.beginPath();
    ctx.moveTo(x - 2.5, by + ph);
    ctx.lineTo(x + 2.5, by + ph);
    ctx.lineTo(x, by + ph + 3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = active ? '#ffffff' : hex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, by + ph / 2 + 0.5);
    ctx.restore();
  }
}
