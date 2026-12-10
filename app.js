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
const searchForm = value => `<form class="search" role="search"><span class="glass" aria-hidden="true">⌕</span><input name="q" aria-label="Search Rapapedia" required maxlength="120" value="${escape(value)}" placeholder="Search a lyric, reference, artist..."><button>Search →</button></form>`;
const page = (label, title, body) => `<section class="page"><p class="eyebrow">${label}</p><h1>${title}<span class="accent">.</span></h1>${body}</section>`;
const cards = refs.map(r => `<a class="card" href="${searchLink(r.name)}" style="--tone:${r.tone}" data-icon="${r.icon}"><span>${r.type}</span><strong>${r.name}</strong><small>${r.entries.length} catalog connections</small><b aria-hidden="true">↗</b></a>`).join('');
const trackUrl = (r, e) => `#track/${r.id}/${r.entries.indexOf(e)}`;
function rows(entries) {
  return `<div class="list">${entries.map(([r,e]) => `<article class="row"><span class="year">${e[0]}</span><div><h3><a href="${trackUrl(r,e)}">${e[1]}</a></h3><p>${e[2]}</p><p>${e[3]}</p></div><a class="arrow" href="${trackUrl(r,e)}" aria-label="Open ${e[1]}">↗</a></article>`).join('')}</div>`;
}
function home() {
  return `<section class="hero"><p class="eyebrow">The encyclopedia of rap</p><h1>Follow the<br><span class="accent">references.</span></h1><p class="description">Trace the words, places, and moments that connect hip-hop across generations.</p>${searchForm('')}<div class="quick"><span>Try a search</span>${refs.map(r => `<a class="chip" href="${searchLink(r.name)}">${r.name}</a>`).join('')}</div></section>
  <div class="strip"><strong>↗ RAP TICKR</strong>${[...refs.map(r=>r.name),'Wu-Tang Clan'].map((name,i) => `${i ? '<i aria-hidden="true">/</i>' : ''}<a href="${searchLink(name)}">${name}</a>`).join('')}</div>
  <section class="section"><div class="sec-head"><h2>Featured references</h2><a class="arrow" href="#tree">Explore the Tree of Rap ↗</a></div><div class="cards">${cards}</div></section>`;
}
function results(query) {
  const match = query.toLowerCase().trim();
  const entries = refs.flatMap(r => r.entries.filter(e => [r.name,r.type,...e].some(t => t.toLowerCase().includes(match))).map(e=>[r,e]));
  entries.sort((a,b)=>Number(a[1][0])-Number(b[1][0]));
  main.innerHTML = page('Explore', escape(query), searchForm(query) + `<div class="controls"><span>${entries.length} catalog ${entries.length===1?'match':'matches'}</span>${entries.length ? '<label>Sort <select id="sort"><option value="asc">Oldest first</option><option value="desc">Newest first</option></select></label>' : ''}</div><div id="results">${entries.length ? rows(entries) : '<p class="empty">Try Scarface, New York City, or an artist such as Wu-Tang Clan.</p>'}</div>`);
  document.querySelector('#sort')?.addEventListener('change', e => {
    document.querySelector('#results').innerHTML = rows(e.target.value==='asc' ? entries : [...entries].reverse());
  });
}
function tree(id) {
  const r = refs.find(item=>item.id===id) || refs[0];
  return page('Trace a reference','Tree of Rap', `<p class="intro">Pick a reference to see its earliest documented connection in this sample catalog and the tracks that follow.</p><div class="details-actions">${refs.map(item=>`<a class="${r===item ? 'primary' : 'secondary'}" href="#tree/${item.id}">${item.name}</a>`).join('')}</div><div class="panel tree"><p class="eyebrow">${r.type}</p><h2>${r.name}</h2><p class="intro">${r.description}</p>${rows(r.entries.map(e=>[r,e]))}</div>`);
}
function timeline() {
  main.innerHTML = page('Rap history','Timeline','<p class="intro">Explore a selection of milestones, releases, labels, and battles.</p><div class="controls"><label>Event type <select id="type"><option>All</option><option>Milestone</option><option>Release</option><option>Label</option><option>Battle</option></select></label><label>Decade <select id="decade"><option>All</option><option value="197">1970s</option><option value="198">1980s</option><option value="199">1990s</option><option value="200">2000s</option></select></label></div><div class="list" id="events"></div>');
  const type = document.querySelector('#type');
  const decade = document.querySelector('#decade');
  function update() {
    const matches = events.filter(([year,,category])=>(type.value==='All'||category===type.value)&&(decade.value==='All'||year.startsWith(decade.value)));
    document.querySelector('#events').innerHTML = matches.map(([year,title,category,note])=>`<article class="row"><span class="year">${year}</span><div><p>${category}</p><h3>${title}</h3><p>${note}</p></div></article>`).join('') || '<p class="empty">No events match those filters.</p>';
  }
  type.onchange = decade.onchange = update;
  update();
}
function trivia() {
  if(question===questions.length) return page('Rapapedia trivia','Your score',`<div class="panel"><h2>${score} / ${questions.length}</h2><div class="details-actions"><button class="primary" data-action="restart">Play again</button></div></div>`);
  const [prompt, choices, correct] = questions[question];
  return page('Test your knowledge','Trivia',`<div class="panel"><p class="eyebrow">Question ${question+1} of ${questions.length}</p><h2>${prompt}</h2><div class="choices">${choices.map((label,i)=>`<button class="secondary choice" data-answer="${i}" aria-pressed="${picked===i}" ${picked!==null?'disabled':''}>${label}</button>`).join('')}</div>${picked!==null?`<p role="status">${picked===correct?'Correct.':`Answer: ${choices[correct]}.`}</p><button class="primary" data-action="next">Continue →</button>`:''}</div>`);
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
    case 'trivia': main.innerHTML=trivia(); break;
    case 'track': main.innerHTML=track(arg,index); break;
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
  if(answer!==undefined && picked===null) {
    picked = Number(answer);
    if(questions[question][2]===picked) score++;
    render();
    main.querySelector('[data-action="next"]')?.focus();
  } else if(action==='next' || action==='restart') {
    question = action==='next' ? question+1 : 0;
    if(action==='restart') score=0;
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
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});
render();
