import { spanOpacity, drawRailDeck } from '../src/game/barrenwell.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CITY, createCity, mapProjection, clampCamera } from '../src/game/city.js';
import { World } from '../src/game/world.js';
import { MinimapRenderer } from '../src/game/minimap.js';

// Synthetic fixture only. No future district geometry is shipped with the game.
const north={
  name:'Test district', bounds:{minX:-964,maxX:876,minY:-1090,maxY:-88},
  connectBatesonSpur:true,
  roads:[{x:-560,y:-900,w:84,h:822}],
  buildings:[{x:-450,y:-680,w:110,h:100,height:30}],
  labels:[['TEST',-518,-540,'white']]
};

test('existing bounds, surface types and camera framing stay unchanged',()=>{
  const CITY=createCity(),w=new World({},CITY);
  assert.deepEqual([w.width,w.height],[1840,1520]);
  assert.deepEqual(CITY.mapBounds,{minX:-990,maxX:920,minY:-125,maxY:1450});
  assert.ok(w.colliders.some(b=>b.kind==='barrier-north'));
  for(const [x,y] of [[-518,-60],[-120,445],[112,144],[260,1200],[-890,697],[500,1360]])
    assert.equal(w.isPavement(x,y),false);
  for(const [x,y] of [[380,245],[-425,350],[120,205]]) assert.ok(w.isPavement(x,y));
  const camera={x:-1200,y:-1200};
  clampCamera(camera,{width:800,height:360},CITY.bounds);
  assert.deepEqual(camera,{x:-596,y:64});
  clampCamera(camera,{width:2200,height:1800},CITY.bounds);
  assert.deepEqual(camera,{x:-44,y:672});
});

test('a northern district updates collision, road surface, sightlines, camera and names together',()=>{
  const city=createCity([north]),w=new World({},city);
  assert.equal(w.getZoneName(-518,-640),'TEST DISTRICT');
  assert.equal(w.getZoneName(380,275),'STATION CUT-THROUGH');
  assert.ok(!city.northClosed && !w.colliders.some(b=>b.kind==='barrier-north'));
  for(let y=0;y>=-810;y-=5){
    assert.equal(w.isPavement(-518,y),false);
    assert.equal(w.resolveCircle(-518,y,9).y,y);
  }
  assert.ok(w.resolveCircle(-455,-650,9).collided);
  assert.ok(!w.hasLineOfSight(-518,-650,-320,-650));
  assert.ok(w.buildings.includes(north.buildings[0]));
  assert.ok(city.footprints.includes(north.buildings[0]));
  assert.ok(city.paint.some(([x,y])=>x===-560 && y===-900));
  const view={x:0,y:-1800};
  clampCamera(view,{width:800,height:360},city.bounds);
  assert.equal(view.y,-938);
  assert.throws(()=>createCity([{...north,roads:[]}]),/connection/);
  assert.ok(createCity().northClosed);
});

test('expanded full map projects northern pins and local radar stays centred',()=>{
  const city=createCity([north]);
  const calls=[];
  const ctx=new Proxy({},{get:(_,key)=>(...args)=>calls.push([key,...args])});
  const canvas={width:440,height:300,getContext:()=>ctx};
  const renderer=new MinimapRenderer(canvas,canvas,{},city);
  const pin={x:-518,y:-640,slot:0};
  renderer.render({riderX:pin.x,riderY:pin.y,riderAngle:0,pins:[pin]},0,true);
  const {sx,sy,unproject}=mapProjection(440,300,city.mapBounds);
  const back=unproject(sx(pin.x),sy(pin.y));
  assert.ok(Math.hypot(back.x-pin.x,back.y-pin.y)<1e-8);
  assert.deepEqual(renderer.hits,[{x:Math.round(sx(pin.x)),y:Math.round(sy(pin.y))-12,pin}]);
  assert.ok(calls.some(([op,x,y])=>op==='translate' && Math.hypot(x-220,y-150)<1e-7));
  assert.ok(calls.some(([op,text])=>op==='fillText' && text==='TEST'));
});

test('Barrenwell opens both road bridges and the station passage',()=>{
  const world=new World({});
  assert.equal(CITY.northClosed,false);
  assert.equal(world.getZoneName(-518,-940),'DITTON ESTATE');
  assert.equal(world.getZoneName(0,-1260),'GREY HILL ROAD');
  assert.equal(world.getZoneName(0,-620),'OLD MARKET ROAD');
  for(const [x,end] of [[-518,-1210],[210,-932],[694,-1260],[766,-1240]]) {
    for(let y=x===766?-282:110;y>=end;y-=4) {
      assert.ok(!world.resolveCircle(x,y,10).collided, x+','+y);
    }
  }
  assert.ok(world.resolveCircle(805,-530,10).collided);
  assert.ok(world.hasLineOfSight(210,90,210,-280));
  assert.ok(!world.hasLineOfSight(250,90,250,-280));
  assert.ok(world.isPavement(-230,416) && world.isPavement(-230,484));
});

test('Ditton paths reach all four doors with room to approach off-centre',()=>{
  const world=new World({});
  const {entrances}=CITY.barrenwell;
  assert.equal(entrances.length,4);
  for(const {x,y,joinY} of entrances){
    assert.ok(CITY.roads.some(r=>r.path && r.x===x-17 && r.y===y && r.w===34 && r.h===joinY-y));
    assert.ok(world.resolveCircle(x,y,9).collided);
    for(let py=y+10;py<=joinY;py++)
      for(const dx of [-8,0,8])
        assert.ok(!world.resolveCircle(x+dx,py,9).collided, [x+dx,py].join(','));
  }
});

test('railway spans meet, and only openings permit passage',()=>{
  const world=new World({});
  let edge=-964;
  for(const [x,w,face] of CITY.barrenwell.railway){
    assert.equal(x,edge);
    edge+=w;
    assert.equal(world.resolveCircle(x+w/2,-228,9).collided,!!face);
  }
  assert.equal(edge,786);
  assert.ok(!world.buildings.some(b=>b.railPier));
});

test('arch fades are gradual, symmetric and local to the occupied span',()=>{
  const world=new World({});
  const gaps=CITY.barrenwell.railway.filter(([, ,face])=>!face);
  assert.equal(gaps.length,3);
  for(const [left,width] of gaps){
    const x=left+width/2;
    let previous=1;
    for(let distance=130;distance>=0;distance--){
      const bike={x,y:-245+distance};
      const opacity=spanOpacity(bike,x,width);
      assert.equal(opacity,spanOpacity({x,y:-245-distance},x,width));
      assert.ok(opacity<=previous && previous-opacity<.025);
      previous=opacity;
      for(const [a,w] of gaps)if(a!==left)assert.equal(spanOpacity(bike,a+w/2,w),1);
    }
    assert.ok(previous<.15);
    for(const offset of width===72?[-11,0,11]:[-30,0,30]){
      for(let y=-307;y<=-175;y++)assert.ok(!world.resolveCircle(x+offset,y,9).collided);
    }
  }
});

test('lamp bases, former couch and postbox bypass stay rideable',()=>{
  const world=new World({});
  const {posts,props}=CITY.barrenwell;
  assert.ok(posts.some(p=>p.led)&&posts.some(p=>!p.led));
  for(const {x,y} of [...posts,{x:-28,y:-170}])
    assert.ok(!world.resolveCircle(x,y,9).collided,[x,y].join(','));
  assert.ok(!props.some(p=>p.key==='bwStreet3'));
  assert.ok(world.resolveCircle(32,-394,4).collided);
  for(let x=12;x<53;x++)assert.ok(!world.resolveCircle(x,-380,9).collided);
});

test('rails and steel keep their tile position through all three crossings',()=>{
  const railway=CITY.barrenwell.railway;
  const origin=railway[0][0];
  const textures={bwTrack:{width:420,height:52},bwSteel0:{width:240,height:22}};
  const next=new Map([[-300,origin],[-268,origin],[-236,origin]]);
  const ctx={drawImage(img,sx,sy,sw,sh,x,y,w,h){
    assert.equal(img,y===-236?textures.bwSteel0:textures.bwTrack);
    assert.equal(x,next.get(y));
    assert.equal(sx,img.width*((x-origin)%96)/96);
    assert.equal(sw,img.width*w/96);
    assert.ok(w>0 && sx+sw<=img.width);
    next.set(y,x+w);
  }};
  for(const [x,w] of railway)drawRailDeck(ctx,textures,x,w,origin);
  for(const x of next.values())assert.equal(x,786);
});

test('Barrenwell replaces flat lamps and keeps the marked car wash approach open',()=>{
  const {posts,props,buildings}=CITY.barrenwell;
  assert.equal(posts.length,30);
  for (const a of posts) for (const b of posts) if (a!==b) assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=100);
  assert.ok(!props.some(p=>p.key.startsWith('bwLight')));
  const wash=buildings.find(b=>b.southWall==='bwShop3');
  const neighbour=buildings.find(b=>b.x===504 && b.y===wash.y);
  assert.equal(wash.height,neighbour.height);
  assert.equal(wash.facadeLift,neighbour.facadeLift);
  assert.ok(!posts.some(p=>p.x>=330 && p.x<=402 && p.y>=-706 && p.y<-662));
  const world=new World({});
  assert.ok(world.resolveCircle(366,-706,9).collided);
  assert.ok(!world.resolveCircle(366,-690,9).collided);
});
