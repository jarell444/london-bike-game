const guideTopics = [
  ['Riding', 'Take to the streets',
    'Push the left stick towards your destination. Prefer separate gas and steering? Switch controls in Settings.',
    'Hold Boost for a burst of speed. Release it to recharge the battery. Save some for the exit of a tight turn.',
    'Tune the motor for speed, torque for acceleration, tyres for grip and battery for longer boosts.'],
  ['Police', 'Lose the heat',
    'Turn behind buildings and break the police line of sight. Watch the wanted meter to see when they’re losing you.',
    'Slip into the lock-up unseen. Your heat pauses indoors. Change into a different outfit to clear it.',
    'Switching bikes or leaving in the same clothes keeps your wanted level.'],
  ['Work', 'Earn a few quid',
    'Collect orders at Cluck Off. Fast drops earn tips. Crashes damage the food and cut your pay.',
    'Slow down near the customer and tap Deliver. Watch your time and the condition of the order.',
    'Visit Leroy for work when his house unlocks. A witnessed handover can land you two stars.'],
  ['Shops', 'Kit out your ride',
    'Look for glowing entrance markers and slow down near the door.',
    'Buy supplies and upgrades at One Plop or Bossman Fuels. Tap Bag to see what each item does before using it.',
    'Use the lock-up wardrobe for outfits and the bike bay for new rides.'],
  ['Navigation', 'Find your way',
    'Tap your objective to expand it. Follow the coloured arrow to your next stop.',
    'Tap the minimap for a full view of the neighbourhood. Tap again to close it.',
    'Change the minimap zoom in Settings. Extra Wide gives you more warning before a turn.'],
  ['Rivals', 'Shake a tail',
    'Police and rivals can chase you at the same time. Keep an eye on both meters.',
    'Cut through alleyways or ride off-road. A bike can squeeze through gaps that a car can’t.',
    'Break sight around a building, then change direction again. Keep moving until the pursuit ends.'],
  ['Saves', 'Backups & updates',
    'Story checkpoints, purchases and earnings save automatically. Active jobs may restart from a checkpoint.',
    'Use Settings → Export to keep a backup. Import replaces current progress after you confirm.',
    'Check for updates in Settings. Choose Download, then Install. Keep the current app installed to retain your save.'],
  ['What’s new', 'Beta 5 · At Leroy’s',
    'Meet Leroy at his CCTV desk when you enter his house for Green Run.',
    'After Green Run, spend a minute free riding and make a purchase, finish a delivery or collect a hustle payout. Exploring for five minutes works too.',
    'Rival pursuits now give you a 1.5-second head start. Stay out of sight for 14 seconds.',
    'Android now keeps a private backup of your checkpoint. Export a copy before uninstalling.'],
];

export function setupGuide() {
  const guide = document.getElementById('guide');
  const nav = guide.querySelector('nav');
  const article = guide.querySelector('article');
  function select(index) {
    const [, heading, ...tips] = guideTopics[index];
    article.replaceChildren();
    for (const text of [heading, ...tips]) {
      const el = document.createElement(text===heading ? 'h3' : 'p');
      el.textContent = text;
      article.appendChild(el);
    }
    article.scrollTop = 0;
    Array.from(nav.children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)));
    nav.children[index].scrollIntoView({block:'nearest'});
  }
  guideTopics.forEach(([label], index)=>{
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = ()=>select(index);
    nav.appendChild(button);
  });
  document.getElementById('how-to').onclick = ()=>{ guide.showModal(); select(0); };
  document.getElementById('news').onclick = ()=>{ guide.showModal(); select(guideTopics.length-1); };
  document.getElementById('close-guide').onclick = ()=>guide.close();
}
