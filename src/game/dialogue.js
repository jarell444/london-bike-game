// Retro Typewriter Dialogue System & Cluck Off Intro Script

export const CLUCK_OFF_INTRO = [
  {
    speaker: 'YOU',
    tag: 'NEW RIDER',
    accent: '#4de0b8',
    pitch: 240,
    text: 'Fresh off the train from Liverpool. Leroy said you needed a delivery rider.',
  },
  {
    speaker: 'COUNTER BLOKE',
    tag: 'CLUCK OFF',
    accent: '#f6c445',
    pitch: 165,
    text: 'We did. Then the council gave us our food hygiene rating back.',
  },
  {
    speaker: 'YOU',
    tag: 'NEW RIDER',
    accent: '#4de0b8',
    pitch: 240,
    text: "Right... so what's the job then?",
  },
  {
    speaker: 'COUNTER BLOKE',
    tag: 'CLUCK OFF',
    accent: '#f6c445',
    pitch: 165,
    text: 'See the bloke in the dressing gown and slippers? Three hundred quid for his phone. Bring it to Leroy.',
  },
];

export class DialogueController {
  constructor(audio) {
    this.audio = audio;
    this.box = document.getElementById('dialogue-box');
    this.speakerEl = document.getElementById('dlg-speaker');
    this.tagEl = document.getElementById('dlg-tag');
    this.textEl = document.getElementById('dlg-text');
    this.nextBtn = document.getElementById('dlg-next');

    this.lines = [];
    this.index = -1;
    this.charPos = 0;
    this.charTimer = 0;
    this.active = false;
    this.onComplete = null;

    this.nextBtn.addEventListener('click', () => this.advance());
    this.box.addEventListener('click', (e) => {
      if (e.target !== this.nextBtn) this.advance();
    });
  }

  start(lines, onComplete) {
    this.lines = lines;
    this.index = 0;
    this.charPos = 0;
    this.charTimer = 0;
    this.active = true;
    this.onComplete = onComplete;
    this.box.hidden = false;
    this._renderLineHeader();
  }

  _renderLineHeader() {
    const line = this.lines[this.index];
    this.speakerEl.textContent = line.speaker;
    this.speakerEl.style.color = line.accent || '#f6c445';
    this.tagEl.textContent = line.tag || '';
    this.textEl.textContent = '';
    this.nextBtn.textContent = this.index === this.lines.length - 1 ? 'TAKE JOB' : 'NEXT';
  }

  advance() {
    if (!this.active) return;
    const line = this.lines[this.index];
    if (this.charPos < line.text.length) {
      // Finish typing current line immediately
      this.charPos = line.text.length;
      this.textEl.textContent = line.text;
      return;
    }

    this.audio.playClick();
    this.index += 1;
    if (this.index >= this.lines.length) {
      this.close();
      if (this.onComplete) this.onComplete();
    } else {
      this.charPos = 0;
      this.charTimer = 0;
      this._renderLineHeader();
    }
  }

  close() {
    this.active = false;
    this.index = -1;
    this.box.hidden = true;
  }

  update(dt) {
    if (!this.active || this.index < 0) return;
    const line = this.lines[this.index];
    if (this.charPos >= line.text.length) return;

    this.charTimer += dt;
    const step = 0.024;
    while (this.charTimer >= step && this.charPos < line.text.length) {
      this.charTimer -= step;
      this.charPos += 1;
      const ch = line.text[this.charPos - 1];
      this.textEl.textContent = line.text.slice(0, this.charPos);
      if (this.charPos % 3 === 0 && ch !== ' ') {
        this.audio.playVoiceBlip(line.pitch || 200);
      }
    }
  }
}
