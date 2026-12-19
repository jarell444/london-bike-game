// The window mask is in the 1672 x 941 illustration's coordinate space.
export function playTrain(audio, done) {
  const scene = document.getElementById('train');
  const skip = document.getElementById('skip-train');
  const caption = document.getElementById('train-text');
  const canvas = scene.querySelector('canvas');
  const c = canvas.getContext('2d');
  const panels = [
    [0, "Things weren't exactly going my way back in Liverpool."],
    [5, "Then Leroy rang. Said there was good money to be made down in London."],
    [10, "All I needed was a bike and a willingness to graft."],
    [15, "He was a bit vague about what the work involved."],
    [19, "Probably should've asked."],
    [22, "“We are now approaching… Sodden Green.”"],
  ];
  const pa = new Audio(EMBEDDED_ASSETS.arrival);
  const windows = new Path2D('M530 202 Q530 174 560 174 H960 Q990 174 990 205 V415 Q990 444 959 444 H944 L920 334 Q844 282 816 357 L741 444 H560 Q530 444 530 415 Z M1056 181 H1474 Q1500 181 1500 207 V411 Q1500 444 1468 446 H1444 L1431 407 L1407 395 L1364 402 L1353 433 L1410 421 L1426 447 H1087 Q1050 447 1050 410 Z M1596 186 H1672 V448 H1583 V210 Z');
  scene.style.backgroundImage = 'url(' + EMBEDDED_ASSETS.train + ')';
  scene.style.opacity = '0';
  scene.hidden = false;
  audio.unlock();
  const ctx = audio.ctx;
  let rumble, volume;
  if (ctx) {
    rumble = ctx.createOscillator();
    volume = ctx.createGain();
    rumble.type = 'triangle';
    rumble.frequency.value = 64;
    volume.gain.value = .09;
    rumble.connect(volume).connect(audio.sfxBus);
    rumble.start();
  }
  let elapsed = 0, previous = null, index = -1, beat = 0, frame;
  function finish() {
    cancelAnimationFrame(frame);
    skip.onclick = null;
    audio.announcement = null;
    pa.pause();
    rumble?.stop();
    scene.hidden = true;
    done();
  }
  skip.onclick = async () => {
    skip.onclick = null;
    cancelAnimationFrame(frame);
    await scene.animate([{ opacity: scene.style.opacity }, { opacity: 0 }], 180).finished;
    finish();
  };
  function animate(now) {
    const dt = previous === null ? 0 : Math.max(0, Math.min(.2, (now - previous) / 1000));
    previous = now;
    if (!document.hidden) elapsed += dt;
    if (elapsed >= 25) return finish();
    const speed = Math.min(1, (25 - elapsed) / 6);
    const distance = elapsed - Math.max(0, elapsed - 19) ** 2 / 12;
    if (ctx) {
      rumble.frequency.value = 32 + 32 * speed;
      if (elapsed < 19 && distance >= beat) {
        volume.gain.setTargetAtTime(.23 * speed, ctx.currentTime, .005);
        volume.gain.setTargetAtTime(.08 * speed, ctx.currentTime + .018, .035);
        beat += beat % 1 < .1 ? .25 : .75;
      }
      if (elapsed > 19 && rumble.type !== 'sine') {
        rumble.type = 'sine';
        rumble.frequency.value = 950;
        volume.gain.setTargetAtTime(.015, ctx.currentTime, .1);
      }
      if (elapsed > 19) rumble.frequency.value = 550 + 400 * speed;
    }
    if (index + 1 < panels.length && elapsed >= panels[index + 1][0]) {
      caption.textContent = panels[++index][1];
      if (index === 5 && audio.sfxEnabled) {
        audio.announcement = pa;
        if (!audio.background) pa.play().catch(() => {});
      }
    }
    const end = panels[index + 1]?.[0] ?? 25;
    caption.style.opacity = Math.min(1, (elapsed - panels[index][0]) * 3, (end - elapsed) * 3);
    scene.style.opacity = Math.min(1, elapsed * 2, (25 - elapsed) * 1.6);
    c.clearRect(0,0,1672,941);
    c.save();
    c.clip(windows);
    drawRailway(c,distance,elapsed);
    c.restore();
    c.fillStyle = 'rgba(255,202,117,' + (.11 * Math.max(0,Math.cos(distance*3))**12) + ')';
    c.fillRect(0,0,1672,941);
    frame = requestAnimationFrame(animate);
  }
  frame = requestAnimationFrame(animate);
}

// Keep the window scene in the same coordinate space as the painted carriage.
// The skyline stays distant while roofs, signal lights and gantries pass closer.
function drawRailway(c, distance, elapsed) {
  const rect=(x,y,w,h,color)=>{
    c.fillStyle=color;
    c.fillRect(Math.round(x),Math.round(y),w,h);
  };
  const wrap=(x,period)=>((x%period)+period)%period;
  for (let i=0;i<21;i++) {
    const x=400+wrap(i*72-distance*64,1512);
    const y=326+(i*73)%40;
    rect(x,y,68,124,'#283042bd');
    rect(x+6,y-4,54,5,'#424554');
    for(let k=0;k<8;k++) rect(x+6+15*(k%4),y+9+19*Math.floor(k/4),8,11,
      (i+k)%3 ? '#171f2d88' : '#ffbd6e9c');
  }
  for(let i=0;i<12;i++) {
    const x=350+wrap(i*128-distance*235,1536);
    const y=367+(i%4)*8;
    rect(x,y,129,155,['#423239','#352d38','#493334'][i%3]);
    rect(x+88,y-42,18,37,'#282530');
    for (const pot of [89,99]) rect(x+pot,y-51,6,10,'#563b34');
    for(let j=0;j<9;j++) {
      rect(x+13-j*2,y-26+j*3,102+j*4,3,j%2?'#232637':'#2c3040');
    }
    rect(x,y-1,128,5,'#141c29');
    rect(x,y+4,128,2,'#64616b');
    rect(x+5,y,4,150,'#101929');
    for (const offset of [20,54,88]) {
      const a=x+offset;
      rect(a-3,y+12,27,35,'#191c28');
      rect(a,y+15,21,27,(i+offset)%3?'#242e3c':'#eaa258');
      rect(a+9,y+15,3,27,'#26202c');
      rect(a,y+24,21,3,'#26202c');
      rect(a-4,y+44,29,3,'#665858');
    }
  }
  const pole=1780-wrap(distance*930,1720);
  rect(pole,153,17,305,'#131a28');
  rect(pole+14,153,3,305,'#444352');
  rect(pole-45,230,70,6,'#151c2b');
  rect(pole-46,235,26,7,'#ffdd93');

  for(let i=0;i<104;i++) {
    const x=530+(i*157)%1150;
    const y=165+wrap(i*73+elapsed*(6+i%24)+Math.sin(elapsed+i)*3,290);
    rect(x,y,1,4+i%12,'#d5e4ff66');
    rect(x-1,y+4+i%12,3,3,'#e9f3ff99');
  }
}

export function forecourtWeather(canvas) {
  const ctx=canvas.getContext('2d');
  const drops=Array.from({length:245},()=>({
    x:Math.random()*1100,y:Math.random()*600,
    speed:200+Math.random()*420,length:4+Math.random()*15,
    alpha:.1+Math.random()*.33
  }));
  return time=>{
    ctx.clearRect(0,0,960,540);
    ctx.strokeStyle='#c0d6ed';
    for (const d of drops) {
      const travel=time*d.speed+d.y;
      const y=travel%600-30;
      const x=((d.x+Math.floor(travel/600)*217)%1100)-y*.16;
      ctx.globalAlpha=d.alpha;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x-d.length*.16,y+d.length);
      ctx.stroke();
    }
  };
}
