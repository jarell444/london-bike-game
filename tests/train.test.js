import test from 'node:test';
import assert from 'node:assert/strict';
import { playTrain } from '../src/game/train.js';

test('train handles an initial frame timestamp before the click and exits once', () => {
  const nodes = {};
  const context = new Proxy({}, { get: () => () => {} });
  globalThis.document = { getElementById: id => nodes[id] = {
    style: {}, querySelector: () => ({ getContext: () => context })
  }};
  globalThis.Audio = class { pause() {} };
  globalThis.Path2D = class {};
  globalThis.EMBEDDED_ASSETS = {};
  let frame, completed = 0;
  globalThis.requestAnimationFrame = fn => { frame = fn; };
  globalThis.cancelAnimationFrame = () => { frame = null; };
  playTrain({unlock() {}}, () => completed++);
  frame(0);
  assert.match(nodes['train-text'].textContent, /Liverpool/);
  for (let ms = 100; frame && ms <= 25100; ms += 100) frame(ms);
  assert.equal(completed, 1);
  assert.equal(nodes.train.hidden, true);
  assert.equal(nodes['skip-train'].onclick, null);
});
