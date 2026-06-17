/* ===== Checkout Page ===== */
let currentStep = 1;
let cartData = null;

async function initCheckout() {
  if (!requireAuth()) return;

  try {
    const { cart, subtotal } = await apiRequest('/cart');
    if (!cart.items.length) {
      showToast('Your cart is empty', 'warning');
      setTimeout(() => window.location.href = 'cart.html', 1200);
      return;
    }
    cartData = { cart, subtotal };
    renderOrderReview(cart, subtotal);
    prefillAddress();
    setStep(1);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function prefillAddress() {
  try {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user?.address) {
      const a = user.address;
      if (a.street)  document.getElementById('street').value  = a.street;
      if (a.city)    document.getElementById('city').value    = a.city;
      if (a.state)   document.getElementById('state').value   = a.state;
      if (a.zip)     document.getElementById('zip').value     = a.zip;
      if (a.country) document.getElementById('country').value = a.country;
    }
  } catch {}
}

function renderOrderReview(cart, subtotal) {
  const el = document.getElementById('order-review-items');
  if (!el) return;

  const tax = subtotal * 0.08;
  const shipping = subtotal >= 50 ? 0 : 5.99;
  const total = subtotal + tax + shipping;

  el.innerHTML = cart.items.map(item => {
    const p = item.productId;
    if (!p) return '';
    return `<div class="checkout-item">
      <img src="${p.imageUrl}" alt="${p.name}" onerror="this.src='https://placehold.co/60x60/f0f0f8/9494b8?text=?'">
      <div class="checkout-item-info">
        <div class="checkout-item-name">${p.name}</div>
        <div class="checkout-item-qty">Qty: ${item.quantity}</div>
      </div>
      <div class="checkout-item-price">${formatPrice(p.price * item.quantity)}</div>
    </div>`;
  }).join('') + `
    <div class="checkout-totals">
      <div class="checkout-total-row"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div>
      <div class="checkout-total-row"><span>Shipping</span><span>${shipping === 0 ? 'Free' : formatPrice(shipping)}</span></div>
      <div class="checkout-total-row"><span>Tax (8%)</span><span>${formatPrice(tax)}</span></div>
      <div class="checkout-total-row grand"><span>Total</span><span>${formatPrice(total)}</span></div>
    </div>`;
}

function setStep(step) {
  currentStep = step;
  document.querySelectorAll('.checkout-step-panel').forEach((el, i) => {
    el.style.display = (i + 1 === step) ? '' : 'none';
  });
  document.querySelectorAll('.step').forEach((el, i) => {
    el.classList.toggle('active', i + 1 === step);
    el.classList.toggle('completed', i + 1 < step);
  });
}

function nextStep() {
  if (currentStep === 1) {
    // Validate address
    const required = ['street', 'city', 'state', 'zip', 'country'];
    for (const field of required) {
      if (!document.getElementById(field)?.value.trim()) {
        showToast(`Please fill in ${field}`, 'error');
        document.getElementById(field)?.focus();
        return;
      }
    }
    setStep(2);
  } else if (currentStep === 2) {
    setStep(3);
  }
}

function prevStep() {
  if (currentStep > 1) setStep(currentStep - 1);
}

async function placeOrder() {
  const btn = document.getElementById('place-order-btn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner" style="width:20px;height:20px;border-width:2px;display:inline-block"></span> Placing order…';

  const shippingAddress = {
    street:  document.getElementById('street')?.value.trim(),
    city:    document.getElementById('city')?.value.trim(),
    state:   document.getElementById('state')?.value.trim(),
    zip:     document.getElementById('zip')?.value.trim(),
    country: document.getElementById('country')?.value.trim(),
  };

  try {
    const { order } = await apiRequest('/orders', 'POST', { shippingAddress });
    // Success animation
    document.getElementById('checkout-form')?.style.setProperty('display', 'none');
    const successEl = document.getElementById('order-success');
    if (successEl) {
      successEl.style.display = '';
      document.getElementById('success-order-id').textContent = '#' + order._id.slice(-8).toUpperCase();
    }
    updateCartBadge();
    setTimeout(() => window.location.href = 'orders.html', 4000);
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false;
    btn.textContent = 'Place Order';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderNavAuth();
  updateCartBadge();
  initCheckout();
});
