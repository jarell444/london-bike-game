import test from 'node:test';
import assert from 'node:assert/strict';
import { pickDestinations, routeSeconds } from '../src/game/destinations.js';
import { DeliveryManager, DELIVERY_SPOTS, CUSTOMER_LINES, customerMood } from '../src/game/cluckoff.js';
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
    assert.equal(order.timeLimit, order.spot.seconds);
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

test('delivery deadlines reflect the street routes and exclude the lock-up gap', () => {
  assert.deepEqual(Object.fromEntries(DELIVERY_SPOTS.filter(s=>!s.north).map(s => [s.id, s.seconds])), {
    pub: 8, books: 9, barbers: 9, launderette: 11, cafe: 12,
    bateson_4: 10, bateson_12: 11, bateson_20: 12, bateson_44: 15, bateson_62: 18,
    moorfields_a: 25, moorfields_b: 23, moorfields_c: 30, slopsburys: 27,
  });
});

test('customer mood follows time and food condition, with no repeats in the last three', () => {
  assert.equal(new Set(Object.values(CUSTOMER_LINES).flat()).size, 38);
  const manager = new DeliveryManager();
  for (const [condition, elapsed, mood] of [
    [100, 5, 'excellent'], [100, 9, 'good'], [90, 1, 'good'],
    [75, 4, 'poor'], [100, 10, 'poor'], [100, 14, 'terrible'], [35, 1, 'terrible'],
  ]) {
    const job = {condition, elapsed, timeLimit:10, timeLeft:Math.max(0,10-elapsed)};
    assert.equal(customerMood(job), mood);
    for (let i = 0; i < 10; i++) {
      const recent = [...manager.recentLines];
      const line = manager.customerReaction(job, 0);
      assert.ok(!recent.includes(line) && CUSTOMER_LINES[mood].includes(line));
    }
  }
});
