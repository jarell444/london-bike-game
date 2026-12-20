import { paintCivilian } from './civilians.js';
import { LEROY_DOOR_OUTSIDE } from './leroy.js';

// Only activity after the Green Run payout counts. The lock-up isn't an event.
export function recordActivity(save, event) {
  if (save.mission2Done && save.salboStage === 'waiting' &&
      ['purchase', 'delivery', 'hustle'].includes(event)) save.rivalActivity = true;
}

export function invitationReady(save, dt, free) {
  if (!free || !save.mission2Done || save.salboStage !== 'waiting') return false;
  save.roamingSeconds = Math.min(120, (save.roamingSeconds || 0) + dt);
  return save.roamingSeconds >= (save.rivalActivity ? 30 : 120);
}

function rivalLines(rows) {
  return rows.map(([speaker, text]) => ({
    speaker, text, tag: 'WRONG END OF TOWN',
    accent: speaker === 'SALBO' ? '#ff9066' : speaker === 'YOU' ? '#7cd2ff' : '#4de0b8',
    pitch: speaker === 'SALBO' ? 140 : speaker === 'YOU' ? 240 : 185,
  }));
}

export const SALBO_CALL = rivalLines([
  ['LEROY', "Got another little earner for you, lad. Couple of my regulars down Moorfields need sorting."],
  ['YOU', "Sound. Same as last time?"],
  ['LEROY', "More or less. Just keep yourself to yourself down there, yeah?"],
  ['YOU', "What's that supposed to mean?"],
  ['LEROY', "Means don't stand around having a fucking chinwag. Get it done."],
]);
export const SALBO_MEET = rivalLines([
  ['SALBO', 'You lost, mate?'],
  ['YOU', 'Nah. Just meeting someone.'],
  ['SALBO', "Yeah, I know who you're meeting. That's the fucking problem."],
  ['YOU', 'Who are you then?'],
  ['SALBO', "Salbo. You must be that little Scouse lad Leroy's been sending about."],
  ['YOU', 'Word travels fast round here.'],
  ['SALBO', "You're riding about in a bright blue tracksuit on a fucking electric bike, mate. You're hardly undercover."],
  ['YOU', 'Fair enough.'],
  ['SALBO', "Tell Leroy Moorfields is still mine. And next time I see you down here, you're walking back."],
  ['YOU', "Bit of a big motor for someone who's worried about a lad on a pushbike."],
  ['SALBO', 'What did you just fucking say?'],
  ['YOU', 'Nothing, mate. Enjoy your coffee.'],
  ['SALBO', "I'll grab your fucking bussy if you don't clear out from here!"],
  ['YOU', "...You'll what?!"],
  ['SALBO', 'Go on then. Get on your fucking bike.'],
  ['YOU', 'Whatever you say, mate.'],
  ['SALBO', "Let's see how quick that thing actually is."],
]).map((line, i, lines) => line.speaker === 'SALBO' &&
  i <= lines.findIndex(l => l.text.startsWith('Salbo.')) ? {...line, speaker:'???'} : line);
export const SALBO_RETURN = rivalLines([
  ['YOU', 'You forgot to mention the fucking lunatic in the white Range Rover.'],
  ['LEROY', "Ah. You've met Salbo then."],
  ['YOU', 'He threatened to grab my bussy.'],
  ['LEROY', '...'],
  ['LEROY', 'Yeah, that sounds like Salbo.'],
  ['YOU', 'Is he always like that?'],
  ['LEROY', "Nah, sometimes he's worse."],
  ['YOU', 'He said Moorfields is his.'],
  ['LEROY', "Salbo thinks a lot of things are his. Half of them are on finance."],
  ['YOU', 'You two know each other then?'],
  ['LEROY', "Long story, lad. Here's four-fifty for the inconvenience. We'll have a chat about him soon."],
]);
const taunts = [
  'GET BACK HERE YOU LITTLE SCOUSE PRICK!', "YOU THINK THAT FUCKING BATTERY'S GONNA SAVE YOU?",
  "I'M GONNA FOLD YOU UP LIKE A DECKCHAIR!", 'STOP FUCKING PEDALLING!',
  "I'VE HAD ENOUGH OF YOU AND YOUR LITTLE DELIVEROO BAG!", "YOU'RE GETTING THAT BIKE UP YOUR ARSE!",
  "THAT'S IT, YOU'VE MADE IT FUCKING WEIRD NOW!",
];
const blockA = { x: -732, y: 1004 };
const meeting = { x: 182, y: 1168 };
const parked = { x: 276, y: 1170, angle: Math.PI };
const rangeTo = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);

// Search the actual driveable surface, including both exits from the garage forecourt.
// A 20-unit clearance keeps estate footpaths and gaps between bollards bike-only.
function roadGrid(world) {
  const nodes = new Map();
  for (let y=4; y<=1404; y+=20) {
    for (let x=-914; x<=726; x+=20) {
      if (world.isPavement(x,y) || world.resolveCircle(x,y,20).collided) continue;
      nodes.set(x + 2048*y, {x,y, links:[]});
    }
  }
  for (const [key,node] of nodes) {
    for (const offset of [20,-20,40960,-40960]) {
      const neighbour = nodes.get(key+offset);
      if (neighbour) node.links.push(neighbour);
    }
  }
  return [...nodes.values()];
}

function route(grid, car, goal) {
  const distance = (a,b) => (a.x-b.x)**2 + (a.y-b.y)**2;
  const start = grid.reduce((best,n) => distance(n,car)<distance(best,car) ? n : best);
  let best = start;
  const queue = [start], parent = new Map([[start,null]]);
  for (const node of queue) {
    if (distance(node,goal)<distance(best,goal)) best = node;
    if (distance(best,goal)<201) break;
    for (const next of node.links) {
      if (parent.has(next)) continue;
      parent.set(next,node);
      queue.push(next);
    }
  }
  const path = [];
  for (let n=best;n;n=parent.get(n)) path.push(n);
  return path.reverse();
}

export class SalboMission {
  constructor(world) {
    this.world = world;
    this.reset();
  }
  reset() {
    this.stage = "waiting";
    this.delay = 0;
    this.headStart = 0;
    this.car = {...parked};
    this.speech = '';
    this.time = 0;
    this.taunt = Math.floor(Math.random()*taunts.length);
  }
  get active() { return !['waiting','done'].includes(this.stage); }
  get chasing() { return this.stage === 'chase'; }
  get objective() {
    return {
      collect: "Wrong End of Town · Collect the package at Leroy’s desk",
      drop: 'Hand over the first bag at Moorfields Block A',
      meet: 'Meet the second buyer at Bossman Fuels',
      chase: 'Escape Salbo · Break his line of sight for 14 seconds',
      return: 'Report back to Leroy at his desk',
    }[this.stage];
  }
  target() {
    const p = { collect:LEROY_DOOR_OUTSIDE, drop:blockA, meet:meeting, return:LEROY_DOOR_OUTSIDE }[this.stage];
    return p && {...p, color:'#ff9066', dot:true};
  }
  near(bike) {
    return ['drop','meet'].includes(this.stage) && rangeTo(bike,this.target())<38 && bike.speed<48;
  }
  startChase() {
    this.grid ||= roadGrid(this.world);
    this.stage = 'chase';
    this.headStart = 1.5;
    this.goal = {x:182,y:1168};
    this.searchStep = -1;
    this.car = {...parked, speed:0};
    this.lost = this.age = this.repath = this.bump = this.hits = 0;
    this.visible = true;
    this.nextShout = 1;
    this.speech = '';
  }
  tick(dt,bike) {
    this.time += dt;
    if (!this.chasing) return;
    if (this.headStart > 0) {
      const previous = this.headStart;
      this.headStart = previous - dt < 1e-8 ? 0 : previous - dt;
      if (previous > 1 && this.headStart <= 1) return 'rev';
      return;
    }
    const c = this.car;
    this.age += dt;
    this.bump -= dt;
    this.visible = rangeTo(c,bike)<320 && this.world.hasLineOfSight(c.x,c.y,bike.x,bike.y);
    this.lost = this.visible ? 0 : this.lost+dt;
    if (this.lost >= 14) {
      this.stage = 'return';
      this.speech = '';
      return 'escaped';
    }
    if (this.visible) {
      this.goal = {x:bike.x+bike.vx*.48, y:bike.y+bike.vy*.48};
    }
    if (this.visible) {
      this.searchStep = -1;
    } else if (this.lost >= 3 && this.searchStep !== Math.floor((this.lost-3)/3)) {
      // Sweep nearby roads around the last sighting without tracking a hidden rider.
      if (this.searchStep < 0) this.lastSeen = this.goal;
      this.searchStep = Math.floor((this.lost-3)/3);
      const angle = this.searchStep * Math.PI/2 + (this.searchStep===0 ? c.angle : this.searchHeading);
      if (this.searchStep===0) this.searchHeading = angle;
      this.goal = {x:this.lastSeen.x+125*Math.cos(angle), y:this.lastSeen.y+125*Math.sin(angle)};
      this.repath = 0;
    }
    this.repath -= dt;
    if (this.repath<=0) {
      this.path = route(this.grid,c,this.goal);
      this.repath = .3;
    }
    while (this.path.length>1 && rangeTo(c,this.path[0])<15) this.path.shift();
    const aim = this.path[0];
    const delta = Math.atan2(aim.y-c.y,aim.x-c.x)-c.angle;
    const turn = Math.atan2(Math.sin(delta),Math.cos(delta));
    const hardTurn = Math.abs(turn)>1;
    c.angle += Math.max(-4*dt,Math.min(4*dt,turn));
    const target = hardTurn || rangeTo(c,aim)<3 ? 0 : 147;
    c.speed += Math.max(-350*dt,Math.min(190*dt,target-c.speed));
    const step = hardTurn ? 0 : Math.min(c.speed*dt,rangeTo(c,aim));
    const next = this.world.resolveCircle(c.x+Math.cos(c.angle)*step,c.y+Math.sin(c.angle)*step,19);
    c.x = next.x;
    c.y = next.y;
    c.braking = target === 0;
    if (this.age >= this.nextShout && this.visible && rangeTo(c,bike)<190) {
      this.speech = taunts[this.taunt++ % taunts.length];
      this.nextShout = this.age+5;
    }
    if (this.age > this.nextShout-2.5) this.speech = '';
    if (this.age>1.4 && this.bump<=0 && rangeTo(c,bike)<26) {
      this.hits++;
      this.bump = 1.5;
      if (this.hits>=2 || bike.speed<18) return 'caught';
      bike.vx *= -.4;
      bike.vy *= -.4;
      return 'hit';
    }
  }
  draw(ctx,tex,t) {
    if (this.stage==='drop' || this.stage==='meet') {
      const p = this.target();
      ctx.save();
      ctx.translate(p.x,p.y);
      paintCivilian(ctx,tex,4);
      ctx.restore();
    }
    if (!this.chasing && this.stage!=='approach' && this.stage!=='meet') return;
    const c = this.car;
    ctx.save();
    ctx.translate(c.x,c.y);
    ctx.rotate(c.angle);
    ctx.fillStyle = '#070a1199';
    ctx.fillRect(-22,-9,46,22);
    ctx.drawImage(tex['white-suv'],-24,-12,48,24);
    for (const y of [-7,7]) {
      ctx.fillStyle = c.braking ? '#ff3725' : '#ad1a12';
      ctx.fillRect(-23,y-2,2,4);
      if (!this.chasing || this.headStart>1) continue;
      const beam = ctx.createLinearGradient(21,0,84,0);
      beam.addColorStop(0,'#ffefba66');
      beam.addColorStop(1,'#ffefba00');
      ctx.fillStyle = beam;
      ctx.beginPath(); ctx.moveTo(21,y); ctx.lineTo(84,y-16); ctx.lineTo(84,y+16); ctx.fill();
    }
    ctx.restore();
    if (!this.chasing) {
      const x = parked.x - 12;

      ctx.save(); ctx.translate(x,1188);
      ctx.rotate(Math.PI);

      ctx.drawImage(tex.salbo,28,85,176,176,-11,-11,22,22);
      ctx.restore();
    }
  }
}
