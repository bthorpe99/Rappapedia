const cities = [
  { id:'nyc', name:'New York City', x:81, y:28, aliases:['New York','NYC','Brooklyn','Bronx','Staten Island','Queens'], artists:['Grandmaster Flash & the Furious Five','Wu-Tang Clan','The Notorious B.I.G.','Jay-Z','Raekwon'], labels:['Def Jam Recordings','Sugar Hill Records (Englewood, NJ)'], genres:['East Coast hip-hop','Boom bap'] },
  { id:'houston', name:'Houston', x:49, y:75, aliases:['Texas','HTX'], artists:['Scarface'], labels:['Rap-A-Lot Records'], genres:['Southern hip-hop'] },
  { id:'la', name:'Los Angeles', x:15, y:58, aliases:['California','Compton','LA'], artists:['The Game','N.W.A'], labels:['Ruthless Records'], genres:['West Coast hip-hop','Gangsta rap'] }
];
const library = refs.flatMap(ref => ref.entries.map((entry, index) => ({key:ref.id+'/'+index, ref, entry})));
const getTrack = key => library.find(track => track.key === key);
const cityTracks = city => library.filter(({entry}) => city.artists.some(artist => entry[2].startsWith(artist)));
const queueKey = 'rapapedia-reference-queue-v2';
function loadQueue() {
  try {
    const value = JSON.parse(localStorage.getItem(queueKey) || '[]');
    return Array.isArray(value) ? [...new Set(value.filter(key => getTrack(key)))] : [];
  } catch { return []; }
}
let queued = loadQueue();
let activeTrack = '';
let category = 'artists';
let mapOrder = 'oldest';
let message = '';
function updateQueue(keys) {
  queued = [...new Set(keys)].filter(key => getTrack(key));
  if (!queued.includes(activeTrack)) activeTrack = '';
  try { localStorage.setItem(queueKey, JSON.stringify(queued)); } catch {}
}
function mapView(id) {
  const city = cities.find(item => item.id === id) || cities[0];
  const entries = cityTracks(city).map(({ref,entry})=>[ref,entry]).sort((a,b)=> a[1][0].localeCompare(b[1][0])*(mapOrder==='oldest'?1:-1));
  return page('Explore by location','Rap Map',`<p class="intro">Select a city to explore the artists, labels, and sounds in the demo catalog.</p>
    <div class="rap-map" role="group" aria-label="United States city selector">
      ${cities.map(item=>`<a class="map-pin ${item===city?'selected':''}" style="--x:${item.x}%;--y:${item.y}%" href="#map/${item.id}" ${item===city?'aria-current="location"':''}>${item.name}</a>`).join('')}
    </div>
    <div class="panel"><h2>${city.name}</h2><div class="controls">
      <label>Show <select id="map-category">${['artists','labels','genres'].map(item=>`<option ${item===category?'selected':''}>${item}</option>`).join('')}</select></label>
      ${category==='artists'?'<label>Sort tracks <select id="map-order"><option value="oldest">Oldest first</option><option value="newest" '+(mapOrder==='newest'?'selected':'')+'>Newest first</option></select></label>':''}
    </div><div class="details-actions">${city[category].map(name=>category==='artists'? `<a class="chip" href="${searchLink(name)}">${name}</a>` : `<span class="chip">${name}</span>`).join('')}</div>
    ${category==='artists'?rows(entries):''}</div>`);
}
function queueView() {
  const selected = getTrack(activeTrack);
  return page('Listen by reference','Reference Queue',`<p class="intro">Add related tracks from any reference or track page. Share a snapshot so someone else can open the same queue and add to their copy.</p>
    <div class="details-actions"><a class="secondary" href="#explore">Explore references</a>${queued.length?'<button class="primary" data-share-queue>Copy queue link</button>':''}</div>
    <p id="queue-status" role="status">${escape(message)}</p>
    ${selected?`<div class="panel"><p class="eyebrow">Selected track</p><h2>${selected.entry[1]}</h2><p>${selected.entry[2]}</p><div class="details-actions"><a class="primary" href="https://open.spotify.com/search/${encodeURIComponent(selected.entry[1]+' '+selected.entry[2])}" target="_blank" rel="noopener noreferrer">Find on Spotify ↗</a><button class="secondary" data-next-track>Next in queue</button></div></div>`:''}
    <div class="list">${queued.length ? queued.map(key=>{const {entry,ref}=getTrack(key);return `<article class="row"><span class="year">${entry[0]}</span><div><h3><a href="#track/${key}">${entry[1]}</a></h3><p>${entry[2]} · ${ref.name}</p></div><div class="queue-actions"><button class="secondary" data-select-track="${key}">Select</button><button class="secondary" aria-label="Remove ${escape(entry[1])}" data-remove-track="${key}">Remove</button></div></article>`;}).join('') : '<p class="empty">Your queue is empty. Open a track or the Tree of Rap to start one.</p>'}</div>`);
}
const sections = [
  { name:'Intro', start:0, end:4, words:'Back through the records, dust on the sleeve', reference:'' },
  { name:'Verse 1', start:4, end:12, words:'From the Bronx down to Houston, the story keeps moving', reference:'New York City' },
  { name:'Verse 2', start:12, end:20, words:'Big screen, bright lights, a scene becomes a rhyme', reference:'Scarface' },
  { name:'Outro', start:20, end:24, words:'Follow the next line, see where it leads', reference:'It Was All a Dream' }
];
let audio;
let startedAt = 0;
let position = 0;
let playing = false;
let timer;
let lastStep = -1;
let loop = null;
function stopBeat() {
  if(playing && audio) position = Math.min(24,audio.currentTime-startedAt);
  playing=false;
  clearInterval(timer);
}
function tone(frequency, duration, gain, kind='sine') {
  const now=audio.currentTime;
  const oscillator=audio.createOscillator();
  const envelope=audio.createGain();
  oscillator.type=kind;
  oscillator.frequency.setValueAtTime(frequency,now);
  envelope.gain.setValueAtTime(gain,now);
  envelope.gain.exponentialRampToValueAtTime(0.001,now+duration);
  oscillator.connect(envelope).connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now+duration);
}
function clock(time) { return '0:'+String(Math.floor(time)).padStart(2,'0'); }
function refreshPlayer() {
  const range=document.querySelector('#verse-position');
  if(!range) { stopBeat(); return; }
  range.value=position;
  document.querySelector('#verse-time').textContent=clock(position);
  document.querySelector('[data-play-beat]').textContent=playing?'Pause beat':'Play beat';
  document.querySelectorAll('[data-jump]').forEach(button=>{
    const section=sections[Number(button.dataset.jump)];
    button.setAttribute('aria-current',String(position>=section.start && position<section.end));
  });
  document.querySelectorAll('.demo-line').forEach((line,index)=>{
    const section=sections[index];
    line.classList.toggle('current-line',position>=section.start && position<section.end);
  });
}
function seek(time) { position=Number(time); if(audio) startedAt=audio.currentTime-position;lastStep=-1;refreshPlayer(); }
async function playBeat() {
  if(playing){stopBeat();refreshPlayer();return;}
  audio ||= new AudioContext();
  await audio.resume();
  if(!document.querySelector('#verse-position') || playing)return;
  if(position>=24)position=loop?.[0] || 0;
  playing=true;seek(position);
  timer=setInterval(()=>{
    position=audio.currentTime-startedAt;
    if(loop && position>=loop[1])seek(loop[0]);
    if(position>=24){stopBeat();refreshPlayer();return;}
    const step=Math.floor(position*4);
    if(step!==lastStep){
      lastStep=step;
      if(step%8===0 || step%8===5)tone(62,.19,.25);
      if(step%8===4)tone(155,.08,.11,'triangle');
      if(step%2===0)tone(3120,.026,.021,'triangle');
      if(step%4===2)tone([98,110,116.5,82.4][Math.floor(step/16)%4],.22,.09,'triangle');
    }
    refreshPlayer();
  },25);
}
function studioView() {
  return page('Interactive player','Verse Lab',`<p class="intro">Try section jumps, timed line highlighting, and looping with an original demo beat and example captions.</p><div class="panel verse-player">
    <h2>Reference Session</h2><div class="details-actions"><button class="primary" data-play-beat>Play beat</button><label>Loop <select id="loop-section"><option value="">Off</option>${sections.map((s,i)=>`<option value="${i}">${s.name}</option>`).join('')}<option value="custom">Custom range</option></select></label></div>
    <div class="custom-loop" hidden><label>Start (s) <input id="loop-start" type="number" min="0" max="23" value="4"></label><label>End (s) <input id="loop-end" type="number" min="1" max="24" value="12"></label><button class="secondary" data-apply-loop>Set loop</button><span id="loop-status" role="status"></span></div>
    <div class="verse-sections">${sections.map((s,i)=>`<button class="secondary" data-jump="${i}">${s.name} · ${clock(s.start)}</button>`).join('')}</div>
    <label class="verse-scrubber"><span id="verse-time">${clock(position)}</span><input id="verse-position" aria-label="Beat position" type="range" min="0" max="24" step="0.01" value="${position}"><span>0:24</span></label>
    <div class="verse-lines">${sections.map(s=>`<div class="demo-line"><span>${clock(s.start)}</span><p>${s.words}</p>${s.reference?`<button class="chip" data-reference="${refs.find(r=>r.name===s.reference).id}">+ ${s.reference}</button>`:''}</div>`).join('')}</div></div>`);
}
function addReference(id) {
  const tracks=library.filter(track=>track.ref.id===id);
  updateQueue([...queued,...tracks.map(track=>track.key)]);
  message=`${tracks[0].ref.name} is in the queue.`;
  location.hash='#queue';
}
window.rapStudio = {
  map:mapView, queue:queueView, studio:studioView,
  keywords(entry) {
    return cities.filter(city=>city.artists.some(artist=>entry[2].startsWith(artist))).flatMap(city=>[city.name,...city.aliases,...city.genres]);
  },
  addTrackActions(id,index) {
    const key=id+'/'+Number(index);
    if(!getTrack(key))return;
    main.querySelector('.details-actions').insertAdjacentHTML('beforeend',`<button class="secondary" data-add-track="${key}">+ Queue track</button><button class="secondary" data-reference="${id}">+ Queue reference</button>`);
  }
};
main.addEventListener('click', async event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const data=button.dataset;
  if(data.reference){addReference(data.reference);}
  if(data.addTrack){updateQueue([...queued,data.addTrack]);message='Track added to your queue.';location.hash='#queue';}
  if(data.removeTrack){updateQueue(queued.filter(key=>key!==data.removeTrack));message='Track removed.';render();}
  if(data.selectTrack){activeTrack=data.selectTrack;render();}
  if(data.nextTrack!==undefined){activeTrack=queued[(queued.indexOf(activeTrack)+1)%queued.length] || '';render();}
  if(data.shareQueue!==undefined){
    const url=new URL(location.href);
    url.hash='queue/'+encodeURIComponent(queued.join(','));
    try{await navigator.clipboard.writeText(url.href);message='Queue link copied.';}
    catch{message='Copy this queue link: '+url.href;}
    document.querySelector('#queue-status').textContent=message;
  }
  if(data.playBeat!==undefined){try{await playBeat();}catch{button.textContent='Audio unavailable';}}
  if(data.jump!==undefined)seek(sections[Number(data.jump)].start);
  if(data.applyLoop!==undefined){
    const start=document.querySelector('#loop-start').valueAsNumber;
    const end=document.querySelector('#loop-end').valueAsNumber;
    const valid=start>=0 && end<=24 && start<end;
    document.querySelector('#loop-status').textContent=valid?'Loop set.':'Enter a start and end between 0 and 24 seconds.';
    if(valid){loop=[start,end];seek(start);}
  }
});
main.addEventListener('input',event=>{if(event.target.id==='verse-position')seek(event.target.value);});
main.addEventListener('change',event=>{
  const {id,value}=event.target;
  if(id==='map-category'){category=value;render();document.querySelector('#map-category').focus();}
  if(id==='map-order'){mapOrder=value;render();document.querySelector('#map-order').focus();}
  if(id==='loop-section'){
    const selected=value && value!=='custom'?sections[Number(value)]:null;
    document.querySelector('.custom-loop').hidden=value!=='custom';
    loop=selected?[selected.start,selected.end]:null;
    if(loop)seek(loop[0]);
  }
});
function refreshRoute() {
  const [route,arg]=(location.hash.slice(1)||'explore').split('/');
  if(route!=='studio'){stopBeat();position=0;loop=null;}
  if(route==='queue' && arg) {
    try{
      const imported=decodeURIComponent(arg).split(',').filter(key=>getTrack(key));
      if(imported.length){updateQueue([...queued,...imported]);message='Shared tracks added to your queue.';}
    }catch{}
    history.replaceState(null,'','#queue');
  }
  render();
  if(route==='tree'){
    const id=refs.find(r=>r.id===arg)?.id || refs[0].id;
    main.querySelector('.tree').insertAdjacentHTML('beforeend',`<div class="details-actions"><button class="primary" data-reference="${id}">+ Queue this reference</button></div>`);
  }
  if(route==='studio')refreshPlayer();
}
window.addEventListener('hashchange',()=>{refreshRoute();window.scrollTo(0,0);});
window.addEventListener('storage',event=>{if(event.key===queueKey){queued=loadQueue();if(location.hash==='#queue')render();}});
refreshRoute();
const tickerTerms = [...refs.map(ref=>ref.name), 'Wu-Tang Clan','Houston','Raekwon','Los Angeles','Bronx'];
let tickerIndex=4;
if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.addEventListener('focusin',event=>{if(event.target.matches('[data-tickr]'))event.target.closest('.strip').dataset.paused='true';});
  document.addEventListener('focusout',event=>{if(event.target.matches('[data-tickr]')&&!event.relatedTarget?.closest('.strip'))delete event.target.closest('.strip').dataset.paused;});
  setInterval(()=>{
    const links=[...document.querySelectorAll('.strip:not([data-paused]):not(:hover) [data-tickr]')];
    if(!links.length || document.hidden)return;
    const link=links[tickerIndex%links.length];
    const name=tickerTerms[tickerIndex++%tickerTerms.length];
    link.href=searchLink(name);
    link.textContent=name;
  },4700);
}
