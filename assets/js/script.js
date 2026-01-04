// Keys for localStorage
const KEYS = { THEME: 'cliff-theme', CART_COUNT: 'cliff-cart-count', CART_ITEMS: 'cliff-cart-items' };

/* THEME */
function applySavedTheme() {
  const saved = localStorage.getItem(KEYS.THEME);
  const isDark = saved === 'dark';
  document.body.classList.toggle('dark', isDark);
  const btn = document.querySelector('#themeToggle');
  if (btn) btn.textContent = isDark ? '☀️ Light' : '🌙 Dark';
}
function toggleTheme() {
  const isDark = document.body.classList.toggle('dark');
  localStorage.setItem(KEYS.THEME, isDark ? 'dark' : 'light');
  const btn = document.querySelector('#themeToggle');
  if (btn) btn.textContent = isDark ? '☀️ Light' : '🌙 Dark';
}
function initThemeToggle() { const btn = document.querySelector('#themeToggle'); if (btn) btn.addEventListener('click', toggleTheme); }

/* GREETING + DATE */
function updateGreeting() {
  const el = document.querySelector('#greeting');
  const dateEl = document.querySelector('#todayDate');
  const now = new Date();
  const hour = now.getHours();
  let greet = 'Hello';
  if (hour < 12) greet = 'Good morning'; else if (hour < 17) greet = 'Good afternoon'; else greet = 'Good evening';
  if (el) el.textContent = greet + ', welcome to CLIFF BAKES!';
  if (dateEl) dateEl.textContent = now.toLocaleDateString(navigator.language || 'en-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

/* CART CORE */
function readCart() { try { return JSON.parse(localStorage.getItem(KEYS.CART_ITEMS) || '[]'); } catch { return []; } }
function writeCart(items) { localStorage.setItem(KEYS.CART_ITEMS, JSON.stringify(items)); updateCartCount(); }
function updateCartCount() {
  const items = readCart();
  const count = items.reduce((sum, it) => sum + (it.qty || 0), 0);
  localStorage.setItem(KEYS.CART_COUNT, String(count));
  document.querySelectorAll('.count').forEach(el => el.textContent = count);
}
function addToCart(product) {
  const items = readCart();
  const idx = items.findIndex(it => it.id === product.id);
  if (idx >= 0) items[idx].qty += 1; else items.push({ ...product, qty: 1 });
  writeCart(items);
}

/* INDEX: Wire add to cart buttons */
function attachCartHandlers() {
  document.querySelectorAll('[data-add]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = {
        id: btn.getAttribute('data-id'),
        name: btn.getAttribute('data-name'),
        price: parseFloat(btn.getAttribute('data-price')),
        img: btn.getAttribute('data-img')
      };
      addToCart(p);
      btn.textContent = 'Added ✓';
      setTimeout(() => (btn.textContent = 'Add to Cart'), 1200);
    });
  });
}

/* CART PAGE RENDER */
function renderCartPage() {
  const wrap = document.querySelector('#cartWrap');
  if (!wrap) return;
  const items = readCart();
  const list = wrap.querySelector('.cart-items');
  const totalEl = wrap.querySelector('#cartTotal');
  list.innerHTML = '';
  let total = 0;
  if (!items.length) {
    list.innerHTML = '<p>Your cart is empty. Browse products and add some goodies!</p>';
  } else {
    items.forEach((it, i) => {
      total += it.price * it.qty;
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <img src="${it.img}" alt="${it.name}"/>
        <div>
          <strong>${it.name}</strong><br>
          <span class="price">KES ${it.price.toFixed(0)}</span>
        </div>
        <div class="qty">
          <button class="btn btn-ghost" data-dec="${i}">-</button>
          <span>${it.qty}</span>
          <button class="btn btn-ghost" data-inc="${i}">+</button>
          <button class="btn btn-ghost" data-rem="${i}" title="Remove">🗑️</button>
        </div>`;
      list.appendChild(row);
    });
  }
  totalEl.textContent = 'KES ' + total.toFixed(0);
  // Handlers
  list.querySelectorAll('[data-inc]').forEach(b => b.addEventListener('click', () => { const idx = +b.getAttribute('data-inc'); const items = readCart(); items[idx].qty += 1; writeCart(items); renderCartPage(); }));
  list.querySelectorAll('[data-dec]').forEach(b => b.addEventListener('click', () => { const idx = +b.getAttribute('data-dec'); const items = readCart(); items[idx].qty = Math.max(1, items[idx].qty - 1); writeCart(items); renderCartPage(); }));
  list.querySelectorAll('[data-rem]').forEach(b => b.addEventListener('click', () => { const idx = +b.getAttribute('data-rem'); const items = readCart(); items.splice(idx,1); writeCart(items); renderCartPage(); }));

  const clearBtn = wrap.querySelector('#clearCart');
  const checkoutBtn = wrap.querySelector('#checkout');
  if (clearBtn) clearBtn.onclick = () => { writeCart([]); renderCartPage(); };
  if (checkoutBtn) checkoutBtn.onclick = () => { alert('Checkout demo: connect to a backend or payment provider.'); };
}

/* SEARCH (index) */
function initSearch() {
  const search = document.querySelector('#searchInput');
  if (!search) return;
  const cards = Array.from(document.querySelectorAll('.product-card'));
  function filter() {
    const q = search.value.trim().toLowerCase();
    cards.forEach(card => {
      const text = (card.getAttribute('data-name') + ' ' + card.getAttribute('data-desc')).toLowerCase();
      card.style.display = text.includes(q) ? '' : 'none';
    });
  }
  search.addEventListener('input', filter);
}

/* CONTACT: toast message after submit */
function attachContactValidation() {
  const form = document.querySelector('#contactForm');
  if (!form) return;
  const toast = document.querySelector('#toast');
  form.addEventListener('submit', (e) => {
    const name = form.querySelector('#name');
    const email = form.querySelector('#email');
    const message = form.querySelector('#message');
    const errors = [];
    if (!name.value.trim()) errors.push('Name is required');
    if (!email.value.includes('@')) errors.push('Email must contain "@"');
    if (!message.value.trim() || message.value.trim().length < 10) errors.push('Message should be at least 10 characters');
    const errorBox = form.querySelector('#formErrors');
    if (errors.length) {
      e.preventDefault();
      errorBox.innerHTML = errors.map(err => `<li>${err}</li>`).join('');
      errorBox.parentElement.style.display = 'block';
    } else {
      e.preventDefault();
      errorBox.parentElement.style.display = 'none';
      if (toast) {
        toast.textContent = '✅ Thank you! Your message has been submitted.';
        toast.style.display = 'block';
        setTimeout(() => { toast.style.display = 'none'; form.reset(); }, 1800);
      } else {
        alert('Thank you! Your message has been submitted.');
        form.reset();
      }
    }
  });
}

function init() {
  applySavedTheme();
  initThemeToggle();
  updateGreeting();
  updateCartCount();
  attachCartHandlers();
  renderCartPage();
  initSearch();
  attachContactValidation();
}

document.addEventListener('DOMContentLoaded', init);
