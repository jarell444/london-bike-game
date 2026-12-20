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
    props.push({solid,key:'bw'+key,x,y,w,h});
    if(solid) colliders.push({...rect(x-w*.42,y-h*.32,w*.84,h*.7),kind:'furniture'});
  }
  function lamp(x,y,i) {
    prop('Light'+i,x,y,14,9);
    lights.push({x,y,r:74,color:i===0||i===3?'255,184,85':'193,224,255',alpha:.23});
  }
  // Door centres follow the coloured stairwells in the four facade crops.
  const entrances=[],trees=[];
  for(const [i,x,y,offset] of [[0,-806,-1194,77],[1,-452,-1194,133],
    [2,-806,-854,105],[3,-452,-854,72]]) {
    block(x,y,210,126,'bwDitton'+i,'Top'+i,0,40,36);
    const door={x:x+offset,y:y+126,joinY:i<2?-940:-662};
    entrances.push(door);
    street(door.x-17,door.y,34,door.joinY-door.y,true);
    prop('Street0',i===0?-829:x+(i===1?182:19),y+141,26,15,true);
    lamp(door.x+23,door.y+4,3);
  }
  for(const [x,y,r] of [[-822,-1000,19],[-566,-1017,18],[-237,-980,21],
    [-708,-885,24],[-321,-888,19],[-826,-698,16],[-272,-695,20],
    [-810,-1324,20],[-677,-1322,16],[-618,-1330,22],[-320,-1321,21]])
    trees.push({x,y,r});
  for(const [i,x,y,w,h] of [[0,-668,-1017,38,38],[1,-779,-1014,41,36],
    [2,-615,-1016,22,47],[3,-399,-1040,19,21],[4,-756,-900,38,16],[5,-405,-897,39,35]])
    prop('Park'+i,x,y,w,h,true);
  // A continuous loading apron with a clear, marked route through the middle.
  for(const [i,x] of [-86,154,398].entries()) {
    block(x,-1150,204,164,'bwDepot'+i,'Roof'+[5,4,2][i],5,38,46,[4+i,10]);
    lamp(x+90,-989,2);
  }
  for(const [i,x,y] of [[0,-35,-942],[1,294,-920],[2,455,-951],[2,553,-926]])
    prop('Van'+i,x,y,79,36,true);
  for(const [i,x,y,w,h] of [[0,43,-963,22,30],[1,65,-954,22,19],[2,91,-968,17,16],
    [3,159,-950,15,13],[4,172,-971,22,21],[5,143,-969,15,11],
    [6,549,-968,26,26],[7,581,-968,26,26],[8,397,-964,29,18]])
    prop('Parcel'+i,x,y,w,h,i===0||i>=6);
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
  for(const [i,x,y,size] of [[1,104,-388,13],[0,114,-399,9],[2,148,-391,8],
    [3,462,-397,9],[4,553,-399,14],[7,565,-395,9],[6,399,-389,7],
    [5,592,-400,11],[8,607,-399,17],[6,-361,-557,7],[0,-299,-564,8]])
    prop('Litter'+i,x,y,size,size);
  prop('Street6',112,-552,18,15,true);
  prop('Paint3',210,-340,42,44);
  prop('Paint4',210,-472,26,20);
  prop('Paint5',674,-733,14,32);
  // One span table drives collision, map footprints, walls and track rendering.
  const railway=[
    [-964,390,'bwArch2'],[-574,112],[-462,190,'bwShop2'],[-272,180,'bwSteel1'],
    [-92,266,'bwArch3'],[174,72],[246,172,'bwSteel2'],[418,220,'bwArch2'],
    [638,112],[750,36,'bwArch2']
  ];
  for(const [x,w,face] of railway) {
    if(face) buildings.push({...rect(x,-266,w,76),railPier:true});
    else lights.push({x:x+w/2,y:-195,r:56,color:'255,184,85',alpha:.23});
  }
  prop('Street10',-324,-173,32,18,true);
  prop('Street11',-357,-174,20,14);
  prop('Street3',-28,-170,42,24,true);
  // Different garden widths and gaps, with a clear rear access route.
  for(const [i,x,y] of [[0,-924,-139],[1,-810,-126],[2,-291,-133],
    [3,-125,-141],[4,12,-125],[5,356,-137]]) {
    block(x,y,46,38,'bwYard'+i%3,'Shed'+i,1,12,8);
    if(i!==2)prop('Yard'+(6+i%3),x+72,y+18+i,30,24,true);
    if(i!==4)prop('Yard'+(3+i%3),x+44,y+56,48,14,true);
  }
  for(const [i,y] of [[4,-1180],[7,-1146],[8,-963],[6,-798],[5,-762],[4,-479],[8,-352]])
    prop('Green'+i,748,y,17,24);
  for(const x of [-808,-627,-411,-249,17,157,357,588])lamp(x,-674,x<0?0:1);
  lamp(368,-700,4);
  lamp(589,-989,5);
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
  return {name:'Barrenwell',marks,trees,entrances,railway,bounds:{minX:-964,maxX:876,minY:-1360,maxY:-88},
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
    // Use a single fixed extrusion for the continuous viaduct. No per-block parallax.
    for(const [x,w,face] of world.city.barrenwell.railway) {
      ctx.globalAlpha=!face && bike && bike.x>x-12 && bike.x<x+w+12 &&
        Math.abs(bike.y+230)<84 ? .22 : 1;
      for(let i=0;i<w;i+=96) {
        const width=Math.min(96,w-i);
        for(const y of [-300,-268]) {
          const img=face?t.bwTrack:t.bwBridge;
          ctx.drawImage(img,0,0,img.width*width/96,img.height,x+i,y,width,32);
        }
        ctx.drawImage(t.bwSteel0,x+i,-236,width,9);
      }
      ctx.drawImage(face?t[face]:w===72?t.bwArch1:t.bwArch0,x,-227,w,37);
      if(!face&&w===112)ctx.drawImage(t.bwSteel3,x,-227,w,5);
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
  for(const {x,y,joinY} of world.city.barrenwell.entrances)
    tile(t.bwGround4,x-17,y,34,joinY-y);
  for(const [x,width] of [[-808,59],[-708,117]]) {
    ctx.drawImage(t.bwRubber,x,-1050,width,74);
    ctx.fillStyle='#27303855';
    ctx.fillRect(x,-1050,width,74);
  }
  ctx.drawImage(t.bwCourt,-456,-1056,114,86);
  tile(t.bwYardSlab,-118,-1218,770,556);
  ctx.globalAlpha=.45;
  ctx.drawImage(t.bwPatch,275,-894,78,60);
  ctx.globalAlpha=1;
  ctx.fillStyle='#f7ecd59c';
  for(let y=-980;y<-662;y+=18)
    for(const x of [188,230])ctx.fillRect(x,y,2,11);
  tile(t.bwGround3,-476,-578,1128,196);

  tile(t.bwGround5,188,-578,44,196);
  tile(t.bwGround5,188,-298,44,390);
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
  for(const {key,x,y,w,h,solid} of world.city.barrenwell.props) {
    if(!visible(x,y))continue;
    const left=Math.round(x-w/2),top=Math.round(y-h/2);
    if(solid) {
      ctx.fillStyle='#0a10174d';
      ctx.fillRect(left+3,top+4,w-1,h-2);
    }
    if(key.startsWith('bwLight')) {
      ctx.fillStyle='#222a30';
      ctx.fillRect(x-2,y,4,10);
      ctx.fillStyle='#85898a';
      ctx.fillRect(x-1,y,1,9);
    }
    ctx.drawImage(t[key],left,top,w,h);
  }
  ctx.restore();
}
