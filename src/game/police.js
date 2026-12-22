import { drawConstable } from './civilians.js';
import {footClear,runOfficer,yieldSpeed} from './pursuit.js';
// The Feds — Met Police Patrol Cars, TSG Carrier Van, Hi-Vis Constable & 3-Tier Heat System

export const POLICE_ROAD_NODES = [
  { id: 0,  x: -890, y: 144,  adj: [1, 8] },        // NW Ring / Baitman Street W
  { id: 1,  x: -650, y: 144,  adj: [0, 2, 5] },     // Baitman Park W N
  { id: 2,  x: -290, y: 144,  adj: [1, 3, 6] },     // Baitman Park E N
  { id: 3,  x: 66,   y: 144,  adj: [2, 4, 7] },     // High St / West Lane
  { id: 4,  x: 694,  y: 144,  adj: [3, 13] },       // High St / East Lane
  { id: 5,  x: -650, y: 444,  adj: [1, 6] },        // Baitman Park SW
  { id: 6,  x: -290, y: 444,  adj: [2, 5] },        // Baitman Park SE
  { id: 7,  x: 66,   y: 406,  adj: [3, 13, 9] },    // West Lane / Mews W
  { id: 8,  x: -890, y: 772,  adj: [0, 9, 11] },    // South Embankment W / West Link Bridge
  { id: 9,  x: 66,   y: 772,  adj: [7, 8, 10, 12] },// West Bridge / Riverside Way
  { id: 10, x: 694,  y: 772,  adj: [13, 9, 14] },   // East Bridge / East Wharf
  { id: 11, x: -890, y: 1362, adj: [8, 12] },       // South Ring SW
  { id: 12, x: 66,   y: 1362, adj: [9, 11, 14] },   // South Ring Mid / Estate Spine
  { id: 13, x: 694,  y: 406,  adj: [4, 7, 10] },    // East Lane / Mews E
  { id: 14, x: 694,  y: 1362, adj: [10, 12] },      // South Ring SE
];

// Split Baitman Street at the new junction while preserving patrol node IDs.
POLICE_ROAD_NODES[1].adj[1]=15;
POLICE_ROAD_NODES[2].adj[0]=15;
POLICE_ROAD_NODES[4].adj.push(18);
for(const [x,y,...adj] of [
  [-518,144,1,2,16],[-518,-340,15,17,18,19],[-890,-340,16,20],
  [694,-340,4,16,22],[-518,-620,16,20,21],[-890,-620,17,19,23],
  [-160,-620,19,22,26],[694,-620,18,21,27],[-890,-1260,20,24],
  [-160,-1260,26,23,25],[694,-1260,27,24],
  // Emergency access across the loading apron. Keep traffic on the ring.
  [-160,-894,21,24,27],[694,-894,22,25,26]
]) POLICE_ROAD_NODES.push({id:POLICE_ROAD_NODES.length,x,y,adj});

// The service lane ends before the brick divider. Only responders use it.
const courtEnd=28;
POLICE_ROAD_NODES[6].adj.push(courtEnd);
POLICE_ROAD_NODES.push({id:courtEnd,x:-54,y:444,adj:[6]});
function emergencyRoad(from,to) {
  return to===courtEnd || (from===26 && to===27) || (from===27 && to===26);
}

export const POLICE_ROAD_EDGES = [];
for (const n of POLICE_ROAD_NODES) {
  for (const toId of n.adj) {
    POLICE_ROAD_EDGES.push([n.id, toId]);
  }
}

// Lane centres from traffic.js, indexed by road centreline.
// Horizontal pairs run east/west, vertical pairs south/north.
const policeHorizontal = {
  "-894":[-908,-880], "-340":[-361,-319], "-620":[-641,-599], "-1260":[-1281,-1239],
  144: [118, 170], 406: [387, 425], 444: [436, 460],
  772: [749, 794], 1362: [1341, 1383],
};
const policeVertical = {
  "-518":[-497,-539], "-160":[-139,-181],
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
    if (n.id===courtEnd) continue;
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

// Roadside stops and walkable destinations beyond the gates, in world coordinates.
// The narrow passage is behind the lock-up corner. Route the car to
// the road mouth, then send an officer around the wall to check it.
const lockupPassage={x:-54,y:444,tx:-30,ty:340};
const courtEntrance={x:-290,y:444};
function inLockupPassage(x,y) {
  return x>-54 && x<-7 && y>=326 && y<426;
}
const footSearches = [
  [210,144,210,-294],[210,-340,210,86],[-518,-620,-518,-940],[-890,-940,-520,-940],
  [380,144,380,344], [380,406,380,216],
  [-470,144,-470,275], [-470,444,-470,330],
  [-650,302,-500,302], [-290,302,-440,302],
  [-410,772,-410,1060], [-410,1362,-410,1060],
  [-890,1060,-620,1060], [66,1060,-205,1060],
  [136,-894,136,-1155],[378,-894,378,-1155],[628,-894,628,-1155],
  [200,-894,200,-680],[480,-894,480,-680],
  [-160,-940,-520,-940],[-518,-1260,-518,-945],
  [136,-1260,136,-989],[378,-1260,378,-989],[628,-1260,628,-989],
  [200,-620,200,-829],[480,-620,480,-829]
].map(([x,y,tx,ty],id)=>({x,y,tx,ty,id,park:id>=2 && id<=5}));
// Both portals open on roads. Find a witness from any direction, then
// dispatch by the last visible entry, never the hidden rider's coordinates.
const [archesSouth,archesNorth]=footSearches;
function archesGate(g) {
  return g===archesSouth || g===archesNorth;
}
function inArches(x,y) {
  return Math.abs(x-210)<=23 && y<105 && y>-305;
}
const searchStreets = POLICE_ROAD_EDGES.filter(([i,j])=>i<j).map(([i,j])=>({
  x:(roads[i].x+roads[j].x)/2,y:(roads[i].y+roads[j].y)/2
}));
const policeDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

function dispatchVan(x,y) {
  const goal=policeTarget(x,y);
  // Prefer a seven-to-eight second road journey, even across the river.
  const score=n=>Math.abs(goal.distance(n.id)-1200)+Math.max(0,810-Math.hypot(n.x-x,n.y-y))*5;
  return roads.filter(n=>n.id!==courtEnd).reduce((a,b)=>score(a)<score(b)?a:b);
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
    this.speechTime = this.searchTime = 0;
    this._forgetSearch();
    this.contactDelay = 0;
    this.bumpCooldown = 0;
    this.crimeCooldown = 0;
    this.closestPursuerDist = 999;

    // Reserve the first four slots for existing response roles.
    this.units = [
      this._createUnit('car', 'north', 3, 4, true),
      this._createUnit('car', 'south', 9, 10, true),
      this._createUnit('tsg', 'tsg', 10, 14, false),
      this._createUnit('car','backup',8,11,false),...this._localCars(),
    ];

    // 1 patrolling High-Vis Met Constable on Sodden Green High Street pavement
    this.station=this._stationPatrol();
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
    const startT = Math.max(0.28, 54 / seg.len);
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
    this.grace=0;
    this.heat = 0;
    this.spotted = false;
    this.evadeProgress = 0;
    this.bustProgress = 0;
    this.spottedTimer = 0;
    this.speechTime = this.searchTime = 0;
    this._forgetSearch();
    this.contactDelay = 0;
    this.bumpCooldown = 0;
    this.crimeCooldown = 0;
    this.closestPursuerDist = 999;

    const u0 = this._createUnit('car', 'north', 3, 4, true);
    const u1 = this._createUnit('car', 'south', 9, 10, true);
    const u2 = this._createUnit('tsg', 'tsg', 10, 14, false);
    this.units = [u0, u1, u2, this._createUnit('car','backup',8,11,false),...this._localCars()];
    this.station=this._stationPatrol();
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
    this.speechTime=this.searchTime=0;
    this._forgetSearch();
    for (const u of this.units) if (u.runner) { u.runner.returning=true; u.runner.repath=0; }
    if (!silent && oldHeat>0 && callbacks.onEscaped) {
      callbacks.onEscaped(oldHeat);
    }
  }

  get investigating() {
    return !!this.report && this.report.delay<=0;
  }

  _localCars() {
    return [['market',17,16],['west',1,0],['ring',11,12]]
      .map(([role,a,b])=>this._createUnit('car',role,a,b,true));
  }

  _stationPatrol() {
    return [[-732,-386],[-690,-386],[314,-390]]
      .map(([x,y],i)=>({x,y,home:{x,y},dir:i?1:-1,
      stride:0,heading:i?Math.PI:0,repath:0,walking:false,wait:2+i*4,lost:0}));
  }

  _stationStep(f,bike,dt,active) {
    const distance=policeDistance(f,bike);
    const sees=active && this.heat>0 && distance<260 &&
      this.world.hasLineOfSight(f.x,f.y,bike.x,bike.y);
    const scene=this.investigating && policeDistance(f,this.report)<210 ? this.report : null;
    if (sees) {
      if (!f.chasing) {
        f.repath=0;
        this._say(f,["Stop! Right there!","Control, I'm on foot!"]);
      }
      f.lost=0;
    } else f.lost+=dt;
    f.chasing=!!(this.heat && (sees || (f.chasing && f.lost<6)));
    f.walking=false;
    if (f.chasing || scene || policeDistance(f,f.home)>34 || f.returning) {
      const known={x:this.lastKnownX,y:this.lastKnownY};
      const returning=!f.chasing && !scene;
      if (returning!==f.returning) f.repath=0;
      f.returning=returning;
      runOfficer(this.world,f,sees?bike:f.chasing?known:scene||f.home,dt);
      if (returning && policeDistance(f,f.home)<2) f.returning=false;
      return sees;
    }
    if (Math.abs(f.y-f.home.y)>2) { f.returning=true; return false; }
    if ((f.wait-=dt)<=0) {
      f.walking=true;
      f.x+=f.dir*dt*15;
      f.stride+=dt*15;
      f.heading=f.dir>0?0:Math.PI;
      if ((f.x-f.home.x)*f.dir>32) {f.dir*=-1;f.wait=3;}
    }
    return false;
  }

  _observers() {
    return [this.officer,...this.station,...this.units.filter(u=>u.active).map(u=>u.runner||u)];
  }

  phoneTheft(bike, victim, civilians, callbacks) {
    if (this.grace>0 || !callbacks.enabled) return;
    const observers=this._observers();
    if (observers.some(o=>policeDistance(o,bike)<=260 &&
        this.world.hasLineOfSight(o.x,o.y,bike.x,bike.y) &&
        this.world.hasLineOfSight(o.x,o.y,victim.x,victim.y))) {
      this.reportCrime('PHONE SNATCH SPOTTED!',2,true,bike,callbacks);
      return;
    }
    // An unseen offence must not give a live pursuit a fresh position.
    if (this.heat) return;
    const scene={x:victim.x,y:victim.y};
    const heard=observers
      .some(o=>policeDistance(o,scene)<170);
    const count=civilians.filter(c=>c!==victim && policeDistance(c,scene)<150 &&
      this.world.hasLineOfSight(c.x,c.y,scene.x,scene.y)).length;
    const delay=heard ? 0 : count>=3 ? 2+Math.random()*3 : count ? 5+Math.random()*3 : 8+Math.random()*4;
    const speed=Math.hypot(bike.vx,bike.vy)||1;
    this.report={...scene,delay,age:0,dx:bike.vx/speed,dy:bike.vy/speed};
  }

  _investigate(dt,bike,callbacks) {
    const r=this.report;
    if (!r) return;
    r.delay-=dt;
    if (r.delay>0) return;
    if (!r.unit) {
      const scene=policeTarget(r.x,r.y);
      const cost=u=>{
        if ([scene.i,scene.j].includes(u.fromNode) && [scene.i,scene.j].includes(u.toNode))
          return policeDistance(u,r);
        return Math.min(...[u.fromNode,u.toNode].map(i=>scene.distance(i)+policeDistance(u,roads[i])));
      };
      r.unit=this.units.filter(u=>u.active && u.role!=='tsg' && u.role!=='backup')
        .sort((a,b)=>cost(a)-cost(b))[0];
      if (!r.unit) { this.report=null; return; }
      r.goal=scene;
      this._say(r.unit,["Control, we're checking it out.","Apparently he's on an electric bike."]);
    }
    r.age+=dt;
    if (r.age>=15) {
      this.speechTime=0;
      this._say(r.unit,["Nothing here, control.","No sign of him."]);
      this.report=null;
      return;
    }
    // Sweep along the reported heading only. No tracking beyond the scene.
    if (!r.arrived && Math.hypot(r.unit.x-r.goal.px,r.unit.y-r.goal.py)<65) {
      r.arrived=true;
      r.goal=policeTarget(r.x+150*r.dx,r.y+150*r.dy);
      this._say(r.unit,["Which way did he go?","Check round the corner."]);
    }
    if (policeDistance(bike,r)<235) {
      const witness=this._observers()
        .find(o=>policeDistance(o,bike)<=175 && this.world.hasLineOfSight(o.x,o.y,bike.x,bike.y));
      if (!witness) return;
      this.reportCrime('RIDER IDENTIFIED!',1,true,bike,callbacks);
      this.speechTime=0;
      this._say(witness,["That's him! Light him up!","We've got a match!","There! On the bike!"]);
    }
  }

  nearby(point) {
    return this._observers().some(o=>policeDistance(o,point)<260);
  }

  hasWitness(x, y, maxDist = 260) {
    return this._observers().some(o=>Math.hypot(x-o.x,y-o.y)<=maxDist &&
      this.world.hasLineOfSight(o.x,o.y,x,y));
  }

  reportCrime(reason, minHeat = 1, requireWitness = false, bike = null, callbacks = {}) {
    if (this.grace>0 || !callbacks.enabled) return false;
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

    if (!prevHeat) this._forgetSearch();
    this.searchTime=0;
    this.heat = finalHeat;
    this.spotted = true;
    this.evadeProgress = 0;
    this.spottedTimer = 0;
    this.lastKnownX = bx;
    this.lastKnownY = by;
    this.crimeCooldown = 3.5;

    if (this.officer && Math.hypot(bx - this.officer.x, by - this.officer.y) < 260) {
      this.officer.radioTimer = 1.6;
    }
    this._assignPursuers(bx, by);

    if (finalHeat > prevHeat && callbacks.onHeatChange) {
      callbacks.onHeatChange(finalHeat, reason);
    }
    return true;
  }

  _forgetSearch() {
    this.lockupWatch=null;
    this.report=null;
    this.checked=new Set();
    this.lastVX=this.lastVY=0;
    for (const u of this.units||[]) {
      u.assist=0;
      u.assignment=u.entry=u.cover=null;
      u.responding=false;
    }
  }

  _checkArches(response) {
    const x=this.lastKnownX,y=this.lastKnownY;
    // If sight broke on the approach, project at most half a second.
    const approaching=!this.spotted && Math.abs(x-210)<=23 &&
      Math.abs(this.lastVY)>Math.abs(this.lastVX) &&
      inArches(x+this.lastVX*.5,y+this.lastVY*.5);
    if (this.searchTime>8 || !(inArches(x,y) || approaching)) return;
    if (response.some(u=>archesGate(u.runner?.gate) && !u.runner.returning)) return;
    const assigned=response.find(u=>archesGate(u.entry));
    const gate=assigned?.entry || (y>-100 ? archesSouth : archesNorth);
    if (this.checked.has(gate)) return;
    const available=response.filter(u=>!u.runner && !u.responding && !u.boardDelay);
    const lead=assigned || available.filter(u=>u.kind==='car')
      .sort((a,b)=>policeDistance(a,gate)-policeDistance(b,gate))[0];
    if (!lead) return;
    if (!assigned) {
      lead.entry=gate;
      lead.assignment=lead.cover=null;
      lead.nextNode=null;
      this._say(lead,["He's taken the cycle tunnel!","Check the arches!"]);
    }
    lead.entryTime=9-this.searchTime;
    const exit=gate===archesSouth ? archesNorth : archesSouth;
    const cover=available.filter(u=>u!==lead && !u.entry)
      .sort((a,b)=>policeDistance(a,exit)-policeDistance(b,exit))[0];
    if (cover && cover.cover!==exit) {
      cover.assignment=null;
      cover.cover=exit;
      cover.coverTime=12;
    }
  }

  _checkPassage(response) {
    if (!inLockupPassage(this.lastKnownX,this.lastKnownY) ||
        this.searchTime>8 || this.checked.has(lockupPassage) ||
        response.some(u=>u.runner?.gate===lockupPassage)) return;
    const lead=response.find(u=>u.entry===lockupPassage) ||
      response.find(u=>!u.runner && !u.responding && !u.boardDelay);
    if (!lead) return;
    lead.entry=lockupPassage;
    lead.entryTime=8-this.searchTime;
    lead.assignment=lead.cover=null;
    if (lead.toNode===6 && !lead.turn) lead.nextNode=null;
    const backup=response.find(u=>u!==lead && !u.runner && !u.entry && !u.responding);
    if (backup) {
      backup.assignment=null;
      backup.cover=courtEntrance;
      backup.coverTime=7;
    }
  }

  _search(response) {
    const origin={x:this.lastKnownX,y:this.lastKnownY};
    const north=origin.y<-655 && origin.y>-1220;
    const phase=this.searchTime<5 ? 0 : this.searchTime<12 ? 1 : 2;
    for (const u of response) {
      if (u.runner || u.entry || u.cover || u.responding) continue;
      const old=u.assignment;
      if (old && policeDistance(u,old)<58 && !old.walk) this.checked.add(old.point);
      else if (old && old.phase===phase && this.searchTime<old.until) continue;
      u.assignment=null;
      if (!phase && !north) continue;
      // One foot team at a time. Other cars keep covering exit roads.
      const reserved=response.map(v=>v.assignment?.point || v.entry).filter(Boolean);
      const free=p=>!reserved.some(q=>policeDistance(p,q)<145);
      // Score the entire footpath against the sighting. Adjacent alleys
      // share the same road but can lead in completely different directions.
      const pathCost=g=>{
        const x=Math.max(Math.min(g.x,g.tx),Math.min(origin.x,Math.max(g.x,g.tx)));
        const y=Math.max(Math.min(g.y,g.ty),Math.min(origin.y,Math.max(g.y,g.ty)));
        return policeDistance(u,g)+(north ? 4*Math.hypot(x-origin.x,y-origin.y) : 0);
      };
      const gate=(phase===2 || north) && u.kind==='car' && !u.boardDelay &&
        response.filter(v=>v.runner || v.entry || v.assignment?.walk).length<(north && response.length>2?2:1) &&
        footSearches.filter(g=>free(g) && !this.checked.has(g) && policeDistance(u,g)<(north?820:420) &&
          policeDistance(origin,g)<720).sort((a,b)=>pathCost(a)-pathCost(b))[0];
      const radius=phase===1 ? 335 : 710;
      const score=p=>Math.abs(policeDistance(p,origin)-radius)+.47*policeDistance(u,p)+
        (this.checked.has(p)?1500:0);
      const exits=north ? footSearches.filter(g=>free(g) && !this.checked.has(g) &&
        policeDistance(g,origin)<550 && (g.x< -200)===(origin.x< -200)) : [];
      const point=gate || exits.sort((a,b)=>score(a)-score(b))[0] || searchStreets.filter(p=>free(p) && policeDistance(u,p)>100)
        .sort((a,b)=>score(a)-score(b))[0];
      if (point) u.assignment={...point,point,phase,walk:!!gate,until:this.searchTime+9};
    }
  }

  _assignPursuers(bx, by) {
    for (const [index,u] of this.units.entries()) {
      // Keep two primary cars. Nearby patrols can take over a distant response.
      const required = [1,1,2,3][index] ?? 1;
      if (this.heat>=required && !u.active) {
        const node = index===2 ? dispatchVan(bx,by) : nearestRoadNode(bx,by,480);
        const next = nextPoliceNode(node.id,policeTarget(bx,by));
        const to = next===node.id ? node.adj[0] : next;
        const seg = edgeLaneEndpoints(node.id,to);
        Object.assign(u,this._createUnit(u.kind,u.role,node.id,to,true),
          {x:seg.ax,y:seg.ay,speed:index===2 ? 120 : 68,responding:index===2,runner:null,
           responseSpeed:Math.max(118,Math.min(166,(policeTarget(bx,by).distance(node.id)-170)/7.4))});
      }
      if (index===2 || index===3) u.pursuing=this.heat>=required || u.assist>0;
    }
    const patrols=this.units.filter(u=>u.kind==='car' && u.role!=='backup');
    const score=u=>Math.hypot(u.x-bx,u.y-by)-
      (u.runner || u.entry ? 5000 : u.assist ? 500 : u.pursuing ? 135 : 0);
    patrols.sort((a,b)=>score(a)-score(b));
    patrols.forEach((u,i)=>{
      const responding=this.heat>0 && (i<2 || u.assist>0 || !!u.entry || (u.runner && !u.runner.returning));
      if (!responding && u.pursuing) u.assignment=u.cover=null;
      u.pursuing=!!responding;
    });
  }

  get onFoot() {
    return this.station.some(f=>f.chasing) || this.units.some(u=>u.runner && !u.runner.returning);
  }

  _say(who,lines) {
    if (this.speechTime>0) return;
    this.speaker=who;
    this.line=lines[Math.floor(Math.random()*lines.length)];
    this.speechTime=4;
  }

  _deployOfficer(u,bike,callbacks) {
    const side = (bike.y-u.y)*Math.cos(u.angle)-(bike.x-u.x)*Math.sin(u.angle);
    for (const offset of (side<0 ? [-17,17] : [17,-17])) {
      const x=u.x-Math.sin(u.angle)*offset,y=u.y+Math.cos(u.angle)*offset;
      if (!footClear(this.world,u,{x,y})) continue;
      u.speed=0;
      u.runner={x,y,heading:u.angle,stride:0,repath:0,door:{x,y},age:0,returning:false};
      const gate=u.entry || (u.assignment?.walk && u.assignment.point);
      if (gate) {
        u.runner.gate=gate;
        this.checked.add(gate);
        u.runner.trail=[{x:gate.tx,y:gate.ty}];
        const dx=Math.sign(gate.tx-gate.x),dy=Math.sign(gate.ty-gate.y);
        if (archesGate(gate)) {
          // Centre up before entering the narrow gap between shop walls.
          u.runner.trail.unshift({x:210,y:gate===archesSouth ? 92 : -298});
        } else if (gate!==lockupPassage) u.runner.trail.push({x:gate.tx+dy*32-dx*55,y:gate.ty+dx*32-dy*55});
        this._say(u.runner,gate.park ? ["I'll check the park, you go round.","Cover the other gate!"] :
          ["I'm going on foot!","Check the other end!"]);
      }
      u.entry=u.assignment=null;
      callbacks.onDoor?.();
      this._say(u.runner,["POLICE! GET OFF THE BIKE!","Stop there, you little shit!","You're making this worse for yourself!"]);
      break;
    }
  }

  _footStep(u,bike,dt,callbacks) {
    const f=u.runner;
    f.age+=dt;
    const range=Math.hypot(bike.x-f.x,bike.y-f.y);
    const sees=range<180 && this.world.hasLineOfSight(f.x,f.y,bike.x,bike.y);
    if (sees || this.spotted) f.lost=0;
    else f.lost=(f.lost||0)+dt;
    const trail=f.trail;
    if (archesGate(f.gate) && trail?.length===2 &&
        (f.y-trail[0].y)*Math.sign(f.gate.ty-f.gate.y)>0) trail.shift();
    if (trail?.length && policeDistance(f,trail[0])<9) {
      trail.shift();
      f.repath=0;
    }
    const known={x:this.lastKnownX,y:this.lastKnownY};
    const sweeping=archesGate(f.gate) && trail?.length;
    if (!f.returning && (!u.pursuing || (this.spotted && !sees && !sweeping && policeDistance(f,known)>260) ||
        policeDistance(f,u)>(archesGate(f.gate)?540:375) || f.lost>(trail?.length ? 10 : 1.15))) {
      f.returning=true;
      f.repath=0;
    }
    if (f.age>.15) runOfficer(this.world,f,f.returning ? f.door :
      sees ? bike : ((sweeping || !this.spotted) && trail?.[0]) || known,dt);
    if (f.returning && Math.hypot(f.x-f.door.x,f.y-f.door.y)<5) {
      u.runner=null;
      u.boardDelay=2;
      if (range<200) callbacks.onDoor?.();
    } else if (!f.returning && sees) {
      this._say(f,["I can see you, mate!","Get round the other side!","You're nicked!","For fuck’s sake, he’s doubled back!"]);
    }
    return sees && !f.returning;
  }

  _approach(u,bike,dt,callbacks) {
    const x=bike.x-u.x,y=bike.y-u.y,d=Math.hypot(x,y);
    const along=x*Math.cos(u.angle)+y*Math.sin(u.angle);
    const across=Math.abs(y*Math.cos(u.angle)-x*Math.sin(u.angle));
    const visible=d<225 && this.world.hasLineOfSight(u.x,u.y,bike.x,bike.y);
    if (u.responding && Math.hypot(u.x-this.lastKnownX,u.y-this.lastKnownY)<170) {
      u.responding=false;
      this._say(u,["Carrier's on scene.","TSG here, where's he gone?"]);
    }
    // Stop even mid-turn on a fresh sighting. Resume the same arc on return.
    if (visible && inLockupPassage(bike.x,bike.y) && !u.boardDelay &&
        (u.toNode===courtEnd || u.fromNode===courtEnd) &&
        !this.units.some(v=>v!==u && (v.entry===lockupPassage || v.runner?.gate===lockupPassage))) {
      u.entry=lockupPassage;
      u.entryTime=8;
      u.assignment=u.cover=null;
    } else if (visible && u.kind==='car' && !u.boardDelay && u.cover!==courtEntrance) {
      const gate=footSearches.filter(g=>{
        if (archesGate(g)) return false;
        const dx=Math.sign(g.tx-g.x),dy=Math.sign(g.ty-g.y);
        const along=(bike.x-g.x)*dx+(bike.y-g.y)*dy;
        return along>38 && along<policeDistance(g,{x:g.tx,y:g.ty})+80 &&
          Math.abs((bike.y-g.y)*dx-(bike.x-g.x)*dy)<36 && policeDistance(g,u)<235;
      }).sort((a,b)=>policeDistance(a,u)-policeDistance(b,u))[0];
      if (gate && !this.units.some(v=>v!==u && (v.entry===gate || v.runner?.gate===gate))) {
        if (!u.entry) this._say(u,gate.y< -600 ? ["Cover the other side!","I'll go in on foot!"] : gate.park?["He's in the park!","Check the gates!"]:
          ["He's gone down the alley!","He's taken the cut-through!"]);
        u.entry=gate;
        u.assignment=null;
        u.entryTime=8;
        const opposite=footSearches.find(g=>g!==gate && g.x===gate.x && (g.y-gate.y)*(gate.ty-gate.y)>0 &&
          (g.ty-g.y)*(gate.ty-gate.y)<0 && Math.abs(g.y-gate.y)<700);
        const cover=this.units.find(v=>v!==u && v.pursuing && !v.runner && !v.entry);
        if (cover && opposite) { cover.cover=opposite; cover.coverTime=6; }
      } else if (!gate && !(archesGate(u.entry) && inArches(bike.x,bike.y))) u.entry=null;
    }
    if (archesGate(u.entry) && this.spotted && !inArches(this.lastKnownX,this.lastKnownY) &&
        Math.abs(this.lastKnownX-210)>55) u.entry=null;
    if (u.entry && (u.entryTime-=dt)<=0) u.entry=null;
    if (u.cover && ((u.coverTime-=dt)<=0 || (visible && !inLockupPassage(bike.x,bike.y) && !(archesGate(u.cover) && inArches(bike.x,bike.y))) || u.entry)) u.cover=null;
    if (u.cover && policeDistance(u,u.cover)<40) return 0;
    const stop=u.entry || (u.assignment?.walk && u.assignment);
    const road=visible && policeTarget(bike.x,bike.y);
    const offRoad=visible && Math.hypot(road.px-bike.x,road.py-bike.y)>55;
    const stranded=u.speed<9 && d<95;
    const passageStop=(stop===lockupPassage || archesGate(stop)) && policeDistance(u,stop)<54;
    const deploy=passageStop || (!u.turn && !u.boardDelay && ((stop && policeDistance(u,stop)<49) ||
      (visible && !stop && ((bike.speed<40 && d<70) || (offRoad && d<155 && Math.abs(along)<55) || stranded))));
    u.stopTime=deploy ? (u.stopTime||0)+dt : 0;
    if (deploy) {
      if (u.speed<7 && u.stopTime>.36) this._deployOfficer(u,archesGate(stop) ? {x:stop.tx,y:stop.ty} : passageStop ? lockupPassage : bike,callbacks);
      return 0;
    }
    const cruise = u.responding ? u.responseSpeed : u.kind==='tsg' ? 124 : [52,129,145,160][this.heat];
    if (!visible || u.turn) return cruise;
    if (d<140) this._say(u,["Control, suspect in sight!","Get round the other side!","POLICE! GET OFF THE BIKE!"]);
    // Hold a blocking position ahead of an approaching rider.
    const closing=(bike.vx||0)*Math.cos(u.angle)+(bike.vy||0)*Math.sin(u.angle);
    if (this.heat>=2 && u.interceptor && along>0 && along<108 && across<30 && closing<-20) return 0;
    if (along>=0 && across<50 && along<100 && closing>=-20) {
      return Math.min(cruise,Math.max(0,closing+(along-29)*1.65));
    }
    if (along<0 && d<48 && across<35 && bike.speed<70 && !u.turnCooldown) {
      const segment=edgeLaneEndpoints(u.fromNode,u.toNode);
      if (Math.hypot(u.x-segment.ax,u.y-segment.ay)>24) {
        const step=Math.min(34*dt,Math.max(0,-along-29));
        u.x-=Math.cos(segment.angle)*step;
        u.y-=Math.sin(segment.angle)*step;
        return 0;
      }
    }
    return cruise;
  }

  _driveUnit(u, bike, dt) {
    const seg = edgeLaneEndpoints(u.fromNode, u.toNode);
    u.turnCooldown = Math.max(0, u.turnCooldown - dt);
    const dx = Math.cos(seg.angle), dy = Math.sin(seg.angle);
    const remaining = (seg.bx - u.x) * dx + (seg.by - u.y) * dy;

    const responding=u.pursuing || this.report?.unit===u;
    if (!responding && emergencyRoad(u.toNode,u.nextNode)) u.nextNode=null;
    // Turn within the paved end of the court, even after the search ends.
    if (!u.turn && u.toNode===courtEnd && remaining<=22) {
      u.nextNode=null;
      u.turn={x:u.x,y:u.y,radius:12,t:0};
    }
    if (!u.turn && u.nextNode === null) {
      const node = roads[u.toNode];
      const inquiry=this.report?.unit===u;
      if (inquiry || (u.pursuing && this.heat > 0)) {
        const court=this.lastKnownX>-270 && this.lastKnownX<-10 && this.lastKnownY>=420 && this.lastKnownY<486;
        const lead=court ? 0 : this.spotted ? (u.interceptor ? 2.1 : .42) : u.responding ? 0 : 1.1;
        const dest=u.entry || u.cover || u.assignment;
        const goal=inquiry ? this.report.goal : dest ? policeTarget(dest.x,dest.y) :
          policeTarget(this.lastKnownX+this.lastVX*lead,this.lastKnownY+this.lastVY*lead);
        const sameStreet = (goal.i === u.fromNode && goal.j === u.toNode) ||
                           (goal.j === u.fromNode && goal.i === u.toNode);
        const behind = (u.x - goal.px) * dx + (u.y - goal.py) * dy;
        const saving = sameStreet ? 2 * behind :
          remaining + goal.distance(u.toNode) - (seg.len - remaining + goal.distance(u.fromNode));
        // Demand a meaningful shortcut and leave room to clear the last bend.
        if (saving > 84 && seg.len - remaining > 52 && !u.turnCooldown) {
          const reverse = edgeLaneEndpoints(u.toNode, u.fromNode);
          const radius = Math.hypot(reverse.bx - seg.ax, reverse.by - seg.ay) / 2;
          u.turn = { x: u.x, y: u.y, radius, t: 0 };
        } else if (remaining <= 40) {
          const next = nextPoliceNode(u.toNode, goal);
          if (next !== u.fromNode) u.nextNode = next;
        }
      }
      if (!u.turn && u.nextNode === null && remaining <= 40) {
        const choices=node.adj.filter(id=>id!==u.fromNode && !emergencyRoad(node.id,id));
        if (choices.length) u.nextNode=choices[Math.floor(Math.random()*choices.length)];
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

  // Indoor time never earns escape credit. Only move to a witnessed doorway.
  watchLockup(door) {
    this.lockupWatch=null;
    if (!this.heat || !this.hasWitness(door.x,door.y,225)) return;
    // Send the closest available responder. Avoid stacking vehicles in a dead end.
    const unit=this.units.filter(u=>u.pursuing && !u.runner?.returning)
      .sort((a,b)=>policeDistance(a.runner||a,door)-policeDistance(b.runner||b,door))[0];
    if (!unit) return;
    this.lockupWatch={x:door.x,y:door.y+14,unit};
    this.lastKnownX=door.x;
    this.lastKnownY=door.y+14;
    this.lastVX=this.lastVY=0;
    this.bustProgress=0;
    unit.entry=unit.assignment=unit.cover=null;
    if (unit.toNode===6) unit.nextNode=null;
  }

  searchLockup(dt) {
    if (!this.lockupWatch || !this.heat) return;
    const door=this.lockupWatch;
    const u=door.unit;
    if (u.runner) {
      if (policeDistance(u.runner,door)>24) runOfficer(this.world,u.runner,door,dt);
      else u.runner.walking=false;
    } else if (policeDistance(u,door)<55 && !u.turn) {
      u.speed=0;
      this._deployOfficer(u,door,{});
    } else {
      u.speed=Math.min(90,u.speed+106*dt);
      this._driveUnit(u,door,dt);
    }
  }

  update(dt, bike, playerActive, enabled, callbacks = {}) {
    if (playerActive && this.grace>0) this.grace=Math.max(0,this.grace-dt);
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

    this.speechTime-=dt;
    if (enabled && playerActive && !this.heat) this._investigate(dt,bike,callbacks);
    if (this.heat>0) {
      // Local eyewitnesses can temporarily exceed the dispatch target.
      for (const u of this.units) {
        if (!u.active || u.kind!=='car') continue;
        u.assist=Math.max(0,(u.assist||0)-dt);
        if (playerActive && enabled && !u.runner && policeDistance(u,bike)<225 &&
            this.world.hasLineOfSight(u.x,u.y,bike.x,bike.y)) {
          if (!u.pursuing) u.nextNode=null;
          u.assist=3;
        }
      }
      this._assignPursuers(this.lastKnownX,this.lastKnownY);
      const response=this.units.filter(u=>u.pursuing);
      const dist=u=>Math.hypot(u.x-this.lastKnownX,u.y-this.lastKnownY);
      response.sort((a,b)=>dist(a)-dist(b));
      response.forEach((u,i)=>{
        if (this.spotted) u.assignment=null;
        if (this.spotted && u.entry && !archesGate(u.entry) && Math.hypot(this.lastKnownX-u.entry.x,this.lastKnownY-u.entry.y)>340) u.entry=null;
        u.interceptor=this.heat>=2 && i>0;
      });
      this._checkArches(response);
      this._checkPassage(response);
      if (!this.spotted) this._search(response);
    }

    // 2. Move active Met road units strictly along the UK left-hand road graph
    let anySpotted = false;
    let closestDist = 999;
    for (const f of this.station) {
      if (this._stationStep(f,bike,dt,enabled && playerActive)) {
        anySpotted=true;
        closestDist=Math.min(closestDist,policeDistance(f,bike));
      }
    }

    for (const u of this.units) {
      if (!u.active) continue;

      // Release reinforcements once they are out of view.
      if (['tsg','backup'].includes(u.role) && !u.pursuing && !u.runner) {
        if (Math.hypot(u.x - bike.x, u.y - bike.y) > 320) {
          u.active = false;
          u.pursuing = false;
          continue;
        }
      }

      u.boardDelay=Math.max(0,(u.boardDelay||0)-dt);
      if (u.runner && this._footStep(u,bike,dt,callbacks)) anySpotted=true;
      let targetSpeed=u.runner ? 0 : u.pursuing ? this._approach(u,bike,dt,callbacks) :
        yieldSpeed(u,callbacks.vehicles||[],this.report?.unit===u ? 83 : 52);
      if (playerActive && !u.pursuing) {
        const rx=bike.x-u.x,ry=bike.y-u.y;
        const forward=rx*Math.cos(u.angle)+ry*Math.sin(u.angle);
        if (forward>0 && forward<57 && Math.abs(ry*Math.cos(u.angle)-rx*Math.sin(u.angle))<18) targetSpeed=0;
      }
      u.braking=targetSpeed<u.speed;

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

      const accel = u.braking ? (u.pursuing ? 290 : 150) : u.pursuing ? 106 : 88;
      if (u.speed < targetSpeed) u.speed = Math.min(targetSpeed, u.speed + accel * dt);
      else u.speed = Math.max(targetSpeed, u.speed - accel * dt);

      if (!u.runner && !u.stopTime && !(u.braking && targetSpeed===0 && u.speed<1)) this._driveUnit(u, bike, dt);
      else if (!u.pursuing || u.runner) u.stopTime=0;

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
              bike.reboundTime = this.contactDelay;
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
          if (enabled && bike.speed>12 && closing>0 && this.bumpCooldown <= 0) {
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
        if (!u.runner && d < 225 && this.world.hasLineOfSight(u.x, u.y, bike.x, bike.y)) {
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

      if (this.spotted!==anySpotted) {
        callbacks.onRadio?.();
        const nearest=this.units.filter(v=>v.pursuing).map(v=>v.runner||v)
          .sort((a,b)=>policeDistance(a,bike)-policeDistance(b,bike))[0]||o;
        this._say(nearest,anySpotted ? ["There he is! He's on the bike!","Got him again!"] :
          ["Lost visual. Check the side streets.","Control, lost sight. Spread out."]);
        if (anySpotted) this.checked.clear();
      }
      this.searchTime=anySpotted ? 0 : this.searchTime+dt;
      this.spotted = anySpotted;
      this.closestPursuerDist = closestDist;

      if (anySpotted) {
        this.lastVX=bike.vx||0;
        this.lastVY=bike.vy||0;
        this.lastKnownX = bike.x;
        this.lastKnownY = bike.y;
        this.evadeProgress = 0;
        this.spottedTimer += dt;

        // Escalate Heat if player stays in police sight continuously
        if (this.heat === 1 && this.spottedTimer >= 14) {
          this.heat = 2;
          this.spottedTimer = 0;
          this._assignPursuers(bike.x, bike.y);
          if (callbacks.onHeatChange) callbacks.onHeatChange(2, 'TSG VAN DISPATCHED!');
        } else if (this.heat === 2 && this.spottedTimer >= 18) {
          this.heat = 3;
          this.spottedTimer = 0;
          this._assignPursuers(bike.x, bike.y);
          if (callbacks.onHeatChange) callbacks.onHeatChange(3, 'THIRD CAR DISPATCHED!');
        }
      } else {
        this.spottedTimer = 0;
        const baseRate = 100 / [0,20,30,40][this.heat];
        const cigBoost = (bike.cigsTimer || 0) > 0 ? 1.5 : 1;
        this.evadeProgress = Math.min(100, this.evadeProgress + baseRate * cigBoost * dt);
        if (this.evadeProgress >= 100-1e-8) {
          this.clearHeat(false, callbacks);
          return;
        }
      }

      const reach = person => Math.hypot(bike.x-person.x,bike.y-person.y)<18 &&
        this.world.hasLineOfSight(person.x,person.y,bike.x,bike.y) && footClear(this.world,person,bike,3);
      const grabbed = reach(o) || this.station.some(f=>f.chasing && reach(f)) || this.units.some(u=>u.runner && !u.runner.returning && reach(u.runner));
      const nearby = this.units.filter(u=>u.pursuing && Math.hypot(bike.x-u.x,bike.y-u.y)<46 &&
        this.world.hasLineOfSight(u.x,u.y,bike.x,bike.y) && footClear(this.world,u,bike,3));
      const boxed=nearby.some(a=>nearby.some(b=>(a.x-bike.x)*(b.x-bike.x)+(a.y-bike.y)*(b.y-bike.y)<0));
      const mph = bike.getMph?.() ?? (bike.speed||0)*.2;
      if ((grabbed || boxed) && mph<18) {
        const seconds=grabbed ? (mph<1 ? .8 : 1.2) : 1.5;
        this.bustProgress = Math.min(1, this.bustProgress + dt / seconds);
        if (this.bustProgress >= 1) {
          const fine = this.heat * 100;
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
    for (const u of this.units) {
      const f=u.runner;
      if (f) drawConstable(ctx, this.t, f, true);
    }
    const o = this.officer;
    drawConstable(ctx, this.t, o, false);
    for (const f of this.station) drawConstable(ctx,this.t,f,!!f.chasing);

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
    const foot=this.units.filter(u=>u.runner).map(u=>({...u.runner,foot:true,pursuing:!u.runner.returning}));
    return this.units
      .filter((u) => u.active)
      .map((u) => ({
        x: u.x,
        y: u.y,
        pursuing: Boolean(u.pursuing && this.heat > 0),
        isVan: u.role === 'tsg',
      })).concat(foot,this.station.map(f=>({x:f.x,y:f.y,foot:true,pursuing:!!f.chasing})));
  }
}
