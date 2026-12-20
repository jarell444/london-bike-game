import { BARRENWELL } from './barrenwell.js';
// Rank eligible stops from the job giver so the odds scale with each district.
export function pickDestinations(origin, spots, count = 1, random = Math.random) {
  const distance = spot => streetDistance(origin,spot);
  const pool = [...spots].sort((a, b) => distance(a) - distance(b));
  const selected = [];
  while (selected.length < count && pool.length) {
    const third = Math.round(pool.length / 3);
    const roll = random();
    let start = 0;
    let size = pool.length;
    if (pool.length >= 3) {
      // Nearest 5%, middle 20%, farthest 75%. Uniform within each band.
      start = roll < 0.05 ? 0 : roll < 0.25 ? third : pool.length - third;
      size = roll >= 0.05 && roll < 0.25 ? pool.length - 2 * third : third;
    } else if (pool.length === 2) {
      start = roll < 0.05 ? 0 : 1;
      size = 1;
    }
    const index = start + Math.floor(random() * size);
    selected.push(pool.splice(index, 1)[0]);
  }
  return selected;
}

// Pick a legal crossing of the viaduct, including the narrow cycle passage.
export function streetDistance(a,b) {
  const crosses=(a.y<-190)!==(b.y<-190);
  const lateral=crosses ? Math.min(...[-518,210,694].map(x=>Math.abs(a.x-x)+Math.abs(b.x-x))) : Math.abs(a.x-b.x);
  return lateral+Math.abs(a.y-b.y);
}

export const northernStops=[
  ...BARRENWELL.entrances.map(({x,y},i)=>['Ditton Estate · Block '+ 'ABCD'[i],x,y]),
  ['Royal Fail',16,-986],['Parcelfarce',256,-986],['Amazoff',500,-986],
  ['Splash and Dash',366,-706],["Dodgy Dave’s Motors",-306,-190],
  ['Old Market Rd · West',-347,-410],['Old Market Rd · Central',-130,-410],
  ['Old Market Rd · East',340,-410],['Happy Slapper',85,-410],['Cluck Around',585,-410]
].map(([name,x,doorY],i)=>({
  name,x,y:doorY+16,doorX:x,doorY,id:'bw'+i,heading:Math.PI/2,north:true
}));

// Allow for right-angle streets at roughly 65% of starter cruising speed, plus stops.
export function routeSeconds(origin, stops) {
  let distance = 0;
  for (const stop of stops) {
    distance += streetDistance(origin,stop);
    origin = stop;
  }
  return Math.ceil(distance / 85) + 4 * stops.length;
}

// Keep the last few jobs local to each giver. The third job guarantees a
// northern stop if the previous two stayed south of the railway.
export function jobStops(manager,origin,spots,count=1,random=Math.random) {
  const recent=manager.recentStops || [];
  const key=s=>s.id || s.name;
  const pool=spots.filter(s=>!recent.includes(key(s)));
  const north=pool.filter(s=>s.north);
  const same=s=>Math.abs(s.y-origin.y)<9 && (s.x<66)===(origin.x<66);
  const local=pool.filter(same);
  const remote=pool.filter(s=>!same(s));
  const first=manager.southernRun>=2 && north.length ? north :
    local.length && random()<.03 ? local : remote;
  const result=pickDestinations(origin,first,1,random);
  if(count>1) result.push(...pickDestinations(origin,remote.filter(s=>!result.includes(s)),count-1,random));
  manager.recentStops=[...recent,...result.map(key)].slice(-4);
  manager.southernRun=result.some(s=>s.north)?0:(manager.southernRun||0)+1;
  return result;
}
