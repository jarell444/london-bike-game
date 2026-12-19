// The Feds — Met Police Patrol Cars, TSG Carrier Van, Hi-Vis Constable & 3-Tier Heat System

export const POLICE_ROAD_NODES = [
  { id: 0,  x: -890, y: 144,  adj: [1, 8] },        // NW Ring / Bateson Rd W
  { id: 1,  x: -650, y: 144,  adj: [0, 2, 5] },     // Bateson Park W N
  { id: 2,  x: -290, y: 144,  adj: [1, 3, 6] },     // Bateson Park E N
  { id: 3,  x: 66,   y: 144,  adj: [2, 4, 7] },     // High St / West Lane
  { id: 4,  x: 694,  y: 144,  adj: [3, 13] },       // High St / East Lane
  { id: 5,  x: -650, y: 444,  adj: [1, 6] },        // Bateson Park SW
  { id: 6,  x: -290, y: 444,  adj: [2, 5] },        // Bateson Park SE
  { id: 7,  x: 66,   y: 406,  adj: [3, 13, 9] },    // West Lane / Mews W
  { id: 8,  x: -890, y: 772,  adj: [0, 9, 11] },    // South Embankment W / West Link Bridge
  { id: 9,  x: 66,   y: 772,  adj: [7, 8, 10, 12] },// West Bridge / Riverside Way
  { id: 10, x: 694,  y: 772,  adj: [13, 9, 14] },   // East Bridge / East Wharf
  { id: 11, x: -890, y: 1362, adj: [8, 12] },       // South Ring SW
  { id: 12, x: 66,   y: 1362, adj: [9, 11, 14] },   // South Ring Mid / Estate Spine
  { id: 13, x: 694,  y: 406,  adj: [4, 7, 10] },    // East Lane / Mews E
  { id: 14, x: 694,  y: 1362, adj: [10, 12] },      // South Ring SE
];

export const POLICE_ROAD_EDGES = [];
for (const n of POLICE_ROAD_NODES) {
  for (const toId of n.adj) {
    POLICE_ROAD_EDGES.push([n.id, toId]);
  }
}

// Lane centres from traffic.js, indexed by road centreline.
// Horizontal pairs run east/west, vertical pairs south/north.
const policeHorizontal = {
  144: [118, 170], 406: [387, 425], 444: [428, 460],
  772: [749, 794], 1362: [1341, 1383],
};
const policeVertical = {
  '-890': [-868, -913], '-650': [-630, -670], '-290': [-270, -310],
  66: [86, 46], 694: [714, 674],
};

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function edgeLaneEndpoints(fromId, toId) {
  const a = POLICE_ROAD_NODES[fromId];
  const b = POLICE_ROAD_NODES[toId];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = dy ? policeVertical[a.x][dy > 0 ? 0 : 1] - a.x : 0;
  const ny = dx ? policeHorizontal[a.y][dx > 0 ? 0 : 1] - a.y : 0;
  return {
    ax: a.x + nx,
    ay: a.y + ny,
    bx: b.x + nx,
    by: b.y + ny,
    len,
    angle: Math.atan2(dy, dx),
  };
}

function nearestRoadNode(x, y, minDist = 0) {
  let best = POLICE_ROAD_NODES[0];
  let bestD = Infinity;
  let fallback = POLICE_ROAD_NODES[0];
  let fallbackD = Infinity;
  for (const n of POLICE_ROAD_NODES) {
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < fallbackD) {
      fallbackD = d;
      fallback = n;
    }
    if (d >= minDist && d < bestD) {
      bestD = d;
      best = n;
    }
  }
  return bestD < Infinity ? best : fallback;
}

// Cache shortest driving distances. One long bridge can cost more than two blocks.
const roads = POLICE_ROAD_NODES;
const roadDistances = roads.map(a => roads.map(b =>
  a === b ? 0 : a.adj.includes(b.id) ? Math.hypot(b.x - a.x, b.y - a.y) : Infinity
));
for (const { id: k } of roads) {
  for (const row of roadDistances) {
    for (const { id: j } of roads) row[j] = Math.min(row[j], row[k] + roadDistances[k][j]);
  }
}

// Route to a point along a street so a rider between junctions isn't rounded
// to the wrong end of the block.
function policeTarget(x, y) {
  let best = Infinity;
  let target;
  for (const [i, j] of POLICE_ROAD_EDGES) {
    if (i > j) continue;
    const a = roads[i], b = roads[j];
    const px = Math.max(Math.min(a.x, b.x), Math.min(Math.max(a.x, b.x), x));
    const py = Math.max(Math.min(a.y, b.y), Math.min(Math.max(a.y, b.y), y));
    const d = (x - px) ** 2 + (y - py) ** 2;
    if (d < best) {
      best = d;
      const da = Math.hypot(px - a.x, py - a.y);
      const db = Math.hypot(px - b.x, py - b.y);
      target = { i, j, px, py, distance: id =>
        Math.min(roadDistances[id][i] + da, roadDistances[id][j] + db) };
    }
  }
  return target;
}

function nextPoliceNode(id, target) {
  if (id === target.i) return target.j;
  if (id === target.j) return target.i;
  const cost = n => roadDistances[id][n] + target.distance(n);
  return roads[id].adj.reduce((a, b) => cost(a) <= cost(b) ? a : b);
}

export class PoliceManager {
  constructor(world, textures = {}) {
    this.world = world;
    this.t = textures;

    this.heat = 0; // 0 | 1 | 2 | 3
    this.spotted = false;
    this.evadeProgress = 0; // 0..100
    this.bustProgress = 0;  // 0..1
    this.spottedTimer = 0;
    this.lastKnownX = 364;
    this.lastKnownY = 144;
    this.contactDelay = 0;
    this.bumpCooldown = 0;
    this.crimeCooldown = 0;
    this.closestPursuerDist = 999;

    // 2 roaming Met Patrol Cars + 1 dormant TSG Carrier Van (joins at Heat 3!)
    this.units = [
      this._createUnit('car', 'north', 3, 4, true),
      this._createUnit('car', 'south', 9, 10, true),
      this._createUnit('tsg', 'tsg', 10, 14, false),
    ];

    // 1 patrolling High-Vis Met Constable on Sodden Green High Street pavement
    this.officer = {
      x: 390,
      y: 78,
      minX: 255,
      maxX: 520,
      dir: 1,
      speed: 18,
      stride: 0,
      heading: 0,
      radioTimer: 0,
    };
  }

  _createUnit(kind, role, fromNode, toNode, active) {
    const seg = edgeLaneEndpoints(fromNode, toNode);
    const startT = 0.28;
    const x = seg.ax + (seg.bx - seg.ax) * startT;
    const y = seg.ay + (seg.by - seg.ay) * startT;
    return {
      kind, // 'car' | 'tsg'
      role, // 'north' | 'south' | 'tsg'
      spriteKey: kind === 'tsg' ? 'policeVan' : 'policeCar',
      active,
      pursuing: false,
      fromNode,
      toNode,
      x,
      y,
      angle: seg.angle,
      speed: active ? 52 : 0,
      braking: false,
      turn: null,
      turnCooldown: 0,
      nextNode: null,
      length: kind === 'tsg' ? 44 : 38,
      width: kind === 'tsg' ? 21 : 18,
    };
  }

  reset() {
    this.heat = 0;
    this.spotted = false;
    this.evadeProgress = 0;
    this.bustProgress = 0;
    this.spottedTimer = 0;
    this.contactDelay = 0;
    this.bumpCooldown = 0;
    this.crimeCooldown = 0;
    this.closestPursuerDist = 999;

    const u0 = this._createUnit('car', 'north', 3, 4, true);
    const u1 = this._createUnit('car', 'south', 9, 10, true);
    const u2 = this._createUnit('tsg', 'tsg', 10, 14, false);
    this.units = [u0, u1, u2];
    this.officer.x = 390;
    this.officer.y = 78;
    this.officer.dir = 1;
    this.officer.radioTimer = 0;
  }

  clearHeat(silent = false, callbacks = {}) {
    const oldHeat = this.heat;
    this.heat = 0;
    this.spotted = false;
    this.evadeProgress = 0;
    this.bustProgress = 0;
    this.spottedTimer = 0;
    this.closestPursuerDist = 999;
    for (const u of this.units) {
      u.pursuing = false;
    }
    if (silent) {
      const tsg = this.units[2];
      if (tsg) tsg.active = false;
    } else if (oldHeat > 0 && callbacks.onEscaped) {
      callbacks.onEscaped(oldHeat);
    }
  }

  hasWitness(x, y, maxDist = 260) {
    for (const u of this.units) {
      if (!u.active) continue;
      if (Math.hypot(x - u.x, y - u.y) <= maxDist && this.world.hasLineOfSight(u.x, u.y, x, y)) {
        return true;
      }
    }
    const o = this.officer;
    if (Math.hypot(x - o.x, y - o.y) <= maxDist && this.world.hasLineOfSight(o.x, o.y, x, y)) {
      return true;
    }
    return false;
  }

  reportCrime(reason, minHeat = 1, requireWitness = false, bike = null, callbacks = {}) {
    if (!callbacks.enabled) return false;
    const bx = bike ? bike.x : this.lastKnownX;
    const by = bike ? bike.y : this.lastKnownY;

    const witnessed = this.hasWitness(bx, by, 260);
    if (requireWitness && !witnessed) return false;

    const prevHeat = this.heat;
    const targetHeat = Math.max(
      prevHeat,
      Math.min(3, minHeat),
      !callbacks.handover && prevHeat > 0 && this.crimeCooldown <= 0 ? Math.min(3, prevHeat + 1) : 0
    );
    // Phone snatch directly witnessed by a patrol bumps straight to 2 stars
    const finalHeat =
      !requireWitness && prevHeat === 0 && witnessed && minHeat === 1
        ? 2
        : Math.max(prevHeat, Math.min(3, targetHeat || 1));

    this.heat = finalHeat;
    this.spotted = true;
    this.evadeProgress = 0;
    this.spottedTimer = 0;
    this.lastKnownX = bx;
    this.lastKnownY = by;
    this.crimeCooldown = 3.5;

    if (finalHeat >= 3) {
      this._deployTSGVan(bx, by);
    }
    if (this.officer && Math.hypot(bx - this.officer.x, by - this.officer.y) < 260) {
      this.officer.radioTimer = 1.6;
    }
    this._assignPursuers(bx, by);

    if (finalHeat > prevHeat && callbacks.onHeatChange) {
      callbacks.onHeatChange(finalHeat, reason);
    }
    return true;
  }

  _deployTSGVan(bx, by) {
    const van = this.units[2];
    if (!van || van.active) return;
    const spawnNode = nearestRoadNode(bx, by, 260);
    const nextId = nextPoliceNode(spawnNode.id, policeTarget(bx, by));
    const toId = nextId === spawnNode.id ? spawnNode.adj[0] : nextId;
    const seg = edgeLaneEndpoints(spawnNode.id, toId);
    van.turn = van.nextNode = null;
    van.turnCooldown = 0;
    van.active = true;
    van.pursuing = true;
    van.fromNode = spawnNode.id;
    van.toNode = toId;
    van.x = seg.ax;
    van.y = seg.ay;
    van.angle = seg.angle;
    van.speed = 68;
  }

  _assignPursuers(bx, by) {
    const cars = this.units.filter((u) => u.kind === 'car' && u.active);
    const tsg = this.units[2];
    if (this.heat === 0) {
      for (const u of this.units) u.pursuing = false;
      return;
    }
    if (this.heat === 1) {
      let nearest = cars[0];
      let minD = Infinity;
      for (const c of cars) {
        const d = Math.hypot(bx - c.x, by - c.y);
        if (d < minD) { minD = d; nearest = c; }
      }
      for (const c of cars) {
        c.pursuing = c === nearest || Math.hypot(bx - c.x, by - c.y) < 360;
      }
      if (tsg && tsg.active) tsg.pursuing = false;
    } else if (this.heat === 2) {
      for (const c of cars) c.pursuing = true;
      if (tsg && tsg.active) tsg.pursuing = false;
    } else {
      for (const u of this.units) {
        if (u.active) u.pursuing = true;
      }
    }
  }

  _driveUnit(u, bike, dt) {
    const seg = edgeLaneEndpoints(u.fromNode, u.toNode);
    u.turnCooldown = Math.max(0, u.turnCooldown - dt);
    const dx = Math.cos(seg.angle), dy = Math.sin(seg.angle);
    const remaining = (seg.bx - u.x) * dx + (seg.by - u.y) * dy;

    if (!u.turn && u.nextNode === null) {
      const node = roads[u.toNode];
      if (u.pursuing && this.heat > 0) {
        const lead = u.role === 'tsg' && this.spotted ? 1.4 : 0;
        const goal = policeTarget(this.lastKnownX + (bike.vx || 0) * lead,
                                  this.lastKnownY + (bike.vy || 0) * lead);
        const sameStreet = (goal.i === u.fromNode && goal.j === u.toNode) ||
                           (goal.j === u.fromNode && goal.i === u.toNode);
        const behind = (u.x - goal.px) * dx + (u.y - goal.py) * dy;
        const saving = sameStreet ? 2 * behind :
          remaining + goal.distance(u.toNode) - (seg.len - remaining + goal.distance(u.fromNode));
        // Demand a meaningful shortcut and leave room to clear the last bend.
        if (saving > 120 && seg.len - remaining > 52 && !u.turnCooldown) {
          const reverse = edgeLaneEndpoints(u.toNode, u.fromNode);
          const radius = Math.hypot(reverse.bx - seg.ax, reverse.by - seg.ay) / 2;
          u.turn = { x: u.x, y: u.y, radius, t: 0 };
        } else if (remaining <= 40) {
          const next = nextPoliceNode(u.toNode, goal);
          if (next !== u.fromNode) u.nextNode = next;
        }
      }
      if (!u.turn && u.nextNode === null && remaining <= 40) {
        const choices = node.adj.filter(id => id !== u.fromNode);
        u.nextNode = choices[Math.floor(Math.random() * choices.length)];
      }
    }

    if (u.turn) {
      // Clockwise half-circle from the UK left lane into the returning lane.
      const turn = u.turn;
      const duration = u.kind === 'tsg' ? 1.25 : 0.95;
      turn.t = Math.min(1, turn.t + dt / duration);
      const angle = Math.PI * turn.t;
      const forward = turn.radius * Math.sin(angle);
      const right = turn.radius * (1 - Math.cos(angle));
      u.x = turn.x + dx * forward - dy * right;
      u.y = turn.y + dy * forward + dx * right;
      u.angle = wrapAngle(seg.angle + angle);
      u.speed = Math.PI * turn.radius / duration;
      u.braking = turn.t < 0.5;
      if (turn.t === 1) {
        [u.fromNode, u.toNode] = [u.toNode, u.fromNode];
        u.turn = null;
        u.turnCooldown = 1.6;
      }
      return;
    }

    // Meet the outgoing lane at its intersection, never cut diagonally across a block.
    let distance = remaining;
    if (u.nextNode !== null) {
      const out = edgeLaneEndpoints(u.toNode, u.nextNode);
      distance += (out.ax - seg.bx) * dx + (out.ay - seg.by) * dy;
    }
    const step = u.speed * dt;
    u.x += dx * Math.min(step, distance);
    u.y += dy * Math.min(step, distance);
    if (step >= distance) {
      u.fromNode = u.toNode;
      u.toNode = u.nextNode;
      u.nextNode = null;
      const out = edgeLaneEndpoints(u.fromNode, u.toNode);
      u.x += Math.cos(out.angle) * (step - distance);
      u.y += Math.sin(out.angle) * (step - distance);
    }
    u.angle = wrapAngle(u.angle + wrapAngle(seg.angle - u.angle) * Math.min(1, dt * 10));
  }

  update(dt, bike, playerActive, enabled, callbacks = {}) {
    this.contactDelay = Math.max(0, this.contactDelay - dt);
    if (this.bumpCooldown > 0) this.bumpCooldown -= dt;
    if (this.crimeCooldown > 0) this.crimeCooldown -= dt;
    if (this.officer.radioTimer > 0) this.officer.radioTimer -= dt;

    // 1. Move patrolling High-Vis Met Constable along Sodden Green High Street pavement
    const o = this.officer;
    const oMove = o.speed * (this.heat > 0 && this.spotted ? 1.35 : 1) * dt;
    o.x += o.dir * oMove;
    o.stride += oMove;
    if (o.x >= o.maxX) { o.x = o.maxX; o.dir = -1; }
    if (o.x <= o.minX) { o.x = o.minX; o.dir = 1; }
    o.heading = o.dir > 0 ? 0 : Math.PI;

    // Keep Heat 3 TSG van deployed & pursuer roles synced when wanted
    if (this.heat >= 3) this._deployTSGVan(this.lastKnownX, this.lastKnownY);
    if (this.heat > 0) this._assignPursuers(bike.x, bike.y);

    // 2. Move active Met road units strictly along the UK left-hand road graph
    let anySpotted = false;
    let closestDist = 999;

    for (const u of this.units) {
      if (!u.active) continue;

      // Cleanly despawn dormant TSG van once Heat is 0 and it's well off-screen
      if (u.role === 'tsg' && this.heat === 0) {
        if (Math.hypot(u.x - bike.x, u.y - bike.y) > 320) {
          u.active = false;
          u.pursuing = false;
          continue;
        }
      }

      let targetSpeed = 52;
      if (u.pursuing && this.heat > 0) {
        if (u.role === 'tsg') targetSpeed = 92;
        else if (this.heat === 1) targetSpeed = 84;
        else if (this.heat === 2) targetSpeed = 96;
        else targetSpeed = 104;
      }
      u.braking = false;

      // Simple inter-police spacing so patrol cars don't stack on top of each other
      const cosA = Math.cos(u.angle);
      const sinA = Math.sin(u.angle);
      for (const other of this.units) {
        if (other === u || !other.active) continue;
        const dx = other.x - u.x;
        const dy = other.y - u.y;
        if (Math.abs(dx) > 84 || Math.abs(dy) > 84) continue;
        const fwd = dx * cosA + dy * sinA;
        const side = Math.abs(-dx * sinA + dy * cosA);
        if (fwd > 6 && fwd < 68 && side < 16 && Math.abs(wrapAngle(other.angle - u.angle)) < 0.85) {
          targetSpeed = Math.min(targetSpeed, fwd < 44 ? 0 : other.speed * 0.65);
          u.braking = true;
        }
      }

      const accel = u.braking ? 150 : 72;
      if (u.speed < targetSpeed) u.speed = Math.min(targetSpeed, u.speed + accel * dt);
      else u.speed = Math.max(targetSpeed, u.speed - accel * dt);

      this._driveUnit(u, bike, dt);

      // Vehicle-vs-bike bumper collision (honors microwave curry bump softening!)
      if (playerActive) {
        const dx = bike.x - u.x;
        const dy = bike.y - u.y;
        const c = Math.cos(-u.angle);
        const s = Math.sin(-u.angle);
        const lx = dx * c - dy * s;
        const ly = dx * s + dy * c;
        const halfL = u.length / 2 + bike.radius - 1;
        const halfW = u.width / 2 + bike.radius - 1;

        if (Math.abs(lx) < halfL && Math.abs(ly) < halfW) {
          const penX = halfL - Math.abs(lx);
          const penY = halfW - Math.abs(ly);
          let pushLx = 0;
          let pushLy = 0;
          if (penX < penY) pushLx = lx >= 0 ? penX : -penX;
          else pushLy = ly >= 0 ? penY : -penY;

          const rc = Math.cos(u.angle);
          const rs = Math.sin(u.angle);
          const wx = pushLx * rc - pushLy * rs;
          const wy = pushLx * rs + pushLy * rc;

          bike.x += wx;
          bike.y += wy;
          const len = Math.hypot(wx, wy) || 1;
          const mealOn = (bike.mealTimer || 0) > 0;
          const closing = ((u.speed * rc - bike.vx) * wx + (u.speed * rs - bike.vy) * wy) / len;
          const impact = Math.max(0, closing / 120) * (mealOn ? 0.6 : 1);
          // Keep resolving solid contact during recovery, without reapplying the kick.
          if (!this.contactDelay && closing > 0) {
            this.contactDelay = .38;
            const front = pushLx > 0;
            const side = ly < 0 ? -1 : 1;
            const strength = Math.min(1, closing / 190);
            const kick = 48 + 54 * strength;
            const slip = front ? side * (65 + 55 * strength) : 0;
            bike.vx = wx / len * kick - rs * slip;
            bike.vy = wy / len * kick + rc * slip;
            if (front) {
              // A small initial offset keeps tyre grip from cancelling the entire slide.
              const nudge = side * (5 + 6 * strength);
              bike.x -= rs * nudge;
              bike.y += rc * nudge;
              u.speed *= .38;
            }
            callbacks.onBump?.((.48 + .55 * strength) * (mealOn ? .6 : 1), impact);
          }
          const separated = this.world.resolveCircle(bike.x, bike.y, bike.radius);
          bike.x = separated.x;
          bike.y = separated.y;
          if (enabled && this.bumpCooldown <= 0) {
            this.bumpCooldown = 4.0;
            this.reportCrime('RAMMED POLICE UNIT!', Math.min(3, this.heat + 1), false, bike, {
              enabled,
              onHeatChange: callbacks.onHeatChange,
            });
          }
        }
      }

      if (this.heat > 0 && u.pursuing) {
        const d = Math.hypot(bike.x - u.x, bike.y - u.y);
        if (d < closestDist) closestDist = d;
        if (d < 225 && this.world.hasLineOfSight(u.x, u.y, bike.x, bike.y)) {
          anySpotted = true;
        }
      }
    }

    // 3. Heat Sightline, Escalation, Evasion & Fair Low-Speed Bust Check
    if (this.heat > 0 && enabled && playerActive) {
      const oDist = Math.hypot(bike.x - o.x, bike.y - o.y);
      if (oDist < 165 && this.world.hasLineOfSight(o.x, o.y, bike.x, bike.y)) {
        anySpotted = true;
        o.radioTimer = 0.8;
        if (oDist < closestDist) closestDist = oDist;
      }

      this.spotted = anySpotted;
      this.closestPursuerDist = closestDist;

      if (anySpotted) {
        this.lastKnownX = bike.x;
        this.lastKnownY = bike.y;
        this.evadeProgress = Math.max(0, this.evadeProgress - 14 * dt);
        this.spottedTimer += dt;

        // Escalate Heat if player stays in police sight continuously
        if (this.heat === 1 && this.spottedTimer >= 14) {
          this.heat = 2;
          this.spottedTimer = 0;
          this._assignPursuers(bike.x, bike.y);
          if (callbacks.onHeatChange) callbacks.onHeatChange(2, 'BACK-UP DISPATCHED!');
        } else if (this.heat === 2 && this.spottedTimer >= 18) {
          this.heat = 3;
          this.spottedTimer = 0;
          this._deployTSGVan(bike.x, bike.y);
          this._assignPursuers(bike.x, bike.y);
          if (callbacks.onHeatChange) callbacks.onHeatChange(3, 'TSG VAN DEPLOYED!');
        }
      } else {
        this.spottedTimer = 0;
        const baseRate = [0, 12, 9.5, 7.5][this.heat] || 10;
        const cigBoost = (bike.cigsTimer || 0) > 0 ? 1.5 : 1;
        this.evadeProgress = Math.min(100, this.evadeProgress + baseRate * cigBoost * dt);
        if (this.evadeProgress >= 100) {
          this.clearHeat(false, callbacks);
          return;
        }
      }

      // Fair Bust Rule: ONLY busted if pinned right beside a cop below 18 mph for 1.8s
      let closeCop = oDist < 20;
      if (!closeCop) {
        for (const u of this.units) {
          if (u.active && u.pursuing && Math.hypot(bike.x - u.x, bike.y - u.y) < 36) {
            closeCop = true;
            break;
          }
        }
      }
      const mph = typeof bike.getMph === 'function' ? bike.getMph() : Math.round((bike.speed || 0) / 3);
      if (closeCop && mph < 18) {
        this.bustProgress = Math.min(1, this.bustProgress + dt / 1.8);
        if (this.bustProgress >= 1) {
          const fine = this.heat * 50;
          const oldHeat = this.heat;
          this.reset();
          if (callbacks.onBusted) callbacks.onBusted(fine, oldHeat);
        }
      } else {
        this.bustProgress = Math.max(0, this.bustProgress - 1.4 * dt);
      }
    } else if (this.heat === 0) {
      this.spotted = false;
      this.bustProgress = 0;
      this.evadeProgress = 0;
      this.closestPursuerDist = 999;
    }
  }

  drawUnits(ctx, t) {
    // 1. High-Vis Met Constable on High Street pavement
    const o = this.officer;
    const bob = Math.sin(o.stride * 0.34) * 0.8;
    ctx.save();
    ctx.translate(Math.round(o.x), Math.round(o.y + bob));
    ctx.fillStyle = 'rgba(8, 12, 18, 0.45)';
    ctx.beginPath();
    ctx.ellipse(1.5, 2.5, 6.5, 7.5, o.heading, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(o.heading);
    if (this.t.policeOfficer) {
      ctx.drawImage(this.t.policeOfficer, -10, -10, 20, 20);
    } else {
      ctx.fillStyle = '#dce82c';
      ctx.fillRect(-5, -6, 10, 12);
    }
    ctx.restore();

    if (o.radioTimer > 0 && this.heat > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 14);
      ctx.save();
      ctx.strokeStyle = `rgba(56, 164, 255, ${(0.5 + pulse * 0.4).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(o.x, o.y - 2, 10 + pulse * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Active Met Patrol Cars & TSG Carrier Van
    for (const u of this.units) {
      if (!u.active) continue;
      const hl = u.length / 2;
      const hw = u.width / 2;
      const sprite = this.t[u.spriteKey];

      ctx.save();
      ctx.translate(Math.round(u.x), Math.round(u.y));
      ctx.rotate(u.angle);

      // Soft rounded ground shadow
      ctx.fillStyle = 'rgba(8, 12, 18, 0.5)';
      ctx.beginPath();
      ctx.roundRect(-hl + 2, -hw + 2.5, u.length, u.width, 4);
      ctx.fill();

      if (sprite) {
        const dw = u.length + 4;
        const dh = u.width + 4;
        ctx.drawImage(sprite, -dw / 2, -dh / 2, dw, dh);
      } else {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-hl, -hw, u.length, u.width);
      }

      if (u.braking) {
        ctx.fillStyle = '#ff3b3b';
        ctx.fillRect(-hl - 1, -hw + 2, 2, 3);
        ctx.fillRect(-hl - 1, hw - 5, 2, 3);
      }

      ctx.restore();
    }
  }

  drawSirensAndLights(ctx, t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const u of this.units) {
      if (!u.active) continue;
      ctx.save();
      ctx.translate(u.x, u.y);
      ctx.rotate(u.angle);
      const hl = u.length / 2;

      // Headlight cones
      const beam = ctx.createRadialGradient(hl + 4, 0, 2, hl + 26, 0, 56);
      beam.addColorStop(0, 'rgba(255, 246, 208, 0.30)');
      beam.addColorStop(0.55, 'rgba(230, 240, 255, 0.10)');
      beam.addColorStop(1, 'rgba(230, 240, 255, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(hl, -6);
      ctx.lineTo(hl + 56, -21);
      ctx.lineTo(hl + 56, 21);
      ctx.lineTo(hl, 6);
      ctx.closePath();
      ctx.fill();

      // Blues-and-twos strobes on wet tarmac whenever pursuing!
      if (u.pursuing && this.heat > 0) {
        const phase = Math.floor((t + (u.role === 'south' ? 0.18 : 0)) * 7.5) % 2 === 0;
        const blueA = phase ? 0.52 : 0.16;
        const redA = phase ? 0.16 : 0.50;
        const r = u.role === 'tsg' ? 46 : 40;

        const gBlue = ctx.createRadialGradient(0, -10, 2, 0, -10, r);
        gBlue.addColorStop(0, `rgba(56, 164, 255, ${blueA})`);
        gBlue.addColorStop(1, 'rgba(56, 164, 255, 0)');
        ctx.fillStyle = gBlue;
        ctx.beginPath();
        ctx.arc(0, -10, r, 0, Math.PI * 2);
        ctx.fill();

        const gRed = ctx.createRadialGradient(0, 10, 2, 0, 10, r);
        gRed.addColorStop(0, `rgba(255, 58, 70, ${redA})`);
        gRed.addColorStop(1, 'rgba(255, 58, 70, 0)');
        ctx.fillStyle = gRed;
        ctx.beginPath();
        ctx.arc(0, 10, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  getRadarUnits() {
    return this.units
      .filter((u) => u.active)
      .map((u) => ({
        x: u.x,
        y: u.y,
        pursuing: Boolean(u.pursuing && this.heat > 0),
        isVan: u.role === 'tsg',
      }));
  }
}
