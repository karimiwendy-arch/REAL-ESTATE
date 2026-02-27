// NEIGHBORHOODS.JS
document.addEventListener('DOMContentLoaded', async () => {
    const neighborhoods = await fetchJSON('data/neighborhoods.json');
    const id = getQueryParam('id');
    if (id) {
        renderNeighborhoodDetail(neighborhoods, id);
    } else {
        renderNeighborhoodsList(neighborhoods);
    }
    refreshFadeAnimations();
});

function renderNeighborhoodsList(neighborhoods) {
    renderBreadcrumbs('#breadcrumbs-container', [
        { label: 'Home', url: 'index.html' },
        { label: 'Neighborhoods', url: '#' }
    ]);
    const grid = document.getElementById('neighborhoods-grid');
    if (!grid) return;
    grid.innerHTML = neighborhoods.map(n => `
    <a href="neighborhood.html?id=${n.id}" class="neighborhood-card fade-in" style="height:350px;text-decoration:none">
      <img src="${n.image}" alt="${n.name}" loading="lazy">
      <div class="overlay">
        <h3 style="font-size:var(--fs-xl)">${n.name}</h3>
        <p>${n.city} · ${n.propertyStats.avgPrice} avg · ${n.propertyStats.rentalYield} yield</p>
      </div>
    </a>
  `).join('');
}

async function renderNeighborhoodDetail(neighborhoods, id) {
    const nbh = neighborhoods.find(n => n.id === id);
    if (!nbh) { window.location.href = 'neighborhoods.html'; return; }
    document.title = `${nbh.name} — Neighborhood Guide — Prime Properties Kenya`;
    renderBreadcrumbs('#breadcrumbs-container', [
        { label: 'Home', url: 'index.html' },
        { label: 'Neighborhoods', url: 'neighborhoods.html' },
        { label: nbh.name, url: '#' }
    ]);
    document.getElementById('nbh-name').textContent = nbh.name;
    document.getElementById('nbh-city').textContent = nbh.city;
    document.getElementById('nbh-overview').textContent = nbh.overview;
    document.getElementById('nbh-avg-price').textContent = nbh.propertyStats.avgPrice;
    document.getElementById('nbh-growth').textContent = nbh.propertyStats.priceGrowth;
    document.getElementById('nbh-yield').textContent = nbh.propertyStats.rentalYield;
    document.getElementById('nbh-demographics').innerHTML = `
    <div style="display:flex;gap:var(--space-xl);flex-wrap:wrap">
      <div><strong>Population:</strong> ${nbh.demographics.population}</div>
      <div><strong>Avg Age:</strong> ${nbh.demographics.avgAge}</div>
      <div><strong>Avg Income:</strong> ${nbh.demographics.avgIncome}</div>
    </div>
  `;
    document.getElementById('nbh-schools').innerHTML = nbh.schools.map(s => `<div class="amenity-tag">${s}</div>`).join('');
    document.getElementById('nbh-parks').innerHTML = nbh.parks.map(p => `<div class="amenity-tag">${p}</div>`).join('');
    // Map
    if (nbh.coordinates) {
        const map = L.map('nbh-map').setView(nbh.coordinates, 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap'
        }).addTo(map);
        L.marker(nbh.coordinates).addTo(map).bindPopup(`<strong>${nbh.name}</strong>`).openPopup();
    }
    // Featured listings
    const properties = await fetchJSON('data/properties.json');
    const listings = properties.filter(p => nbh.featuredListings.includes(p.id));
    document.getElementById('nbh-listings').innerHTML = listings.map(p => createPropertyCard(p)).join('');
}
