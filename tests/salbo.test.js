import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SalboMission, recordActivity, invitationReady, SALBO_MEET } from '../src/game/salbo.js';
import { StreetLife, STREET_LINES } from '../src/game/streets.js';
import { World } from '../src/game/world.js';

const target = (x,y,speed=0) => ({x,y,speed,vx:0,vy:0});
test('SUV reaches a stationary bike via the forecourt and through its west exit', () => {
  const world = new World({});
  const m = new SalboMission(world);
  for (const bike of [target(182,1168), target(66,1170), target(66,960)]) {
    m.startChase();
    m.tick(1.5,target(182,1168));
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
  m.tick(1.5,target(182,1168));
  m.age=2;
  const touch=()=>m.tick(.02,target(m.car.x,m.car.y,50));
  assert.equal(touch(),'hit');
  assert.equal(touch(),undefined);
  m.bump=0;
  assert.equal(touch(),'caught');
  m.startChase();
  m.tick(1.5,target(182,1168));
  assert.equal(m.hits,0);
  assert.equal(m.age,0);
  assert.equal(m.lost,0);
});

test('sight regained resets escape, fourteen continuous seconds clear the chase', () => {
  const m = new SalboMission(new World({}));
  m.startChase();
  m.tick(1.5,target(182,1168));
  const hidden=target(-732,1004);
  for(let i=0;i<140;i++) m.tick(.05,hidden);
  assert.ok(m.lost>6);
  m.tick(.05,target(m.car.x-45,m.car.y));
  assert.equal(m.lost,0);
  for(let i=0;i<279;i++) m.tick(.05,hidden);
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

test('only new purchases, deliveries or hustle payouts qualify after Green Run', () => {
  for (const activity of ['purchase','delivery','hustle']) {
    const save = {salboStage:'waiting'};
    recordActivity(save,activity);
    assert.equal(invitationReady(save,300,true),false);
    save.mission2Done=true;
    assert.equal(invitationReady(save,59,true),false);
    assert.equal(invitationReady(save,1,true),false);
    recordActivity(save,activity);
    assert.equal(invitationReady(save,10,false),false);
    assert.equal(save.roamingSeconds,60);
    assert.equal(invitationReady(save,0,true),true);
    save.salboStage='done';
    assert.equal(invitationReady(save,600,true),false);
  }
});

test('lock-up visit and outfit swap cannot trigger a call, explorers qualify at five minutes',()=>{
  const save={mission2Done:true,salboStage:'waiting'};
  recordActivity(save,'lockup');
  recordActivity(save,'equip');
  assert.equal(invitationReady(save,299,true),false);
  assert.equal(invitationReady(save,1,true),true);
});

test('new and retry pursuits hold still for 1.5s with one engine cue and no escape credit',()=>{
  const m=new SalboMission(new World({}));
  for (let i=0;i<2;i++) {
    m.startChase();
    const hidden=target(-732,1004);
    const parked={...m.car};
    assert.equal(m.tick(.45,hidden),undefined);
    assert.equal(m.tick(.1,hidden),'rev');
    assert.equal(m.tick(.95,hidden),undefined);
    assert.deepEqual(m.car,parked);
    assert.equal(m.age,0);
    assert.equal(m.lost,0);
    m.tick(.05,hidden);
    assert.ok(m.age>0);
  }
});

test('first nameplate reveal follows the introduction',()=>{
  const lines=SALBO_MEET.filter(l=>l.speaker!=='YOU');
  assert.deepEqual(lines.slice(0,4).map(l=>l.speaker),['???','???','???','SALBO']);
  assert.match(lines[2].text,/^Salbo[.]/);
});

test('search sweeps nearby roads without following an unseen rider', () => {
  const m = new SalboMission(new World({}));
  m.startChase();
  m.tick(1.5,target(182,1168));
  m.tick(.05,target(182,1168));
  const seen = {...m.goal};
  for (let i=0;i<65;i++) m.tick(.05,target(-732,1004));
  assert.deepEqual(m.lastSeen,seen);
  const first = {...m.goal};
  for (let i=0;i<60;i++) m.tick(.05,target(-800,1100));
  assert.notDeepEqual(m.goal,first);
  assert.ok(Math.hypot(m.goal.x-seen.x,m.goal.y-seen.y)<126);
});
