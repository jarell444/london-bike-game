const guideTopics = [
  ['Riding', 'Take to the streets',
    'Push the left stick towards your destination. Prefer separate gas and steering? Switch controls in Settings.',
    'Hold Boost for a burst of speed. Release it to recharge the battery. If empty, release and recharge to 20% before boosting again.',
    'Tune the motor for speed, torque for acceleration, tyres for grip and battery for longer boosts.'],
  ['Police', 'Lose the heat',
    'An amber magnifier means police are investigating. Red and blue badges mean pursuit. Each badge is one wanted level.',
    'Fading badges mean police lost sight. Fill the turquoise bar to escape in 20, 30 or 40 seconds. A red bar means arrest is close.',
    'Slip into the lock-up unseen. Your heat pauses indoors. Change into a different outfit to clear it.',
    'Officers can jump out and follow you through alleys. Keep moving. Switching bikes won’t clear your heat.'],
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
    'Tap the minimap for a full view. Tap a pin for details or elsewhere to close.',
    'Change the minimap zoom in Settings. Extra Wide gives you more warning before a turn.'],
  ['Rivals', 'Shake a tail',
    'Police and rivals can chase you at the same time. Keep an eye on both meters.',
    'Cut through alleyways or ride off-road. A bike can squeeze through gaps that a car can’t.',
    'Break sight around a building, then change direction again. Keep moving until the pursuit ends.'],
  ['Saves', 'Backups & updates',
    'Story checkpoints, purchases and earnings save automatically. Active jobs may restart from a checkpoint.',
    'Use Settings → Export to keep a backup. Import replaces current progress after you confirm.',
    'Check for updates in Settings. Choose Download, then Install. Keep the current app installed to retain your save.'],
  ['What’s new', 'Beta 7 · The Feds',
    'Two cars respond at one star. A TSG van joins at two and a third car at three.',
    'Watch for foot patrols, roadblocks and officers searching the last place they saw you.',
    'Drivers give way at crossings and queue behind traffic.',
    'Choose Pause → Mission Select to replay a chapter. You’ll return to your ride afterwards.'],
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
