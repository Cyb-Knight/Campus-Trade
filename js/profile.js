// Called by app.js auth listener when auth state is known
function onAuthReady() {
  const user = Auth.getUser();
  if (!user) { window.location.href = 'login.html'; return; }
  renderProfile();
  initTabs();
  const params = new URLSearchParams(window.location.search);
  const tab = params.get('tab') || (window.location.hash === '#tab-favorites' ? 'tab-favorites' : null);
  if (tab) {
    const tabBtn = document.querySelector(`.tab-btn[data-tab="${tab}"]`);
    if (tabBtn) tabBtn.click();
  } else {
    renderMyListings();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // onAuthReady is triggered by app.js auth.onAuthStateChanged
});

async function renderProfile() {
  const user = Auth.getUser();
  if (!user) return;
  const fn = user.firstName || '';
  const ln = user.lastName  || '';
  const initials = ((fn[0] || '') + (ln[0] || '')).toUpperCase() || '?';
  const avatar  = document.getElementById('profile-avatar');
  const nameEl  = document.getElementById('profile-name');
  const emailEl = document.getElementById('profile-email');
  const phoneEl = document.getElementById('profile-phone');
  const joinedEl = document.getElementById('profile-joined');
  const listingsCount  = document.getElementById('stat-listings');
  const favoritesCount = document.getElementById('stat-favorites');
  if (avatar)  avatar.textContent  = initials;
  if (nameEl)  nameEl.textContent  = `${fn} ${ln}`.trim();
  if (emailEl) emailEl.textContent = user.email || '';
  if (phoneEl) phoneEl.textContent = user.phone || 'No phone added';
  if (joinedEl) joinedEl.textContent = user.joined ? `Member since ${formatDate(user.joined)}` : '';

  // Counts (async)
  try {
    const allProducts = await DB.getProducts();
    const myProducts  = allProducts.filter(p => p.sellerId === user.uid);
    const favIds      = await DB.getFavorites(user.uid);
    if (listingsCount)  listingsCount.textContent  = myProducts.length;
    if (favoritesCount) favoritesCount.textContent = favIds.length;
  } catch(e) { console.error('renderProfile counts:', e); }
}

function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      const target = document.getElementById(btn.dataset.tab);
      if (target) target.classList.add('active');
      if (btn.dataset.tab === 'tab-listings')  renderMyListings();
      else if (btn.dataset.tab === 'tab-favorites') renderFavoritesTab();
      else if (btn.dataset.tab === 'tab-settings')  fillSettingsForm();
    });
  });
}

async function renderMyListings() {
  const user = Auth.getUser();
  const grid = document.getElementById('my-listings-grid');
  if (!grid || !user) return;
  grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;opacity:0.5;">Loading...</p>';
  try {
    const allProducts = await DB.getProducts();
    const products = allProducts.filter(p => p.sellerId === user.uid);
    if (products.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          ${Icons.package}
          <h3>No listings yet</h3>
          <p>Start selling by adding your first item</p>
          <a href="marketplace.html" class="btn btn-primary btn-sm">Go to Marketplace</a>
        </div>`;
      return;
    }
    // For own listings, show actions and no favorites
    grid.innerHTML = products.map(p => renderProductCard(p, { showFavorite: false, showActions: true }, [])).join('');
  } catch(e) { console.error('renderMyListings:', e); }
}

async function renderFavoritesTab() {
  const user = Auth.getUser();
  const grid = document.getElementById('favorites-grid');
  if (!grid || !user) return;
  grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;opacity:0.5;">Loading...</p>';
  try {
    const favIds   = await DB.getFavorites(user.uid);
    const allProducts = await DB.getProducts();
    const products = allProducts.filter(p => favIds.includes(p.id));
    if (products.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          ${Icons.heart}
          <h3>No favorites yet</h3>
          <p>Browse the marketplace and save items you like</p>
          <a href="marketplace.html" class="btn btn-primary btn-sm">Browse Items</a>
        </div>`;
      return;
    }
    grid.innerHTML = products.map(p => renderProductCard(p, { showFavorite: true, showActions: false }, favIds)).join('');
  } catch(e) { console.error('renderFavoritesTab:', e); }
}

async function refreshFavorites() {
  await renderProfile();
  const favTab = document.getElementById('tab-favorites');
  if (favTab && favTab.classList.contains('active')) renderFavoritesTab();
}

function fillSettingsForm() {
  const user = Auth.getUser();
  if (!user) return;
  document.getElementById('settings-firstname').value = user.firstName || '';
  document.getElementById('settings-lastname').value  = user.lastName  || '';
  document.getElementById('settings-phone').value     = user.phone     || '';
  const emailDisplay = document.getElementById('settings-email-display');
  if (emailDisplay) emailDisplay.value = user.email || '';
}

async function handleSettingsSubmit(e) {
  e.preventDefault();
  const firstName = document.getElementById('settings-firstname').value.trim();
  const lastName  = document.getElementById('settings-lastname').value.trim();
  const phone     = document.getElementById('settings-phone').value.trim();
  if (!firstName || !lastName) { showToast('Name fields cannot be empty', 'error'); return; }
  const btn = document.getElementById('btn-save-settings');
  btn.disabled = true; btn.textContent = 'Saving...';
  try {
    await Auth.updateUser({ firstName, lastName, phone });
    await renderProfile();
    showToast('Profile updated successfully!', 'success');
  } catch(e) {
    showToast('Failed to update profile', 'error');
    console.error('handleSettingsSubmit:', e);
  } finally {
    btn.disabled = false; btn.textContent = 'Save Changes';
  }
}

/* Profile page edit redirects to marketplace */
function openEditModal(productId) {
  window.location.href = `marketplace.html?edit=${productId}`;
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}