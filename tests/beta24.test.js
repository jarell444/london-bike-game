import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/game/world.js';
import { PoliceManager } from '../src/game/police.js';
import { HUSTLE_DROP_SPOTS, STASH_SPOTS, SNATCH_PATROLS, LEROY_DOOR_OUTSIDE } from '../src/game/leroy.js';
import { DELIVERY_SPOTS } from '../src/game/cluckoff.js';
import { jobStops } from '../src/game/destinations.js';

const world=new World({});
function clear(x,y,r,name) {
  assert.ok(!world.city.paint.some(([a,b,w,h])=>x>=a && x<a+w && y>=b && y<b+h),name);
  assert.ok(!world.resolveCircle(x,y,r).collided,name);
}

test('handovers, stashes and snatch walks stay off roads and clear of props',()=>{
  for(const s of [...HUSTLE_DROP_SPOTS,...STASH_SPOTS,...DELIVERY_SPOTS]) clear(s.x,s.y,9,s.name);
  for(const s of SNATCH_PATROLS) {
    for(let x=s.minX;x<=s.maxX;x++) clear(x,s.y,6,s.name);
  }
  clear(-712,-390,9,'release');
});

test('northern catch-up and recent history apply to Leroy across job types',()=>{
  const m={southernRun:2};
  for(const spots of [SNATCH_PATROLS,STASH_SPOTS,HUSTLE_DROP_SPOTS]) {
    m.southernRun=2;
    const last=m.recentStops||[];
    const stops=jobStops(m,LEROY_DOOR_OUTSIDE,spots,spots===SNATCH_PATROLS?1:2,()=>.01);
    assert.ok(stops[0].north);
    assert.ok(stops.every(s=>!last.includes(s.id||s.name)));
  }
});

test('five loading yard alleys draw a runner to the correct side of the apron',()=>{
  for (const x of [136,378,628,200,480]) {
    const p=new PoliceManager(world);
    const b={x,y:x===200||x===480?-768:-1060,vx:0,vy:0,speed:0,radius:8};
    const u=p.units.find(v=>v.role==='industrial');
    Object.assign(u,{x:x+60,y:-880,fromNode:27,toNode:26,speed:130,angle:Math.PI});
    p.reportCrime('test',1,false,b,{enabled:true});
    let fine=0;
    for(let i=0;i<300 && !fine;i++) p.update(1/60,b,true,true,{onBusted:f=>{fine=f;}});
    assert.ok(fine && u.runner && Math.hypot(u.runner.x-b.x,u.runner.y-b.y)<18,String(x));
  }
});

test('custody charges £100 per star and temporarily suppresses new reports',()=>{
  for(const heat of [1,2,3]){
    const p=new PoliceManager(world);
    const bike={x:-732,y:-386,vx:0,vy:0,speed:0,radius:8};
    p.reportCrime('test',heat,true,bike,{enabled:true});
    let paid=0;
    for(let i=0;i<90 && !paid;i++) p.update(1/60,bike,true,true,{onBusted:f=>{paid=f;}});
    assert.equal(paid,heat*100);
    assert.equal(p.heat,0);
    p.grace=4;
    assert.equal(p.reportCrime('test',1,false,bike,{enabled:true}),false);
    for(let i=0;i<241;i++) p.update(1/60,bike,true,true);
    assert.ok(p.reportCrime('test',1,false,bike,{enabled:true}));
  }
});
