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
  const windows = new Path2D('M530 202 Q530 174 560 174 H960 Q990 174 990 205 V415 Q990 444 959 444 H944 L920 334 Q844 282 816 357 L741 444 H560 Q530 444 530 415 Z M1056 181 H1498 V396 H1360 V425 H1056 Z M1586 180 H1672 V430 H1586 Z');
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
      if (index === 5 && audio.sfxEnabled) pa.play().catch(() => {});
    }
    const end = panels[index + 1]?.[0] ?? 25;
    caption.style.opacity = Math.min(1, (elapsed - panels[index][0]) * 3, (end - elapsed) * 3);
    scene.style.opacity = Math.min(1, elapsed * 2, (25 - elapsed) * 1.6);
    c.clearRect(0,0,1672,941);
    c.save();
    c.clip(windows);
    // Passing terraces and trackside lights move against the distant skyline.
    for (let i = 0; i < 12; i++) {
      const x = 1700 - (distance * 320 + i * 120) % 1440;
      const y = 357 + i % 4 * 16;
      c.fillStyle = '#10172bd9';
      c.fillRect(x,y,121,120);
      c.fillRect(x+12,y-21,15,23);
      c.fillStyle = '#ffbe6588';
      c.fillRect(x+63,y+23,14,20);
    }
    c.fillStyle = '#101320ec';
    c.fillRect(1700 - distance * 940 % 1850,150,31,330);
    c.fillStyle = '#c5e6ff88';
    for (let i=0;i<94;i++) {
      c.fillRect(530+(i*157)%1150, 165+(i*73+elapsed*(12+i%20))%290, 2, 6+i%9);
    }
    c.restore();
    c.fillStyle = 'rgba(255,202,117,' + (.11 * Math.max(0,Math.cos(distance*3))**12) + ')';
    c.fillRect(0,0,1672,941);
    frame = requestAnimationFrame(animate);
  }
  frame = requestAnimationFrame(animate);
}
