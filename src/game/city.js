import { BARRENWELL } from './barrenwell.js';
// The eastern branch ends at the south bank of the River Scam.
export const EAST_TERRACES = [
  { x: 748, y: 92, w: 66, h: 456, count: 4 },
  { x: 748, y: 728, w: 136, h: 720, count: 6 },
];

export const FUEL_CANOPY_Y = 990;
const baseRoads = [
  { x: -936, y: 92, w: 1672, h: 104 },   // Baitman Street (extended west) + Sodden Green High St
  { x: -936, y: 92, w: 92, h: 1312, tint: [-936,196,92,1208] },    // Western Ring Road + West Link Bridge
  { x: -560, y: -78, w: 84, h: 170, paint: [-560,-88,84,180] },    // Baitman North WIP Spur
  { x: -692, y: 196, w: 84, h: 284 },    // Baitman Park West Rd
  { x: -332, y: 196, w: 84, h: 284 },    // Baitman Park East Rd
  { x: -692, y: 408, w: 444, h: 72 },    // Baitman Park South Rd
  { x: -248, y: 424, w: 230, h: 56 },    // Baitman Cul-de-Sac
  { x: 24, y: 92, w: 84, h: 1312, tint: [24,196,84,1208] },      // West Lane + West Bridge + Estate Spine Rd
  { x: 652, y: 92, w: 84, h: 1312, tint: [652,196,84,1208] },     // East Lane + East Bridge + East Wharf Rd
  { x: 24, y: 368, w: 712, h: 76 },      // Mews Backstreet
  { x: 356, y: 196, w: 48, h: 172, path: true },     // Station Cut-Through Alley
  { x: -936, y: 726, w: 1672, h: 92 },   // South Embankment Rd & Riverside Way
  { x: -936, y: 1320, w: 1672, h: 84 },  // South Ring Road
];

const baseFootprints = [
  ...EAST_TERRACES,
  { x: 68, y: -48, w: 120, h: 112 },
  { x: 232, y: -48, w: 264, h: 112 },
  { x: 496, y: -48, w: 144, h: 112 },
  { x: 122, y: 214, w: 222, h: 136 },
  { x: 416, y: 214, w: 222, h: 136 },
  { x: 120, y: 458, w: 520, h: 86 },
  { x: -948, y: -48, w: 374, h: 112 },
  { x: -464, y: -48, w: 532, h: 112 },
  { x: -822, y: 206, w: 94, h: 340 },
  { x: -234, y: 214, w: 244, h: 112 },
  { x: -184, y: 344, w: 130, h: 76 },
  { x: -728, y: 492, w: 730, h: 56 },
  // Moorfields Estate 4 Council Flat Blocks
  { x: -796, y: 856, w: 322, h: 136 },
  { x: -346, y: 856, w: 322, h: 136 },
  { x: -796, y: 1126, w: 322, h: 136 },
  { x: -346, y: 1126, w: 322, h: 136 },
  // Bossman Fuels Kiosk
  { x: 158, y: 846, w: 178, h: 92 },
];

function baseZone(x, y) {
  // River Bridges (y: 548..726)
  if (y >= 548 && y <= 726) {
    if (x < -750) return 'WEST LINK BRIDGE';
    if (x < 300) return 'WEST BRIDGE';
    return 'EAST BRIDGE';
  }
  // South of the River (Moorfields Estate & South Wharf!)
  if (y > 726) {
    if (x < -836) return 'WESTERN RING RD';
    if (y < 824) return x < 108 ? 'SOUTH EMBANKMENT' : 'RIVERSIDE WAY';
    if (y > 1314) return 'SOUTH RING RD';
    if (x < 24) {
      if (x > -340 && y > 1230) return 'MOORFIELDS · SLOPSBURYS';
      return 'MOORFIELDS ESTATE';
    }
    if (x <= 112) return 'ESTATE SPINE RD';
    if (x < 378) return 'BOSSMAN FUELS 24H';
    if (x <= 646) {
      if (x >= 510 && y <= 968) return 'CRYSTAL KEBAB';
      return 'SOUTH WHARF CAR PARK';
    }
    return 'EAST WHARF RD';
  }
  // Western Ring Road north of river
  if (x < -836) return 'WESTERN RING RD';
  // Baitman (west of Sodden Green West Lane)
  if (x < 18) {
    if (x >= -598 && x <= -342 && y >= 206 && y <= 398) return 'BAITMAN PARK';
    if (x >= -246 && x <= -12 && y >= 412) return 'BAITMAN · LOCK-UP';
    return 'BAITMAN';
  }
  // Sodden Green
  if (y < 196 && x > 60 && x < 680) {
    if (x < 210) return 'CLUCK OFF · HIGH ST';
    if (x < 480) return 'SODDEN GREEN STATION';
    return 'SODDEN GREEN HIGH ST';
  }
  if (x >= 354 && x <= 406 && y >= 196 && y <= 368) return 'STATION CUT-THROUGH';
  if (y >= 368 && y <= 460) return 'MEWS BACKSTREET';
  if (x < 120) return 'WEST LANE';
  if (x > 640) return 'EAST LANE';
  return 'SODDEN GREEN';
}

const baseLabels = [
  ['BAITMAN STREET', -350, 144, 'rgba(245, 236, 215, 0.78)'],
  ['BAITMAN PARK', -470, 262, 'rgba(245, 236, 215, 0.78)'],
  ['SODDEN GREEN', 468, 144, 'rgba(245, 236, 215, 0.78)'],
  ['MEWS ST', 524, 406, 'rgba(245, 236, 215, 0.78)'],
  ['RIVER SCAM', -380, 636, 'rgba(125, 211, 252, 0.88)'],
  ['MOORFIELDS ESTATE', -410, 1068, 'rgba(245, 236, 215, 0.82)'],
  [['BOSSMAN', 'FUELS'], 248, FUEL_CANOPY_Y + 68, 'rgba(134, 239, 172, 0.92)'],
  [['CRYSTAL', 'KEBAB'], 534, 892, 'rgba(253, 224, 71, 0.94)'],
  ['CAR PARK', 524, 1138, 'rgba(245, 236, 215, 0.78)'],
];

// All districts share the original world origin. Northern extensions use negative Y.
// Road rectangles describe the rideable surface and map. The old spur and court
// extend their artwork under kerbs, and overlapping junctions need only one tint.
export function inRect(r,x,y) {
  return x>=r.x && y>=r.y && x<=r.x+r.w && y<=r.y+r.h;
}

const baseDistrict = {
  name:'Sodden Green & Baitman', bounds:{minX:-964,maxX:876,minY:-88,maxY:1432},
  roads:baseRoads, footprints:baseFootprints, labels:baseLabels, zoneAt:baseZone,
  surfaces:[{x:120,y:826,w:524,h:488}], // Forecourt and car park
};

export function createCity(extensions=[]) {
  const districts=[baseDistrict,...extensions];
  const bounds={...baseDistrict.bounds};
  for (const {bounds:b} of extensions) {
    if (![b.minX,b.minY,b.maxX,b.maxY].every(Number.isFinite) ||
        b.minX>=b.maxX || b.minY>=b.maxY) throw new Error('Invalid district bounds');
    bounds.minX=Math.min(bounds.minX,b.minX);
    bounds.minY=Math.min(bounds.minY,b.minY);
    bounds.maxX=Math.max(bounds.maxX,b.maxX);
    bounds.maxY=Math.max(bounds.maxY,b.maxY);
  }
  // Only open the existing roadworks when a district explicitly connects a road.
  const northClosed=!extensions.some(d=>d.connectBatesonSpur);
  if (!northClosed && !extensions.some(d=>d.connectBatesonSpur && d.bounds.minY < -120 &&
      d.roads?.some(r=>!r.path && r.y < -120 && inRect(r,-518,-78)))) {
    throw new Error('Baitman connection needs a road through the barrier');
  }
  const roads=districts.flatMap(d=>d.roads || []);
  const streets=roads.filter(r=>!r.path);
  const buildings=extensions.flatMap(d=>d.buildings || []);
  const paint=streets.map(r=>r.paint || [r.x,r.y,r.w,r.h]);
  return {
    northClosed, barrenwell:extensions.find(d=>d===BARRENWELL),
    title:districts.map(d=>d.name).join(' · '), bounds, roads, buildings, paint,
    tint:streets.map((r,i)=>r.tint || paint[i]),
    asphalt:streets.concat(districts.flatMap(d=>d.surfaces || [])),
    footprints:districts.flatMap(d=>d.footprints ?? d.buildings ?? []),
    labels:districts.flatMap(d=>d.labels || []),
    colliders:buildings.map(b=>({...b,kind:'district-building'}))
      .concat(extensions.flatMap(d=>d.colliders || [])),
    zoneAt(x,y) {
      const area=extensions.find(({bounds:b})=>x>=b.minX && x<=b.maxX && y>=b.minY && y<=b.maxY);
      return area ? area.zoneAt?.(x,y) || area.name.toUpperCase() : baseZone(x,y);
    },
    mapBounds:{ minX:bounds.minX-26,maxX:bounds.maxX+44,minY:bounds.minY-37,maxY:bounds.maxY+18 }
  };
}
export const CITY=createCity([BARRENWELL]);

export function clampCamera(view,canvas,bounds) {
  function axis(value,size,min,max,pad) {
    return max-min<=size ? (min+max)/2 :
      Math.max(min+size/2-pad,Math.min(max-size/2+pad,value));
  }
  view.x=axis(view.x,canvas.width,bounds.minX,bounds.maxX,32);
  view.y=axis(view.y,canvas.height,bounds.minY,bounds.maxY,28);
}

export function mapProjection(width,height,{minX,maxX,minY,maxY}) {
  const scale=Math.min(width/(maxX-minX),height/(maxY-minY));
  const ox=(width-(maxX-minX)*scale)/2-minX*scale;
  const oy=(height-(maxY-minY)*scale)/2-minY*scale;
  return {
    scale, sx:x=>ox+x*scale, sy:y=>oy+y*scale,
    unproject:(x,y)=>({x:(x-ox)/scale,y:(y-oy)/scale})
  };
}
