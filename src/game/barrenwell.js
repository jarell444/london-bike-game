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
  // Door centres follow the coloured stairwells in the four facade crops.
  const entrances=[],trees=[];
  for(const [i,x,y,offset] of [[0,-806,-1194,77],[1,-452,-1194,133],
    [2,-806,-854,105],[3,-452,-854,72]]) {
    block(x,y,210,126,'bwDitton'+i,'Top'+i,0,40,36);
    const door={x:x+offset,y:y+126,joinY:i<2?-940:-662};
    entrances.push(door);
    street(door.x-17,door.y,34,door.joinY-door.y,true);
    prop('Street0',i===0?-829:x+(i===1?182:19),y+141,26,15,true);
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
  }
  for(const [i,x,y] of [[0,-46,-950],[1,326,-950],[2,432,-950],[2,570,-947]])
    prop('Van'+i,x,y,79,36,true);
  for(const [i,x,y,w,h] of [[0,62,-963,22,30],[1,81,-954,22,19],[2,106,-968,17,16],
    [3,347,-977,14,12],[4,326,-976,19,16],[5,307,-977,15,11],
    [6,545,-976,20,18],[7,575,-976,20,18],[8,397,-964,29,18]])
    prop('Parcel'+i,x,y,w,h,i===0||i>=6);
  block(-88,-832,220,126,'bwWall5','Old4',5,30,8,[4,5]);
  block(272,-832,188,126,'bwShop3','Roof4',4,28,19,[6,11]);
  block(504,-832,106,126,'bwWall4','Old5',5,28,19);
  prop('Cargo',-8,-850,178,30,true);
  prop('Street1',567,-848,44,28,true);
  prop('Street7',493,-718,18,15,true);
  prop('Mark4',377,-685,28,17);
  prop('Paint2',69,-683,32,34);
  // Keep the apron, courier paths and entrances free of scenery.
  for (const [i,x,y,w,h] of [[0,130,-968,19,24],[1,380,-955,19,24],
    [2,-439,-181,17,16],[3,624,-402,24,20],[4,195,-972,9,12],
    [5,-365,-181,15,15],[4,-670,-403,9,12],[3,-215,-400,22,18]])
    prop('Work'+i,x,y,w,h);
  // Old Market Road
  const chicken={name:'Cluck Around',x:585,y:-397};
  const happySlapper={name:'Happy Slapper',keeper:'Ashraf',x:85,y:-397};
  for(const [x,w,face,roof,wall] of [
    [-814,210,'bwDepot3','Old2',2],[-444,194,'houseSemi','Old0',0],
    [-208,156,'houseSemi','Roof1',1],[4,152,'bwShop1','Roof2',0],
    [270,140,'houseSemi','Old1',3],[456,156,'bwShop0','Roof0',1]
  ]) {
    block(x,-518,w,108,face,roof,wall,34,40,[wall,wall+5]);
  }
  prop('Street8',32,-402,15,24);
  colliders.push({...rect(27,-398,10,8),kind:'postbox'});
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
  prop('Street10',-313,-99,32,18,true);
  prop('Street11',-313,-117,20,14);

  // Different garden widths and gaps, with a clear rear access route.
  for(const [i,x,y] of [[0,-924,-139],[1,-810,-126],[2,-291,-133],
    [3,-125,-141],[4,12,-125],[5,356,-137]]) {
    block(x,y,46,38,'bwYard'+i%3,'Shed'+i,1,12,8);
    if(i!==2)prop('Yard'+(6+i%3),x+72,y+18+i,30,24,true);
    if(i!==4)prop('Yard'+(3+i%3),x+44,y+56,48,14,true);
  }
  for(const [i,y] of [[4,-1180],[7,-1146],[8,-963],[6,-798],[5,-762],[4,-479],[8,-352]])
    prop('Green'+i,748,y,17,24);
  // Arms point over the kerb. The posts are decorative so riders can use the pavement.
  const posts=[];
  function post(x,y,led,dir=1){
    posts.push({x,y,led,dir});
    lights.push({x,y:y+dir*20,r:55,color:led?'189,232,255':'255,183,74',alpha:led ? .31 : .38});
  }
  for(const x of [-808,-627,-411,-249,17,157,289,588])post(x,-674,x>0);
  for(const x of [-740,-486,20,310,568])post(x,-1206,x>0,-1);
  for(const x of [-721,-385,128,484])post(x,-289,false,-1);
  // Set back from doorways and vehicle bays, with separate light pools.
  for(const x of [-785,-299,-91,125,356,528])post(x,-389,x===-785);
  for(const {x,y} of entrances.slice(0,2))post(x+32,y+42,false);
  for(const x of [-101,116,371,624])post(x,-964,true);
  post(448,-681,true);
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
  return {name:'Barrenwell',happySlapper,chicken,marks,trees,entrances,railway,posts,bounds:{minX:-964,maxX:876,minY:-1360,maxY:-88},
    connectBatesonSpur:true,roads,buildings,colliders,props,lights,
    surfaces:[rect(-118,-1218,770,556)],
    labels:[['GREY HILL RD',250,-1260],['DITTON ESTATE',-520,-940],
      ['BARRENWELL',286,-900],['OLD MARKET RD',20,-620],['SCABBY ARCHES',-150,-226]]
      .map(([s,x,y])=>[s,x,y,'#f4e6ca']),
    zoneAt(x,y) {
      if(x>738)return 'RIVER SCAM';
      if(y>-297)return 'SCABBY ARCHES';
      if(Math.hypot(x-chicken.x,y-chicken.y)<24)return 'CLUCK AROUND';
      if(Math.hypot(x-happySlapper.x,y-happySlapper.y)<24) return (happySlapper.name+' · '+happySlapper.keeper).toUpperCase();
      if(y>-675)return 'OLD MARKET ROAD';
      if(y<-1210)return 'GREY HILL ROAD';
      if(x<-204)return 'DITTON ESTATE';
      if(y>-855 && x>250 && x<480)return 'SPLASH AND DASH';
      return 'BARRENWELL';
    }};
}
export const BARRENWELL=makeBarrenwell();

// Fade by distance to the deck, independent of speed and travel direction.
export function spanOpacity(bike,mid,width) {
  if(!bike)return 1;
  const k=Math.max(0,Math.min(1,(118-Math.abs(bike.y+245))/65,
    (width/2+24-Math.abs(bike.x-mid))/30));
  return 1-.88*k*k*(3-2*k);
}

function drawPortal(ctx,t,mid,width) {
  const path=width===72;
  const r=path?22:42, h=path?25:18;
  // Cut the actual path/road width out of the wall, including its lane paint.
  ctx.save();
  ctx.beginPath();
  ctx.rect(mid-width/2,-227,width,37);
  ctx.moveTo(mid-r,-190);
  ctx.ellipse(mid,-195,r,h,0,Math.PI,2*Math.PI);
  ctx.lineTo(mid+r,-190);
  ctx.closePath();
  ctx.clip('evenodd');
  ctx.drawImage(t.bwWall1,mid-width/2,-227,width,37);
  ctx.beginPath();
  ctx.ellipse(mid,-195,r+3,h+3,0,Math.PI,2*Math.PI);
  ctx.strokeStyle='#553528';
  ctx.lineWidth=7;
  ctx.stroke();
  ctx.setLineDash([4,1]);
  ctx.strokeStyle=path?'#c18057':'#dfa743';
  ctx.lineWidth=4;
  ctx.stroke();
  ctx.restore();
  for(const side of [-1,1]){
    const u=mid+side*(r+7);
    ctx.drawImage(t.bwLight3,u-4,-204,8,9);
    const z=ctx.createRadialGradient(u,-199,1,u,-199,17);
    z.addColorStop(0,'#ffad3877');
    z.addColorStop(1,'#ffad3800');
    ctx.fillStyle=z;
    ctx.fillRect(u-17,-216,34,34);
  }
}

export function drawStreetPosts(ctx,t,view,posts) {
  function line(x,y,u,v,size,color){
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(u,v);
    ctx.strokeStyle=color;
    ctx.lineWidth=size;
    ctx.stroke();
  }
  for(const {x,y,led,dir} of posts){
    if(Math.abs(x-view.x)>ctx.canvas.width/2+72 || Math.abs(y-view.y)>ctx.canvas.height/2+72)continue;
    const u=Math.round(x+(x-view.x)*.077),v=Math.round(y-9+(y-view.y)*.08);
    line(x,y,x+10,y+12,5,'#11131b77');
    ctx.fillStyle='#15191a';
    ctx.beginPath();
    ctx.arc(x,y,4,0,Math.PI*2);
    ctx.fill();
    line(x,y,u,v,4,'#15191c');
    line(x-1,y,u-1,v,1.6,'#858683');
    line(u,v,u,v+12*dir,3,'#272828');
    line(u-1,v,u-1,v+12*dir,1,'#a6a49b');
    ctx.save();
    ctx.translate(u,v+10*dir);
    ctx.rotate(dir*Math.PI/2);
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(led?t.bwLampLed:t.bwLampAmber,-2,-4,21,8);
    ctx.restore();
  }
}

export function drawBarrenwell(ctx,world,view,over,bike) {
  if(!world.city.barrenwell || view.y-ctx.canvas.height/2>110)return;
  const t=world.t;
  ctx.save();
  if(over) {
    // The whole deck shares one offset. Shear every face back to its fixed foot.
    const dx=Math.round(Math.max(-12,Math.min(12,(210-view.x)*.016)));
    const height=Math.round(Math.max(13,Math.min(32,22+(view.y+245)*.075)));
    for(const [x,w,face] of world.city.barrenwell.railway) {
      const mid=x+w/2;
      ctx.save();
      if(!face)ctx.globalAlpha=spanOpacity(bike,mid,w);
      ctx.save();
      ctx.translate(dx,37-height);
      drawRailDeck(ctx,t,x,w,world.city.barrenwell.railway[0][0]);
      ctx.restore();
      ctx.translate(0,-190);
      ctx.transform(1,0,-dx/37,height/37,0,0);
      ctx.translate(0,190);
      if(face)ctx.drawImage(t[face],x,-227,w,37);
      else drawPortal(ctx,t,mid,w);
      ctx.restore();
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
  ctx.fillStyle='#c7a453';
  for(const x of [330,400])ctx.fillRect(x,-706,2,17);
  tile(t.bwGround3,-476,-578,1128,196);

  tile(t.bwGround5,188,-578,44,196);
  tile(t.bwGround5,188,-298,44,390);
  tile(t.riverWater,786,-1500,300,1370);
  ctx.save();
  ctx.translate(810,-130);
  ctx.rotate(-Math.PI/2);
  for(let i=0;i<1400;i+=320)ctx.drawImage(t.bwBank,0,0,t.bwBank.width,17,i,-60,320,36);
  ctx.restore();
  drawBankRail(ctx,view,786,-130,-1360);
  const visible=(x,y)=>Math.abs(view.x-x)<ctx.canvas.width/2+105 &&
    Math.abs(view.y-y)<ctx.canvas.height/2+55;
  for(const m of world.city.barrenwell.marks) {
    if(!visible(m.x,m.y))continue;
    ctx.fillStyle=m.colour;
    ctx.fillRect(m.x,m.y,m.w,m.h);
  }
  for(const [x,width,face] of world.city.barrenwell.railway){
    if(face || !visible(x+width/2,-245))continue;
    if(width===72)ctx.drawImage(t.bwPaint4,x+24,-168,24,19);
    const shade=ctx.createLinearGradient(0,-300,0,-183);
    shade.addColorStop(0,'#05081822');
    shade.addColorStop(.28,'#05081899');
    shade.addColorStop(.72,'#050818aa');
    shade.addColorStop(1,'#05081800');
    ctx.fillStyle=shade;
    ctx.fillRect(x,-300,width,117);
  }
  for(const {key,x,y,w,h,solid} of world.city.barrenwell.props) {
    if(!visible(x,y))continue;
    const left=Math.round(x-w/2),top=Math.round(y-h/2);
    if(solid) {
      ctx.fillStyle='#0a10174d';
      ctx.fillRect(left+3,top+4,w-1,h-2);
    }
    ctx.drawImage(t[key],left,top,w,h);
  }
  ctx.restore();
}

// Anchor the feet to the bank and project only the top of each upright.
function drawBankRail(ctx,view,x,start,end) {
  const half=ctx.canvas.height/2+32;
  if(Math.abs(x-view.x)>ctx.canvas.width/2+48 || view.y-half>start || view.y+half<end)return;
  const top=x+Math.round(7+(x-view.x)*.035);
  const lift=y=>y-3+Math.round((y-view.y)*.038);
  function line(a,b,c,d,width,color) {
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.beginPath();
    ctx.moveTo(a,b);
    ctx.lineTo(c,d);
    ctx.stroke();
  }
  line(x-1,start,x-1,end,5,'#4f5149');
  line(x-6,start,x-6,end,5,'#11151c50');
  for(let y=start;y>=end;y-=6) {
    if(Math.abs(y-view.y)>half)continue;
    const post=(start-y)%48===0;
    line(x,y,top,lift(y),post?4:1.5,'#10161c');
    if(post) {
      ctx.fillStyle='#0d1118';
      ctx.fillRect(top-3,lift(y)-3,6,6);
      ctx.fillStyle='#879398';
      ctx.fillRect(top-2,lift(y)-2,2,1);
    }
  }
  line(top,lift(start),top,lift(end),3,'#0b0f13');
  line(top-1,lift(start),top-1,lift(end),1,'#76838b');
}

// Keep the sleeper and girder spacing continuous even where a portal fades.
export function drawRailDeck(ctx,t,x,width,origin) {
  const end=x+width;
  while(x<end) {
    const offset=(x-origin)%96;
    const length=Math.min(end-x,96-offset);
    for(const y of [-300,-268,-236]) {
      const steel=y===-236;
      const img=steel?t.bwSteel0:t.bwTrack;
      ctx.drawImage(img,img.width*offset/96,0,img.width*length/96,img.height,
        x,y,length,steel?9:32);
    }
    x+=length;
  }
}

// Draw the existing sign and jambs on the facade, with the wash equipment
// recessed behind them. The building footprint remains solid.
export function drawWashBay(ctx,texture,width,height,ox) {
  const lip=Math.round(height*.34), left=24, right=width-left, depth=12;
  ctx.save();
  ctx.beginPath();
  ctx.rect(left,lip,right-left,height-lip);
  ctx.clip();
  // Undo the wall shear so the floor lines meet the painted apron.
  ctx.translate(0,height);
  ctx.transform(1,0,ox/height,1,0,0);
  ctx.fillStyle='#10151b';
  ctx.fillRect(-30,-height,width+60,height);
  ctx.drawImage(texture,34,37,212,54,left,-depth-height*.68,right-left,height*.68);
  ctx.fillStyle='#02081255';
  ctx.fillRect(0,-height,width,height);
  ctx.drawImage(texture,36,86,204,15,left,-depth,right-left,depth);
  const shade=ctx.createLinearGradient(0,-depth,0,0);
  shade.addColorStop(0,'#040812d9');
  shade.addColorStop(1,'#14283766');
  ctx.fillStyle=shade;
  ctx.fillRect(left,-depth,right-left,depth);
  ctx.fillStyle='#d4b14d';
  for(const x of [left+34,right-36])ctx.fillRect(x,-depth,2,depth);
  for(const x of [left,right]) {
    const side=x===left?1:-1;
    ctx.fillStyle='#101922';
    ctx.beginPath();
    ctx.moveTo(x,0);
    ctx.lineTo(x+side*11,-depth);
    ctx.lineTo(x+side*11+ox,-depth-height);
    ctx.lineTo(x+ox,-height);
    ctx.fill();
    const post=x+side*6-3;
    ctx.fillStyle='#222429';
    ctx.fillRect(post,-height,6,height);
    ctx.fillStyle='#eab544';
    for(let y=-height;y<-1;y+=7)ctx.fillRect(post,y,6,Math.min(3,-y));
  }
  ctx.restore();
  for(const x of [0,right])ctx.drawImage(texture,x?250:0,35,30,69,x,lip,left,height-lip);
  ctx.drawImage(texture,0,0,280,35,0,0,width,lip);
  ctx.fillStyle='#99edff';
  ctx.fillRect(left,lip,right-left,1);
}
