// Save only ids and choices. Imported text is never rendered as markup.
const nkChats = [
  [0,"You about?", "Depends who's asking.", "It's Leroy you tit. Cluck Off. High Street."],
  [1,"If anyone asks, you started yesterday.", "Even if they ask tomorrow?", "Especially tomorrow."],
  [0,"Got that lock-up key?", "Aye.", "Good. Don't lose it. That's the spare."],
  [0,"Got your cut? Treat yourself to an upgrade.", "You buying?", "You just got paid."],
  [0,"Seen any white motors about?", "Only every other car in London.", "Very funny. Keep your eyes open."]
];

export function phoneSave(p) {
  const pick=n=>[0,1,2].includes(n)?n:0;
  const chats=nkChats.map((_,i)=>[1,2,3].includes(p?.chats?.[i])?p.chats[i]:0);
  // Beta 21 seeded old threads as read. Only migrate those once.
  if (p?.version!==2) {
    const current=chats.map(Boolean).lastIndexOf(true);
    for(let i=0;i<current;i++) if(chats[i]) chats[i]=3;
  }
  return {version:2,wall:pick(p?.wall),ring:pick(p?.ring),ping:pick(p?.ping),chats};
}

export function createNokoff({save,assets,audio,persist,map,reset,canOpen}) {
  const by=id=>document.getElementById(id);
  const modal=by('nokoff'), view=by('nk-view'), hud=by('nk-open'), alert=by('nk-alert');
  const labels=['Messages','Contacts','Maps','Jobs','Gallery','Settings'];
  const walls=['Sodden Nights','Scabby Sunset','River Scam'];
  const people=['Leroy','Craig'];
  const art=k=>assets['nk'+k];
  const img=(k,size=30)=>`<img alt="" width="${size}" src="${art(k)}">`;
  modal.style.backgroundImage='url('+art('frame')+')';
  hud.innerHTML=img('key3',27)+'<b hidden></b>';
  by('nk-photo').src=art('face0');
  by('btn-answer-phone').innerHTML=img('key0',24)+' ANSWER';
  let page, time=0, pending=-1;
  const p=()=>save.phone;
  function badge(){
    const count=p().chats.filter(v=>v===1).length;
    hud.lastChild.hidden=!count;
    hud.lastChild.textContent=count;
  }
  function close(then){
    if (!modal.open || modal.classList.contains('leaving')) return;
    modal.classList.add('leaving');
    // Keep gameplay paused until the phone has cleared the screen.
    setTimeout(()=>{
      modal.close();
      modal.classList.remove('leaving');
      reset();
      if (then===map) map();
    },matchMedia('(prefers-reduced-motion: reduce)').matches?0:190);
  }
  modal.oncancel=e=>{e.preventDefault();close();};
  modal.onclose=reset;
  function show(next='Home'){
    const data=p();
    if(page!==next && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      view.animate([{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'none'}],140);
    page=next;
    const home=page==='Home';
    view.replaceChildren();
    view.style.backgroundImage=home?'linear-gradient(#0002,#0009),url('+art('wall'+data.wall)+')':'none';
    function row(html,action,cls=''){
      const el=document.createElement(action?'button':'div');
      el.className=cls;
      el.innerHTML=html;
      if(action) el.onclick=action;
      view.append(el);
      return el;
    }
    if(home){
      row(new Date().toTimeString().slice(0,5),null,'nk-clock');
      labels.forEach((name,i)=>row(img('app'+i,38)+name+(i===0&&!hud.lastChild.hidden?' •':''),()=>{
        if(i===2){close(map);} else show(name);
      },'nk-app'));
      return;
    }
    row(page,null,'nk-heading');
    if(page==='Messages'||page==='Contacts'){
      people.forEach((name,id)=>{
        const list=nkChats.filter(([who],i)=>who===id&&data.chats[i]);
        if(!list.length)return;
        const unread=nkChats.some(([who],i)=>who===id&&data.chats[i]===1);
        row(img('face'+id)+name+(unread?' •':'')+(page==='Contacts'?'<br>'+(id?'Cluck Off · High Street':'Mews Backstreet'):''),()=>show(name));
      });
      if(!data.chats.some(Boolean))row('No messages yet');
    } else if(people.includes(page)){
      nkChats.forEach(([id,text,reply,end],i)=>{
        if(!data.chats[i]||people[id]!==page)return;
        if(data.chats[i]===1)data.chats[i]=2;
        row(text,null,'nk-in');
        if(data.chats[i]===3){row(reply,null,'nk-out');row(end,null,'nk-in');}
        else row('Reply › '+reply,()=>{data.chats[i]=3;show(page);},'nk-out');
      });
      badge();persist();
      view.scrollTop=view.scrollHeight;
      return;
    } else if(page==='Jobs'){
      row(save.mission1Done?'Cluck Off · High Street<br>Food deliveries':'First Shift · Follow your objective');
      if(save.mission2Done)row('Leroy · Mews Backstreet<br>Local drops');
      else if(save.leroyCalled)row('Green Run · Visit Leroy');
      if(save.mapIntro)row('Check mission pins on the map.');
      row('Open map',()=>{close(map);});
    } else if(page==='Gallery'){
      walls.forEach((name,i)=>row(img('wall'+i,42)+name+(data.wall===i?' ✓':''),()=>{data.wall=i;persist();show();}));
      for(const [key,name,visible] of [['train','Arrival',true],['leroyDesk','At Leroy’s',save.mission2Done],['forecourt','Wrong End of Town',save.salboStage==='done']]){
        if(visible)row(img(key,68)+name,()=>show(key));
      }
    } else if(page==='Settings'){
      for(const [key,title] of [['ring','Ringtone'],['ping','Messages']]){
        row(title+'<br>'+['Classic','Low','Silent'][data[key]],()=>{
          data[key]=(data[key]+1)%3;audio.playPhoneRing(data[key],key==='ping');persist();show(page);
        });
      }
      row('Wallpaper › '+walls[data.wall],()=>show('Gallery'));
    } else {
      row(img(page,156),()=>show('Gallery'));
    }
    view.scrollTop=0;
  }
  function open(dest){
    if(!canOpen())return;
    reset();time=0;alert.hidden=true;modal.showModal();show(dest);
  }
  // Modal dialogs make the background HUD inert. Mirror its button inside
  // the top layer so the same thumb position closes any app.
  const toggle=document.createElement('button');
  toggle.id='nk-toggle';
  toggle.setAttribute('aria-label','Put phone away');
  toggle.innerHTML=img('key3',34);
  modal.append(toggle);
  toggle.onclick=()=>close();
  hud.onclick=()=>open();
  alert.onclick=()=>open(people[nkChats[pending][0]]);
  by('nk-home').onclick=()=>show();
  by('nk-exit').onclick=()=>close();
  by('nk-back').onclick=()=>{
    if(page==='Home')close();
    else if(people.includes(page))show('Messages');
    else if(labels.includes(page))show();
    else show('Gallery');
  };
  function tick(dt,quiet,met){
    if(!canOpen()||!quiet||p().chats[pending]!==1&&time>0){alert.hidden=true;time=0;return;}
    if(time>0){time-=dt;alert.hidden=time<=0;return;}
    const data=p();
    const ready=[true,met||save.mission1Done,save.mission1Done,save.mission2Done,save.salboStage==='done'];
    // Returning players get old conversations as history, with one current notification.
    const latest=ready.lastIndexOf(true);
    if(data.chats[latest])return;
    ready.forEach((ok,i)=>{if(ok&&!data.chats[i])data.chats[i]=i===latest?1:3;});
    pending=latest;
    const [id,text]=nkChats[latest];
    alert.innerHTML=img('key2',24)+'<span><b>'+people[id]+'</b><br>'+text+'</span>';
    alert.hidden=false;time=4;
    audio.playPhoneRing(data.ping,true);badge();persist();
  }
  return {modal,tick,badge};
}
