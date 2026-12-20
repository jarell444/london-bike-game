import test from 'node:test';
import assert from 'node:assert/strict';
import {World} from '../src/game/world.js';
import {PoliceManager} from '../src/game/police.js';
import {LOCKUP_DOOR_OUTSIDE} from '../src/game/garage.js';
import {departingBuyer,advanceBuyer} from '../src/game/civilians.js';
import {HUSTLE_DROP_SPOTS} from '../src/game/leroy.js';

const world=new World({});
const bike=(x,y)=>({x,y,vx:0,vy:0,radius:8,speed:0});

test('routine patrols bypass the loading apron and court at every approach',()=>{
  const p=new PoliceManager(world);
  assert.equal(p.units.filter(u=>u.active).length,5);
  assert.ok(p.station.every(f=>f.y>=-400));
  for(const [from,to,restricted] of [[2,6,28],[5,6,28],[21,26,27],[24,26,27],[22,27,26],[25,27,26]]) {
    const u=p._createUnit('car','test',from,to,true);
    for(let i=0;i<600 && u.toNode===to;i++) p._driveUnit(u,{},1/30);
    assert.notEqual(u.toNode,to);
    assert.notEqual(u.toNode,restricted);
  }
});

test('a passing patrol joins two eyewitnesses and stands down after losing sight',()=>{
  let visible=true;
  const p=new PoliceManager({hasLineOfSight:()=>visible,resolveCircle:(x,y)=>({x,y})});
  const b=bike(340,144);
  const cars=p.units.filter(u=>u.active);
  for(const [i,u] of cars.slice(0,3).entries()){
    Object.assign(u,p._createUnit('car',u.role,3,4,true),{x:160+i*45});
  }
  p.reportCrime('test',1,true,b,{enabled:true});
  p.update(1/60,b,true,true);
  assert.ok(cars.slice(0,3).every(u=>u.pursuing));
  visible=false;
  for(let i=0;i<200;i++) p.update(1/60,b,true,true);
  assert.equal(cars.filter(u=>u.pursuing).length,2);
});

for(const from of [2,5]) test('police enter the court from node '+from+' and search outside only',()=>{
  const p=new PoliceManager(world),b=bike(-84,440);
  const u=p.units[0]=p._createUnit('car','north',from,6,true);
  p.reportCrime('test',1,false,b,{enabled:true});
  for(let i=0;i<300 && u.x< -202;i++) p.update(1/60,b,true,true);
  assert.equal(u.toNode,28);
  assert.ok(u.x>=-202);
  p.watchLockup(LOCKUP_DOOR_OUTSIDE);
  for(let i=0;i<200;i++) p.searchLockup(1/60);
  assert.ok(u.runner && u.runner.y>=420 && Math.hypot(u.runner.x-b.x,u.runner.y-b.y)<26);
  assert.equal(p.heat,1);
  assert.equal(p.evadeProgress,0);
  p.clearHeat(true);
  for(let i=0;i<540;i++) p.update(1/60,bike(600,450),true,true);
  assert.ok(!u.runner && u.toNode!==28 && u.fromNode!==28);
});

test('all repeat buyers walk until clear of view, keeping their appearance',()=>{
  const canvas={width:400,height:180};
  for(const s of HUSTLE_DROP_SPOTS) {
    const d=departingBuyer({...s,variant:7},bike(s.x,s.y+12),false,false);
    let visible=true;
    for(let i=0;i<900 && visible;i++) {
      visible=advanceBuyer(d,world,s,canvas,1/30);
      assert.ok(!world.resolveCircle(d.x,d.y,5).collided,s.name);
      if(!visible) assert.ok(Math.abs(d.x-s.x)>224 || Math.abs(d.y-s.y)>114);
    }
    assert.equal(visible,false,s.name);
    assert.equal(d.variant,7);
    assert.ok(d.stride>100);
  }
  const s=HUSTLE_DROP_SPOTS[0];
  const brisk=departingBuyer(s,s,false,true),run=departingBuyer(s,s,true,true);
  assert.ok(run.running && run.speed>brisk.speed && brisk.speed>departingBuyer(s,s,false,false).speed);
});
