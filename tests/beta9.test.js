import test from 'node:test';
import assert from 'node:assert/strict';
import { BikePhysics } from '../src/game/physics.js';
import { PoliceManager } from '../src/game/police.js';
import { SalboMission } from '../src/game/salbo.js';
import { World } from '../src/game/world.js';

const open={resolveCircle:(x,y)=>({x,y}),isPavement:()=>false,hasLineOfSight:()=>true};
const cb={enabled:true};
for(const mode of ['direct','steer']) test('held boost drains and locks until released at 20% in '+mode,()=>{
  const b=new BikePhysics();
  b.steeringMode=mode;
  const ride=(frames,boost)=>{
    for(let i=0;i<frames;i++) b.update(1/60,{mag:1,x:mode==='direct'?1:0,y:mode==='direct'?0:-1,boost},open);
  };
  ride(90,true);
  assert.ok(b.speed>150);
  ride(400,true);
  assert.equal(b.boostEnergy,0);
  assert.ok(!b.boosting && b.speed<113);
  ride(48,false);
  const charge=b.boostEnergy;
  assert.ok(charge>0 && charge<.2);
  ride(120,true);
  assert.equal(b.boostEnergy,charge);
  ride(12,false);
  ride(1,true);
  assert.ok(b.boosting);
});

test('directly witnessed theft starts at two stars',()=>{
  const p=new PoliceManager(open),b=new BikePhysics(420,78);
  p.phoneTheft(b,b,[],cb);
  assert.equal(p.heat,2);
  assert.equal(p.report,null);
});

test('corner conceals theft but nearby patrol hears it and must regain sight',()=>{
  const p=new PoliceManager(new World({})),b=new BikePhysics(380,293);
  Object.assign(p.units[0],{x:270,y:170});
  p.officer.x=100;
  p.phoneTheft(b,b,[],cb);
  assert.ok(p.investigating);
  p.update(.02,b,true,true,cb);
  assert.equal(p.heat,0);
  assert.ok(!p.units.some(u=>u.pursuing));
  b.y=181;
  p.update(.02,b,true,true,cb);
  assert.equal(p.heat,1);
  assert.equal(p.report,null);
});

test('only visible civilians accelerate reporting, and investigation expires away from scene',()=>{
  for(const [n,min,max] of [[0,8,12],[1,5,8],[2,5,8],[3,2,5]]){
    const p=new PoliceManager({...open,hasLineOfSight:x=>x!==-710});
    const b=new BikePhysics(-700,826);
    const crowd=[{x:-710,y:826},b,...Array.from({length:n},()=>({x:-690,y:826}))];
    p.phoneTheft(b,b,crowd,cb);
    assert.ok(p.report.delay>=min && p.report.delay<=max);
    b.x=650;b.y=1300;
    while(!p.investigating) p.update(.05,b,true,true,cb);
    assert.equal(p.report.x,-700);
    assert.ok(p.report.unit && !p.report.unit.pursuing);
    for(let i=0;i<301;i++) p.update(.05,b,true,true,cb);
    assert.equal(p.report,null);
    assert.equal(p.heat,0);
  }
});

test('no post-chase SUV or Salbo rendering even with stale sighting state',()=>{
  const m=new SalboMission(new World({}));
  m.sighting=55;
  for(const stage of ['return','done']){
    m.stage=stage;
    m.draw({}, {}, 0);
  }
});
