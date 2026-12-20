import { paintCivilian } from './civilians.js';
// Location and event pools share a recent-history queue across the neighbourhood.
export const STREET_LINES = {
  boost: ["Fucking hell, slow down!", "Go on then, Tour de France!", "Mind me chips!", "That bike's quicker than my bus.", "Late for something?", "Oi! Easy, Lewis Hamilton!", "Nearly took me eyebrows off!", "Where's the fire?"],
  crash: ["Well, that looked expensive.", "Ten out of ten for the landing.", "You all right, mate?", "That wall came out of nowhere!", "Heard that from indoors.", "Oh, you absolute melon.", "Chain's still on at least.", "Someone get him a plaster."],
  pavement: ["There's a road there, mate.", "Pavement's for walking!", "Watch me toes!", "Wrong side of the kerb!", "Bell broken, is it?", "Oi! I've just cleaned these.", "Mind the pram!", "Use the bloody road!"],
  police: ["Go on lad, he's gaining on ya!", "Here we go again.", "Someone's having a bad night.", "Feds! Move!", "Get out the way!", "Blue lights again?", "That'll be on the group chat.", "Keep your head down."],
  food: ["Last time I ate there I was off work for three days.", "Boss, extra garlic mayo!", "They've put the wings up again.", "These chips are still frozen.", "You reckon that's chicken?", "My order's been ready since Tuesday.", "Who's got my Tango?", "Smells decent from out here."],
  fuel: ["How much for a fucking Red Bull?", "Pump three's playing up again.", "Just a tenner on four.", "That air machine owes me a quid.", "They're out of screenwash.", "Cashpoint's charging two quid!", "Leave the engine off, mate.", "You got a Clubcard?"],
  salbo: ["Wouldn't hang about here if I was you.", "That's Salbo's motor.", "Don't stare, you muppet.", "White SUV. Time to go.", "He's in a mood again.", "He's blocking two bays!", "Tell Leroy he's here.", "Just keep walking."],
  rumours: ["Apparently Salbo’s looking for some Scouse lad.", "That bloke in the white motor’s been asking about you.", "I’d watch yourself round Moorfields if I were you.", "Ain’t that the lad Salbo was chasing?", "Someone’s pissed off the wrong bloke.", "That white motor’s been circling the estate all night.", "He lost him on a pushbike. A pushbike!", "Salbo’s still looking for that lad.", "That motor’s too wide for the alleys, mate.", "Ask him what happened at the pumps.", "I’d keep me head down if I was him."],
  general: ["Rain's coming in sideways.", "You seen the price of rent?", "Last bus just went.", "I left the washing out.", "I'll ring you back.", "No, the OTHER bridge.", "Fancy a pint?", "I swear it was sunny earlier.", "You got the time?", "They've dug that road up again.", "I've lost me keys.", "Same time tomorrow?"],
};

export class StreetLife {
  constructor() {
    this.people = [
      [-672,1052,0,0], [-650,1055,3,3], [545,79,1,1.5], [605,79,4,3.1],
      [224,949,2,1], [246,950,0,2.7], [-484,343,3,0], [-462,346,5,3],
      [127,78,5,0], [146,80,0,3], [390,85,1,1.6], [414,84,2,1.6],
      [-300,1064,4,0], [-277,1062,1,3],
    ].map(([x,y,id,angle])=>({x,y,id,angle}));
    this.recent = [];
    this.cooldown = 3;
    this.timer = 0;
    this.soundTimer = 0;
    this.clock = 0;
  }
  react(kind, person) {
    if (this.cooldown>0) return;
    const options = STREET_LINES[kind].filter(s=>!this.recent.includes(s));
    this.line = options[Math.floor(Math.random()*options.length)];
    if (!this.line) return;
    this.recent.push(this.line);
    if (this.recent.length>6) this.recent.shift();
    this.speaker = person;
    this.timer = 2.6;
    this.cooldown = 5 + Math.random()*4;
  }
  update(dt,bike,traffic,world,police,salbo,audio) {
    this.clock += dt;
    this.timer -= dt;
    this.cooldown -= dt;
    this.soundTimer -= dt;
    const near = p => Math.hypot(p.x-bike.x,p.y-bike.y);
    if (this.soundTimer<=0) {
      this.soundTimer = 2.4;
      if (audio.ctx && audio.sfxEnabled) this.ambience(audio,bike,police);
    }
    const sirens = police.heat && police.closestPursuerDist<210;
    if (police.onFoot) {
      for (const u of police.units) if (u.runner && !u.runner.returning) {
        for (const p of traffic.peds) if (Math.hypot(p.x-u.runner.x,p.y-u.runner.y)<60) p.startle=.55;
      }
    }
    if (sirens) for (const p of traffic.peds) if (near(p)<95) p.startle=.45;
    if (this.cooldown>0) return;
    const all = this.people.concat(traffic.peds);
    const p = all.reduce((a,b)=>near(a)<near(b)?a:b);
    if (near(p)>96) return;
    let kind = 'general';
    if (this.crash>this.clock) kind='crash';
    else if (sirens) kind='police';
    else if (salbo.chasing && near(salbo.car)<145) kind='salbo';
    else if (salbo.stage==='done' && Math.random()<.18) kind='rumours';
    else if (bike.boosting) kind='boost';
    else if (bike.speed>40 && world.isPavement(bike.x,bike.y)) kind='pavement';
    else if (near({x:168,y:74})<115) kind='food';
    else if (near({x:245,y:1030})<220) kind='fuel';
    else if (bike.speed>40) return;
    this.react(kind,p);
  }
  ambience(audio,bike,police) {
    const ctx=audio.ctx;
    const note=(x,y,hz,end,delay,duration,gain,wave='sine')=>{
      const volume=gain*Math.max(0,1-Math.hypot(x-bike.x,y-bike.y)/260);
      if (!volume) return;
      const osc=ctx.createOscillator(), amp=ctx.createGain(), pan=ctx.createStereoPanner();
      pan.pan.value=Math.max(-1,Math.min(1,(x-bike.x)/180));
      const at=ctx.currentTime+delay;
      osc.type=wave;
      osc.frequency.setValueAtTime(hz,at);
      osc.frequency.exponentialRampToValueAtTime(end,at+duration);
      amp.gain.setValueAtTime(0,at);
      amp.gain.linearRampToValueAtTime(volume,at+.04);
      amp.gain.exponentialRampToValueAtTime(.0001,at+duration);
      osc.connect(amp).connect(pan).connect(audio.sfxBus);
      osc.start(at);osc.stop(at+duration);
    };
    [82,123,98,110].forEach((hz,i)=>note(586,74,hz,hz,i*.6,.55,.09,'triangle'));
    note(247,1020,64,63,0,2.4,.055);
    if (Math.random()<.35) {
      note(247,960,1300,1300,0,.2,.03);
      note(364,74,332,286,0,2,.045,'triangle');
      note(364,74,442,382,.12,1.9,.033);
      for (const x of [-710,-220,740]) {
        for (const t of [0,.34]) note(x,x===740?1060:80,315,92,t,.25,.069,'sawtooth');
      }
    }
    if (!police.heat && Math.random()<.12) {
      const u=police.getRadarUnits().find(p=>Math.hypot(p.x-bike.x,p.y-bike.y)>120);
      if (u) note(u.x,u.y,620,990,0,1.6,.033);
    }
  }
  draw(ctx,tex,police) {
    for (const p of this.people) {
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(p.angle+.09*Math.sin(this.clock*2+p.x)+(police.heat && police.closestPursuerDist<180 ? .8:0));
      paintCivilian(ctx, tex, p.variant ?? p.id);
      ctx.restore();
      if (p.x===605) {
        ctx.fillStyle='#ff9955';ctx.fillRect(7,6,1.5,1.5);
        ctx.fillStyle='#eeeeee44';
        for (let j=0;j<4;j++) ctx.fillRect(7+Math.sin(this.clock+j)*2,7+(this.clock*6+j*3)%12,2,2);
      }
    }
    if (Math.sin(this.clock*.3)>0) {
      ctx.fillStyle='#ffe8af25';
      ctx.beginPath();ctx.moveTo(166,1219);ctx.lineTo(142,1174);ctx.lineTo(191,1174);ctx.fill();
    }
  }
}
