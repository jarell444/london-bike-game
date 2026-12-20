// Only durable totals belong here. Mission completion comes from the checkpoints.
export function rideTotals(raw = {}) {
  const totals = {};
  for (const key of ['seconds','miles','top','earned','spent','deliveries','escapes','arrests','rivals']) {
    const n = raw?.[key];
    totals[key] = Number.isFinite(n) && n >= 0 ? n : 0;
  }
  return totals;
}

export const chapters = [
  ['First Shift','Take the call at the station and work your first shift at Cluck Off.'],
  ['Green Run','Visit Leroy’s CCTV desk and make two drops.'],
  ['Wrong End of Town','Answer Leroy’s call and deliver a package across town.']
];

export function completedChapters(save) {
  return save.salboStage==='done' ? 3 : save.mission2Done ? 2 : save.mission1Done ? 1 : 0;
}

export function replayCheckpoint(save, chapter) {
  const copy = JSON.parse(JSON.stringify(save));
  return {...copy, mission1Done:chapter>1, visitedLockup:chapter>1, leroyCalled:chapter>1,
    mission2Done:chapter===3, salboStage:'waiting', rivalActivity:false,
    roamingSeconds:chapter===3 ? 120 : 0, mapIntro:false};
}

export const pinTypes = ['Leroy story','Salbo story','Paid work','Unknown','Side mission'];
export const places = ['Cluck Off','One Plop','Bossman','Lock-up'];
const opportunities = [
  {slot:2, x:-397, y:68, replaces:'L', name:'Leroy’s hustles', location:'28 Baitman Street · Talk at the desk'},
  {slot:2, x:168, y:74, offset:-25, name:'Food deliveries', location:'Cluck Off · High Street counter'}
];

export function availablePins(save, busy, listings = opportunities) {
  if (!save.mapIntro || save.salboStage !== 'done' || busy) return [];
  return listings.filter(pin => !pin.completed && (!pin.available || pin.available(save)));
}
