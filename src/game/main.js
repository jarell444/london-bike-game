// Main Game Loop, Camera, Settings, Cutscene, Mission 1, One Plop Interior, and HUD

import { SoundEngine } from '../engine/audio.js';
import { InputManager } from '../engine/input.js';
import { BikePhysics } from './physics.js';
import { World } from './world.js';
import { TrafficManager } from './traffic.js';
import { DialogueController } from './dialogue.js';
import { OnePlopInterior, ONE_PLOP_DOOR_OUTSIDE, UPGRADE_CATALOG } from './interior.js';
import { MissionManager } from './mission.js';

const STORAGE_KEY = 'soddenGreen.v2.settings';
const SAVE_KEY = 'soddenGreen.v2.save';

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
  const defaults = { steeringMode: 'direct', sfx: true, music: true, touchOpacity: 85, devMode: false };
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
    // ignore storage errors
  }
}

function loadSave() {
  const defaults = { wallet: 0, upgrades: { motor: false, battery: false, tyres: false }, mission1Done: false };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      wallet: typeof parsed.wallet === 'number' ? parsed.wallet : 0,
      upgrades: { ...defaults.upgrades, ...(parsed.upgrades || {}) },
      mission1Done: Boolean(parsed.mission1Done),
    };
  } catch {
    return defaults;
  }
}

function writeSave(data) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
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
  const missionModal = document.getElementById('mission-modal');
  const shopModal = document.getElementById('shop-modal');
  const shopWalletEl = document.getElementById('shop-wallet');
  const shopItemsEl = document.getElementById('shop-items');
  const shopSubEl = document.getElementById('shop-sub');
  const btnCloseShop = document.getElementById('btn-close-shop');

  const hud = document.getElementById('hud');
  const chaseHud = document.getElementById('chase-hud');
  const chaseStatus = document.getElementById('chase-status');
  const chasePct = document.getElementById('chase-pct');
  const chaseFill = document.getElementById('chase-fill');
  const touchLayer = document.getElementById('touch-layer');
  const toastEl = document.getElementById('toast');
  const shopLabels = document.getElementById('shop-labels');
  const lblTill = document.getElementById('lbl-till');
  const lblUpgrades = document.getElementById('lbl-upgrades');
  const lblExit = document.getElementById('lbl-exit');
  const talkPrompt = document.getElementById('btn-talk-prompt');
  const talkPromptLabel = document.getElementById('talk-prompt-label');

  const hudZone = document.getElementById('hud-zone');
  const hudObjective = document.getElementById('hud-objective');
  const hudSpeed = document.getElementById('hud-speed');
  const hudBoostBar = document.getElementById('hud-boost-bar');
  const hudWallet = document.getElementById('hud-wallet');

  const missionPayoutEl = document.getElementById('mission-payout');
  const missionWalletEl = document.getElementById('mission-wallet');
  const btnKeepRiding = document.getElementById('btn-keep-riding');
  const btnReplayMission = document.getElementById('btn-replay-mission');

  const btnStart = document.getElementById('btn-start');
  const btnOpenSettings = document.getElementById('btn-open-settings');
  const btnHudSettings = document.getElementById('btn-hud-settings');
  const btnCloseSettings = document.getElementById('btn-close-settings');
  const btnMenu = document.getElementById('btn-menu');
  const btnReplayIntro = document.getElementById('btn-replay-intro');
  const btnResetSave = document.getElementById('btn-reset-save');

  const setSteeringBtn = document.getElementById('set-steering');
  const setSfxBtn = document.getElementById('set-sfx');
  const setMusicBtn = document.getElementById('set-music');
  const setOpacityInput = document.getElementById('set-opacity');
  const setOpacityVal = document.getElementById('set-opacity-val');
  const setDevModeBtn = document.getElementById('set-devmode');

  if (EMBEDDED_ASSETS.menuBg) {
    titleScreen.style.backgroundImage = `url("${EMBEDDED_ASSETS.menuBg}")`;
  }

  const saveData = loadSave();

  const audio = new SoundEngine();
  const input = new InputManager();
  const world = new World(textures);
  const traffic = new TrafficManager();
  const interior = new OnePlopInterior(textures);
  const bike = new BikePhysics(364, 114);
  bike.angle = Math.PI;
  bike.upgrades = { ...saveData.upgrades };

  const dialogue = new DialogueController(audio);

  let screen = 'title'; // 'title' | 'play'
  let locationMode = 'street'; // 'street' | 'one_plop'
  let settingsOpen = false;
  let missionModalOpen = false;
  let shopOpen = false;
  let shake = 0;
  let toastTimer = 0;
  const view = { x: bike.x, y: bike.y };

  function showToast(msg, seconds = 2.8) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    toastTimer = seconds;
  }

  function syncWalletUI() {
    const formatted = `£${mission.wallet.toLocaleString('en-GB')}`;
    hudWallet.textContent = formatted;
    shopWalletEl.textContent = formatted;
  }

  function persistProgress() {
    saveData.wallet = mission.wallet;
    saveData.upgrades = { ...bike.upgrades };
    writeSave(saveData);
  }

  const mission = new MissionManager(world, bike, audio, dialogue, {
    onObjective: (text) => {
      hudObjective.textContent = text;
    },
    onToast: (msg, sec) => showToast(msg, sec),
    onShake: (amt) => {
      shake = Math.max(shake, amt);
    },
    onWalletChange: () => {
      syncWalletUI();
      persistProgress();
    },
    onLockInput: () => {
      input.reset();
      touchLayer.hidden = true;
      talkPrompt.hidden = true;
    },
    onUnlockInput: () => {
      if (screen === 'play' && !settingsOpen && !missionModalOpen && !shopOpen) {
        touchLayer.hidden = false;
      }
    },
    onMissionComplete: (payout, total) => {
      saveData.mission1Done = true;
      persistProgress();
      missionPayoutEl.textContent = `+£${payout.toLocaleString('en-GB')}`;
      missionWalletEl.textContent = `£${total.toLocaleString('en-GB')}`;
      missionModalOpen = true;
      missionModal.hidden = false;
      touchLayer.hidden = true;
      input.reset();
      showToast('Head into One Plop right across Mews Backstreet to spend your cash!', 4.2);
    },
  });
  mission.wallet = saveData.wallet;

  function enterOnePlop() {
    locationMode = 'one_plop';
    stage.classList.add('indoor-mode');
    bike.vx = 0;
    bike.vy = 0;
    bike.speed = 0;
    input.reset();
    interior.enter();
    audio.playShopBell();
    audio.setIndoorMode(true);
    showToast('Welcome to One Plop! Walk to Upgrades or the Till.', 3.0);
  }

  function exitOnePlop() {
    locationMode = 'street';
    stage.classList.remove('indoor-mode');
    bike.x = ONE_PLOP_DOOR_OUTSIDE.x;
    bike.y = ONE_PLOP_DOOR_OUTSIDE.y + 10;
    bike.vx = 0;
    bike.vy = 0;
    bike.speed = 0;
    bike.angle = Math.PI / 2;
    view.x = bike.x;
    view.y = bike.y;
    input.reset();
    audio.playShopBell();
    audio.setIndoorMode(false);
    showToast('Back on Mews Backstreet!', 2.0);
  }

  function renderShopItems(focusMode = 'bench') {
    syncWalletUI();
    shopSubEl.textContent =
      focusMode === 'till'
        ? '"Blue Slush or dodgy bike parts, mate? Cash only, no receipts."'
        : 'Dodgy back-room e-bike parts & corner-shop fuel';

    shopItemsEl.innerHTML = '';
    for (const item of UPGRADE_CATALOG) {
      const owned = !item.consumable && Boolean(bike.upgrades[item.id]);
      const effectivePrice = settings.devMode ? 0 : item.price;
      const canAfford = mission.wallet >= effectivePrice;

      const row = document.createElement('div');
      row.className = `shop-item${owned ? ' owned' : ''}`;

      const info = document.createElement('div');
      info.className = 'shop-item-info';
      info.innerHTML = `
        <div class="shop-item-top">
          <span class="shop-item-name">${item.name}</span>
          <span class="shop-item-badge">${item.badge}</span>
        </div>
        <div class="shop-item-desc">${item.desc}</div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `shop-buy-btn${owned ? ' fitted' : ''}`;

      if (owned) {
        btn.textContent = 'FITTED';
        btn.disabled = true;
      } else {
        btn.textContent = settings.devMode ? 'FREE' : `£${item.price}`;
        btn.disabled = !canAfford;
        btn.addEventListener('click', () => {
          if (mission.wallet < effectivePrice) return;
          mission.wallet -= effectivePrice;
          if (item.consumable) {
            bike.boostEnergy = 1;
            bike.slushTimer = 45;
            showToast('Blue Slush downed! Full E-Boost + 45s sugar rush!', 3.2);
          } else {
            bike.upgrades[item.id] = true;
            showToast(`${item.name} fitted to your e-bike!`, 3.2);
          }
          audio.playCash();
          syncWalletUI();
          persistProgress();
          renderShopItems(focusMode);
        });
      }

      row.appendChild(info);
      row.appendChild(btn);
      shopItemsEl.appendChild(row);
    }
  }

  function openShop(focusMode = 'bench') {
    audio.playClick();
    shopOpen = true;
    input.reset();
    touchLayer.hidden = true;
    talkPrompt.hidden = true;
    renderShopItems(focusMode);
    shopModal.hidden = false;
  }

  function closeShop() {
    audio.playClick();
    shopOpen = false;
    shopModal.hidden = true;
    if (screen === 'play' && !settingsOpen && !missionModalOpen) {
      touchLayer.hidden = false;
    }
  }

  btnCloseShop.addEventListener('click', closeShop);

  input.onFirstInteraction = () => audio.unlock();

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
    setDevModeBtn.textContent = settings.devMode ? 'ON' : 'OFF';
    setDevModeBtn.classList.toggle('on', settings.devMode);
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

  setDevModeBtn.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    settings.devMode = !settings.devMode;
    applySettings();
    showToast(
      settings.devMode
        ? 'Dev Mode ON — all One Plop upgrades are FREE!'
        : 'Dev Mode OFF — normal upgrade prices restored.',
      2.6
    );
  });

  btnResetSave.addEventListener('click', () => {
    audio.playClick();
    saveData.wallet = 0;
    saveData.upgrades = { motor: false, battery: false, tyres: false };
    saveData.mission1Done = false;
    mission.wallet = 0;
    bike.upgrades = { motor: false, battery: false, tyres: false };
    bike.slushTimer = 0;
    writeSave(saveData);
    syncWalletUI();
    closeSettings();
    missionModalOpen = false;
    missionModal.hidden = true;
    shopOpen = false;
    shopModal.hidden = true;
    locationMode = 'street';
    stage.classList.remove('indoor-mode');
    audio.setIndoorMode(false);
    screen = 'play';
    titleScreen.hidden = true;
    hud.hidden = false;
    touchLayer.hidden = true;
    mission.startFreshStory();
    view.x = 364;
    view.y = 92;
    showToast('Save data cleared — starting fresh!', 2.6);
  });

  btnReplayIntro.addEventListener('click', () => {
    closeSettings();
    missionModalOpen = false;
    missionModal.hidden = true;
    shopOpen = false;
    shopModal.hidden = true;
    locationMode = 'street';
    stage.classList.remove('indoor-mode');
    audio.setIndoorMode(false);
    screen = 'play';
    titleScreen.hidden = true;
    hud.hidden = false;
    touchLayer.hidden = true;
    mission.startFreshStory();
    view.x = 364;
    view.y = 92;
  });

  btnKeepRiding.addEventListener('click', () => {
    audio.playClick();
    missionModalOpen = false;
    missionModal.hidden = true;
    if (screen === 'play') touchLayer.hidden = false;
  });

  btnReplayMission.addEventListener('click', () => {
    audio.playClick();
    missionModalOpen = false;
    missionModal.hidden = true;
    locationMode = 'street';
    stage.classList.remove('indoor-mode');
    audio.setIndoorMode(false);
    touchLayer.hidden = false;
    mission.startMissionOnly();
  });

  btnStart.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    screen = 'play';
    titleScreen.hidden = true;
    hud.hidden = false;
    if (mission.state === 'idle') {
      if (saveData.mission1Done) {
        mission.state = 'complete';
        bike.reset(324, 376);
        bike.angle = Math.PI;
        view.x = bike.x;
        view.y = bike.y;
        touchLayer.hidden = false;
        hudObjective.textContent = 'Free Ride · Weave traffic or visit One Plop';
        showToast(`Welcome back! £${mission.wallet.toLocaleString('en-GB')} in your wallet.`, 3.0);
      } else {
        touchLayer.hidden = true;
        mission.startFreshStory();
        view.x = 364;
        view.y = 92;
      }
    } else if (!mission.isPlayerControlLocked() && !missionModalOpen && !shopOpen) {
      touchLayer.hidden = false;
    }
  });

  btnMenu.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    audio.setChaseMode(false);
    audio.setIndoorMode(false);
    screen = 'title';
    input.reset();
    dialogue.close();
    missionModalOpen = false;
    missionModal.hidden = true;
    shopOpen = false;
    shopModal.hidden = true;
    chaseHud.hidden = true;
    titleScreen.hidden = false;
    hud.hidden = true;
    touchLayer.hidden = true;
    talkPrompt.hidden = true;
    toastEl.hidden = true;
  });

  function isNearOnePlopDoor() {
    if (locationMode !== 'street' || mission.state === 'chase' || mission.isPlayerControlLocked()) return false;
    return Math.hypot(bike.x - ONE_PLOP_DOOR_OUTSIDE.x, bike.y - ONE_PLOP_DOOR_OUTSIDE.y) < 34;
  }

  function handleContextAction() {
    if (locationMode === 'one_plop') {
      const p = interior.getActivePrompt();
      if (!p) return false;
      if (p.id === 'exit') {
        exitOnePlop();
        return true;
      }
      if (p.id === 'bench' || p.id === 'till') {
        openShop(p.id);
        return true;
      }
      return false;
    }

    if (mission.triggerAction()) return true;

    if (isNearOnePlopDoor() && bike.speed < 36) {
      enterOnePlop();
      return true;
    }
    return false;
  }

  talkPrompt.addEventListener('click', () => {
    audio.unlock();
    handleContextAction();
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'escape') {
      if (shopOpen) { closeShop(); return; }
      if (settingsOpen) { closeSettings(); return; }
    }
    if (screen !== 'play' || settingsOpen || missionModalOpen || shopOpen) return;

    if (dialogue.active) {
      if (k === 'e' || k === 'enter' || k === ' ') {
        e.preventDefault();
        dialogue.advance();
      }
      return;
    }

    if (k === 'e' || k === 'enter') {
      if (handleContextAction()) {
        e.preventDefault();
      }
    }
  });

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
    if (mission.state === 'cutscene' && !mission.cutsceneRider.mounted) return;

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
    if (locationMode === 'one_plop') {
      hudSpeed.textContent = '0';
      hudZone.textContent = 'ONE PLOP · INTERIOR';
      hudBoostBar.style.width = `${Math.round(bike.boostEnergy * 100)}%`;
      hudBoostBar.classList.remove('boosting');
      chaseHud.hidden = true;

      if (!settingsOpen && !shopOpen) {
        const p = interior.getActivePrompt();
        if (p) {
          talkPrompt.hidden = false;
          talkPromptLabel.textContent = p.label;
        } else {
          talkPrompt.hidden = true;
        }
      } else {
        talkPrompt.hidden = true;
      }
      return;
    }

    hudSpeed.textContent = String(bike.getMph());
    hudZone.textContent = world.getZoneName(bike.x, bike.y);
    hudBoostBar.style.width = `${Math.round(bike.boostEnergy * 100)}%`;
    hudBoostBar.classList.toggle('boosting', bike.boosting);

    if (mission.state === 'chase') {
      chaseHud.hidden = false;
      const pct = Math.min(100, Math.max(0, Math.round(mission.escapeProgress)));
      chasePct.textContent = `${pct}%`;
      chaseFill.style.width = `${pct}%`;
      const losingHim = !mission.hasLOS;
      chaseHud.classList.toggle('escaping', losingHim);
      chaseStatus.textContent = losingHim
        ? 'OUT OF SIGHT — LOSING HIM!'
        : 'SPOTTED! BREAK LINE OF SIGHT';
    } else {
      chaseHud.hidden = true;
    }

    if (!dialogue.active && !settingsOpen && !missionModalOpen && !shopOpen && !mission.isPlayerControlLocked()) {
      const mPrompt = mission.getActionPrompt();
      if (mPrompt) {
        talkPrompt.hidden = false;
        talkPromptLabel.textContent = mPrompt.label;
      } else if (isNearOnePlopDoor()) {
        talkPrompt.hidden = false;
        talkPromptLabel.textContent =
          bike.speed < 36 ? 'ENTER ONE PLOP' : 'SLOW DOWN TO ENTER ONE PLOP';
      } else {
        talkPrompt.hidden = true;
      }
    } else {
      talkPrompt.hidden = true;
    }
  }

  applySettings();
  syncWalletUI();

  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const t = now / 1000;

    if (screen === 'play' && !settingsOpen && !missionModalOpen && !shopOpen) {
      if (locationMode === 'one_plop') {
        const inp = input.getState();
        interior.update(dt, inp);
        audio.updateBike(bike, false);
        updateHUD();
      } else if (dialogue.active) {
        dialogue.update(dt);
        world.update(dt, { speed: 0, drifting: false, boosting: false, x: bike.x, y: bike.y, angle: bike.angle, vx: 0, vy: 0 });
        audio.updateBike(bike, false);
        updateHUD();
      } else {
        if (!mission.isPlayerControlLocked()) {
          const inp = input.getState();
          bike.update(dt, inp, world, {
            onKerbHop: (intensity) => audio.playKerbHop(intensity),
            onWallBump: (intensity) => {
              audio.playWallBump(intensity);
              shake = Math.max(shake, intensity * 4.5);
            },
          });
        }
        mission.update(dt);
        traffic.update(dt, bike, !mission.isPlayerControlLocked(), {
          onHorn: () => audio.playHorn(),
          onBump: (intensity) => {
            audio.playWallBump(intensity);
            shake = Math.max(shake, intensity * 5.2);
          },
          onNearMiss: (bonus) => {
            mission.wallet += bonus;
            bike.boostEnergy = Math.min(1, bike.boostEnergy + 0.25);
            audio.playNearMiss();
            syncWalletUI();
            persistProgress();
          },
        });
        world.update(dt, mission.isPlayerControlLocked() ? { speed: 0, drifting: false, boosting: false, x: bike.x, y: bike.y, angle: bike.angle, vx: 0, vy: 0 } : bike);
        audio.updateBike(bike, !mission.isPlayerControlLocked());
        updateHUD();
      }

      if (toastTimer > 0) {
        toastTimer -= dt;
        if (toastTimer <= 0) toastEl.hidden = true;
      }
    } else {
      if (locationMode === 'street') {
        traffic.update(dt, bike, false);
        world.update(dt, { speed: 0, drifting: false, boosting: false, x: bike.x, y: bike.y, angle: bike.angle, vx: 0, vy: 0 });
      }
      audio.updateBike(bike, false);
    }

    if (locationMode === 'one_plop') {
      const anchors = interior.draw(ctx, t, world);
      if (screen === 'play' && !shopOpen && !settingsOpen) {
        shopLabels.hidden = false;
        const rect = canvas.getBoundingClientRect();
        const sRect = stage.getBoundingClientRect();
        const offX = rect.left - sRect.left;
        const offY = rect.top - sRect.top;
        const place = (el, a) => {
          el.style.left = `${offX + a.nx * rect.width}px`;
          el.style.top = `${offY + a.ny * rect.height}px`;
          el.classList.toggle('active', a.active);
        };
        place(lblTill, anchors.till);
        place(lblUpgrades, anchors.upgrades);
        place(lblExit, anchors.exit);
      } else {
        shopLabels.hidden = true;
      }
      requestAnimationFrame(frame);
      return;
    }

    shopLabels.hidden = true;

    // Street camera
    const focusX =
      mission.state === 'cutscene' && !mission.cutsceneRider.mounted
        ? mission.cutsceneRider.x
        : bike.x + bike.vx * 0.28;
    const focusY =
      mission.state === 'cutscene' && !mission.cutsceneRider.mounted
        ? mission.cutsceneRider.y + 20
        : bike.y + bike.vy * 0.24;

    const ease = 1 - Math.exp(-5.5 * dt);
    view.x += (focusX - view.x) * ease;
    view.y += (focusY - view.y) * ease;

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
    if (screen === 'play') {
      const marker = mission.getObjectiveMarker();
      if (marker) world.drawObjectiveMarker(ctx, marker, t, bike);
    }
    world.drawNPCs(ctx);
    traffic.drawPedestrians(ctx);
    world.drawSpray(ctx);
    traffic.drawVehicles(ctx);
    drawBike();
    mission.drawExtras(ctx, textures, t);
    traffic.drawPopups(ctx);
    world.drawOverhangs(ctx, view);
    if (screen === 'play' && mission.state !== 'chase') {
      world.drawEntranceBeacon(
        ctx,
        ONE_PLOP_DOOR_OUTSIDE.x,
        ONE_PLOP_DOOR_OUTSIDE.y - 4,
        t,
        isNearOnePlopDoor()
      );
    }
    traffic.drawHeadlights(ctx);
    world.drawAtmosphere(ctx, view, dt, bike);

    ctx.restore();

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

boot();
