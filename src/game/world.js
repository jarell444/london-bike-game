// Cohesive Sodden Green + Bateson World — Unified 4-Sided 3D Extrusion, Zero Placeholders

export class World {
  constructor(textures) {
    this.t = textures;
    this.minX = -740;
    this.maxX = 760;
    this.minY = -88;
    this.maxY = 534;
    this.width = this.maxX;
    this.height = this.maxY;
    this.roadPattern = null;
    this.slabPattern = null;
    this.grassPattern = null;
    this.pathPattern = null;

    // Solid collision rectangles { x, y, w, h, kind }
    this.colliders = [
      // === SODDEN GREEN ===
      // North High Street buildings (x: -42..840, y: -48..64)
      { x: -464, y: -60, w: 1304, h: 124, kind: 'north-row' },
      // Bateson West of North Spur (x: -820..-574, y: -60..64)
      { x: -820, y: -60, w: 246, h: 124, kind: 'north-west-row' },
      // Bateson North Spur outer walls & roadworks barrier
      { x: -660, y: -180, w: 86, h: 244, kind: 'spur-west' },
      { x: -464, y: -180, w: 86, h: 244, kind: 'spur-east' },
      { x: -574, y: -120, w: 110, h: 42, kind: 'barrier-north' },

      // East outer perimeter terrace (Sodden Green)
      { x: 748, y: 64, w: 100, h: 520, kind: 'east-row' },
      // Sodden Green South perimeter terrace (between West & East south road stubs)
      { x: 120, y: 458, w: 520, h: 110, kind: 'south-row' },
      // Roadworks barriers closing the two future south road stubs under Sodden Green
      { x: 20, y: 504, w: 92, h: 28, kind: 'barrier-sw' },
      { x: 648, y: 504, w: 92, h: 28, kind: 'barrier-se' },

      // Sodden Green Central Blocks
      { x: 122, y: 214, w: 222, h: 136, kind: 'block-west' },
      { x: 416, y: 214, w: 222, h: 136, kind: 'block-east' },

      // === BATESON ===
      // Far-west roadworks barrier on Bateson Road & outer west houses
      { x: -820, y: 64, w: 92, h: 520, kind: 'bateson-west-outer' },
      // Transition residential block between Bateson East Park Rd & Sodden Green West Lane
      { x: -234, y: 214, w: 244, h: 112, kind: 'bateson-mid-block' },
      // Prominent Brick Lock-Up Garage (Future Safe House!) on north side of Bateson Cul-de-Sac
      { x: -184, y: 344, w: 130, h: 76, kind: 'bateson-lockup' },
      // 3D brick boundary wall between Bateson Cul-de-Sac & Sodden Green West Lane (connects flush to houses)
      { x: -7, y: 322, w: 14, h: 210, kind: 'culdesac-divider' },
      // South perimeter houses below Bateson Park & Cul-de-Sac
      { x: -820, y: 492, w: 832, h: 90, kind: 'bateson-south-outer' },

      // Bateson Park Iron Railings (leaving 4 wide 36px OPEN GATES you can ride through!)
      // Park bounds: x: -596..-344, y: 208..396 (Gates: N/S x=-488..-452, W/E y=284..320)
      { x: -596, y: 208, w: 108, h: 5, kind: 'park-fence' }, // North-West railing
      { x: -452, y: 208, w: 108, h: 5, kind: 'park-fence' }, // North-East railing
      { x: -596, y: 391, w: 108, h: 5, kind: 'park-fence' }, // South-West railing
      { x: -452, y: 391, w: 108, h: 5, kind: 'park-fence' }, // South-East railing
      { x: -596, y: 208, w: 5, h: 76, kind: 'park-fence' },  // West-North railing
      { x: -596, y: 320, w: 5, h: 76, kind: 'park-fence' },  // West-South railing
      { x: -349, y: 208, w: 5, h: 76, kind: 'park-fence' },  // East-North railing
      { x: -349, y: 320, w: 5, h: 76, kind: 'park-fence' },  // East-South railing
      // Central stone fountain inside Bateson Park (fun to drift around!)
      { x: -480, y: 292, w: 20, h: 20, kind: 'park-fountain' },
    ];

    // Unified 4-sided textured 3D buildings across BOTH Sodden Green & Bateson
    this.buildings = [
      // === SODDEN GREEN — North High Street ===
      { x: 68, y: -48, w: 120, h: 112, roof: 'roof', wall: 'side', southWall: 'front', height: 34, facadeLift: 22 },
      { x: 188, y: -48, w: 44, h: 112, roof: 'roofTar', wall: 'side', southWall: 'side', height: 32, facadeLift: 16 },
      { x: 232, y: -48, w: 264, h: 112, roof: 'wingSlate', wall: 'side', southWall: 'stationWallOpen', height: 36, facadeLift: 20, isStation: true },
      { x: 496, y: -48, w: 130, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'shopPub', height: 34, facadeLift: 22 },
      { x: 626, y: -48, w: 130, h: 112, roof: 'roofTar', wall: 'side', southWall: 'shopBooks', height: 34, facadeLift: 22 },

      // === SODDEN GREEN — Central Blocks (unique London shopfronts, matched row heights) ===
      { x: 122, y: 214, w: 111, h: 136, roof: 'roofPitched', wall: 'side', southWall: 'shopBarber', height: 32, facadeLift: 16 },
      { x: 233, y: 214, w: 111, h: 136, roof: 'roofTar', wall: 'side', southWall: 'shopPlop', height: 32, facadeLift: 16, isOnePlop: true },
      { x: 416, y: 214, w: 111, h: 136, roof: 'roofTar', wall: 'side', southWall: 'shopLaunderette', height: 32, facadeLift: 16 },
      { x: 527, y: 214, w: 111, h: 136, roof: 'roofPitched', wall: 'side', southWall: 'shopCafe', height: 32, facadeLift: 16 },

      // === SODDEN GREEN — South & East Perimeters ===
      { x: 120, y: 458, w: 130, h: 92, roof: 'roof', wall: 'side', height: 28 },
      { x: 250, y: 458, w: 130, h: 92, roof: 'roofPitched', wall: 'side', height: 28 },
      { x: 380, y: 458, w: 130, h: 92, roof: 'roofTar', wall: 'side', height: 28 },
      { x: 510, y: 458, w: 130, h: 92, roof: 'roofPitched', wall: 'side', height: 28 },

      { x: 748, y: 92, w: 90, h: 114, roof: 'roofTar', wall: 'side', height: 28 },
      { x: 748, y: 206, w: 90, h: 114, roof: 'roofPitched', wall: 'side', height: 28 },
      { x: 748, y: 320, w: 90, h: 114, roof: 'roofTar', wall: 'side', height: 28 },
      { x: 748, y: 434, w: 90, h: 114, roof: 'roofPitched', wall: 'side', height: 28 },

      // === BATESON — North Side of Bateson Road (Semi-Detached British Houses + Leroy's House) ===
      { x: -720, y: -48, w: 146, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'houseSemi', height: 32, facadeLift: 20 },
      { x: -464, y: -48, w: 134, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'leroyHouse', height: 32, facadeLift: 20, isLeroyHouse: true },
      { x: -330, y: -48, w: 134, h: 112, roof: 'roofTar', wall: 'side', southWall: 'houseSemi', height: 32, facadeLift: 20 },
      { x: -196, y: -48, w: 132, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'houseSemi', height: 32, facadeLift: 20 },
      { x: -64, y: -48, w: 132, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'houseSemi', height: 32, facadeLift: 20 },

      // === BATESON — North Residential Spur Houses ===
      { x: -664, y: -156, w: 90, h: 108, roof: 'roofPitched', wall: 'side', southWall: 'side', height: 28 },
      { x: -464, y: -156, w: 90, h: 108, roof: 'roofPitched', wall: 'side', southWall: 'side', height: 28 },

      // === BATESON — Transition Residential Block (clean rear garden gap behind Lock-Up Garage) ===
      { x: -234, y: 214, w: 122, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'houseSemi', height: 30, facadeLift: 10 },
      { x: -112, y: 214, w: 122, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'houseSemi', height: 30, facadeLift: 10 },

      // === BATESON — Prominent Cul-de-Sac Lock-Up Garage (Future Safe House!) ===
      { x: -184, y: 344, w: 130, h: 76, roof: 'roofTar', wall: 'side', southWall: 'garageLockup', height: 26, facadeLift: 16, isGarage: true },

      // === BATESON — 3D Victorian Brick Boundary Wall between Cul-de-Sac & Sodden Green West Lane ===
      { x: -6, y: 322, w: 12, h: 172, roof: 'roofTar', wall: 'side', southWall: 'side', height: 15, isBoundaryWall: true },

      // === BATESON — Outer West & South Residential Terraces ===
      { x: -818, y: 196, w: 90, h: 120, roof: 'roofPitched', wall: 'side', height: 28 },
      { x: -818, y: 316, w: 90, h: 120, roof: 'roofTar', wall: 'side', height: 28 },
      { x: -818, y: 436, w: 90, h: 120, roof: 'roofPitched', wall: 'side', height: 28 },

      { x: -720, y: 492, w: 144, h: 92, roof: 'roofPitched', wall: 'side', height: 28 },
      { x: -576, y: 492, w: 144, h: 92, roof: 'roofTar', wall: 'side', height: 28 },
      { x: -432, y: 492, w: 144, h: 92, roof: 'roofPitched', wall: 'side', height: 28 },
      { x: -288, y: 492, w: 144, h: 92, roof: 'roofPitched', wall: 'side', height: 28 },
      { x: -144, y: 492, w: 144, h: 92, roof: 'roofTar', wall: 'side', height: 28 },
    ];

    // Warm Victorian streetlamps & glowing shop/house/garage light pools
    this.lights = [
      // Sodden Green
      { x: 128, y: 74, r: 78, color: '255, 198, 92', alpha: 0.24 },  // Cluck Off
      { x: 344, y: 72, r: 66, color: '255, 206, 118', alpha: 0.2 },  // Station archway
      { x: 560, y: 76, r: 76, color: '255, 186, 84', alpha: 0.23 },  // The Soggy Duck
      { x: 688, y: 76, r: 64, color: '255, 198, 110', alpha: 0.18 }, // Books & Curios
      { x: 380, y: 278, r: 64, color: '255, 196, 108', alpha: 0.2 }, // Cut-through alley
      { x: 178, y: 364, r: 60, color: '255, 194, 102', alpha: 0.16 }, // Mews bookshop
      { x: 286, y: 364, r: 72, color: '115, 215, 255', alpha: 0.24 }, // One Plop chillers
      { x: 582, y: 364, r: 72, color: '255, 186, 84', alpha: 0.2 },  // Mews pub
      { x: 380, y: 444, r: 54, color: '255, 194, 102', alpha: 0.15 }, // South Mews lamp

      // Bateson
      { x: -64, y: 82, r: 62, color: '255, 196, 108', alpha: 0.17 },  // Bateson Rd East
      { x: -264, y: 82, r: 64, color: '255, 196, 108', alpha: 0.17 }, // Bateson Rd Mid
      { x: -397, y: 74, r: 72, color: '255, 202, 112', alpha: 0.25 }, // Leroy's House porch lanterns!
      { x: -470, y: 196, r: 70, color: '255, 204, 118', alpha: 0.2 }, // Bateson Park North Gate lamp
      { x: -470, y: 302, r: 56, color: '255, 206, 128', alpha: 0.15 }, // Park fountain lamp
      { x: -608, y: 302, r: 58, color: '255, 194, 102', alpha: 0.16 }, // Park West Gate
      { x: -336, y: 302, r: 58, color: '255, 194, 102', alpha: 0.16 }, // Park East Gate
      { x: -470, y: 408, r: 62, color: '255, 194, 102', alpha: 0.16 }, // Park South Gate
      { x: -118, y: 432, r: 76, color: '255, 196, 92', alpha: 0.24 },  // Lock-Up Garage bulkhead light!
      { x: -518, y: -12, r: 56, color: '255, 194, 102', alpha: 0.15 }, // North Spur lamp
    ];

    // Park oak trees (drawn over ground/rider for leafy canopy depth)
    this.parkTrees = [
      { x: -560, y: 242, r: 22 },
      { x: -380, y: 242, r: 24 },
      { x: -558, y: 358, r: 23 },
      { x: -382, y: 358, r: 21 },
    ];

    // Story NPCs (cast.png roles: 0 = Counter Bloke, 1 = Leroy, 2 = Bloke in dressing gown)
    this.npcs = [
      { role: 0, x: 130, y: 72, heading: Math.PI / 2, stride: 0, walking: false },
      { role: 1, x: 526, y: 400, heading: -Math.PI / 2, stride: 0, walking: false, hidden: true },
      { role: 2, x: 468, y: 78, heading: 0, stride: 0, walking: true, minX: 410, maxX: 610, dir: 1 },
    ];

    // Dynamic atmospheric particles
    this.rain = Array.from({ length: 75 }, () => ({
      x: Math.random() * 520,
      y: Math.random() * 300,
      len: 7 + Math.random() * 7,
      speed: 220 + Math.random() * 90,
    }));

    this.ripples = Array.from({ length: 34 }, () => this._newRipple());
    this.spray = [];
    this.skids = [];
  }

  _newRipple() {
    return {
      x: -710 + Math.random() * 1430,
      y: 96 + Math.random() * 390,
      age: Math.random() * 1.1,
      maxAge: 0.7 + Math.random() * 0.6,
    };
  }

  getZoneName(x, y) {
    // Bateson (west of Sodden Green West Lane)
    if (x < 18) {
      if (x >= -598 && x <= -342 && y >= 206 && y <= 398) return 'BATESON PARK';
      if (x >= -246 && x <= -12 && y >= 412) return 'BATESON · LOCK-UP';
      return 'BATESON';
    }
    // Sodden Green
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
    // Inside Bateson Park
    if (x >= -596 && x <= -344 && y >= 208 && y <= 396) return true;
    // Bateson Road / High St main carriageway
    if (x >= -726 && x <= 736 && y >= 92 && y <= 196) return false;
    // Bateson North Spur road
    if (x >= -560 && x <= -476 && y >= -78 && y <= 92) return false;
    // Bateson Park road loop (West, East, South) & Cul-de-Sac courtyard
    if (x >= -692 && x <= -608 && y >= 196 && y <= 480) return false;
    if (x >= -332 && x <= -248 && y >= 196 && y <= 480) return false;
    if (x >= -692 && x <= -248 && y >= 408 && y <= 480) return false;
    if (x >= -248 && x <= -18 && y >= 426 && y <= 488) return false;
    // Sodden Green roads (West Lane, East Lane, Mews Backstreet + south stubs)
    if (x >= 24 && x <= 108 && y >= 92 && y <= 504) return false;
    if (x >= 652 && x <= 736 && y >= 92 && y <= 504) return false;
    if (x >= 24 && x <= 736 && y >= 368 && y <= 444) return false;
    return true;
  }

  resolveCircle(cx, cy, r) {
    let x = Math.max(this.minX + 12 + r, Math.min(this.maxX - 12 - r, cx));
    let y = Math.max(this.minY + 12 + r, Math.min(this.maxY - 12 - r, cy));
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
    const blocks = this.colliders.filter(
      (c) =>
        c.kind === 'block-west' ||
        c.kind === 'block-east' ||
        c.kind === 'bateson-mid-block' ||
        c.kind === 'bateson-lockup'
    );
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
    for (const rp of this.ripples) {
      rp.age += dt;
      if (rp.age >= rp.maxAge) {
        Object.assign(rp, this._newRipple(), { age: 0 });
      }
    }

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

    // 2. Wet London asphalt roads (Sodden Green + Bateson)
    ctx.fillStyle = this.roadPattern;
    // Continuous East-West Bateson Road + Sodden Green High Street
    ctx.fillRect(-736, 92, 1472, 104);
    // Bateson North residential spur road
    ctx.fillRect(-560, -88, 84, 180);
    // Bateson Park Loop (West, East, South)
    ctx.fillRect(-692, 196, 84, 284);
    ctx.fillRect(-332, 196, 84, 284);
    ctx.fillRect(-692, 408, 444, 72);
    // Bateson Diagonal Southeast Cul-de-Sac Courtyard (connecting off bottom-right of Park Loop)
    ctx.fillRect(-256, 424, 240, 64);
    ctx.beginPath();
    ctx.moveTo(-252, 408);
    ctx.lineTo(-206, 424);
    ctx.lineTo(-206, 488);
    ctx.lineTo(-266, 480);
    ctx.closePath();
    ctx.fill();

    // Sodden Green West Lane & East Lane (extending south into future expansion stubs!)
    ctx.fillRect(24, 92, 84, 434);
    ctx.fillRect(652, 92, 84, 434);
    // Sodden Green Mews Backstreet
    ctx.fillRect(24, 368, 712, 76);

    // Subtle dark wet-tarmac tint over all roads
    ctx.fillStyle = 'rgba(14, 20, 28, 0.22)';
    ctx.fillRect(-736, 92, 1472, 104);
    ctx.fillRect(-560, -88, 84, 180);
    ctx.fillRect(-692, 196, 84, 284);
    ctx.fillRect(-332, 196, 84, 284);
    ctx.fillRect(-692, 408, 444, 72);
    ctx.fillRect(-256, 424, 240, 64);
    ctx.fillRect(24, 196, 84, 330);
    ctx.fillRect(652, 196, 84, 330);
    ctx.fillRect(24, 368, 712, 76);

    // 3. Stone kerbs along road edges
    // North edge (split at Bateson North Spur x=-560..-476)
    this._drawKerbLineH(ctx, -736, -560, 90);
    this._drawKerbLineH(ctx, -476, 736, 90);
    // Bateson Park outer kerbs
    this._drawKerbLineH(ctx, -608, -332, 195);
    this._drawKerbLineH(ctx, -608, -332, 406);
    this._drawKerbLineH(ctx, -692, -16, 480);
    // Bateson Transition Block kerbs
    this._drawKerbLineH(ctx, -248, 24, 195);
    this._drawKerbLineH(ctx, -248, -16, 422);
    // Sodden Green kerbs
    this._drawKerbLineH(ctx, 108, 356, 195);
    this._drawKerbLineH(ctx, 404, 652, 195);
    this._drawKerbLineH(ctx, 108, 356, 366);
    this._drawKerbLineH(ctx, 404, 652, 366);
    this._drawKerbLineH(ctx, 108, 652, 444);

    // Vertical kerbs
    this._drawKerbLineV(ctx, -562, -88, 92);
    this._drawKerbLineV(ctx, -475, -88, 92);
    this._drawKerbLineV(ctx, -694, 196, 480);
    this._drawKerbLineV(ctx, -607, 196, 408);
    this._drawKerbLineV(ctx, -334, 196, 408);
    this._drawKerbLineV(ctx, -247, 196, 424);
    this._drawKerbLineV(ctx, -17, 422, 482);
    this._drawKerbLineV(ctx, 22, 196, 518);
    this._drawKerbLineV(ctx, 107, 196, 368);
    this._drawKerbLineV(ctx, 107, 444, 518);
    this._drawKerbLineV(ctx, 650, 196, 368);
    this._drawKerbLineV(ctx, 650, 444, 518);
    this._drawKerbLineV(ctx, 735, 92, 518);

    // 4. Bateson Park (lush damp British village green, gravel paths, benches, fountain, 4 open gates!)
    this._drawBatesonPark(ctx);

    // 5. Cut-through alley detail (Sodden Green)
    ctx.fillStyle = 'rgba(16, 22, 30, 0.24)';
    ctx.fillRect(356, 196, 48, 172);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    for (let ay = 204; ay < 364; ay += 14) {
      ctx.fillRect(358, ay, 44, 1);
    }

    // 6. Subtle ground shadow footprint under the 3D Bateson Cul-de-Sac brick boundary wall
    ctx.fillStyle = 'rgba(8, 12, 18, 0.34)';
    ctx.fillRect(-4, 324, 14, 170);

    // 7. Crisp UK road markings & UK roadworks barriers on future expansion stubs
    this._drawRoadMarkings(ctx);
    this._drawRoadworksBarriers(ctx);

    // 8. Subtle animated raindrop ripples on the wet road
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

    // 9. Wet tyre tracks
    for (const s of this.skids) {
      const a = Math.min(1, s.life / 1.4) * s.alpha;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.fillStyle = `rgba(12, 16, 22, ${a.toFixed(3)})`;
      ctx.fillRect(-3, -1.5, 6, 3);
      ctx.restore();
    }

    // 10. Ground AO shadows & One Plop + Lock-Up welcome details
    this._drawGroundAccents(ctx);

    // 11. Street furniture (drains, bollards, wheelie bins, red phone box)
    this._drawStreetFurniture(ctx);
  }

  _drawBatesonPark(ctx) {
    if (!this.grassPattern && this.t.parkGrass) {
      this.grassPattern = ctx.createPattern(this.t.parkGrass, 'repeat');
    }
    if (!this.pathPattern && this.t.parkPath) {
      this.pathPattern = ctx.createPattern(this.t.parkPath, 'repeat');
    }

    const px = -596;
    const py = 208;
    const pw = 252;
    const ph = 188;
    const cx = -470;
    const cy = 302;

    // 1. Rich pixel-art damp British park grass tile
    ctx.fillStyle = this.grassPattern || '#3d5738';
    ctx.fillRect(px, py, pw, ph);

    // Subtle rain-darkened inner border shadow along the iron railings
    ctx.strokeStyle = 'rgba(10, 16, 12, 0.38)';
    ctx.lineWidth = 6;
    ctx.strokeRect(px + 3, py + 3, pw - 6, ph - 6);

    // 2. Textured Yorkstone & damp gravel footpaths connecting all 4 OPEN GATES
    // Dark mossy stone edging underneath paths
    ctx.strokeStyle = 'rgba(20, 26, 20, 0.65)';
    ctx.lineWidth = 24;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(cx, py);
    ctx.lineTo(cx, py + ph);
    ctx.moveTo(px, cy);
    ctx.lineTo(px + pw, cy);
    ctx.stroke();

    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(px + 26, py + 24);
    ctx.lineTo(px + pw - 26, py + ph - 24);
    ctx.moveTo(px + pw - 26, py + 24);
    ctx.lineTo(px + 26, py + ph - 24);
    ctx.stroke();

    // Actual pixel-art gravel/Yorkstone texture on cross & diagonal paths
    ctx.strokeStyle = this.pathPattern || '#8b8373';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(cx, py);
    ctx.lineTo(cx, py + ph);
    ctx.moveTo(px, cy);
    ctx.lineTo(px + pw, cy);
    ctx.stroke();

    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(px + 26, py + 24);
    ctx.lineTo(px + pw - 26, py + ph - 24);
    ctx.moveTo(px + pw - 26, py + 24);
    ctx.lineTo(px + 26, py + ph - 24);
    ctx.stroke();

    // 3. Central circular stone plaza + weathered Victorian stone fountain
    ctx.fillStyle = 'rgba(18, 24, 20, 0.65)';
    ctx.beginPath();
    ctx.arc(cx, cy, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = this.pathPattern || '#9b9587';
    ctx.beginPath();
    ctx.arc(cx, cy, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(210, 204, 188, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.stroke();

    // Fountain cast shadow + mossy stone basin
    ctx.fillStyle = 'rgba(8, 12, 18, 0.45)';
    ctx.beginPath();
    ctx.arc(cx + 2, cy + 2, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#252b30';
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8e887b';
    ctx.beginPath();
    ctx.arc(cx, cy, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b4ad9d';
    ctx.beginPath();
    ctx.arc(cx - 0.5, cy - 0.5, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#305466';
    ctx.beginPath();
    ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4e7e94';
    ctx.beginPath();
    ctx.arc(cx - 0.5, cy - 0.5, 5.5, 0, Math.PI * 2);
    ctx.fill();
    // Stone centre finial & water shimmer
    ctx.fillStyle = '#9fcad9';
    ctx.fillRect(cx - 3, cy - 3, 2, 2);
    ctx.fillStyle = '#7c766b';
    ctx.beginPath();
    ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8c2b4';
    ctx.fillRect(cx - 1, cy - 1, 1, 1);

    // 4. Detailed dark-teak & cast-iron park benches tucked neatly on the grass borders (100% clear of all paths!)
    const benches = [
      { x: cx - 74, y: cy - 21, rot: 0 },        // West lawn facing south onto West path
      { x: cx + 74, y: cy - 21, rot: 0 },        // East lawn facing south onto East path
      { x: cx - 74, y: cy + 21, rot: Math.PI },  // West-south lawn facing north onto West path
      { x: cx + 74, y: cy + 21, rot: Math.PI },  // East-south lawn facing north onto East path
    ];
    for (const b of benches) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      // Soft ground contact shadow on damp grass
      ctx.fillStyle = 'rgba(8, 12, 16, 0.42)';
      ctx.fillRect(-10, -4, 21, 10);
      if (this.t.parkBench) {
        ctx.drawImage(this.t.parkBench, -10, -5, 20, 10);
      } else {
        ctx.fillStyle = '#6e4a30';
        ctx.fillRect(-9, -4, 18, 8);
      }
      ctx.restore();
    }

    // 5. Black Victorian iron railings around the perimeter (with 4 OPEN GATES!)
    const drawFenceH = (x1, x2, y) => {
      ctx.fillStyle = 'rgba(8, 12, 16, 0.45)';
      ctx.fillRect(x1, y + 3, x2 - x1, 3);
      ctx.fillStyle = '#141920';
      ctx.fillRect(x1, y, x2 - x1, 4);
      ctx.fillStyle = '#4a5562';
      for (let x = x1 + 2; x < x2 - 2; x += 6) ctx.fillRect(x, y, 2, 2);
    };
    const drawFenceV = (x, y1, y2) => {
      ctx.fillStyle = 'rgba(8, 12, 16, 0.45)';
      ctx.fillRect(x + 3, y1, 3, y2 - y1);
      ctx.fillStyle = '#141920';
      ctx.fillRect(x, y1, 4, y2 - y1);
      ctx.fillStyle = '#4a5562';
      for (let y = y1 + 2; y < y2 - 2; y += 6) ctx.fillRect(x, y, 2, 2);
    };

    drawFenceH(-596, -488, 208);
    drawFenceH(-452, -344, 208);
    drawFenceH(-596, -488, 392);
    drawFenceH(-452, -344, 392);
    drawFenceV(-596, 208, 284);
    drawFenceV(-596, 320, 396);
    drawFenceV(-348, 208, 284);
    drawFenceV(-348, 320, 396);

    // Stone gate pillars framing all 4 OPEN GATES so shortcuts are super clear
    const pillars = [
      [-491, 206], [-453, 206],
      [-491, 390], [-453, 390],
      [-598, 281], [-598, 319],
      [-350, 281], [-350, 319],
    ];
    for (const [gx, gy] of pillars) {
      ctx.fillStyle = 'rgba(8, 12, 16, 0.45)';
      ctx.fillRect(gx + 1, gy + 2, 7, 7);
      ctx.fillStyle = '#161b22';
      ctx.fillRect(gx, gy, 7, 7);
      ctx.fillStyle = '#a39a88';
      ctx.fillRect(gx + 1, gy + 1, 5, 5);
      ctx.fillStyle = '#cbc2af';
      ctx.fillRect(gx + 1, gy + 1, 3, 2);
    }
  }

  _drawRoadworksBarriers(ctx) {
    const drawBarrier = (x, y, w, horizontal = true) => {
      ctx.save();
      if (horizontal) {
        ctx.fillStyle = 'rgba(8, 12, 18, 0.45)';
        ctx.fillRect(x + 1, y + 3, w, 7);
        ctx.fillStyle = '#1c222a';
        ctx.fillRect(x, y, w, 6);
        for (let sx = x + 1; sx < x + w - 4; sx += 10) {
          ctx.fillStyle = (Math.floor((sx - x) / 10) % 2 === 0) ? '#e8682c' : '#ece8dc';
          ctx.fillRect(sx, y + 1, 6, 4);
        }
        // Little orange traffic cones flanking the barrier
        for (const cx of [x + 6, x + w - 10]) {
          ctx.fillStyle = '#e8682c';
          ctx.fillRect(cx, y - 5, 4, 4);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(cx + 1, y - 4, 2, 1);
        }
      } else {
        ctx.fillStyle = 'rgba(8, 12, 18, 0.45)';
        ctx.fillRect(x + 2, y + 1, 7, w);
        ctx.fillStyle = '#1c222a';
        ctx.fillRect(x, y, 6, w);
        for (let sy = y + 1; sy < y + w - 4; sy += 10) {
          ctx.fillStyle = (Math.floor((sy - y) / 10) % 2 === 0) ? '#e8682c' : '#ece8dc';
          ctx.fillRect(x + 1, sy, 4, 6);
        }
      }
      ctx.restore();
    };

    // Sodden Green two future south road stubs
    drawBarrier(28, 504, 76, true);
    drawBarrier(656, 504, 76, true);
    // Bateson North Spur end & Far West Bateson Road end
    drawBarrier(-556, -78, 76, true);
    drawBarrier(-726, 98, 92, false);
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

  _drawRoadMarkings(ctx) {
    // Double yellow lines along High St & Bateson Road corners
    ctx.fillStyle = 'rgba(222, 178, 66, 0.72)';
    ctx.fillRect(-720, 97, 152, 1);
    ctx.fillRect(-720, 100, 152, 1);
    ctx.fillRect(-468, 97, 1192, 1);
    ctx.fillRect(-468, 100, 1192, 1);
    ctx.fillRect(-600, 189, 260, 1);
    ctx.fillRect(-600, 192, 260, 1);
    ctx.fillRect(-240, 189, 256, 1);
    ctx.fillRect(-240, 192, 256, 1);
    ctx.fillRect(112, 189, 240, 1);
    ctx.fillRect(112, 192, 240, 1);
    ctx.fillRect(408, 189, 240, 1);
    ctx.fillRect(408, 192, 240, 1);

    // Dashed white centre lines
    ctx.fillStyle = 'rgba(220, 224, 218, 0.55)';
    // Continuous Bateson Road + High Street centre
    for (let x = -708; x < 640; x += 30) {
      ctx.fillRect(x, 143, 14, 2);
    }
    // Bateson North Spur centre
    for (let y = -68; y < 86; y += 26) {
      ctx.fillRect(-519, y, 2, 12);
    }
    // Bateson Park Loop centre lines
    for (let y = 204; y < 440; y += 28) {
      ctx.fillRect(-651, y, 2, 12);
      ctx.fillRect(-291, y, 2, 12);
    }
    for (let x = -636; x < -296; x += 30) {
      ctx.fillRect(x, 443, 13, 2);
    }
    // Sodden Green Mews & Lanes
    for (let x = 112; x < 640; x += 30) {
      ctx.fillRect(x, 405, 13, 2);
    }
    for (let y = 172; y < 492; y += 28) {
      ctx.fillRect(65, y, 2, 12);
      ctx.fillRect(693, y, 2, 12);
    }

    // Zebra crossings (Sodden Green High St + Bateson Park North Gate!)
    ctx.fillStyle = 'rgba(226, 228, 222, 0.58)';
    for (let y = 104; y <= 182; y += 10) {
      ctx.fillRect(194, y, 16, 5);
      ctx.fillRect(548, y, 16, 5);
      ctx.fillRect(-478, y, 16, 5); // Crossing into Bateson Park!
    }
  }

  _drawGroundAccents(ctx) {
    // Ground-level ambient occlusion shadow along the north building line
    ctx.fillStyle = 'rgba(10, 14, 20, 0.42)';
    ctx.fillRect(-720, 64, 152, 7);
    ctx.fillRect(-464, 64, 1224, 7);

    // Sodden Green Station interior stone concourse floor (drawn BELOW the rider & BELOW the open brick archway!)
    const sx = 330;
    const sy = 20;
    const sw = 68;
    const sh = 46;
    ctx.fillStyle = '#383633';
    ctx.fillRect(sx, sy, sw, sh);
    // Concourse stone tile grid
    ctx.fillStyle = '#47433e';
    for (let ty = sy + 2; ty < sy + sh; ty += 8) {
      for (let tx = sx + 2; tx < sx + sw - 2; tx += 10) {
        ctx.fillRect(tx, ty, 8, 6);
      }
    }
    // Warm golden station concourse lamp glow pooling across the archway floor
    const archGlow = ctx.createRadialGradient(364, 44, 4, 364, 52, 34);
    archGlow.addColorStop(0, 'rgba(255, 204, 108, 0.46)');
    archGlow.addColorStop(0.6, 'rgba(220, 168, 86, 0.18)');
    archGlow.addColorStop(1, 'rgba(16, 18, 22, 0.55)');
    ctx.fillStyle = archGlow;
    ctx.fillRect(sx, sy, sw, sh);

    // Subtle glowing entrance mat outside Cluck Off (x: 158..178, y: 64..71)
    ctx.fillStyle = 'rgba(246, 196, 69, 0.25)';
    ctx.fillRect(157, 64, 22, 7);
    ctx.fillStyle = '#d4a84c';
    ctx.fillRect(160, 65, 16, 4);

    // Subtle glowing entrance mat outside One Plop on Mews Backstreet (x: 315..336, y: 350..358)
    ctx.fillStyle = 'rgba(77, 224, 184, 0.28)';
    ctx.fillRect(314, 350, 22, 8);
    ctx.fillStyle = '#d4a84c';
    ctx.fillRect(317, 351, 16, 5);
    ctx.fillStyle = '#3a2c18';
    ctx.fillRect(319, 353, 12, 1);

    // Concrete apron & subtle oil stain outside the Bateson Lock-Up Garage
    ctx.fillStyle = 'rgba(20, 24, 30, 0.35)';
    ctx.fillRect(-156, 420, 74, 10);

    // Subtle glowing entrance mat outside Leroy's House (No. 28 Bateson Rd: x: -407..-387, y: 64..71)
    ctx.fillStyle = 'rgba(192, 132, 252, 0.24)';
    ctx.fillRect(-408, 64, 22, 8);
    ctx.fillStyle = '#c89b44';
    ctx.fillRect(-405, 65, 16, 4);
  }

  _drawStreetFurniture(ctx) {
    // Cast-iron storm drains along the kerbs
    const drains = [
      [152, 94], [380, 94], [610, 94],
      [164, 369], [590, 369], [360, 440],
      [-140, 94], [-370, 94], [-630, 94],
      [-410, 410], [-530, 410],
    ];
    for (const [dx, dy] of drains) {
      ctx.fillStyle = '#242a30';
      ctx.fillRect(dx, dy, 10, 4);
      ctx.fillStyle = '#535c66';
      for (let i = 1; i < 9; i += 2) ctx.fillRect(dx + i, dy + 1, 1, 2);
    }

    // Cast-iron bollards along Sodden Green High Street
    const bollards = [86, 174, 246, 482, 622];
    for (const bx of bollards) {
      ctx.fillStyle = 'rgba(10, 14, 20, 0.45)';
      ctx.fillRect(bx - 1, 88, 5, 3);
      ctx.fillStyle = '#222830';
      ctx.fillRect(bx, 84, 3, 6);
      ctx.fillStyle = '#8b959e';
      ctx.fillRect(bx, 84, 2, 1);
    }

    // Classic British green & black wheelie bins on Bateson Road pavements (kept clear of Leroy's front door)
    const bins = [-622, -456, -257, -127];
    for (const bx of bins) {
      ctx.fillStyle = 'rgba(8, 12, 18, 0.42)';
      ctx.fillRect(bx + 1, 70, 18, 10);
      if (this.t.wheelieBins) {
        ctx.drawImage(this.t.wheelieBins, bx, 64, 19, 12);
      } else {
        ctx.fillStyle = '#2f6b3c';
        ctx.fillRect(bx + 1, 68, 5, 6);
        ctx.fillStyle = '#3b424c';
        ctx.fillRect(bx + 8, 68, 5, 6);
      }
    }
  }

  drawNPCs(ctx) {
    // Richly shaded Story NPC styles: 0 = Cluck Off Counter Bloke (now indoors), 1 = Leroy, 2 = Bloke in Dressing Gown
    const NPC_STYLES = [
      {
        // Counter Bloke: crisp takeaway apron over dark shirt
        coatDark: '#9fa8b0', coatMid: '#d5dde4', coatHi: '#f0f4f8',
        sleeve: '#343c47', sleeveHi: '#4f5a68', hand: '#d8a982',
        hair: '#2b221c', hairHi: '#4a3a2f', shoe: '#232830', shoeTip: '#444c57',
        collar: '#232830',
      },
      {
        // Leroy: dark teal puffer jacket + iconic amber beanie
        coatDark: '#17383b', coatMid: '#235357', coatHi: '#39787d',
        sleeve: '#1d464a', sleeveHi: '#30696e', hand: '#7a543e',
        hair: '#c88c28', hairHi: '#f0b84a', hatRim: '#8c5e16',
        shoe: '#262d36', shoeTip: '#cfd6df', collar: '#122a2c',
      },
      {
        // Bloke in Dressing Gown: plush burgundy robe, cream shawl collar & cozy slippers!
        coatDark: '#63222b', coatMid: '#8f3340', coatHi: '#b54a58',
        sleeve: '#7d2b37', sleeveHi: '#a3404e', hand: '#e0b38d',
        hair: '#3a2c24', hairHi: '#5c473b', shoe: '#b89f78', shoeTip: '#dfd0b4',
        collar: '#dfd2b8', isRobe: true,
      },
    ];

    for (const n of this.npcs) {
      if (n.role === 0 || n.hidden) continue; // Counter Bloke works indoors; Leroy moves to his Bateson house after Mission 1
      if (n.role === 1 && this.t.leroyStanding) {
        ctx.save();
        ctx.fillStyle = 'rgba(10, 14, 20, 0.48)';
        ctx.beginPath();
        ctx.ellipse(n.x + 1, n.y + 3, 8.5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.translate(Math.round(n.x), Math.round(n.y));
        ctx.rotate(n.heading);
        ctx.drawImage(this.t.leroyStanding, -12, -12, 24, 24);
        ctx.restore();
        continue;
      }
      const style = NPC_STYLES[n.role] || NPC_STYLES[1];
      const sprinting = n.mode === 'chase';
      drawPerson(ctx, n.x, n.y, n.heading, n.stride, n.walking, style, sprinting ? 1.25 : 1);
    }
  }

  drawLeroyCharacter(ctx, x, y, heading = Math.PI / 2) {
    const leroyStyle = {
      coatDark: '#17383b', coatMid: '#235357', coatHi: '#39787d',
      sleeve: '#1d464a', sleeveHi: '#30696e', hand: '#7a543e',
      hair: '#c88c28', hairHi: '#f0b84a', hatRim: '#8c5e16',
      shoe: '#262d36', shoeTip: '#cfd6df', collar: '#122a2c',
    };
    drawPerson(ctx, x, y, heading, 0, false, leroyStyle, 1);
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

  // Unified 4-sided textured 2.5D top-down building extrusion + Park Oak Tree canopies
  drawOverhangs(ctx, view) {
    const visible = [];
    for (const b of this.buildings) {
      if (
        b.x > view.x + ctx.canvas.width / 2 + 90 ||
        b.x + b.w < view.x - ctx.canvas.width / 2 - 90 ||
        b.y > view.y + ctx.canvas.height / 2 + 90 ||
        b.y + b.h < view.y - ctx.canvas.height / 2 - 90
      ) {
        continue;
      }
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      const hScale = b.height / 26;
      const ox = Math.max(-22, Math.min(22, (cx - view.x) * 0.11 * hScale));
      const baseOy = Math.max(-26, Math.min(18, (cy - view.y) * 0.11 * hScale)) - b.height * 0.34;
      const oy = baseOy - (b.facadeLift || 0);
      const distSq = (cx - view.x) * (cx - view.x) + (cy - view.y) * (cy - view.y);
      visible.push({ b, ox, oy, rx: b.x + ox, ry: b.y + oy, distSq });
    }

    // Pass 1: Soft directional ground drop shadows
    for (const { b } of visible) {
      const sh = Math.round(b.height * 0.24);
      ctx.fillStyle = 'rgba(8, 12, 18, 0.34)';
      ctx.fillRect(b.x + sh, b.y + sh + 2, b.w, b.h);
    }

    let stationOffset = null;

    // Pass 2A: ALL Extruded 3D Walls FIRST (farthest-to-nearest from camera)
    // Drawing all walls before all roofs guarantees NO wall can ever cut across another building's roof!
    const wallOrder = [...visible].sort((a, b) => b.distSq - a.distSq);
    for (const { b, ox, oy, rx, ry } of wallOrder) {
      if (b.isStation) {
        stationOffset = { ox, oy };
      }

      const sideTex = this.t[b.wall];
      const southTex = this.t[b.southWall || b.wall];

      // 1. NORTH WALL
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

      // 2. SOUTH WALL
      if (ry < b.y - 0.5) {
        const wallH = b.y - ry;
        ctx.save();
        ctx.transform(1, 0, (b.x - rx) / wallH, 1, rx, ry + b.h);
        if (b.southWall && b.southWall !== 'side') {
          ctx.drawImage(southTex, 0, 0, southTex.width, southTex.height, 0, 0, b.w, wallH);
        } else {
          const srcH = Math.min(sideTex.height - 44, Math.max(16, Math.round(wallH * 1.7)));
          ctx.drawImage(sideTex, 0, 44, sideTex.width, srcH, 0, 0, b.w, wallH);
        }
        if (!b.isStation) {
          const ao = ctx.createLinearGradient(0, 0, 0, wallH);
          ao.addColorStop(0, 'rgba(12, 16, 24, 0.08)');
          ao.addColorStop(1, 'rgba(8, 12, 18, 0.32)');
          ctx.fillStyle = ao;
          ctx.fillRect(0, 0, b.w, wallH);
        }
        ctx.restore();
      }

      // 3. WEST WALL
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

      // 4. EAST WALL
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
    }

    // Pass 2B: ALL Rooftops & 3D Wall Coping Caps (sorted by height ascending, then back-to-front)
    const roofOrder = [...visible].sort((a, b) => (a.b.height - b.b.height) || (b.distSq - a.distSq));
    for (const { b, rx, ry } of roofOrder) {
      const rxR = Math.round(rx);
      const ryR = Math.round(ry);

      if (b.isBoundaryWall) {
        // Textured mossy Victorian stone coping capping the slim 3D brick boundary wall
        ctx.save();
        ctx.beginPath();
        ctx.rect(rxR, ryR, b.w, b.h);
        ctx.clip();
        ctx.fillStyle = this.slabPattern || '#7e796e';
        ctx.fillRect(rxR, ryR, b.w, b.h);
        // Warm weathered limestone tint & subtle red-brick outer edges
        ctx.fillStyle = 'rgba(122, 108, 92, 0.28)';
        ctx.fillRect(rxR, ryR, b.w, b.h);
        ctx.fillStyle = 'rgba(84, 48, 38, 0.55)';
        ctx.fillRect(rxR, ryR, 2, b.h);
        ctx.fillRect(rxR + b.w - 2, ryR, 2, b.h);
        // Coping slab mortar seams & mossy highlights
        for (let sy = ryR + 10; sy < ryR + b.h - 2; sy += 14) {
          ctx.fillStyle = 'rgba(20, 24, 28, 0.65)';
          ctx.fillRect(rxR + 1, sy, b.w - 2, 1);
          ctx.fillStyle = 'rgba(218, 212, 196, 0.34)';
          ctx.fillRect(rxR + 2, sy + 1, b.w - 4, 1);
        }
        ctx.restore();

        // Crisp dark wall outline & top bevel
        ctx.strokeStyle = 'rgba(220, 214, 198, 0.32)';
        ctx.lineWidth = 1;
        ctx.strokeRect(rxR + 1.5, ryR + 1.5, b.w - 3, b.h - 3);
        ctx.strokeStyle = 'rgba(12, 16, 22, 0.82)';
        ctx.strokeRect(rxR + 0.5, ryR + 0.5, b.w - 1, b.h - 1);

        // Square Victorian stone-capped brick piers at intervals for natural London wall detail
        const pierYs = [ryR + 2, ryR + Math.round(b.h * 0.36), ryR + Math.round(b.h * 0.7), ryR + b.h - 14];
        for (const py of pierYs) {
          ctx.fillStyle = '#141920';
          ctx.fillRect(rxR - 1, py, b.w + 2, 12);
          ctx.fillStyle = '#8b8577';
          ctx.fillRect(rxR, py + 1, b.w, 10);
          ctx.fillStyle = '#b4ad9d';
          ctx.fillRect(rxR + 1, py + 2, b.w - 2, 3);
          ctx.fillStyle = '#5c584e';
          ctx.fillRect(rxR + 2, py + 7, b.w - 4, 2);
        }
        continue;
      }

      const roofTex = this.t[b.roof];
      this._drawCover(ctx, roofTex, rxR, ryR, b.w, b.h);

      ctx.strokeStyle = 'rgba(218, 206, 182, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(rxR + 1.5, ryR + 1.5, b.w - 3, b.h - 3);
      ctx.strokeStyle = 'rgba(12, 16, 22, 0.72)';
      ctx.strokeRect(rxR + 0.5, ryR + 0.5, b.w - 1, b.h - 1);
    }

    // Sodden Green Station glass canopy synced with 3D station extrusion
    if (stationOffset) {
      const cx = Math.round(294 + stationOffset.ox * 0.75);
      const cy = Math.round(14 + stationOffset.oy * 0.65);
      ctx.drawImage(this.t.glassCanopy, cx, cy, 140, 56);
    }

    // Pass 3: Bateson Park pixel-art oak tree canopies (with subtle 3D parallax!)
    const treeAngles = [0, 1.4, 2.7, 4.1];
    for (let i = 0; i < this.parkTrees.length; i++) {
      const tr = this.parkTrees[i];
      if (
        tr.x > view.x + ctx.canvas.width / 2 + 56 ||
        tr.x < view.x - ctx.canvas.width / 2 - 56 ||
        tr.y > view.y + ctx.canvas.height / 2 + 56 ||
        tr.y < view.y - ctx.canvas.height / 2 - 56
      ) {
        continue;
      }
      const tox = (tr.x - view.x) * 0.06;
      const toy = (tr.y - view.y) * 0.06 - 7;

      // Ground shadow
      ctx.fillStyle = 'rgba(8, 12, 16, 0.42)';
      ctx.beginPath();
      ctx.arc(tr.x + 5, tr.y + 6, tr.r * 0.96, 0, Math.PI * 2);
      ctx.fill();

      // Trunk peeking under canopy
      ctx.fillStyle = '#3b291f';
      ctx.fillRect(tr.x - 3, tr.y - 3, 6, 6);

      // Rich pixel-art oak tree canopy sprite
      const tx = Math.round(tr.x + tox);
      const ty = Math.round(tr.y + toy);
      const size = Math.round(tr.r * 2.5);
      if (this.t.parkTree) {
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(treeAngles[i % treeAngles.length]);
        ctx.drawImage(this.t.parkTree, -size / 2, -size / 2, size, size);
        ctx.restore();
      } else {
        ctx.fillStyle = '#2f4c2b';
        ctx.beginPath();
        ctx.arc(tx, ty, tr.r, 0, Math.PI * 2);
        ctx.fill();
      }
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

    ctx.fillStyle = '#141920';
    ctx.fillRect(Math.round(x) - 2, by + bh + 1, 4, 2);
    ctx.fillStyle = '#f8ecd0';
    ctx.fillRect(Math.round(x) - 1, by + bh, 2, 2);

    ctx.fillStyle = '#141920';
    ctx.textBaseline = 'top';
    ctx.fillText(text, bx + padX, by + 3);
    ctx.restore();
  }

  drawEntranceBeacon(ctx, x, y, t, active, hex = '#4de0b8', rgb = '77, 224, 184') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);
    const r = (active ? 10 : 8) + pulse * 1.4;

    ctx.save();
    const grad = ctx.createRadialGradient(x, y, 1, x, y, r + 5);
    grad.addColorStop(0, `rgba(${rgb}, ${active ? 0.48 : 0.3})`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r + 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(${rgb}, ${active ? 0.95 : 0.72})`;
    ctx.lineWidth = active ? 1.5 : 1.1;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.74, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();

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

  // Smooth 8-beat top-down pixel-art walking animation (supports Wardrobe tracksuit recolouring!)
  drawRiderOnFoot(ctx, x, y, heading, stride, walking) {
    const px = Math.round(x);
    const py = Math.round(y);
    const walkSprite = this.styledWalk || this.t.riderWalk;

    if (walkSprite) {
      // 5-frame strip (Idle, Half-R, Full-R, Half-L, Full-L) played as a silky 8-beat symmetrical cycle
      const frameCount = Math.max(1, Math.round(walkSprite.width / 28));
      const cycle = frameCount >= 5 ? [0, 1, 2, 1, 0, 3, 4, 3] : [0, 1, 0, 2];
      const stepRate = frameCount >= 5 ? 0.28 : 0.16;
      const frame = walking ? cycle[Math.floor(stride * stepRate) % cycle.length] : 0;
      const cell = 28;
      const drawSize = 23;

      ctx.save();
      ctx.translate(px, py);

      // Soft ground contact shadow
      ctx.fillStyle = 'rgba(8, 12, 18, 0.46)';
      ctx.beginPath();
      ctx.ellipse(1.5, 2.5, 7.5, 8.8, heading, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(heading);
      ctx.drawImage(
        walkSprite,
        frame * cell,
        0,
        cell,
        cell,
        -drawSize / 2,
        -drawSize / 2,
        drawSize,
        drawSize
      );
      ctx.restore();
      return;
    }

    const phase = walking ? Math.sin(stride * 0.28) : 0;
    const step = phase * 3.8;
    const armSwing = -phase * 3.2;
    const torsoTwist = phase * 0.09;

    ctx.save();
    ctx.translate(px, py);

    ctx.fillStyle = 'rgba(10, 14, 20, 0.45)';
    ctx.beginPath();
    ctx.ellipse(1, 3, 8, 9, heading, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(heading + torsoTwist);

    if (walking) {
      ctx.fillStyle = '#0f131a';
      ctx.fillRect(Math.round(step) - 3, -6, 6, 4);
      ctx.fillStyle = '#3c434d';
      ctx.fillRect(Math.round(step) - 2, -5, 4, 2);
      ctx.fillStyle = '#d4dbe4';
      ctx.fillRect(Math.round(step) + 1, -5, 1, 2);

      ctx.fillStyle = '#0f131a';
      ctx.fillRect(Math.round(-step) - 3, 2, 6, 4);
      ctx.fillStyle = '#3c434d';
      ctx.fillRect(Math.round(-step) - 2, 3, 4, 2);
      ctx.fillStyle = '#d4dbe4';
      ctx.fillRect(Math.round(-step) + 1, 3, 1, 2);
    }

    const drawArm = (sideY, swingX) => {
      const ax = Math.round(swingX);
      ctx.fillStyle = '#0f131a';
      ctx.fillRect(ax - 3, sideY - 2, 7, 5);
      ctx.fillStyle = '#2353cf';
      ctx.fillRect(ax - 2, sideY - 1, 5, 3);
      ctx.fillStyle = '#477bf7';
      ctx.fillRect(ax - 1, sideY - 1, 3, 1);
      ctx.fillStyle = '#0f131a';
      ctx.fillRect(ax + 2, sideY - 1, 4, 3);
      ctx.fillStyle = '#2a303a';
      ctx.fillRect(ax + 3, sideY, 2, 1);
    };
    drawArm(-8, armSwing);
    drawArm(6, -armSwing);

    ctx.fillStyle = '#0f131a';
    ctx.fillRect(-6, -8, 12, 16);
    ctx.fillStyle = '#1b40a6';
    ctx.fillRect(-5, -7, 10, 14);
    ctx.fillStyle = '#2b61e8';
    ctx.fillRect(-4, -6, 8, 12);
    ctx.fillStyle = '#5386ff';
    ctx.fillRect(-2, -6, 4, 3);
    ctx.fillRect(-2, 3, 4, 3);
    ctx.fillStyle = '#162742';
    ctx.fillRect(-5, -4, 4, 8);

    ctx.fillStyle = '#0f131a';
    ctx.beginPath();
    ctx.arc(1, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e242e';
    ctx.beginPath();
    ctx.arc(1, 0, 4.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#333c4a';
    ctx.fillRect(-1, -2, 3, 3);
    ctx.fillStyle = '#d9a47c';
    ctx.fillRect(4, -2, 1.5, 4);

    ctx.restore();
  }

  // Dedicated 3/4 top-down RPG walking sprite for all 4 building interiors (silky 8-frame loop, zero jitter!)
  drawRiderIndoors(ctx, x, y, heading, stride, walking, scale = 1) {
    const sheet = this.styledIndoorWalk || this.t.riderIndoorWalk;
    if (!sheet) {
      this.drawRiderOnFoot(ctx, x, y, heading, stride, walking);
      return;
    }

    const px = Math.round(x);
    const py = Math.round(y);
    const cosA = Math.cos(heading);
    const sinA = Math.sin(heading);
    // Row 0 = Down, Row 1 = Up, Row 2 = Right, Row 3 = Left
    let row = 0;
    if (Math.abs(cosA) >= Math.abs(sinA)) {
      row = cosA >= 0 ? 2 : 3;
    } else {
      row = sinA >= 0 ? 0 : 1;
    }

    const frames = 8;
    const cell = 48;
    const frame = walking ? Math.floor(stride * 0.24) % frames : 0;
    // Scale cleanly per room zoom (1.0x One Plop/Lock-Up, 1.18x Cluck Off, 1.28x Leroy's House)
    const drawSize = Math.round(42 * scale);
    const footOffset = Math.round(37 * scale);

    ctx.save();
    // Grounded soft floor shadow right beneath trainers
    ctx.fillStyle = 'rgba(8, 10, 14, 0.44)';
    ctx.beginPath();
    ctx.ellipse(px, py + Math.round(3 * scale), 7.5 * scale, 3.4 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Anchor trainers cleanly at player floor coordinate (px, py)
    ctx.drawImage(
      sheet,
      frame * cell,
      row * cell,
      cell,
      cell,
      Math.round(px - drawSize / 2),
      Math.round(py - footOffset),
      drawSize,
      drawSize
    );
    ctx.restore();
  }

  drawAnimatedNPC(ctx, x, y, heading, stride, walking, style, scale = 1) {
    drawPerson(ctx, x, y, heading, stride, walking, style, scale);
  }

  drawAtmosphere(ctx, view, dt, bike) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of this.lights) {
      if (
        l.x + l.r < view.x - ctx.canvas.width / 2 - 20 ||
        l.x - l.r > view.x + ctx.canvas.width / 2 + 20 ||
        l.y + l.r < view.y - ctx.canvas.height / 2 - 20 ||
        l.y - l.r > view.y + ctx.canvas.height / 2 + 20
      ) {
        continue;
      }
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

    // Subtle slanted London rain streaks in screen space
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

    const vig = ctx.createRadialGradient(cw / 2, ch / 2, ch * 0.35, cw / 2, ch / 2, cw * 0.72);
    vig.addColorStop(0, 'rgba(10, 15, 22, 0)');
    vig.addColorStop(1, 'rgba(10, 15, 22, 0.32)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, cw, ch);
    ctx.restore();
  }
}

// Unified high-craft top-down animated walking character renderer (Story NPCs & Strolling London Locals)
export function drawPerson(ctx, x, y, heading, stride, walking, style, speedScale = 1) {
  const px = Math.round(x);
  const py = Math.round(y);
  const phase = walking ? Math.sin(stride * 0.34) : 0;
  const step = phase * 3.6 * speedScale;
  const armSwing = -phase * 3.1 * speedScale;
  const torsoTwist = phase * 0.095;

  ctx.save();
  ctx.translate(px, py);

  // Soft ground contact shadow
  ctx.fillStyle = 'rgba(8, 12, 18, 0.46)';
  ctx.beginPath();
  ctx.ellipse(1.5, 2.5, 6.5, 8.2, heading, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(heading + torsoTwist);

  // 1. Stepping shoes / trainers / slippers (alternating stride!)
  if (walking) {
    // Left foot
    ctx.fillStyle = '#0e1218';
    ctx.fillRect(Math.round(step) - 3, -5, 6, 3.5);
    ctx.fillStyle = style.shoe || '#2a303a';
    ctx.fillRect(Math.round(step) - 2, -4.5, 4, 2.5);
    ctx.fillStyle = style.shoeTip || '#c8d0da';
    ctx.fillRect(Math.round(step) + 1, -4.5, 1.5, 2.5);

    // Right foot
    ctx.fillStyle = '#0e1218';
    ctx.fillRect(Math.round(-step) - 3, 1.5, 6, 3.5);
    ctx.fillStyle = style.shoe || '#2a303a';
    ctx.fillRect(Math.round(-step) - 2, 2, 4, 2.5);
    ctx.fillStyle = style.shoeTip || '#c8d0da';
    ctx.fillRect(Math.round(-step) + 1, 2, 1.5, 2.5);
  }

  // 2. Swinging arms & hands
  const drawArm = (sideY, swingX) => {
    const ax = Math.round(swingX);
    ctx.fillStyle = '#0e1218';
    ctx.fillRect(ax - 2.5, sideY - 1.5, 6, 4);
    ctx.fillStyle = style.sleeve || style.coatMid;
    ctx.fillRect(ax - 1.5, sideY - 0.8, 4.5, 2.6);
    ctx.fillStyle = style.sleeveHi || style.coatHi;
    ctx.fillRect(ax - 1, sideY - 0.8, 3, 1);
    // Hand
    ctx.fillStyle = '#0e1218';
    ctx.fillRect(ax + 2.2, sideY - 1, 3, 2.8);
    ctx.fillStyle = style.hand || '#d8a982';
    ctx.fillRect(ax + 2.6, sideY - 0.5, 2, 1.8);
  };
  drawArm(-6.5, armSwing);
  drawArm(5.2, -armSwing);

  // 3. Shaded coat / jacket / dressing-gown shoulders & torso
  ctx.fillStyle = '#0e1218';
  ctx.beginPath();
  ctx.roundRect(-5, -7, 10, 14, 3);
  ctx.fill();

  ctx.fillStyle = style.coatDark;
  ctx.beginPath();
  ctx.roundRect(-4.2, -6.2, 8.4, 12.4, 2.4);
  ctx.fill();

  ctx.fillStyle = style.coatMid;
  ctx.beginPath();
  ctx.roundRect(-3.4, -5.4, 6.8, 10.8, 2);
  ctx.fill();

  // Rain-lit shoulder highlights
  ctx.fillStyle = style.coatHi;
  ctx.fillRect(-1.5, -5.2, 3.2, 2.2);
  ctx.fillRect(-1.5, 3.0, 3.2, 2.2);

  // Collar / hood / scarf / robe lapel detail
  if (style.collar) {
    ctx.fillStyle = style.collar;
    ctx.fillRect(-4, -3.5, 3.2, 7);
    if (style.isRobe) {
      // Cream sash & plush shawl lapel peeking forward
      ctx.fillRect(1.5, -3.5, 2.5, 7);
    }
  }

  // 4. Shaded head & hair / beanie / cap
  ctx.fillStyle = '#0e1218';
  ctx.beginPath();
  ctx.arc(0.8, 0, 4.6, 0, Math.PI * 2);
  ctx.fill();

  if (style.hatRim) {
    ctx.fillStyle = style.hatRim;
    ctx.beginPath();
    ctx.arc(0.8, 0, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = style.hair;
  ctx.beginPath();
  ctx.arc(0.8, 0, style.hatRim ? 3.2 : 3.7, 0, Math.PI * 2);
  ctx.fill();

  // Hair / hat crown highlight
  ctx.fillStyle = style.hairHi || '#504238';
  ctx.beginPath();
  ctx.arc(-0.2, -1.1, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Optional baseball cap peak facing forward
  if (style.capPeak) {
    ctx.fillStyle = '#0e1218';
    ctx.fillRect(3.2, -2.6, 2.6, 5.2);
    ctx.fillStyle = style.hair;
    ctx.fillRect(3.2, -2.0, 2.0, 4.0);
  }

  ctx.restore();
}

