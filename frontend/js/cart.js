/* ===== Cart Page ===== */

async function loadCart() {
  const el = document.getElementById('cart-items');
  const summaryEl = document.getElementById('cart-summary');
  if (!el) return;

  el.innerHTML = `<div style="text-align:center;padding:40px"><div class="spinner"></div></div>`;

  if (!localStorage.getItem('token')) {
    el.innerHTML = `<div class="empty-state">
      <div class="empty-icon">🛒</div>
      <h3>Sign in to view your cart</h3>
      <p>You need to be logged in to manage your cart.</p>
      <a href="login.html" class="btn btn-primary">Sign In</a>
    </div>`;
    if (summaryEl) summaryEl.style.display = 'none';
    return;
  }

  try {
    const { cart, subtotal } = await apiRequest('/cart');

    if (!cart.items.length) {
      el.innerHTML = `<div class="empty-state">
        <div class="empty-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added anything yet.</p>
        <a href="index.html" class="btn btn-primary">Start Shopping</a>
      </div>`;
      if (summaryEl) summaryEl.style.display = 'none';
      return;
    }

    el.innerHTML = cart.items.map(item => {
      const p = item.productId;
      if (!p) return '';
      const lineTotal = p.price * item.quantity;
      return `
      <div class="cart-item" id="cart-item-${p._id}">
        <img class="cart-item-img" src="${p.imageUrl}" alt="${p.name}" onerror="this.src='https://placehold.co/80x80/f0f0f8/9494b8?text=?'">
        <div class="cart-item-info">
          <div class="cart-item-name"><a href="product.html?id=${p._id}">${p.name}</a></div>
          <div class="cart-item-price">${formatPrice(p.price)} each</div>
          ${p.stock <= 5 && p.stock > 0 ? `<div class="stock-warning">Only ${p.stock} left</div>` : ''}
          <div class="qty-stepper" style="margin-top:8px">
            <button onclick="updateQty('${p._id}', ${item.quantity - 1})">−</button>
            <input type="number" value="${item.quantity}" min="1" max="${p.stock}"
              onchange="updateQty('${p._id}', parseInt(this.value))">
            <button onclick="updateQty('${p._id}', ${item.quantity + 1})">+</button>
          </div>
        </div>
        <div class="cart-item-actions">
          <div class="cart-item-total">${formatPrice(lineTotal)}</div>
          <button class="cart-remove-btn" onclick="removeItem('${p._id}')">🗑 Remove</button>
        </div>
      </div>`;
    }).join('');

    // Summary
    const tax = subtotal * 0.08;
    const shipping = subtotal >= 50 ? 0 : 5.99;
    const total = subtotal + tax + shipping;
    const itemCount = cart.items.reduce((s, i) => s + i.quantity, 0);

    if (summaryEl) {
      summaryEl.style.display = '';
      summaryEl.innerHTML = `
        <div class="summary-title">Order Summary</div>
        <div class="summary-row"><span>Subtotal (${itemCount} item${itemCount !== 1 ? 's' : ''})</span><span>${formatPrice(subtotal)}</span></div>
        <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? '<span class="badge badge-success">Free</span>' : formatPrice(shipping)}</span></div>
        <div class="summary-row"><span>Tax (8%)</span><span>${formatPrice(tax)}</span></div>
        <div class="divider"></div>
        <div class="summary-row summary-total"><span>Total</span><span>${formatPrice(total)}</span></div>
        ${shipping > 0 ? `<p style="font-size:.78rem;color:var(--text-muted);margin-top:8px">Add ${formatPrice(50 - subtotal)} more for free shipping</p>` : ''}
        <a href="checkout.html" class="btn btn-primary btn-full btn-lg" style="margin-top:20px">Proceed to Checkout →</a>
        <a href="index.html" class="btn btn-ghost btn-full" style="margin-top:8px">← Continue Shopping</a>
        <button class="btn btn-ghost btn-sm" onclick="clearCartConfirm()" style="color:var(--danger);margin-top:16px;width:100%">🗑 Clear Cart</button>
      `;
    }
    updateCartBadge();
  } catch (err) {
    el.innerHTML = `<div class="empty-state">
      <div class="empty-icon">⚠️</div>
      <h3>Failed to load cart</h3>
      <p>${err.message}</p>
      <button class="btn btn-primary" onclick="loadCart()">Retry</button>
    </div>`;
  }
}

async function updateQty(productId, qty) {
  if (qty < 1) { removeItem(productId); return; }
  try {
    await apiRequest('/cart/update', 'PUT', { productId, quantity: qty });
    loadCart();
  } catch (err) {
    showToast(err.message, 'error');
    loadCart(); // Revert
  }
}

async function removeItem(productId) {
  try {
    await apiRequest(`/cart/remove/${productId}`, 'DELETE');
    showToast('Item removed', 'info');
    loadCart();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function clearCartConfirm() {
  if (!confirm('Clear your entire cart?')) return;
  try {
    await apiRequest('/cart/clear', 'DELETE');
    showToast('Cart cleared', 'info');
    loadCart();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderNavAuth();
  loadCart();
});
