import test from 'node:test';
import assert from 'node:assert/strict';
import { pickDestinations, routeSeconds } from '../src/game/destinations.js';
import { DeliveryManager, CLUCK_OFF_DOOR_OUTSIDE } from '../src/game/cluckoff.js';
import { LeroyHustleManager, LEROY_DOOR_OUTSIDE } from '../src/game/leroy.js';

test('distance bands use 15/30/55 odds independent of list order', () => {
  const spots = [6, 1, 3, 5, 2, 4].map(x => ({ x, y: 0 }));
  const counts = [0, 0, 0];
  for (let i = 0; i < 100; i++) {
    const [spot] = pickDestinations({ x: 0, y: 0 }, spots, 1, () => (i + 0.5) / 100);
    counts[Math.floor((spot.x - 1) / 2)]++;
  }
  assert.deepEqual(counts, [15, 30, 55]);
  assert.equal(spots.length, 6);
});

test('Cluck Off avoids consecutive repeats and budgets for distance', () => {
  const manager = new DeliveryManager();
  for (let i = 0; i < 100; i++) {
    const previous = manager.lastSpotId;
    const order = manager.startRandomOrder();
    assert.notEqual(order.spot.id, previous);
    assert.ok(order.timeLimit >= routeSeconds(CLUCK_OFF_DOOR_OUTSIDE, [order.spot]));
    manager.cancel();
  }
});

test('Leroy gives distinct stops and allows either collection order', () => {
  const manager = new LeroyHustleManager();
  for (let i = 0; i < 100; i++) {
    manager.startRandomHustle();
    const job = manager.active;
    const stops = job.stashes || job.drops;
    if (!stops) continue;
    assert.notEqual(stops[0].id, stops[1].id);
    if (job.stashes) {
      assert.ok(job.timeLimit >= 42);
      for (const route of [stops, [...stops].reverse()]) {
        assert.ok(job.timeLeft >= routeSeconds(LEROY_DOOR_OUTSIDE, route));
      }
    }
  }
});
