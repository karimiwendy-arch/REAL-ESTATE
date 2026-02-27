// AGENTS.JS — Agent Grid + Individual Profile
document.addEventListener('DOMContentLoaded', async () => {
    const agents = await fetchJSON('data/agents.json');
    const id = getQueryParam('id');
    if (id) {
        renderAgentProfile(agents, id);
    } else {
        renderAgentsGrid(agents);
    }
    refreshFadeAnimations();
});

function renderAgentsGrid(agents) {
    renderBreadcrumbs('#breadcrumbs-container', [
        { label: 'Home', url: 'index.html' },
        { label: 'Agents', url: '#' }
    ]);
    const grid = document.getElementById('agents-grid');
    if (!grid) return;
    grid.innerHTML = agents.map(a => `
    <div class="agent-card fade-in">
      <img class="agent-card-img" src="${a.photo}" alt="${a.name}" loading="lazy">
      <div class="agent-card-body">
        <h3>${a.name}</h3>
        <div class="title">${a.title}</div>
        <div class="specialties">${a.specialties.map(s => `<span class="specialty-tag">${s}</span>`).join('')}</div>
        <div class="agent-card-actions">
          <a href="agent.html?id=${a.id}" class="btn btn-sm btn-primary">View Profile</a>
          <a href="tel:${a.phone}" class="btn btn-sm btn-secondary">Call</a>
        </div>
      </div>
    </div>
  `).join('');
}

async function renderAgentProfile(agents, id) {
    const agent = agents.find(a => a.id === id);
    if (!agent) { window.location.href = 'agents.html'; return; }
    document.title = `${agent.name} — Prime Properties Kenya`;
    renderBreadcrumbs('#breadcrumbs-container', [
        { label: 'Home', url: 'index.html' },
        { label: 'Agents', url: 'agents.html' },
        { label: agent.name, url: '#' }
    ]);
    const $ = (sel) => document.getElementById(sel);
    $('agent-page-name').textContent = agent.name;
    $('agent-page-title').textContent = agent.title;
    $('agent-page-photo').src = agent.photo;
    $('agent-page-photo').alt = agent.name;
    $('agent-detail-name').textContent = agent.name;
    $('agent-detail-title').textContent = agent.title;
    $('agent-detail-bio').textContent = agent.bio;
    $('agent-detail-specialties').innerHTML = agent.specialties.map(s => `<span class="specialty-tag">${s}</span>`).join('');
    $('agent-detail-contact').innerHTML = `
    <a href="tel:${agent.phone}" class="btn btn-primary">📞 ${agent.phone}</a>
    <a href="mailto:${agent.email}" class="btn btn-secondary">✉️ Email</a>
  `;
    // Listings
    const properties = await fetchJSON('data/properties.json');
    const listings = properties.filter(p => agent.listings.includes(p.id));
    $('agent-listings').innerHTML = listings.map(p => createPropertyCard(p)).join('');
    // Testimonials
    $('agent-testimonials').innerHTML = agent.testimonials.map(t => `
    <div class="testimonial-card">
      <p class="testimonial-text">${t.text}</p>
      <div class="testimonial-author">
        <div><h4>${t.author}</h4><p>${t.role}</p></div>
      </div>
    </div>
  `).join('');
}
