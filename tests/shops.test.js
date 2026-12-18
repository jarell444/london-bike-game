import test from 'node:test';
import assert from 'node:assert/strict';
import { CornerShopInterior, CORNER_SHOPS } from '../src/game/interior.js';
import { World, FUEL_CANOPY_Y } from '../src/game/world.js';

test('walk from Bossman entrance to workshop, through aisles to till, then exit', () => {
  const room = new CornerShopInterior({}, CORNER_SHOPS.find(s => s.name === 'Bossman Fuels'));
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
  walk(298, 136);
  assert.equal(room.getActivePrompt().id, 'bench');
  walk(246, 136);
  walk(246, 114);
  walk(96, 114);
  walk(96, 104);
  assert.equal(room.getActivePrompt().id, 'till');
  walk(96, 114);
  walk(246, 114);
  walk(246, 184);
  walk(304, 184);
  assert.equal(room.getActivePrompt().id, 'exit');
});

test('forecourt has four solid pumps under the roof, two parked cars and a clear centre lane', () => {
  const world = new World({});
  const pumps = world.colliders.filter(c => c.kind === 'petrol-pump');
  assert.equal(pumps.length, 4);
  assert.ok(pumps.every(c => c.y >= FUEL_CANOPY_Y && c.y + c.h <= FUEL_CANOPY_Y + 136));
  const cars = world.parkedCars.filter(c => c.x > 112 && c.x < 374);
  assert.equal(cars.length, 2);
  for (const car of cars) {
    assert.ok(world.colliders.some(c => c.kind === 'parked-car' &&
      c.x + c.w / 2 === car.x && c.y + c.h / 2 === car.y));
  }
  assert.ok(!world.colliders.some(c => c.y + c.h > 938 && c.y < 1316 && c.x < 253 && c.x + c.w > 233));
});
