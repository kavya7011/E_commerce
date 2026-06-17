/* ===== Product Detail Page ===== */
let currentProduct = null;

async function loadProductDetail() {
  const id = getParam('id');
  if (!id) { window.location.href = 'index.html'; return; }

  const container = document.getElementById('product-detail');
  if (!container) return;

  container.innerHTML = `<div style="text-align:center;padding:60px"><div class="spinner"></div></div>`;

  try {
    const { product } = await apiRequest(`/products/${id}`);
    currentProduct = product;
    document.title = `${product.name} — NexCart`;
    renderProduct(product);
    loadRelated(product.category, product._id);
  } catch (err) {
    container.innerHTML = `<div class="empty-state">
      <div class="empty-icon">😕</div>
      <h3>Product not found</h3>
      <p>${err.message}</p>
      <a href="index.html" class="btn btn-primary">Back to Shop</a>
    </div>`;
  }
}

function renderProduct(p) {
  const container = document.getElementById('product-detail');
  const discountedPrice = p.discount ? p.price * (1 - p.discount / 100) : p.price;
  const outOfStock = p.stock === 0;
  const lowStock   = p.stock > 0 && p.stock <= 5;

  // Breadcrumb
  const bc = document.getElementById('breadcrumb');
  if (bc) bc.innerHTML = `
    <a href="index.html">Home</a> <span>›</span>
    <a href="index.html?category=${p.category}">${p.category}</a> <span>›</span>
    <span>${p.name}</span>`;

  container.innerHTML = `
  <div class="product-detail-layout">
    <!-- Image -->
    <div class="product-detail-images">
      <div class="main-image-wrap">
        <img id="main-img" src="${p.imageUrl}" alt="${p.name}" onerror="this.src='https://placehold.co/600x600/f0f0f8/9494b8?text=No+Image'">
        ${p.discount ? `<div class="img-badge-discount">-${p.discount}%</div>` : ''}
      </div>
    </div>

    <!-- Info -->
    <div class="product-detail-info">
      <div class="product-detail-category">${p.category}${p.brand ? ` · ${p.brand}` : ''}</div>
      <h1 class="product-detail-name">${p.name}</h1>

      <div class="product-detail-rating">
        ${renderStars(p.ratingAvg, p.ratingCount)}
        <span class="rating-text">${p.ratingAvg ? p.ratingAvg.toFixed(1) + ' out of 5' : 'No ratings yet'}</span>
      </div>

      <div class="product-detail-price">
        <span class="price-big">${formatPrice(discountedPrice)}</span>
        ${p.discount ? `<span class="price-was">${formatPrice(p.price)}</span>
          <span class="badge badge-danger">Save ${p.discount}%</span>` : ''}
      </div>

      <div class="product-detail-stock ${outOfStock ? 'out' : lowStock ? 'low' : 'in'}">
        ${outOfStock ? '❌ Out of Stock' : lowStock ? `⚡ Only ${p.stock} left in stock` : '✅ In Stock'}
      </div>

      <p class="product-detail-desc">${p.description}</p>

      ${!outOfStock ? `
      <div class="product-detail-actions">
        <div class="qty-stepper">
          <button onclick="changeQty(-1)">−</button>
          <input type="number" id="qty-input" value="1" min="1" max="${p.stock}" readonly>
          <button onclick="changeQty(1)">+</button>
        </div>
        <button class="btn btn-primary btn-lg" onclick="addToCartDetail()">
          🛒 Add to Cart
        </button>
        <button class="btn btn-outline btn-icon btn-lg" onclick="addToWishlist('${p._id}')" title="Wishlist">♡</button>
      </div>` : `
      <button class="btn btn-outline btn-lg" disabled style="margin-top:16px;width:100%">Out of Stock</button>
      `}

      <div class="product-meta">
        <div class="meta-item"><span class="meta-label">Category</span><span>${p.category}</span></div>
        ${p.brand ? `<div class="meta-item"><span class="meta-label">Brand</span><span>${p.brand}</span></div>` : ''}
        <div class="meta-item"><span class="meta-label">Availability</span><span>${outOfStock ? 'Out of Stock' : `${p.stock} units`}</span></div>
      </div>

      <div class="product-trust">
        <div class="trust-item">🚚 Free shipping over $50</div>
        <div class="trust-item">🔄 30-day returns</div>
        <div class="trust-item">🔒 Secure checkout</div>
      </div>
    </div>
  </div>`;
}

function changeQty(delta) {
  const input = document.getElementById('qty-input');
  if (!input) return;
  const newVal = Math.max(1, Math.min(currentProduct?.stock || 99, parseInt(input.value) + delta));
  input.value = newVal;
}

async function addToCartDetail() {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = `login.html?redirect=${encodeURIComponent(window.location.href)}`;
    return;
  }
  const qty = parseInt(document.getElementById('qty-input')?.value || 1);
  try {
    await apiRequest('/cart/add', 'POST', { productId: currentProduct._id, quantity: qty });
    showToast('Added to cart! 🛒', 'success');
    updateCartBadge();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function loadRelated(category, currentId) {
  const el = document.getElementById('related-products');
  if (!el) return;
  try {
    const { products } = await apiRequest(`/products?category=${encodeURIComponent(category)}&limit=4`);
    const filtered = products.filter(p => p._id !== currentId).slice(0, 4);
    if (!filtered.length) { el.closest('.section')?.remove(); return; }
    el.innerHTML = filtered.map(p => {
      const dp = p.discount ? p.price * (1 - p.discount / 100) : p.price;
      return `
      <div class="product-card" onclick="location.href='product.html?id=${p._id}'">
        <div class="product-card-image" style="aspect-ratio:1">
          <img src="${p.imageUrl}" alt="${p.name}" loading="lazy" onerror="this.src='https://placehold.co/400x400/f0f0f8/9494b8?text=No+Image'">
        </div>
        <div class="product-card-body">
          <div class="product-card-name">${p.name}</div>
          <div class="product-card-price"><span class="price-current">${formatPrice(dp)}</span></div>
        </div>
      </div>`;
    }).join('');
  } catch {}
}

document.addEventListener('DOMContentLoaded', () => {
  renderNavAuth();
  updateCartBadge();
  loadProductDetail();
});
