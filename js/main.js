(() => {
  const gallery = window.HOME_GALLERY || [];
  const configs = [
    {key:"ground",grid:"groundGallery",filters:"groundFilters",rooms:["All","Front","Parking","Hall","Kitchen","Bedroom 1","Bedroom 2","Pooja Room","Bathroom","Attached Bathroom","Utility","Staircase"]},
    {key:"first",grid:"firstGallery",filters:"firstFilters",rooms:["All","Family Lounge","Bedroom 1","Bedroom 2","Bathroom","Balcony","Terrace","Staircase"]},
    {key:"exterior",grid:"exteriorGallery",filters:"exteriorFilters",rooms:["All","Front Elevation","Side View","Rear View","Night View"]},
    {key:"all",grid:"allGallery",filters:"allFilters",rooms:["All","Ground Floor","First Floor","Exterior"]}
  ];
  let activeItems = [], activeIndex = 0, zoom = 1;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function card(item) {
    return `<button class="gallery-card" type="button" data-id="${item.id}" aria-label="Open ${esc(item.title)}">
      <img src="${esc(item.image)}" alt="${esc(item.title)}" loading="lazy" onerror="this.closest('button').classList.add('image-missing');this.style.display='none';this.parentElement.insertAdjacentHTML('afterbegin','<span class=&quot;missing-label&quot;>Add image: ${esc(item.title)}</span>')">
      <span class="card-caption"><small>${esc(item.room)}</small>${esc(item.title)}</span>
    </button>`;
  }
  function render(config, selected="All") {
    const items = config.key==="all" ? gallery.filter(i => selected==="All" || (selected==="Ground Floor" ? i.floor==="ground" : selected==="First Floor" ? i.floor==="first" : i.floor==="exterior")) : gallery.filter(i => i.floor===config.key && (selected==="All" || i.room===selected));
    document.getElementById(config.grid).innerHTML = items.length ? items.map(card).join("") : '<div class="empty-state">No images in this category yet.</div>';
    document.getElementById(config.filters).innerHTML = config.rooms.map(r=>`<button class="filter-btn ${r===selected?"active":""}" type="button" data-filter="${esc(r)}">${esc(r)}</button>`).join("");
    document.getElementById(config.filters).querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>render(config,btn.dataset.filter)));
    document.getElementById(config.grid).querySelectorAll(".gallery-card").forEach(btn=>btn.addEventListener("click",()=>openItem(Number(btn.dataset.id))));
  }
  configs.forEach(c=>render(c));
  document.getElementById("groundCount").textContent = `${gallery.filter(i=>i.floor==="ground").length} spaces`;
  document.getElementById("firstCount").textContent = `${gallery.filter(i=>i.floor==="first").length} spaces`;
  document.getElementById("exteriorCount").textContent = `${gallery.filter(i=>i.floor==="exterior").length} views`;
  document.getElementById("allCount").textContent = `${gallery.length} images`;

  const lightbox=document.getElementById("lightbox"), lbImg=document.getElementById("lightboxImage"), lbCaption=document.getElementById("lightboxCaption");
  function openItem(id){activeItems=gallery;activeIndex=activeItems.findIndex(i=>i.id===id);showItem();lightbox.classList.add("open");lightbox.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";}
  function showItem(){const item=activeItems[activeIndex];if(!item)return;zoom=1;lbImg.style.transform=`scale(${zoom})`;lbImg.src=item.image;lbImg.alt=item.title;lbCaption.textContent=item.title;document.getElementById("zoomLabel").textContent="100%";}
  function close(){lightbox.classList.remove("open");lightbox.setAttribute("aria-hidden","true");document.body.style.overflow="";}
  function move(n){activeIndex=(activeIndex+n+activeItems.length)%activeItems.length;showItem();}
  document.getElementById("lightboxClose").addEventListener("click",close);
  document.getElementById("lightboxPrev").addEventListener("click",()=>move(-1));
  document.getElementById("lightboxNext").addEventListener("click",()=>move(1));
  document.getElementById("zoomIn").addEventListener("click",()=>{zoom=Math.min(zoom+.2,3);lbImg.style.transform=`scale(${zoom})`;document.getElementById("zoomLabel").textContent=Math.round(zoom*100)+"%";});
  document.getElementById("zoomOut").addEventListener("click",()=>{zoom=Math.max(zoom-.2,1);lbImg.style.transform=`scale(${zoom})`;document.getElementById("zoomLabel").textContent=Math.round(zoom*100)+"%";});
  lightbox.addEventListener("click",e=>{if(e.target===lightbox)close();});
  document.addEventListener("keydown",e=>{if(!lightbox.classList.contains("open"))return;if(e.key==="Escape")close();if(e.key==="ArrowRight")move(1);if(e.key==="ArrowLeft")move(-1);});
  const toggle=document.getElementById("menuToggle"),nav=document.getElementById("mainNav");
  toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));});
  nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");nav.querySelectorAll("a").forEach(x=>x.classList.remove("active"));a.classList.add("active");}));
})();
