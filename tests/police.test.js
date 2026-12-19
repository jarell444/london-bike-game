import { BikePhysics } from '../src/game/physics.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { PoliceManager, POLICE_ROAD_EDGES, POLICE_ROAD_NODES } from '../src/game/police.js';

test('patrol aligns with High Street, East Lane and the south ring', () => {
  const police = new PoliceManager({});
  const [car, south] = police.units;
  assert.equal(car.y, 118);
  assert.equal(south.y, 749);
  for (let i = 0; i < 600; i++) police._driveUnit(car, {}, 1 / 60);
  assert.equal(car.fromNode, 4);
  assert.ok([13,18].includes(car.toNode));
  assert.equal(car.x, car.toNode === 13 ? 714 : 674);
  assert.equal(car.turn, null);
});

test('a wrong turn onto East Lane can be reversed before reaching Mews', () => {
  const police = new PoliceManager({});
  const car = police.units[0];
  police.heat = 1;
  car.pursuing = true;
  car.x = 655;
  car.speed = 84;
  police.lastKnownX = 694;
  police.lastKnownY = 350;
  for (let i = 0; i < 60; i++) police._driveUnit(car, {}, 1 / 60);
  assert.equal(car.fromNode, 4);
  police.lastKnownX = 500;
  police.lastKnownY = 144;
  for (let i = 0; i < 240; i++) {
    police._driveUnit(car, {}, 1 / 60);
    assert.ok(car.y < 260);
  }
  assert.equal(car.toNode, 3);
  assert.equal(car.y, 170);
  assert.ok(car.x < 650);
});

test('cars and vans turn continuously onto the opposite lane on every road', () => {
  const police = new PoliceManager({});
  police.heat = 3;
  for (const [a, b] of POLICE_ROAD_EDGES) {
    for (const kind of ['car', 'tsg']) {
      const u = police._createUnit(kind, kind, a, b, true);
      const reverse = police._createUnit(kind, kind, b, a, true);
      u.pursuing = true;
      police.lastKnownX = POLICE_ROAD_NODES[a].x;
      police.lastKnownY = POLICE_ROAD_NODES[a].y;
      for (let i = 0; i < 90; i++) {
        const { x, y } = u;
        police._driveUnit(u, {}, 1 / 60);
        assert.ok(Math.hypot(u.x - x, u.y - y) < 2);
        if (u.turnCooldown > 0) break; // Inspect the exit before the next junction.
      }
      assert.equal(u.toNode, a);
      const axis = POLICE_ROAD_NODES[a].x === POLICE_ROAD_NODES[b].x ? 'x' : 'y';
      assert.ok(Math.abs(u[axis] - reverse[axis]) < 1e-6);
      assert.ok(u.turnCooldown > 0);
    }
  }
});

test('head-on contact deflects sideways and repeated contact does not stack impulses', () => {
  const police=new PoliceManager({resolveCircle:(x,y)=>({x,y}),hasLineOfSight:()=>false});
  police._driveUnit=()=>{};
  const car=police.units[0];
  Object.assign(car,{x:0,y:0,angle:0,speed:70});
  const bike={radius:6,speed:95,vx:-95,vy:0};
  let bumps=0;
  for (let i=0;i<3;i++) {
    Object.assign(bike,{x:car.length/2+3,y:1});
    police.update(.016,bike,true,false,{onBump:()=>bumps++});
  }
  assert.equal(bumps,1);
  assert.ok(bike.vx>0 && bike.vy>60);
  assert.ok(car.speed<40);
});

test('a head-on rider clears the moving bumper even with full tyre upgrades', () => {
  const road={resolveCircle:(x,y)=>({x,y}),hasLineOfSight:()=>false,isPavement:()=>false};
  const police=new PoliceManager(road);
  police._driveUnit=(u,b,dt)=>{u.x+=u.speed*dt;};
  const car=police.units[0];
  Object.assign(car,{x:0,y:0,angle:0,speed:85});
  const bike=new BikePhysics(27,0);
  bike.upgrades.tyres=5;
  bike.angle=Math.PI;
  bike.vx=-110;
  let hits=0;
  for (let i=0;i<60;i++) {
    bike.update(1/60,{x:-1,y:0,mag:1},road);
    police.update(1/60,bike,true,false,{onBump:()=>hits++});
  }
  assert.equal(hits,1);
  assert.ok(Math.abs(bike.y)>car.width/2+bike.radius-1);
  assert.ok(bike.x<car.x);
});
