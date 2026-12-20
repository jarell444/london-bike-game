import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/game/world.js';
import { districtPeople } from '../src/game/streets.js';
import { northernStops } from '../src/game/destinations.js';
import { footClear } from '../src/game/pursuit.js';
import { PoliceManager } from '../src/game/police.js';
import { CornerShopInterior, CORNER_SHOPS } from '../src/game/interior.js';

const world = new World({});
test('all northern handovers have room for the bike and both yard lanes stay clear', () => {
  assert.equal(northernStops.length, 14);
  for (const {name,x,y} of northernStops) {
    for (const offset of [-10,0,10]) {
      const start = {x:x+offset,y};
      const end = {...start,y:y+(name.startsWith('Dodgy') ? 29 : 52)};
      assert.ok(footClear(world,start,end,9),name);
    }
  }
  for (const y of [-908,-880]) assert.ok(footClear(world,{x:-160,y},{x:694,y},12));
});

test('locals can complete their paths past parked vans and props', () => {
  for (const person of districtPeople()) {
    let [x,y] = person.route.at(-1);
    for (const [nx,ny] of person.route) {
      assert.ok(footClear(world,{x,y},{x:nx,y:ny},6),person.look);
      x=nx;
      y=ny;
    }
  }
});

test('officers outside Barrenwell station witness, chase and arrest a stationary rider', () => {
  const police = new PoliceManager(world);
  const bike = {x:-650,y:-385,speed:0,vx:0,vy:0,radius:8.5};
  let arrested = false;
  const callbacks = {enabled:true,onBusted:()=>{arrested=true;}};
  assert.ok(police.reportCrime('TEST',1,true,bike,callbacks));
  police.update(1/60,bike,true,true,callbacks);
  assert.ok(police.station.some(f=>f.chasing));
  for (let i=0;i<180 && !arrested;i++) police.update(1/60,bike,true,true,callbacks);
  assert.ok(arrested);
});

for (const name of ['Happy Slapper','Cluck Around']) test(name+' entrance to till and back', () => {
  const room = new CornerShopInterior({},CORNER_SHOPS.find(s=>s.name===name));
  room.enter();
  function walk(x, y) {
    const dx = x - room.player.x, dy = y - room.player.y;
    const length = Math.hypot(dx, dy);
    const steps = Math.ceil(length);
    for (let i = 0; i < steps; i++) {
      room.update(length / (78 * steps), { x: dx / length, y: dy / length, mag: 1 });
    }
    assert.ok(Math.hypot(room.player.x - x, room.player.y - y) < 0.1);
  }
  const {till,exit} = room.zones;
  walk(282,till.y);
  walk(till.x,till.y);
  assert.equal(room.getActivePrompt().id,'till');
  walk(282,till.y);
  walk(282,184);
  walk(exit.x,184);
  assert.equal(room.getActivePrompt().id,'exit');
});
