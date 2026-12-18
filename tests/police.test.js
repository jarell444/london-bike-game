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
  assert.equal(car.x, 714);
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
