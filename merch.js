const merchPhotos = [
  [7,'All-Over Brain Tee','Model wearing a black tee with a repeating white brain print','tees'],
  [10,'Intelligent Movement Tee','Model wearing the black Intelligent Movement graphic tee','tees'],
  [13,'Crown Brain Tee','Model wearing the gold crown graphic tee by a studio window','tees'],
  [17,'Intelligent Movement Tee in White','Model wearing the white Intelligent Movement graphic tee','tees'],
  [1,'Holiday Brain Tee','Dark graphic tee with a red Santa hat and snow print','tees'],
  [19,'Graphic Tee Lineup','Six Rapapedia tees laid out side by side','tees'],
  [4,'White Logo Set','Studio look featuring a white printed Rapapedia two-piece','lookbook'],
  [11,'Black Logo Set','Studio look featuring a black Rapapedia two-piece','lookbook'],
  [2,'Streetwear Look','Model in a black Rapapedia tee and joggers beside a storefront','lookbook'],
  [9,'Crown & Snapback Graphics','Two models wearing Rapapedia graphic tees outdoors','lookbook'],
  [14,'Intelligent Movement Studio Look','Studio portrait styling the black slogan tee','lookbook'],
  [16,'Streetwear Alternate','A second street portrait showing the logo joggers','lookbook'],
  [15,'Black Set Alternate','Studio portrait showing the black logo set','lookbook'],
  [5,'Black Brain Print','Close-up of white brain insignia on black fabric','details'],
  [6,'White Brain Print','Close-up of black brain insignia on white fabric','details'],
  [3,'On the Rack','Black and white Rapapedia tees on a clothing rack at the shoot','details'],
  [8,'Behind the Scenes','Merch rack with studio lighting and a backdrop','details'],
  [12,'Rack & Carryall','Rapapedia bag and hanging graphic tees on set','details'],
  [18,'The Tee Collection on Set','Behind-the-scenes photo of the full tee lineup','details'],
  [20,'Between Takes','Outdoor portrait from the collection shoot','details']
];
const merchCategories = [['all','All photos'],['tees','Graphic tees'],['lookbook','Lookbook'],['details','Details & studio']];
function merchImage(id) { return 'merch-photo-'+id+'.webp'; }
function renderMerch(category) {
  const selected = merchCategories.some(([key])=>key===category) ? category : 'all';
  const photos=merchPhotos.filter(photo=>selected==='all'||photo[3]===selected);
  return `<section class="merch-page">
    <div class="merch-hero">
      <div class="merch-hero-copy">
        <img class="merch-logo" src="${merchImage(0)}" alt="Rapapedia brain and snapback logo">
        <p class="eyebrow">Rapapedia Clothing</p>
        <h1>Intelligent<br><span>Movement.</span></h1>
        <p>Graphic tees, logo sets, and streetwear from the Rapapedia collection.</p>
        <a class="primary" href="#merch/tees">Browse graphic tees</a>
      </div>
      <img class="merch-hero-photo" src="${merchImage(2)}" alt="Model wearing black Rapapedia streetwear outside a storefront" fetchpriority="high">
    </div>
    <section class="section" aria-labelledby="merch-gallery-heading">
      <div class="sec-head"><h2 id="merch-gallery-heading">Collection &amp; lookbook</h2></div>
      <div class="merch-filters" aria-label="Filter merch photos">
        ${merchCategories.map(([key,label])=>`<a class="${selected===key?'primary':'secondary'}" href="${key==='all'?'#merch':'#merch/'+key}" ${selected===key?'aria-current="true"':''}>${label}</a>`).join('')}
      </div>
      <div class="merch-grid">${photos.map(([id,title,alt])=>`<button class="merch-card" type="button" data-merch-photo="${id}">
        <img src="${merchImage(id)}" alt="${alt}" loading="lazy">
        <span>${title}</span><span class="merch-expand" aria-hidden="true">↗</span>
      </button>`).join('')}</div>
    </section>
    <dialog class="merch-dialog" aria-labelledby="merch-photo-title">
      <form method="dialog"><button class="secondary" aria-label="Close photo">Close ×</button></form>
      <img alt=""><h2 id="merch-photo-title"></h2>
    </dialog>
  </section>`;
}
document.addEventListener('click', event=>{
  const trigger=event.target.closest('[data-merch-photo]');
  if (!trigger) return;
  const [id,title,alt]=merchPhotos.find(([id])=>id===Number(trigger.dataset.merchPhoto));
  const dialog=document.querySelector('.merch-dialog');
  const image=dialog.querySelector('img');
  image.src=merchImage(id);
  image.alt=alt;
  dialog.querySelector('h2').textContent=title;
  dialog.showModal();
},false);
