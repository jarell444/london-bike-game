// Main Game Loop, Camera, Settings, Cluck Off Intro Story, and HUD

import { SoundEngine } from '../engine/audio.js';
import { InputManager } from '../engine/input.js';
import { BikePhysics } from './physics.js';
import { World } from './world.js';
import { CLUCK_OFF_INTRO, DialogueController } from './dialogue.js';

const STORAGE_KEY = 'soddenGreen.v2.settings';
const CLUCK_OFF_TARGET = { x: 130, y: 84 };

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

function loadSettings() {
  const defaults = { steeringMode: 'direct', sfx: true, music: true, touchOpacity: 85 };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

function saveSettings(s) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    // ignore storage errors in restricted contexts
  }
}

async function boot() {
  const textures = await loadImages(EMBEDDED_ASSETS);
  const settings = loadSettings();

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d', { alpha: false });
  const stage = document.getElementById('stage');

  const titleScreen = document.getElementById('title-screen');
  const settingsModal = document.getElementById('settings-modal');
  const hud = document.getElementById('hud');
  const touchLayer = document.getElementById('touch-layer');
  const toastEl = document.getElementById('toast');
  const talkPrompt = document.getElementById('btn-talk-prompt');
  const talkPromptLabel = document.getElementById('talk-prompt-label');

  const hudZone = document.getElementById('hud-zone');
  const hudObjective = document.getElementById('hud-objective');
  const hudSpeed = document.getElementById('hud-speed');
  const hudBoostBar = document.getElementById('hud-boost-bar');

  const btnStart = document.getElementById('btn-start');
  const btnOpenSettings = document.getElementById('btn-open-settings');
  const btnHudSettings = document.getElementById('btn-hud-settings');
  const btnCloseSettings = document.getElementById('btn-close-settings');
  const btnMenu = document.getElementById('btn-menu');
  const btnReplayIntro = document.getElementById('btn-replay-intro');

  const setSteeringBtn = document.getElementById('set-steering');
  const setSfxBtn = document.getElementById('set-sfx');
  const setMusicBtn = document.getElementById('set-music');
  const setOpacityInput = document.getElementById('set-opacity');
  const setOpacityVal = document.getElementById('set-opacity-val');

  if (EMBEDDED_ASSETS.menuBg) {
    titleScreen.style.backgroundImage = `url("${EMBEDDED_ASSETS.menuBg}")`;
  }

  const audio = new SoundEngine();
  const input = new InputManager();
  const world = new World(textures);
  const bike = new BikePhysics(338, 120);
  bike.angle = Math.PI; // Facing west toward Cluck Off from Sodden Green Station

  const dialogue = new DialogueController(audio);

  input.onFirstInteraction = () => audio.unlock();

  let screen = 'title'; // 'title' | 'play'
  let introState = 'ride_to_shop'; // 'ride_to_shop' | 'talking' | 'done'
  let settingsOpen = false;
  let shake = 0;
  let toastTimer = 0;
  const view = { x: bike.x, y: bike.y };

  function showToast(msg, seconds = 2.8) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    toastTimer = seconds;
  }

  function applySettings() {
    bike.steeringMode = settings.steeringMode;
    audio.setSfxEnabled(settings.sfx);
    audio.setMusicEnabled(settings.music);
    touchLayer.style.opacity = String(settings.touchOpacity / 100);

    setSteeringBtn.textContent = settings.steeringMode === 'direct' ? 'DIRECT' : 'STEER';
    setSteeringBtn.classList.toggle('on', settings.steeringMode === 'direct');
    setSfxBtn.textContent = settings.sfx ? 'ON' : 'OFF';
    setSfxBtn.classList.toggle('on', settings.sfx);
    setMusicBtn.textContent = settings.music ? 'ON' : 'OFF';
    setMusicBtn.classList.toggle('on', settings.music);
    setOpacityInput.value = String(settings.touchOpacity);
    setOpacityVal.textContent = `${settings.touchOpacity}%`;
    saveSettings(settings);
  }

  function openSettings() {
    audio.unlock();
    audio.playClick();
    settingsOpen = true;
    input.reset();
    settingsModal.hidden = false;
  }

  function closeSettings() {
    audio.playClick();
    settingsOpen = false;
    settingsModal.hidden = true;
  }

  function startIntroRun() {
    bike.reset(338, 120);
    bike.angle = Math.PI;
    view.x = bike.x;
    view.y = bike.y;
    introState = 'ride_to_shop';
    dialogue.close();
    hudObjective.textContent = 'Ride to Cluck Off for your delivery shift';
    showToast('Fresh from Liverpool. Pull up outside Cluck Off!', 3.2);
  }

  function beginCluckOffDialogue() {
    if (introState !== 'ride_to_shop') return;
    introState = 'talking';
    bike.vx = 0;
    bike.vy = 0;
    bike.speed = 0;
    input.reset();
    talkPrompt.hidden = true;
    touchLayer.hidden = true;
    hudObjective.textContent = 'Cluck Off · The Job Offer';
    dialogue.start(CLUCK_OFF_INTRO, () => {
      introState = 'done';
      if (screen === 'play') touchLayer.hidden = false;
      hudObjective.textContent = 'Job accepted · Free ride Sodden Green';
      showToast('Job accepted! Full phone-snatch chase loop coming in Milestone 3.', 4.0);
    });
  }

  btnOpenSettings.addEventListener('click', openSettings);
  btnHudSettings.addEventListener('click', openSettings);
  btnCloseSettings.addEventListener('click', closeSettings);

  setSteeringBtn.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    settings.steeringMode = settings.steeringMode === 'direct' ? 'steer' : 'direct';
    applySettings();
  });

  setSfxBtn.addEventListener('click', () => {
    audio.unlock();
    settings.sfx = !settings.sfx;
    applySettings();
    if (settings.sfx) audio.playClick();
  });

  setMusicBtn.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    settings.music = !settings.music;
    applySettings();
  });

  setOpacityInput.addEventListener('input', () => {
    settings.touchOpacity = Number(setOpacityInput.value);
    applySettings();
  });

  btnReplayIntro.addEventListener('click', () => {
    closeSettings();
    screen = 'play';
    titleScreen.hidden = true;
    hud.hidden = false;
    touchLayer.hidden = false;
    startIntroRun();
  });

  btnStart.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    screen = 'play';
    titleScreen.hidden = true;
    hud.hidden = false;
    touchLayer.hidden = false;
    if (introState === 'ride_to_shop') {
      startIntroRun();
    }
  });

  btnMenu.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    screen = 'title';
    input.reset();
    dialogue.close();
    titleScreen.hidden = false;
    hud.hidden = true;
    touchLayer.hidden = true;
    talkPrompt.hidden = true;
    toastEl.hidden = true;
  });

  talkPrompt.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    beginCluckOffDialogue();
  });

  // Keyboard shortcuts for dialogue, talk prompt, and Escape
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'escape' && settingsOpen) {
      closeSettings();
      return;
    }
    if (screen !== 'play' || settingsOpen) return;

    if (dialogue.active) {
      if (k === 'e' || k === 'enter' || k === ' ') {
        e.preventDefault();
        dialogue.advance();
      }
      return;
    }

    if ((k === 'e' || k === 'enter') && introState === 'ride_to_shop') {
      const dist = Math.hypot(bike.x - CLUCK_OFF_TARGET.x, bike.y - CLUCK_OFF_TARGET.y);
      if (dist < 32 && bike.speed < 28) {
        e.preventDefault();
        beginCluckOffDialogue();
      }
    }
  });

  // Crisp integer pixel scaling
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

    ctx.fillStyle = 'rgba(12, 16, 22, 0.48)';
    ctx.beginPath();
    ctx.ellipse(bike.x + 2, bike.y + 3, 15, 7, bike.angle, 0, Math.PI * 2);
    ctx.fill();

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

    if (introState === 'ride_to_shop' && !dialogue.active && !settingsOpen) {
      const dist = Math.hypot(bike.x - CLUCK_OFF_TARGET.x, bike.y - CLUCK_OFF_TARGET.y);
      if (dist < 32) {
        talkPrompt.hidden = false;
        talkPromptLabel.textContent =
          bike.speed < 28 ? 'TALK TO COUNTER BLOKE' : 'SLOW DOWN TO TALK';
      } else {
        talkPrompt.hidden = true;
      }
    } else {
      talkPrompt.hidden = true;
    }
  }

  applySettings();

  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const t = now / 1000;

    if (screen === 'play' && !settingsOpen) {
      if (dialogue.active) {
        dialogue.update(dt);
        world.update(dt, { speed: 0, drifting: false, boosting: false, x: bike.x, y: bike.y, angle: bike.angle, vx: 0, vy: 0 });
        audio.updateBike(bike, false);
      } else {
        const inp = input.getState();
        bike.update(dt, inp, world, {
          onKerbHop: (intensity) => audio.playKerbHop(intensity),
          onWallBump: (intensity) => {
            audio.playWallBump(intensity);
            shake = Math.max(shake, intensity * 4.5);
          },
        });
        world.update(dt, bike);
        audio.updateBike(bike, true);
      }
      updateHUD();

      if (toastTimer > 0) {
        toastTimer -= dt;
        if (toastTimer <= 0) toastEl.hidden = true;
      }
    } else {
      world.update(dt, { speed: 0, drifting: false, boosting: false, x: bike.x, y: bike.y, angle: bike.angle, vx: 0, vy: 0 });
      audio.updateBike(bike, false);
    }

    // Smooth camera with velocity look-ahead
    const lookX = bike.x + bike.vx * 0.28;
    const lookY = bike.y + bike.vy * 0.24;
    const ease = 1 - Math.exp(-5.5 * dt);
    view.x += (lookX - view.x) * ease;
    view.y += (lookY - view.y) * ease;

    const halfW = canvas.width / 2;
    const halfH = canvas.height / 2;
    const minX = Math.min(world.width / 2, Math.max(20, halfW - 32));
    const maxX = Math.max(world.width / 2, world.width - halfW + 32);
    const minY = Math.min(world.height / 2, Math.max(24, halfH - 28));
    const maxY = Math.max(world.height / 2, world.height - halfH + 28);
    view.x = Math.max(minX, Math.min(maxX, view.x));
    view.y = Math.max(minY, Math.min(maxY, view.y));

    let sx = 0;
    let sy = 0;
    if (shake > 0.1) {
      sx = (Math.random() - 0.5) * shake * 2;
      sy = (Math.random() - 0.5) * shake * 2;
      shake *= Math.exp(-14 * dt);
    } else {
      shake = 0;
    }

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
    if (screen === 'play' && introState === 'ride_to_shop') {
      world.drawObjectiveMarker(ctx, CLUCK_OFF_TARGET, t, bike);
    }
    world.drawNPCs(ctx);
    world.drawSpray(ctx);
    drawBike();
    world.drawOverhangs(ctx, view);
    world.drawAtmosphere(ctx, view, dt, bike);

    ctx.restore();

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

boot();
