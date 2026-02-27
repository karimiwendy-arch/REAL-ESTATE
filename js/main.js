// ============================================
// MAIN.JS — Shared Header, Footer, Search, Nav
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  injectHeader();
  injectFooter();
  injectSearchModal();
  setupScrollHeader();
  setupMobileNav();
  setupFadeAnimations();
  setActiveNav();
});

// ---------- HEADER ----------
function injectHeader() {
  const header = document.createElement('header');
  header.id = 'site-header';
  header.setAttribute('role', 'banner');
  header.innerHTML = `
    <div class="header-inner">
      <a href="index.html" class="logo" aria-label="Karimi Properties Kenya Home">
        <div class="logo-icon">🏠</div>
        <span>Karimi<span style="color:var(--accent)">Properties</span></span>
      </a>
      <nav class="nav-links" role="navigation" aria-label="Main Navigation">
        <a href="index.html" data-page="index">Home</a>
        <a href="listings.html?type=buy" data-page="listings">Buy</a>
        <a href="listings.html?type=sell" data-page="sell">Sell</a>
        <a href="listings.html?type=rent" data-page="rent">Rent</a>
        <a href="neighborhoods.html" data-page="neighborhoods">Neighborhoods</a>
        <a href="blog.html" data-page="blog">Blog</a>
        <a href="agents.html" data-page="agents">Agents</a>
        <a href="contact.html" class="nav-cta" data-page="contact">Contact Us</a>
      </nav>
      <div class="header-actions">
        <button class="header-search-btn" onclick="openSearchModal()" aria-label="Search Properties">
          🔍
        </button>
        <button class="hamburger" onclick="toggleMobileNav()" aria-label="Toggle Menu" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
  `;
  document.body.prepend(header);

  // Mobile nav
  const mobileNav = document.createElement('div');
  mobileNav.className = 'mobile-nav';
  mobileNav.id = 'mobile-nav';
  mobileNav.innerHTML = `
    <a href="index.html" onclick="closeMobileNav()">Home</a>
    <a href="listings.html?type=buy" onclick="closeMobileNav()">Buy</a>
    <a href="listings.html?type=sell" onclick="closeMobileNav()">Sell</a>
    <a href="listings.html?type=rent" onclick="closeMobileNav()">Rent</a>
    <a href="neighborhoods.html" onclick="closeMobileNav()">Neighborhoods</a>
    <a href="blog.html" onclick="closeMobileNav()">Blog</a>
    <a href="agents.html" onclick="closeMobileNav()">Agents</a>
    <a href="contact.html" onclick="closeMobileNav()">Contact Us</a>
  `;
  document.body.prepend(mobileNav);
}

// ---------- FOOTER ----------
function injectFooter() {
  const footer = document.createElement('footer');
  footer.id = 'site-footer';
  footer.setAttribute('role', 'contentinfo');
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="index.html" class="logo" style="color:#fff;margin-bottom:var(--space-md)">
            <div class="logo-icon">🏠</div>
            <span>Karimi<span style="color:var(--accent)">Properties</span></span>
          </a>
          <p>Your trusted partner in finding the perfect property in Kenya. With over 15 years of experience, we've helped thousands of families find their dream homes.</p>
          <div class="footer-social">
            <a href="#" aria-label="Facebook">f</a>
            <a href="#" aria-label="Twitter">𝕏</a>
            <a href="#" aria-label="Instagram">📷</a>
            <a href="#" aria-label="LinkedIn">in</a>
          </div>
        </div>
        <div class="footer-col">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="listings.html?type=buy">Buy Property</a></li>
            <li><a href="listings.html?type=rent">Rent Property</a></li>
            <li><a href="listings.html?type=sell">Sell Property</a></li>
            <li><a href="agents.html">Our Agents</a></li>
            <li><a href="about.html">About Us</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Resources</h4>
          <ul>
            <li><a href="blog.html">Blog & News</a></li>
            <li><a href="neighborhoods.html">Neighborhood Guides</a></li>
            <li><a href="contact.html">Contact Us</a></li>
            <li><a href="privacy.html">Privacy Policy</a></li>
            <li><a href="terms.html">Terms of Service</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Newsletter</h4>
          <p style="font-size:var(--fs-sm);margin-bottom:var(--space-md)">Get the latest listings and market updates delivered to your inbox.</p>
          <div class="footer-newsletter">
            <form class="newsletter-form" onsubmit="handleNewsletter(event)">
              <input type="email" placeholder="Your email" required aria-label="Email for newsletter">
              <button type="submit">Subscribe</button>
            </form>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; 2026 Karimi Properties Kenya. All rights reserved.</p>
        <div>
          <a href="privacy.html">Privacy</a> &nbsp;|&nbsp;
          <a href="terms.html">Terms</a>
        </div>
      </div>
    </div>
  `;
  document.body.append(footer);
}

// ---------- SEARCH MODAL ----------
function injectSearchModal() {
  const modal = document.createElement('div');
  modal.className = 'search-modal';
  modal.id = 'search-modal';
  modal.onclick = (e) => { if (e.target === modal) closeSearchModal(); };
  modal.innerHTML = `
    <div class="search-modal-inner">
      <input type="text" id="global-search-input" placeholder="Search properties, neighborhoods..." 
             oninput="handleGlobalSearch(this.value)" autocomplete="off" aria-label="Search properties">
      <div class="search-results-dropdown" id="search-results"></div>
    </div>
  `;
  document.body.append(modal);
}

function openSearchModal() {
  document.getElementById('search-modal').classList.add('open');
  setTimeout(() => document.getElementById('global-search-input').focus(), 100);
  document.body.style.overflow = 'hidden';
}

function closeSearchModal() {
  document.getElementById('search-modal').classList.remove('open');
  document.body.style.overflow = '';
}

async function handleGlobalSearch(query) {
  const container = document.getElementById('search-results');
  if (query.length < 2) { container.innerHTML = ''; return; }
  try {
    const res = await fetch('data/properties.json');
    const properties = await res.json();
    const results = properties.filter(p =>
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.address.toLowerCase().includes(query.toLowerCase()) ||
      p.type.toLowerCase().includes(query.toLowerCase())
    );
    container.innerHTML = results.length ? results.map(p => `
      <a href="property.html?id=${p.id}" class="search-result-item" style="text-decoration:none;color:var(--text)">
        <img src="${p.images[0]}" alt="${p.title}" loading="lazy">
        <div>
          <strong>${p.title}</strong>
          <p style="font-size:var(--fs-sm);color:var(--text-muted)">${p.address} — KES ${formatPrice(p.price)}</p>
        </div>
      </a>
    `).join('') : '<p style="padding:var(--space-md);color:var(--text-muted)">No properties found.</p>';
  } catch (e) { container.innerHTML = ''; }
}

// ---------- SCROLL HEADER ----------
function setupScrollHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;
  const check = () => header.classList.toggle('scrolled', window.scrollY > 50);
  window.addEventListener('scroll', check, { passive: true });
  check();
}

// ---------- MOBILE NAV ----------
function toggleMobileNav() {
  const nav = document.getElementById('mobile-nav');
  const btn = document.querySelector('.hamburger');
  nav.classList.toggle('open');
  btn.classList.toggle('active');
  btn.setAttribute('aria-expanded', nav.classList.contains('open'));
  document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
}

function closeMobileNav() {
  const nav = document.getElementById('mobile-nav');
  const btn = document.querySelector('.hamburger');
  if (nav) nav.classList.remove('open');
  if (btn) { btn.classList.remove('active'); btn.setAttribute('aria-expanded', 'false'); }
  document.body.style.overflow = '';
}

function setupMobileNav() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeMobileNav(); closeSearchModal(); }
  });
}

// ---------- ACTIVE NAV ----------
function setActiveNav() {
  const page = location.pathname.split('/').pop().replace('.html', '') || 'index';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.dataset.page === page) a.classList.add('active');
  });
}

// ---------- FADE ANIMATIONS ----------
function setupFadeAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

// ---------- BREADCRUMBS ----------
function renderBreadcrumbs(container, items) {
  const el = document.querySelector(container);
  if (!el) return;
  el.className = 'breadcrumbs';
  el.innerHTML = items.map((item, i) => {
    if (i === items.length - 1) return `<span style="color:var(--text)">${item.label}</span>`;
    return `<a href="${item.url}">${item.label}</a><span>›</span>`;
  }).join('');
}

// ---------- FORMAT HELPERS ----------
function formatPrice(price) {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function handleNewsletter(e) {
  e.preventDefault();
  const input = e.target.querySelector('input');
  input.value = '';
  alert('Thank you for subscribing! You\'ll receive our latest updates soon.');
}
