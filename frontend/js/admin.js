/* ===== Admin Panel ===== */
let editingProductId = null;

async function initAdmin() {
  if (!requireAuth()) return;
  const user = getUser();
  if (!user || user.role !== 'admin') {
    showToast('Admin access required', 'error');
    setTimeout(() => window.location.href = 'index.html', 1500);
    return;
  }
  loadAdminProducts();
  loadAdminOrders();
}

/* ── Products Tab ── */
async function loadAdminProducts() {
  const el = document.getElementById('admin-products-table');
  if (!el) return;
  el.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:32px"><div class="spinner"></div></td></tr>`;

  try {
    const { products } = await apiRequest('/products?limit=100');
    if (!products.length) {
      el.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:24px">No products yet</td></tr>`;
      return;
    }
    el.innerHTML = products.map(p => `
      <tr>
        <td><img src="${p.imageUrl}" style="width:48px;height:48px;object-fit:cover;border-radius:8px"></td>
        <td><strong>${p.name}</strong><br><small style="color:var(--text-muted)">${p.category}</small></td>
        <td>${formatPrice(p.price)}</td>
        <td><span class="${p.stock <= 5 ? 'badge badge-danger' : 'badge badge-success'}">${p.stock}</span></td>
        <td><span class="badge badge-gray">${p.featured ? '⭐ Featured' : 'Standard'}</span></td>
        <td>
          <button class="btn btn-sm btn-outline" onclick="openEditProduct('${p._id}')">Edit</button>
          <button class="btn btn-sm btn-danger" style="margin-left:6px" onclick="deleteProduct('${p._id}','${p.name}')">Delete</button>
        </td>
      </tr>`).join('');
  } catch (err) {
    el.innerHTML = `<tr><td colspan="6">${err.message}</td></tr>`;
  }
}

function openAddProduct() {
  editingProductId = null;
  document.getElementById('product-form-title').textContent = 'Add New Product';
  document.getElementById('product-form').reset();
  document.getElementById('product-modal').classList.add('active');
}

async function openEditProduct(id) {
  editingProductId = id;
  document.getElementById('product-form-title').textContent = 'Edit Product';
  try {
    const { product: p } = await apiRequest(`/products/${id}`);
    const f = document.getElementById('product-form');
    f.pname.value       = p.name;
    f.pdesc.value       = p.description;
    f.pprice.value      = p.price;
    f.pcategory.value   = p.category;
    f.pimage.value      = p.imageUrl;
    f.pstock.value      = p.stock;
    f.pbrand.value      = p.brand || '';
    f.pdiscount.value   = p.discount || 0;
    f.pfeatured.checked = p.featured;
    document.getElementById('product-modal').classList.add('active');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function closeProductModal() {
  document.getElementById('product-modal').classList.remove('active');
}

document.getElementById('product-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const data = {
    name: f.pname.value.trim(), description: f.pdesc.value.trim(),
    price: parseFloat(f.pprice.value), category: f.pcategory.value.trim(),
    imageUrl: f.pimage.value.trim(), stock: parseInt(f.pstock.value),
    brand: f.pbrand.value.trim(), discount: parseInt(f.pdiscount.value) || 0,
    featured: f.pfeatured.checked,
  };
  try {
    if (editingProductId) {
      await apiRequest(`/products/${editingProductId}`, 'PUT', data);
      showToast('Product updated', 'success');
    } else {
      await apiRequest('/products', 'POST', data);
      showToast('Product created', 'success');
    }
    closeProductModal();
    loadAdminProducts();
  } catch (err) {
    showToast(err.message, 'error');
  }
});

async function deleteProduct(id, name) {
  if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
  try {
    await apiRequest(`/products/${id}`, 'DELETE');
    showToast('Product deleted', 'success');
    loadAdminProducts();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function seedProducts() {
  if (!confirm('This will replace ALL products with sample data. Continue?')) return;
  try {
    const { message } = await apiRequest('/products/seed', 'POST');
    showToast(message, 'success');
    loadAdminProducts();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

/* ── Orders Tab ── */
async function loadAdminOrders(status = '') {
  const el = document.getElementById('admin-orders-table');
  if (!el) return;
  el.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:32px"><div class="spinner"></div></td></tr>`;

  try {
    const { orders } = await apiRequest(`/orders/admin/all${status ? '?status=' + status : ''}`);
    if (!orders.length) {
      el.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:24px">No orders found</td></tr>`;
      return;
    }
    el.innerHTML = orders.map(o => `
      <tr>
        <td><strong>#${o._id.slice(-8).toUpperCase()}</strong></td>
        <td>${o.userId?.name || 'N/A'}<br><small style="color:var(--text-muted)">${o.userId?.email || ''}</small></td>
        <td>${formatDate(o.createdAt)}</td>
        <td>${formatPrice(o.totalAmount)}</td>
        <td><span class="badge ${STATUS_LABELS[o.status]?.class || ''}">${o.status}</span></td>
        <td>
          <select class="form-control" style="padding:4px 8px;font-size:.8rem"
            onchange="updateOrderStatus('${o._id}', this.value)">
            ${['pending','processing','shipped','delivered','cancelled'].map(s =>
              `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </td>
      </tr>`).join('');
  } catch (err) {
    el.innerHTML = `<tr><td colspan="6">${err.message}</td></tr>`;
  }
}

async function updateOrderStatus(id, status) {
  try {
    await apiRequest(`/orders/admin/${id}/status`, 'PUT', { status });
    showToast(`Order updated to "${status}"`, 'success');
    loadAdminOrders();
  } catch (err) {
    showToast(err.message, 'error');
    loadAdminOrders();
  }
}

const STATUS_LABELS = {
  pending:    { label: 'Pending',    class: 'status-pending' },
  processing: { label: 'Processing', class: 'status-processing' },
  shipped:    { label: 'Shipped',    class: 'status-shipped' },
  delivered:  { label: 'Delivered',  class: 'status-delivered' },
  cancelled:  { label: 'Cancelled',  class: 'status-cancelled' },
};

function switchTab(tab) {
  document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.admin-tab-panel').forEach(p => p.style.display = 'none');
  document.getElementById(`tab-${tab}`)?.classList.add('active');
  document.getElementById(`panel-${tab}`)?.style.setProperty('display', '');
}

document.addEventListener('DOMContentLoaded', () => {
  renderNavAuth();
  updateCartBadge();
  initAdmin();
});
