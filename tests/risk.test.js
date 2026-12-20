import assert from 'node:assert/strict';
import test from 'node:test';
import { DeliveryManager } from '../src/game/cluckoff.js';
import { LockupInterior } from '../src/game/garage.js';
import { PoliceManager } from '../src/game/police.js';
import { LeroyHustleManager } from '../src/game/leroy.js';

test('one penalty per impact burst, wrecked food cancels and new food resets', () => {
  const d = new DeliveryManager();
  d.startRandomOrder();
  assert.equal(d.damageFood(.3), null);
  for (const [impact, condition] of [[.4,90],[.7,65],[1,25],[1,0]]) {
    assert.equal(d.damageFood(impact).condition, condition);
    assert.equal(d.damageFood(1), null);
    d.update(1);
  }
  assert.equal(d.active, null);
  assert.equal(d.completeDelivery(), null);
  assert.equal(d.startRandomOrder().condition, 100);
});

test('condition scales earnings, late deliveries lose tip and half the base', () => {
  const d = new DeliveryManager();
  for (const [timeLeft, condition, expected] of [[10,65,65],[0,100,40],[0,50,20]]) {
    Object.assign(d.startRandomOrder(), {basePay:80, maxTip:40, timeLeft, timeLimit:20, condition});
    const result = d.completeDelivery();
    assert.equal(result.total, expected);
    assert.equal(result.tip, timeLeft ? 13 : 0);
  }
});

test('walk from lock-up entrance to centre of wardrobe pad', () => {
  const room = new LockupInterior({});
  room.enter();
  for (const [x,y] of [[304,120],[166,120],[166,92],[112,92]]) {
    const dx = x - room.player.x, dy = y - room.player.y;
    const steps = Math.hypot(dx, dy);
    for (let i = 0; i < steps; i++) room.update(1/78,{x:dx/steps,y:dy/steps,mag:1});
    assert.deepEqual([room.player.x,room.player.y],[x,y]);
  }
  assert.equal(room.getActivePrompt().id,'wardrobe');
});

test('witnessed handover keeps the job, pay and speed bonus with a different reaction', () => {
  for (const [elapsed, bonus] of [[21,40],[22,20],[34,0]]) {
    const h = new LeroyHustleManager();
    h.active = {type:'bag_run', stage:'work', basePay:190, elapsed, drops:[{x:0,y:0}]};
    h.triggerAction({x:0,y:0,speed:0},{onCrime:()=>true,onBanner(){},onToast(){},onObjective(){}});
    assert.equal(h.active.stage,'return');
    const payout = h.buildReturnPayout();
    assert.equal(payout.total,190+bonus);
    assert.match(payout.script[0].text,/Old Bill/);
  }
});

test('witness requires sight, sets two stars and preserves existing higher heat', () => {
  const p = new PoliceManager({hasLineOfSight:()=>false});
  const report = () => p.reportCrime('HANDOVER',2,true,{x:390,y:78},{enabled:true,handover:true});
  assert.equal(report(),false);
  assert.equal(p.heat,0);
  p.world.hasLineOfSight = () => true;
  for (const level of [0,1,2,3]) {
    p.heat = level;
    p.crimeCooldown = 0;
    assert.equal(report(),true);
    assert.equal(p.heat,Math.max(level,2));
  }
});
