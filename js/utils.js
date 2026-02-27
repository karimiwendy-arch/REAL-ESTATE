// ============================================
// UTILS.JS — Form Validation, Helpers
// ============================================

function validateForm(formEl) {
    let valid = true;
    const required = formEl.querySelectorAll('[required]');
    required.forEach(input => {
        if (!input.value.trim()) {
            input.style.borderColor = 'var(--danger)';
            valid = false;
        } else {
            input.style.borderColor = 'var(--border)';
        }
        if (input.type === 'email' && input.value && !isValidEmail(input.value)) {
            input.style.borderColor = 'var(--danger)';
            valid = false;
        }
    });
    return valid;
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showFormMessage(containerId, type, message) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.className = `form-message ${type}`;
    el.textContent = message;
    el.style.display = 'block';
    if (type === 'success') setTimeout(() => { el.style.display = 'none'; }, 5000);
}

function handleContactForm(e, messageContainerId) {
    e.preventDefault();
    if (!validateForm(e.target)) {
        showFormMessage(messageContainerId, 'error', 'Please fill in all required fields correctly.');
        return;
    }
    showFormMessage(messageContainerId, 'success', 'Thank you! Your message has been sent. We\'ll get back to you within 24 hours.');
    e.target.reset();
}

function getQueryParam(key) {
    return new URLSearchParams(window.location.search).get(key);
}

async function fetchJSON(url) {
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('Failed to fetch');
        return await res.json();
    } catch (e) {
        console.error(`Error loading ${url}:`, e);
        return [];
    }
}

function createPropertyCard(property) {
    const isFav = getFavorites().includes(property.id);
    return `
    <div class="card property-card fade-in" onclick="window.location.href='property.html?id=${property.id}'">
      <div class="card-img-wrapper">
        <img class="card-img" src="${property.images[0]}" alt="${property.title}" loading="lazy">
        <span class="card-badge ${property.status === 'Pending' ? 'pending' : property.status === 'Sold' ? 'sold' : ''}">${property.status}</span>
        <button class="card-favorite ${isFav ? 'active' : ''}" onclick="event.stopPropagation();toggleFavorite('${property.id}',this)" aria-label="Save to favorites">
          ${isFav ? '❤️' : '🤍'}
        </button>
      </div>
      <div class="card-body">
        <div class="card-type">${property.type}</div>
        <div class="card-price">KES ${formatPrice(property.price)}</div>
        <div class="card-address">📍 ${property.address}</div>
        <div class="card-specs">
          ${property.beds ? `<div class="card-spec"><strong>${property.beds}</strong> Beds</div>` : ''}
          ${property.baths ? `<div class="card-spec"><strong>${property.baths}</strong> Baths</div>` : ''}
          <div class="card-spec"><strong>${formatPrice(property.sqft)}</strong> sqft</div>
        </div>
      </div>
    </div>
  `;
}

// Favorites
function getFavorites() {
    return JSON.parse(localStorage.getItem('ppk_favorites') || '[]');
}

function toggleFavorite(id, btn) {
    let favs = getFavorites();
    if (favs.includes(id)) {
        favs = favs.filter(f => f !== id);
        if (btn) { btn.classList.remove('active'); btn.innerHTML = '🤍'; }
    } else {
        favs.push(id);
        if (btn) { btn.classList.add('active'); btn.innerHTML = '❤️'; }
    }
    localStorage.setItem('ppk_favorites', JSON.stringify(favs));
}

// Re-run fade animations for dynamically added content
function refreshFadeAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.fade-in:not(.visible)').forEach(el => observer.observe(el));
}

// Animated counter
function animateCounter(el, target, duration = 2000) {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
        start += step;
        if (start >= target) { el.textContent = target.toLocaleString(); clearInterval(timer); }
        else el.textContent = Math.floor(start).toLocaleString();
    }, 16);
}
