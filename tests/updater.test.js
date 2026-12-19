import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('Android release selection handles unordered double-digit betas and invalid assets',t=>{
  if (spawnSync('javac',['-version']).error?.code==='ENOENT') return t.skip('Requires JDK 17');
  const dir=mkdtempSync(join(tmpdir(),'sg-catalog-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const compile=spawnSync('javac',['-d',dir,'app/src/main/java/game/londonbike/ridetest/ReleaseCatalog.java',
    'tests/ReleaseCatalogTest.java'],{encoding:'utf8'});
  assert.equal(compile.status,0,compile.stderr);
  const result=spawnSync('java',['-ea','-cp',dir,'game.londonbike.ridetest.ReleaseCatalogTest'],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
});
