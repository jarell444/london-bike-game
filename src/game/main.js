import { phoneSave, createNokoff } from './nokoff.js';
import { paintCivilian, dressNeighbourhood } from './civilians.js';
import { clampCamera } from './city.js';
import { rideTotals, chapters, completedChapters, replayCheckpoint, availablePins, pinTypes, places } from './progress.js';
import { setupGuide } from './guide.js';
import { recordActivity, invitationReady, SalboMission, SALBO_CALL, SALBO_MEET, SALBO_RETURN } from './salbo.js';
import { StreetLife } from './streets.js';
import { playTrain, forecourtWeather } from './train.js';
// Main Game Loop, Camera, Settings, Cutscene, Mission 1, One Plop Interior, and HUD

import { SoundEngine } from '../engine/audio.js';
import { InputManager } from '../engine/input.js';
import { BikePhysics } from './physics.js';
import { World } from './world.js';
import { TrafficManager } from './traffic.js';
import { PoliceManager } from './police.js';
import {
  DialogueController,
  LEROY_HOUSE_CALL_SCRIPT,
  LEROY_M2_BRIEF_SCRIPT,
  M2_PARK_DROP_SCRIPT,
  M2_ALLEY_DROP_SCRIPT,
  LEROY_M2_PAYOUT_SCRIPT,
  LEROY_IDLE_SCRIPT,
} from './dialogue.js';
import {
  CornerShopInterior,
  CORNER_SHOPS,
  UPGRADE_CATALOG,
  TILL_CATALOG,
  BAG_MAX_PER_ITEM,
} from './interior.js';
import {
  LockupInterior,
  LOCKUP_DOOR_OUTSIDE,
  OUTFIT_CATALOG,
  BIKE_CATALOG,
  buildStyledRiderSprites,
} from './garage.js';
import {
  CluckOffInterior,
  CLUCK_OFF_DOOR_OUTSIDE,
  DeliveryManager,
} from './cluckoff.js';
import {
  LeroyInterior,
  LEROY_DOOR_OUTSIDE,
  GreenRunMission,
  LeroyHustleManager,
} from './leroy.js';
import { MinimapRenderer } from './minimap.js';
import { MissionManager } from './mission.js';

const STORAGE_KEY = 'soddenGreen.v2.settings';
const SAVE_KEY = 'soddenGreen.v2.save';

function loadImages(assetMap) {
  const entries = Object.entries(assetMap).filter(([key]) => key !== 'arrival');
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
  const defaults = { minimapZoom: 'Wide', steeringMode: 'direct', sfx: true, music: true, touchOpacity: 85, devMode: false, autoCheck: false };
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

function defaultBikeStats() {
  return { motor: 0, torque: 0, battery: 0, tyres: 0 };
}

function defaultBag() {
  return { slush: 0, beers: 0, meal: 0, cigs: 0 };
}

function normalizeBag(raw) {
  const base = defaultBag();
  if (!raw || typeof raw !== 'object') return base;
  for (const key of Object.keys(base)) {
    const val = raw[key];
    if (typeof val === 'number' && Number.isFinite(val)) {
      base[key] = Math.max(0, Math.min(BAG_MAX_PER_ITEM, Math.floor(val)));
    }
  }
  return base;
}

function normalizeBikeStats(raw) {
  const base = defaultBikeStats();
  if (!raw || typeof raw !== 'object') return base;
  for (const key of Object.keys(base)) {
    const val = raw[key];
    // Seamlessly migrate old boolean upgrades (true -> level 1)
    if (typeof val === 'boolean') base[key] = val ? 1 : 0;
    else if (typeof val === 'number' && Number.isFinite(val)) base[key] = Math.max(0, Math.min(5, Math.floor(val)));
  }
  return base;
}

function loadSave(raw) {
  const defaults = {
    phone:phoneSave(), stats: rideTotals(), mapIntro:false,
    wallet: 0,
    activeBike: 'starter',
    ownedBikes: ['starter'],
    bikes: { starter: defaultBikeStats() },
    bag: defaultBag(),
    activeOutfit: 'royal_blue',
    ownedOutfits: ['royal_blue'],
    mission1Done: false,
    visitedLockup: false,
    leroyCalled: false,
    mission2Done: false,
    salboStage: "waiting",
    rivalActivity: false,
    roamingSeconds: 0,
  };
  try {
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    const activeBike = typeof parsed.activeBike === 'string' ? parsed.activeBike : 'starter';
    const bikes = {};
    if (parsed.bikes && typeof parsed.bikes === 'object') {
      for (const [id, stats] of Object.entries(parsed.bikes)) {
        bikes[id] = normalizeBikeStats(stats);
      }
    }
    if (!bikes.starter) {
      bikes.starter = normalizeBikeStats(parsed.upgrades);
    }
    const ownedBikes = Array.isArray(parsed.ownedBikes) && parsed.ownedBikes.length > 0
      ? Array.from(new Set(['starter', ...parsed.ownedBikes]))
      : ['starter'];
    const ownedOutfits = Array.isArray(parsed.ownedOutfits) && parsed.ownedOutfits.length > 0
      ? Array.from(new Set(['royal_blue', ...parsed.ownedOutfits]))
      : ['royal_blue'];
    const activeOutfit = typeof parsed.activeOutfit === 'string' && ownedOutfits.includes(parsed.activeOutfit)
      ? parsed.activeOutfit
      : 'royal_blue';
    return {
      phone:phoneSave(parsed.phone), stats: rideTotals(parsed.stats),
      mapIntro: parsed.salboStage==='done' && parsed.mapIntro===true,
      wallet: typeof parsed.wallet === 'number' ? parsed.wallet : 0,
      activeBike: ownedBikes.includes(activeBike) ? activeBike : 'starter',
      ownedBikes,
      bikes,
      bag: normalizeBag(parsed.bag),
      activeOutfit,
      ownedOutfits,
      mission1Done: Boolean(parsed.mission1Done),
      visitedLockup: Boolean(parsed.visitedLockup),
      leroyCalled: Boolean(parsed.leroyCalled),
      mission2Done: Boolean(parsed.mission2Done),
      rivalActivity: !!parsed.mission2Done && parsed.rivalActivity === true,
      roamingSeconds: parsed.mission2Done && Number.isFinite(parsed.roamingSeconds)
        ? Math.max(0, Math.min(120, parsed.roamingSeconds)) : 0,
      salboStage: parsed.mission2Done && ['collect','drop','meet','return','done'].includes(parsed.salboStage)
        ? parsed.salboStage : 'waiting',
    };
  } catch {
    return defaults;
  }
}

function validateCheckpoint(p) {
  const validList = (ids, catalog) => Array.isArray(ids) &&
    ids.every(id => catalog.some(item => item.id === id));
  const validCounts = (values, defaults, max) => values && Object.keys(defaults).every(
    key => Number.isInteger(values[key]) && values[key] >= 0 && values[key] <= max
  );
  if (!p ||
      !Number.isSafeInteger(p.wallet) || p.wallet < 0 ||
      !validList(p.ownedBikes, BIKE_CATALOG) || !p.ownedBikes.includes(p.activeBike) ||
      !validList(p.ownedOutfits, OUTFIT_CATALOG) || !p.ownedOutfits.includes(p.activeOutfit) ||
      !p.bikes || !p.bag || !Object.keys(p.bikes).every(id => p.ownedBikes.includes(id)) ||
      !validCounts(p.bag, defaultBag(), BAG_MAX_PER_ITEM) ||
      !p.ownedBikes.every(id => validCounts(p.bikes[id], defaultBikeStats(), 5)) ||
      !p.ownedBikes.includes('starter') ||
      !p.ownedOutfits.includes('royal_blue') ||
      !['mission1Done','visitedLockup','leroyCalled','mission2Done'].every(k => typeof p[k] === 'boolean')) {
    throw new Error('Invalid backup');
  }
}

let checkpointRevision = 0;
function readCheckpoint() {
  let latest = null;
  for (const read of [() => localStorage.getItem(SAVE_KEY), () => window.SaveFiles?.readCheckpoint?.()]) {
    try {
      const raw = read();
      if (!raw) continue;
      const p = JSON.parse(raw);
      if (!Number.isSafeInteger(p.wallet) || p.wallet < 0 || typeof p.mission1Done !== 'boolean') continue;
      if (p.revision !== undefined) validateCheckpoint(p);
      const revision = Number.isSafeInteger(p.revision) ? p.revision : 0;
      if (!latest || revision > checkpointRevision) {
        latest = raw;
        checkpointRevision = revision;
      }
    } catch { /* Try the other store independently. */ }
  }
  return latest;
}

function writeSave(data) {
  const raw = JSON.stringify({...data, revision: ++checkpointRevision});
  let local = false, native = false;
  try {
    localStorage.setItem(SAVE_KEY, raw);
    local = true;
  } catch { /* Android may still have space. */ }
  try { native = !!window.SaveFiles?.storeCheckpoint?.(raw); } catch {}
  return local || native;
}

async function boot() {
  const textures = await loadImages(EMBEDDED_ASSETS);
  const settings = loadSettings();
  setupGuide();

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d', { alpha: false });
  const stage = document.getElementById('stage');

  const titleScreen = document.getElementById('title-screen');
  const settingsModal = document.getElementById('settings-modal');
  const missionBanner = document.getElementById('mission-banner');
  const missionBannerTitle = document.getElementById('mission-banner-title');
  const missionBannerSub = document.getElementById('mission-banner-sub');
  const shopModal = document.getElementById('shop-modal');
  const shopTitleEl = document.getElementById('shop-title');
  const shopWalletEl = document.getElementById('shop-wallet');
  const shopItemsEl = document.getElementById('shop-items');
  const shopSubEl = document.getElementById('shop-sub');
  const btnCloseShop = document.getElementById('btn-close-shop');

  const btnBag = document.getElementById('btn-bag');
  const hudBagCount = document.getElementById('hud-bag-count');
  const hudBuffs = document.getElementById('hud-buffs');
  const bagModal = document.getElementById('bag-modal');
  const btnCloseBag = document.getElementById('btn-close-bag');
  const bagGrid = document.getElementById('bag-grid');
  const bagDetailIcon = document.getElementById('bag-detail-icon');
  const bagDetailName = document.getElementById('bag-detail-name');
  const bagDetailTag = document.getElementById('bag-detail-tag');
  const bagDetailDesc = document.getElementById('bag-detail-desc');
  const btnUseBagItem = document.getElementById('btn-use-bag-item');

  const hud = document.getElementById('hud');
  const minimapBox = document.getElementById('minimap-box');
  const minimapCanvas = document.getElementById('minimap-canvas');
  const fullmapModal = document.getElementById('fullmap-modal');
  const fullmapCanvas = document.getElementById('fullmap-canvas');
  const pinInfo = document.getElementById('pin-info');
  const pinKey = document.getElementById('pin-key');
  const legLeroy = document.getElementById('leg-leroy');

  const phonePopup = document.getElementById('phone-popup');
  const phoneBody = document.getElementById('phone-body');
  const phoneCallerEl = document.getElementById('phone-caller');
  const btnAnswerPhone = document.getElementById('btn-answer-phone');
  const phoneTimerFill = document.getElementById('phone-timer-fill');

  const policeHud = document.getElementById('police-hud');
  const badges = [...policeHud.querySelectorAll('.heat-badge')];
  let escapeUntil = 0, escapedLevel = 0;
  const policeFill = document.getElementById('police-fill');
  const chaseHud = document.getElementById('chase-hud');
  const chaseStatus = document.getElementById('chase-status');
  const chasePct = document.getElementById('chase-pct');
  const chaseFill = document.getElementById('chase-fill');
  const deliveryHud = document.getElementById('delivery-hud');
  const deliveryDest = document.getElementById('delivery-dest');
  const deliveryTime = document.getElementById('delivery-time');
  const foodMeter = document.getElementById('food-meter');
  const foodValue = document.getElementById('food-value');
  const foodFill = document.getElementById('food-fill');
  const deliveryFill = document.getElementById('delivery-fill');
  const touchLayer = document.getElementById('touch-layer');
  const toastEl = document.getElementById('toast');
  const shopLabels = document.getElementById('shop-labels');
  const lblTill = document.getElementById('lbl-till');
  const lblUpgrades = document.getElementById('lbl-upgrades');
  const lblExit = document.getElementById('lbl-exit');
  const interactBtn = document.getElementById('btn-interact');
  const interactVerbEl = document.getElementById('interact-verb');
  const interactSubEl = document.getElementById('interact-sub');

  const hudZone = document.getElementById('hud-zone');
  const hudObjective = document.getElementById('hud-objective');
  const garageHeat = document.getElementById('garage-heat');
  const customerLine = document.getElementById('customer-line');
  const zoomBtn = document.getElementById('set-zoom');
  const zoomRanges = { Close: 0.75, Normal: 1, Wide: 1.5, 'Extra Wide': 2 };
  const zoomNames = Object.keys(zoomRanges);
  let objectiveTimer;
  let lastObjective = '';
  function expandObjective(open) {
    clearTimeout(objectiveTimer);
    hudObjective.setAttribute('aria-expanded', String(open));
  }
  hudObjective.addEventListener('click', () => {
    expandObjective(hudObjective.getAttribute('aria-expanded') !== 'true');
  });
  // Wait until street view is visible so indoor job briefings don't expire unseen.
  function revealObjective() {
    if (lastObjective === hudObjective.textContent) return;
    lastObjective = hudObjective.textContent;
    expandObjective(true);
    objectiveTimer = setTimeout(() => expandObjective(false), 3500);
  }

  const hudSpeed = document.getElementById('hud-speed');
  const hudBoostBar = document.getElementById('hud-boost-bar');
  const hudWallet = document.getElementById('hud-wallet');

  const btnStart = document.getElementById('btn-start');
  const btnOpenSettings = document.getElementById('btn-open-settings');
  const btnHudSettings = document.getElementById('btn-hud-settings');
  const btnCloseSettings = document.getElementById('btn-close-settings');
  const pause = document.getElementById('pause');
  const guidePanel = document.getElementById('guide');
  const btnMenu = document.getElementById('btn-menu');
  const btnReplayIntro = document.getElementById('btn-replay-intro');
  const btnResetSave = document.getElementById('btn-reset-save');

  const setSteeringBtn = document.getElementById('set-steering');
  const setSfxBtn = document.getElementById('set-sfx');
  const setMusicBtn = document.getElementById('set-music');
  const setOpacityInput = document.getElementById('set-opacity');
  const setOpacityVal = document.getElementById('set-opacity-val');
  const setDevModeBtn = document.getElementById('set-devmode');

  const tips = ['Change outfits at the lock-up to lose the Feds.', 'Tap your objective to read it in full.', 'Crashes cost you money on food deliveries.'];
  document.querySelector('#splash small').textContent = tips[Math.floor(Math.random() * tips.length)];
  if (EMBEDDED_ASSETS.menuBg) {
    titleScreen.style.backgroundImage = `url("${EMBEDDED_ASSETS.menuBg}")`;
  }
  if (EMBEDDED_ASSETS.nkframe) {
    phoneBody.style.backgroundImage = `url("${EMBEDDED_ASSETS.nkframe}")`;
  }

  const checkpoint = readCheckpoint();
  let replay = null;
  const saveData = loadSave(checkpoint);
  if (checkpoint) writeSave(saveData);
  const leroyScene = document.getElementById('leroy-scene');
  leroyScene.style.backgroundImage = 'url(' + EMBEDDED_ASSETS.leroyDesk + ')';

  const audio = new SoundEngine();
  let androidPaused = false, pageHidden = false;
  const syncAudio = () => audio.setBackground(androidPaused || pageHidden || document.hidden);
  window.setRidePaused = paused => { androidPaused = paused; syncAudio(); };
  window.addEventListener('pagehide', () => { pageHidden = true; syncAudio(); });
  window.addEventListener('pageshow', () => { pageHidden = false; syncAudio(); });
  document.addEventListener('visibilitychange', syncAudio);
  syncAudio();
  const input = new InputManager();
  const world = new World(textures);
  const traffic = new TrafficManager(textures);
  const streets = new StreetLife();
  const residents = dressNeighbourhood(traffic.peds, streets.people);
  const rival = new SalboMission(world);
  rival.stage = saveData.salboStage;
  const art = document.getElementById('forecourt');
  const drawForecourtRain = forecourtWeather(art.querySelector('canvas'));
  art.style.backgroundImage = 'url(' + EMBEDDED_ASSETS.forecourt + ')';

  function rivalStage(stage) {
    rival.stage = stage;
    saveData.salboStage = stage;
    hudObjective.textContent = rival.objective || 'Free Ride · Check your map for work';
    persistProgress();
  }

  function rivalTalk(lines, done, finalLabel) {
    input.reset();
    touchLayer.hidden = true;
    setInteractPrompt(null);
    dialogue.start(lines, () => {
      touchLayer.hidden = false;
      done();
    }, finalLabel);
  }

  let fading = false;
  async function fadeScene(swap) {
    fading = true;
    input.reset();
    const cover = document.getElementById('blackout');
    cover.hidden = false;
    await cover.animate([{opacity:0}, {opacity:1}], 360).finished;
    swap();
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    await cover.animate([{opacity:1}, {opacity:0}], 420).finished;
    cover.hidden = true;
    fading = false;
  }

  function launchPursuit(retry=false) {
    rival.startChase();
    hudObjective.textContent = rival.objective;
    streets.timer = 0;
    touchLayer.hidden = false;
    showBanner('SALBO IS AFTER YOU!', retry ? 'PACKAGE LOST · RETRY' : 'RIDE! · LOSE THE WHITE SUV',2,{sfx:'none'});
    missionBanner.classList.add('danger');
  }

  async function playConfrontation() {
    rival.stage='talk';
    touchLayer.hidden=true;
    streets.timer=0;
    await fadeScene(()=>{ art.hidden=false; });
    const lines=SALBO_MEET.map(line=>({...line,text:line.text.replace('bright blue tracksuit',
      saveData.activeOutfit==='royal_blue'?'bright blue tracksuit':'black balaclava')}));
    rivalTalk(lines, async ()=>{
      touchLayer.hidden=true;
      art.classList.add('discard');
      fading=true;
      await new Promise(resolve => setTimeout(resolve, 1100));
      audio.playSUV('door');
      await fadeScene(()=>{ art.hidden=true; art.classList.remove('discard'); });
      launchPursuit();
    },'GET MOVING');
  }

  function updateRival(dt) {
    if (mission.state !== 'complete' || !saveData.mission2Done) return;
    const previous = saveData.roamingSeconds;
    const free = rival.stage==='waiting' && !delivery.active && !hustle.active && !incomingCall &&
      !police.heat && !dialogue.active && !document.hidden;
    if (rival.stage === 'waiting' && !delivery.active && !hustle.active && !incomingCall) {
      const hint = saveData.rivalActivity || previous >= 120
        ? 'Explore Sodden Green while you wait for Leroy’s call.'
        : 'Buy an upgrade or item, or finish a paid job for Leroy or Cluck Off.';
      if (hudObjective.textContent !== hint) hudObjective.textContent = hint;
    }
    const ready = invitationReady(saveData, dt, free);
    if (Math.floor(previous/10) !== Math.floor(saveData.roamingSeconds/10)) persistProgress();
    if (ready && bannerTimer<=0 && !delivery.entering && toastTimer<=0) {
      triggerIncomingCall({caller:'LEROY',lines:SALBO_CALL,finalLabel:'ON MY WAY',
        onComplete:()=>{ touchLayer.hidden=false; rivalStage('collect'); }});
    }
    if (rival.stage==='approach') {
      rival.delay-=dt;
      if (rival.delay<=0) playConfrontation();
      return;
    }
    const event=rival.tick(dt,bike);
    if (event==='rev') audio.playSUV('rev');
    if (event==='escaped') {
      saveData.stats.rivals++;
      rivalStage('return');
      showBanner('LOST SALBO', 'RETURN TO LEROY', 2.5, {slim:true});
    } else if (event==='caught') {
      bike.reset(182,1168);
      bike.angle=Math.PI;
      view.x=bike.x;
      view.y=bike.y;
      input.reset();
      launchPursuit(true);
    } else if (event==='hit') {
      shake=9;
      audio.playWallBump(1);
      showToast('One more hit and he’s got you!',1.6);
    }
  }

  const police = new PoliceManager(world, textures);
  const shops = CORNER_SHOPS.map(shop => new CornerShopInterior(textures, shop));
  let interior = shops[0];
  const lockup = new LockupInterior(textures);
  const cluckOff = new CluckOffInterior(textures);
  const leroyHouse = new LeroyInterior(textures);
  const greenRun = new GreenRunMission();
  greenRun.syncFromSave(saveData);
  const minimap = new MinimapRenderer(minimapCanvas, fullmapCanvas, textures, world.city);
  fullmapModal.querySelector('.fullmap-head span').textContent = world.city.title.toUpperCase() + ' · MAP';
  fullmapModal.querySelector('.fullmap-card').setAttribute('aria-label', world.city.title + ' Map');
  const delivery = new DeliveryManager(residents);
  const bike = new BikePhysics(364, 114);
  bike.angle = Math.PI;
  bike.bikeModel = saveData.activeBike;
  bike.upgrades = { ...(saveData.bikes[saveData.activeBike] || defaultBikeStats()) };
  const hustle = new LeroyHustleManager(world, bike, audio, residents);

  let styledSprites = {
    riderBike: textures.riderBike,
    riderWalk: textures.riderWalk,
    riderIndoorWalk: textures.riderIndoorWalk,
    riderSide: textures.riderSide,
  };
  function refreshRiderAppearance() {
    styledSprites = buildStyledRiderSprites(textures, saveData.activeOutfit, saveData.activeBike);
    world.styledWalk = styledSprites.riderWalk;
    world.styledIndoorWalk = styledSprites.riderIndoorWalk;
    world.styledSide = styledSprites.riderSide;
  }
  refreshRiderAppearance();

  const dialogue = new DialogueController(audio);

  let screen = 'title'; // 'title' | 'play'
  let locationMode = 'street'; // 'street' | 'corner_shop' | 'lockup' | 'cluck_off' | 'leroy_house'
  let settingsOpen = false;
  let shopOpen = false;
  let bagOpen = false;
  let selectedBagItemId = TILL_CATALOG[0].id;
  let fullMapOpen = false;
  let incomingCall = null; // { caller, lines, finalLabel, onComplete, timer, duration, ringTick }
  let shake = 0;
  let toastTimer = 0;
  let bannerTimer = 0;
  const view = { x: bike.x, y: bike.y };

  function showToast(msg, seconds = 2.8) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    toastTimer = seconds;
  }

  function hideBannerImmediate() {
    missionBanner.classList.remove('show');
    missionBanner.getAnimations().forEach(animation => animation.cancel());
    bannerTimer = 0;
  }

  function showBanner(title, sub, seconds = 3.2, opts = {}) {
    const slim = Boolean(opts.slim);
    const sfx = opts.sfx || 'mission';
    missionBanner.classList.remove('danger');
    missionBannerTitle.textContent = title;
    missionBannerSub.textContent = sub;
    missionBanner.classList.toggle('slim', slim);
    missionBanner.classList.remove('show');
    void missionBanner.offsetWidth;
    missionBanner.classList.add('show');
    bannerTimer = seconds;
    if (sfx === 'delivery') {
      audio.playCash();
    } else if (sfx === 'mission') {
      audio.playMissionPassed();
    }
  }

  function showMissionPassedBanner(payout) {
    showBanner('MISSION PASSED', `+£${payout.toLocaleString('en-GB')} · LOCK-UP UNLOCKED`, 3.6, {
      slim: false,
      sfx: 'mission',
    });
  }

  function setInteractPrompt(verb, sub = '', locked = false) {
    if (!verb) {
      interactBtn.hidden = true;
      return;
    }
    interactVerbEl.textContent = verb;
    interactSubEl.textContent = sub;
    interactBtn.classList.toggle('locked', locked);
    interactBtn.hidden = false;
  }

  function syncWalletUI() {
    const checkpointName = saveData.salboStage === 'done' ? 'Wrong End of Town' :
      saveData.mission2Done ? 'Green Run' : saveData.mission1Done ? 'Phone sold' : '';
    btnStart.textContent = checkpointName || mission.wallet ? 'CONTINUE GAME' : 'START';
    if (checkpointName || mission.wallet) {
      const detail = document.createElement('small');
      detail.textContent = '£' + mission.wallet + ' · ' + (checkpointName || 'First job');
      btnStart.append(detail);
    }
    const formatted = `£${mission.wallet.toLocaleString('en-GB')}`;
    hudWallet.textContent = formatted;
    shopWalletEl.textContent = formatted;
  }

  function getBagCount(itemId) {
    return Number((saveData.bag && saveData.bag[itemId]) || 0);
  }

  function getTotalBagItems() {
    return TILL_CATALOG.reduce((sum, item) => sum + getBagCount(item.id), 0);
  }

  function syncBagUI() {
    const total = getTotalBagItems();
    hudBagCount.textContent = String(total);
    hudBagCount.hidden = total <= 0;
  }

  function persistProgress() {
    if (replay) return true;
    const change = mission.wallet - saveData.wallet;
    saveData.stats[change>0?'earned':'spent'] += Math.abs(change);
    saveData.wallet = mission.wallet;
    saveData.bikes[saveData.activeBike] = { ...bike.upgrades };
    if (!writeSave(saveData)) {
      showToast('Save failed · Export a backup in Settings', 5);
      return false;
    }
    return true;
  }

  function isLockupUnlocked() {
    return Boolean(saveData.mission1Done || mission.state === 'complete');
  }

  function syncLeroyWorldPresence() {
    if (world.npcs[1]) {
      const showOnMews =
        !saveData.mission1Done &&
        (mission.state === 'snatch_target' ||
          mission.state === 'chase' ||
          mission.state === 'sell_to_leroy' ||
          mission.state === 'sell_talk');
      world.npcs[1].hidden = !showOnMews;
    }
  }

  const nokoff=createNokoff({
    save:saveData,assets:EMBEDDED_ASSETS,audio,persist:persistProgress,map:()=>locationMode==='street'?openFullMap():showToast('Step outside to open the map.',2),
    reset:()=>input.reset(),
    canOpen:()=>screen==='play' && !fading && !dialogue.active &&
      !mission.isPlayerControlLocked() && !incomingCall && !settingsOpen && !bagOpen &&
      !shopOpen && !fullMapOpen && !pause.open && !journal.open && !guidePanel.open && art.hidden
  });

  function triggerIncomingCall(opts = {}) {
    if (fullMapOpen) closeFullMap();
    if (bagOpen) closeBag();
    streets.timer = 0;
    incomingCall = {
      caller: (opts.caller || 'LEROY').toUpperCase(),
      lines: opts.lines || [],
      finalLabel: opts.finalLabel || 'HANG UP',
      onComplete: opts.onComplete || null,
      timer: 4.0,
      duration: 4.0,
      ringTick: 1.35,
    };
    document.querySelector('.phone-screen').style.backgroundImage =
      'linear-gradient(#07091388,#070913bb),url('+EMBEDDED_ASSETS['nkwall'+saveData.phone.wall]+')';
    phoneCallerEl.textContent = incomingCall.caller;
    phoneTimerFill.style.width = '100%';
    phonePopup.classList.add('show');
    audio.playPhoneRing(saveData.phone.ring);
    if (screen === 'play' && !settingsOpen && !shopOpen && !bagOpen && !fullMapOpen) {
      touchLayer.hidden = false;
      setInteractPrompt('ANSWER', 'CALL');
    }
  }

  function answerIncomingCall() {
    if (!incomingCall) return false;
    const call = incomingCall;
    incomingCall = null;
    phonePopup.classList.remove('show');
    audio.unlock();
    audio.playClick();
    input.reset();
    touchLayer.hidden = true;
    setInteractPrompt(null);
    dialogue.start(call.lines, call.onComplete, call.finalLabel);
    return true;
  }

  function cancelIncomingCall() {
    if (!incomingCall) return;
    incomingCall = null;
    phonePopup.classList.remove('show');
  }

  phoneBody.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    answerIncomingCall();
  });

  btnAnswerPhone.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    answerIncomingCall();
  });

  function mapPins() {
    return availablePins(saveData, delivery.active || hustle.active || police.heat || replay);
  }
  function drawKey(el, labels, sheet, w, h) {
    el.replaceChildren();
    labels.forEach((label,i)=>{
      const item=document.createElement('span');
      const icon=document.createElement('i');
      icon.style.cssText='width:'+w+'px;height:'+h+'px;background-position:-'+(i*w)+'px 0';
      icon.style.backgroundImage='url('+EMBEDDED_ASSETS[sheet]+')';
      item.append(icon,label);
      el.append(item);
    });
  }
  function openFullMap() {
    if (screen !== 'play' || locationMode !== 'street' || settingsOpen || shopOpen || bagOpen || dialogue.active || incomingCall) return;
    audio.unlock();
    audio.playClick();
    fullMapOpen = true;
    fullmapModal.hidden = false;
    pinInfo.textContent = saveData.mapIntro ? 'Tap a mission pin for its name and location.' : 'Visit a shop to buy supplies or pick up work.';
    pinKey.hidden=!saveData.mapIntro;
    drawKey(document.getElementById('place-key'),places.slice(0,isLockupUnlocked()?4:3),'places',21,21);
    if (!pinKey.hidden) drawKey(pinKey,pinTypes,'missions',19,23);
    legLeroy.hidden = !greenRun.isHouseUnlocked() || mapPins().some(pin=>pin.replaces==='L');
    input.reset();
    touchLayer.hidden = true;
  }

  function closeFullMap() {
    if (!fullMapOpen) return;
    audio.playClick();
    fullMapOpen = false;
    fullmapModal.hidden = true;
    if (screen === 'play' && !settingsOpen && !shopOpen && !bagOpen && !mission.isPlayerControlLocked() && !dialogue.active) {
      touchLayer.hidden = false;
    }
  }

  minimapBox.addEventListener('click', (e) => {
    e.stopPropagation();
    openFullMap();
  });

  fullmapModal.addEventListener('click', e => {
    if (e.target===fullmapCanvas) {
      const box=fullmapCanvas.getBoundingClientRect();
      const hits=minimap.hits.map(({x,y,pin})=>({pin,d:Math.hypot(
        e.clientX-box.left-x*box.width/fullmapCanvas.width,
        e.clientY-box.top-y*box.height/fullmapCanvas.height)}));
      const hit=hits.sort((a,b)=>a.d-b.d)[0];
      if (hit && hit.d<23) {
        pinInfo.textContent=[hit.pin.name,pinTypes[hit.pin.slot],hit.pin.location].join(' · ');
        audio.playClick();
        return;
      }
    }
    closeFullMap();
  });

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
      setInteractPrompt(null);
    },
    onUnlockInput: () => {
      if (screen === 'play' && !settingsOpen && !shopOpen && !bagOpen && !fullMapOpen) {
        touchLayer.hidden = false;
      }
    },
    onIncomingCall: (opts) => {
      triggerIncomingCall(opts);
    },
    onMissionComplete: (payout) => {
      saveData.mission1Done = true;
      replayPassed(1);
      syncLeroyWorldPresence();
      persistProgress();
      if (screen === 'play' && !settingsOpen && !shopOpen && !bagOpen && !fullMapOpen) {
        touchLayer.hidden = false;
      }
      showMissionPassedBanner(payout);
      hudObjective.textContent = 'Check out your Baitman Lock-Up (G) · or Cluck Off';
      showToast('Baitman Lock-Up (G) unlocked! Head over to check it out, or hit Cluck Off.', 4.6);
    },
  });
  mission.wallet = saveData.wallet;
  syncLeroyWorldPresence();

  function enterCornerShop(room) {
    interior = room;
    locationMode = 'corner_shop';
    stage.classList.add('indoor-mode');
    bike.vx = 0;
    bike.vy = 0;
    bike.speed = 0;
    input.reset();
    interior.enter();
    audio.playShopBell();
    audio.setIndoorMode(true);
    showToast(interior.shop.welcome || `Welcome to ${interior.shop.name}! Walk to Upgrades or the Till.`, 3.0);
  }

  function exitCornerShop() {
    locationMode = 'street';
    stage.classList.remove('indoor-mode');
    bike.x = interior.shop.x;
    bike.y = interior.shop.y + 10;
    bike.vx = 0;
    bike.vy = 0;
    bike.speed = 0;
    bike.angle = Math.PI / 2;
    view.x = bike.x;
    view.y = bike.y;
    input.reset();
    audio.playShopBell();
    audio.setIndoorMode(false);
    showToast(`Back on ${interior.shop.outside}!`, 2.0);
  }

  function enterLockup() {
    locationMode = 'lockup';
    stage.classList.add('indoor-mode');
    bike.vx = 0;
    bike.vy = 0;
    bike.speed = 0;
    input.reset();
    lockup.enter();
    if (!saveData.visitedLockup) {
      saveData.visitedLockup = true;
      greenRun.onLockupVisited();
      persistProgress();
    }
    if (police.heat > 0) {
      audio.setChaseMode(false);
      audio.updatePoliceSiren(false, 999, 0.016);
      showToast('Laying low · Change outfit to lose the Feds', 3.2);
    } else {
      showToast('Welcome to your Baitman Lock-Up! Swap outfits or bikes inside.', 3.2);
    }
    audio.playShopBell();
    audio.setIndoorMode(true);
  }

  function exitLockup() {
    locationMode = 'street';
    stage.classList.remove('indoor-mode');
    bike.x = LOCKUP_DOOR_OUTSIDE.x;
    bike.y = LOCKUP_DOOR_OUTSIDE.y + 14;
    bike.vx = 0;
    bike.vy = 0;
    bike.speed = 0;
    bike.angle = Math.PI / 2;
    view.x = bike.x;
    view.y = bike.y;
    input.reset();
    audio.playShopBell();
    audio.setIndoorMode(false);
    showToast(police.heat ? 'Still wanted! Lose the Feds.' : 'Back out in Baitman Cul-de-Sac!', 2.0);
  }

  function enterCluckOff() {
    locationMode = 'cluck_off';
    stage.classList.add('indoor-mode');
    bike.vx = 0;
    bike.vy = 0;
    bike.speed = 0;
    input.reset();
    cluckOff.enter();
    audio.playShopBell();
    audio.setIndoorMode(true);
    if (mission.state === 'ride_to_shop') {
      showToast('Talk to Craig behind the till!', 3.0);
    } else if (mission.state === 'complete') {
      showToast('Talk to Craig for a delivery run!', 3.0);
    }
  }

  function exitCluckOff() {
    locationMode = 'street';
    stage.classList.remove('indoor-mode');
    bike.x = CLUCK_OFF_DOOR_OUTSIDE.x;
    bike.y = CLUCK_OFF_DOOR_OUTSIDE.y + 10;
    bike.vx = 0;
    bike.vy = 0;
    bike.speed = 0;
    bike.angle = Math.PI / 2;
    view.x = bike.x;
    view.y = bike.y;
    input.reset();
    audio.playShopBell();
    audio.setIndoorMode(false);
    if (delivery.active) {
      showToast(`Hot order! Deliver to ${delivery.active.spot.name} before it goes cold!`, 3.4);
    } else {
      showToast('Back on Sodden Green High Street!', 2.0);
    }
  }

  async function playLeroyBrief() {
    touchLayer.hidden = true;
    setInteractPrompt(null);
    await fadeScene(() => { leroyScene.hidden = false; });
    dialogue.start(LEROY_M2_BRIEF_SCRIPT, async () => {
      greenRun.startDrops();
      hudObjective.textContent = greenRun.getObjectiveText();
      await fadeScene(() => { leroyScene.hidden = true; });
      touchLayer.hidden = false;
      showToast('Two bags picked up! Check your map for Baitman Park & Cluck Off Alley.', 3.8);
    }, 'TAKE BAGS');
  }

  function enterLeroyHouse() {
    locationMode = 'leroy_house';
    stage.classList.add('indoor-mode');
    bike.vx = 0;
    bike.vy = 0;
    bike.speed = 0;
    input.reset();
    leroyHouse.enter();
    audio.playShopBell();
    audio.setIndoorMode(true);
    if (rival.active) {
      showToast(rival.objective, 3);
    } else if (greenRun.status === 'invite_open') {
      showToast('Walk up to the CCTV desk and talk to Leroy.', 3);
    } else if (greenRun.status === 'return_cash') {
      showToast("Walk up to Leroy's desk to hand in the £550 cash!", 3.2);
    } else if (hustle.active && hustle.active.stage === 'return') {
      showToast("Walk up to Leroy's desk to collect your cut!", 3.0);
    } else if (greenRun.status === 'complete' && !hustle.active) {
      showToast(rival.stage==='done' ? 'Leroy: You see that white motor again, give us a bell, yeah?' :
        'Leroy: Got another little earner if you fancy it.', 3.5);
    } else {
      showToast("Welcome to Leroy's House — No. 28 Baitman Street.", 2.6);
    }
  }

  function exitLeroyHouse() {
    locationMode = 'street';
    stage.classList.remove('indoor-mode');
    bike.x = LEROY_DOOR_OUTSIDE.x;
    bike.y = LEROY_DOOR_OUTSIDE.y + 10;
    bike.vx = 0;
    bike.vy = 0;
    bike.speed = 0;
    bike.angle = Math.PI / 2;
    view.x = bike.x;
    view.y = bike.y;
    input.reset();
    audio.playShopBell();
    audio.setIndoorMode(false);
    if (rival.stage==='done' && !saveData.mapIntro && !replay) {
      welcome();
      return;
    }
    if (greenRun.status === 'active_drops') {
      showToast('Check your radar — drop the bags in Baitman Park & Cluck Off Alley!', 3.6);
    } else if (hustle.active && hustle.active.stage !== 'return') {
      showToast(hustle.getObjectiveText() || 'Check your radar for Leroy’s hustle!', 3.4);
    } else {
      showToast('Back out on Baitman Street!', 2.0);
    }
  }

  function activeBikeName() {
    const m = BIKE_CATALOG.find((b) => b.id === saveData.activeBike);
    return m ? m.name : 'Starter E-Bike';
  }

  function renderShopItems() {
    syncWalletUI();
    shopTitleEl.textContent = `${interior.shop.name.toUpperCase()} · UPGRADES`;
    shopSubEl.textContent = `${activeBikeName()} · +5% per upgrade level (Max Lvl 5)`;

    shopItemsEl.innerHTML = '';
    for (const item of UPGRADE_CATALOG) {
      const lvl = Number(bike.upgrades[item.id]) || 0;
      const maxLvl = item.maxLevel;
      const maxed = lvl >= maxLvl;
      const basePrice = maxed ? 0 : item.prices[lvl];
      const effectivePrice = settings.devMode ? 0 : basePrice;
      const canAfford = !maxed && mission.wallet >= effectivePrice;

      const row = document.createElement('div');
      row.className = `shop-item${maxed ? ' owned' : ''}`;

      const info = document.createElement('div');
      info.className = 'shop-item-info';

      const pips = Array.from({ length: maxLvl }, (_, i) => `<span class="pip${i < lvl ? ' filled' : ''}"></span>`).join('');
      const pct = lvl * item.stepPct;
      info.innerHTML = `
        <div class="shop-item-top">
          <span class="shop-item-name">${item.name}</span>
        </div>
        <div class="pip-row">${pips}<span class="pip-label">LVL ${lvl}/${maxLvl}${pct > 0 ? ` · +${pct}%` : ''}</span></div>
        <div class="shop-item-desc">${item.desc}</div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `shop-buy-btn${maxed ? ' fitted' : ''}`;

      if (maxed) {
        btn.textContent = 'MAXED';
        btn.disabled = true;
      } else {
        btn.textContent = settings.devMode ? 'FREE' : `£${basePrice}`;
        btn.disabled = !canAfford;
        btn.addEventListener('click', () => {
          if (mission.wallet < effectivePrice) return;
          mission.wallet -= effectivePrice;
          recordActivity(saveData, 'purchase');
          bike.upgrades[item.id] = lvl + 1;
          showToast(`${item.name} upgraded to Lvl ${lvl + 1}/${maxLvl} (+${(lvl + 1) * item.stepPct}%)!`, 2.8);
          audio.playCash();
          syncWalletUI();
          persistProgress();
          renderShopItems();
        });
      }

      row.appendChild(info);
      row.appendChild(btn);
      shopItemsEl.appendChild(row);
    }
  }

  function renderTillItems() {
    syncWalletUI();
    syncBagUI();
    shopTitleEl.textContent = `${interior.shop.name.toUpperCase()} · TILL`;
    shopSubEl.textContent = interior.shop.quote || '"Corner-shop supplies, mate — stashed straight in your Bag for the street."';

    shopItemsEl.innerHTML = '';
    for (const item of TILL_CATALOG) {
      if (interior.shop.texture==='chickenInterior' && !['slush','meal'].includes(item.id)) continue;
      const ownedQty = getBagCount(item.id);
      const isFull = ownedQty >= BAG_MAX_PER_ITEM;
      const effectivePrice = settings.devMode ? 0 : item.price;
      const canAfford = !isFull && mission.wallet >= effectivePrice;
      const iconSrc = EMBEDDED_ASSETS[item.iconKey] || '';

      const row = document.createElement('div');
      row.className = `shop-item${ownedQty > 0 ? ' owned' : ''}`;

      const left = document.createElement('div');
      left.className = 'shop-item-left';

      const iconWrap = document.createElement('div');
      iconWrap.className = 'shop-icon-box';
      const img = document.createElement('img');
      img.className = 'shop-icon-img';
      img.src = iconSrc;
      img.alt = item.name;
      iconWrap.appendChild(img);

      const info = document.createElement('div');
      info.className = 'shop-item-info';
      info.innerHTML = `
        <div class="shop-item-top">
          <span class="shop-item-name">${item.name}</span>
          <span class="shop-item-badge">${item.buffName} · ${item.duration}s</span>
        </div>
        <div class="shop-item-desc">${item.desc}</div>
        <div class="shop-item-desc" style="color:var(--mint);font-weight:800;">IN BAG: ${ownedQty}/${BAG_MAX_PER_ITEM}</div>
      `;

      left.appendChild(iconWrap);
      left.appendChild(info);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `shop-buy-btn${isFull ? ' fitted' : ''}`;

      if (isFull) {
        btn.textContent = 'FULL';
        btn.disabled = true;
      } else {
        btn.textContent = settings.devMode ? 'FREE' : `£${item.price}`;
        btn.disabled = !canAfford;
        btn.addEventListener('click', () => {
          if (mission.wallet < effectivePrice || getBagCount(item.id) >= BAG_MAX_PER_ITEM) return;
          mission.wallet -= effectivePrice;
          recordActivity(saveData, 'purchase');
          saveData.bag[item.id] = getBagCount(item.id) + 1;
          selectedBagItemId = item.id;
          audio.playCash();
          syncWalletUI();
          syncBagUI();
          persistProgress();
          showToast(`Packed ${item.shortName} into your Bag (${saveData.bag[item.id]}/${BAG_MAX_PER_ITEM})!`, 2.6);
          renderTillItems();
        });
      }

      row.appendChild(left);
      row.appendChild(btn);
      shopItemsEl.appendChild(row);
    }
  }

  function equipOutfit(outfit, message) {
    if (saveData.activeOutfit === outfit.id) return;
    saveData.activeOutfit = outfit.id;
    refreshRiderAppearance();
    persistProgress();
    if (locationMode === 'lockup' && (police.heat || police.report)) {
      police.clearHeat(true);
      garageHeat.hidden = true;
      audio.playHeatClear();
      showToast('Disguise changed · The Feds have lost your description!', 3.5);
    } else {
      showToast(message, 2.5);
    }
    renderWardrobeItems();
  }

  function renderWardrobeItems() {
    syncWalletUI();
    shopTitleEl.textContent = 'BAITMAN LOCK-UP · WARDROBE';
    shopSubEl.textContent = 'Fresh London tracksuits · Black balaclava included';
    shopItemsEl.innerHTML = '';

    for (const outfit of OUTFIT_CATALOG) {
      const owned = saveData.ownedOutfits.includes(outfit.id);
      const equipped = saveData.activeOutfit === outfit.id;
      const effectivePrice = settings.devMode ? 0 : outfit.price;
      const canAfford = owned || mission.wallet >= effectivePrice;

      const row = document.createElement('div');
      row.className = `shop-item${equipped ? ' owned' : ''}`;

      const info = document.createElement('div');
      info.className = 'shop-item-info';
      info.innerHTML = `
        <div class="shop-item-top">
          <span class="swatch-dot" style="background:${outfit.swatch}"></span>
          <span class="shop-item-name">${outfit.name}</span>
          ${equipped ? '<span class="shop-item-badge">WEARING</span>' : owned ? '<span class="shop-item-badge">OWNED</span>' : ''}
        </div>
        <div class="shop-item-desc">${outfit.desc}</div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `shop-buy-btn${equipped ? ' fitted' : ''}`;

      if (equipped) {
        btn.textContent = 'EQUIPPED';
        btn.disabled = true;
      } else if (owned) {
        btn.textContent = 'WEAR';
        btn.addEventListener('click', () => {
          audio.playClick();
          equipOutfit(outfit, `Switched into ${outfit.name}!`);
        });
      } else {
        btn.textContent = settings.devMode ? 'FREE' : `£${outfit.price}`;
        btn.disabled = !canAfford;
        btn.addEventListener('click', () => {
          if (mission.wallet < effectivePrice) return;
          mission.wallet -= effectivePrice;
          recordActivity(saveData, 'purchase');
          saveData.ownedOutfits.push(outfit.id);
          audio.playCash();
          syncWalletUI();
          equipOutfit(outfit, `Bought & equipped ${outfit.name}!`);
        });
      }

      row.appendChild(info);
      row.appendChild(btn);
      shopItemsEl.appendChild(row);
    }
  }

  function renderBikeBayItems() {
    syncWalletUI();
    shopTitleEl.textContent = 'BAITMAN LOCK-UP · BIKE BAY';
    shopSubEl.textContent = 'Buy faster e-bikes & swap rides · Each bike keeps its own upgrades';
    shopItemsEl.innerHTML = '';

    for (const model of BIKE_CATALOG) {
      const owned = saveData.ownedBikes.includes(model.id);
      const active = saveData.activeBike === model.id;
      const effectivePrice = settings.devMode ? 0 : model.price;
      const canAfford = owned || mission.wallet >= effectivePrice;
      const stats = saveData.bikes[model.id] || defaultBikeStats();
      const totalLvls = stats.motor + stats.torque + stats.battery + stats.tyres;

      const row = document.createElement('div');
      row.className = `shop-item${active ? ' owned' : ''}`;

      const info = document.createElement('div');
      info.className = 'shop-item-info';
      info.innerHTML = `
        <div class="shop-item-top">
          <span class="swatch-dot" style="background:${model.swatch}"></span>
          <span class="shop-item-name">${model.name}</span>
          <span class="shop-item-badge">${active ? 'RIDING' : model.badge}</span>
        </div>
        <div class="pip-row"><span class="pip-label">${model.stats}${owned ? ` · ${totalLvls}/20 Upgrades` : ''}</span></div>
        <div class="shop-item-desc">${model.desc}</div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `shop-buy-btn${active ? ' fitted' : ''}`;

      if (active) {
        btn.textContent = 'ACTIVE';
        btn.disabled = true;
      } else if (owned) {
        btn.textContent = 'RIDE';
        btn.addEventListener('click', () => {
          saveData.bikes[saveData.activeBike] = { ...bike.upgrades };
          saveData.activeBike = model.id;
          if (!saveData.bikes[model.id]) saveData.bikes[model.id] = defaultBikeStats();
          bike.bikeModel = model.id;
          bike.upgrades = { ...saveData.bikes[model.id] };
          refreshRiderAppearance();
          audio.playClick();
          persistProgress();
          showToast(`Swapped to ${model.name}!`, 2.6);
          renderBikeBayItems();
        });
      } else {
        btn.textContent = settings.devMode ? 'FREE' : `£${model.price}`;
        btn.disabled = !canAfford;
        btn.addEventListener('click', () => {
          if (mission.wallet < effectivePrice) return;
          mission.wallet -= effectivePrice;
          recordActivity(saveData, 'purchase');
          saveData.bikes[saveData.activeBike] = { ...bike.upgrades };
          saveData.ownedBikes.push(model.id);
          saveData.activeBike = model.id;
          saveData.bikes[model.id] = defaultBikeStats();
          bike.bikeModel = model.id;
          bike.upgrades = { ...saveData.bikes[model.id] };
          refreshRiderAppearance();
          audio.playCash();
          syncWalletUI();
          persistProgress();
          showToast(`Bought ${model.name}! Tune it at One Plop or Bossman Fuels!`, 3.2);
          renderBikeBayItems();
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
    setInteractPrompt(null);
    if (focusMode === 'wardrobe') renderWardrobeItems();
    else if (focusMode === 'bikes') renderBikeBayItems();
    else if (focusMode === 'till') renderTillItems();
    else renderShopItems();
    shopModal.hidden = false;
  }

  function closeShop() {
    audio.playClick();
    shopOpen = false;
    shopModal.hidden = true;
    if (screen === 'play' && !settingsOpen && !bagOpen) {
      touchLayer.hidden = false;
    }
  }

  btnCloseShop.addEventListener('click', closeShop);

  function renderBag() {
    syncBagUI();
    bagGrid.innerHTML = '';

    // Auto-focus first owned item if the currently selected item is empty and another is owned
    if (getBagCount(selectedBagItemId) <= 0) {
      const firstOwned = TILL_CATALOG.find((it) => getBagCount(it.id) > 0);
      if (firstOwned) selectedBagItemId = firstOwned.id;
    }

    for (const item of TILL_CATALOG) {
      const qty = getBagCount(item.id);
      const selected = item.id === selectedBagItemId;
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = `bag-slot${selected ? ' selected' : ''}${qty <= 0 ? ' empty' : ''}`;
      slot.innerHTML = `
        <span class="bag-slot-qty">×${qty}</span>
        <img class="bag-slot-icon" src="${EMBEDDED_ASSETS[item.iconKey] || ''}" alt="${item.name}" />
        <span class="bag-slot-name">${item.shortName}</span>
      `;
      slot.addEventListener('click', () => {
        audio.playClick();
        selectedBagItemId = item.id;
        renderBag();
      });
      bagGrid.appendChild(slot);
    }

    const active = TILL_CATALOG.find((it) => it.id === selectedBagItemId) || TILL_CATALOG[0];
    const qty = getBagCount(active.id);
    const onStreet = locationMode === 'street' && !mission.isPlayerControlLocked();

    bagDetailIcon.src = EMBEDDED_ASSETS[active.iconKey] || '';
    bagDetailIcon.alt = active.name;
    bagDetailName.textContent = active.name;
    bagDetailTag.textContent = `${active.buffName} · ${active.duration}s`;
    bagDetailDesc.textContent =
      qty > 0
        ? active.desc
        : `${active.desc} (Buy at One Plop, Happy Slapper or Bossman Fuels for £${active.price}.)`;

    if (qty <= 0) {
      btnUseBagItem.textContent = 'EMPTY';
      btnUseBagItem.disabled = true;
    } else if (!onStreet) {
      btnUseBagItem.textContent = 'OUTSIDE';
      btnUseBagItem.disabled = true;
    } else {
      btnUseBagItem.textContent = `USE (×${qty})`;
      btnUseBagItem.disabled = false;
    }
  }

  function useSelectedBagItem() {
    const item = TILL_CATALOG.find((it) => it.id === selectedBagItemId);
    if (!item || getBagCount(item.id) <= 0) return;
    if (locationMode !== 'street' || mission.isPlayerControlLocked()) return;

    saveData.bag[item.id] = Math.max(0, getBagCount(item.id) - 1);
    if (item.id === 'slush') {
      bike.boostEnergy = 1;
      bike.slushTimer = item.duration;
      showToast('Blue Slush downed! Full E-Boost + 45s Sugar Rush!', 3.0);
    } else if (item.id === 'beers') {
      bike.beersTimer = item.duration;
      showToast('4-Pack cracked! 2× Near-Miss cash & cheeky swagger for 60s!', 3.2);
    } else if (item.id === 'meal') {
      bike.mealTimer = item.duration;
      showToast('Microwave Curry scoffed! Half boost drain & tough bumps for 90s!', 3.2);
    } else if (item.id === 'cigs') {
      bike.cigsTimer = item.duration;
      showToast('Lit up a deck! Shake pursuers 50% faster + crisp grip for 60s!', 3.2);
    }

    audio.playCash();
    syncBagUI();
    persistProgress();
    closeBag();
    updateBuffStrip();
  }

  function openBag() {
    if (screen !== 'play' || settingsOpen || shopOpen || fullMapOpen || dialogue.active || incomingCall) return;
    audio.unlock();
    audio.playClick();
    bagOpen = true;
    input.reset();
    touchLayer.hidden = true;
    setInteractPrompt(null);
    renderBag();
    bagModal.hidden = false;
  }

  function closeBag() {
    if (!bagOpen) return;
    audio.playClick();
    bagOpen = false;
    bagModal.hidden = true;
    if (screen === 'play' && !settingsOpen && !shopOpen && !fullMapOpen && !mission.isPlayerControlLocked() && !dialogue.active) {
      touchLayer.hidden = false;
    }
  }

  let lastBuffKey = '';
  function updateBuffStrip() {
    if (screen !== 'play' || locationMode !== 'street') {
      if (!hudBuffs.hidden) hudBuffs.hidden = true;
      lastBuffKey = '';
      return;
    }
    const timers = [
      { item: TILL_CATALOG[0], sec: Math.ceil(bike.slushTimer) },
      { item: TILL_CATALOG[1], sec: Math.ceil(bike.beersTimer) },
      { item: TILL_CATALOG[2], sec: Math.ceil(bike.mealTimer) },
      { item: TILL_CATALOG[3], sec: Math.ceil(bike.cigsTimer) },
    ].filter((b) => b.sec > 0);

    if (timers.length === 0) {
      if (!hudBuffs.hidden) hudBuffs.hidden = true;
      lastBuffKey = '';
      return;
    }
    const key = timers.map((b) => `${b.item.id}:${b.sec}`).join('|');
    if (key === lastBuffKey) return;
    lastBuffKey = key;
    hudBuffs.hidden = false;
    hudBuffs.innerHTML = timers
      .map(
        (b) =>
          `<span class="hud-buff-chip" style="border-color:${b.item.accent}"><img src="${EMBEDDED_ASSETS[b.item.iconKey] || ''}" alt="" /><span>${b.sec}s</span></span>`
      )
      .join('');
  }

  btnBag.addEventListener('click', openBag);
  btnCloseBag.addEventListener('click', closeBag);
  btnUseBagItem.addEventListener('click', useSelectedBagItem);

  input.onFirstInteraction = () => audio.unlock();

  zoomBtn.addEventListener('click', () => {
    settings.minimapZoom = zoomNames[(zoomNames.indexOf(settings.minimapZoom) + 1) % zoomNames.length];
    applySettings();
    audio.playClick();
  });

  function applySettings() {
    if (!zoomNames.includes(settings.minimapZoom)) settings.minimapZoom = 'Wide';
    zoomBtn.textContent = settings.minimapZoom.toUpperCase();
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
    if (replay) return;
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
        ? 'Dev Mode ON — upgrades, outfits & bikes are FREE!'
        : 'Dev Mode OFF — normal prices restored.',
      2.6
    );
  });

  async function beginStory() {
    rival.reset();
    rival.stage=saveData.salboStage;
    leroyScene.hidden=true;
    art.hidden=true;
    screen = 'train';
    hud.hidden = true;
    const blackout = document.getElementById('blackout');
    blackout.hidden = false;
    if (!titleScreen.hidden) {
      await blackout.animate([{ opacity: 0 }, { opacity: 1 }], 250).finished;
      titleScreen.hidden = true;
    }
    playTrain(audio, async () => {
      screen = 'play';
      hud.hidden = false;
      mission.startFreshStory();
      // Keep the old camera covered until the station has actually rendered.
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      await blackout.animate([{ opacity: 1 }, { opacity: 0 }], 450).finished;
      blackout.hidden = true;
    });
  }

  const backupStatus = document.getElementById('backup-status');
  const updater = document.getElementById('update-check');
  const updateResult = document.getElementById('update-result');
  window.updateStatus = (message, action) => {
    if (action) {
      for (const btn of [btnOpenSettings,btnHudSettings]) {
        btn.classList.toggle('has-update', action==='DOWNLOAD' || action==='INSTALL');
      }
    }
    updater.disabled = !action;
    updater.textContent = action || 'WAIT…';
    updateResult.hidden = false;
    updateResult.textContent = message;
    const progress = message.match(/Downloading · (\d+)%/);
    if (progress) {
      const bar = document.createElement('progress');
      bar.max = 100;
      bar.value = Number(progress[1]);
      updateResult.append(bar);
    }
  };
  updater.onclick = () => {
    if (!window.GameUpdates) return window.updateStatus('Updates are available in the Android app.', 'CHECK');
    if (updater.textContent === 'INSTALL' && !persistProgress()) {
      window.updateStatus('Save failed. Export your progress before updating.', 'INSTALL');
      return;
    }
    window.updateStatus('Please wait…', '');
    window.GameUpdates.runAction();
  };
  const autoCheck = document.getElementById('auto-check');
  function syncAutoCheck() {
    autoCheck.textContent = settings.autoCheck ? 'ON' : 'OFF';
    autoCheck.classList.toggle('on', !!settings.autoCheck);
    autoCheck.setAttribute('aria-pressed',String(!!settings.autoCheck));
  }
  autoCheck.onclick = () => {
    settings.autoCheck = !settings.autoCheck;
    saveSettings(settings);
    syncAutoCheck();
  };
  syncAutoCheck();
  if (settings.autoCheck && window.GameUpdates) updater.click();

  window.backupMessage = message => {
    backupStatus.textContent = message;
    backupStatus.hidden = false;
  };
  document.getElementById('export-save').onclick = () => {
    persistProgress();
    const data = JSON.stringify({ format: 'sodden-green-1', progress: saveData });
    if (window.SaveFiles) return window.SaveFiles.exportSave(data);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([data], {type:'application/json'}));
    link.download = 'sodden-green.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 3000);
  };
  const journal = document.getElementById('journal');
  const pages = journal.querySelector('article');
  const journalClose = document.getElementById('journal-close');
  function openJournal(title, action='DONE') {
    input.reset();
    pages.replaceChildren();
    journal.classList.toggle('totals',title==='RIDER STATS');
    journal.querySelector('strong').textContent = title;
    journalClose.textContent = action;
    journal.showModal();
    journal.scrollTop=0;
  }
  function journalLine(text, value) {
    const row = document.createElement(value === undefined ? 'p' : 'div');
    const label = document.createElement('span');
    label.textContent = text;
    row.append(label);
    if (value !== undefined) {
      const right = document.createElement('b');
      right.textContent = value;
      row.append(right);
    }
    pages.append(row);
    return row;
  }
  journalClose.onclick = () => journal.close();
  journal.oncancel = e => { if (journalClose.textContent==='GOT IT') e.preventDefault(); };
  function welcome() {
    if (replay || saveData.mapIntro || rival.stage!=='done') return;
    setInteractPrompt(null);
    toastEl.hidden=true;
    openJournal('WELCOME TO SODDEN GREEN', 'GOT IT');
    journalLine('You’ve made a name for yourself. Word gets around here.');
    journalLine('From now on, check your map for new missions and opportunities. Tap a pin for details, then visit the marker to pick up work.');
    journalLine('Some opportunities will only appear as you progress through the story.');
    journal.addEventListener('close', () => {
      saveData.mapIntro = true;
      persistProgress();
    }, {once:true});
  }
  document.getElementById('stats').onclick = () => {
    openJournal('RIDER STATS');
    const t = saveData.stats;
    journalLine('Story missions', completedChapters(saveData) + ' / ' + chapters.length);
    journalLine('Totals since Beta 6');
    for (const [key,value] of [
      ['Play time', Math.floor(t.seconds/3600)+'h '+Math.floor(t.seconds/60)%60+'m '+Math.floor(t.seconds)%60+'s'],
      ['Distance ridden', t.miles.toFixed(2)+' mi'], ['Top speed', t.top+' mph'],
      ['Earned','£'+t.earned], ['Spent (including fines)','£'+t.spent],
      ['Deliveries completed',t.deliveries], ['Police pursuits escaped',t.escapes],
      ['Arrests',t.arrests], ['Rival pursuits escaped',t.rivals]
    ]) journalLine(key,value);
  };
  function storyMenu(message) {
    openJournal('MISSION SELECT');
    journalLine(message || 'Replay from a checkpoint. Rewards and changes stay in the replay. Use Exit to leave.');
    chapters.forEach(([title, description],i) => {
      const unlocked = i < completedChapters(saveData);
      const row = journalLine((i+1)+' · '+(unlocked ? title : 'Locked'), unlocked ? '' : '—');
      if (!unlocked) return;
      const detail = document.createElement('small');
      detail.textContent = description;
      row.firstChild.append(detail);
      const button = document.createElement('button');
      button.className='hud-btn';
      button.textContent='REPLAY';
      button.onclick=()=>{ journal.close(); startReplay(i+1); };
      row.lastChild.append(button);
    });
  }
  document.getElementById('story').onclick = () => storyMenu();

  function startReplay(chapter) {
    if (replay) return;
    if (delivery.active || hustle.active || police.heat || rival.active ||
        ['active_drops','return_cash'].includes(greenRun.status) ||
        !['idle','complete'].includes(mission.state) || incomingCall) {
      closeSettings();
      openJournal('FINISH YOUR CURRENT RUN');
      journalLine('Finish your current job or pursuit before starting a replay. Resume to continue your run.');
      return;
    }
    persistProgress();
    pause.close();
    replay = {chapter, original:JSON.parse(JSON.stringify(saveData)), x:bike.x, y:bike.y, angle:bike.angle,
      street:screen==='play' && locationMode==='street'};
    replaceSession(replayCheckpoint(saveData,chapter));
    btnMenu.textContent='PAUSE';
    btnHudSettings.hidden=true;
    btnStart.click();
  }
  function finishReplay(passed=false) {
    const {chapter,original,x,y,angle,street} = replay;
    pause.close();
    replaceSession(original);
    replay = null;
    btnHudSettings.hidden=false;
    btnStart.click();
    if (street && original.mission1Done) {
      bike.reset(x,y);
      bike.angle=angle;
      view.x=x; view.y=y;
    }
    showToast(chapters[chapter-1][0]+(passed ? ' complete' : ' exited')+' · Save restored',2.8);
  }
  function replayPassed(chapter) {
    if (replay?.chapter===chapter) replay.remaining=1.8;
  }

  const restoreDialog = document.getElementById('restore-dialog');
  let pendingSave = null;
  restoreDialog.onclose = () => { pendingSave = null; };
  document.getElementById('cancel-import').onclick = () => restoreDialog.close();
  document.getElementById('apply-import').onclick = () => {
    if (replay || !pendingSave) return;
    const restored = pendingSave;
    restoreDialog.close();
    if (!writeSave(restored)) {
      window.backupMessage('Could not store this save. Your progress is unchanged.');
      return;
    }

    replaceSession(restored);
    const notice = document.getElementById('restore-success');
    notice.hidden = false;
    setTimeout(() => { notice.hidden = true; }, 4000);
  };

  function replaceSession(restored) {
    // Replace the live session too. Android may block navigation and a stale
    // wallet or bike would otherwise overwrite the imported data on autosave.
    closeSettings();
    returnToTitle();
    locationMode = 'street';
    stage.classList.remove('indoor-mode');
    delivery.cancel();
    hustle.cancel();
    escapeUntil = 0;
    police.reset();
    fleeingBuyers.length = 0;
    Object.assign(saveData, restored);
    nokoff.badge();
    rival.reset();
    rival.stage = saveData.salboStage;
    mission.state = 'idle';
    mission.wallet = saveData.wallet;
    greenRun.syncFromSave(saveData);
    syncLeroyWorldPresence();
    bike.bikeModel = saveData.activeBike;
    bike.upgrades = { ...saveData.bikes[saveData.activeBike] };
    bike.clearBuffs();
    refreshRiderAppearance();
    syncWalletUI();
    syncBagUI();
    updateBuffStrip();
    backupStatus.hidden = true;
    toastTimer = 0;
    deliveryHud.hidden = true;
  }
  window.restoreProgress = raw => {
    try {
      const {format, progress: p} = JSON.parse(raw);
      if (raw.length > 65536 || format !== 'sodden-green-1') throw new Error('Invalid backup');
      validateCheckpoint(p);
      const checkpoint = p.salboStage==='done' ? 'Wrong End of Town complete' : p.mission2Done ? 'Green Run complete' :
        p.mission1Done ? 'Phone sold to Leroy' : 'Before the phone sale';
      pendingSave = loadSave(JSON.stringify(p));
      restoreDialog.querySelector('p').textContent =
        '£' + p.wallet.toLocaleString('en-GB') + ' · ' + checkpoint +
        '. Replace current progress? Active jobs will end.';
      restoreDialog.showModal();
    } catch {
      window.backupMessage('Cannot restore this file. Choose a Sodden Green JSON backup.');
    }
  };
  const fileInput = document.getElementById('save-file');
  document.getElementById('import-save').onclick = () => {
    if (window.SaveFiles) return window.SaveFiles.importSave();
    fileInput.value = '';
    fileInput.click();
  };
  fileInput.onchange = async () => {
    const file = fileInput.files[0];
    if (file) window.restoreProgress(file.size <= 65536 ? await file.text() : '');
  };

  const resetDialog = document.getElementById('reset-dialog');
  btnResetSave.onclick = () => resetDialog.showModal();
  document.getElementById('cancel-reset').onclick = () => resetDialog.close();
  document.getElementById('apply-reset').addEventListener('click', () => {
    resetDialog.close();
    audio.playClick();
    cancelIncomingCall();
    saveData.phone=phoneSave();
    nokoff.badge();
    saveData.stats = rideTotals();
    saveData.mapIntro = false;
    saveData.wallet = 0;
    saveData.activeBike = 'starter';
    saveData.ownedBikes = ['starter'];
    saveData.bikes = { starter: defaultBikeStats() };
    saveData.bag = defaultBag();
    saveData.activeOutfit = 'royal_blue';
    saveData.ownedOutfits = ['royal_blue'];
    saveData.mission1Done = false;
    saveData.visitedLockup = false;
    saveData.leroyCalled = false;
    saveData.mission2Done = false;
    rival.reset();
    saveData.salboStage = 'waiting';
    saveData.rivalActivity = false;
    saveData.roamingSeconds = 0;
    greenRun.syncFromSave(saveData);
    hustle.cancel();
    escapeUntil = 0;
    police.reset();
    fleeingBuyers.length = 0;
    audio.updatePoliceSiren(false, 999, 0.016);
    mission.wallet = 0;
    delivery.cancel();
    deliveryHud.hidden = true;
    policeHud.hidden = true;
    stage.classList.remove('has-police-hud');
    bike.bikeModel = 'starter';
    bike.upgrades = defaultBikeStats();
    bike.clearBuffs();
    refreshRiderAppearance();
    if (!writeSave(saveData)) {
      showToast('Save failed · Export a backup in Settings', 5);
      return false;
    }
    syncWalletUI();
    syncBagUI();
    updateBuffStrip();
    closeSettings();
    closeFullMap();
    bagOpen = false;
    bagModal.hidden = true;
    hideBannerImmediate();
    shopOpen = false;
    shopModal.hidden = true;
    locationMode = 'street';
    stage.classList.remove('indoor-mode');
    audio.setIndoorMode(false);
    touchLayer.hidden = true;
    beginStory();
    syncLeroyWorldPresence();
    view.x = 364;
    view.y = 92;
    showToast('Save data cleared — starting fresh!', 2.6);
  });

  btnReplayIntro.addEventListener('click', () => startReplay(1));

  btnStart.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    if (screen === 'train') return;
    document.getElementById('restore-success').hidden = true;
    if (mission.state === 'idle' && !saveData.mission1Done) {
      touchLayer.hidden = true;
      beginStory();
      syncLeroyWorldPresence();
      view.x = 364;
      view.y = 92;
      return;
    }
    screen = 'play';
    titleScreen.hidden = true;
    hud.hidden = false;
    if (mission.state === 'idle') {
      mission.state = 'complete';
      greenRun.syncFromSave(saveData);
      syncLeroyWorldPresence();
      bike.reset(324, 376);
      bike.angle = Math.PI;
      view.x = bike.x;
      view.y = bike.y;
      touchLayer.hidden = false;
      hudObjective.textContent =
        greenRun.status === 'invite_open'
          ? "Visit Leroy's House (L) on Baitman Street"
          : !saveData.visitedLockup
            ? 'Check out your Baitman Lock-Up (G) · or Cluck Off'
            : 'Free Ride · Leroy Hustles / Cluck Off / One Plop';
      if (rival.active) hudObjective.textContent = rival.objective;
      welcome();
      showToast(`Welcome back! £${mission.wallet.toLocaleString('en-GB')} in your wallet.`, 3.0);
    } else if (!mission.isPlayerControlLocked() && !shopOpen && !bagOpen && !fullMapOpen) {
      touchLayer.hidden = false;
    }
  });

  function openPause() {
    if (screen!=='play' || fading || incomingCall || dialogue.active || journal.open ||
        shopOpen || settingsOpen || fullMapOpen || bagOpen || guidePanel.open) return;
    input.reset();
    document.getElementById('story').hidden=!!replay;
    document.getElementById('pause-settings').hidden=!!replay;
    document.getElementById('pause-title').textContent=replay ? 'EXIT REPLAY' : 'RETURN TO TITLE';
    pause.showModal();
  }
  btnMenu.onclick=openPause;
  document.getElementById('resume').onclick=()=>pause.close();
  document.getElementById('pause-title').onclick=()=>{
    pause.close();
    if (replay) finishReplay();
    else { persistProgress(); returnToTitle(); }
  };
  document.getElementById('pause-help').onclick=()=>document.getElementById('how-to').click();
  document.getElementById('pause-stats').onclick=()=>document.getElementById('stats').click();
  document.getElementById('pause-settings').onclick=()=>{ pause.close(); openSettings(); };
  function returnToTitle() {
    if (rival.stage==='talk' || rival.stage==='approach') rival.stage='meet';
    leroyScene.hidden=true;
    art.hidden=true;
    streets.timer=0;
    audio.unlock();
    audio.playClick();
    audio.setChaseMode(false);
    audio.setIndoorMode(false);
    audio.updatePoliceSiren(false, 999, 0.016);
    screen = 'title';
    input.reset();
    cancelIncomingCall();
    dialogue.close();
    hideBannerImmediate();
    fullMapOpen = false;
    fullmapModal.hidden = true;
    bagOpen = false;
    bagModal.hidden = true;
    shopOpen = false;
    shopModal.hidden = true;
    policeHud.hidden = true;
    stage.classList.remove('has-police-hud');
    chaseHud.hidden = true;
    deliveryHud.hidden = true;
    hudBuffs.hidden = true;
    syncWalletUI();
    titleScreen.hidden = false;
    hud.hidden = true;
    touchLayer.hidden = true;
    setInteractPrompt(null);
    toastEl.hidden = true;
  }

  function nearbyShop() {
    if (locationMode !== 'street' || mission.state === 'chase' || rival.chasing || hustle.isChasing() || police.heat > 0 || mission.isPlayerControlLocked()) return null;
    return shops.find(({ shop }) => Math.hypot(bike.x - shop.x, bike.y - shop.y) < 34);
  }

  function isNearLockupDoor() {
    // You can duck into Baitman Lock-Up even while wanted, as long as no cop currently has line-of-sight!
    if (locationMode !== 'street' || mission.state === 'chase' || rival.chasing || hustle.isChasing() || police.spotted || mission.isPlayerControlLocked()) return false;
    return Math.hypot(bike.x - LOCKUP_DOOR_OUTSIDE.x, bike.y - LOCKUP_DOOR_OUTSIDE.y) < 38;
  }

  function isNearCluckOffDoor() {
    if (locationMode !== 'street' || mission.state === 'chase' || rival.chasing || hustle.isChasing() || police.heat > 0 || mission.isPlayerControlLocked()) return false;
    return Math.hypot(bike.x - CLUCK_OFF_DOOR_OUTSIDE.x, bike.y - CLUCK_OFF_DOOR_OUTSIDE.y) < 36;
  }

  function isNearLeroyDoor() {
    if (locationMode !== 'street' || mission.state === 'chase' || rival.chasing || hustle.isChasing() || police.heat > 0 || mission.isPlayerControlLocked()) return false;
    if (!greenRun.isHouseUnlocked()) return false;
    return Math.hypot(bike.x - LEROY_DOOR_OUTSIDE.x, bike.y - LEROY_DOOR_OUTSIDE.y) < 36;
  }

  function handleContextAction() {
    if (fading || rival.stage==='approach') return false;
    if (incomingCall) {
      return answerIncomingCall();
    }
    if (locationMode === 'corner_shop') {
      const p = interior.getActivePrompt();
      if (!p) return false;
      if (p.id === 'exit') {
        exitCornerShop();
        return true;
      }
      if (p.id === 'bench' || p.id === 'till') {
        openShop(p.id);
        return true;
      }
      return false;
    }

    if (locationMode === 'lockup') {
      const p = lockup.getActivePrompt();
      if (!p) return false;
      if (p.id === 'exit') {
        exitLockup();
        return true;
      }
      if (p.id === 'wardrobe' || p.id === 'bikes') {
        openShop(p.id);
        return true;
      }
      return false;
    }

    if (locationMode === 'cluck_off') {
      const p = cluckOff.getActivePrompt(mission.state, Boolean(delivery.active));
      if (!p) return false;
      if (p.id === 'exit') {
        exitCluckOff();
        return true;
      }
      if (p.id === 'counter') {
        if (mission.state === 'ride_to_shop') {
          mission.openCluckOffDialogue();
          return true;
        }
        if (mission.state === 'complete') {
          if (rival.active || greenRun.isActiveJob() || hustle.active) {
            audio.playClick();
            showToast("Finish Leroy's job first, then pop back for chicken shifts!", 3.0);
            return true;
          }
          if (delivery.active) {
            audio.playClick();
            showToast(`Order already hot! Head outside & deliver to ${delivery.active.spot.name}.`, 3.0);
            return true;
          }
          const job = delivery.startRandomOrder();
          audio.playCash();
          hudObjective.textContent = `Deliver to ${job.spot.name}`;
          showToast(`Fresh chicken bagged! Deliver to ${job.spot.name} — head out the door!`, 3.6);
          return true;
        }
        audio.playClick();
        showToast("Finish Leroy's job first, then come back for delivery shifts!", 2.8);
        return true;
      }
      return false;
    }

    if (locationMode === 'leroy_house') {
      const p = leroyHouse.getActivePrompt(greenRun.status, hustle);
      if (!p) return false;
      if (p.id === 'exit') {
        exitLeroyHouse();
        return true;
      }
      if (p.id === 'desk') {
        if (rival.stage === 'collect') {
          rivalTalk([{speaker:'LEROY',tag:'WRONG END OF TOWN',accent:'#4de0b8',pitch:185,
            text:"Block A first. Second lad’s by the pumps at Bossman Fuels. In and out, yeah?"}],
            ()=>rivalStage('drop'),'TAKE PACKAGE');
          return true;
        }
        if (rival.stage === 'return') {
          rivalTalk(SALBO_RETURN,()=>{
            mission.wallet+=450;
            rivalStage('done');
            replayPassed(3);
            syncWalletUI();
            audio.playCash();
            showBanner('WRONG END OF TOWN', 'MISSION PASSED · +£450',4,{slim:false,sfx:'mission'});
          },'TAKE £450');
          return true;
        }
        if (rival.active) { showToast(rival.objective,3); return true; }
        if (greenRun.status === 'invite_open') {
          playLeroyBrief();
          return true;
        }
        if (greenRun.status === 'active_drops') {
          audio.playClick();
          const rem = greenRun.getRemainingDrops().length;
          showToast(`Still got ${rem} drop${rem === 1 ? '' : 's'} left — check the green pins on your map!`, 3.0);
          return true;
        }
        if (greenRun.status === 'return_cash') {
          input.reset();
          touchLayer.hidden = true;
          setInteractPrompt(null);
          dialogue.start(
            greenRun.witnessed ? [
              { ...LEROY_M2_PAYOUT_SCRIPT[0], text: "You had the feds watching my buyer, mate. He's still running! At least you've brought the full five-fifty." },
              LEROY_M2_PAYOUT_SCRIPT[1],
            ] : LEROY_M2_PAYOUT_SCRIPT,
            () => {
              const { payout } = greenRun.completeAtLeroy();
              mission.wallet += payout;
              saveData.mission2Done = true;
              replayPassed(2);
              syncWalletUI();
              persistProgress();
              if (screen === 'play' && !settingsOpen && !shopOpen && !fullMapOpen) {
                touchLayer.hidden = false;
              }
              showBanner('MISSION PASSED', `+£${payout} · LEROY'S CUT`, 3.6, { slim: false, sfx: 'mission' });
              hudObjective.textContent = 'Free Ride · Leroy Hustles / Cluck Off / One Plop';
            },
            'TAKE CUT'
          );
          return true;
        }

        // Post-Mission 2: Repeatable random Leroy side hustles!
        if (greenRun.status === 'complete') {
          if (delivery.active) {
            audio.playClick();
            showToast('Drop off your hot Cluck Off order first, then come grab a hustle!', 3.2);
            return true;
          }
          if (hustle.active && hustle.active.stage === 'return') {
            const res = hustle.buildReturnPayout();
            if (res) {
              input.reset();
              touchLayer.hidden = true;
              setInteractPrompt(null);
              dialogue.start(
                res.script,
                () => {
                  recordActivity(saveData, 'hustle');
                  mission.wallet += res.total;
                  syncWalletUI();
                  persistProgress();
                  if (screen === 'play' && !settingsOpen && !shopOpen && !fullMapOpen) {
                    touchLayer.hidden = false;
                  }
                  showBanner('HUSTLE COMPLETE', res.subtitle, 3.0, { slim: true, sfx: 'mission' });
                  hudObjective.textContent = 'Free Ride · Leroy Hustles / Cluck Off / One Plop';
                },
                'TAKE CUT'
              );
            }
            return true;
          }
          if (hustle.active) {
            audio.playClick();
            showToast(hustle.getObjectiveText() || 'Check your radar to finish the hustle!', 3.0);
            return true;
          }

          const nextJob = hustle.startRandomHustle();
          input.reset();
          touchLayer.hidden = true;
          setInteractPrompt(null);
          dialogue.start(
            nextJob.script,
            () => {
              hudObjective.textContent = hustle.getObjectiveText();
              if (screen === 'play' && !settingsOpen && !shopOpen && !fullMapOpen) {
                touchLayer.hidden = false;
              }
              showToast('Hustle active! Head outside and follow the pins on your radar.', 3.4);
            },
            nextJob.finalLabel
          );
          return true;
        }

        input.reset();
        touchLayer.hidden = true;
        setInteractPrompt(null);
        dialogue.start(
          LEROY_IDLE_SCRIPT,
          () => {
            if (screen === 'play' && !settingsOpen && !shopOpen && !fullMapOpen) {
              touchLayer.hidden = false;
            }
          },
          'LATER'
        );
        return true;
      }
      return false;
    }

    if (rival.near(bike)) {
      if (police.spotted && police.heat) {
        showToast('Lose the Feds before meeting the buyer.',2.4);
        return true;
      }
      const p = {...rival.target(),variant:4};
      if (rival.stage==='drop') {
        rivalTalk([{speaker:'BUYER',tag:'BLOCK A',pitch:160,accent:'#ff9066',
          text:"You’re Leroy’s new lad? Watch yourself over by the petrol station."}],()=>{
            rivalStage('meet');
            handlePoliceCrime('bag_drop',p);
          },'HAND OVER');
      } else if (police.heat) {
        showToast('Lose the Feds before meeting the buyer.',2);
      } else {
        fleeFromDrop(p);
        input.reset();
        bike.speed=bike.vx=bike.vy=0;
        rival.stage='approach';
        rival.delay=1.3;
        showToast('The buyer’s legged it…',1.2);
      }
      return true;
    }
    const nearM2Drop = greenRun.getNearbyDrop(bike);
    if (police.heat && police.spotted &&
        (hustle.getNearbyAction(bike)?.kind === 'bag_drop' || (nearM2Drop && bike.speed < 48))) {
      showToast("Buyer spooked! Lose the feds before you drop off.", 2.6);
      return true;
    }

    // Active Repeatable Leroy Side Hustle outdoor action (Bag Drop / Phone Snatch / Stash Grab)
    if (
      hustle.triggerAction(bike, {
        onBanner: (title, sub, sec, opts) => showBanner(title, sub, sec, opts),
        onToast: (msg, sec) => showToast(msg, sec),
        onObjective: (txt) => { hudObjective.textContent = txt; },
        onShake: (amt) => { shake = Math.max(shake, amt); },
        onCrime: handlePoliceCrime,
      })
    ) {
      return true;
    }

    // Active Mission 2 weed drop-off to customer
    if (nearM2Drop && bike.speed < 48) {
      input.reset();
      touchLayer.hidden = true;
      setInteractPrompt(null);
      const script = nearM2Drop.id === 'park' ? M2_PARK_DROP_SCRIPT : M2_ALLEY_DROP_SCRIPT;
      dialogue.start(
        script,
        () => {
          const res = greenRun.completeDrop(nearM2Drop.id);
          if (screen === 'play' && !settingsOpen && !shopOpen && !fullMapOpen) {
            touchLayer.hidden = false;
          }
          if (res) {
            hudObjective.textContent = greenRun.getObjectiveText();
            if (res.remaining > 0) {
              showBanner('BAG DROPPED', `£${res.drop.cash} COLLECTED · 1 LEFT`, 2.6, { slim: true, sfx: 'delivery' });
            } else {
              showBanner('ALL DROPPED', `RETURN £${res.cashHeld} TO LEROY`, 3.0, { slim: true, sfx: 'delivery' });
              showToast("All cash collected! Head back to Leroy's House (L) on Baitman Street.", 3.6);
            }
            if (handlePoliceCrime('bag_drop', res.drop)) greenRun.witnessed = true;
          }
        },
        'HAND OVER'
      );
      return true;
    }

    // Active Cluck Off doorstep delivery drop-off
    if (delivery.isNearCustomer(bike) && bike.speed < 48) {
      const res = delivery.completeDelivery(police.heat);
      if (res) {
        saveData.stats.deliveries++;
        recordActivity(saveData, 'delivery');
        mission.wallet += res.total;
        syncWalletUI();
        persistProgress();
        const tipPart = res.tip > 0 ? ` (+£${res.tip} TIP)` : '';
        const quality = res.condition < 100 ? ` · ${res.condition}% INTACT` : '';
        showBanner(res.onTime ? 'DELIVERED' : 'LATE · HALF PAY', `+£${res.total}${tipPart}${quality}`, 2.8, { slim: true, sfx: 'delivery' });
        hudObjective.textContent =
          greenRun.status === 'invite_open'
            ? "Visit Leroy's House (L) on Baitman Street"
            : greenRun.status === 'complete'
              ? 'Free Ride · Leroy Hustles / Cluck Off / One Plop'
              : 'Free Ride · Cluck Off / One Plop / Lock-Up';
        return true;
      }
    }

    if (mission.triggerAction()) return true;

    if (isNearLeroyDoor() && bike.speed < 44) {
      enterLeroyHouse();
      return true;
    }
    if (isNearCluckOffDoor() && bike.speed < 44) {
      enterCluckOff();
      return true;
    }
    const room = nearbyShop();
    if (room && bike.speed < 44) {
      enterCornerShop(room);
      return true;
    }
    if (isNearLockupDoor() && bike.speed < 44 && isLockupUnlocked()) {
      enterLockup();
      return true;
    }
    return false;
  }

  interactBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.unlock();
    handleContextAction();
  });

  window.addEventListener('keydown', (e) => {
    if (nokoff.modal.open || fading || journal.open || pause.open || guidePanel.open) return;
    const k = e.key.toLowerCase();
    if (k === 'escape') {
      if (bagOpen) { closeBag(); return; }
      if (fullMapOpen) { closeFullMap(); return; }
      if (shopOpen) { closeShop(); return; }
      if (settingsOpen) { closeSettings(); return; }
      e.preventDefault(); openPause(); return;
    }
    if (screen !== 'play' || settingsOpen || shopOpen) return;

    if ((k === 'b' || k === 'i') && !dialogue.active && !fullMapOpen && !incomingCall) {
      e.preventDefault();
      if (bagOpen) closeBag();
      else openBag();
      return;
    }
    if (bagOpen) return;

    if (k === 'm' && locationMode === 'street' && !dialogue.active) {
      e.preventDefault();
      if (fullMapOpen) closeFullMap();
      else openFullMap();
      return;
    }
    if (fullMapOpen) return;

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
    const parked = mission.state === 'cutscene' && !mission.cutsceneRider.mounted;

    const bx = Math.round(bike.x);
    const by = Math.round(bike.y - bike.hopZ);

    ctx.fillStyle = 'rgba(10, 14, 20, 0.5)';
    ctx.beginPath();
    ctx.ellipse(bike.x + 2, bike.y + 3, 16, 7.5, bike.angle, 0, Math.PI * 2);
    ctx.fill();

    const bikeSprite = parked ? textures.parkedBike : styledSprites.riderBike || textures.riderBike;
    if (bikeSprite) {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(bike.angle);
      ctx.drawImage(bikeSprite, -20, -13, 40, 26);
      ctx.restore();
      return;
    }

    const dir = (Math.round((bike.angle * 8) / Math.PI) + 16) % 16;
    ctx.drawImage(
      textures.rider,
      dir * 38,
      0,
      38,
      38,
      bx - 19,
      by - 19,
      38,
      38
    );
  }

  function damageOrder(impact) {
    if (impact>.25) streets.crash=streets.clock+1.2;
    const damage = delivery.damageFood(impact);
    if (!damage) return;
    if (!damage.condition) {
      deliveryHud.hidden = true;
      showBanner('DELIVERY FAILED', 'ORDER DESTROYED · £0', 3, { slim: true, sfx: 'none' });
      hudObjective.textContent = 'Return to Cluck Off for another order';
    } else {
      const warning = damage.loss >= 25 ? 'Mate, the chips are everywhere!' : "Easy! You're spilling the drinks!";
      showToast(`${warning} −${damage.loss}%`, 2);
    }
  }

  function updateDeliveryHUD() {
    foodMeter.hidden = !delivery.active;
    if (delivery.active) {
      const pct = delivery.active.condition;
      foodValue.textContent = `${pct}%`;
      foodFill.style.width = `${pct}%`;
      foodFill.style.background = pct > 60 ? '#4de0a0' : pct > 30 ? '#f6c445' : '#ff6060';
    }
    if (delivery.active && locationMode === 'street' && mission.state !== 'chase' && !hustle.isChasing()) {
      deliveryHud.hidden = false;
      deliveryDest.textContent = delivery.active.spot.name;
      const secs = Math.ceil(delivery.active.timeLeft);
      const mins = Math.floor(secs / 60);
      const rem = secs % 60;
      deliveryTime.textContent = secs > 0 ? `${mins}:${String(rem).padStart(2, '0')}` : 'LATE';
      const pct = delivery.active.timeLimit > 0 ? Math.max(0, Math.min(100, (delivery.active.timeLeft / delivery.active.timeLimit) * 100)) : 0;
      deliveryFill.style.width = `${pct}%`;
      deliveryHud.classList.toggle('urgent', secs <= 8);
    } else if (
      hustle.active &&
      hustle.active.type === 'stash_sweep' &&
      hustle.active.stage === 'work' &&
      locationMode === 'street'
    ) {
      deliveryHud.hidden = false;
      const done = hustle.active.stashes.filter((s) => s.done).length;
      deliveryDest.textContent = `STASH SWEEP (${done}/${hustle.active.stashes.length})`;
      const secs = Math.ceil(hustle.active.timeLeft);
      const mins = Math.floor(secs / 60);
      const rem = secs % 60;
      deliveryTime.textContent = secs > 0 ? `${mins}:${String(rem).padStart(2, '0')}` : '0:00';
      const pct = hustle.active.timeLimit > 0 ? Math.max(0, Math.min(100, (hustle.active.timeLeft / hustle.active.timeLimit) * 100)) : 0;
      deliveryFill.style.width = `${pct}%`;
      deliveryHud.classList.toggle('urgent', secs <= 10);
    } else {
      deliveryHud.hidden = true;
    }
  }

  async function custodyRelease(fine) {
    fading=true;
    input.reset();
    audio.playBusted();
    audio.setChaseMode(false);
    audio.updatePoliceSiren(false,999,.016);
    const cover=document.getElementById('blackout');
    const title=document.createElement('strong');
    title.id='nicked';
    title.textContent='NICKED';
    cover.append(title);
    cover.hidden=false;
    cover.style.background='transparent';
    title.animate([{opacity:0,offset:0},{opacity:0,offset:.23},{opacity:1,offset:.31},
      {opacity:1,offset:.77},{opacity:0,offset:1}],3600);
    await cover.animate([{background:'transparent'},{background:'#020409b0',offset:.28},
      {background:'#020409b0',offset:.78},{background:'black'}],3600).finished;
    cover.style.background='';
    title.remove();
    bike.reset(-712,-390);
    bike.angle=0;
    view.x=bike.x;
    view.y=bike.y;
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    await cover.animate([{opacity:1},{opacity:0}],950).finished;
    cover.hidden=true;
    police.grace=4;
    fading=false;
    input.reset();
    const note=document.createElement('div');
    note.className='custody-note';
    note.innerHTML='<strong>RELEASED FROM CUSTODY</strong>Barrenwell Police Station';
    const amount=document.createElement('span');
    amount.textContent=fine?'£'+fine+' fine paid':'Warning issued';
    note.append(amount);
    hud.append(note);
    setTimeout(()=>note.remove(),3200);
  }

  function policeCallbacks() {
    return {
      enabled: mission.state === 'complete',
      vehicles: traffic.vehicles,
      onDoor: () => audio.playSUV('open'),
      onRadio: () => audio.playSUV('radio'),
      onHeatChange: (level, reason) => {
        audio.playSUV('radio');
        showToast(`HEAT ${'★'.repeat(level)} — ${reason}`, 3.0);
        shake = Math.max(shake, 3.8);
      },
      onEscaped: level => {
        escapedLevel = level;
        escapeUntil = performance.now() + 650;
        saveData.stats.escapes++;
        persistProgress();
        audio.playHeatClear();
      },
      onBusted: (fine) => {
        saveData.stats.arrests++;
        if (rival.chasing || rival.stage==='approach') rivalStage('meet');
        const actualFine = Math.min(mission.wallet, fine);
        mission.wallet -= actualFine;
        syncWalletUI();
        persistProgress();
        hustle.cancel();
        delivery.cancel();
        deliveryHud.hidden = true;
        custodyRelease(actualFine);
        hudObjective.textContent =
          greenRun.status === 'invite_open'
            ? "Visit Leroy's House (L) on Baitman Street"
            : greenRun.status === 'complete'
              ? 'Free Ride · Leroy Hustles / Cluck Off / One Plop'
              : 'Free Ride · Cluck Off / One Plop / Lock-Up';
      },
      onBump: (intensity, impact) => {
        damageOrder(impact);
        audio.playWallBump(intensity);
        shake = Math.max(shake, intensity * 5.2);
      },
    };
  }

  const fleeingBuyers = [];

  function fleeFromDrop(drop) {
    // Pick an unobstructed escape path, preferring the direction away from the bike.
    const away = Math.atan2(drop.y - bike.y, drop.x - bike.x);
    let best = 0;
    let heading = away;
    for (const turn of [0, 1, -1, 2, -2, 3, -3, 4]) {
      const angle = away + turn * Math.PI / 4;
      let distance = 0;
      for (let r = 4; r <= 96; r += 4) {
        if (world.resolveCircle(drop.x + r * Math.cos(angle), drop.y + r * Math.sin(angle), 5).collided) break;
        distance = r;
      }
      if (distance > best) { best = distance; heading = angle; }
      if (best === 96) break;
    }
    fleeingBuyers.push({ ...drop, heading, distance: best, age: 0 });
  }

  function drawFleeingBuyers() {
    for (const d of fleeingBuyers) {
      const run = d.age * d.distance;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1 - d.age) * 4);
      ctx.translate(d.x + Math.cos(d.heading) * run, d.y + Math.sin(d.heading) * run);
      ctx.rotate(d.heading);
      paintCivilian(ctx, textures, d.variant, run, true);
      ctx.restore();
    }
  }

  function handlePoliceCrime(kind, drop) {
    if (mission.state !== 'complete') return;
    if (kind === 'phone_snatch') {
      police.phoneTheft(bike, drop, [...traffic.peds, ...streets.people,...streets.locals.filter(p=>!p.inside)], policeCallbacks());
    } else if (kind === 'bag_drop') {
      const witnessed = police.reportCrime('HANDOVER SPOTTED!', 2, true, bike, { ...policeCallbacks(), handover: true });
      if (witnessed) fleeFromDrop(drop);
      return witnessed;
    } else if (kind === 'stash') {
      police.reportCrime('DODGY DROP SPOTTED!', Math.max(1, police.heat), true, bike, policeCallbacks());
    }
  }

  function updatePoliceHUD() {
    if (police.heat || police.investigating) escapeUntil = 0;
    const cleared = performance.now() < escapeUntil;
    const level = cleared ? escapedLevel : police.heat;
    const show = screen === 'play' && locationMode === 'street' && (level > 0 || police.investigating);
    policeHud.hidden = !show;
    stage.classList.toggle('has-police-hud', show);
    if (!show) return;

    const state = cleared ? 'escaped' : police.investigating ? 'investigating' :
      police.bustProgress > .04 ? 'arrest' : police.spotted ? 'pursuit' : 'search';
    if (policeHud.dataset.state !== state || policeHud.dataset.level !== String(level)) {
      policeHud.dataset.state = state;
      policeHud.dataset.level = level;
      policeHud.setAttribute('aria-label', 'Police ' + state + (level ? ', level ' + level : ''));
      badges.forEach((badge,i) => { badge.hidden = i >= level; });
    }
    const progress = state === 'arrest' ? police.bustProgress * 100 : police.evadeProgress;
    policeFill.style.width = Math.round(progress) + '%';
  }

  function updateHUD() {
    if (
      locationMode === 'corner_shop' ||
      locationMode === 'lockup' ||
      locationMode === 'cluck_off' ||
      locationMode === 'leroy_house'
    ) {
      garageHeat.hidden = locationMode !== 'lockup' || !police.heat;
      if (!garageHeat.hidden) garageHeat.textContent = `WANTED ${'★'.repeat(police.heat)} · LAYING LOW`;
      hudSpeed.textContent = '0';
      hudZone.textContent =
        locationMode === 'lockup'
          ? 'BAITMAN LOCK-UP · SAFE HOUSE'
          : locationMode === 'cluck_off'
            ? 'CLUCK OFF · TAKEAWAY'
            : locationMode === 'leroy_house'
              ? "LEROY'S HOUSE · BAITMAN"
              : `${interior.shop.name.toUpperCase()} · INTERIOR`;
      hudBoostBar.style.width = `${Math.round(bike.boostEnergy * 100)}%`;
      hudBoostBar.classList.remove('boosting');
      policeHud.hidden = true;
      stage.classList.remove('has-police-hud');
      chaseHud.hidden = true;
      deliveryHud.hidden = true;

      if (!dialogue.active && !settingsOpen && !shopOpen && !bagOpen && !fullMapOpen) {
        if (incomingCall) {
          setInteractPrompt('ANSWER', 'CALL');
        } else {
          const p =
            locationMode === 'lockup'
              ? lockup.getActivePrompt()
              : locationMode === 'cluck_off'
                ? cluckOff.getActivePrompt(mission.state, Boolean(delivery.active))
                : locationMode === 'leroy_house'
                  ? leroyHouse.getActivePrompt(greenRun.status, hustle)
                  : interior.getActivePrompt();
          if (p?.id==='desk' && rival.active) {
            setInteractPrompt(rival.stage==='return'?'GET PAID':'TALK','LEROY');
          } else if (p) {
            setInteractPrompt(p.verb || 'USE', p.sub || '');
          } else {
            setInteractPrompt(null);
          }
        }
      } else {
        setInteractPrompt(null);
      }
      updateBuffStrip();
      return;
    }

    hudSpeed.textContent = String(bike.getMph());
    hudZone.textContent = world.getZoneName(bike.x, bike.y);
    hudBoostBar.style.width = `${Math.round(bike.boostEnergy * 100)}%`;
    hudBoostBar.parentElement.classList.toggle('depleted', bike.boostLocked);
    hudBoostBar.classList.toggle('boosting', bike.boosting);
    updatePoliceHUD();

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
    } else if (rival.chasing && rival.headStart>0) {
      chaseHud.hidden=rival.headStart>1.5;
      chaseHud.classList.remove('escaping');
      chaseStatus.textContent='SUV STARTING · RIDE!';
      chasePct.textContent=rival.headStart.toFixed(1)+'s';
      chaseFill.style.width=(100*rival.headStart/1.5)+'%';
    } else if (rival.chasing) {
      chaseHud.hidden=false;
      chaseStatus.textContent=rival.visible ? 'SALBO · BREAK SIGHT' : 'LOSING SALBO';
      chaseHud.classList.toggle('escaping',!rival.visible);
      chasePct.textContent=(14-rival.lost).toFixed(1)+'s';
      chaseFill.style.width=(rival.lost/14*100)+'%';
    } else if (hustle.isChasing()) {
      chaseHud.hidden = false;
      const pct = Math.min(100, Math.max(0, Math.round(hustle.active.escapeProgress)));
      chasePct.textContent = `${pct}%`;
      chaseFill.style.width = `${pct}%`;
      const losingHim = !hustle.active.hasLOS;
      chaseHud.classList.toggle('escaping', losingHim);
      chaseStatus.textContent = losingHim
        ? 'OUT OF SIGHT — LOSING HIM!'
        : 'SPOTTED! BREAK LINE OF SIGHT';
    } else {
      chaseHud.hidden = true;
    }

    updateDeliveryHUD();
    updateBuffStrip();

    // Strictly contextual Interact button: ONLY appears when tapping it will actually perform an action!
    if (incomingCall && !dialogue.active && !settingsOpen && !shopOpen && !bagOpen && !fullMapOpen) {
      setInteractPrompt('ANSWER', 'CALL');
    } else if (!dialogue.active && !settingsOpen && !shopOpen && !bagOpen && !fullMapOpen && !mission.isPlayerControlLocked()) {
      const room = nearbyShop();
      const mPrompt = mission.getActionPrompt();
      const nearM2Drop = greenRun.getNearbyDrop(bike);
      const nearHustle = hustle.getNearbyAction(bike);
      if (rival.near(bike)) {
        setInteractPrompt(rival.stage==='drop'?'DROP OFF':'MEET','BUYER');
      } else if (nearHustle) {
        setInteractPrompt(nearHustle.verb, nearHustle.sub);
      } else if (nearM2Drop && bike.speed < 48) {
        setInteractPrompt('DROP OFF', nearM2Drop.id === 'park' ? 'PARK BUYER' : 'ALLEY BUYER');
      } else if (delivery.isNearCustomer(bike) && bike.speed < 48) {
        setInteractPrompt('DELIVER', 'DROP OFF');
      } else if (mPrompt && mPrompt.ready) {
        setInteractPrompt(mPrompt.verb || 'ACT', mPrompt.sub || '');
      } else if (isNearLeroyDoor() && bike.speed < 44) {
        setInteractPrompt('ENTER', "LEROY'S");
      } else if (isNearCluckOffDoor() && bike.speed < 44) {
        setInteractPrompt('ENTER', 'CLUCK OFF');
      } else if (room && bike.speed < 44) {
        setInteractPrompt('ENTER', room.shop.prompt || room.shop.name.toUpperCase());
      } else if (isNearLockupDoor() && bike.speed < 44 && isLockupUnlocked()) {
        setInteractPrompt('ENTER', 'LOCK-UP');
      } else {
        setInteractPrompt(null);
      }
    } else {
      setInteractPrompt(null);
    }
  }

  function buildMinimapTargets() {
    const out = [];
    const m1 = mission.getObjectiveMarker();
    if (m1) {
      out.push({ x: m1.x, y: m1.y, color: m1.color || '#f6c445', dot: true });
      return out;
    }
    const del = delivery.getObjectiveMarker();
    if (del) {
      out.push({ x: del.x, y: del.y, color: '#ff9d3b', dot: true });
      return out;
    }
    if (rival.target()) return [rival.target()];
    if (rival.chasing) return [{x:rival.car.x,y:rival.car.y,color:'#ff6655',dot:true}];
    const hTargets = hustle.getActiveTargets();
    if (hTargets.length > 0) {
      return hTargets;
    }
    const m2Targets = greenRun.getActiveTargets();
    if (m2Targets.length > 0) {
      for (const tg of m2Targets) {
        out.push({ x: tg.x, y: tg.y, color: tg.color, dot: greenRun.status === 'active_drops' });
      }
      return out;
    }
    if (greenRun.status === 'invite_open') {
      out.push({ x: LEROY_DOOR_OUTSIDE.x, y: LEROY_DOOR_OUTSIDE.y, color: '#c084fc', dot: false });
    } else if (mission.state === 'complete' && !saveData.visitedLockup) {
      out.push({ x: LOCKUP_DOOR_OUTSIDE.x, y: LOCKUP_DOOR_OUTSIDE.y, color: '#4de0b8', dot: false });
    }
    return out;
  }

  nokoff.badge();
  applySettings();
  syncWalletUI();
  syncBagUI();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen==='play') persistProgress();
  });
  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const t = now / 1000;
    if (!art.hidden) drawForecourtRain(t);
    if (screen === 'train' || (fading && !art.hidden)) {
      requestAnimationFrame(frame);
      return;
    }

    if (!nokoff.modal.open && !fading) {
      nokoff.tick(dt,locationMode==='street' && !replay && !police.heat && !police.report && !rival.active && !document.hidden &&
        !bannerTimer && !delivery.active && !hustle.active,
        ['snatch_target','chase','sell_to_leroy'].includes(mission.state));
    }
    if (nokoff.modal.open || pause.open || guidePanel.open || journal.open) {
      audio.updateBike(bike,false);
      audio.updatePoliceSiren(false,999,dt);
      requestAnimationFrame(frame);
      return;
    }
    if (replay?.remaining && !settingsOpen && !fullMapOpen && !shopOpen && !bagOpen) {
      replay.remaining-=dt;
      if (replay.remaining<=0) finishReplay(true);
    }
    if (bannerTimer > 0 && !bagOpen && !settingsOpen) {
      bannerTimer -= dt;
      if (bannerTimer <= 0) missionBanner.classList.remove('show');
    }

    if (!journal.open && !fading && screen === 'play' && !settingsOpen && !shopOpen && !bagOpen && !fullMapOpen) {
      if (!replay && !document.hidden) {
        const stats = saveData.stats;
        const before = stats.seconds;
        stats.seconds += dt;
        if (Math.floor(before/15) !== Math.floor(stats.seconds/15)) persistProgress();
      }
      if (incomingCall) {
        incomingCall.timer -= dt;
        incomingCall.ringTick -= dt;
        const pct = Math.max(0, Math.min(100, (incomingCall.timer / incomingCall.duration) * 100));
        phoneTimerFill.style.width = `${pct}%`;
        if (incomingCall.ringTick <= 0 && incomingCall.timer > 0.25) {
          audio.playPhoneRing(saveData.phone.ring);
          incomingCall.ringTick = 1.35;
        }
        if (incomingCall.timer <= 0) {
          answerIncomingCall();
        }
      }

      if (dialogue.active) {
        dialogue.update(dt);
        if (locationMode === 'street') {
          world.update(dt, { speed: 0, drifting: false, boosting: false, x: bike.x, y: bike.y, angle: bike.angle, vx: 0, vy: 0 });
        }
        audio.updateBike(bike, false);
        audio.updatePoliceSiren(false, 999, dt);
        updateHUD();
      } else if (locationMode === 'corner_shop') {
        const inp = input.getState();
        interior.update(dt, inp);
        audio.updateBike(bike, false);
        audio.updatePoliceSiren(false, 999, dt);
        updateHUD();
      } else if (locationMode === 'lockup') {
        const inp = input.getState();
        lockup.update(dt, inp);
        audio.updateBike(bike, false);
        audio.updatePoliceSiren(false, 999, dt);
        updateHUD();
      } else if (locationMode === 'cluck_off') {
        const inp = input.getState();
        cluckOff.update(dt, inp);
        audio.updateBike(bike, false);
        audio.updatePoliceSiren(false, 999, dt);
        updateHUD();
      } else if (locationMode === 'leroy_house') {
        const inp = input.getState();
        leroyHouse.update(dt, inp);
        audio.updateBike(bike, false);
        audio.updatePoliceSiren(false, 999, dt);
        updateHUD();
      } else {
        if (!mission.isPlayerControlLocked() && rival.stage!=='approach') {
          const inp = input.getState();
          const oldX=bike.x, oldY=bike.y;
          bike.update(dt, inp, world, {
            onKerbHop: (intensity) => audio.playKerbHop(intensity),
            onWallBump: (intensity) => {
              damageOrder(intensity);
              audio.playWallBump(intensity);
              shake = Math.max(shake, intensity * 4.5);
            },
          });
          if (!replay && !document.hidden) {
            saveData.stats.top = Math.max(saveData.stats.top,bike.getMph());
            saveData.stats.miles += Math.hypot(bike.x-oldX,bike.y-oldY)*.2/3600;
          }
        }
        mission.update(dt);
        updateRival(dt);
        if (mission.state!=='complete' || incomingCall || dialogue.active || bannerTimer ||
            rival.chasing || rival.stage==='approach' || rival.near(bike)) {
          streets.timer=0;
          streets.cooldown=3;
        }
        streets.update(dt,bike,traffic,world,police,rival,audio);
        if (rival.objective && mission.state==='complete') hudObjective.textContent=rival.objective;
        delivery.update(dt);
        for (let i = fleeingBuyers.length - 1; i >= 0; i--) {
          fleeingBuyers[i].age += dt;
          if (fleeingBuyers[i].age >= 1) fleeingBuyers.splice(i, 1);
        }
        hustle.update(dt, bike, {
          onBanner: (title, sub, sec, opts) => showBanner(title, sub, sec, opts),
          onToast: (msg, sec) => showToast(msg, sec),
          onObjective: (txt) => { hudObjective.textContent = txt; },
          onShake: (amt) => { shake = Math.max(shake, amt); },
          onCrime: handlePoliceCrime,
        });

        // Trigger Leroy's pop-up phone call inviting you to his Baitman House after first visiting Lock-Up
        const canRingLeroy =
          mission.state === 'complete' &&
          !delivery.active &&
          !dialogue.active &&
          !incomingCall &&
          !mission.isPlayerControlLocked();
        if (greenRun.tickCallTimer(dt, canRingLeroy)) {
          saveData.leroyCalled = true;
          persistProgress();
          triggerIncomingCall({
            caller: 'LEROY',
            lines: LEROY_HOUSE_CALL_SCRIPT,
            finalLabel: 'GOT IT',
            onComplete: () => {
              if (screen === 'play' && !settingsOpen && !shopOpen && !bagOpen && !fullMapOpen) {
                touchLayer.hidden = false;
              }
              hudObjective.textContent = "Visit Leroy's House (L) on Baitman Street";
              showToast("Leroy's House (L) pinned on your radar — No. 28 Baitman Street!", 3.8);
            },
          });
        }

        traffic.update(dt, bike, !mission.isPlayerControlLocked(), {
          units: police.units,
          onHorn: () => audio.playHorn(),
          onBump: (intensity, impact) => {
            damageOrder(impact);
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
        police.update(dt, bike, !mission.isPlayerControlLocked(), mission.state === 'complete', policeCallbacks());
        world.update(dt, mission.isPlayerControlLocked() ? { speed: 0, drifting: false, boosting: false, x: bike.x, y: bike.y, angle: bike.angle, vx: 0, vy: 0 } : bike);
        audio.setChaseMode(mission.state === 'chase' || rival.chasing || hustle.isChasing() || police.heat > 0);
        audio.updatePoliceSiren(police.heat > 0 && !dialogue.active, police.closestPursuerDist, dt);
        audio.updateBike(bike, !mission.isPlayerControlLocked());
        updateHUD();
      }

      if (toastTimer > 0) {
        toastTimer -= dt;
        if (toastTimer <= 0) toastEl.hidden = true;
      }
    } else {
      // Only roll ambient street traffic on the Title Screen; Bag/Settings/FullMap cleanly pause the whole world!
      if (locationMode === 'street' && screen === 'title') {
        if (!police.heat) {
          traffic.update(dt, bike, false,{units:police.units});
          police.update(dt, bike, false, false, {vehicles:traffic.vehicles});
        }
        world.update(dt, { speed: 0, drifting: false, boosting: false, x: bike.x, y: bike.y, angle: bike.angle, vx: 0, vy: 0 });
      }
      audio.updateBike(bike, false);
      audio.updatePoliceSiren(false, 999, dt);
    }

    if (
      locationMode === 'corner_shop' ||
      locationMode === 'lockup' ||
      locationMode === 'cluck_off' ||
      locationMode === 'leroy_house'
    ) {
      const isLockup = locationMode === 'lockup';
      const isCluck = locationMode === 'cluck_off';
      const isLeroy = locationMode === 'leroy_house';
      const anchors = isLockup
        ? lockup.draw(ctx, t, world)
        : isCluck
          ? cluckOff.draw(ctx, t, world)
          : isLeroy
            ? leroyHouse.draw(ctx, t, world)
            : interior.draw(ctx, t, world);
      if (screen === 'play' && !shopOpen && !bagOpen && !settingsOpen && !dialogue.active) {
        shopLabels.hidden = false;
        const rect = canvas.getBoundingClientRect();
        const sRect = stage.getBoundingClientRect();
        const offX = rect.left - sRect.left;
        const offY = rect.top - sRect.top;
        const place = (el, a) => {
          el.hidden = false;
          el.style.left = `${offX + a.nx * rect.width}px`;
          el.style.top = `${offY + a.ny * rect.height}px`;
          el.classList.toggle('active', a.active);
        };
        if (isCluck) {
          lblTill.textContent = mission.state === 'complete' ? 'DELIVERIES' : 'CRAIG';
          place(lblTill, anchors.counter);
          lblUpgrades.hidden = true;
          lblExit.textContent = 'EXIT';
          place(lblExit, anchors.exit);
        } else if (isLeroy) {
          lblTill.textContent =
            rival.active ? 'WRONG END OF TOWN' : greenRun.status === 'return_cash'
              ? 'HAND IN £550'
              : hustle.active && hustle.active.stage === 'return'
                ? 'GET PAID'
                : greenRun.status === 'complete' && !hustle.active
                  ? 'HUSTLES'
                  : 'LEROY';
          place(lblTill, anchors.desk);
          lblUpgrades.hidden = true;
          lblExit.textContent = 'EXIT';
          place(lblExit, anchors.exit);
        } else {
          lblTill.textContent = isLockup ? 'WARDROBE' : interior.shop.keeper?.toUpperCase() || 'TILL';
          lblUpgrades.textContent = isLockup ? 'BIKES' : 'UPGRADES';
          lblExit.textContent = 'EXIT';
          place(lblTill, isLockup ? anchors.wardrobe : anchors.till);
          if (!isLockup && !anchors.upgrades) lblUpgrades.hidden=true;
          else place(lblUpgrades, isLockup ? anchors.bikes : anchors.upgrades);
          place(lblExit, anchors.exit);
        }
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

    clampCamera(view,canvas,world.city.bounds);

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
    let activeMarker = null;
    if (screen === 'play') {
      const extraTargets = hustle.active ? hustle.getActiveTargets() : greenRun.getActiveTargets();
      const nearestExtra =
        extraTargets.length > 0 && !hustle.isChasing()
          ? extraTargets.reduce((best, cur) =>
              Math.hypot(cur.x - bike.x, cur.y - bike.y) < Math.hypot(best.x - bike.x, best.y - bike.y) ? cur : best
            )
          : null;
      activeMarker =
        mission.getObjectiveMarker() ||
        delivery.getObjectiveMarker() || rival.target() ||
        (nearestExtra ? { x: nearestExtra.x, y: nearestExtra.y, color: nearestExtra.color } : null);
      revealObjective();
    }
    world.drawNPCs(ctx);
    delivery.draw(ctx, textures, t, bike, world);
    greenRun.drawWorld(ctx, t, textures, activeMarker);
    hustle.drawWorld(ctx, t, textures, activeMarker);
    drawFleeingBuyers();
    traffic.drawPedestrians(ctx);
    streets.draw(ctx,textures,police);
    rival.draw(ctx,textures,t);
    world.drawSpray(ctx);
    traffic.drawVehicles(ctx);
    police.drawUnits(ctx, t);
    drawBike();
    mission.drawExtras(ctx, textures, t);
    traffic.drawPopups(ctx);
    world.drawOverhangs(ctx, view, bike);
    if (screen === 'play' && mission.state !== 'chase' && !rival.chasing && !hustle.isChasing()) {
      if (police.heat === 0) {
        world.drawEntranceBeacon(
          ctx,
          CLUCK_OFF_DOOR_OUTSIDE.x,
          CLUCK_OFF_DOOR_OUTSIDE.y - 4,
          t,
          isNearCluckOffDoor(),
          '#f6c445',
          '246, 196, 69'
        );
        const nearby = nearbyShop();
        for (const room of shops) {
          world.drawEntranceBeacon(ctx, room.shop.x, room.shop.y - 4, t, room === nearby, '#4de0b8', '77, 224, 184');
        }
        if (greenRun.isHouseUnlocked()) {
          world.drawEntranceBeacon(
            ctx,
            LEROY_DOOR_OUTSIDE.x,
            LEROY_DOOR_OUTSIDE.y - 4,
            t,
            isNearLeroyDoor(),
            '#c084fc',
            '192, 132, 252'
          );
        }
      }
      if (isLockupUnlocked() && !police.spotted) {
        world.drawEntranceBeacon(
          ctx,
          LOCKUP_DOOR_OUTSIDE.x,
          LOCKUP_DOOR_OUTSIDE.y - 4,
          t,
          isNearLockupDoor(),
          '#f6c445',
          '246, 196, 69'
        );
      }
    }
    traffic.drawHeadlights(ctx);
    police.drawSirensAndLights(ctx, t);
    world.drawAtmosphere(ctx, view, dt, bike);
    if (activeMarker) world.drawObjectiveMarker(ctx, activeMarker, t, bike);
    const comment = delivery.entering || (dialogue.active || incomingCall || rival.stage==='approach' ? null :
      police.speechTime>1.7 && police.speaker ?
        {line:police.line,x:police.speaker.x,startY:police.speaker.y} :
      rival.speech ? {line:rival.speech,x:rival.car.x,startY:rival.car.y} :
      streets.timer>0 && !streets.speaker?.inside && !rival.chasing && !bannerTimer && mission.state==='complete' &&
      !mission.isPlayerControlLocked() && !rival.near(bike) ? {line:streets.line,x:streets.speaker.x,startY:streets.speaker.y} : null);
    customerLine.hidden = screen !== 'play' || !comment;
    if (!customerLine.hidden) {
      const transform = ctx.getTransform();
      const x = (comment.x + transform.e) * canvas.clientWidth / canvas.width;
      const y = (comment.startY + transform.f - 21) * canvas.clientHeight / canvas.height;
      if (customerLine.textContent !== comment.line) customerLine.textContent = comment.line;
      customerLine.style.left = (canvas.offsetLeft + x) + 'px';
      customerLine.style.top = (canvas.offsetTop + y) + 'px';
    }

    ctx.restore();

    if (screen === 'play') {
      minimap.render(
        {
          pins: mapPins(),
          radarRange: zoomRanges[settings.minimapZoom],
          riderX: bike.x,
          riderY: bike.y,
          riderAngle: bike.angle,
          lockupUnlocked: isLockupUnlocked(),
          leroyUnlocked: greenRun.isHouseUnlocked(),
          targets: buildMinimapTargets(),
          policeUnits: police.getRadarUnits(),
        },
        t,
        fullMapOpen
      );
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

boot();
