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

test('each trial character has 48 distinct whole poses per gait and a separate idle', () => {
  const walkers = new TrafficManager().peds;
  dressNeighbourhood(walkers, []);
  assert.deepEqual(walkers.filter(p=>p.mode==='park').map(p=>p.variant),[13,16,17]);
  const textures={strideCycles:{}};
  const cells=new Set();
  const ctx={save(){},restore(){},translate(){},rotate(){},beginPath(){},ellipse(){},fill(){},
    drawImage(sheet,x,y,w,h){
      assert.equal(sheet,textures.strideCycles);
      assert.ok(x>=0 && x+w<=1920 && y>=0 && y+h<=1680);
      cells.add(x+','+y);
    }};
  for (const variant of ['officer','robe',13,16,17]) {
    function draw(d,running) {
      if (variant==='officer') drawConstable(ctx,textures,{x:0,y:0,heading:0,stride:d},running);
      else paintCivilian(ctx,textures,variant,d,running);
    }
    draw(0,false);
    for (const run of [false,true]) {
      for(let i=1;i<=48;i++) draw(i*(run?26:18)/48,run);
    }
  }
  assert.equal(cells.size,485);
  drawConstable(ctx,textures,{stride:12,walking:false},true);
  assert.ok(cells.has('0,0'));
});

test('an officer stopped mid-stride returns to idle with smoothing enabled', () => {
  const draws=[];
  const ctx={save(){},restore(){},translate(){},rotate(){},beginPath(){},ellipse(){},fill(){},
    drawImage(sheet,x,y){draws.push([x,y,this.imageSmoothingEnabled]);}};
  drawConstable(ctx,{strideCycles:{}},{x:0,y:0,heading:0,stride:12,walking:false},true);
  assert.deepEqual(draws,[[0,0,true]]);
});
