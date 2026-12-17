// Unified Keyboard + Multitouch Input Manager

export class InputManager {
  constructor() {
    this.keys = new Set();
    this.stickX = 0;
    this.stickY = 0;
    this.stickPointerId = null;
    this.touchBoost = false;
    this.touchDrift = false;
    this.onFirstInteraction = null;
    this._interacted = false;

    this._bindKeyboard();
    this._bindTouch();
  }

  _notifyInteraction() {
    if (!this._interacted) {
      this._interacted = true;
      if (this.onFirstInteraction) this.onFirstInteraction();
    }
  }

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      this._notifyInteraction();
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }
      this.keys.add(k);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.toLowerCase());
    });

    window.addEventListener('blur', () => {
      this.reset();
    });
  }

  _bindTouch() {
    const zone = document.getElementById('stick-zone');
    const knob = document.getElementById('stick-knob');
    const boostBtn = document.getElementById('btn-boost');
    const driftBtn = document.getElementById('btn-drift');

    const updateStick = (e) => {
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = 40;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, maxR);
      const ang = Math.atan2(dy, dx);
      const nx = dist > 4 ? (Math.cos(ang) * clamped) / maxR : 0;
      const ny = dist > 4 ? (Math.sin(ang) * clamped) / maxR : 0;

      this.stickX = nx;
      this.stickY = ny;
      knob.style.transform = `translate(${nx * maxR}px, ${ny * maxR}px)`;
    };

    const releaseStick = () => {
      this.stickPointerId = null;
      this.stickX = 0;
      this.stickY = 0;
      knob.style.transform = '';
    };

    zone.addEventListener('pointerdown', (e) => {
      this._notifyInteraction();
      if (this.stickPointerId !== null) return;
      e.preventDefault();
      this.stickPointerId = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      updateStick(e);
    });

    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.stickPointerId) return;
      e.preventDefault();
      updateStick(e);
    });

    const endStick = (e) => {
      if (e.pointerId !== this.stickPointerId) return;
      releaseStick();
    };
    zone.addEventListener('pointerup', endStick);
    zone.addEventListener('pointercancel', endStick);

    const bindHoldButton = (el, setter) => {
      let activePtr = null;
      const set = (on) => {
        setter(on);
        el.classList.toggle('active', on);
      };
      el.addEventListener('pointerdown', (e) => {
        this._notifyInteraction();
        e.preventDefault();
        activePtr = e.pointerId;
        el.setPointerCapture(e.pointerId);
        set(true);
      });
      const release = (e) => {
        if (e.pointerId !== activePtr) return;
        activePtr = null;
        set(false);
      };
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
    };

    bindHoldButton(boostBtn, (v) => { this.touchBoost = v; });
    bindHoldButton(driftBtn, (v) => { this.touchDrift = v; });
  }

  reset() {
    this.keys.clear();
    this.stickX = 0;
    this.stickY = 0;
    this.stickPointerId = null;
    this.touchBoost = false;
    this.touchDrift = false;
    const knob = document.getElementById('stick-knob');
    if (knob) knob.style.transform = '';
    document.getElementById('btn-boost')?.classList.remove('active');
    document.getElementById('btn-drift')?.classList.remove('active');
  }

  getState() {
    const kx =
      (this.keys.has('d') || this.keys.has('arrowright') ? 1 : 0) -
      (this.keys.has('a') || this.keys.has('arrowleft') ? 1 : 0);
    const ky =
      (this.keys.has('s') || this.keys.has('arrowdown') ? 1 : 0) -
      (this.keys.has('w') || this.keys.has('arrowup') ? 1 : 0);

    let x = this.stickX + kx;
    let y = this.stickY + ky;
    const mag = Math.hypot(x, y);
    if (mag > 1) {
      x /= mag;
      y /= mag;
    }

    return {
      x,
      y,
      mag: Math.min(1, mag),
      boost: this.touchBoost || this.keys.has('shift'),
      drift: this.touchDrift || this.keys.has(' '),
    };
  }
}
