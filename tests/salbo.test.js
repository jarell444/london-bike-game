import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SalboMission } from '../src/game/salbo.js';
import { StreetLife, STREET_LINES } from '../src/game/streets.js';
import { World } from '../src/game/world.js';

const target = (x,y,speed=0) => ({x,y,speed,vx:0,vy:0});
test('SUV reaches a stationary bike via the forecourt and through its west exit', () => {
  const world = new World({});
  const m = new SalboMission(world);
  for (const bike of [target(182,1168), target(66,1170), target(66,960)]) {
    m.startChase();
    let result;
    for (let i=0;i<360 && !result;i++) {
      result=m.tick(1/60,bike);
      assert.equal(world.resolveCircle(m.car.x,m.car.y,18).collided,false);
    }
    assert.equal(result,'caught');
  }
});

test('one moving hit, a cooldown, then a catch and clean checkpoint retry', () => {
  const m = new SalboMission(new World({}));
  m.startChase();
  m.age=2;
  const touch=()=>m.tick(.02,target(m.car.x,m.car.y,50));
  assert.equal(touch(),'hit');
  assert.equal(touch(),undefined);
  m.bump=0;
  assert.equal(touch(),'caught');
  m.startChase();
  assert.equal(m.hits,0);
  assert.equal(m.age,0);
  assert.equal(m.lost,0);
});

test('sight regained resets escape, eight continuous seconds clear the chase', () => {
  const m = new SalboMission(new World({}));
  m.startChase();
  const hidden=target(-732,1004);
  for(let i=0;i<140;i++) m.tick(.05,hidden);
  assert.ok(m.lost>6);
  m.tick(.05,target(m.car.x-45,m.car.y));
  assert.equal(m.lost,0);
  for(let i=0;i<159;i++) m.tick(.05,hidden);
  assert.equal(m.stage,'chase');
  m.tick(.05,hidden);
  m.tick(.05,hidden);
  assert.equal(m.stage,'return');
  assert.equal(m.target().x,-397);
});

test('street speech rotates through every pool without exhausting repeated events', () => {
  const streets=new StreetLife();
  assert.ok(new Set(Object.values(STREET_LINES).flat()).size>=60);
  for(const event of Object.keys(STREET_LINES)) {
    for(let i=0;i<25;i++) {
      const previous=streets.recent.slice(-6);
      streets.cooldown=0;
      streets.react(event,{x:0,y:0});
      assert.ok(!previous.includes(streets.line));
      assert.ok(STREET_LINES[event].includes(streets.line));
    }
  }
});
