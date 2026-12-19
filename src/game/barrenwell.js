// Northern district. Ground decorations use centre coordinates. Collision and
// buildings use top-left coordinates, as in World.
function makeBarrenwell() {
  const buildings=[], roads=[], props=[], lights=[], colliders=[];
  const rect=(x,y,w,h)=>({x,y,w,h});
  const street=(x,y,w,h,path=false)=>roads.push({...rect(x,y,w,h),path});
  for(const y of [-1260,-620,-340]) street(-932,y-42,1668,84);
  street(-932,-1260,84,920);
  street(-202,-1260,84,640);
  street(-560,-620,84,542);
  street(652,-1260,84,1352);
  street(188,-936,44,1028,true);
  street(-540,-1218,44,556,true);
  street(-848,-962,646,44,true);
  street(750,-1260,36,978,true);
  colliders.push({...rect(786,-1360,160,1240),kind:'river-east-channel'});
  function block(x,y,w,h,face,roof,wall,height=34,lift=36,kit=[]) {
    buildings.push({...rect(x,y,w,h),southWall:face,roof:'bw'+roof,
      wall:'bwWall'+wall,height,facadeLift:lift,kit});
  }
  function prop(key,x,y,w,h,solid=false) {
    props.push({key:'bw'+key,x,y,w,h});
    if(solid) colliders.push({...rect(x-w*.42,y-h*.32,w*.84,h*.7),kind:'furniture'});
  }
  function lamp(x,y,i) {
    prop('Light'+i,x,y,14,9);
    lights.push({x,y,r:74,color:i===0||i===3?'255,184,85':'193,224,255',alpha:.23});
  }
  // Courtyard and cross paths
  for(const [i,x,y] of [[0,-806,-1164],[1,-452,-1164],[2,-806,-854],[3,-452,-854]]) {
    block(x,y,210,126,'flatsFacade','Roof'+(i%2?2:3),i,40,26,[i,6+i]);
    prop('Street0',x+22,y+142,30,17,true);
    prop('Green'+(i%3),x+192,y+158,54,50);
    lamp(x+100,y+136,0);
  }
  for(const [i,x,y] of [[0,-687,-987],[1,-777,-991],[2,-610,-985],[3,-340,-992],[4,-782,-905],[5,-400,-902]])
    prop('Park'+i,x,y,38,i===4?16:36,true);
  for(let i=0;i<6;i++) {
    prop('Green3',-789+i*104,-1196,76,16);
    prop('Green'+(i%3),-824+i*106,-1328,48,43);
  }
  // Loading court
  for(const [i,x] of [-86,154,398].entries()) {
    block(x,-1150,204,164,'bwDepot'+i,'Roof'+[5,4,2][i],5,38,46,[4+i,10]);
    prop('Van'+i,x+(i===1?116:66),-952,54,26,true);
    prop('Street'+(i+4),x+174,-967,29,22,true);
    lamp(x+90,-980,2);
    prop('Paint1',x+(i===1?144:148),-917,40,44);
  }
  block(-88,-832,220,126,'bwWall5','Old4',5,30,8,[4,5]);
  block(272,-832,188,126,'bwShop3','Roof4',4,36,46,[6,11]);
  block(504,-832,106,126,'bwWall4','Old5',5,28,6);
  prop('Cargo',-8,-865,178,30,true);
  prop('Street1',567,-859,44,28,true);
  prop('Street7',493,-718,18,15,true);
  prop('Mark4',377,-685,28,17);
  prop('Paint2',69,-683,32,34);
  // Old Market Road
  for(const [x,w,face,roof,wall] of [
    [-814,210,'bwDepot3','Old2',2],[-444,194,'houseSemi','Old0',0],
    [-208,156,'houseSemi','Roof1',1],[4,152,'bwShop1','Roof2',0],
    [270,140,'houseSemi','Old1',3],[456,156,'bwShop0','Roof0',1]
  ]) {
    block(x,-518,w,108,face,roof,wall,34,40,[wall,wall+5]);
    lamp(x+w/2,-403,3);
  }
  prop('Street8',32,-397,11,18,true);
  prop('Street9',-328,-566,57,20,true);
  prop('Paint0',-328,-598,52,34);
  prop('Street2',602,-398,19,13);
  prop('Mark9',576,-397,14,10);
  prop('Street6',112,-552,18,15,true);
  prop('Paint3',210,-340,42,44);
  prop('Paint4',210,-472,26,20);
  prop('Paint5',674,-733,14,32);
  // Railway piers leave three distinct clear spans.
  for(const [x,w,face] of [[-964,390,2],[-462,190,3],[-272,180,2],[-92,266,3],[246,392,2],[750,36,2]])
    block(x,-266,w,76,x===-462?'bwShop2':'bwArch'+face,'Roof2',1,24,31);
  for(const x of [-518,210,694]) lamp(x,-174,3);
  prop('Street10',-324,-173,32,18,true);
  prop('Street11',-357,-174,20,14);
  prop('Street3',-28,-170,42,24,true);
  // Back gardens
  for(const [i,x] of [-916,-780,-296,-154,8,316].entries()) {
    block(x,-132,46,38,'bwYard'+i%3,'Shed'+i,1,12,8);
    prop('Yard'+(6+i%3),x+76,-112,31,26,true);
    prop('Yard'+(3+i%3),x+78,-75,48,14,true);
  }
  for(let i=0;i<11;i++) {
    prop('Mark'+(i===5?0:i),-800+i*128,-648,16,14);
    prop('Green'+(4+i%5),746,-1180+i*85,17,24);
    lamp(-812+i*128,-674,i%2);
  }
  lamp(368,-700,4);
  lamp(522,-982,5);
  const marks=[];
  // Draw each edge only where the other roads leave it exposed.
  const streets=roads.filter(r=>!r.path);
  for(const r of streets) {
    const horiz=r.w>r.h;
    const length=horiz?r.w:r.h;
    for(const offset of [-1,42,85]) {
      const colour=offset===42?'#bdb9ad88':'#b4a999';
      const step=offset===42?30:6;
      for(let i=0;i<length;i+=step) {
        const x=r.x+(horiz?i:offset),y=r.y+(horiz?offset:i);
        if(streets.some(s=>s!==r && x>=s.x && x<s.x+s.w && y>=s.y && y<s.y+s.h))continue;
        const n=Math.min(length-i,step===30?13:5);
        marks.push({colour,x,y,w:horiz?n:2,h:horiz?2:n});
      }
    }
  }
  return {name:'Barrenwell',marks,bounds:{minX:-964,maxX:876,minY:-1360,maxY:-88},
    connectBatesonSpur:true,roads,buildings,colliders,props,lights,
    surfaces:[rect(-118,-1218,770,556)],
    labels:[['GREY HILL RD',250,-1260],['DITTON ESTATE',-520,-940],
      ['BARRENWELL',286,-900],['OLD MARKET RD',20,-620],['SCABBY ARCHES',-150,-226]]
      .map(([s,x,y])=>[s,x,y,'#f4e6ca']),
    zoneAt(x,y) {
      if(x>738)return 'RIVER SCAM';
      if(y>-297)return 'SCABBY ARCHES';
      if(y>-675)return 'OLD MARKET ROAD';
      if(y<-1210)return 'GREY HILL ROAD';
      if(x<-204)return 'DITTON ESTATE';
      if(y>-855 && x>250 && x<480)return 'SPLASH AND DASH';
      return 'BARRENWELL';
    }};
}
export const BARRENWELL=makeBarrenwell();

export function drawBarrenwell(ctx,world,view,over,bike) {
  if(!world.city.barrenwell || view.y-ctx.canvas.height/2>110)return;
  const t=world.t;
  ctx.save();
  if(over) {
    // Fade only the span occupied by the rider.
    for(const [x,w] of [[-964,390],[-574,112],[-462,636],[174,72],[246,392],[638,112],[750,36]]) {
      const bridge=w===112||w===72;
      ctx.globalAlpha=bridge && bike && bike.x>x-12 && bike.x<x+w+12 && Math.abs(bike.y+230)<84 ? .22 : 1;
      for(let i=0;i<w;i+=180) {
        const width=Math.min(180,w-i);
        for(const y of [-295,-260])ctx.drawImage(bridge?t.bwBridge:t.bwTrack,x+i,y,width,35);
      }
      if(bridge)ctx.drawImage(w===72?t.bwArch1:t.bwArch0,x,-226,w,36);
    }
    ctx.restore();
    return;
  }
  const tile=(img,...box)=>{
    world.northTiles ??= new Map();
    if(!world.northTiles.has(img))world.northTiles.set(img,ctx.createPattern(img,'repeat'));
    ctx.fillStyle=world.northTiles.get(img);
    ctx.fillRect(...box);
  };
  tile(t.parkGrass,-848,-1218,646,556);
  tile(t.bwGround4,-848,-962,646,44);
  tile(t.bwGround4,-540,-1218,44,556);
  tile(t.bwGround2,-118,-1218,770,556);
  tile(t.bwGround3,-476,-578,1128,196);
  tile(t.bwGround5,188,-936,44,274);
  tile(t.bwGround5,188,-578,44,196);
  tile(t.bwGround5,188,-298,44,390);
  tile(t.bwGround0,-118,-903,250,58);
  tile(t.bwGround1,488,-903,164,58);
  tile(t.riverWater,796,-1500,300,1370);
  ctx.save();
  ctx.translate(810,-130);
  ctx.rotate(-Math.PI/2);
  for(let i=0;i<1400;i+=320)ctx.drawImage(t.bwBank,i,-60,320,60);
  ctx.restore();
  const visible=(x,y)=>Math.abs(view.x-x)<ctx.canvas.width/2+105 &&
    Math.abs(view.y-y)<ctx.canvas.height/2+55;
  for(const m of world.city.barrenwell.marks) {
    if(!visible(m.x,m.y))continue;
    ctx.fillStyle=m.colour;
    ctx.fillRect(m.x,m.y,m.w,m.h);
  }
  for(const {key,x,y,w,h} of world.city.barrenwell.props)
    if(visible(x,y))ctx.drawImage(t[key],Math.round(x-w/2),Math.round(y-h/2),w,h);
  ctx.restore();
}
