import test from 'node:test';
import assert from 'node:assert/strict';
import { PoliceManager } from '../src/game/police.js';
import { TrafficManager } from '../src/game/traffic.js';
import { runOfficer, yieldSpeed } from '../src/game/pursuit.js';

const road = {resolveCircle:(x,y)=>({x,y}),hasLineOfSight:()=>true};
const rider=(x,y,speed=0)=>({x,y,vx:0,vy:0,radius:8,speed});
for(const heat of [1,2,3]) test('response and unboosted search at '+heat+' stars',()=>{
  const police=new PoliceManager({...road,hasLineOfSight:()=>false});
  const bike=rider(-470,345);
  police.reportCrime('test',heat,false,bike,{enabled:true});
  const fleet=police.units.filter(u=>u.pursuing && u.active);
  assert.equal(fleet.filter(u=>u.kind==='car').length,heat===3 ? 3 : 2);
  assert.equal(fleet.filter(u=>u.kind==='tsg').length,heat>=2 ? 1 : 0);
  for(let i=1;i<(heat+1)*600;i++) police.update(1/60,bike,true,true);
  assert.equal(police.heat,heat);
  police.update(1/60,bike,true,true);
  assert.equal(police.heat,0);
});

test('a stopped rider draws a runner, the car waits and the officer can arrest',()=>{
  const p=new PoliceManager(road);
  const u=p.units[0], b=rider(u.x+53,u.y);
  p.heat=1;
  let doors=0,busts=0;
  const step=()=>p.update(1/60,b,true,true,{onDoor:()=>doors++,onBusted:()=>busts++});
  for(let i=0;i<30;i++) step();
  assert.ok(p.onFoot);
  assert.ok(p.getRadarUnits().some(dot=>dot.foot));
  const parked=u.x;
  for(let i=0;i<25;i++) step();
  assert.equal(u.x,parked);
  for(let i=0;i<120;i++) step();
  assert.equal(doors,1);
  assert.equal(busts,1);
});

test('officer returns to the car when the rider pulls away',()=>{
  const p=new PoliceManager(road), u=p.units[0], b=rider(u.x+60,u.y);
  p.heat=1;
  for(let i=0;i<40;i++) p.update(.02,b,true,true);
  assert.ok(u.runner);
  b.x+=550;
  for(let i=0;i<140;i++) p.update(.02,b,true,true);
  assert.ok(!u.runner && u.speed>0);
});

test('a fence blocks a grab and a foot route goes around its end',()=>{
  const world={...road, resolveCircle:(x,y)=>({x,y,collided:Math.abs(x-390)<3 && Math.abs(y-78)<30})};
  const p=new PoliceManager(world);
  p.heat=1;
  p.officer.x=383;p.officer.speed=0;
  const b=rider(397,78);
  for(let i=0;i<60;i++) p.update(1/60,b,true,true);
  assert.equal(p.bustProgress,0);
  const f={x:361,y:78,repath:0,stride:0};
  for(let i=0;i<140;i++){
    runOfficer(world,f,b,.02);
    assert.ok(!world.resolveCircle(f.x,f.y).collided);
  }
  assert.ok(Math.hypot(b.x-f.x,b.y-f.y)<1);
});

test('traffic yields to crossing vehicles and circulates without permanent queues',()=>{
  const a={x:0,y:0,angle:0,width:18,length:38,speed:50};
  const b={...a,x:35,y:-20,angle:Math.PI/2};
  assert.ok(yieldSpeed(a,[a,b],50)<50);
  assert.equal(yieldSpeed(b,[a,b],50),50);
  const t=new TrafficManager();
  for(let i=0;i<7200;i++){
    t.update(1/30,{},false);
    assert.ok(t.vehicles.every(v=>v.waiting<8));
  }
});
