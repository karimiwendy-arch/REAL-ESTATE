// LISTINGS.JS — Search, Filters, Map, Pagination
let allProperties = [];
let filteredProperties = [];
let map = null;
let markers = [];
const PER_PAGE = 6;
let currentPage = 1;

document.addEventListener('DOMContentLoaded', async () => {
    allProperties = await fetchJSON('data/properties.json');
    renderBreadcrumbs('#breadcrumbs-container', [
        { label: 'Home', url: 'index.html' },
        { label: 'Listings', url: '#' }
    ]);
    prefillFromURL();
    applyFilters();
    initMap();
    refreshFadeAnimations();
});

function prefillFromURL() {
    const p = new URLSearchParams(location.search);
    if (p.get('type')) document.getElementById('filter-type').value = p.get('type') === 'buy' || p.get('type') === 'sell' || p.get('type') === 'rent' ? '' : p.get('type');
    if (p.get('location')) { } // future: location filter
    if (p.get('price')) {
        const [min, max] = p.get('price').split('-');
        if (min) document.getElementById('filter-min-price').value = min;
        if (max) document.getElementById('filter-max-price').value = max;
    }
}

function applyFilters() {
    const type = document.getElementById('filter-type').value;
    const minPrice = parseInt(document.getElementById('filter-min-price').value) || 0;
    const maxPrice = parseInt(document.getElementById('filter-max-price').value) || Infinity;
    const beds = document.getElementById('filter-beds').value;
    const sort = document.getElementById('filter-sort').value;

    filteredProperties = allProperties.filter(p => {
        if (type && p.type !== type) return false;
        if (p.price < minPrice) return false;
        if (p.price > maxPrice) return false;
        if (beds) {
            const b = beds === '5+' ? 5 : parseInt(beds);
            if (beds === '5+' ? p.beds < 5 : p.beds !== b) return false;
        }
        return true;
    });

    // Sort
    switch (sort) {
        case 'price-asc': filteredProperties.sort((a, b) => a.price - b.price); break;
        case 'price-desc': filteredProperties.sort((a, b) => b.price - a.price); break;
        case 'size': filteredProperties.sort((a, b) => b.sqft - a.sqft); break;
        default: break; // newest = default order
    }

    currentPage = 1;
    renderListings();
    updateMapMarkers();
}

function renderListings() {
    const grid = document.getElementById('listings-grid');
    const start = (currentPage - 1) * PER_PAGE;
    const pageItems = filteredProperties.slice(start, start + PER_PAGE);

    if (pageItems.length === 0) {
        grid.innerHTML = '<p style="text-align:center;padding:var(--space-3xl);color:var(--text-muted);grid-column:1/-1">No properties match your filters. Try adjusting your search criteria.</p>';
    } else {
        grid.innerHTML = pageItems.map(p => createPropertyCard(p)).join('');
    }
    renderPagination();
    refreshFadeAnimations();
}

function renderPagination() {
    const container = document.getElementById('pagination');
    const total = Math.ceil(filteredProperties.length / PER_PAGE);
    if (total <= 1) { container.innerHTML = ''; return; }
    let html = '';
    if (currentPage > 1) html += `<button onclick="goToPage(${currentPage - 1})">‹</button>`;
    for (let i = 1; i <= total; i++) {
        html += `<button class="${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
    }
    if (currentPage < total) html += `<button onclick="goToPage(${currentPage + 1})">›</button>`;
    container.innerHTML = html;
}

function goToPage(page) {
    currentPage = page;
    renderListings();
    window.scrollTo({ top: document.getElementById('listings-grid').offsetTop - 100, behavior: 'smooth' });
}

// MAP
function initMap() {
    map = L.map('listings-map').setView([-1.2864, 36.8172], 10);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    updateMapMarkers();
}

function updateMapMarkers() {
    if (!map) return;
    markers.forEach(m => map.removeLayer(m));
    markers = [];
    const bounds = [];
    filteredProperties.forEach(p => {
        if (p.coordinates && p.coordinates.length === 2) {
            const marker = L.marker(p.coordinates).addTo(map);
            marker.bindPopup(`
        <div style="min-width:200px">
          <img src="${p.images[0]}" style="width:100%;height:100px;object-fit:cover;border-radius:6px;margin-bottom:8px" alt="${p.title}">
          <strong style="font-size:14px">${p.title}</strong><br>
          <span style="color:#007BFF;font-weight:700">KES ${formatPrice(p.price)}</span><br>
          <a href="property.html?id=${p.id}" style="font-size:12px">View Details →</a>
        </div>
      `);
            markers.push(marker);
            bounds.push(p.coordinates);
        }
    });
    if (bounds.length > 1) map.fitBounds(bounds, { padding: [30, 30] });
    else if (bounds.length === 1) map.setView(bounds[0], 13);
}
