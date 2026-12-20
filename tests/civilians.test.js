import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/game/world.js';
import { GreenRunMission } from '../src/game/leroy.js';
import { paintCivilian, dressNeighbourhood, chooseLook, drawConstable } from '../src/game/civilians.js';

test('Green Run buyers use distinct valid civilian cells and retain them in flight', () => {
  const mission = new GreenRunMission();
  mission.startDrops();
  const textures = {pedestrians:{width:1200}, pedestriansExtra:{width:1536}};
  const frames = [];
  const ctx = {save(){},restore(){},translate(){},rotate(){},fillRect(){},beginPath(){},ellipse(){},fill(){},
    drawImage(sheet,x,y){frames.push([sheet.width,x,y]);}};
  for (const buyer of mission.drops) {
    paintCivilian(ctx,textures,buyer.variant);
    paintCivilian(ctx,textures,buyer.variant,5);
    assert.deepEqual(frames.at(-1),frames.at(-2));
    assert.ok(buyer.variant>=0 && buyer.variant<12);
  }
  assert.notDeepEqual(frames[0],frames[2]);
});

test('bike clears the corner south of Dodgy Dave’s and passes the barrier', () => {
  const w = new World({});
  for(let x=-518;x<=-350;x++) assert.ok(!w.resolveCircle(x,-173,9).collided);
  for(let y=-173;y<=-75;y++) assert.ok(!w.resolveCircle(-350,y,9).collided);
});

import { TrafficManager } from '../src/game/traffic.js';
import { StreetLife } from '../src/game/streets.js';

test('Bateson Park walkers, groups and buyers have distinct outfits', () => {
  const walkers = new TrafficManager().peds;
  const groups = new StreetLife().people;
  const residents = dressNeighbourhood(walkers, groups);
  const park = residents.filter(p=>p.mode==='park' || (p.y===343 || p.y===346));
  const looks = [...park.map(p=>p.variant),7,chooseLook({x:-440,y:268}, residents,[7])];
  assert.equal(new Set(looks).size,looks.length);
  assert.equal(new Set([...residents.map(p=>p.variant),4,7,9]).size,24);
});

test('park walkers and robe use one complete sprite per pose with no extra feet', () => {
  const walkers = new TrafficManager().peds;
  dressNeighbourhood(walkers, []);
  assert.deepEqual(walkers.filter(p=>p.mode==='park').map(p=>p.variant),[13,16,17]);
  for (const variant of ['robe',13,16,17]) {
    const cells=[];
    const sheet={};
    const ctx={save(){},restore(){},translate(){},drawImage(image,x,y){
      assert.equal(image,sheet);
      cells.push([x,y]);
    }};
    for (const d of [0,4.5,9,13.5]) paintCivilian(ctx,{strides:sheet},variant,d);
    assert.equal(cells.length,4);
    assert.equal(new Set(cells.map(c=>c[0])).size,4);
    assert.equal(new Set(cells.map(c=>c[1])).size,1);
  }
});

test('police alternate lead boots and return to idle at rest', () => {
  const frames=[];
  let mirror=false;
  const ctx={save(){mirror=false;},restore(){},translate(){},rotate(){},beginPath(){},ellipse(){},fill(){},
    scale(x,y){mirror=y<0;},drawImage(sheet,x,y){frames.push([x,y,mirror]);}};
  for(const stride of [0,6.5,13,19.5,20])
    drawConstable(ctx,{strides:{}},{x:0,y:0,stride,heading:0,walking:stride!==20},true);
  assert.deepEqual(frames,[[17,26,false],[292,26,false],[563,26,false],[292,26,true],[17,26,false]]);
});
