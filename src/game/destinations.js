import { BARRENWELL } from './barrenwell.js';
// Rank eligible stops from the job giver so the odds scale with each district.
export function pickDestinations(origin, spots, count = 1, random = Math.random) {
  const distance = spot => Math.hypot(spot.x - origin.x, spot.y - origin.y);
  const pool = [...spots].sort((a, b) => distance(a) - distance(b));
  const selected = [];
  while (selected.length < count && pool.length) {
    const third = Math.round(pool.length / 3);
    const roll = random();
    let start = 0;
    let size = pool.length;
    if (pool.length >= 3) {
      // Nearest 15%, middle 30%, farthest 55%. Uniform within each band.
      start = roll < 0.15 ? 0 : roll < 0.45 ? third : pool.length - third;
      size = roll >= 0.15 && roll < 0.45 ? pool.length - 2 * third : third;
    } else if (pool.length === 2) {
      start = roll < 0.3 ? 0 : 1;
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
  return Math.ceil(distance / 73) + 5 * stops.length;
}
