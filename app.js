const main = document.querySelector('#main');
const refs = [
  { id:'scarface', name:'Scarface', type:'Film & culture', icon:'✦', tone:'#5a3d2e', description:'Follow the influence of the 1983 crime film through hip-hop.', entries:[
    ['1991','A Minute to Pray and a Second to Die','Scarface','Scarface’s stage name connects his persona to the film and its title character.'],
    ['1995','Criminology','Raekwon feat. Ghostface Killah','The track opens with dialogue from the film.'],
    ['1993','Let Me Roll','Scarface','The track appears on The World Is Yours, whose album title echoes the film’s recurring slogan.']
  ].sort((a,b)=>a[0].localeCompare(b[0]))},
  { id:'new-york', name:'New York City', type:'Places & scenes', icon:'♜', tone:'#3d4c30', description:'Trace different portraits of the city through landmark records.', entries:[
    ['1982','The Message','Grandmaster Flash & the Furious Five','A landmark portrait of urban life rooted in the Bronx.'],
    ['1993','C.R.E.A.M.','Wu-Tang Clan','The group describes its early years growing up in New York.'],
    ['2009','Empire State of Mind','Jay-Z feat. Alicia Keys','A city anthem built around New York neighborhoods and landmarks.']
  ]},
  { id:'dream', name:'It Was All a Dream', type:'Phrases & wordplay', icon:'❋', tone:'#46334b', description:'Follow the idea of a dream as a frame for success, doubt, and memory.', entries:[
    ['1994','Juicy','The Notorious B.I.G.','The opening turns a dream into a story of coming up in Brooklyn.'],
    ['2002','A Dream','Jay-Z feat. Faith Evans','The track incorporates a verse from the Notorious B.I.G.’s “Juicy.”'],
    ['2005','Dreams','The Game','A separate take on dreams as a lens on hip-hop history.']
  ]}
];
const events = [
  ['1973','A Bronx block party','Milestone','DJ Kool Herc and Cindy Campbell’s Back to School Jam becomes a touchstone in hip-hop’s early history.'],
  ['1979','Rapper’s Delight','Release','The Sugarhill Gang brings rap to a broad commercial audience.'],
  ['1984','Def Jam Recordings','Label','Rick Rubin and Russell Simmons build a label that helps bring rap to a wider audience.'],
  ['1988','Straight Outta Compton','Release','N.W.A releases its landmark album from the West Coast.'],
  ['1993','Enter the Wu-Tang (36 Chambers)','Release','Wu-Tang Clan’s debut introduces the Staten Island collective to a national audience.'],
  ['2001','Jay-Z and Nas trade diss tracks','Battle','“Takeover” and “Ether” bring the rivalry to a head.']
];
const questions = [
  ['Which borough is associated with hip-hop’s 1973 Back to School Jam?',['Queens','The Bronx','Brooklyn'],1],
  ['Which group released Enter the Wu-Tang (36 Chambers)?',['N.W.A','The Sugarhill Gang','Wu-Tang Clan'],2],
  ['Which Nas track responded to Jay-Z’s “Takeover”?',['Ether','One Mic','If I Ruled the World'],0]
];
const searchLink = value => '#search/' + encodeURIComponent(value);
const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let saved = [];
try { saved = JSON.parse(localStorage.getItem('rapapedia-saved') || '[]'); if (!Array.isArray(saved)) saved = []; } catch {}
let question = 0;
let score = 0;
let picked = null;
let quiz = questions;
let quizStarted = false;
const normalizeQuery = value => value.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const searchForm = value => `<form class="search" role="search"><span class="glass" aria-hidden="true">⌕</span><input name="q" aria-label="Search Rapapedia" required maxlength="120" value="${escape(value)}" placeholder="Search a lyric, reference, artist..."><button>Search →</button></form>`;
const page = (label, title, body) => `<section class="page"><p class="eyebrow">${label}</p><h1>${title}<span class="accent">.</span></h1>${body}</section>`;
const cards = refs.map(r => `<a class="card" href="${searchLink(r.name)}" style="--tone:${r.tone}" data-icon="${r.icon}"><span>${r.type}</span><strong>${r.name}</strong><small>${r.entries.length} catalog connections</small><b aria-hidden="true">↗</b></a>`).join('');
const trackUrl = (r, e) => `#track/${r.id}/${r.entries.indexOf(e)}`;
function rows(entries) {
  return `<div class="list">${entries.map(([r,e]) => `<article class="row"><span class="year">${e[0]}</span><div><h3><a href="${trackUrl(r,e)}">${e[1]}</a></h3><p>${e[2]}</p><p>${e[3]}</p></div><a class="arrow" href="${trackUrl(r,e)}" aria-label="Open ${e[1]}">↗</a></article>`).join('')}</div>`;
}
function home() {
  return `<section class="hero"><p class="eyebrow">The encyclopedia of rap</p><h1>Follow the<br><span class="accent">references.</span></h1><p class="description">Trace the words, places, and moments that connect hip-hop across generations.</p>${searchForm('')}<div class="quick"><span>Try a search</span>${refs.map(r => `<a class="chip" href="${searchLink(r.name)}">${r.name}</a>`).join('')}</div></section>
  <div class="strip"><strong>↗ RAP TICKR</strong>${[...refs.map(r=>r.name),'Wu-Tang Clan'].map((name,i) => `${i ? '<i aria-hidden="true">/</i>' : ''}<a data-tickr href="${searchLink(name)}">${name}</a>`).join('')}</div>
  <section class="section"><div class="sec-head"><h2>Featured references</h2><a class="arrow" href="#tree">Explore the Tree of Rap ↗</a></div><div class="cards">${cards}</div></section>${discoveryCards()}`;
}
function results(query) {
  const normalized = normalizeQuery(query);
  const match = normalized.startsWith('it was all a dream i used to read word up magazine') ? 'it was all a dream' : normalized;
  const fullPhrase = match !== normalized;
  const entries = refs.flatMap(r => r.entries.filter(e => match && (fullPhrase
    ? r.id==='dream' && ['Juicy','A Dream'].includes(e[1])
    : [r.name,r.type,...e,...(window.rapStudio?.keywords(e) || [])].some(t => normalizeQuery(t).includes(match)))).map(e=>[r,e]));
  entries.sort((a,b)=>Number(a[1][0])-Number(b[1][0]));
  main.innerHTML = page('Explore', escape(query), searchForm(query) + `${entries.length ? `<p class="intro">Earliest match in this catalog · <a class="arrow" href="${trackUrl(...entries[0])}">${entries[0][1][1]} (${entries[0][1][0]})</a></p>` : ''}<div class="controls"><span>${entries.length} catalog ${entries.length===1?'match':'matches'}</span>${entries.length ? '<label>Sort <select id="sort"><option value="asc">Oldest first</option><option value="desc">Newest first</option></select></label>' : ''}</div><div id="results">${entries.length ? rows(entries) : '<p class="empty">Try Scarface, New York City, or an artist such as Wu-Tang Clan.</p>'}</div>`);
  document.querySelector('#sort')?.addEventListener('change', e => {
    document.querySelector('#results').innerHTML = rows(e.target.value==='asc' ? entries : [...entries].reverse());
  });
}
function tree(id) {
  const r = refs.find(item=>item.id===id) || refs[0];
  return page('Trace a reference','Tree of Rap', `<p class="intro">Pick a reference to see its earliest documented connection in this sample catalog and the tracks that follow.</p><div class="details-actions">${refs.map(item=>`<a class="${r===item ? 'primary' : 'secondary'}" href="#tree/${item.id}">${item.name}</a>`).join('')}</div><div class="panel tree"><p class="eyebrow">${r.type}</p><h2>${r.name}</h2><p class="intro">${r.description}</p>${r.entries.map((e,i)=>`<div class="tree-node"><p class="eyebrow">${i===0?'Core':i===1?'Branch':'Leaf'}</p>${rows([[r,e]])}</div>`).join('')}</div>`);
}
function timeline() {
  const catalog = [...events,
    ['1991','Death Row Records launches','Label','The Los Angeles label becomes a home for landmark West Coast releases.'],
    ['1995','The Source Awards','Award show','The awards capture a pivotal moment in the East Coast and West Coast rivalry.'],
    ['1996','Tupac Shakur dies','Artist death','The rapper dies in Las Vegas at age 25.']
  ].sort((a,b)=>Number(a[0])-Number(b[0]));
  const types = [...new Set(catalog.map(event=>event[2]))];
  main.innerHTML = page('Rap history','Timeline',`<p class="intro">Choose one or more event types and the years you want to explore.</p>
    <fieldset class="timeline-filter"><legend>Event types</legend>${types.map(type=>`<label><input type="checkbox" name="event-type" value="${type}"> ${type}</label>`).join('')}</fieldset>
    <div class="controls timeline-years"><label>From year <input type="number" id="from-year" min="1900" max="2100" value="1973"></label><label>Through year <input type="number" id="to-year" min="1900" max="2100" value="2001"></label></div>
    <p id="timeline-count" role="status"></p><div class="list timeline-events" id="events"></div>`);
  function update() {
    const selected = [...main.querySelectorAll('[name="event-type"]:checked')].map(input=>input.value);
    const from = main.querySelector('#from-year').valueAsNumber;
    const to = main.querySelector('#to-year').valueAsNumber;
    const matches = catalog.filter(([year,,type])=>Number(year)>=from && Number(year)<=to && (!selected.length || selected.includes(type)));
    main.querySelector('#timeline-count').textContent = from>to ? 'Enter an end year on or after the start year.' : `${matches.length} events`;
    main.querySelector('#events').innerHTML = matches.map(([year,title,type,note])=>`<article class="row"><span class="year">${year}</span><div><p>${type}</p><h3>${title}</h3><p>${note}</p></div></article>`).join('') || '<p class="empty">No events match those filters.</p>';
  }
  main.querySelectorAll('.timeline-filter input,.timeline-years input').forEach(input=>input.addEventListener('input',update));
  update();
}
function trivia() {
  if(!quizStarted)return page('Test your knowledge','Trivia',`<div class="panel"><h2>Choose your quiz</h2><div class="details-actions">
    <label>Difficulty <select id="quiz-level"><option>Classic</option><option>Deep cuts</option></select></label>
    <label>Topic <select id="quiz-topic"><option>Mixed</option><option>History</option><option>Tracks</option></select></label>
    <button class="primary" data-action="start-quiz">Start quiz</button></div></div>`);
  if(question===quiz.length) return page('Rapapedia trivia','Your score',`<div class="panel"><h2>${score} / ${quiz.length}</h2><div class="details-actions"><button class="primary" data-action="restart">Play again</button></div></div>`);
  const [prompt, choices, correct] = quiz[question];
  return page('Test your knowledge','Trivia',`<div class="panel"><p class="eyebrow">Question ${question+1} of ${quiz.length}</p><h2>${prompt}</h2><div class="choices">${choices.map((label,i)=>`<button class="secondary choice" data-answer="${i}" aria-pressed="${picked===i}" ${picked!==null?'disabled':''}>${label}</button>`).join('')}</div>${picked!==null?`<p role="status">${picked===correct?'Correct.':`Answer: ${choices[correct]}.`}</p><button class="primary" data-action="next">Continue →</button>`:''}</div>`);
}
function track(id, index) {
  const r = refs.find(item=>item.id===id);
  const e = r?.entries[Number(index)];
  if (!e) return page('Explore','Track unavailable','<a class="arrow" href="#explore">Back to Explore →</a>');
  const key = id+'/'+index;
  return page(r.type,e[1],`<p class="intro">${e[2]} · ${e[0]}</p><div class="panel"><p class="eyebrow">Reference connection</p><h2>${r.name}</h2><p class="intro">${e[3]}</p><div class="details-actions"><a class="primary" href="#tree/${id}">See related tracks →</a><button class="secondary" data-save="${key}" aria-pressed="${saved.includes(key)}">${saved.includes(key)?'★ Saved':'☆ Save track'}</button><a class="secondary" href="https://open.spotify.com/search/${encodeURIComponent(e[1]+' '+e[2])}" target="_blank" rel="noopener noreferrer">Find on Spotify ↗</a></div></div>`);
}
function savedPage() {
  const entries = saved.flatMap(key=>{
    if(typeof key!=='string') return [];
    const [id,index]=key.split('/');
    const r=refs.find(item=>item.id===id);
    return r?.entries[index] ? [[r,r.entries[index]]] : [];
  });
  return page('Your collection','Saved tracks',entries.length ? rows(entries) : '<p class="empty">Save a track from its detail page to find it here later.</p><a class="arrow" href="#explore">Explore references →</a>');
}
function render() {
  const [route='explore',arg,index] = (location.hash.slice(1)||'explore').split('/');
  document.querySelectorAll('nav a').forEach(a => {
    const active = a.hash === '#'+(['track','search'].includes(route)?'explore':route);
    a.classList.toggle('active',active);
    if(active) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
  switch(route) {
    case 'search': {
      let query = '';
      try { query = decodeURIComponent(arg || '').trim(); } catch {}
      if (query) results(query); else main.innerHTML = home();
      break;
    }
    case 'tree': main.innerHTML=tree(arg); break;
    case 'timeline': timeline(); break;
    case 'map': main.innerHTML=window.rapStudio.map(arg); break;
    case 'queue': main.innerHTML=window.rapStudio.queue(); break;
    case 'studio': main.innerHTML=window.rapStudio.studio(); break;
    case 'merch': main.innerHTML=renderMerch(arg); break;
    case 'rankings': main.innerHTML=originality(arg); refreshRankings(); break;
    case 'about': main.innerHTML=aboutPage(); break;
    case 'trivia': main.innerHTML=trivia(); break;
    case 'track': main.innerHTML=track(arg,index); window.rapStudio?.addTrackActions(arg,index); break;
    case 'saved': main.innerHTML=savedPage(); break;
    default: main.innerHTML=home();
  }
}
main.addEventListener('submit', e=>{
  if(!e.target.matches('.search')) return;
  e.preventDefault();
  const query = new FormData(e.target).get('q').trim();
  if(query) location.hash = searchLink(query);
});
main.addEventListener('click', e=>{
  const button = e.target.closest('button');
  if (!button) return;
  const {answer, action, save} = button.dataset;
  if(action==='start-quiz'){
    const historyQuestions=[questions[0],['Which label released The Chronic?',['Def Jam','Death Row','Rap-A-Lot'],1]];
    const trackQuestions=questions.slice(1);
    const deep=main.querySelector('#quiz-level').value==='Deep cuts';
    const topic=main.querySelector('#quiz-topic').value;
    const history=deep?[historyQuestions[1],['In which year did The Source Awards take place in New York during the coastal rivalry?',['1992','1995','1999'],1]]:historyQuestions;
    const tracks=deep?[['Which album features Raekwon’s “Criminology”?',['Ironman','Only Built 4 Cuban Linx…','Liquid Swords'],1],['Who appears on Jay-Z’s “A Dream” alongside the sampled Biggie verse?',['Faith Evans','Mary J. Blige','Alicia Keys'],0]]:trackQuestions;
    quiz=topic==='History'?history:topic==='Tracks'?tracks:[...history,...tracks];
    quizStarted=true;
    question=score=0;
    picked=null;
    render();
  } else if(answer!==undefined && picked===null) {
    picked = Number(answer);
    if(quiz[question][2]===picked) score++;
    render();
    main.querySelector('[data-action="next"]')?.focus();
  } else if(action==='next' || action==='restart') {
    question = action==='next' ? question+1 : 0;
    if(action==='restart') {score=0;quizStarted=false;}
    picked=null;
    render();
    main.querySelector('button')?.focus();
  } else if(save) {
    saved = saved.includes(save) ? saved.filter(k=>k!==save) : [...saved,save];
    try { localStorage.setItem('rapapedia-saved',JSON.stringify(saved)); } catch {}
    render();
    main.querySelector('[data-save]')?.focus();
  }
});


function aboutPage() {
  return `<section class="page about-page">
    <div class="about-intro">
      <div><p class="eyebrow">About Rapapedia</p><h1>The encyclopedia<br>of <span class="accent">rap.</span></h1>
      <p class="intro">Rapapedia connects the artists, words, and places that shape hip-hop. Follow a reference from one track to the next and see how it travels across eras.</p>
      <div class="details-actions"><a href="#explore" class="primary">Explore Rapapedia</a><a href="#merch" class="secondary">Explore the clothing collection</a></div></div>
      <img src="merch-photo-0.webp" alt="Rapapedia brain and snapback logo" width="280" height="280">
    </div>
    <div class="about-grid">
      <section class="panel"><h2>How it started</h2>
        <p>In 2012, Jonathan Whitman was managing and consulting for underground hip-hop artists in Washington, D.C. His older cousin nicknamed him Rapapedia because an ordinary conversation could prompt him to recite a matching rap line from memory.</p>
        <p>Jonathan grew up watching rap videos with the captions on and comparing lines with friends. He met his co-founder Maze in Los Angeles in 2015 and turned that habit of spotting connections into an idea for an interactive archive.</p>
      </section>
      <section class="panel"><h2>Rap Coders</h2>
        <p>Jonathan and Maze envisioned giving teens and young adults from underrepresented communities a way to learn computer science by working on Rapapedia’s website and software.</p>
        <h2>Intelligent Movement</h2>
        <p>Rapapedia Clothing carries the brand into streetwear. The crown and snapback brain graphics bring its “Intelligent Movement” tagline to the collection.</p>
        <a class="arrow" href="#merch">View the merch lookbook ↗</a>
      </section>
    </div>
    <section class="section" aria-labelledby="about-explore"><div class="sec-head"><h2 id="about-explore">Try the prototype</h2></div>
      <div class="about-features">
        <a class="secondary" href="#search/Scarface">Follow a reference from the Rap Tickr</a>
        <a class="secondary" href="#queue">Build a reference queue</a>
        <a class="secondary" href="#map">Explore the Rap Map</a>
        <a class="secondary" href="#studio">Try timed highlights and verse loops</a>
      </div>
    </section>
  </section>`;
}
const discovery = [
  ['Artists & songs', '#search/New%20York%20City', 'Explore tracks and the artists behind them'],
  ['Who said it first?', '#tree/dream', 'Trace a phrase through the catalog'],
  ['Most common references', '#rankings/references', 'Browse references by number of catalog connections'],
  ['Most original', '#rankings/overall', 'Example scores across the demo catalog'],
  ['Underground originality', '#rankings/underground', 'Explore independent releases in the demo'],
  ['Mainstream originality', '#rankings/mainstream', 'Explore mainstream releases in the demo'],
  ['Least original', '#rankings/lowest', 'Explore the low end of the demo scores'],
  ['New releases', '#rankings/new', 'See recent examples in the demo catalog'],
  ['Wordplay', '#rankings/wordplay', 'Browse examples tagged by technique'],
  ['Repeated lines', '#search/It%20Was%20All%20a%20Dream', 'Follow a phrase used across tracks']
];
function discoveryCards() {
  return `<section class="section"><div class="sec-head"><h2>Browse the catalog</h2></div><div class="discovery-grid">${discovery.map(([label,url,note])=>`<a class="secondary discovery-card" href="${url}"><strong>${label}</strong><span>${note}</span></a>`).join('')}</div></section>`;
}
const sampleReleases = [
  ['After the Last Train','Signal Theory','Underground','Album',93,2,'Metaphor'],
  ['Corner Index','Northbound Notes','Underground','Song',88,8,'Punchline'],
  ['Concrete Voices','Mile Marker','Underground','Verse',85,18,'Simile'],
  ['City Frequency','Static Avenue','Mainstream','Album',81,45,'Metaphor'],
  ['Glass District','Echo Ledger','Mainstream','Song',76,120,'Simile'],
  ['Same Signal','Midnight Directory','Mainstream','Verse',62,260,'Punchline']
];
function originality(mode) {
  if(mode==='references')return page('Browse the catalog','Common references',`<div class="list">${[...refs].sort((a,b)=>b.entries.length-a.entries.length).map(r=>`<article class="row"><div><h3><a href="${searchLink(r.name)}">${r.name}</a></h3><p>${r.entries.length} catalog connections · ${r.type}</p></div></article>`).join('')}</div>`);
  const titles={underground:'Underground originality',mainstream:'Mainstream originality',lowest:'Least original',new:'New releases',wordplay:'Wordplay examples',overall:'Most original'};
  return page('Demo rankings',titles[mode]||titles.overall,`<p class="intro">These fictional releases and illustrative scores show how browsing could work. Scores are sample data.</p>
    <div class="controls"><label>Released <select id="rank-period"><option value="9999">All sample dates</option><option value="7">Past week</option><option value="30">Past month</option><option value="365">Past year</option></select></label></div>
    <div class="list" id="rank-results"></div>`);
}
function refreshRankings() {
  const output=main.querySelector('#rank-results');
  if(!output)return;
  const mode=location.hash.split('/')[1];
  const period=main.querySelector('#rank-period');
  function update(){
    const matches=sampleReleases.filter(([, ,scene,,,days])=>days<=Number(period.value)&&(!['underground','mainstream'].includes(mode)||scene.toLowerCase()===mode)).sort((a,b)=>mode==='new'?a[5]-b[5]:mode==='lowest'?a[4]-b[4]:b[4]-a[4]).slice(0,5);
    output.innerHTML=matches.map(([title,artist,scene,format,score,days,technique])=>`<article class="row"><span class="year">${mode==='wordplay'?format:score+'%'}</span><div><h3>${title}</h3><p>${artist} · ${scene} · ${format} · ${days} days ago</p>${mode==='wordplay'?'<p>'+technique+'</p>':''}</div></article>`).join('')||'<p class="empty">No sample releases in this period.</p>';
  }
  period.onchange=update;
  update();
}
