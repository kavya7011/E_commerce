/* ===== Centralized API Layer ===== */
const API_BASE = 'http://localhost:5000/api';

async function apiRequest(endpoint, method = 'GET', body = null) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${API_BASE}${endpoint}`, options);

  // Auto-logout on 401
  if (res.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (!window.location.pathname.includes('login')) {
      window.location.href = 'login.html?expired=1';
    }
    throw new Error('Session expired');
  }

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

/* ── Toast Notification System ── */
function showToast(message, type = 'info', duration = 3500) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <span class="toast-msg">${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut .3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/* ── Cart Badge Update ── */
async function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  const token = localStorage.getItem('token');
  if (!token) { badge.textContent = '0'; badge.style.display = 'none'; return; }
  try {
    const { cart } = await apiRequest('/cart');
    const count = cart.items.reduce((sum, i) => sum + i.quantity, 0);
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  } catch {
    badge.textContent = '0';
    badge.style.display = 'none';
  }
}

/* ── Auth Guards ── */
function requireAuth(redirectTo = 'login.html') {
  const token = localStorage.getItem('token');
  if (!token) { window.location.href = redirectTo; return false; }
  return true;
}

function redirectIfAuth(redirectTo = 'index.html') {
  const token = localStorage.getItem('token');
  if (token) { window.location.href = redirectTo; }
}

/* ── Stars Renderer ── */
function renderStars(avg = 0, count = 0) {
  const full  = Math.floor(avg);
  const half  = avg - full >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  const stars = '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
  return `<span class="stars" title="${avg}/5">
    ${[...Array(full)].map(() => '<span class="star">★</span>').join('')}
    ${half ? '<span class="star" style="opacity:.6">★</span>' : ''}
    ${[...Array(empty)].map(() => '<span class="star empty">☆</span>').join('')}
  </span><span class="rating-count">(${count})</span>`;
}

/* ── Format Price ── */
function formatPrice(n) { return '$' + parseFloat(n).toFixed(2); }

/* ── Format Date ── */
function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/* ── URL Search Params ── */
function getParam(name) { return new URLSearchParams(window.location.search).get(name); }
