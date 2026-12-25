# Campus-Trade
Web based student marketplace
[index.html](https://github.com/user-attachments/files/36851713/index.html)

<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta
      name="description"
      content="Campus Trade - The student marketplace for buying and selling new and used items on campus. Meet locally, trade safely."
    />
    <title>Campus Trade - Student Marketplace</title>
    <link rel="stylesheet" href="css/base.css" />
    <link rel="stylesheet" href="css/components.css" />
    <link rel="stylesheet" href="css/pages.css" />
  </head>
  <body>
    <!-- Navbar -->
    <nav class="navbar" id="main-navbar">
      <div class="container">
        <a href="index.html" class="navbar-brand">
          Campus<span class="brand-accent">Trade</span>
        </a>
        <div class="navbar-nav">
          <a href="index.html" class="active">Home</a>
          <a href="marketplace.html">Marketplace</a>
        </div>
        <div class="navbar-actions">
          <a href="login.html" class="btn btn-primary btn-sm" id="login-btn"
            >Sign In</a
          >
        </div>
      </div>
    </nav>

    <!-- Hero -->
    <section class="hero" id="hero-section">
      <div class="hero-content">
        <div class="hero-badge">
          <span class="dot"></span>
          Campus marketplace for students
        </div>
        <h1>Trade Smart.<br />Meet <span class="accent">Local</span>.</h1>
        <p class="hero-subtitle">
          Buy and sell textbooks, electronics, clothing, and more with fellow
          students. No online payments — just real meetups on campus.
        </p>
        <div class="hero-actions">
          <a href="marketplace.html" class="btn btn-primary btn-lg">
            Browse Marketplace
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </a>
        </div>
        <div class="hero-stats">
          <div class="hero-stat">
            <div class="hero-stat-value" id="stat-products">12</div>
            <div class="hero-stat-label">Active Listings</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-value">3</div>
            <div class="hero-stat-label">Active Students</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-value">5</div>
            <div class="hero-stat-label">Categories</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Categories -->
    <section class="categories-section" id="categories-section">
      <div class="container">
        <div class="section-header">
          <h2>Browse by Category</h2>
          <p>Find exactly what you need across campus</p>
        </div>
        <div class="categories-grid" id="categories-grid">
          <a
            href="marketplace.html?category=Electronics"
            class="category-card animate-in stagger-1"
          >
            <div class="category-card-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <path d="M2 17h20M6 21h12" />
              </svg>
            </div>
            <h3>Electronics</h3>
            <p>Laptops, phones, gadgets</p>
          </a>
          <a
            href="marketplace.html?category=Books"
            class="category-card animate-in stagger-2"
          >
            <div class="category-card-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path
                  d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
                />
              </svg>
            </div>
            <h3>Books</h3>
            <p>Textbooks, novels, guides</p>
          </a>
          <a
            href="marketplace.html?category=Stationery"
            class="category-card animate-in stagger-3"
          >
            <div class="category-card-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M12 20h9" />
                <path
                  d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"
                />
              </svg>
            </div>
            <h3>Stationery</h3>
            <p>Notebooks, pens, supplies</p>
          </a>
          <a
            href="marketplace.html?category=Clothing"
            class="category-card animate-in stagger-4"
          >
            <div class="category-card-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path
                  d="M20.38 3.46 16 2 12 5 8 2 3.62 3.46a2 2 0 0 0-1.34 1.4l-.38 1.52A2 2 0 0 0 3.85 8.6L6 10v11a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V10l2.15-1.4a2 2 0 0 0 .95-2.22l-.38-1.52a2 2 0 0 0-1.34-1.4z"
                />
              </svg>
            </div>
            <h3>Clothing</h3>
            <p>Hoodies, shoes, apparel</p>
          </a>
          <a
            href="marketplace.html?category=Other"
            class="category-card animate-in stagger-5"
          >
            <div class="category-card-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="m7.5 4.27 9 5.15" />
                <path
                  d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
                />
                <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
              </svg>
            </div>
            <h3>Other</h3>
            <p>Bags, lamps, accessories</p>
          </a>
        </div>
      </div>
    </section>

    <!-- How It Works -->
    <section class="how-section" id="how-section">
      <div class="container">
        <div class="section-header">
          <h2>How It Works</h2>
          <p>Three simple steps to start trading</p>
        </div>
        <div class="how-grid">
          <div class="how-card animate-in stagger-1">
            <div class="how-card-number">1</div>
            <h3>List Your Item</h3>
            <p>
              Take a photo, set your price, and publish your listing in seconds.
              It's completely free.
            </p>
          </div>
          <div class="how-card animate-in stagger-2">
            <div class="how-card-number">2</div>
            <h3>Connect</h3>
            <p>
              Browse items from students on your campus. Find what you need and
              reach out to the seller.
            </p>
            <div style="margin-top: 16px;">
              <a href="guide.html" class="btn btn-primary btn-sm">How to use</a>
            </div>
          </div>
          <div class="how-card animate-in stagger-3">
            <div class="how-card-number">3</div>
            <h3>Meet & Trade</h3>
            <p>
              Meet up on campus, inspect the item, and pay in person. Safe,
              simple, no hidden fees.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Products -->
    <section class="featured-section">
      <div class="container">
        <div class="section-header">
          <h2>Featured Products</h2>
          <p>Latest deals from your fellow students</p>
        </div>
        <div class="products-grid" id="featured-products-grid">
          <!-- Products will be injected here -->
        </div>
        <div style="text-align: center; margin-top: 40px">
          <a href="marketplace.html" class="btn btn-primary"
            >View All Products</a
          >
        </div>
      </div>
    </section>

    <!-- Support / Telegram Section -->
    <section class="support-section" style="padding: 60px 20px; background: var(--bg-card); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); text-align: center;">
      <div class="container animate-in">
        <div style="display: flex; justify-content: center; margin-bottom: 24px;">
          <div style="width: 64px; height: 64px; background: rgba(0, 136, 204, 0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #0088cc;">
            <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.21-1.12-.32-1.08-.68.02-.19.29-.38.81-.59 3.17-1.38 5.28-2.29 6.33-2.73 3.01-1.26 3.64-1.48 4.05-1.49.09 0 .29.02.4.11.09.08.12.2.14.31.02.09.02.21.01.28z"/>
            </svg>
          </div>
        </div>
        <h2 style="font-size: 2rem; margin-bottom: 16px; font-family: 'Sora', sans-serif;">Need Help or Found a Bug?</h2>
        <p style="color: var(--text-secondary); max-width: 500px; margin: 0 auto 32px; font-size: 1.1rem; line-height: 1.6;">
          Let us know if you had any problems or bugs while using CampusTrade. Our support team is always here to help you out!
        </p>
        <a href="404.html" class="btn btn-primary btn-lg" style="background: #0088cc; color: white; display: inline-flex; align-items: center; gap: 8px;">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
          Contact Support on Telegram
        </a>
      </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
      <div class="container">
        <div class="brand">Campus<span class="brand-accent">Trade</span></div>
        <p>The student marketplace. Trade smart, meet local.</p>
      </div>
    </footer>

    <script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js"></script>
    <script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-firestore.js"></script>
    <script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-auth.js"></script>
    <script src="js/firebase-config.js"></script>
    <script src="js/app.js"></script>
    <script>
      document.addEventListener("DOMContentLoaded", async () => {
        try {
          const products = await DB.getProducts();

          // Update stats
          const el = document.getElementById("stat-products");
          if (el) el.textContent = products.length;

          // Render featured products
          const grid = document.getElementById("featured-products-grid");
          if (grid) {
            const featured = products.slice(0, 4);
            if (featured.length > 0) {
              grid.innerHTML = featured.map((p) => renderProductCard(p, {showFavorite: false, showActions: false}, [])).join("");
            } else {
              grid.innerHTML =
                '<p style="text-align:center; grid-column:1/-1; opacity:0.5;">No products available yet.</p>';
            }
          }
        } catch (e) {
          console.error("Error loading products on home page:", e);
        }
      });
    </script>
  </body>
</html>
