const grid = document.getElementById("grid");
const catGrid = document.getElementById("catGrid");
const featured = document.getElementById("featured");
const statsEl = document.getElementById("stats");
const searchInput = document.getElementById("search");
const clearBtn = document.getElementById("clear");
const libraryH3 = document.getElementById("libraryH3");
const libraryP = document.getElementById("libraryP");
const emptyBox = document.getElementById("empty");
const yearEl = document.getElementById("year");
const openAllBtn = document.getElementById("openAll");
const openSitesBtn = document.getElementById("openSites");

yearEl.textContent = new Date().getFullYear();

let all = [];
let activeCategory = null; // null = rien sélectionné
let query = "";

function uniq(arr){ return [...new Set(arr)]; }

function normalize(s){
  return (s || "")
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function match(project){
  const q = normalize(query);
  const hay = normalize([
    project.title, project.desc, project.category,
    ...(project.tags || [])
  ].join(" "));
  const okText = q === "" || hay.includes(q);
  const okCat = (!activeCategory) || activeCategory === "__ALL__" || project.category === activeCategory;
  return okText && okCat;
}

function projectCard(project){
  const el = document.createElement("article");
  el.className = "card";

  const thumb = document.createElement("div");
  thumb.className = "thumb";
  thumb.innerHTML = project.thumb
    ? `<img src="${project.thumb}" alt="">`
    : `<span style="opacity:.7;font-weight:900">Aperçu</span>`;

  const content = document.createElement("div");
  content.className = "content";

  const titleRow = document.createElement("div");
  titleRow.className = "titleRow";
  titleRow.innerHTML = `
    <h3 class="title">${project.title}</h3>
    <span class="meta">${project.date || ""}</span>
  `;

  const desc = document.createElement("p");
  desc.className = "desc";
  desc.textContent = project.desc || "";

  const tags = document.createElement("div");
  tags.className = "tags";
  (project.tags || []).slice(0, 6).forEach(t => {
    const s = document.createElement("span");
    s.className = "tag";
    s.textContent = t;
    tags.appendChild(s);
  });

  const actions = document.createElement("div");
  actions.className = "actions";

  if (project.type === "pdf") {
    actions.innerHTML = `
      <a class="link primary" href="${project.pdf}" target="_blank" rel="noopener">Lire le PDF</a>
      <a class="link" href="${project.pdf}" download>Télécharger</a>
    `;
  } else {
    actions.innerHTML = `
      <a class="link primary" href="${project.url}" target="_blank" rel="noopener">Voir le site</a>
      <a class="link" href="${project.url}" target="_blank" rel="noopener">Ouvrir</a>
    `;
  }

  content.appendChild(titleRow);
  content.appendChild(desc);
  content.appendChild(tags);

  el.appendChild(thumb);
  el.appendChild(content);
  el.appendChild(actions);
  return el;
}

function renderGrid(){
  grid.innerHTML = "";

  if (!activeCategory){
    emptyBox.style.display = "block";
    return;
  }

  const items = all.filter(match);
  if (!items.length){
    emptyBox.style.display = "block";
    emptyBox.querySelector(".emptyTitle").textContent = "Aucun résultat";
    emptyBox.querySelector(".emptyText").textContent = "Essayez une autre recherche ou réinitialisez.";
    return;
  }

  emptyBox.style.display = "none";
  items.forEach(p => grid.appendChild(projectCard(p)));
}

function setCategory(cat){
  activeCategory = cat;
  query = "";
  searchInput.value = "";
  libraryH3.textContent = cat;
  libraryP.textContent = "Résultats filtrés — ouvrez un PDF en un clic ou explorez via la recherche.";
  // reset empty box message
  emptyBox.querySelector(".emptyTitle").textContent = "Choisissez une catégorie";
  emptyBox.querySelector(".emptyText").textContent = "Cliquez sur une catégorie ci‑dessus, ou utilisez “Ouvrir la bibliothèque”.";
  renderGrid();
  document.getElementById("library").scrollIntoView({behavior:"smooth", block:"start"});
}

function buildCategoryCards(categories, counts){
  catGrid.innerHTML = "";

  const descMap = {
    "Mes productions graphiques": "Affiches, magazines et créations visuelles en PDF.",
    "Mes articles – Evergreens": "Articles intemporels, pédagogiques et evergreen.",
    "Mes articles – News (Cointribune)": "Actualités crypto rédigées pour Cointribune.",
    "Mes fiches produits": "Fiches produits orientées vente & conversion.",
    "Mes articles de blog – White Page": "Articles de blog publiés pour White Page.",
    "Mes articles de blog – Web Au Top": "Articles de blog publiés pour Web Au Top.",
    "Sites Web": "Projets web : pages et mini‑sites."
  };

  categories.forEach(cat => {
    const el = document.createElement("div");
    el.className = "catCard";
    el.tabIndex = 0;
    el.role = "button";
    el.setAttribute("aria-label", `Ouvrir ${cat}`);

    el.innerHTML = `
      <div class="catTop">
        <h3 class="catName">${cat}</h3>
        <div class="badge">${counts[cat] || 0}</div>
      </div>
      <p class="catDesc">${descMap[cat] || "Cliquez pour explorer cette catégorie."}</p>
      <div class="catHint">Explorer →</div>
    `;

    const go = () => setCategory(cat);
    el.addEventListener("click", go);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
    });

    catGrid.appendChild(el);
  });
}

function buildFeatured(){
  const picks = [];
  const addFirst = (pred) => {
    const it = all.find(pred);
    if (it) picks.push(it);
  };

  addFirst(p => p.category === "Mes productions graphiques");
  addFirst(p => p.category === "Sites Web");
  addFirst(p => p.category === "Mes articles – News (Cointribune)");
  addFirst(p => p.category === "Mes articles – Evergreens");

  // Fill remaining
  const used = new Set(picks.map(p => p.id));
  for (const p of all){
    if (picks.length >= 4) break;
    if (!used.has(p.id)) { picks.push(p); used.add(p.id); }
  }

  featured.innerHTML = "";
  picks.slice(0,4).forEach(p => {
    const el = document.createElement("div");
    el.className = "featureCard";
    el.innerHTML = `
      <div class="featureThumb">${p.thumb ? `<img src="${p.thumb}" alt="">` : ""}</div>
      <div class="featureBody">
        <p class="featureTitle">${p.title}</p>
        <div class="featureMeta">${p.category}</div>
      </div>
    `;
    el.addEventListener("click", () => {
      if (p.type === "website") window.open(p.url, "_blank", "noopener");
      else window.open(p.pdf, "_blank", "noopener");
    });
    featured.appendChild(el);
  });
}

function buildStats(counts){
  const total = all.length;
  const cats = Object.keys(counts).length;
  const pdfs = all.filter(p => p.type === "pdf").length;
  const sites = all.filter(p => p.type === "website").length;

  statsEl.innerHTML = `
    <div class="stat"><div class="n">${total}</div><div class="t">réalisations</div></div>
    <div class="stat"><div class="n">${cats}</div><div class="t">catégories</div></div>
    <div class="stat"><div class="n">${pdfs}</div><div class="t">PDF</div></div>
    <div class="stat"><div class="n">${sites}</div><div class="t">sites web</div></div>
  `;
}

async function init(){
  const res = await fetch("assets/data/projects.json");
  all = await res.json();

  const counts = {};
  all.forEach(p => counts[p.category] = (counts[p.category] || 0) + 1);

  const categories = uniq(all.map(p => p.category)).sort((a,b)=>a.localeCompare(b,"fr"));
  buildCategoryCards(categories, counts);
  buildStats(counts);
  buildFeatured();

  searchInput.addEventListener("input", (e) => {
    query = e.target.value;
    renderGrid();
  });

  clearBtn.addEventListener("click", () => {
    activeCategory = null;
    query = "";
    searchInput.value = "";
    libraryH3.textContent = "Sélection";
    libraryP.textContent = "Choisissez une catégorie au-dessus pour afficher les projets.";
    emptyBox.style.display = "block";
    emptyBox.querySelector(".emptyTitle").textContent = "Choisissez une catégorie";
    emptyBox.querySelector(".emptyText").textContent = "Cliquez sur une catégorie ci‑dessus, ou utilisez “Ouvrir la bibliothèque”.";
    renderGrid();
    document.getElementById("categories").scrollIntoView({behavior:"smooth", block:"start"});
  });

  openAllBtn.addEventListener("click", () => {
    activeCategory = "__ALL__";
    libraryH3.textContent = "Toute la bibliothèque";
    libraryP.textContent = "Tous les projets — utilisez la recherche pour filtrer.";
    renderGrid();
    document.getElementById("library").scrollIntoView({behavior:"smooth", block:"start"});
  });

  openSitesBtn.addEventListener("click", () => {
    setCategory("Sites Web");
  });

  // initial
  renderGrid();
}
init();
