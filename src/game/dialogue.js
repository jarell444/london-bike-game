// Retro Typewriter Dialogue System & Mission Scripts

export const STATION_CALL_SCRIPT = [
  ...[
    ['LEROY', "There he is! You made it down in one piece then, lad?"],
    ['YOU', "Just got off the train now. Fucking pissing it down here."],
    ['LEROY', "Welcome to London, mate. Even the rain costs extra down here."],
    ['YOU', "So what about that work you were on about?"],
    ['LEROY', "Already sorted it. Head west down the High Street, there's a chicken shop called Cluck Off."],
    ['LEROY', "Tell the bloke behind the counter you're my lad from Liverpool. He's expecting you."],
    ['YOU', "Sound. What about that other thing you mentioned?"],
    ['LEROY', "Get a few quid in your pocket first. We'll talk."],
  ].map(([speaker, text], i) => ({
    speaker, text,
    tag: i === 0 ? 'INCOMING CALL' : speaker === 'YOU' ? 'NEW RIDER' : 'ON THE PHONE',
    accent: speaker === 'YOU' ? '#7cd2ff' : '#4de0b8',
    pitch: speaker === 'YOU' ? 240 : 185,
  })),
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
    text: 'We do, mate. But first we need some quick cash to pay off the health inspectors.',
  },
  {
    speaker: 'YOU',
    tag: 'NEW RIDER',
    accent: '#7cd2ff',
    pitch: 240,
    text: "Fucking hell. How bad's the kitchen?",
  },
  {
    speaker: 'COUNTER BLOKE',
    tag: 'CLUCK OFF',
    accent: '#f6c445',
    pitch: 160,
    text: 'Put it this way, the rats bring their own food.',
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

export const LEROY_HOUSE_CALL_SCRIPT = [
  {
    speaker: 'LEROY',
    tag: 'INCOMING CALL',
    accent: '#c084fc',
    pitch: 185,
    text: "Yo, it's Leroy. Saw you checking out that lock-up — not bad for a freebie, eh? I'm just round the corner at my gaff on Bateson Road, dark front door by the roadworks.",
  },
  {
    speaker: 'LEROY',
    tag: 'ON THE PHONE',
    accent: '#c084fc',
    pitch: 185,
    text: "I've stuck a pin on your radar. Pop over whenever you need proper work — got a quick run that pays way better than fried chicken.",
  },
];

export const LEROY_M2_BRIEF_SCRIPT = [
  {
    speaker: 'LEROY',
    tag: "LEROY'S HOUSE",
    accent: '#c084fc',
    pitch: 185,
    text: "Make yourself at home, lad. Right — nice simple earner to see if I can trust you with bigger stuff.",
  },
  {
    speaker: 'LEROY',
    tag: "LEROY'S HOUSE",
    accent: '#c084fc',
    pitch: 185,
    text: "Got two bags of green that need dropping off. First punter's waiting inside Bateson Park by the fountain — second one's tucked in the cut-through alley across from Cluck Off.",
  },
  {
    speaker: 'YOU',
    tag: 'RIDER',
    accent: '#7cd2ff',
    pitch: 240,
    text: "Easy. Collect the cash and bring it straight back here?",
  },
  {
    speaker: 'LEROY',
    tag: "LEROY'S HOUSE",
    accent: '#c084fc',
    pitch: 185,
    text: "Bang on. Five-fifty total — bring it back to my desk and I'll sort you out with a heavy cut.",
  },
];

export const M2_PARK_DROP_SCRIPT = [
  {
    speaker: 'PARK BUYER',
    tag: 'BATESON PARK',
    accent: '#4de0b8',
    pitch: 215,
    text: "Safe, Leroy's lad? Been freezing my nuts off by this fountain. Here's two-fifty, all there.",
  },
];

export const M2_ALLEY_DROP_SCRIPT = [
  {
    speaker: 'ALLEY BUYER',
    tag: 'STATION CUT-THROUGH',
    accent: '#4de0b8',
    pitch: 170,
    text: "Nice one, quick on that bike aren't ya. Three hundred quid — tell Leroy we're square.",
  },
];

export const LEROY_M2_PAYOUT_SCRIPT = [
  {
    speaker: 'LEROY',
    tag: "LEROY'S HOUSE",
    accent: '#c084fc',
    pitch: 185,
    text: "Five-fifty on the nose, not a tenner short. You're actually alright, you know.",
  },
  {
    speaker: 'LEROY',
    tag: "LEROY'S HOUSE",
    accent: '#c084fc',
    pitch: 185,
    text: "Here's your cut — two-fifty straight in your pocket. Pop back to my desk anytime you want side work — always got bags, phone snatches, or stashes needing sorted. Bing-chow.",
  },
];

export const LEROY_IDLE_SCRIPT = [
  {
    speaker: 'LEROY',
    tag: "LEROY'S HOUSE",
    accent: '#c084fc',
    pitch: 185,
    text: "Quiet on the burners right now, lad. Hit some Cluck Off runs or kit out your ride — I'll ring you when the next big job comes through.",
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
