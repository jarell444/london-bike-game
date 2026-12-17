// Enterable Leroy's House Interior (No. 28 Bateson Rd) & Mission 2 ("Green Run")

export const LEROY_DOOR_OUTSIDE = { x: -397, y: 74 };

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
      { x: 216, y: 48, w: 88, h: 68 },   // Leroy's L-shaped CCTV desk & swivel chair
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

  getActivePrompt(m2Status) {
    const p = this.player;
    if (Math.hypot(p.x - this.zones.desk.x, p.y - this.zones.desk.y) < this.zones.desk.r) {
      if (m2Status === 'invite_open') {
        return { id: 'desk', verb: 'WORK', sub: 'LEROY', label: 'TALK TO LEROY' };
      }
      if (m2Status === 'return_cash') {
        return { id: 'desk', verb: 'HAND IN', sub: '£550 CASH', label: 'HAND CASH TO LEROY' };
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

    if (this.t.leroyInterior) {
      ctx.drawImage(this.t.leroyInterior, 0, 0, this.width, this.height);
    }

    // Subtle soft ambient shimmer from the 3 CCTV monitors and electric bar heater
    const flicker = 0.08 + 0.04 * Math.sin(t * 6.2);
    const cctvGlow = ctx.createRadialGradient(256, 62, 4, 256, 66, 36);
    cctvGlow.addColorStop(0, `rgba(110, 224, 255, ${flicker.toFixed(2)})`);
    cctvGlow.addColorStop(1, 'rgba(110, 224, 255, 0)');
    ctx.fillStyle = cctvGlow;
    ctx.fillRect(216, 32, 84, 68);

    // Draw Leroy seated in his swivel chair at the CCTV mission desk, turning toward the player
    const lookAngle = Math.atan2(this.player.y - 84, this.player.x - 267);
    if (world.drawLeroyCharacter) {
      world.drawLeroyCharacter(ctx, 267, 84, lookAngle);
    }

    const p = this.player;
    const nearDesk = Math.hypot(p.x - this.zones.desk.x, p.y - this.zones.desk.y) < this.zones.desk.r;
    const nearExit = Math.hypot(p.x - this.zones.exit.x, p.y - this.zones.exit.y) < this.zones.exit.r;

    this._drawFloorPad(ctx, this.zones.desk.x, this.zones.desk.y, '#c084fc', '192, 132, 252', t, nearDesk);
    this._drawFloorPad(ctx, this.zones.exit.x, this.zones.exit.y, '#e2e8f0', '226, 232, 240', t, nearExit);

    world.drawRiderOnFoot(
      ctx,
      this.player.x,
      this.player.y,
      this.player.heading,
      this.player.stride,
      this.player.walking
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

  drawWorld(ctx, t, textures) {
    if (this.status !== 'active_drops') return;
    const pulse = 0.5 + 0.5 * Math.sin(t * 5.2);
    const sheet = textures && textures.deliveryCustomers;

    for (const d of this.drops) {
      if (d.done) continue;

      // Pulsing emerald drop-off beacon on the ground
      ctx.save();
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

      // Contact shadow
      ctx.fillStyle = 'rgba(10, 14, 20, 0.46)';
      ctx.beginPath();
      ctx.ellipse(d.x + 1, d.y + 3, 6.5, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Strictly 90-degree bird's-eye customer sprite from deliveryCustomers.png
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

      // Floating chevron above buyer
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
