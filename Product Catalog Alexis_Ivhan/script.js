const PRODUCTS = [
  { id: 1, name: "iPhone 17 Pro Max", tagline: "A17 Fusion chip, 120Hz ProMotion, titanium build.", price: 1855, img: "iphone17promax.jpg", category: ["phones", "gaming"] },
  { id: 2, name: "iPhone 17", tagline: "Bright OLED display, fast performance, all-day battery.", price: 1242, img: "iphone17.png", category: ["phones", "gaming"] },
  { id: 3, name: "MacBook Pro M4 (16-inch)", tagline: "Apple M4 chip with 16-core GPU, Liquid Retina XDR display.", price: 3166, img: "macbookprom4.webp", category: ["laptops"] },
  { id: 4, name: "MacBook Air M3 (13-inch)", tagline: "Lightweight power, long battery life, fanless design.", price: 825, img: "macbookairm3.jpg", category: ["laptops"] },
  { id: 5, name: "Apple Watch Ultra 3", tagline: "Next-gen rugged smartwatch built for performance and adventure.", price: 936, img: "applewatchultra3.jpg", category: ["watches"] },
  { id: 6, name: "AirPods Pro (3rd Gen)", tagline: "Adaptive Audio, personalized spatial sound, USB-C charging.", price: 255, img: "airpodspro3.jpg", category: ["audio"] },
  { id: 7, name: "Apple Vision Pro 2", tagline: "Immersive spatial computing redefined for productivity and play.", price: 3499, img: "applevisionpro2.jpg", category: ["gaming"] },
  { id: 8, name: "Apple TV 4K (2025)", tagline: "Powerful A17 chip, HDR10+, and seamless smart home integration.", price: 187, img: "appletv2025.jpg", category: ["gaming"] },
  { id: 9, name: "iPad Pro M4 (12.9-inch)", tagline: "Ultra Retina XDR display, M4 power, Apple Pencil Pro support.", price: 1242, img: "ipadprom4.webp", category: ["gaming"] },
  { id: 10, name: "Beats Studio Pro", tagline: "Active Noise Cancelling, Spatial Audio, sleek Apple design.", price: 323, img: "beatsstudiopro.jpg", category: ["audio"] },
];



const FAV_KEY = 'basedgadgets_favorites';
const THEME_KEY = 'basedgadgets_theme';

function getFavorites() {
  return JSON.parse(localStorage.getItem(FAV_KEY)) || [];
}

function saveFavorites(favs) {
  localStorage.setItem(FAV_KEY, JSON.stringify(favs));
  window.dispatchEvent(new Event('favoritesChanged'));
}

function toggleFavorite(id) {
  let favs = getFavorites();
  id = Number(id);
  if (favs.includes(id)) favs = favs.filter(x => x !== id);
  else favs.push(id);
  saveFavorites(favs);
}

function isFavorited(id) {
  return getFavorites().includes(Number(id));
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light') document.documentElement.classList.add('light');

  document.querySelectorAll('#themeToggle').forEach(btn => {
    btn.addEventListener('click', () => {
      document.documentElement.classList.toggle('light');
      const isLight = document.documentElement.classList.contains('light');
      localStorage.setItem(THEME_KEY, isLight ? 'light' : 'dark');
      btn.textContent = isLight ? '☀️' : '🌙';
    });
  });
}

function initCatalog() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  const searchInput = document.getElementById('searchInput');
  const chips = document.querySelectorAll('.chip');
  let activeCat = 'all';

  function renderList() {
    const q = searchInput ? searchInput.value.toLowerCase() : '';
    grid.innerHTML = '';

    const list = PRODUCTS.filter(p => {
      const byCat = activeCat === 'all' || (Array.isArray(p.category) ? p.category.includes(activeCat) : p.category === activeCat);
      const byText = !q || p.name.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q);
      return byCat && byText;
    });

    list.forEach(p => {
      const card = document.createElement('article');
      card.className = 'product-card';
      card.innerHTML = `
        <div class="product-media"><img src="${p.img}" alt="${p.name}"></div>
        <div class="product-body">
          <h3>${p.name}</h3>
          <p class="product-tag">${p.tagline}</p>
          <div class="product-meta"><span class="price">$${p.price.toFixed(2)}</span></div>
          <div class="actions">
            <button class="heart-btn" data-id="${p.id}">
              <span class="heart ${isFavorited(p.id) ? 'favorited' : ''}">❤</span>
            </button>
            <button class="btn-details" data-id="${p.id}">Details</button>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });

    grid.querySelectorAll('.heart-btn').forEach(btn => {
      btn.onclick = () => {
        toggleFavorite(btn.dataset.id);
        renderList();
        renderFavorites();
      };
    });

    grid.querySelectorAll('.btn-details').forEach(btn => {
      btn.onclick = () => openModal(btn.dataset.id);
    });
  }

  chips.forEach(c => {
    c.onclick = e => {
      chips.forEach(x => x.classList.remove('active'));
      e.target.classList.add('active');
      activeCat = e.target.dataset.cat;
      renderList();
    };
  });

  if (searchInput) searchInput.oninput = renderList;
  window.addEventListener('favoritesChanged', renderList);
  renderList();
}

function renderFavorites() {
  const favGrid = document.getElementById('favoritesGrid');
  if (!favGrid) return;

  const favs = getFavorites();
  favGrid.innerHTML = '';

  if (favs.length === 0) {
    favGrid.innerHTML = '<div class="muted">No favorites yet.</div>';
    return;
  }

  favs.forEach(id => {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return;
    const card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-media"><img src="${p.img}" alt="${p.name}"></div>
      <div class="product-body">
        <h3>${p.name}</h3>
        <p class="product-tag">${p.tagline}</p>
        <div class="product-meta"><span class="price">$${p.price.toFixed(2)}</span></div>
        <div class="actions">
          <button class="heart-btn" data-id="${p.id}">
            <span class="heart favorited">❤</span>
          </button>
          <button class="btn-details" data-id="${p.id}">Details</button>
        </div>
      </div>
    `;
    favGrid.appendChild(card);
  });

  favGrid.querySelectorAll('.heart-btn').forEach(btn => {
    btn.onclick = () => {
      toggleFavorite(btn.dataset.id);
      renderFavorites();
      initCatalog();
    };
  });

  favGrid.querySelectorAll('.btn-details').forEach(btn => {
    btn.onclick = () => openModal(btn.dataset.id);
  });
}

function openModal(id) {
  const p = PRODUCTS.find(x => x.id == id);
  if (!p) return;
  const modal = document.getElementById('modal');
  const body = document.getElementById('modalBody');
  body.innerHTML = `
    <div style="display:flex;gap:14px;flex-wrap:wrap;">
      <div style="flex:1;min-width:260px;">
        <img src="${p.img}" alt="${p.name}" style="width:100%;height:320px;object-fit:cover;border-radius:10px;">
      </div>
      <div style="flex:1;min-width:240px;">
        <h2>${p.name}</h2>
        <p>${p.tagline}</p>
        <p style="margin-top:10px;font-weight:800;">$${p.price.toFixed(2)}</p>
        <button id="modalHeartBtn" class="btn-primary">❤ ${isFavorited(p.id) ? 'Unfavorite' : 'Favorite'}</button>
      </div>
    </div>
  `;
  modal.setAttribute('aria-hidden', 'false');

  document.getElementById('modalHeartBtn').onclick = () => {
    toggleFavorite(p.id);
    openModal(id);
  };

  document.getElementById('modalClose').onclick = () => modal.setAttribute('aria-hidden', 'true');
  modal.onclick = e => { if (e.target === modal) modal.setAttribute('aria-hidden', 'true'); };
}

function initBackToTop() {
  const btns = document.querySelectorAll('#backToTop');
  function checkScroll() {
    const show = window.scrollY > 220;
    btns.forEach(b => b.style.display = show ? 'flex' : 'none');
  }
  window.addEventListener('scroll', checkScroll);
  btns.forEach(b => b.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  checkScroll();
}

function showFavorites() {
  document.getElementById('favoritesSection').style.display = 'block';
  document.getElementById('productsGrid').parentElement.style.display = 'none';
}

function hideFavorites() {
  document.getElementById('favoritesSection').style.display = 'none';
  document.getElementById('productsGrid').parentElement.style.display = 'block';
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initBackToTop();
  if (document.getElementById('productsGrid')) initCatalog();
  if (document.getElementById('favoritesGrid')) renderFavorites();

  const viewFav = document.getElementById('viewFavorites');
  if (viewFav) viewFav.onclick = e => {
    e.preventDefault();
    showFavorites();
    location.hash = '#favorites';
  };

  const favSection = document.getElementById('favoritesSection');
  if (favSection) {
    const backBtn = document.createElement('button');
    backBtn.textContent = '← Back to Products';
    backBtn.className = 'btn-ghost';
    backBtn.style.marginBottom = '12px';
    backBtn.onclick = () => {
      hideFavorites();
      location.hash = '';
    };
    favSection.insertBefore(backBtn, favSection.firstChild);
  }

  window.addEventListener('hashchange', () => {
    if (location.hash === '#favorites') showFavorites();
    else hideFavorites();
  });
});

/// Header Back to Top button scroll behavior
document.getElementById("backToTop").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});


