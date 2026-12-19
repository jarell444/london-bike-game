import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rideTotals, availablePins, replayCheckpoint, completedChapters} from '../src/game/progress.js';

test('pins require a finished introduction and an available job',()=>{
  const save={salboStage:'done'};
  assert.equal(availablePins(save,false).length,0);
  save.mapIntro=true;
  assert.equal(availablePins(save,true).length,0);
  assert.equal(availablePins(save,false).length,2);
  assert.deepEqual(availablePins(save,false,[{completed:true},{available:()=>false}]),[]);
  save.salboStage='return';
  assert.equal(availablePins(save,false).length,0);
});

test('replay checkpoints cannot mutate the original inventory or stats',()=>{
  const save={wallet:500,bag:{meal:1},stats:rideTotals(),salboStage:'done',mapIntro:true};
  for(const chapter of [1,2,3]){
    const copy=replayCheckpoint(save,chapter);
    assert.equal(completedChapters(copy),chapter-1);
    copy.bag.meal=0;
    copy.stats.earned+=450;
    assert.equal(save.bag.meal,1);
    assert.equal(save.stats.earned,0);
    assert.equal(completedChapters(save),3);
  }
});
