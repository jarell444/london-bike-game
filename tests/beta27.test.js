import test from 'node:test';
import assert from 'node:assert/strict';
import {PoliceManager} from '../src/game/police.js';
import {World} from '../src/game/world.js';

for(const south of [true,false]) test('Scabby Arches pursuit from the '+(south?'south':'north'),()=>{
  const world=new World({});
  for(const start of [70,150,270,365,410]) for(const x of [197,210,223]){
    const police=new PoliceManager(world);
    // Isolate vehicle response from the Old Market Road foot patrol.
    police.station=[];
    const car=police.units[0]=police._createUnit('car','north',south?3:16,south?4:18,true);
    car.x=start;
    const bike={x,y:south?175:-370,speed:150,vx:0,vy:south?-150:150,radius:8};
    police.reportCrime('test',3,false,bike,{enabled:true});
    let fine=0,covered=false,searched=false;
    for(let i=0;i<720 && !fine;i++){
      bike.y=south?Math.max(-168,175-i*2.5):Math.min(-168,-370+i*2.5);
      if(bike.y===-168) bike.speed=bike.vy=0;
      police.update(1/60,bike,true,true,{onBusted:f=>{fine=f;}});
      covered ||= police.units.some(u=>u.cover?.x===210 && u.cover.y===(south?-340:144));
      searched ||= police.units.some(u=>u.runner?.gate?.x===210 && Math.abs(u.runner.y-bike.y)<30);
    }
    assert.ok(covered && searched && fine===300,JSON.stringify({start,x,covered,searched,fine}));
  }
});

test('an unseen rider cannot redirect a search from another street',()=>{
  const world=new World({});
  world.hasLineOfSight=()=>false;
  const p=new PoliceManager(world);
  const bike={x:-470,y:144,vx:0,vy:0,speed:0,radius:8};
  p.reportCrime('test',1,false,bike,{enabled:true});
  Object.assign(bike,{x:210,y:-168});
  for(let i=0;i<240;i++) p.update(1/60,bike,true,true);
  assert.ok(p.evadeProgress>0);
  assert.equal(p.lastKnownX,-470);
  assert.ok(!p.units.some(u=>u.entry?.x===210 || u.runner?.gate?.x===210));
});

test('after a witnessed entry officers sweep through even without a second sighting',()=>{
  const world=new World({});
  const p=new PoliceManager(world);
  const bike={x:210,y:90,vx:0,vy:-100,speed:100,radius:8};
  const car=p.units[0];
  car.x=190;
  assert.ok(p.reportCrime('test',1,true,bike,{enabled:true}));
  p.update(1/60,bike,true,true);
  world.hasLineOfSight=()=>false;
  Object.assign(bike,{x:-650,y:300});
  let reached=false;
  for(let i=0;i<450;i++){
    p.update(1/60,bike,true,true);
    reached ||= car.runner?.y < -275;
  }
  assert.ok(reached);
  assert.equal(p.lastKnownY,90);
  assert.ok(p.evadeProgress>0);
});
