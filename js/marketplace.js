let currentFilters = { categories: [], condition: 'All', sort: 'newest', search: '' };
let editingProductId = null;
let uploadedImages = [];

// Called by app.js auth listener when auth state is known
function onAuthReady() {
  initFilters();
  const params = new URLSearchParams(window.location.search);
  const editId = params.get('edit');
  const cat = params.get('category');

  if (cat) {
    currentFilters.categories = [cat];
    const pill = document.querySelector(`.category-pill[data-category="${cat}"]`);
    if (pill) {
      document.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
    }
  }

  renderProducts();
  if (editId) setTimeout(() => openEditModal(editId), 300);
}

document.addEventListener('DOMContentLoaded', () => {
  // onAuthReady() will be called by auth.onAuthStateChanged in app.js initNavbar
  // Fallback: if Firebase auth takes too long, render anyway
  setTimeout(() => {
    const grid = document.getElementById('products-grid');
    if (grid && grid.innerHTML === '') renderProducts();
  }, 3000);
});

function initFilters() {
  document.querySelectorAll('.category-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const cat = pill.dataset.category;
      if (cat === 'All') {
        document.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        currentFilters.categories = [];
      } else {
        const allPill = document.querySelector('.category-pill[data-category="All"]');
        if (allPill) allPill.classList.remove('active');
        pill.classList.toggle('active');
        
        const activePills = Array.from(document.querySelectorAll('.category-pill.active'))
                                 .map(p => p.dataset.category)
                                 .filter(c => c !== 'All');
        
        if (activePills.length === 0) {
          if (allPill) allPill.classList.add('active');
          currentFilters.categories = [];
        } else {
          currentFilters.categories = activePills;
        }
      }
      renderProducts();
    });
  });
  document.querySelectorAll('.condition-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.condition-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentFilters.condition = pill.dataset.condition;
      renderProducts();
    });
  });
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      currentFilters.sort = sortSelect.value;
      renderProducts();
    });
  }
  const searchInput = document.getElementById('marketplace-search');
  if (searchInput) {
    let timeout;
    searchInput.addEventListener('input', () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        currentFilters.search = searchInput.value.trim().toLowerCase();
        renderProducts();
      }, 200);
    });
  }
}

async function renderProducts() {
  const grid = document.getElementById('products-grid');
  const countEl = document.getElementById('products-count');
  if (!grid) return;

  grid.innerHTML = '<p style="text-align:center; grid-column:1/-1; opacity:0.5;">Loading...</p>';

  let products = await DB.getProducts();

  // Fetch user favorites for rendering hearts
  const currentUser = Auth.getUser();
  const userFavorites = currentUser ? await DB.getFavorites(currentUser.uid) : [];

  // Filter
  if (currentFilters.categories.length > 0) {
    products = products.filter(p => currentFilters.categories.includes(p.category));
  }
  if (currentFilters.condition !== 'All') products = products.filter(p => p.condition === currentFilters.condition);
  if (currentFilters.search) {
    products = products.filter(p =>
      (p.title || '').toLowerCase().includes(currentFilters.search) ||
      (p.description || '').toLowerCase().includes(currentFilters.search) ||
      (p.category || '').toLowerCase().includes(currentFilters.search)
    );
  }

  // Sort (Firestore already sorts by createdAt desc, but handle other cases)
  if (currentFilters.sort === 'price-low') products.sort((a, b) => a.price - b.price);
  if (currentFilters.sort === 'price-high') products.sort((a, b) => b.price - a.price);

  if (countEl) countEl.textContent = `${products.length} item${products.length !== 1 ? 's' : ''} found`;

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1;">
        ${Icons.search}
        <h3>No items found</h3>
        <p>Try adjusting your filters or search terms</p>
      </div>`;
    return;
  }
  grid.innerHTML = products.map((p, i) => {
    const card = renderProductCard(p, { showFavorite: true, showActions: false }, userFavorites);
    return card.replace('class="product-card animate-in"', `class="product-card animate-in stagger-${Math.min(i + 1, 8)}"`);
  }).join('');
}

/* ==================== ADD / EDIT PRODUCT ==================== */
function handleImageSelect(e) {
  const files = Array.from(e.target.files);
  const remainingSlots = 5 - uploadedImages.length;
  if (files.length > remainingSlots) showToast(`You can only add ${remainingSlots} more photo(s)`, 'error');
  files.slice(0, remainingSlots).forEach(file => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 800;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > MAX_SIZE) { height *= MAX_SIZE / width; width = MAX_SIZE; }
        } else {
          if (height > MAX_SIZE) { width *= MAX_SIZE / height; height = MAX_SIZE; }
        }
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        uploadedImages.push(canvas.toDataURL('image/jpeg', 0.7));
        renderImagePreviews();
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
  e.target.value = '';
}

function renderImagePreviews() {
  const container = document.getElementById('image-preview-container');
  const uploadZone = document.getElementById('upload-zone');
  if (!container) return;
  container.innerHTML = uploadedImages.map((img, index) => `
    <div class="preview-item">
      <img src="${safeImageSrc(img)}" alt="Preview">
      <button type="button" class="remove-img" onclick="removeImage(${index})">&times;</button>
    </div>
  `).join('');
  if (uploadZone) uploadZone.style.display = uploadedImages.length >= 5 ? 'none' : 'flex';
}

function removeImage(index) {
  uploadedImages.splice(index, 1);
  renderImagePreviews();
}

function updateCharCounter(el) {
  const counter = document.getElementById('desc-counter');
  if (counter) {
    const len = el.value.length;
    counter.textContent = `${len} / 200`;
    counter.style.color = len >= 200 ? 'var(--danger)' : 'var(--text-muted)';
  }
}

function openAddModal() {
  if (!Auth.isLoggedIn()) { showToast('Please sign in to add listings', 'error'); return; }
  editingProductId = null;
  uploadedImages = [];
  const modal = document.getElementById('product-modal');
  const form = document.getElementById('product-form');
  document.getElementById('modal-title').textContent = 'Add New Listing';
  document.getElementById('modal-submit-btn').textContent = 'Publish Listing';
  form.reset();
  renderImagePreviews();
  updateCharCounter(document.getElementById('prod-description'));
  modal.classList.add('active');
  document.body.classList.add('modal-open');
}

async function openEditModal(productId) {
  try {
    const snap = await db.collection('products').doc(productId).get();
    if (!snap.exists) return;
    const product = { id: snap.id, ...snap.data() };
    editingProductId = productId;
    uploadedImages = product.images || [];
    const modal = document.getElementById('product-modal');
    document.getElementById('modal-title').textContent = 'Edit Listing';
    document.getElementById('modal-submit-btn').textContent = 'Save Changes';
    document.getElementById('prod-title').value = product.title;
    const descEl = document.getElementById('prod-description');
    descEl.value = product.description;
    updateCharCounter(descEl);
    document.getElementById('prod-contact').value = product.contact || '';
    document.getElementById('prod-price').value = product.price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    document.getElementById('prod-category').value = product.category;
    document.getElementById('prod-condition').value = product.condition;
    renderImagePreviews();
    modal.classList.add('active');
    document.body.classList.add('modal-open');
  } catch(e) { console.error('openEditModal:', e); }
}
window.openEditModal = openEditModal;

function closeModal() {
  const modal = document.getElementById('product-modal');
  if (modal) modal.classList.remove('active');
  document.body.classList.remove('modal-open');
  editingProductId = null;
  uploadedImages = [];
}

function formatPriceInput(input) {
  let value = input.value.replace(/\D/g, '');
  if (parseInt(value) > 999999) value = '999999';
  input.value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

async function handleProductSubmit(e) {
  e.preventDefault();
  const user = Auth.getUser();
  if (!user) { showToast('Please sign in', 'error'); return; }

  const title       = document.getElementById('prod-title').value.trim();
  const description = document.getElementById('prod-description').value.trim();
  const contact     = document.getElementById('prod-contact').value.trim();
  const category    = document.getElementById('prod-category').value;
  const condition   = document.getElementById('prod-condition').value;
  const priceRaw    = document.getElementById('prod-price').value.replace(/\s/g, '');
  const price       = parseFloat(priceRaw);

  if (!title || !description || isNaN(price) || price <= 0) {
    showToast('Please fill in all fields correctly', 'error');
    return;
  }

  const colors = {
    Electronics: ['#1a1a2e', '#16213e'],
    Books:       ['#2d4a3e', '#1a3a2a'],
    Stationery:  ['#4a3728', '#3d2b1f'],
    Clothing:    ['#2e1a2e', '#3e1635'],
    Other:       ['#1a2e3e', '#162e3e'],
  };

  const btn = document.getElementById('modal-submit-btn');
  btn.disabled = true;
  btn.textContent = 'Saving...';

  try {
    if (editingProductId) {
      await DB.updateProduct(editingProductId, {
        title, description, price, category, condition,
        contact, images: uploadedImages, color: colors[category]
      });
      showToast('Listing updated successfully!', 'success');
    } else {
      const newProduct = {
        title, description, price, category, condition,
        contact,
        sellerId:   user.uid,
        sellerName: `${user.firstName} ${user.lastName}`,
        images:     uploadedImages,
        color:      colors[category]
      };
      await DB.addProduct(newProduct);
      showToast('Listing published!', 'success');
    }
    closeModal();
    renderProducts();
  } catch(err) {
    showToast('Failed to save. Try again.', 'error');
    console.error('handleProductSubmit:', err);
    btn.disabled = false;
    btn.textContent = editingProductId ? 'Save Changes' : 'Publish Listing';
  }
}

document.addEventListener('click', (e) => {
  if (e.target.id === 'product-modal') closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});