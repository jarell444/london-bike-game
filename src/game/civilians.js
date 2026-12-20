import { footPath } from "./pursuit.js";
const civilianCount = 24;

// Compare whole patrol routes so a walker won't meet a twin at the other end.
function bounds(p) {
  if (p.mode === 'park') return [-574,-366,224,380];
  return [p.minX ?? (p.axis === 'x' ? p.min : p.x),
          p.maxX ?? (p.axis === 'x' ? p.max : p.x),
          p.axis === 'y' ? p.min : p.y, p.axis === 'y' ? p.max : p.y];
}

export function chooseLook(person, neighbours = [], excluded = [], spread = false) {
  const [l,r,t,b] = bounds(person);
  const gaps = Array(civilianCount).fill(Infinity);
  for (const other of neighbours) {
    const [x,X,y,Y] = bounds(other);
    const gap = Math.hypot(Math.max(0,x-r,l-X), Math.max(0,y-b,t-Y));
    gaps[other.variant] = Math.min(gaps[other.variant],gap);
  }
  for (const id of excluded) gaps[id] = -1;
  const best = spread ? Math.max(...gaps) : Math.min(550, Math.max(...gaps));
  const pool = gaps.flatMap((gap,id) => gap >= best ? [id] : []);
  return pool[Math.floor(Math.random()*pool.length)];
}

export function dressNeighbourhood(walkers, groups) {
  const assigned = [];
  // Save the fixed Green Run and Block A buyers for their story encounters.
  for (const p of [...walkers, ...groups]) {
    p.variant = chooseLook(p, assigned, [7,9,4], true);
    assigned.push(p);
  }
  return assigned;
}

// Each pair of rows contains idle + 48 walking poses, then 48 running poses.
// The source rig has a 25-unit canvas. Its 22.5-unit footprint brings
// shoulders back to ~15 units. Scale the stride too, keeping planted feet still.
export function drawStride(ctx, sheet, row, distance, running) {
  const scale = 0.9;
  const size = 25 * scale;
  const cycle = (running ? 26 : 18) * scale;
  const col = distance ? 1 + Math.round(distance * 48 / cycle) % 48 : 0;
  const line = row * 2 + (running && distance ? 1 : 0);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(sheet, col*40, line*40, 40,40, -size/2,-size/2,size,size);
  ctx.restore();
}

export function drawConstable(ctx, textures, p, running) {
  ctx.save();
  ctx.translate(p.x,p.y);
  ctx.fillStyle = '#080c1266';
  ctx.beginPath();
  ctx.ellipse(1,2,7,6,0,0,Math.PI*2);
  ctx.fill();
  ctx.rotate(p.heading);
  drawStride(ctx,textures.strideCycles,0,p.walking === false ? 0 : p.stride,running);
  ctx.restore();
}

export function paintCivilian(ctx, textures, variant, distance = 0, running = false) {
  const row = variant === 'robe' ? 1 : variant + 2;
  drawStride(ctx, textures.strideCycles, row, distance, running);
}

export function drawCivilian(ctx, textures, person, heading, walking, running = false) {
  ctx.save();
  ctx.translate(person.x, person.y);
  ctx.fillStyle = '#080c1255';
  ctx.beginPath();
  ctx.ellipse(1, 2, 7, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(heading);
  paintCivilian(ctx, textures, person.variant, walking ? person.stride : 0, running);
  ctx.restore();
}

// Keep the original buyer in world space until the whole sprite clears the camera.
export function departingBuyer(drop,bike,witnessed,nearby) {
  return {...drop,heading:Math.atan2(drop.y-bike.y,drop.x-bike.x),
    speed:witnessed?68:nearby?33:21,running:witnessed,
    pause:witnessed?0:nearby ? .12 : .45,stride:0,path:[]};
}

export function advanceBuyer(person,world,view,canvas,dt) {
  if (Math.abs(person.x-view.x)>canvas.width/2+24 ||
      Math.abs(person.y-view.y)>canvas.height/2+24) return false;
  person.pause-=dt;
  if (person.pause>0) return true;
  if (!person.path.length) {
    // Route past the camera edge. A greedy straight walk can loop inside fences.
    const goals=[
      {x:person.x,y:view.y-canvas.height/2-36},
      {x:person.x,y:view.y+canvas.height/2+36},
      {x:view.x-canvas.width/2-36,y:person.y},
      {x:view.x+canvas.width/2+36,y:person.y}
    ];
    const score=g=>Math.hypot(g.x-person.x,g.y-person.y)-
      60*Math.cos(Math.atan2(g.y-person.y,g.x-person.x)-person.heading);
    for (const goal of goals.sort((a,b)=>score(a)-score(b))) {
      const path=footPath(world,person,goal);
      if (path.at(-1)===goal) { person.path=path; break; }
      if (path.length>person.path.length) person.path=path;
    }
    if (!person.path.length) {person.pause=.5;return true;}
  }
  const next=person.path[0];
  const dx=next.x-person.x,dy=next.y-person.y;
  const distance=Math.hypot(dx,dy);
  const step=Math.min(person.speed*dt,distance);
  person.heading=Math.atan2(dy,dx);
  person.x+=step*Math.cos(person.heading);
  person.y+=step*Math.sin(person.heading);
  person.stride+=step;
  if(step>=distance) person.path.shift();
  return true;
}
