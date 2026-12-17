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
    ctx.fillStyle = '#11151c';
    ctx.fillRect(0, 0, cw, ch);

    // Center the 384x216 interior cleanly in the viewport
    const ox = Math.floor((cw - this.width) / 2);
    const oy = Math.floor((ch - this.height) / 2);

    ctx.save();
    ctx.translate(ox, oy);
    ctx.imageSmoothingEnabled = false;

    if (this.t.plopInterior) {
      ctx.drawImage(this.t.plopInterior, 0, 0, this.width, this.height);
    }

    // Subtle pulsing interaction rings for Till, Upgrade Bay, and Exit Mat
    const pulse = 1 + Math.sin(t * 5) * 0.12;
    this._drawRing(ctx, this.zones.bench.x, this.zones.bench.y, 10 * pulse, '#4de0b8', 'UPGRADES');
    this._drawRing(ctx, this.zones.till.x, this.zones.till.y, 9 * pulse, '#f6c445', 'TILL');
    this._drawRing(ctx, this.zones.exit.x, this.zones.exit.y, 9 * pulse, '#d6dfeb', 'EXIT');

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

  _drawRing(ctx, x, y, r, color, label) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.25;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = 'bold 6px monospace';
    const w = Math.ceil(ctx.measureText(label).width) + 6;
    ctx.fillStyle = 'rgba(14, 18, 26, 0.85)';
    ctx.fillRect(Math.round(x - w / 2), Math.round(y - r - 11), w, 9);
    ctx.fillStyle = color;
    ctx.textBaseline = 'top';
    ctx.fillText(label, Math.round(x - w / 2) + 3, Math.round(y - r - 9));
    ctx.restore();
  }
}
