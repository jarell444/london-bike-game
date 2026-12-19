// Tactile Top-Down E-Bike Physics

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

const BIKE_MODEL_BONUSES = {
  starter:   { speed: 1.00, torque: 1.00, battery: 1.00, grip: 1.00 },
  scrambler: { speed: 1.15, torque: 1.18, battery: 1.12, grip: 1.12 },
  stealth:   { speed: 1.28, torque: 1.32, battery: 1.25, grip: 1.20 },
};

export class BikePhysics {
  constructor(startX = 76, startY = 82) {
    this.bikeModel = 'starter';
    this.upgrades = {
      motor: 0,
      torque: 0,
      battery: 0,
      tyres: 0,
    };
    this.slushTimer = 0;
    this.cigsTimer = 0;
    this.beersTimer = 0;
    this.mealTimer = 0;
    this.swayPhase = 0;
    this.reset(startX, startY);
    this.steeringMode = 'direct'; // 'direct' | 'steer'
  }

  reset(x = 76, y = 82) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0; // radians, 0 = east
    this.speed = 0;
    this.boostLocked = false;
    this.boostEnergy = 1; // 0..1
    this.boosting = false;
    this.drifting = false;
    this.slipRatio = 0; // 0..1 lateral slide intensity
    this.reboundTime = 0;
    this.hopZ = 0;
    this.hopVz = 0;
    this.onPavement = false;
    this.radius = 8.5;
  }

  clearBuffs() {
    this.slushTimer = 0;
    this.cigsTimer = 0;
    this.beersTimer = 0;
    this.mealTimer = 0;
  }

  update(dt, input, world, callbacks = {}) {
    if (this.slushTimer > 0) this.slushTimer = Math.max(0, this.slushTimer - dt);
    if (this.cigsTimer > 0) this.cigsTimer = Math.max(0, this.cigsTimer - dt);
    if (this.beersTimer > 0) this.beersTimer = Math.max(0, this.beersTimer - dt);
    if (this.mealTimer > 0) this.mealTimer = Math.max(0, this.mealTimer - dt);

    const modelBonus = BIKE_MODEL_BONUSES[this.bikeModel] || BIKE_MODEL_BONUSES.starter;
    const motorLvl = Number(this.upgrades.motor) || 0;
    const torqueLvl = Number(this.upgrades.torque) || 0;
    const batteryLvl = Number(this.upgrades.battery) || 0;

    const motorMul = modelBonus.speed * (1 + motorLvl * 0.05);
    const torqueMul = modelBonus.torque * (1 + torqueLvl * 0.05);
    const batteryMul = modelBonus.battery * (1 + batteryLvl * 0.05);
    const slushMul = this.slushTimer > 0 ? 1.12 : 1.0;

    const maxCruise = 112 * motorMul * slushMul;
    const maxBoost = 162 * motorMul * slushMul;

    // Each battery level gives +5% longer boost duration & +5% faster recharge
    // Microwave Meal halves boost drain; Blue Slush speeds recharge by 35%
    const mealDrainMul = this.mealTimer > 0 ? 0.5 : 1.0;
    const slushRechargeMul = this.slushTimer > 0 ? 1.35 : 1.0;
    const drainRate = (0.42 / batteryMul) * mealDrainMul;
    const rechargeRate = 0.22 * batteryMul * slushRechargeMul;

    // E-bike boost battery logic
    const wantsBoost = input.boost && !this.boostLocked && this.boostEnergy > 0 && (input.mag > 0.1 || this.speed > 20);
    if (wantsBoost) {
      this.boosting = true;
      this.boostEnergy = Math.max(0, this.boostEnergy - dt * drainRate);
      if (!this.boostEnergy) {
        this.boosting = false;
        this.boostLocked = true;
      }
    } else {
      this.boosting = false;
      if (!input.boost) {
        this.boostEnergy = Math.min(1, this.boostEnergy + dt * rechargeRate);
        if (this.boostEnergy >= .2) this.boostLocked = false;
      }
    }

    const topSpeed = this.boosting ? maxBoost : maxCruise;
    const accelRate = (this.boosting ? 260 : 175) * torqueMul;

    let forwardX = Math.cos(this.angle);
    let forwardY = Math.sin(this.angle);
    let rightX = -forwardY;
    let rightY = forwardX;

    let fwdVel = this.vx * forwardX + this.vy * forwardY;
    let latVel = this.vx * rightX + this.vy * rightY;

    const handbrake = input.drift && Math.abs(fwdVel) > 28;
    const cigsTurnMul = this.cigsTimer > 0 ? 1.22 : 1.0;
    let steerStrength = 0;

    // Gentle fun tipsy sway while Dutch Courage (4-Pack of Tinnies) is active
    if (this.beersTimer > 0 && Math.abs(fwdVel) > 22) {
      this.swayPhase += dt * 3.6;
      const sway = Math.sin(this.swayPhase) * 0.24 * dt;
      this.angle = wrapAngle(this.angle + sway);
    }

    if (this.steeringMode === 'direct') {
      if (input.mag > 0.08) {
        const targetAngle = Math.atan2(input.y, input.x);
        const diff = wrapAngle(targetAngle - this.angle);
        steerStrength = Math.abs(diff) / Math.PI;

        // Snappier turning at low/medium speed, smooth carving at top speed
        const baseTurn = (handbrake ? 9.5 : 7.6) * cigsTurnMul;
        const speedFactor = 1 - Math.min(0.32, Math.abs(fwdVel) / 260);
        const maxStep = baseTurn * speedFactor * dt;
        const delta = Math.max(-maxStep, Math.min(maxStep, diff));
        this.angle = wrapAngle(this.angle + delta);

        // Recompute basis after turning
        forwardX = Math.cos(this.angle);
        forwardY = Math.sin(this.angle);
        rightX = -forwardY;
        rightY = forwardX;
        fwdVel = this.vx * forwardX + this.vy * forwardY;
        latVel = this.vx * rightX + this.vy * rightY;

        // Accelerate in facing direction (slightly reduced when cutting a tight hairpin)
        const align = Math.max(0.25, Math.cos(diff * 0.7));
        const targetFwd = topSpeed * input.mag * (handbrake ? 0.86 : 1);
        if (fwdVel < targetFwd) {
          fwdVel = Math.min(targetFwd, fwdVel + accelRate * align * dt);
        } else {
          fwdVel += (targetFwd - fwdVel) * (1 - Math.exp(-3.5 * dt));
        }
      } else {
        // Gentle e-bike regen coasting
        const drag = Math.exp(-4.2 * dt);
        fwdVel *= drag;
        if (Math.abs(fwdVel) < 1.5) fwdVel = 0;
      }
    } else {
      // Classic Steer + Throttle mode (Left/Right steer, Up/Down gas/brake)
      const throttle = -input.y;
      const steer = input.x;
      steerStrength = Math.abs(steer);

      if (Math.abs(steer) > 0.05) {
        const turnRate = (handbrake ? 5.6 : 4.2) * cigsTurnMul * (0.45 + Math.min(1, Math.abs(fwdVel) / 60) * 0.55);
        const dir = fwdVel >= -4 ? 1 : -1;
        this.angle = wrapAngle(this.angle + steer * turnRate * dir * dt);

        forwardX = Math.cos(this.angle);
        forwardY = Math.sin(this.angle);
        rightX = -forwardY;
        rightY = forwardX;
        fwdVel = this.vx * forwardX + this.vy * forwardY;
        latVel = this.vx * rightX + this.vy * rightY;
      }

      if (throttle > 0.05) {
        const targetFwd = topSpeed * throttle * (handbrake ? 0.86 : 1);
        fwdVel = Math.min(targetFwd, fwdVel + accelRate * throttle * dt);
      } else if (throttle < -0.05) {
        if (fwdVel > 6) {
          fwdVel = Math.max(0, fwdVel + throttle * 260 * dt);
        } else {
          fwdVel = Math.max(-44, fwdVel + throttle * 110 * dt);
        }
      } else {
        fwdVel *= Math.exp(-3.8 * dt);
        if (Math.abs(fwdVel) < 1.5) fwdVel = 0;
      }
    }

    // Wet London tarmac lateral grip (+5% per tyres upgrade level + bike model grip + Cool Head)
    const tyreLvl = Number(this.upgrades.tyres) || 0;
    const tyreBonus = modelBonus.grip * (1 + tyreLvl * 0.05) * (this.cigsTimer > 0 ? 1.15 : 1.0);
    // Preserve the original sideways clearance after a bumper impact.
    this.reboundTime = Math.max(0, this.reboundTime - dt);
    const lateralGrip = (handbrake ? 2.4 : this.reboundTime > 0 ? 8.5 : 10.2) * tyreBonus;
    latVel *= Math.exp(-lateralGrip * dt);

    // Reconstruct world velocity
    this.vx = forwardX * fwdVel + rightX * latVel;
    this.vy = forwardY * fwdVel + rightY * latVel;
    this.speed = Math.hypot(this.vx, this.vy);

    // Track drift / slip intensity for tyres, spray, and audio
    const slip = Math.min(1, Math.abs(latVel) / 48);
    this.slipRatio = slip;
    this.drifting = (handbrake && this.speed > 36 && steerStrength > 0.08) ||
      (this.speed >= 60 && slip > 0.55 && Math.abs(latVel) > this.speed * 0.26);

    // Move and resolve collisions smoothly
    const nextX = this.x + this.vx * dt;
    const nextY = this.y + this.vy * dt;
    const hit = world.resolveCircle(nextX, nextY, this.radius);

    this.x = hit.x;
    this.y = hit.y;

    if (hit.collided) {
      // Project velocity onto wall tangent so you slide cleanly instead of sticking
      const vn = this.vx * hit.nx + this.vy * hit.ny;
      if (vn < 0) {
        const impact = Math.abs(vn);
        const keep = this.mealTimer > 0 ? 0.95 : 0.88;
        this.vx -= hit.nx * vn * 1.15;
        this.vy -= hit.ny * vn * 1.15;
        this.vx *= keep;
        this.vy *= keep;
        if (impact > 34 && callbacks.onWallBump) {
          callbacks.onWallBump(Math.min(1, impact / 120) * (this.mealTimer > 0 ? 0.6 : 1));
        }
      }
    }

    // Subtle kerb hop when riding between road and pavement
    const nowPavement = world.isPavement(this.x, this.y);
    if (nowPavement !== this.onPavement && this.speed > 22) {
      this.hopVz = 38;
      if (callbacks.onKerbHop) callbacks.onKerbHop(Math.min(1, this.speed / 120));
    }
    this.onPavement = nowPavement;

    // Update tiny vertical hop spring
    if (this.hopZ > 0 || this.hopVz !== 0) {
      this.hopZ += this.hopVz * dt;
      this.hopVz -= 340 * dt;
      if (this.hopZ <= 0) {
        this.hopZ = 0;
        this.hopVz = 0;
      }
    }
  }

  getMph() {
    // Convert logical px/s to believable e-bike mph (cruise ~22 mph, boost ~32 mph)
    return Math.round(this.speed * 0.2);
  }
}
