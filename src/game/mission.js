// Intro Cutscene (Station Exit + Mount + Phone Call) & Mission 1 (Snatch -> Dynamic Escape -> Sell to Leroy)

import { STATION_CALL_SCRIPT, CLUCK_OFF_INTRO, LEROY_SELL_SCRIPT } from './dialogue.js';

const CLUCK_OFF_SPOT = { x: 168, y: 74 };
const LEROY_STATION_SPOT = { x: 304, y: 74 };
const LEROY_MEET_SPOT = { x: 274, y: 446 };

// Street & Alley navigation graph for smart chase pathfinding
const NAV_NODES = [
  { id: 0, x: 66, y: 144, adj: [1, 3, 9] },   // High St West
  { id: 1, x: 380, y: 144, adj: [0, 2, 4] },  // High St Alley North
  { id: 2, x: 694, y: 144, adj: [1, 5] },     // High St East
  { id: 3, x: 66, y: 280, adj: [0, 6] },      // West Lane Mid
  { id: 4, x: 380, y: 280, adj: [1, 7] },     // Station Cut-Through Alley
  { id: 5, x: 694, y: 280, adj: [2, 8] },     // East Lane Mid
  { id: 6, x: 66, y: 406, adj: [3, 7] },      // Mews West
  { id: 7, x: 380, y: 406, adj: [4, 6, 8] },  // Mews Alley South
  { id: 8, x: 694, y: 406, adj: [5, 7] },     // Mews East
  // Bateson Road, Bateson Park loop, 4 open gates & Cul-de-Sac
  { id: 9, x: -290, y: 144, adj: [0, 10, 13] },    // Bateson Rd / East Park Rd
  { id: 10, x: -470, y: 144, adj: [9, 11, 14] },   // Bateson Rd / Park North Gate
  { id: 11, x: -650, y: 144, adj: [10, 12] },      // Bateson Rd / West Park Rd
  { id: 12, x: -650, y: 302, adj: [11, 14, 19, 15] }, // West Park Rd / Park West Gate
  { id: 13, x: -290, y: 302, adj: [9, 14, 19, 16] },  // East Park Rd / Park East Gate
  { id: 14, x: -470, y: 272, adj: [10, 12, 13, 19] }, // Bateson Park North-Centre
  { id: 15, x: -650, y: 444, adj: [12, 17] },      // South-West Park Corner
  { id: 16, x: -290, y: 444, adj: [13, 17, 18] },  // South-East Park Corner
  { id: 17, x: -470, y: 444, adj: [19, 15, 16] },  // South Park Rd / Park South Gate
  { id: 18, x: -118, y: 452, adj: [16] },          // Bateson Cul-de-Sac Lock-Up
  { id: 19, x: -470, y: 332, adj: [14, 12, 13, 17] }, // Bateson Park South-Centre
];

function nearestNode(x, y) {
  let best = NAV_NODES[0];
  let bestD = Infinity;
  for (const n of NAV_NODES) {
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
  }
  return best;
}

function nextStepNode(fromId, toId) {
  if (fromId === toId) return NAV_NODES[toId];
  const visited = new Set([fromId]);
  const queue = [[fromId, [fromId]]];
  while (queue.length > 0) {
    const [cur, path] = queue.shift();
    for (const nxt of NAV_NODES[cur].adj) {
      if (nxt === toId) return NAV_NODES[path[1] !== undefined ? path[1] : nxt];
      if (!visited.has(nxt)) {
        visited.add(nxt);
        queue.push([nxt, [...path, nxt]]);
      }
    }
  }
  return NAV_NODES[toId];
}

export class MissionManager {
  constructor(world, bike, audio, dialogue, callbacks) {
    this.world = world;
    this.bike = bike;
    this.audio = audio;
    this.dialogue = dialogue;
    this.cb = callbacks;

    this.state = 'idle'; // cutscene | phone_call | ride_to_shop | shop_talk | snatch_target | chase | sell_to_leroy | sell_talk | complete
    this.wallet = 0;
    this.missionNumber = 1;
    this.payout = 300;

    // Cutscene state
    this.cutsceneTime = 0;
    this.cutsceneRider = { x: 364, y: 48, heading: Math.PI / 2, stride: 0, mounted: false };
    this.ringPlayed = false;

    // Chase state
    this.escapeProgress = 0; // 0..100
    this.chaseElapsed = 0;
    this.hasLOS = true;
    this.shoutTimer = 0;
    this.shoutText = '';
    this.lastSeenX = 0;
    this.lastSeenY = 0;
  }

  startFreshStory() {
    this.audio.setChaseMode(false);
    this.dialogue.close();
    this.state = 'cutscene';
    this.cutsceneTime = 0;
    this.ringPlayed = false;
    this.escapeProgress = 0;
    this.chaseElapsed = 0;
    this.shoutTimer = 0;
    this.shoutText = '';

    // Position rider on the stone station concourse floor walking straight out under the open brick arch!
    this.cutsceneRider = { x: 364, y: 48, heading: Math.PI / 2, stride: 0, mounted: false };
    this.bike.reset(364, 80);
    this.bike.angle = Math.PI;

    // Keep Leroy off-street while he phones you from across town; he meets you on Mews Backstreet later!
    const leroy = this.world.npcs[1];
    leroy.x = LEROY_MEET_SPOT.x;
    leroy.y = LEROY_MEET_SPOT.y;
    leroy.heading = -Math.PI / 2;
    leroy.hidden = true;

    const robe = this.world.npcs[2];
    robe.x = 490;
    robe.y = 78;
    robe.dir = 1;
    robe.walking = true;
    robe.mode = 'stroll';

    this.cb.onObjective('Arriving at Sodden Green Station…');
    this.cb.onToast('Sodden Green Station · Fresh from Liverpool', 2.4);
  }

  startMissionOnly() {
    this.audio.setChaseMode(false);
    this.dialogue.close();
    this.state = 'snatch_target';
    this.escapeProgress = 0;
    this.chaseElapsed = 0;
    this.shoutTimer = 0;
    this.shoutText = '';
    this.bike.reset(150, 116);
    this.bike.angle = 0;

    const robe = this.world.npcs[2];
    robe.x = 490;
    robe.y = 78;
    robe.dir = 1;
    robe.walking = true;
    robe.mode = 'stroll';

    const leroy = this.world.npcs[1];
    leroy.x = LEROY_MEET_SPOT.x;
    leroy.y = LEROY_MEET_SPOT.y;
    leroy.heading = -Math.PI / 2;
    leroy.hidden = false;

    this.cb.onObjective(`Snatch the phone from the bloke in slippers · £${this.payout}`);
    this.cb.onToast('Spot the red dressing gown on the High Street and snatch his phone!', 3.2);
  }

  isPlayerControlLocked() {
    return (
      this.state === 'cutscene' ||
      this.state === 'phone_call' ||
      this.state === 'shop_talk' ||
      this.state === 'sell_talk'
    );
  }

  getObjectiveMarker() {
    if (this.state === 'ride_to_shop') {
      return { x: CLUCK_OFF_SPOT.x, y: CLUCK_OFF_SPOT.y, color: '#f6c445' };
    }
    if (this.state === 'snatch_target') {
      const robe = this.world.npcs[2];
      return { x: robe.x, y: robe.y, color: '#f6c445' };
    }
    if (this.state === 'sell_to_leroy') {
      return { x: LEROY_MEET_SPOT.x, y: LEROY_MEET_SPOT.y, color: '#4de0b8' };
    }
    return null;
  }

  getActionPrompt() {
    if (this.state === 'snatch_target') {
      const robe = this.world.npcs[2];
      const dist = Math.hypot(this.bike.x - robe.x, this.bike.y - robe.y);
      if (dist < 38) {
        return { key: 'E', verb: 'SNATCH', sub: 'PHONE!', label: 'SNATCH PHONE!', ready: true };
      }
    }
    if (this.state === 'sell_to_leroy') {
      const dist = Math.hypot(this.bike.x - LEROY_MEET_SPOT.x, this.bike.y - LEROY_MEET_SPOT.y);
      if (dist < 38) {
        return this.bike.speed < 36
          ? { key: 'E', verb: 'SELL', sub: `£${this.payout}`, label: `SELL PHONE TO LEROY (£${this.payout})`, ready: true }
          : { key: 'E', verb: 'SLOW', sub: 'FOR LEROY', label: 'SLOW DOWN FOR LEROY', ready: false };
      }
    }
    return null;
  }

  triggerAction() {
    const prompt = this.getActionPrompt();
    if (!prompt || !prompt.ready) return false;

    if (this.state === 'snatch_target') {
      this._snatchPhone();
      return true;
    }
    if (this.state === 'sell_to_leroy') {
      this._openLeroySellDialogue();
      return true;
    }
    return false;
  }

  openCluckOffDialogue() {
    this.state = 'shop_talk';
    this.bike.vx = 0;
    this.bike.vy = 0;
    this.bike.speed = 0;
    this.cb.onLockInput();
    this.cb.onObjective('Cluck Off · The Job Offer');

    this.dialogue.start(
      CLUCK_OFF_INTRO,
      () => {
        // Leroy heads down to Mews Backstreet to wait for the handoff
        const leroy = this.world.npcs[1];
        leroy.x = LEROY_MEET_SPOT.x;
        leroy.y = LEROY_MEET_SPOT.y;
        leroy.heading = -Math.PI / 2;
        leroy.hidden = false;

        this.state = 'snatch_target';
        this.cb.onUnlockInput();
        this.cb.onObjective(`Exit Cluck Off & snatch the phone from the bloke in slippers · £${this.payout}`);
        this.cb.onToast('Head outside, spot the bloke in the red dressing gown & snatch his phone!', 3.8);
      },
      'TAKE JOB'
    );
  }

  _snatchPhone() {
    this.state = 'chase';
    this.escapeProgress = 0;
    this.chaseElapsed = 0;
    this.hasLOS = true;
    this.lastSeenX = this.bike.x;
    this.lastSeenY = this.bike.y;

    // Adrenaline boost surge so you can always pull away cleanly even from a standstill
    this.bike.boostEnergy = Math.min(1, this.bike.boostEnergy + 0.35);

    const robe = this.world.npcs[2];
    robe.mode = 'chase';
    robe.walking = false;
    robe.reactionTimer = 0.55; // Brief shocked double-take before sprinting

    this.audio.playSnatch();
    this.audio.setChaseMode(true);
    this.cb.onShake(5.5);
    this._sayRobe('OI!! MY PHONE!!', 2.0);
    this.cb.onObjective('LOSE HIM! Break line-of-sight around buildings or through the alley');
    this.cb.onToast('Got it! Duck through the Station Cut-Through Alley or boost away!', 3.2);
  }

  _openLeroySellDialogue() {
    this.state = 'sell_talk';
    this.bike.vx = 0;
    this.bike.vy = 0;
    this.bike.speed = 0;
    this.cb.onLockInput();
    this.cb.onObjective('Mews Backstreet · Handoff to Leroy');

    this.dialogue.start(
      LEROY_SELL_SCRIPT,
      () => {
        this.wallet += this.payout;
        this.audio.playCash();
        this.state = 'complete';
        this.cb.onWalletChange(this.wallet);
        this.cb.onObjective('Mission 1 Complete · Free Ride Sodden Green');
        this.cb.onMissionComplete(this.payout, this.wallet);
      },
      `TAKE £${this.payout}`
    );
  }

  _sayRobe(text, duration = 1.6) {
    this.shoutText = text;
    this.shoutTimer = duration;
  }

  update(dt) {
    if (this.shoutTimer > 0) {
      this.shoutTimer -= dt;
      if (this.shoutTimer <= 0) this.shoutText = '';
    }

    if (this.state === 'cutscene') {
      this._updateCutscene(dt);
      return;
    }

    const robe = this.world.npcs[2];

    if (this.state === 'chase') {
      this._updateChase(dt, robe);
    } else if (robe.mode === 'winded') {
      // Catch his breath once, then quietly recover without spamming speech bubbles
      robe.walking = false;
    } else {
      // Ambient High Street stroll
      robe.walking = true;
      robe.x += robe.dir * 22 * dt;
      robe.stride += 22 * dt;
      robe.heading = robe.dir > 0 ? 0 : Math.PI;
      if (robe.x > 610) { robe.x = 610; robe.dir = -1; }
      if (robe.x < 410) { robe.x = 410; robe.dir = 1; }
    }
  }

  _updateCutscene(dt) {
    this.cutsceneTime += dt;

    // Phase 1 (0..1.45s): Step out across the lit station concourse floor under the open brick archway!
    if (this.cutsceneTime < 1.45) {
      const p = this.cutsceneTime / 1.45;
      this.cutsceneRider.x = 364;
      this.cutsceneRider.y = 48 + p * 31;
      this.cutsceneRider.heading = Math.PI / 2;
      this.cutsceneRider.stride += 40 * dt;
      this.cutsceneRider.mounted = false;
    }
    // Phase 2 (1.45..2.05s): Swing onto the e-bike safely on the pavement
    else if (this.cutsceneTime < 2.05) {
      this.cutsceneRider.mounted = true;
      this.bike.x = 364;
      this.bike.y = 80;
      this.bike.angle = Math.PI;
    }
    // Phase 3 (2.05s): Pop up physical incoming phone call from Leroy!
    else {
      this.state = 'phone_call';
      this.cb.onObjective('Incoming Call · Leroy');
      const finishCall = () => {
        this.state = 'ride_to_shop';
        this.cb.onUnlockInput();
        this.cb.onObjective('Head inside Cluck Off on High Street for your shift');
        this.cb.onToast('Follow the gold arrow west to Cluck Off & step inside!', 3.4);
      };
      if (this.cb.onIncomingCall) {
        this.cb.onIncomingCall({
          caller: 'LEROY',
          lines: STATION_CALL_SCRIPT,
          finalLabel: 'HANG UP',
          onComplete: finishCall,
        });
      } else {
        this.cb.onLockInput();
        this.dialogue.start(STATION_CALL_SCRIPT, finishCall, 'HANG UP');
      }
    }
  }

  _updateChase(dt, robe) {
    this.chaseElapsed += dt;

    const dist = Math.hypot(this.bike.x - robe.x, this.bike.y - robe.y);
    this.hasLOS = this.world.hasLineOfSight(robe.x, robe.y, this.bike.x, this.bike.y);

    if (this.hasLOS) {
      this.lastSeenX = this.bike.x;
      this.lastSeenY = this.bike.y;
    }

    // Shocked double-take freeze right after the snatch so the rider can pull away cleanly
    if (robe.reactionTimer > 0) {
      robe.reactionTimer -= dt;
      robe.walking = false;
      robe.heading = Math.atan2(this.bike.y - robe.y, this.bike.x - robe.x);
      return;
    }

    // Dynamic pursuit speed: fast sprint early, slight fatigue after 14s
    const chaseSpeed = this.chaseElapsed > 14 ? 82 : 95;

    let targetX = this.bike.x;
    let targetY = this.bike.y;

    if (!this.hasLOS) {
      // Navigate around buildings using street/alley waypoint graph
      const fromNode = nearestNode(robe.x, robe.y);
      const toNode = nearestNode(this.bike.x, this.bike.y);
      const nextNode = nextStepNode(fromNode.id, toNode.id);
      targetX = nextNode.x;
      targetY = nextNode.y;
    }

    const dx = targetX - robe.x;
    const dy = targetY - robe.y;
    const d = Math.hypot(dx, dy);
    if (d > 2) {
      const step = Math.min(d, chaseSpeed * dt);
      const nx = robe.x + (dx / d) * step;
      const ny = robe.y + (dy / d) * step;
      const resolved = this.world.resolveCircle(nx, ny, 7);
      const travelled = Math.hypot(resolved.x - robe.x, resolved.y - robe.y);
      robe.x = resolved.x;
      robe.y = resolved.y;
      robe.heading = Math.atan2(dy, dx);
      robe.stride += travelled;
      robe.walking = travelled > 0;
    } else {
      robe.walking = false;
    }

    // Periodic angry shouts while chasing
    if (this.shoutTimer <= 0 && Math.random() < dt * 0.55) {
      const shouts = this.hasLOS
        ? ['GET BACK HERE!', 'OI! STOP!', 'ME PHONE!!']
        : ['WHERE DID HE GO?!', 'COME BACK HERE!'];
      this._sayRobe(shouts[Math.floor(Math.random() * shouts.length)], 1.4);
    }

    // Escape meter logic: breaking line-of-sight + building distance fills it fast!
    const cigsMul = (this.bike.cigsTimer || 0) > 0 ? 1.5 : 1.0;
    if (!this.hasLOS && dist > 115) {
      this.escapeProgress += 26 * cigsMul * dt;
    } else if (!this.hasLOS) {
      this.escapeProgress += 15 * cigsMul * dt;
    } else if (dist > 225) {
      this.escapeProgress += 14 * cigsMul * dt;
    } else if (dist < 135) {
      this.escapeProgress = Math.max(0, this.escapeProgress - 13 * dt);
    }

    // Check if caught (2.2s grace period right after snatch so you never get instagrabbed)
    if (this.chaseElapsed > 2.2 && dist < 17) {
      this.audio.playCaught();
      this.audio.setChaseMode(false);
      this.cb.onShake(7);
      this._sayRobe('GOTCHA! GIVE THAT BACK!', 2.2);
      this.escapeProgress = 0;
      this.state = 'snatch_target';
      robe.mode = 'stroll';
      robe.x = 520;
      robe.y = 78;
      this.bike.reset(190, 136);
      this.bike.angle = 0;
      this.cb.onObjective(`Snatch the phone from the bloke in slippers · £${this.payout}`);
      this.cb.onToast('He grabbed you! Keep your speed up or use E-Boost to escape!', 3.6);
      return;
    }

    // Check if escaped!
    if (this.escapeProgress >= 100) {
      this.escapeProgress = 100;
      this.state = 'sell_to_leroy';
      robe.mode = 'winded';
      robe.walking = false;
      this.audio.setChaseMode(false);
      this.audio.playClick();
      this._sayRobe('Huff… me slippers…', 2.4);
      this.cb.onObjective(`You lost him! Sell the phone to Leroy in Mews Backstreet · £${this.payout}`);
      this.cb.onToast('Escaped! Follow the green arrow to Leroy in Mews Backstreet.', 3.6);
    }
  }

  drawExtras(ctx, textures, t) {
    // During station exit cutscene before mounting: draw parked bike & walking rider
    if (this.state === 'cutscene' && !this.cutsceneRider.mounted) {
      // Parked e-bike waiting by the kerb (no rider yet, drawn as bike frame + crate)
      ctx.save();
      ctx.translate(Math.round(this.bike.x), Math.round(this.bike.y));
      ctx.rotate(Math.PI);
      ctx.fillStyle = 'rgba(12, 16, 22, 0.45)';
      ctx.beginPath();
      ctx.ellipse(2, 3, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Simple crisp pixel e-bike parked frame
      ctx.fillStyle = '#182026';
      ctx.fillRect(-13, -3, 26, 6);
      ctx.fillStyle = '#3b6a47';
      ctx.fillRect(-7, -2, 14, 4);
      ctx.fillStyle = '#f6c445';
      ctx.fillRect(3, -1.5, 4, 3);
      // Wooden delivery crate on rear rack
      ctx.fillStyle = '#e7d2a1';
      ctx.fillRect(-15, -4.5, 9, 9);
      ctx.fillStyle = '#484039';
      ctx.fillRect(-13, -2.5, 2, 2);
      ctx.fillRect(-9, -2.5, 2, 2);
      ctx.fillRect(-13, 1, 2, 2);
      ctx.fillRect(-9, 1, 2, 2);
      ctx.restore();

      // Rider walking out of Sodden Green Station (matching bike rider hoodie, gloves & balaclava!)
      this.world.drawRiderOnFoot(
        ctx,
        this.cutsceneRider.x,
        this.cutsceneRider.y,
        this.cutsceneRider.heading,
        this.cutsceneRider.stride,
        true
      );
    }

    // Phone ring bubble right before Leroy's call
    if (this.state === 'cutscene' && this.ringPlayed) {
      this.world.drawSpeechBubble(ctx, this.bike.x, this.bike.y - 22, 'RING! RING!');
    }

    // Glowing phone glint in the bloke-in-slippers' hand before snatch
    if (this.state === 'snatch_target') {
      const robe = this.world.npcs[2];
      const glow = 0.55 + Math.sin(t * 7) * 0.35;
      ctx.fillStyle = `rgba(125, 225, 255, ${glow.toFixed(2)})`;
      ctx.fillRect(Math.round(robe.x + Math.cos(robe.heading) * 6) - 1, Math.round(robe.y + Math.sin(robe.heading) * 6) - 1, 3, 3);
    }

    // Speech / shout bubble over bloke in slippers
    if (this.shoutText && this.shoutTimer > 0) {
      const robe = this.world.npcs[2];
      this.world.drawSpeechBubble(ctx, robe.x, robe.y - 18, this.shoutText);
    }
  }
}
