import test from 'node:test';
import assert from 'node:assert/strict';
import {phoneSave} from '../src/game/nokoff.js';

test('NOKOFF migrates missing settings and rejects invalid conversation states',()=>{
  const blank=phoneSave();
  assert.deepEqual(blank,{wall:0,ring:0,ping:0,chats:[0,0,0,0,0]});
  assert.deepEqual(phoneSave({wall:-1,ring:4,ping:'1',chats:['2',7,null]}),blank);
  const saved={wall:2,ring:1,ping:2,chats:[3,2,1,0,0]};
  assert.deepEqual(phoneSave(saved),saved);
});
