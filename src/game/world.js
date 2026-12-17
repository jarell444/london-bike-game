// Cohesive Sodden Green World — Zero Placeholders, Real Victorian Pixel Art

export class World {
  constructor(textures) {
    this.t = textures;
    this.width = 760;
    this.height = 500;
    this.roadPattern = null;
    this.slabPattern = null;

    // Solid collision rectangles { x, y, w, h, kind }
    this.colliders = [
      // North High Street buildings (y: 0..64)
      { x: -80, y: -40, w: 920, h: 104, kind: 'north-row' },
      // West outer perimeter terrace
      { x: -80, y: 64, w: 92, h: 480, kind: 'west-row' },
      // East outer perimeter terrace
      { x: 748, y: 64, w: 92, h: 480, kind: 'east-row' },
      // South outer perimeter terrace
      { x: -80, y: 458, w: 920, h: 90, kind: 'south-row' },

      // Central block — West half (buildings inset from pavement)
      { x: 122, y: 214, w: 222, h: 136, kind: 'block-west' },
      // Central block — East half
      { x: 416, y: 214, w: 222, h: 136, kind: 'block-east' },
    ];

    // Unified 3D extruded buildings (North High St, Central Blocks, Outer Terraces)
    this.buildings = [
      // North High Street row (bottom footprint flush at y = 64 on the north pavement)
      { x: -12, y: -48, w: 80, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'side', height: 34, facadeLift: 16 },
      { x: 68, y: -48, w: 120, h: 112, roof: 'roof', wall: 'side', southWall: 'front', height: 36, facadeLift: 24 },
      { x: 188, y: -48, w: 44, h: 112, roof: 'roofTar', wall: 'side', southWall: 'side', height: 30, facadeLift: 14 },
      { x: 232, y: -48, w: 264, h: 112, roof: 'wingSlate', wall: 'side', southWall: 'stationWall', height: 38, facadeLift: 20, isStation: true },
      { x: 496, y: -48, w: 130, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'shopPub', height: 36, facadeLift: 24 },
      { x: 626, y: -48, w: 130, h: 112, roof: 'roofTar', wall: 'side', southWall: 'shopBooks', height: 34, facadeLift: 22 },

      // Central West Block (Books & Curios + ONE PLOP corner shop facing Mews Backstreet!)
      { x: 122, y: 214, w: 111, h: 136, roof: 'roofPitched', wall: 'side', southWall: 'shopBooks', height: 32, facadeLift: 12 },
      { x: 233, y: 214, w: 111, h: 136, roof: 'roofTar', wall: 'side', southWall: 'shopPlop', height: 34, facadeLift: 18, isOnePlop: true },

      // Central East Block
      { x: 416, y: 214, w: 111, h: 136, roof: 'roofTar', wall: 'side', southWall: 'side', height: 25 },
      { x: 527, y: 214, w: 111, h: 136, roof: 'roofPitched', wall: 'side', southWall: 'shopPub', height: 34, facadeLift: 14 },

      // South perimeter Victorian terrace
      { x: 12, y: 458, w: 148, h: 92, roof: 'roof', wall: 'side', height: 26 },
      { x: 160, y: 458, w: 148, h: 92, roof: 'roofPitched', wall: 'side', height: 30 },
      { x: 308, y: 458, w: 144, h: 92, roof: 'roofTar', wall: 'side', height: 24 },
      { x: 452, y: 458, w: 148, h: 92, roof: 'roof', wall: 'side', height: 28 },
      { x: 600, y: 458, w: 148, h: 92, roof: 'roofPitched', wall: 'side', height: 32 },

      // West outer terraces
      { x: -78, y: 92, w: 90, h: 114, roof: 'roofPitched', wall: 'side', height: 28 },
      { x: -78, y: 206, w: 90, h: 114, roof: 'roofTar', wall: 'side', height: 24 },
      { x: -78, y: 320, w: 90, h: 114, roof: 'roofPitched', wall: 'side', height: 30 },

      // East outer terraces
      { x: 748, y: 92, w: 90, h: 114, roof: 'roofTar', wall: 'side', height: 26 },
      { x: 748, y: 206, w: 90, h: 114, roof: 'roofPitched', wall: 'side', height: 32 },
      { x: 748, y: 320, w: 90, h: 114, roof: 'roofTar', wall: 'side', height: 25 },
    ];

    // Warm Victorian streetlamps & glowing shop/pub/fridge light pools
    this.lights = [
      { x: 128, y: 74, r: 78, color: '255, 198, 92', alpha: 0.24 },  // Cluck Off warm glow
      { x: 344, y: 72, r: 66, color: '255, 206, 118', alpha: 0.2 },  // Station archway lamp
      { x: 560, y: 76, r: 76, color: '255, 186, 84', alpha: 0.23 },  // The Soggy Duck pub glow
      { x: 688, y: 76, r: 64, color: '255, 198, 110', alpha: 0.18 }, // Books & Curios warm window glow
      { x: 380, y: 278, r: 64, color: '255, 196, 108', alpha: 0.2 }, // Cut-through alley lamp
      { x: 178, y: 364, r: 60, color: '255, 194, 102', alpha: 0.16 }, // Mews West bookshop glow
      { x: 286, y: 364, r: 72, color: '115, 215, 255', alpha: 0.24 }, // ONE PLOP cool-blue drinks fridge glow
      { x: 582, y: 364, r: 72, color: '255, 186, 84', alpha: 0.2 },  // Mews East pub glow
      { x: 380, y: 444, r: 54, color: '255, 194, 102', alpha: 0.15 }, // South Mews lamp
    ];

    // Ambient NPCs (cast.png roles: 0 = Counter Bloke, 1 = Leroy, 2 = Bloke in dressing gown)
    this.npcs = [
      { role: 0, x: 130, y: 72, heading: Math.PI / 2, stride: 0, walking: false },
      { role: 1, x: 304, y: 74, heading: Math.PI * 0.42, stride: 0, walking: false },
      { role: 2, x: 468, y: 78, heading: 0, stride: 0, walking: true, minX: 410, maxX: 610, dir: 1 },
    ];

    // Dynamic atmospheric particles
    this.rain = Array.from({ length: 75 }, () => ({
      x: Math.random() * 520,
      y: Math.random() * 300,
      len: 7 + Math.random() * 7,
      speed: 220 + Math.random() * 90,
    }));

    this.ripples = Array.from({ length: 24 }, () => this._newRipple());
    this.spray = [];
    this.skids = [];
  }

  _newRipple() {
    return {
      x: 30 + Math.random() * 700,
      y: 96 + Math.random() * 345,
      age: Math.random() * 1.1,
      maxAge: 0.7 + Math.random() * 0.6,
    };
  }

  getZoneName(x, y) {
    if (y < 196 && x > 60 && x < 680) {
      if (x < 210) return 'CLUCK OFF · HIGH ST';
      if (x < 480) return 'SODDEN GREEN STATION';
      return 'SODDEN GREEN HIGH ST';
    }
    if (x >= 354 && x <= 406 && y >= 196 && y <= 368) return 'STATION CUT-THROUGH';
    if (y >= 368) return 'MEWS BACKSTREET';
    if (x < 120) return 'WEST LANE';
    if (x > 640) return 'EAST LANE';
    return 'SODDEN GREEN';
  }

  isPavement(x, y) {
    // North pavement
    if (y < 92) return true;
    // South pavement
    if (y > 444) return true;
    // West / East outer pavements
    if (x < 24 || x > 736) return true;
    // Central block perimeter pavements & cut-through alley
    if (x >= 108 && x <= 652 && y >= 196 && y <= 368) return true;
    return false;
  }

  resolveCircle(cx, cy, r) {
    let x = Math.max(12 + r, Math.min(this.width - 12 - r, cx));
    let y = Math.max(64 + r, Math.min(458 - r, cy));
    let collided = false;
    let nx = 0;
    let ny = 0;

    for (const box of this.colliders) {
      const closestX = Math.max(box.x, Math.min(x, box.x + box.w));
      const closestY = Math.max(box.y, Math.min(y, box.y + box.h));
      const dx = x - closestX;
      const dy = y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq < r * r) {
        collided = true;
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = r - dist;
          const ux = dx / dist;
          const uy = dy / dist;
          x += ux * push;
          y += uy * push;
          nx += ux;
          ny += uy;
        } else {
          // Inside box fallback: push out along shallowest axis
          const dl = Math.abs(x - box.x);
          const dr = Math.abs(box.x + box.w - x);
          const dt = Math.abs(y - box.y);
          const db = Math.abs(box.y + box.h - y);
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) { x = box.x - r; nx -= 1; }
          else if (m === dr) { x = box.x + box.w + r; nx += 1; }
          else if (m === dt) { y = box.y - r; ny -= 1; }
          else { y = box.y + box.h + r; ny += 1; }
        }
      }
    }

    const nLen = Math.hypot(nx, ny);
    if (nLen > 0) {
      nx /= nLen;
      ny /= nLen;
    }
    return { x, y, collided, nx, ny };
  }

  spawnTyreEffects(bike, dt) {
    if (bike.speed < 28) return;

    const rearX = bike.x - Math.cos(bike.angle) * 10;
    const rearY = bike.y - Math.sin(bike.angle) * 10;

    // Wet tyre tracks when drifting or boosting
    if (bike.drifting || bike.boosting) {
      this.skids.push({
        x: rearX,
        y: rearY,
        angle: bike.angle,
        alpha: bike.drifting ? 0.42 : 0.24,
        life: 2.2,
      });
      if (this.skids.length > 140) this.skids.shift();
    }

    // Crisp pixel water spray droplets off the rear tyre
    const rate = bike.drifting ? 34 : bike.boosting ? 24 : 10;
    if (Math.random() < rate * dt) {
      const spread = (Math.random() - 0.5) * (bike.drifting ? 1.5 : 0.8);
      const backAng = bike.angle + Math.PI + spread;
      const spd = 16 + Math.random() * 28;
      this.spray.push({
        x: rearX + (Math.random() - 0.5) * 3,
        y: rearY + (Math.random() - 0.5) * 3,
        vx: Math.cos(backAng) * spd + bike.vx * 0.2,
        vy: Math.sin(backAng) * spd + bike.vy * 0.2,
        life: 0.22 + Math.random() * 0.18,
        maxLife: 0.4,
        bright: bike.boosting && Math.random() > 0.55,
      });
    }
  }

  hasLineOfSight(x1, y1, x2, y2) {
    // Check ray against the two central building blocks using slab intersection
    const blocks = this.colliders.filter((c) => c.kind === 'block-west' || c.kind === 'block-east');
    const dx = x2 - x1;
    const dy = y2 - y1;
    for (const b of blocks) {
      let tmin = 0;
      let tmax = 1;
      if (Math.abs(dx) < 1e-6) {
        if (x1 < b.x || x1 > b.x + b.w) continue;
      } else {
        let t1 = (b.x - x1) / dx;
        let t2 = (b.x + b.w - x1) / dx;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }
      if (Math.abs(dy) < 1e-6) {
        if (y1 < b.y || y1 > b.y + b.h) continue;
      } else {
        let t1 = (b.y - y1) / dy;
        let t2 = (b.y + b.h - y1) / dy;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }
      return false;
    }
    return true;
  }

  update(dt, bike) {
    // Update rain ripples
    for (const rp of this.ripples) {
      rp.age += dt;
      if (rp.age >= rp.maxAge) {
        Object.assign(rp, this._newRipple(), { age: 0 });
      }
    }

    // Update tyre spray particles
    this.spawnTyreEffects(bike, dt);
    for (let i = this.spray.length - 1; i >= 0; i--) {
      const p = this.spray[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-5 * dt);
      p.vy *= Math.exp(-5 * dt);
      p.life -= dt;
      if (p.life <= 0) this.spray.splice(i, 1);
    }

    // Fade tyre marks
    for (let i = this.skids.length - 1; i >= 0; i--) {
      this.skids[i].life -= dt;
      if (this.skids[i].life <= 0) this.skids.splice(i, 1);
    }
  }

  drawGround(ctx, view) {
    if (!this.roadPattern) this.roadPattern = ctx.createPattern(this.t.road, 'repeat');
    if (!this.slabPattern) this.slabPattern = ctx.createPattern(this.t.slabs, 'repeat');

    const pad = 40;
    const left = Math.floor(view.x - ctx.canvas.width / 2) - pad;
    const top = Math.floor(view.y - ctx.canvas.height / 2) - pad;
    const w = ctx.canvas.width + pad * 2;
    const h = ctx.canvas.height + pad * 2;

    // 1. Base mossy London paving everywhere
    ctx.fillStyle = this.slabPattern;
    ctx.fillRect(left, top, w, h);

    // 2. Wet London asphalt roads
    ctx.fillStyle = this.roadPattern;
    // High Street (North)
    ctx.fillRect(24, 92, 712, 104);
    // West Road
    ctx.fillRect(24, 92, 84, 352);
    // East Road
    ctx.fillRect(652, 92, 84, 352);
    // South Backstreet (Mews)
    ctx.fillRect(24, 368, 712, 76);

    // Slight dark wet-tarmac tint over roads for crisp contrast with pavements
    ctx.fillStyle = 'rgba(14, 20, 28, 0.22)';
    ctx.fillRect(24, 92, 712, 104);
    ctx.fillRect(24, 196, 84, 172);
    ctx.fillRect(652, 196, 84, 172);
    ctx.fillRect(24, 368, 712, 76);

    // 3. Stone kerbs using wetKerb.png along road edges
    this._drawKerbLineH(ctx, 24, 736, 90);   // North High St kerb
    this._drawKerbLineH(ctx, 24, 736, 444);  // South Mews kerb
    this._drawKerbLineH(ctx, 108, 356, 195); // Central West top kerb
    this._drawKerbLineH(ctx, 404, 652, 195); // Central East top kerb
    this._drawKerbLineH(ctx, 108, 356, 366); // Central West bottom kerb
    this._drawKerbLineH(ctx, 404, 652, 366); // Central East bottom kerb

    // Vertical kerbs (crisp stone edges)
    this._drawKerbLineV(ctx, 22, 92, 444);
    this._drawKerbLineV(ctx, 735, 92, 444);
    this._drawKerbLineV(ctx, 107, 196, 368);
    this._drawKerbLineV(ctx, 650, 196, 368);

    // Rounded kerb corners (corner.png) at the central block islands
    this._drawCorner(ctx, 336, 196, 1, -1);
    this._drawCorner(ctx, 424, 196, -1, -1);
    this._drawCorner(ctx, 336, 368, 1, 1);
    this._drawCorner(ctx, 424, 368, -1, 1);

    // 4. Cut-through alley detail (darker damp paving + subtle cobble seams)
    ctx.fillStyle = 'rgba(16, 22, 30, 0.24)';
    ctx.fillRect(356, 196, 48, 172);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    for (let ay = 204; ay < 364; ay += 14) {
      ctx.fillRect(358, ay, 44, 1);
    }

    // 5. Crisp London road markings
    this._drawRoadMarkings(ctx);

    // 6. Subtle animated raindrop ripples on the wet road
    ctx.strokeStyle = 'rgba(170, 200, 228, 0.22)';
    ctx.lineWidth = 1;
    for (const rp of this.ripples) {
      if (this.isPavement(rp.x, rp.y)) continue;
      const t = rp.age / rp.maxAge;
      const rad = 1 + t * 5.5;
      ctx.globalAlpha = (1 - t) * 0.38;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 7. Wet tyre tracks
    for (const s of this.skids) {
      const a = Math.min(1, s.life / 1.4) * s.alpha;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.fillStyle = `rgba(12, 16, 22, ${a.toFixed(3)})`;
      ctx.fillRect(-3, -1.5, 6, 3);
      ctx.restore();
    }

    // 8. North High Street building facades (Cluck Off + Sodden Green Station + Brick Terraces)
    this._drawNorthHighStreet(ctx);

    // 9. Street furniture (drains, bollards, streetlamp posts)
    this._drawStreetFurniture(ctx);
  }

  _drawKerbLineH(ctx, x1, x2, y) {
    const tex = this.t.wetKerb;
    for (let x = x1; x < x2; x += 32) {
      const segW = Math.min(32, x2 - x);
      ctx.drawImage(tex, 0, 0, segW, 4, x, y, segW, 4);
    }
  }

  _drawKerbLineV(ctx, x, y1, y2) {
    ctx.fillStyle = '#9b968a';
    ctx.fillRect(x, y1, 3, y2 - y1);
    ctx.fillStyle = '#4c4e50';
    ctx.fillRect(x + 3, y1, 1, y2 - y1);
    ctx.fillStyle = '#6c6a63';
    for (let y = y1; y < y2; y += 10) {
      ctx.fillRect(x, y, 3, 1);
    }
  }

  _drawCorner(ctx, cx, cy, sx, sy) {
    // Subtle stone corner cap matching kerb palette
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);
    ctx.fillStyle = '#9b968a';
    ctx.fillRect(16, -2, 4, 4);
    ctx.restore();
  }

  _drawRoadMarkings(ctx) {
    // Double yellow lines along High St kerbs
    ctx.fillStyle = 'rgba(222, 178, 66, 0.72)';
    ctx.fillRect(36, 97, 688, 1);
    ctx.fillRect(36, 100, 688, 1);
    ctx.fillRect(112, 189, 240, 1);
    ctx.fillRect(112, 192, 240, 1);
    ctx.fillRect(408, 189, 240, 1);
    ctx.fillRect(408, 192, 240, 1);

    // Dashed white centre lines
    ctx.fillStyle = 'rgba(220, 224, 218, 0.55)';
    // High Street centre
    for (let x = 112; x < 640; x += 30) {
      ctx.fillRect(x, 143, 14, 2);
    }
    // South Mews centre
    for (let x = 112; x < 640; x += 30) {
      ctx.fillRect(x, 405, 13, 2);
    }
    // West Road centre
    for (let y = 172; y < 372; y += 28) {
      ctx.fillRect(65, y, 2, 12);
    }
    // East Road centre
    for (let y = 172; y < 372; y += 28) {
      ctx.fillRect(693, y, 2, 12);
    }

    // Zebra crossing outside Cluck Off / Station
    ctx.fillStyle = 'rgba(226, 228, 222, 0.58)';
    for (let y = 104; y <= 182; y += 10) {
      ctx.fillRect(194, y, 16, 5);
    }
    // Zebra crossing near East end of High St
    for (let y = 104; y <= 182; y += 10) {
      ctx.fillRect(548, y, 16, 5);
    }
  }

  _drawNorthHighStreet(ctx) {
    // Ground-level ambient occlusion shadow along the north building line
    ctx.fillStyle = 'rgba(10, 14, 20, 0.42)';
    ctx.fillRect(0, 64, this.width, 7);

    // Subtle glowing entrance mat outside One Plop on Mews Backstreet (x: 315..336, y: 350..358)
    ctx.fillStyle = 'rgba(77, 224, 184, 0.28)';
    ctx.fillRect(314, 350, 22, 8);
    ctx.fillStyle = '#d4a84c';
    ctx.fillRect(317, 351, 16, 5);
    ctx.fillStyle = '#3a2c18';
    ctx.fillRect(319, 353, 12, 1);
  }

  _drawStreetFurniture(ctx) {
    // Cast-iron storm drains along the kerbs
    const drains = [
      [152, 94], [380, 94], [610, 94],
      [164, 369], [590, 369], [360, 440],
    ];
    for (const [dx, dy] of drains) {
      ctx.fillStyle = '#242a30';
      ctx.fillRect(dx, dy, 10, 4);
      ctx.fillStyle = '#535c66';
      for (let i = 1; i < 9; i += 2) ctx.fillRect(dx + i, dy + 1, 1, 2);
    }

    // Cast-iron bollards along the High Street kerb
    const bollards = [86, 174, 246, 482, 622];
    for (const bx of bollards) {
      ctx.fillStyle = 'rgba(10, 14, 20, 0.45)';
      ctx.fillRect(bx - 1, 88, 5, 3);
      ctx.fillStyle = '#222830';
      ctx.fillRect(bx, 84, 3, 6);
      ctx.fillStyle = '#8b959e';
      ctx.fillRect(bx, 84, 2, 1);
    }
  }

  drawNPCs(ctx) {
    for (const n of this.npcs) {
      const dir = (Math.round((n.heading * 8) / Math.PI) + 16) % 16;
      const pose = n.walking ? 1 + (Math.floor(n.stride / 5) % 2) : 0;
      ctx.fillStyle = 'rgba(14, 20, 28, 0.45)';
      ctx.beginPath();
      ctx.ellipse(n.x + 1, n.y + 3, 6, 8, n.heading, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(
        this.t.cast,
        dir * 24,
        (n.role * 3 + pose) * 24,
        24,
        24,
        Math.round(n.x) - 12,
        Math.round(n.y) - 12,
        24,
        24
      );
    }
  }

  drawSpray(ctx) {
    for (const p of this.spray) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.bright
        ? `rgba(110, 240, 210, ${(a * 0.85).toFixed(2)})`
        : `rgba(195, 218, 238, ${(a * 0.72).toFixed(2)})`;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
    }
  }

  // Unified 4-sided textured 2.5D top-down building extrusion for EVERY building on the map
  drawOverhangs(ctx, view) {
    // Filter visible buildings and sort shorter -> taller so taller rooftops cleanly overlap
    const visible = [];
    for (const b of this.buildings) {
      if (
        b.x > view.x + ctx.canvas.width / 2 + 80 ||
        b.x + b.w < view.x - ctx.canvas.width / 2 - 80 ||
        b.y > view.y + ctx.canvas.height / 2 + 80 ||
        b.y + b.h < view.y - ctx.canvas.height / 2 - 80
      ) {
        continue;
      }
      visible.push(b);
    }
    visible.sort((a, b) => a.height - b.height);

    // Pass 1: Soft directional ground drop shadows under all visible footprints
    for (const b of visible) {
      const sh = Math.round(b.height * 0.24);
      ctx.fillStyle = 'rgba(8, 12, 18, 0.34)';
      ctx.fillRect(b.x + sh, b.y + sh + 2, b.w, b.h);
    }

    let stationOffset = null;

    // Pass 2: Extruded 3D walls + textured 1:1 rooftops
    for (const b of visible) {
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      const hScale = b.height / 26;

      // Consistent radial top-down 3D extrusion away from camera center
      const ox = Math.max(-22, Math.min(22, (cx - view.x) * 0.11 * hScale));
      const baseOy = Math.max(-26, Math.min(18, (cy - view.y) * 0.11 * hScale)) - b.height * 0.34;
      const oy = baseOy - (b.facadeLift || 0);

      const rx = b.x + ox;
      const ry = b.y + oy;

      if (b.isStation) {
        stationOffset = { ox, oy };
      }

      const sideTex = this.t[b.wall];
      const southTex = this.t[b.southWall || b.wall];

      // 1. NORTH WALL (visible when camera is north of building and roof shifts south)
      if (ry > b.y + 0.5) {
        const wallH = ry - b.y;
        ctx.save();
        ctx.transform(1, 0, (b.x - rx) / wallH, -1, rx, ry);
        const srcH = Math.min(sideTex.height - 44, Math.max(16, Math.round(wallH * 1.8)));
        ctx.drawImage(sideTex, 0, 44, sideTex.width, srcH, 0, 0, b.w, wallH);
        const ao = ctx.createLinearGradient(0, 0, 0, wallH);
        ao.addColorStop(0, 'rgba(10, 14, 22, 0.32)');
        ao.addColorStop(1, 'rgba(8, 12, 18, 0.58)');
        ctx.fillStyle = ao;
        ctx.fillRect(0, 0, b.w, wallH);
        ctx.restore();
      }

      // 2. SOUTH WALL (visible when roof shifts north)
      if (ry < b.y - 0.5) {
        const wallH = b.y - ry;
        ctx.save();
        ctx.transform(1, 0, (b.x - rx) / wallH, 1, rx, ry + b.h);
        if (b.southWall && b.southWall !== 'side') {
          // Draw full shopfront / station wall clearly in 3D perspective
          ctx.drawImage(southTex, 0, 0, southTex.width, southTex.height, 0, 0, b.w, wallH);
        } else {
          const srcH = Math.min(sideTex.height - 44, Math.max(16, Math.round(wallH * 1.7)));
          ctx.drawImage(sideTex, 0, 44, sideTex.width, srcH, 0, 0, b.w, wallH);
        }
        const ao = ctx.createLinearGradient(0, 0, 0, wallH);
        ao.addColorStop(0, 'rgba(12, 16, 24, 0.08)');
        ao.addColorStop(1, 'rgba(8, 12, 18, 0.32)');
        ctx.fillStyle = ao;
        ctx.fillRect(0, 0, b.w, wallH);
        ctx.restore();
      }

      // 3. WEST WALL (visible when camera is west of building, rx > b.x)
      if (rx > b.x + 0.5) {
        const wallW = rx - b.x;
        ctx.save();
        ctx.transform(-1, (b.y - ry) / wallW, 0, 1, rx, ry);
        const srcW = Math.min(sideTex.width, Math.max(18, Math.round(wallW * 2.2)));
        ctx.drawImage(sideTex, 0, 0, srcW, sideTex.height, 0, 0, wallW, b.h);
        const ao = ctx.createLinearGradient(0, 0, wallW, 0);
        ao.addColorStop(0, 'rgba(14, 18, 26, 0.22)');
        ao.addColorStop(1, 'rgba(8, 12, 18, 0.52)');
        ctx.fillStyle = ao;
        ctx.fillRect(0, 0, wallW, b.h);
        ctx.restore();
      }

      // 4. EAST WALL (visible when camera is east of building, rx < b.x)
      if (rx < b.x - 0.5) {
        const wallW = b.x - rx;
        ctx.save();
        ctx.transform(1, (b.y - ry) / wallW, 0, 1, rx + b.w, ry);
        const srcW = Math.min(sideTex.width, Math.max(18, Math.round(wallW * 2.2)));
        ctx.drawImage(sideTex, sideTex.width - srcW, 0, srcW, sideTex.height, 0, 0, wallW, b.h);
        const ao = ctx.createLinearGradient(0, 0, wallW, 0);
        ao.addColorStop(0, 'rgba(10, 14, 22, 0.34)');
        ao.addColorStop(1, 'rgba(6, 10, 16, 0.62)');
        ctx.fillStyle = ao;
        ctx.fillRect(0, 0, wallW, b.h);
        ctx.restore();
      }

      // 5. Crisp 1:1 pixel-art rooftop
      const rxR = Math.round(rx);
      const ryR = Math.round(ry);
      const roofTex = this.t[b.roof];
      this._drawCover(ctx, roofTex, rxR, ryR, b.w, b.h);

      // Highlighted stone parapet edge + crisp dark 3D rim
      ctx.strokeStyle = 'rgba(218, 206, 182, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(rxR + 1.5, ryR + 1.5, b.w - 3, b.h - 3);
      ctx.strokeStyle = 'rgba(12, 16, 22, 0.72)';
      ctx.strokeRect(rxR + 0.5, ryR + 0.5, b.w - 1, b.h - 1);
    }

    // Sodden Green Station glass canopy projecting cleanly in sync with the 3D station wall!
    if (stationOffset) {
      const cx = Math.round(294 + stationOffset.ox * 0.75);
      const cy = Math.round(14 + stationOffset.oy * 0.65);
      ctx.drawImage(this.t.glassCanopy, cx, cy, 140, 56);
    }
  }

  _drawCover(ctx, img, dx, dy, dw, dh) {
    if (!img) return;
    const srcRatio = img.width / img.height;
    const dstRatio = dw / dh;
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if (srcRatio > dstRatio) {
      sw = Math.round(img.height * dstRatio);
      sx = Math.round((img.width - sw) / 2);
    } else if (srcRatio < dstRatio) {
      sh = Math.round(img.width / dstRatio);
      sy = Math.round((img.height - sh) / 2);
    }
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }

  drawObjectiveMarker(ctx, target, t, bike) {
    if (!target) return;
    const color = target.color || '#f6c445';
    const pulse = 1 + Math.sin(t * 5) * 0.12;
    const r = 13 * pulse;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.lineDashOffset = -Math.floor(t * 14);
    ctx.beginPath();
    ctx.arc(target.x, target.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Floating arrow above target
    const bob = Math.sin(t * 6) * 2.5;
    ctx.fillStyle = '#141920';
    ctx.beginPath();
    ctx.moveTo(target.x, target.y - 16 + bob);
    ctx.lineTo(target.x - 5, target.y - 23 + bob);
    ctx.lineTo(target.x + 5, target.y - 23 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(target.x, target.y - 17 + bob);
    ctx.lineTo(target.x - 3.5, target.y - 22 + bob);
    ctx.lineTo(target.x + 3.5, target.y - 22 + bob);
    ctx.closePath();
    ctx.fill();

    // Directional compass chevron around bike when far from objective
    const dist = Math.hypot(target.x - bike.x, target.y - bike.y);
    if (dist > 34) {
      const ang = Math.atan2(target.y - bike.y, target.x - bike.x);
      ctx.translate(Math.round(bike.x), Math.round(bike.y));
      ctx.rotate(ang);
      ctx.fillStyle = '#141920';
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(21, -5);
      ctx.lineTo(23, 0);
      ctx.lineTo(21, 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(26.5, 0);
      ctx.lineTo(21.5, -3.5);
      ctx.lineTo(23, 0);
      ctx.lineTo(21.5, 3.5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawSpeechBubble(ctx, x, y, text) {
    ctx.save();
    ctx.font = 'bold 7px monospace';
    const tw = Math.ceil(ctx.measureText(text).width);
    const padX = 5;
    const bw = tw + padX * 2;
    const bh = 13;
    const bx = Math.round(x - bw / 2);
    const by = Math.round(y - bh);

    ctx.fillStyle = '#141920';
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    ctx.fillStyle = '#f8ecd0';
    ctx.fillRect(bx, by, bw, bh);

    // Little tail pointer
    ctx.fillStyle = '#141920';
    ctx.fillRect(Math.round(x) - 2, by + bh + 1, 4, 2);
    ctx.fillStyle = '#f8ecd0';
    ctx.fillRect(Math.round(x) - 1, by + bh, 2, 2);

    ctx.fillStyle = '#141920';
    ctx.textBaseline = 'top';
    ctx.fillText(text, bx + padX, by + 3);
    ctx.restore();
  }

  drawEntranceBeacon(ctx, x, y, t, active) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);
    const r = (active ? 10 : 8) + pulse * 1.4;
    const hex = '#4de0b8';
    const rgb = '77, 224, 184';

    ctx.save();
    // Soft glowing floor pad on the welcome mat
    const grad = ctx.createRadialGradient(x, y, 1, x, y, r + 5);
    grad.addColorStop(0, `rgba(${rgb}, ${active ? 0.48 : 0.3})`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r + 5, 0, Math.PI * 2);
    ctx.fill();

    // Clean solid ring + center dot
    ctx.strokeStyle = `rgba(${rgb}, ${active ? 0.95 : 0.72})`;
    ctx.lineWidth = active ? 1.5 : 1.1;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.74, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Bobbing icon-only chevron arrow above doorway mat (no text)
    const bob = Math.sin(t * 5) * 2.0;
    const ay = Math.round(y - r - 6 + bob);
    ctx.fillStyle = '#10151c';
    ctx.beginPath();
    ctx.moveTo(x, ay + 5);
    ctx.lineTo(x - 5, ay - 1);
    ctx.lineTo(x + 5, ay - 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = active ? '#ffffff' : hex;
    ctx.beginPath();
    ctx.moveTo(x, ay + 3.6);
    ctx.lineTo(x - 3.6, ay);
    ctx.lineTo(x + 3.6, ay);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Top-down pixel-art rider walking animation matching rider.png's scale, blue hoodie, gloves & balaclava
  drawRiderOnFoot(ctx, x, y, heading, stride, walking) {
    const px = Math.round(x);
    const py = Math.round(y);
    const phase = walking ? Math.sin(stride * 0.28) : 0;
    const step = phase * 3.8;
    const armSwing = -phase * 3.2;
    const torsoTwist = phase * 0.09;

    ctx.save();
    ctx.translate(px, py);

    // Soft ground shadow
    ctx.fillStyle = 'rgba(10, 14, 20, 0.45)';
    ctx.beginPath();
    ctx.ellipse(1, 3, 8, 9, heading, 0, Math.PI * 2);
    ctx.fill();

    // Rotate so +X is forward (matching bike & cast.png convention)
    ctx.rotate(heading + torsoTwist);

    // 1. Alternating trainers/boots peeking out fore & aft when walking
    if (walking) {
      // Left foot
      ctx.fillStyle = '#0f131a';
      ctx.fillRect(Math.round(step) - 3, -6, 6, 4);
      ctx.fillStyle = '#3c434d';
      ctx.fillRect(Math.round(step) - 2, -5, 4, 2);
      ctx.fillStyle = '#d4dbe4';
      ctx.fillRect(Math.round(step) + 1, -5, 1, 2);

      // Right foot
      ctx.fillStyle = '#0f131a';
      ctx.fillRect(Math.round(-step) - 3, 2, 6, 4);
      ctx.fillStyle = '#3c434d';
      ctx.fillRect(Math.round(-step) - 2, 3, 4, 2);
      ctx.fillStyle = '#d4dbe4';
      ctx.fillRect(Math.round(-step) + 1, 3, 1, 2);
    }

    // 2. Swinging hoodie sleeves + black gloved hands
    const drawArm = (sideY, swingX) => {
      const ax = Math.round(swingX);
      // Sleeve outline + royal blue fabric
      ctx.fillStyle = '#0f131a';
      ctx.fillRect(ax - 3, sideY - 2, 7, 5);
      ctx.fillStyle = '#2353cf';
      ctx.fillRect(ax - 2, sideY - 1, 5, 3);
      ctx.fillStyle = '#477bf7';
      ctx.fillRect(ax - 1, sideY - 1, 3, 1);
      // Black gloved hand at front of arm
      ctx.fillStyle = '#0f131a';
      ctx.fillRect(ax + 2, sideY - 1, 4, 3);
      ctx.fillStyle = '#2a303a';
      ctx.fillRect(ax + 3, sideY, 2, 1);
    };
    drawArm(-8, armSwing);
    drawArm(6, -armSwing);

    // 3. Chunky royal-blue puffer hoodie torso (matches rider.png width & palette)
    ctx.fillStyle = '#0f131a';
    ctx.fillRect(-6, -8, 12, 16);
    ctx.fillStyle = '#1b40a6';
    ctx.fillRect(-5, -7, 10, 14);
    ctx.fillStyle = '#2b61e8';
    ctx.fillRect(-4, -6, 8, 12);
    // Puffer shoulder highlights
    ctx.fillStyle = '#5386ff';
    ctx.fillRect(-2, -6, 4, 3);
    ctx.fillRect(-2, 3, 4, 3);
    // Dark hood collar behind head
    ctx.fillStyle = '#162742';
    ctx.fillRect(-5, -4, 4, 8);

    // 4. Matte black balaclava head (centered slightly forward)
    ctx.fillStyle = '#0f131a';
    ctx.beginPath();
    ctx.arc(1, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e242e';
    ctx.beginPath();
    ctx.arc(1, 0, 4.3, 0, Math.PI * 2);
    ctx.fill();
    // Subtle crown highlight + eye-slit skin peek on front
    ctx.fillStyle = '#333c4a';
    ctx.fillRect(-1, -2, 3, 3);
    ctx.fillStyle = '#d9a47c';
    ctx.fillRect(4, -2, 1.5, 4);

    ctx.restore();
  }

  // Clean atmospheric lighting + rain overlay (replaces messy static reflection sprites)
  drawAtmosphere(ctx, view, dt, bike) {
    // 1. Warm amber light pools from Cluck Off & Victorian streetlamps (world space)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of this.lights) {
      const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r);
      g.addColorStop(0, `rgba(${l.color}, ${l.alpha})`);
      g.addColorStop(0.55, `rgba(${l.color}, ${(l.alpha * 0.35).toFixed(3)})`);
      g.addColorStop(1, `rgba(${l.color}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bike headlight cone on the wet London road
    ctx.save();
    ctx.translate(bike.x, bike.y);
    ctx.rotate(bike.angle);
    const beamLen = bike.boosting ? 78 : 58;
    const beam = ctx.createRadialGradient(8, 0, 2, 26, 0, beamLen);
    beam.addColorStop(0, 'rgba(255, 245, 205, 0.34)');
    beam.addColorStop(0.5, 'rgba(230, 240, 255, 0.12)');
    beam.addColorStop(1, 'rgba(230, 240, 255, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(6, -3);
    ctx.lineTo(beamLen, -24);
    ctx.lineTo(beamLen, 24);
    ctx.lineTo(6, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();

    // 2. Subtle slanted London rain streaks in screen space
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const cw = ctx.canvas.width;
    const ch = ctx.canvas.height;
    ctx.strokeStyle = 'rgba(186, 212, 238, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const r of this.rain) {
      r.x -= r.speed * 0.24 * dt;
      r.y += r.speed * dt;
      if (r.y > ch + 10) {
        r.y = -10;
        r.x = Math.random() * (cw + 40);
      }
      if (r.x < -10) r.x += cw + 20;
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - r.len * 0.24, r.y + r.len);
    }
    ctx.stroke();

    // Subtle cool moody vignette around screen edges
    const vig = ctx.createRadialGradient(cw / 2, ch / 2, ch * 0.35, cw / 2, ch / 2, cw * 0.72);
    vig.addColorStop(0, 'rgba(10, 15, 22, 0)');
    vig.addColorStop(1, 'rgba(10, 15, 22, 0.32)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, cw, ch);
    ctx.restore();
  }
}
