// Retro Typewriter Dialogue System & Mission Scripts

export const STATION_CALL_SCRIPT = [
  {
    speaker: 'LEROY',
    tag: 'INCOMING CALL',
    accent: '#4de0b8',
    pitch: 185,
    text: 'Yo, you just rolled into Sodden Green? Welcome to the smoke, lad. Even the rain costs extra down here.',
  },
  {
    speaker: 'YOU',
    tag: 'NEW RIDER',
    accent: '#7cd2ff',
    pitch: 240,
    text: "Just got off the train from Liverpool. Bike's charged — where's the work?",
  },
  {
    speaker: 'LEROY',
    tag: 'ON THE PHONE',
    accent: '#4de0b8',
    pitch: 185,
    text: "Head west down the High Street to Cluck Off. Tell the bloke at the counter I sent you — he's got a shift lined up.",
  },
];

export const CLUCK_OFF_INTRO = [
  {
    speaker: 'YOU',
    tag: 'NEW RIDER',
    accent: '#7cd2ff',
    pitch: 240,
    text: 'Leroy said you needed a delivery rider.',
  },
  {
    speaker: 'COUNTER BLOKE',
    tag: 'CLUCK OFF',
    accent: '#f6c445',
    pitch: 160,
    text: 'We did. Then the council gave us our food hygiene rating back.',
  },
  {
    speaker: 'YOU',
    tag: 'NEW RIDER',
    accent: '#7cd2ff',
    pitch: 240,
    text: "Right... so what's the job then?",
  },
  {
    speaker: 'COUNTER BLOKE',
    tag: 'CLUCK OFF',
    accent: '#f6c445',
    pitch: 160,
    text: "There's some posh bloke in a red dressing gown and slippers wandering around down the High Street. Three hundred quid for his phone — lose him and bring it to Leroy.",
  },
];

export const LEROY_SELL_SCRIPT = [
  {
    speaker: 'LEROY',
    tag: 'MEWS BACKSTREET',
    accent: '#4de0b8',
    pitch: 185,
    text: "Haha, clean getaway! That bloke's still wheezing in his slippers up by the station.",
  },
  {
    speaker: 'LEROY',
    tag: 'MEWS BACKSTREET',
    accent: '#4de0b8',
    pitch: 185,
    text: "Here's your three hundred quid. Spend it wise — One Plop right across the road does dodgy bike upgrades if you've got the cash.",
  },
  {
    speaker: 'LEROY',
    tag: 'MEWS BACKSTREET',
    accent: '#4de0b8',
    pitch: 185,
    text: "Oh, and I've got a shitty lock-up garage over in Bateson you can use while you're getting back on your feet — just down in the cul-de-sac corner past the park.",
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
    this.finalLabel = 'DONE';
    this.onComplete = null;

    this.nextBtn.addEventListener('click', () => this.advance());
    this.box.addEventListener('click', (e) => {
      if (e.target !== this.nextBtn) this.advance();
    });
  }

  start(lines, onComplete, finalLabel = 'DONE') {
    this.lines = lines;
    this.index = 0;
    this.charPos = 0;
    this.charTimer = 0;
    this.active = true;
    this.finalLabel = finalLabel;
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
    this.nextBtn.textContent = this.index === this.lines.length - 1 ? this.finalLabel : 'NEXT';
  }

  advance() {
    if (!this.active) return;
    const line = this.lines[this.index];
    if (this.charPos < line.text.length) {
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
    const step = 0.022;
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
