// HOME.JS — Homepage logic
document.addEventListener('DOMContentLoaded', async () => {
    await loadFeaturedListings();
    await loadNeighborhoods();
    await loadBlogTeaser();
    animateStats();
    refreshFadeAnimations();
});

async function loadFeaturedListings() {
    const props = await fetchJSON('data/properties.json');
    const featured = props.filter(p => p.featured);
    const grid = document.getElementById('featured-grid');
    if (grid) grid.innerHTML = featured.map(p => createPropertyCard(p)).join('');
}

async function loadNeighborhoods() {
    const neighborhoods = await fetchJSON('data/neighborhoods.json');
    const grid = document.getElementById('neighborhood-grid');
    if (!grid) return;
    grid.innerHTML = neighborhoods.map(n => `
    <a href="neighborhood.html?id=${n.id}" class="neighborhood-card" style="text-decoration:none">
      <img src="${n.image}" alt="${n.name}" loading="lazy">
      <div class="overlay">
        <h3>${n.name}</h3>
        <p>${n.propertyStats.avgPrice} avg · ${n.propertyStats.rentalYield} yield</p>
      </div>
    </a>
  `).join('');
}

async function loadBlogTeaser() {
    const posts = await fetchJSON('data/blog.json');
    const grid = document.getElementById('blog-teaser-grid');
    if (!grid) return;
    grid.innerHTML = posts.slice(0, 3).map(post => `
    <div class="blog-card fade-in">
      <img class="blog-card-img" src="${post.image}" alt="${post.title}" loading="lazy">
      <div class="blog-card-body">
        <div class="blog-card-meta">
          <span class="blog-card-category">${post.category}</span>
          <span>${post.readTime}</span>
          <span>${new Date(post.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
        <h3><a href="blog-post.html?id=${post.id}">${post.title}</a></h3>
        <p class="blog-card-excerpt">${post.excerpt}</p>
      </div>
    </div>
  `).join('');
}

function animateStats() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.querySelectorAll('[data-count]').forEach(el => {
                    animateCounter(el, parseInt(el.dataset.count));
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    const statsGrid = document.getElementById('stats-grid');
    if (statsGrid) observer.observe(statsGrid);
}

function setSearchType(btn, type) {
    document.querySelectorAll('.search-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
}

function heroSearch(e) {
    e.preventDefault();
    const location = document.getElementById('hero-location').value;
    const type = document.getElementById('hero-type').value;
    const price = document.getElementById('hero-price').value;
    const params = new URLSearchParams();
    if (location) params.set('location', location);
    if (type) params.set('type', type);
    if (price) params.set('price', price);
    window.location.href = `listings.html?${params.toString()}`;
}
