import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/game/world.js';
import { GreenRunMission } from '../src/game/leroy.js';
import { paintCivilian } from '../src/game/civilians.js';

test('Green Run buyers use distinct valid civilian cells and retain them in flight', () => {
  const mission = new GreenRunMission();
  mission.startDrops();
  const textures = {pedestrians:{width:1200}, pedestriansExtra:{width:1536}};
  const frames = [];
  const ctx = {save(){},restore(){},translate(){},rotate(){},fillRect(){},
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
