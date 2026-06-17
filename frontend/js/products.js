/* ===== Product Listing Page ===== */
let currentPage = 1, totalPages = 1;
let activeFilters = { category: '', search: '', sort: 'newest', minPrice: '', maxPrice: '' };

async function loadProducts(page = 1) {
  const grid = document.getElementById('products-grid');
  const countEl = document.getElementById('results-count');
  if (!grid) return;

  // Show skeleton
  grid.innerHTML = Array(8).fill(0).map(() => `
    <div class="card" style="height:380px">
      <div class="skeleton" style="height:200px;border-radius:0"></div>
      <div style="padding:16px;display:flex;flex-direction:column;gap:10px">
        <div class="skeleton" style="height:14px;width:60%"></div>
        <div class="skeleton" style="height:18px;width:80%"></div>
        <div class="skeleton" style="height:14px;width:50%"></div>
        <div class="skeleton" style="height:14px;width:40%;margin-top:auto"></div>
      </div>
    </div>
  `).join('');

  const params = new URLSearchParams({
    page, limit: 12,
    ...(activeFilters.category && { category: activeFilters.category }),
    ...(activeFilters.search   && { search: activeFilters.search }),
    ...(activeFilters.sort     && { sort: activeFilters.sort }),
    ...(activeFilters.minPrice && { minPrice: activeFilters.minPrice }),
    ...(activeFilters.maxPrice && { maxPrice: activeFilters.maxPrice }),
  });

  try {
    const { products, total, pages } = await apiRequest(`/products?${params}`);
    currentPage = page;
    totalPages  = pages;

    if (countEl) countEl.textContent = `${total} product${total !== 1 ? 's' : ''} found`;

    if (!products.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
        <div class="empty-icon">🔍</div>
        <h3>No products found</h3>
        <p>Try adjusting your search or filters.</p>
        <button class="btn btn-outline" onclick="resetFilters()">Clear Filters</button>
      </div>`;
      renderPagination();
      return;
    }

    grid.innerHTML = products.map(renderProductCard).join('');
    renderPagination();
  } catch (err) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <div class="empty-icon">⚠️</div>
      <h3>Failed to load products</h3>
      <p>${err.message}</p>
      <button class="btn btn-primary" onclick="loadProducts()">Retry</button>
    </div>`;
  }
}

function renderProductCard(p) {
  const discountedPrice = p.discount ? p.price * (1 - p.discount / 100) : p.price;
  const outOfStock = p.stock === 0;
  const lowStock   = p.stock > 0 && p.stock <= 5;

  return `
  <div class="product-card" onclick="location.href='product.html?id=${p._id}'">
    <div class="product-card-image">
      <img src="${p.imageUrl}" alt="${p.name}" loading="lazy" onerror="this.src='https://placehold.co/400x400/f0f0f8/9494b8?text=No+Image'">
      <div class="product-card-badges">
        ${p.discount ? `<span class="badge badge-danger">-${p.discount}%</span>` : ''}
        ${p.featured ? `<span class="badge badge-primary">⭐ Featured</span>` : ''}
        ${outOfStock ? `<span class="badge badge-gray">Out of Stock</span>` : ''}
      </div>
      <button class="product-card-wishlist" onclick="event.stopPropagation();addToWishlist('${p._id}')" title="Save">♡</button>
    </div>
    <div class="product-card-body">
      <div class="product-card-category">${p.category}</div>
      <div class="product-card-name">${p.name}</div>
      <div class="product-card-rating">
        ${renderStars(p.ratingAvg, p.ratingCount)}
      </div>
      <div class="product-card-price">
        <span class="price-current">${formatPrice(discountedPrice)}</span>
        ${p.discount ? `<span class="price-original">${formatPrice(p.price)}</span>` : ''}
      </div>
      ${lowStock ? `<div class="stock-warning">⚡ Only ${p.stock} left!</div>` : ''}
    </div>
    <div class="product-card-footer">
      <button class="btn-add-cart ${outOfStock ? 'out-of-stock' : ''}"
        onclick="event.stopPropagation();${outOfStock ? '' : `handleAddToCart('${p._id}')`}"
        ${outOfStock ? 'disabled' : ''}>
        ${outOfStock ? 'Out of Stock' : '🛒 Add to Cart'}
      </button>
    </div>
  </div>`;
}

async function handleAddToCart(productId) {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = `login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
    return;
  }
  try {
    await apiRequest('/cart/add', 'POST', { productId, quantity: 1 });
    showToast('Added to cart! 🛒', 'success');
    updateCartBadge();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function addToWishlist(id) {
  showToast('Wishlist coming soon!', 'info');
}

function renderPagination() {
  const el = document.getElementById('pagination');
  if (!el) return;
  if (totalPages <= 1) { el.innerHTML = ''; return; }

  let html = `<button onclick="loadProducts(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>‹</button>`;
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
      html += `<button class="${i === currentPage ? 'active' : ''}" onclick="loadProducts(${i})">${i}</button>`;
    } else if (i === currentPage - 3 || i === currentPage + 3) {
      html += `<button disabled>…</button>`;
    }
  }
  html += `<button onclick="loadProducts(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>›</button>`;
  el.innerHTML = html;
}

async function loadCategories() {
  const el = document.getElementById('category-pills');
  const sidebar = document.getElementById('category-filters');
  if (!el && !sidebar) return;
  try {
    const { categories } = await apiRequest('/products/categories');
    if (el) {
      el.innerHTML = `<button class="pill active" data-cat="" onclick="filterCategory(this,'')">All</button>` +
        categories.map(c => `<button class="pill" data-cat="${c}" onclick="filterCategory(this,'${c}')">${c}</button>`).join('');
    }
    if (sidebar) {
      sidebar.innerHTML = categories.map(c =>
        `<label class="filter-option">
          <input type="checkbox" value="${c}" onchange="filterCategory(null,'${c}',this.checked)">
          <label>${c}</label>
        </label>`
      ).join('');
    }
  } catch {}
}

function filterCategory(btn, cat, checked) {
  // Pills
  if (btn) {
    document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
  }
  if (checked !== undefined) {
    activeFilters.category = checked ? cat : '';
  } else {
    activeFilters.category = cat;
  }
  loadProducts(1);
}

function applySort(val) {
  activeFilters.sort = val;
  loadProducts(1);
}

function applySearch(val) {
  activeFilters.search = val;
  loadProducts(1);
}

function applyPriceFilter() {
  activeFilters.minPrice = document.getElementById('min-price')?.value || '';
  activeFilters.maxPrice = document.getElementById('max-price')?.value || '';
  loadProducts(1);
}

function resetFilters() {
  activeFilters = { category: '', search: '', sort: 'newest', minPrice: '', maxPrice: '' };
  document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
  document.querySelector('.pill[data-cat=""]')?.classList.add('active');
  const sortSel = document.getElementById('sort-select');
  if (sortSel) sortSel.value = 'newest';
  loadProducts(1);
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  renderNavAuth();
  updateCartBadge();
  loadCategories();
  loadProducts();

  // Search bar (debounced)
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    let timer;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(timer);
      timer = setTimeout(() => applySearch(e.target.value.trim()), 400);
    });
  }
  const globalSearch = document.getElementById('nav-search');
  if (globalSearch) {
    let timer;
    globalSearch.addEventListener('input', (e) => {
      clearTimeout(timer);
      timer = setTimeout(() => applySearch(e.target.value.trim()), 400);
    });
    globalSearch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && window.location.pathname.includes('product')) {
        window.location.href = `index.html?search=${encodeURIComponent(e.target.value)}`;
      }
    });
  }
});
