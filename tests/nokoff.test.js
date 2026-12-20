import test from 'node:test';
import assert from 'node:assert/strict';
import {phoneSave} from '../src/game/nokoff.js';

test('NOKOFF migrates missing settings and rejects invalid conversation states',()=>{
  const blank=phoneSave();
  assert.deepEqual(blank,{version:2,wall:0,ring:0,ping:0,chats:[0,0,0,0,0]});
  assert.deepEqual(phoneSave({version:2,wall:-1,ring:4,ping:'1',chats:['2',7,null]}),blank);
  const saved={version:2,wall:2,ring:1,ping:2,chats:[3,2,1,0,0]};
  assert.deepEqual(phoneSave(saved),saved);
});

test('only pre-Beta 22 history is completed and the latest choice survives',()=>{
  for(const last of [1,2,3]){
    const migrated=phoneSave({chats:[3,2,2,last,0]});
    assert.deepEqual(migrated.chats,[3,3,3,last,0]);
    migrated.chats[1]=2;
    assert.deepEqual(phoneSave(migrated),migrated);
  }
});
