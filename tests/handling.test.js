import test from 'node:test';
import assert from 'node:assert/strict';
import { BikePhysics } from '../src/game/physics.js';
import { World } from '../src/game/world.js';
import { SoundEngine } from '../src/engine/audio.js';

const road={resolveCircle:(x,y)=>({x,y}),isPavement:()=>false};
function turn(forward,side,drift=false) {
  const b=new BikePhysics();
  b.vx=forward;
  b.vy=side;
  b.update(1/60,{mag:1,x:drift?0:1,y:drift?1:0,drift},road);
  return b;
}
test('low-speed and gentle turns grip, sharp slides and intentional drifts still skid',()=>{
  assert.equal(turn(32,36).drifting,false);
  assert.equal(turn(105,24).drifting,false);
  assert.equal(turn(100,48).drifting,true);
  assert.equal(turn(52,0,true).drifting,true);
});
test('boost alone leaves no tyre marks',()=>{
  const world=new World({});
  const b=turn(110,0);
  b.boosting=true;
  world.spawnTyreEffects(b,1/60);
  assert.equal(world.skids.length,0);
  world.spawnTyreEffects(turn(100,48),1/60);
  assert.equal(world.skids.length,1);
});
test('background suspends both players, blocks unlock and keeps music preference',()=>{
  const audio=new SoundEngine(), calls=[];
  audio.started=true;
  audio.musicEnabled=false;
  audio.output={gain:{value:1}};
  audio.ctx={state:'suspended',async suspend(){calls.push('suspend')},async resume(){calls.push('resume')}};
  audio.announcement={pause(){calls.push('pause')},async play(){calls.push('play')}};
  audio.setBackground(true);
  audio.setBackground(true);
  audio.unlock();
  assert.equal(audio.output.gain.value,0);
  assert.deepEqual(calls,['pause','suspend']);
  audio.setBackground(false);
  assert.equal(audio.output.gain.value,1);
  assert.equal(audio.musicEnabled,false);
  assert.deepEqual(calls,['pause','suspend','play','resume']);
});
