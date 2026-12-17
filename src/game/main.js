// Main Game Loop, Camera, Asset Loader, and UI Binding

import { SoundEngine } from '../engine/audio.js';
import { InputManager } from '../engine/input.js';
import { BikePhysics } from './physics.js';
import { World } from './world.js';

function loadImages(assetMap) {
  const entries = Object.entries(assetMap);
  return Promise.all(
    entries.map(
      ([key, src]) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve([key, img]);
          img.onerror = () => resolve([key, null]);
          img.src = src;
        })
    )
  ).then((pairs) => Object.fromEntries(pairs));
}

async function boot() {
  const textures = await loadImages(EMBEDDED_ASSETS);

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d', { alpha: false });
  const stage = document.getElementById('stage');

  const titleScreen = document.getElementById('title-screen');
  const hud = document.getElementById('hud');
  const touchLayer = document.getElementById('touch-layer');
  const toastEl = document.getElementById('toast');

  const hudZone = document.getElementById('hud-zone');
  const hudSpeed = document.getElementById('hud-speed');
  const hudBoostBar = document.getElementById('hud-boost-bar');
  const btnStart = document.getElementById('btn-start');
  const btnControlsMode = document.getElementById('btn-controls-mode');
  const btnModeToggle = document.getElementById('btn-mode-toggle');
  const btnMute = document.getElementById('btn-mute');
  const btnMenu = document.getElementById('btn-menu');

  // Apply real startup mockup art to the title screen
  if (EMBEDDED_ASSETS.menuBg) {
    titleScreen.style.backgroundImage = `url("${EMBEDDED_ASSETS.menuBg}")`;
  }

  const audio = new SoundEngine();
  const input = new InputManager();
  const world = new World(textures);
  const bike = new BikePhysics(132, 118);

  input.onFirstInteraction = () => audio.unlock();

  let screen = 'title'; // 'title' | 'play'
  let shake = 0;
  let toastTimer = 0;
  const view = { x: bike.x, y: bike.y };

  function showToast(msg, seconds = 2.6) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    toastTimer = seconds;
  }

  function syncModeButtons() {
    const isDirect = bike.steeringMode === 'direct';
    btnControlsMode.textContent = isDirect ? 'STEERING: DIRECT STICK' : 'STEERING: STEER + THROTTLE';
    btnModeToggle.textContent = isDirect ? 'DIRECT' : 'STEER';
  }

  function toggleSteeringMode() {
    audio.unlock();
    audio.playClick();
    bike.steeringMode = bike.steeringMode === 'direct' ? 'steer' : 'direct';
    syncModeButtons();
    if (screen === 'play') {
      showToast(
        bike.steeringMode === 'direct'
          ? 'Direct Stick: point where you want to ride'
          : 'Steer + Throttle: Left/Right steer, Up/Down gas',
        2.5
      );
    }
  }

  btnControlsMode.addEventListener('click', toggleSteeringMode);
  btnModeToggle.addEventListener('click', toggleSteeringMode);

  btnMute.addEventListener('click', () => {
    audio.unlock();
    audio.setMuted(!audio.muted);
    btnMute.textContent = audio.muted ? 'SFX OFF' : 'SFX ON';
    if (!audio.muted) audio.playClick();
  });

  btnStart.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    screen = 'play';
    titleScreen.hidden = true;
    hud.hidden = false;
    touchLayer.hidden = false;
    showToast('Sodden Green ride test · Shift to Boost · Space to Drift', 3.4);
  });

  btnMenu.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    screen = 'title';
    input.reset();
    titleScreen.hidden = false;
    hud.hidden = true;
    touchLayer.hidden = true;
    toastEl.hidden = true;
  });

  // Crisp integer pixel scaling so pixel art never blurs or shimmers
  function resizeCanvas() {
    const rect = stage.getBoundingClientRect();
    const targetLogicalH = 216;
    const scale = Math.max(2, Math.min(5, Math.round(rect.height / targetLogicalH)));
    canvas.width = Math.ceil(rect.width / scale);
    canvas.height = Math.ceil(rect.height / scale);
    canvas.style.width = `${canvas.width * scale}px`;
    canvas.style.height = `${canvas.height * scale}px`;
    ctx.imageSmoothingEnabled = false;
  }

  new ResizeObserver(resizeCanvas).observe(stage);
  resizeCanvas();

  function drawBike() {
    const dir = (Math.round((bike.angle * 8) / Math.PI) + 16) % 16;

    // Ground shadow
    ctx.fillStyle = 'rgba(12, 16, 22, 0.48)';
    ctx.beginPath();
    ctx.ellipse(bike.x + 2, bike.y + 3, 15, 7, bike.angle, 0, Math.PI * 2);
    ctx.fill();

    // Subtle electric boost trail glow behind rear wheel
    if (bike.boosting && bike.speed > 20) {
      ctx.save();
      ctx.translate(bike.x, bike.y - bike.hopZ);
      ctx.rotate(bike.angle);
      ctx.fillStyle = 'rgba(77, 224, 184, 0.78)';
      ctx.fillRect(-20, -1.5, 8, 3);
      ctx.fillStyle = 'rgba(255, 240, 150, 0.85)';
      ctx.fillRect(-16, -1, 4, 2);
      ctx.restore();
    }

    // Rider + e-bike sprite (16-direction sheet, 38x38 per frame)
    ctx.drawImage(
      textures.rider,
      dir * 38,
      0,
      38,
      38,
      Math.round(bike.x) - 19,
      Math.round(bike.y - bike.hopZ) - 19,
      38,
      38
    );
  }

  function updateHUD() {
    hudSpeed.textContent = String(bike.getMph());
    hudZone.textContent = world.getZoneName(bike.x, bike.y);
    hudBoostBar.style.width = `${Math.round(bike.boostEnergy * 100)}%`;
    hudBoostBar.classList.toggle('boosting', bike.boosting);
  }

  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    if (screen === 'play') {
      const inp = input.getState();
      bike.update(dt, inp, world, {
        onKerbHop: (intensity) => {
          audio.playKerbHop(intensity);
        },
        onWallBump: (intensity) => {
          audio.playWallBump(intensity);
          shake = Math.max(shake, intensity * 4.5);
        },
      });
      world.update(dt, bike);
      audio.updateBike(bike, true);
      updateHUD();

      if (toastTimer > 0) {
        toastTimer -= dt;
        if (toastTimer <= 0) toastEl.hidden = true;
      }
    } else {
      // Gentle idle world animation behind the title screen
      world.update(dt, { speed: 0, drifting: false, boosting: false, x: bike.x, y: bike.y, angle: bike.angle, vx: 0, vy: 0 });
      audio.updateBike(bike, false);
    }

    // Smooth camera with velocity look-ahead
    const lookX = bike.x + bike.vx * 0.28;
    const lookY = bike.y + bike.vy * 0.24;
    const ease = 1 - Math.exp(-5.5 * dt);
    view.x += (lookX - view.x) * ease;
    view.y += (lookY - view.y) * ease;

    // Keep camera neatly framed inside the finished neighbourhood
    const halfW = canvas.width / 2;
    const halfH = canvas.height / 2;
    const minX = Math.min(world.width / 2, Math.max(20, halfW - 32));
    const maxX = Math.max(world.width / 2, world.width - halfW + 32);
    const minY = Math.min(world.height / 2, Math.max(24, halfH - 28));
    const maxY = Math.max(world.height / 2, world.height - halfH + 28);
    view.x = Math.max(minX, Math.min(maxX, view.x));
    view.y = Math.max(minY, Math.min(maxY, view.y));

    // Decay bump screen shake
    let sx = 0;
    let sy = 0;
    if (shake > 0.1) {
      sx = (Math.random() - 0.5) * shake * 2;
      sy = (Math.random() - 0.5) * shake * 2;
      shake *= Math.exp(-14 * dt);
    } else {
      shake = 0;
    }

    // Render frame
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#141a22';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(
      Math.floor(canvas.width / 2 - view.x + sx),
      Math.floor(canvas.height / 2 - view.y + sy)
    );
    ctx.imageSmoothingEnabled = false;

    world.drawGround(ctx, view);
    world.drawNPCs(ctx);
    world.drawSpray(ctx);
    drawBike();
    world.drawOverhangs(ctx, view);
    world.drawAtmosphere(ctx, view, dt, bike);

    ctx.restore();

    requestAnimationFrame(frame);
  }

  syncModeButtons();
  requestAnimationFrame(frame);
}

boot();
