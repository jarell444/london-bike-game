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

// Allow for right-angle streets at roughly 65% of starter cruising speed, plus stops.
export function routeSeconds(origin, stops) {
  let distance = 0;
  for (const stop of stops) {
    distance += Math.abs(stop.x - origin.x) + Math.abs(stop.y - origin.y);
    origin = stop;
  }
  return Math.ceil(distance / 73) + 5 * stops.length;
}
