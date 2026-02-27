// PROPERTY.JS — Single Property Detail
document.addEventListener('DOMContentLoaded', async () => {
    const id = getQueryParam('id');
    if (!id) { window.location.href = 'listings.html'; return; }
    const properties = await fetchJSON('data/properties.json');
    const property = properties.find(p => p.id === id);
    if (!property) { window.location.href = 'listings.html'; return; }
    const agents = await fetchJSON('data/agents.json');
    const agent = agents.find(a => a.id === property.agentId);

    document.title = `${property.title} — Karimi Properties Kenya`;
    renderBreadcrumbs('#breadcrumbs-container', [
        { label: 'Home', url: 'index.html' },
        { label: 'Listings', url: 'listings.html' },
        { label: property.title, url: '#' }
    ]);
    renderGallery(property);
    renderDetails(property);
    renderSidebar(property);
    if (agent) renderAgentCard(agent);
    renderPropertyMap(property);
    renderSimilar(properties, property);
    document.getElementById('calc-price').value = property.price;
});

function renderGallery(p) {
    const mainImg = document.getElementById('gallery-main-img');
    mainImg.src = p.images[0]; mainImg.alt = p.title;
    const thumbs = document.getElementById('gallery-thumbs');
    thumbs.innerHTML = p.images.map((img, i) => `
    <div class="gallery-thumb ${i === 0 ? 'active' : ''}" onclick="changeGalleryImage('${img}',this)">
      <img src="${img}" alt="${p.title} photo ${i + 1}" loading="lazy">
    </div>
  `).join('');
}

function changeGalleryImage(src, el) {
    document.getElementById('gallery-main-img').src = src;
    document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
}

function renderDetails(p) {
    document.getElementById('property-title').textContent = p.title;
    document.getElementById('property-address').innerHTML = `📍 ${p.address}`;
    document.getElementById('property-desc').textContent = p.description;
    document.getElementById('amenities-grid').innerHTML = p.amenities.map(a => `<div class="amenity-tag">${a}</div>`).join('');
}

function renderSidebar(p) {
    document.getElementById('property-status-badge').innerHTML = `<span class="card-badge ${p.status === 'Pending' ? 'pending' : ''}" style="position:static">${p.status}</span>`;
    document.getElementById('sidebar-price').textContent = `KES ${formatPrice(p.price)}`;
    document.getElementById('sidebar-address').innerHTML = `📍 ${p.address}`;
    let specs = '';
    if (p.beds) specs += `<div class="spec-item"><span>Beds</span><strong>${p.beds}</strong></div>`;
    if (p.baths) specs += `<div class="spec-item"><span>Baths</span><strong>${p.baths}</strong></div>`;
    specs += `<div class="spec-item"><span>Sq Ft</span><strong>${formatPrice(p.sqft)}</strong></div>`;
    document.getElementById('sidebar-specs').innerHTML = specs;
}

function renderAgentCard(agent) {
    document.getElementById('agent-card').innerHTML = `
    <div class="agent-info">
      <img class="agent-photo" src="${agent.photo}" alt="${agent.name}">
      <div>
        <div class="agent-name">${agent.name}</div>
        <div class="agent-title">${agent.title}</div>
      </div>
    </div>
    <p style="font-size:var(--fs-sm);color:var(--text-light);margin-bottom:var(--space-md)">${agent.bio.substring(0, 150)}...</p>
    <div style="display:flex;gap:var(--space-sm)">
      <a href="tel:${agent.phone}" class="btn btn-sm btn-primary" style="flex:1">📞 Call</a>
      <a href="mailto:${agent.email}" class="btn btn-sm btn-secondary" style="flex:1">✉️ Email</a>
    </div>
    <a href="agent.html?id=${agent.id}" style="display:block;text-align:center;margin-top:var(--space-md);font-size:var(--fs-sm)">View Full Profile →</a>
  `;
}

function renderPropertyMap(p) {
    if (!p.coordinates || p.coordinates.length !== 2) return;
    const map = L.map('property-map').setView(p.coordinates, 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    L.marker(p.coordinates).addTo(map).bindPopup(`<strong>${p.title}</strong><br>${p.address}`).openPopup();
}

function renderSimilar(allProperties, current) {
    const similar = allProperties.filter(p => p.id !== current.id && p.type === current.type).slice(0, 3);
    const grid = document.getElementById('similar-grid');
    grid.innerHTML = similar.map(p => createPropertyCard(p)).join('');
    refreshFadeAnimations();
}

function calculateMortgage() {
    const price = parseFloat(document.getElementById('calc-price').value);
    const downPct = parseFloat(document.getElementById('calc-down').value) / 100;
    const rate = parseFloat(document.getElementById('calc-rate').value) / 100 / 12;
    const term = parseFloat(document.getElementById('calc-term').value) * 12;
    const loan = price * (1 - downPct);
    const monthly = loan * (rate * Math.pow(1 + rate, term)) / (Math.pow(1 + rate, term) - 1);
    document.getElementById('calc-monthly').textContent = `KES ${formatPrice(Math.round(monthly))}`;
    document.getElementById('calc-result').style.display = 'block';
}

function shareProperty() {
    if (navigator.share) {
        navigator.share({ title: document.title, url: window.location.href });
    } else {
        navigator.clipboard.writeText(window.location.href);
        alert('Link copied to clipboard!');
    }
}
