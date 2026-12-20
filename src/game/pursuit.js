// Short foot routes use the same solid geometry as the rider, including fences.
export function footClear(world, a, b, radius=5) {
  const steps = Math.max(1, Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/5));
  for (let i=1;i<=steps;i++) {
    const x=a.x+(b.x-a.x)*i/steps, y=a.y+(b.y-a.y)*i/steps;
    const hit=world.resolveCircle(x,y,radius);
    if (hit.collided || Math.hypot(hit.x-x,hit.y-y)>.01) return false;
  }
  return true;
}

export function footPath(world, start, goal) {
  if (footClear(world,start,goal)) return [goal];
  // Bounded A* around the officer. Cache the route between decisions.
  const open=[{x:start.x,y:start.y,cost:0,score:0}], best=new Map();
  let nearest=open[0], distance=Infinity;
  for (let n=0;n<540 && open.length;n++) {
    let at=0;
    for(let i=1;i<open.length;i++) if(open[i].score<open[at].score) at=i;
    const p=open.splice(at,1)[0];
    const d=Math.hypot(goal.x-p.x,goal.y-p.y);
    if (d<distance) {
      nearest=p;
      distance=d;
      if (d<16 && footClear(world,p,goal)) { nearest={...goal,parent:p}; break; }
    }
    for (const [dx,dy] of [[12,0],[-12,0],[0,12],[0,-12]]) {
      const x=p.x+dx,y=p.y+dy,key=Math.round(x)+4096*Math.round(y);
      const cost=p.cost+12;
      if (best.get(key)<=cost || !footClear(world,p,{x,y})) continue;
      best.set(key,cost);
      open.push({x,y,parent:p,cost,score:cost+Math.hypot(goal.x-x,goal.y-y)});
    }
  }
  const path=[];
  for(let p=nearest;p.parent;p=p.parent) path.unshift({x:p.x,y:p.y});
  return path;
}

export function runOfficer(world, officer, goal, dt) {
  officer.walking=false;
  officer.repath -= dt;
  if (officer.repath<=0) {
    officer.path=footPath(world,officer,{x:goal.x,y:goal.y});
    officer.repath=.36;
  }
  const next=officer.path[0];
  if (!next) return;
  const dx=next.x-officer.x, dy=next.y-officer.y;
  const d=Math.hypot(dx,dy);
  const step=Math.min(d,(officer.returning?48:74)*dt);
  officer.heading=Math.atan2(dy,dx);
  officer.stride+=step;
  officer.walking=step>0;
  officer.x+=Math.cos(officer.heading)*step;
  officer.y+=Math.sin(officer.heading)*step;
  if (step>=d) officer.path.shift();
}

// Predict traffic crossing the lane. Earlier arrivals go first, then stable fleet order.
export function yieldSpeed(v, others, desired) {
  const c=Math.cos(v.angle), s=Math.sin(v.angle);
  let limit=desired;
  for (const o of others) {
    if (o===v || o.active===false) continue;
    const dx=o.x-v.x,dy=o.y-v.y;
    if (Math.abs(dx)>120 || Math.abs(dy)>120) continue;
    const forward=dx*c+dy*s, side=dy*c-dx*s;
    const sin=Math.sin(o.angle-v.angle), cos=Math.cos(o.angle-v.angle);
    if (forward<=0) continue;
    if (Math.abs(sin)<.45) {
      if (Math.abs(side)<(v.width+o.width)/2+2 && cos>0) {
        const gap=forward-(v.length+o.length)/2;
        limit=Math.min(limit,Math.max(0,(gap-5)*2.1));
      }
      continue;
    }
    const their=-side/sin, ours=forward+their*cos;
    const clearance=(v.length+o.width)/2+4;
    if (their<-(o.length+v.width)/2-2 || ours<0 || ours>96) continue;
    const eta=ours/Math.max(20,v.speed), otherEta=their/Math.max(20,o.speed);
    const occupied=Math.abs(their)<(o.length+v.width)/2+2;
    if (occupied && !o.pursuing && (ours<their-.5 ||
        (Math.abs(ours-their)<=.5 && others.indexOf(v)<others.indexOf(o)))) continue;
    if (!occupied && v.priority && !o.pursuing && o.speed<4) continue;
    if (!occupied && !o.priority && !o.pursuing && (otherEta>eta+.08 ||
        (Math.abs(otherEta-eta)<=.08 && others.indexOf(v)<others.indexOf(o)))) continue;
    if (!occupied && !o.priority && otherEta>1.6) continue;
    limit=Math.min(limit,Math.max(0,(ours-clearance)*2.5));
  }
  return limit;
}
