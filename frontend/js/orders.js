/* ===== Orders Page ===== */

const STATUS_LABELS = {
  pending:    { label: 'Pending',    class: 'status-pending' },
  processing: { label: 'Processing', class: 'status-processing' },
  shipped:    { label: 'Shipped',    class: 'status-shipped' },
  delivered:  { label: 'Delivered',  class: 'status-delivered' },
  cancelled:  { label: 'Cancelled',  class: 'status-cancelled' },
};

async function loadOrders() {
  if (!requireAuth()) return;
  const el = document.getElementById('orders-list');
  if (!el) return;

  el.innerHTML = `<div style="text-align:center;padding:60px"><div class="spinner"></div></div>`;

  try {
    const { orders } = await apiRequest('/orders');
    if (!orders.length) {
      el.innerHTML = `<div class="empty-state">
        <div class="empty-icon">📦</div>
        <h3>No orders yet</h3>
        <p>Your order history will appear here once you place your first order.</p>
        <a href="index.html" class="btn btn-primary">Start Shopping</a>
      </div>`;
      return;
    }

    el.innerHTML = orders.map(order => {
      const st = STATUS_LABELS[order.status] || STATUS_LABELS.pending;
      const itemCount = order.items.reduce((s, i) => s + i.quantity, 0);
      const date = formatDate(order.createdAt);
      return `
      <div class="order-card card" id="order-${order._id}">
        <div class="order-card-header" onclick="toggleOrder('${order._id}')">
          <div class="order-card-meta">
            <div class="order-id">#${order._id.slice(-8).toUpperCase()}</div>
            <div class="order-date">${date}</div>
          </div>
          <div class="order-card-center">
            <span class="badge ${st.class}">${st.label}</span>
            <span style="color:var(--text-muted);font-size:.85rem">${itemCount} item${itemCount !== 1 ? 's' : ''}</span>
          </div>
          <div class="order-card-right">
            <div class="order-total">${formatPrice(order.totalAmount)}</div>
            <button class="order-toggle-btn">▾</button>
          </div>
        </div>
        <div class="order-card-body" id="order-body-${order._id}" style="display:none">
          <div class="order-items">
            ${order.items.map(item => `
              <div class="order-item">
                <img src="${item.imageUrl || 'https://placehold.co/56x56/f0f0f8/9494b8?text=?'}" alt="${item.name}">
                <div class="order-item-info">
                  <div class="order-item-name">${item.name}</div>
                  <div class="order-item-qty">Qty: ${item.quantity} × ${formatPrice(item.price)}</div>
                </div>
                <div class="order-item-total">${formatPrice(item.price * item.quantity)}</div>
              </div>`).join('')}
          </div>
          ${order.shippingAddress?.street ? `
          <div class="order-shipping">
            <strong>📍 Ship to:</strong> ${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zip}, ${order.shippingAddress.country}
          </div>` : ''}
          <div class="order-payment-status">
            💳 Payment: <span class="badge ${order.paymentStatus === 'paid' ? 'badge-success' : 'badge-warning'}">${order.paymentStatus}</span>
          </div>
        </div>
      </div>`;
    }).join('');
  } catch (err) {
    el.innerHTML = `<div class="empty-state">
      <div class="empty-icon">⚠️</div>
      <h3>Failed to load orders</h3>
      <p>${err.message}</p>
      <button class="btn btn-primary" onclick="loadOrders()">Retry</button>
    </div>`;
  }
}

function toggleOrder(id) {
  const body = document.getElementById(`order-body-${id}`);
  const card = document.getElementById(`order-${id}`);
  if (!body) return;
  const isOpen = body.style.display !== 'none';
  body.style.display = isOpen ? 'none' : '';
  card.querySelector('.order-toggle-btn').textContent = isOpen ? '▾' : '▴';
}

document.addEventListener('DOMContentLoaded', () => {
  renderNavAuth();
  updateCartBadge();
  loadOrders();
});
