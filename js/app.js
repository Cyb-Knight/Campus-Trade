/* ==================== SECURITY HELPERS ==================== */
// Escape user-supplied text before inserting it into HTML (prevents stored XSS)
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
// Allow only embedded images or https links as image sources
function safeImageSrc(src) {
  const value = String(src ?? '');
  const allowed = /^data:image\/(jpeg|png|webp|gif);base64,/i.test(value) || /^https:\/\//i.test(value);
  return allowed ? escapeHtml(value) : '';
}
// Allow only hex colors in inline styles
function safeColors(colors) {
  const isHex = c => typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c);
  return Array.isArray(colors) && isHex(colors[0]) && isHex(colors[1]) ? colors : ['#1a1a2e', '#16213e'];
}

/* ==================== DATABASE (FIRESTORE) ==================== */
const DB = {
  async getProducts() {
    try {
      const snap = await db.collection('products').orderBy('createdAt', 'desc').get();
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch(e) { console.error('getProducts:', e); return []; }
  },
  async addProduct(product) {
    const customId = generateId();
    const ref = db.collection('products').doc(customId);
    await ref.set({
      ...product,
      id: customId,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    return customId;
  },
  async updateProduct(id, data) {
    await db.collection('products').doc(id).update(data);
  },
  async deleteProductById(id) {
    await db.collection('products').doc(id).delete();
  },
  async getUserProfile(uid) {
    try {
      const doc = await db.collection('users').doc(uid).get();
      return doc.exists ? { uid: doc.id, ...doc.data() } : null;
    } catch(e) { return null; }
  },
  async setUserProfile(uid, data) {
    await db.collection('users').doc(uid).set(data, { merge: true });
  },
  async getFavorites(uid) {
    try {
      const doc = await db.collection('favorites').doc(uid).get();
      return doc.exists ? (doc.data().items || []) : [];
    } catch(e) { return []; }
  },
  async toggleFavorite(uid, productId) {
    const ref = db.collection('favorites').doc(uid);
    const doc = await ref.get();
    let items = doc.exists ? (doc.data().items || []) : [];
    const idx = items.indexOf(productId);
    if (idx > -1) { items.splice(idx, 1); } else { items.push(productId); }
    await ref.set({ items }, { merge: true });
    return idx === -1;
  }
};

/* ==================== AUTH STATE ==================== */
window._ctCurrentUser = null;

const Auth = {
  getUser() { return window._ctCurrentUser; },
  isLoggedIn() { return !!auth.currentUser; },
  async logout() {
    await auth.signOut();
    window._ctCurrentUser = null;
  },
  async updateUser(data) {
    const fireUser = auth.currentUser;
    if (!fireUser) return;
    await DB.setUserProfile(fireUser.uid, data);
    if (window._ctCurrentUser) Object.assign(window._ctCurrentUser, data);
    updateNavAuth();
  }
};

/* ==================== SVG ICONS ==================== */
const Icons = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  laptop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M2 17h20M6 21h12"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
  shirt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46 16 2 12 5 8 2 3.62 3.46a2 2 0 0 0-1.34 1.4l-.38 1.52A2 2 0 0 0 3.85 8.6L6 10v11a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V10l2.15-1.4a2 2 0 0 0 .95-2.22l-.38-1.52a2 2 0 0 0-1.34-1.4z"/></svg>',
  package: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>',
  arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
};
const categoryIcons = { Electronics: Icons.laptop, Books: Icons.book, Stationery: Icons.pencil, Clothing: Icons.shirt, Other: Icons.package };

/* ==================== TOAST ==================== */
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) { container = document.createElement('div'); container.className = 'toast-container'; document.body.appendChild(container); }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => { toast.classList.add('fade-out'); setTimeout(() => toast.remove(), 300); }, 3000);
}

/* ==================== NAVBAR ==================== */
function initNavbar() {
  const nav = document.querySelector('.navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  });

  // Auth state listener — drives all auth-dependent UI
  auth.onAuthStateChanged(async (fireUser) => {
    if (fireUser) {
      let profile = await DB.getUserProfile(fireUser.uid);
      if (!profile) {
        profile = { uid: fireUser.uid, email: fireUser.email, firstName: fireUser.email.split('@')[0], lastName: '' };
      }
      window._ctCurrentUser = { ...profile, uid: fireUser.uid };
    } else {
      window._ctCurrentUser = null;
    }
    updateNavAuth();
    if (typeof onAuthReady === 'function') onAuthReady();
  });
}

function updateNavAuth() {
  const actions = document.querySelector('.navbar-actions');
  if (!actions) return;
  const user = Auth.getUser();
  const toggleHtml = getThemeToggleHtml();
  if (user) {
    const fn = user.firstName || '';
    const ln = user.lastName || '';
    const initials = ((fn[0] || '') + (ln[0] || '')).toUpperCase() || '?';
    actions.innerHTML = `
      <div style="display:flex; align-items:center; gap:16px;">
        ${toggleHtml}
        <a href="profile.html#tab-favorites" class="nav-heart-link" title="Favorites">
          ${Icons.heart}
        </a>
        <a href="profile.html" class="navbar-user" title="Profile">
          <div class="avatar avatar-sm">${escapeHtml(initials)}</div>
          <span class="navbar-user-name">${escapeHtml(fn)}</span>
        </a>
        <button class="btn btn-secondary btn-sm" onclick="handleLogout()" id="logout-btn" style="padding: 6px; width: 32px; height: 32px; min-width: unset;">
          ${Icons.logout}
        </button>
      </div>
    `;
  } else {
    actions.innerHTML = `
      <div style="display:flex; align-items:center; gap:16px;">
        ${toggleHtml}
        <a href="login.html" class="btn btn-secondary btn-sm">Log In</a>
        <a href="login.html?tab=register" class="btn btn-primary btn-sm">Sign Up</a>
      </div>
    `;
  }
  initTheme();
}

function getThemeToggleHtml() {
  return `
    <label for="themeToggle" class="themeToggle st-sunMoonThemeToggleBtn">
      <input type="checkbox" id="themeToggle" class="themeToggleInput" onchange="toggleTheme()" />
      <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" stroke="none">
        <mask id="moon-mask">
          <rect x="0" y="0" width="20" height="20" fill="white"></rect>
          <circle cx="11" cy="3" r="8" fill="black"></circle>
        </mask>
        <circle class="sunMoon" cx="10" cy="10" r="8" mask="url(#moon-mask)"></circle>
        <g>
          <circle class="sunRay sunRay1" cx="18" cy="10" r="1.5"></circle>
          <circle class="sunRay sunRay2" cx="14" cy="16.928" r="1.5"></circle>
          <circle class="sunRay sunRay3" cx="6" cy="16.928" r="1.5"></circle>
          <circle class="sunRay sunRay4" cx="2" cy="10" r="1.5"></circle>
          <circle class="sunRay sunRay5" cx="6" cy="3.1718" r="1.5"></circle>
          <circle class="sunRay sunRay6" cx="14" cy="3.1718" r="1.5"></circle>
        </g>
      </svg>
    </label>
  `;
}

async function handleLogout() {
  await Auth.logout();
  showToast('Logged out successfully', 'success');
  setTimeout(() => { window.location.href = 'index.html'; }, 500);
}

/* ==================== PRODUCT CARD RENDERER ==================== */
// userFavorites is pre-fetched array of product IDs the user has favorited
function renderProductCard(product, options = {}, userFavorites = []) {
  const { showFavorite = true, showActions = false } = options;
  const currentUser = Auth.getUser();
  const sellerName = product.sellerName || 'Unknown';
  const isFav = userFavorites.includes(product.id);
  const [c1, c2] = safeColors(product.color);

  let actionsHTML = '';
  if (showActions && currentUser && currentUser.uid === product.sellerId) {
    actionsHTML = `
      <div class="product-card-actions">
        <button class="btn-icon edit-btn" data-action="edit" data-id="${escapeHtml(product.id)}" title="Edit">${Icons.edit}</button>
        <button class="btn-icon delete-btn" data-action="delete" data-id="${escapeHtml(product.id)}" title="Delete">${Icons.trash}</button>
      </div>`;
  }

  let favoriteHTML = '';
  if (showFavorite) {
    favoriteHTML = `<button class="product-card-favorite ${isFav ? 'active' : ''}" data-action="favorite" data-id="${escapeHtml(product.id)}" title="Add to favorites">${Icons.heart}</button>`;
  }

  const hasImage = product.images && product.images.length > 0;
  const icon = categoryIcons[product.category] || Icons.package;

  return `
    <div class="product-card animate-in" data-id="${escapeHtml(product.id)}">
      <div class="product-card-image">
        ${hasImage
          ? `<img src="${safeImageSrc(product.images[0])}" alt="${escapeHtml(product.title)}" class="product-main-img" style="width:100%; height:100%; object-fit:cover;">`
          : `<div class="product-placeholder" style="background: linear-gradient(135deg, ${c1}, ${c2})">${icon}</div>`
        }
        <span class="product-card-badge ${product.condition === 'New' ? 'badge-new' : 'badge-used'}">${escapeHtml(product.condition)}</span>
        ${favoriteHTML}
        ${actionsHTML}
      </div>
      <div class="product-card-body">
        <div class="product-card-title">${escapeHtml(product.title)}</div>
        <div class="product-card-category">${escapeHtml(product.category)}</div>
        <div class="product-card-footer">
          <span class="product-card-price">$${escapeHtml(product.price)}</span>
          <span class="product-card-seller">${escapeHtml(sellerName)}</span>
        </div>
      </div>
    </div>`;
}

/* ==================== QUICK VIEW ==================== */
async function openQuickView(productId) {
  try {
    const snap = await db.collection('products').doc(productId).get();
    if (!snap.exists) return;
    const product = { id: snap.id, ...snap.data() };

    const currentUser = Auth.getUser();
    let isFav = false;
    if (currentUser) {
      const favs = await DB.getFavorites(currentUser.uid);
      isFav = favs.includes(product.id);
    }

    const images = product.images && product.images.length > 0 ? product.images : [];
    const [c1, c2] = safeColors(product.color);
    const icon = categoryIcons[product.category] || Icons.package;
    const sellerName = product.sellerName || 'Unknown';
    const contact = product.contact || 'No contact provided';
    const initials = sellerName.split(' ').map(w => w[0] || '').join('').toUpperCase().slice(0, 2) || '?';

    const modalHtml = `
      <div class="modal-overlay active" id="qv-modal-overlay" onclick="closeQuickView(event)">
        <div class="modal modal-wide animate-in">
          <button class="modal-close" onclick="closeQuickView(event)" style="position:sticky; top:16px; left: calc(100% - 48px); z-index:10; background:var(--bg-primary); backdrop-filter:blur(5px); box-shadow: var(--shadow-md);">
            ${Icons.close}
          </button>
          <div class="quick-view-content">
            <div class="quick-view-gallery">
              <div class="qv-main-img-wrapper">
                ${images.length > 0
                  ? `
                    <img src="${safeImageSrc(images[0])}" class="qv-main-img" id="qv-main-img" onclick="openFullscreenLightbox()" style="cursor: zoom-in;" title="Click to view full screen">
                    ${images.length > 1 ? `
                      <button class="qv-nav-btn qv-prev" onclick="changeQuickViewImage(-1)">${Icons.arrowLeft || '&larr;'}</button>
                      <button class="qv-nav-btn qv-next" onclick="changeQuickViewImage(1)">${Icons.arrowRight || '&rarr;'}</button>
                      <div class="qv-dots">
                        ${images.map((_, i) => `<div class="qv-dot ${i === 0 ? 'active' : ''}" data-index="${i}" onclick="updateQuickViewImage(${i})"></div>`).join('')}
                      </div>
                    ` : ''}
                  `
                  : `<div class="product-placeholder" style="background: linear-gradient(135deg, ${c1}, ${c2}); width:100%; height:100%;">${icon}</div>`
                }
              </div>
            </div>
            <div class="quick-view-info">
              <div class="qv-header-row">
                <div class="qv-title-group">
                  <h2 class="qv-title">${escapeHtml(product.title)}</h2>
                  <span class="qv-condition">${escapeHtml(product.condition)}</span>
                </div>
                <button class="qv-fav-btn ${isFav ? 'active' : ''}" data-action="favorite" data-id="${escapeHtml(product.id)}" title="Add to favorites">
                  ${Icons.heart}
                </button>
              </div>
              <div class="qv-price">${formatMoney(product.price)}</div>
              <div class="qv-section">
                <div class="qv-section-title">Description</div>
                <div class="qv-description">${escapeHtml(product.description)}</div>
              </div>
              <div class="qv-section">
                <div class="qv-section-title">Contact Information</div>
                <div class="qv-contact-item">
                  <span class="qv-contact-label">Contact:</span>
                  <span class="qv-contact-value">${escapeHtml(contact)}</span>
                </div>
              </div>
              <div class="qv-seller-footer">
                <div class="avatar avatar-sm">${escapeHtml(initials)}</div>
                <div class="qv-seller-info">
                  <div class="qv-seller-name">${escapeHtml(sellerName)}</div>
                  <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;">ID: ${escapeHtml(product.id)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    window.qvImages = images;
    window.qvCurrentIndex = 0;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    document.body.classList.add('modal-open');
  } catch(e) {
    console.error('openQuickView:', e);
  }
}

/* ==================== DELETE PRODUCT ==================== */
let productToDelete = null;

window.deleteProduct = function(productId) {
  productToDelete = productId;
  const modal = document.getElementById('delete-confirm-modal');
  if (modal) {
    modal.classList.add('active');
    document.body.classList.add('modal-open');
  }
};

async function confirmDelete() {
  if (!productToDelete) return;
  try {
    await DB.deleteProductById(productToDelete);
    showToast('Listing deleted', 'info');
    closeDeleteModal();
    if (typeof renderProducts === 'function') renderProducts();
    if (typeof renderMyListings === 'function') renderMyListings();
    productToDelete = null;
  } catch(e) {
    showToast('Failed to delete. Try again.', 'error');
    console.error('confirmDelete:', e);
  }
}

function closeDeleteModal() {
  const modal = document.getElementById('delete-confirm-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.classList.remove('modal-open');
  }
  productToDelete = null;
}

function initDeleteModal() {
  const modalHtml = `
    <div class="modal-overlay" id="delete-confirm-modal">
      <div class="modal modal-sm animate-in" style="max-width: 400px; text-align: center; padding: 32px;">
        <div style="color: var(--danger); margin-bottom: 16px;">
          <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin: 0 auto;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        </div>
        <h3 style="margin-bottom: 12px; font-size: 1.25rem;">Are you sure?</h3>
        <p style="color: var(--text-secondary); margin-bottom: 24px; font-size: 0.9rem;">Do you really want to delete this listing? This action cannot be undone.</p>
        <div style="display: flex; gap: 12px; justify-content: center;">
          <button class="btn btn-ghost" onclick="closeDeleteModal()">Cancel</button>
          <button class="btn btn-danger" onclick="confirmDelete()">Delete Item</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function closeQuickView(e) {
  if (e.target.id === 'qv-modal-overlay' || e.target.closest('.modal-close')) {
    const modal = document.getElementById('qv-modal-overlay');
    if (modal) {
      modal.classList.replace('animate-in', 'animate-out');
      setTimeout(() => {
        modal.remove();
        document.body.classList.remove('modal-open');
      }, 300);
    }
  }
}

/* ==================== FULLSCREEN LIGHTBOX ==================== */
function initLightboxModal() {
  const lightboxHtml = `
    <div class="modal-overlay" id="fullscreen-lightbox" style="z-index: 9999; background: rgba(0,0,0,0.95); display: none;">
      <button class="modal-close" onclick="closeFullscreenLightbox()" style="position: absolute; top: 20px; right: 20px; z-index: 10001; background: transparent; color: white;">
        ${Icons.close}
      </button>
      <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; position: relative;">
        <button class="qv-nav-btn qv-prev" id="lb-prev" onclick="changeLightboxImage(-1)" style="left: 20px; background: rgba(255,255,255,0.2); color: white;">${Icons.arrowLeft || '&larr;'}</button>
        <img id="lb-main-img" src="" style="max-width: 90%; max-height: 90vh; object-fit: contain; border-radius: 8px; transition: transform 0.3s ease; cursor: zoom-in;" onclick="toggleLightboxZoom(this)">
        <button class="qv-nav-btn qv-next" id="lb-next" onclick="changeLightboxImage(1)" style="right: 20px; background: rgba(255,255,255,0.2); color: white;">${Icons.arrowRight || '&rarr;'}</button>
      </div>
      <div class="qv-dots" id="lb-dots" style="bottom: 30px;"></div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', lightboxHtml);
}

function openFullscreenLightbox() {
  const lb = document.getElementById('fullscreen-lightbox');
  if (!lb || !window.qvImages || window.qvImages.length === 0) return;
  lb.style.display = 'flex';
  setTimeout(() => lb.classList.add('active'), 10);
  document.body.classList.add('modal-open');
  updateLightboxView();
}

function closeFullscreenLightbox() {
  const lb = document.getElementById('fullscreen-lightbox');
  if (lb) {
    lb.classList.remove('active');
    setTimeout(() => lb.style.display = 'none', 300);
  }
  const img = document.getElementById('lb-main-img');
  if (img) {
    img.style.transform = 'scale(1)';
    img.style.cursor = 'zoom-in';
    lbZoomed = false;
  }
}

function changeLightboxImage(dir) {
  if (!window.qvImages) return;
  window.qvCurrentIndex += dir;
  if (window.qvCurrentIndex < 0) window.qvCurrentIndex = window.qvImages.length - 1;
  if (window.qvCurrentIndex >= window.qvImages.length) window.qvCurrentIndex = 0;
  updateQuickViewImage(window.qvCurrentIndex);
  updateLightboxView();
}

function updateLightboxView() {
  const lbImg = document.getElementById('lb-main-img');
  if (lbImg) {
    lbImg.src = window.qvImages[window.qvCurrentIndex];
    lbImg.style.transform = 'scale(1)';
  }
  const dotsContainer = document.getElementById('lb-dots');
  if (dotsContainer) {
    if (window.qvImages.length > 1) {
      dotsContainer.innerHTML = window.qvImages.map((_, i) =>
        `<div class="qv-dot ${i === window.qvCurrentIndex ? 'active' : ''}" style="background: ${i === window.qvCurrentIndex ? 'white' : 'rgba(255,255,255,0.4)'}" onclick="window.qvCurrentIndex=${i}; updateQuickViewImage(${i}); updateLightboxView();"></div>`
      ).join('');
      document.getElementById('lb-prev').style.display = 'flex';
      document.getElementById('lb-next').style.display = 'flex';
    } else {
      dotsContainer.innerHTML = '';
      document.getElementById('lb-prev').style.display = 'none';
      document.getElementById('lb-next').style.display = 'none';
    }
  }
}

let lbZoomed = false;
function toggleLightboxZoom(imgEl) {
  lbZoomed = !lbZoomed;
  imgEl.style.transform = lbZoomed ? 'scale(1.8)' : 'scale(1)';
  imgEl.style.cursor = lbZoomed ? 'zoom-out' : 'zoom-in';
}

function changeQuickViewImage(direction) {
  if (!window.qvImages || window.qvImages.length === 0) return;
  let newIndex = window.qvCurrentIndex + direction;
  if (newIndex >= window.qvImages.length) newIndex = 0;
  if (newIndex < 0) newIndex = window.qvImages.length - 1;
  updateQuickViewImage(newIndex);
}

function updateQuickViewImage(index) {
  const mainImg = document.getElementById('qv-main-img');
  if (!mainImg || !window.qvImages) return;
  window.qvCurrentIndex = index;
  mainImg.style.opacity = '0';
  setTimeout(() => {
    mainImg.src = window.qvImages[index];
    mainImg.style.opacity = '1';
    document.querySelectorAll('.qv-dot').forEach(d => {
      d.classList.toggle('active', parseInt(d.dataset.index) === index);
    });
  }, 200);
}

/* ==================== FAVORITE TOGGLE ==================== */
async function toggleFavorite(productId) {
  const user = Auth.getUser();
  if (!user) { showToast('Please sign in to add favorites', 'error'); return; }
  try {
    const added = await DB.toggleFavorite(user.uid, productId);
    showToast(added ? 'Added to favorites' : 'Removed from favorites', added ? 'success' : 'info');
    const cardBtn = document.querySelector(`.product-card[data-id="${productId}"] .product-card-favorite`);
    if (cardBtn) cardBtn.classList.toggle('active', added);
    const qvBtn = document.querySelector('.qv-fav-btn');
    if (qvBtn) qvBtn.classList.toggle('active', added);
    if (typeof refreshFavorites === 'function') refreshFavorites();
  } catch(e) {
    showToast('Failed to update favorites', 'error');
    console.error('toggleFavorite:', e);
  }
}

/* ==================== THEME TOGGLE ==================== */
function toggleTheme() {
  const isDark = document.body.classList.toggle('dark-mode');
  localStorage.setItem('ct_theme', isDark ? 'dark' : 'light');
  document.querySelectorAll('.themeToggleInput').forEach(input => {
    input.checked = isDark;
  });
}

function initTheme() {
  const savedTheme = localStorage.getItem('ct_theme');
  const isDark = savedTheme === 'dark';
  if (isDark) document.body.classList.add('dark-mode');
  document.querySelectorAll('.themeToggleInput').forEach(input => {
    input.checked = isDark;
  });
}

/* ==================== UTILITY ==================== */
function formatMoney(amount) { return '$' + Number(amount).toLocaleString(); }
function generateId() { return String(Math.floor(Math.random() * 1000000)).padStart(6, '0'); }
function generateColor() {
  const palettes = [
    ['#1a1a2e','#16213e'],['#0f3460','#533483'],['#2d6a4f','#1b4332'],
    ['#6b2737','#3d1a24'],['#1e3a5f','#2d6a4f'],['#4a1942','#6b2737']
  ];
  return palettes[Math.floor(Math.random() * palettes.length)];
}

/* ==================== GLOBAL EVENT DELEGATION ==================== */
document.addEventListener('click', (e) => {
  const actionBtn = e.target.closest('button[data-action]');
  if (actionBtn) {
    e.stopPropagation();
    const action = actionBtn.dataset.action;
    const productId = actionBtn.dataset.id;
    if (!productId) return;
    if (action === 'delete') {
      window.deleteProduct(productId);
    } else if (action === 'edit') {
      if (typeof window.openEditModal === 'function') {
        window.openEditModal(productId);
      } else {
        window.location.href = `marketplace.html?edit=${productId}`;
      }
    } else if (action === 'favorite') {
      toggleFavorite(productId);
    }
    return;
  }
  const card = e.target.closest('.product-card');
  if (card) {
    const productId = card.dataset.id;
    if (productId) openQuickView(productId);
  }
});

/* ==================== INIT ==================== */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initTheme();
  initDeleteModal();
  initLightboxModal();
  const cards = document.querySelectorAll('.animate-in');
  cards.forEach((card, i) => { card.style.animationDelay = `${i * 0.05}s`; });
});
