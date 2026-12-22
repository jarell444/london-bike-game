import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/game/world.js';
import { PoliceManager } from '../src/game/police.js';

function setup(x,y) {
  const world=new World({});
  const police=new PoliceManager(world);
  const car=police.units[0]=police._createUnit('car','north',6,28,true);
  const bike={x,y,vx:0,vy:0,radius:8,speed:0};
  police.reportCrime('test',1,false,bike,{enabled:true});
  return {world,police,car,bike};
}

test('a reported location beside the garage sends a foot search around the corner',()=>{
  for(const x of [-43,-28,-17]) for(const y of [414,390,365,344]) {
    const {world,police,car,bike}=setup(x,y);
    assert.ok(!world.resolveCircle(x,y,9).collided);
    let fine=0;
    for(let i=0;i<360 && !fine;i++) {
      police.update(1/60,bike,true,true,{onBusted:f=>{fine=f;}});
      if(i===0) assert.ok(police.units.some(u=>u.cover?.x===-290));
    }
    assert.ok(car.runner && fine===100,[x,y].join(','));
  }
});

test('a mid-turn sighting interrupts the turn and a foot search survives lost sight',()=>{
  const {world,police,car,bike}=setup(-160,444);
  Object.assign(car,{x:-64,y:441,turn:{x:-76,y:436,radius:12,t:.4},angle:1.26});
  Object.assign(bike,{x:-25,y:414});
  assert.ok(world.hasLineOfSight(car.x,car.y,bike.x,bike.y));
  police.update(1/60,bike,true,true);
  assert.equal(car.turn.t,.4);
  assert.ok(car.entry);
  world.hasLineOfSight=()=>false;
  bike.x=600;
  for(let i=0;i<135;i++) police.update(1/60,bike,true,true);
  assert.ok(car.runner && car.runner.y<388);
  assert.ok(police.evadeProgress>0);
});

test('an unseen move from another street does not disclose the hiding spot',()=>{
  const {world,police,car,bike}=setup(-470,144);
  world.hasLineOfSight=()=>false;
  Object.assign(bike,{x:-28,y:365});
  for(let i=0;i<180;i++) police.update(1/60,bike,true,true);
  assert.ok(!car.entry && !car.runner);
  assert.equal(police.lastKnownX,-470);
  assert.ok(police.evadeProgress>0);
});
