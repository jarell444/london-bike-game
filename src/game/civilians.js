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

// The first row contains three complete officer poses and the dressing gown.
function localFrame(ctx, sheet, index) {
  const cell = sheet.width / 4;
  ctx.drawImage(sheet, index%4*cell, Math.floor(index/4)*cell, cell, cell, -10,-10,20,20);
}

export function drawConstable(ctx, textures, p, running) {
  const phase = p.stride * Math.PI / (running ? 13 : 9);
  const swing = Math.sin(phase);
  ctx.save();
  ctx.translate(p.x,p.y);
  ctx.fillStyle = '#080c1266';
  ctx.beginPath();
  ctx.ellipse(1,2,7,6,0,0,Math.PI*2);
  ctx.fill();
  ctx.rotate(p.heading);
  ctx.translate(running ? 1 : 0, swing*.45);
  ctx.rotate(swing*(running ? .1 : .05));
  localFrame(ctx,textures.locals,Math.abs(swing)<.45 ? 0 : swing>0 ? 1 : 2);
  ctx.restore();
}

export function paintCivilian(ctx, textures, variant, distance = 0, running = false) {
  const step = Math.sin(distance * Math.PI / (running ? 13 : 9));
  ctx.save();
  if (distance) {
    ctx.translate(running ? 1 : 0, step * .55);
    ctx.rotate(step * (running ? .16 : .09));
    // Keep the trailing foot under the coat. Only the leading toe emerges.
    const toe = 5 + Math.abs(step) * (running ? 4 : 3);
    ctx.fillStyle = '#171a20';
    ctx.beginPath();
    ctx.ellipse(toe-1, Math.sign(step)*3, 2.5, 1.65, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = '#aaa899';
    ctx.fillRect(toe, Math.sign(step)*3-1, 1, 2);
  }
  if (variant >= 12 || variant === 'robe') {
    localFrame(ctx, textures.locals, variant === 'robe' ? 3 : variant-8);
  } else {
    const sheet = variant < 6 ? textures.pedestrians : textures.pedestriansExtra;
    const cell = sheet.width / 3;
    ctx.drawImage(sheet, variant%3*cell, Math.floor(variant%6/3)*cell, cell,cell,-10,-10,20,20);
  }
  ctx.restore();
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
