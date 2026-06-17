/* ===== Auth Module ===== */

function getUser() {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
}

function isAdmin() {
  const user = getUser();
  return user?.role === 'admin';
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
}

/* ── Render Nav User State ── */
function renderNavAuth() {
  const user = getUser();
  const authArea = document.getElementById('nav-auth-area');
  if (!authArea) return;

  if (user) {
    const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    authArea.innerHTML = `
      <div class="nav-user-wrap">
        <button class="nav-user-btn" id="user-menu-btn" onclick="toggleUserMenu()">
          <div class="nav-avatar">${initials}</div>
          <span class="user-name">${user.name.split(' ')[0]}</span>
          <span style="font-size:.7rem;color:var(--text-muted)">▾</span>
        </button>
        <div class="user-dropdown" id="user-dropdown">
          <a class="dropdown-item" href="orders.html">📦 My Orders</a>
          ${isAdmin() ? '<a class="dropdown-item" href="admin.html">⚙️ Admin Panel</a>' : ''}
          <div class="dropdown-divider"></div>
          <button class="dropdown-item danger" onclick="logout()">🚪 Sign Out</button>
        </div>
      </div>
    `;
  } else {
    authArea.innerHTML = `
      <a href="login.html" class="btn btn-outline btn-sm">Sign In</a>
      <a href="register.html" class="btn btn-primary btn-sm">Join Free</a>
    `;
  }
}

function toggleUserMenu() {
  document.getElementById('user-dropdown')?.classList.toggle('open');
}

// Close dropdown on outside click
document.addEventListener('click', (e) => {
  const wrap = document.querySelector('.nav-user-wrap');
  if (wrap && !wrap.contains(e.target)) {
    document.getElementById('user-dropdown')?.classList.remove('open');
  }
});

/* ── Register Form Logic ── */
function initRegisterForm() {
  redirectIfAuth();
  const form = document.getElementById('register-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;
    const confirm = form.confirm.value;

    // Client-side validation
    if (!name || !email || !password) { showToast('All fields are required', 'error'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showToast('Invalid email format', 'error'); return; }
    if (password.length < 6) { showToast('Password must be at least 6 characters', 'error'); return; }
    if (password !== confirm) { showToast('Passwords do not match', 'error'); return; }

    btn.disabled = true; btn.textContent = 'Creating account…';
    try {
      const { token, user } = await apiRequest('/auth/register', 'POST', { name, email, password });
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      showToast(`Welcome, ${user.name}! 🎉`, 'success');
      setTimeout(() => window.location.href = 'index.html', 1000);
    } catch (err) {
      showToast(err.message, 'error');
      btn.disabled = false; btn.textContent = 'Create Account';
    }
  });
}

/* ── Login Form Logic ── */
function initLoginForm() {
  redirectIfAuth();

  if (getParam('expired')) {
    showToast('Session expired. Please sign in again.', 'warning');
  }

  const form = document.getElementById('login-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    const email = form.email.value.trim();
    const password = form.password.value;

    if (!email || !password) { showToast('Please enter email and password', 'error'); return; }

    btn.disabled = true; btn.textContent = 'Signing in…';
    try {
      const { token, user } = await apiRequest('/auth/login', 'POST', { email, password });
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      showToast(`Welcome back, ${user.name}! 👋`, 'success');
      const redirect = getParam('redirect') || 'index.html';
      setTimeout(() => window.location.href = redirect, 800);
    } catch (err) {
      showToast(err.message, 'error');
      btn.disabled = false; btn.textContent = 'Sign In';
    }
  });
}
