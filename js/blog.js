// BLOG.JS — Blog Listing + Single Post
document.addEventListener('DOMContentLoaded', async () => {
    const posts = await fetchJSON('data/blog.json');
    const id = getQueryParam('id');
    if (id) {
        renderBlogPost(posts, id);
    } else {
        renderBlogListing(posts);
    }
    refreshFadeAnimations();
});

function renderBlogListing(posts) {
    renderBreadcrumbs('#breadcrumbs-container', [
        { label: 'Home', url: 'index.html' },
        { label: 'Blog', url: '#' }
    ]);
    const categories = ['All', ...new Set(posts.map(p => p.category))];
    const filters = document.getElementById('blog-filters');
    if (filters) {
        filters.innerHTML = categories.map((c, i) =>
            `<button class="tab-btn ${i === 0 ? 'active' : ''}" onclick="filterBlog('${c}',this)">${c}</button>`
        ).join('');
    }
    window._allPosts = posts;
    renderBlogGrid(posts);
}

function renderBlogGrid(posts) {
    const grid = document.getElementById('blog-grid');
    if (!grid) return;
    grid.innerHTML = posts.map(post => `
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
    refreshFadeAnimations();
}

function filterBlog(category, btn) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filtered = category === 'All' ? window._allPosts : window._allPosts.filter(p => p.category === category);
    renderBlogGrid(filtered);
}

function renderBlogPost(posts, id) {
    const post = posts.find(p => p.id === id);
    if (!post) { window.location.href = 'blog.html'; return; }
    document.title = `${post.title} — Prime Properties Kenya`;
    renderBreadcrumbs('#breadcrumbs-container', [
        { label: 'Home', url: 'index.html' },
        { label: 'Blog', url: 'blog.html' },
        { label: post.title, url: '#' }
    ]);
    document.getElementById('post-title').textContent = post.title;
    document.getElementById('post-meta-hero').textContent = `${post.author} · ${post.readTime} · ${new Date(post.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`;
    const content = document.getElementById('post-content');
    content.innerHTML = `
    <img class="blog-post-hero-img" src="${post.image}" alt="${post.title}">
    <div class="blog-post-meta">
      <span class="blog-card-category">${post.category}</span>
      <span>By ${post.author}</span>
      <span>${post.readTime}</span>
    </div>
    ${post.content.split('\n\n').map(p => {
        if (p.startsWith('##')) return `<h2>${p.replace('## ', '')}</h2>`;
        if (p.startsWith('- ')) return `<ul style="list-style:disc;padding-left:var(--space-xl);margin-bottom:var(--space-lg)">${p.split('\n').map(li => `<li style="margin-bottom:var(--space-sm);line-height:1.7">${li.replace('- ', '')}</li>`).join('')}</ul>`;
        if (p.match(/^\d\./)) return `<ol style="list-style:decimal;padding-left:var(--space-xl);margin-bottom:var(--space-lg)">${p.split('\n').map(li => `<li style="margin-bottom:var(--space-sm);line-height:1.7">${li.replace(/^\d+\.\s*/, '')}</li>`).join('')}</ol>`;
        return `<p>${p.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</p>`;
    }).join('')}
    <div class="share-buttons">
      <a href="#" class="share-btn twitter" onclick="event.preventDefault()">𝕏 Tweet</a>
      <a href="#" class="share-btn facebook" onclick="event.preventDefault()">f Share</a>
      <a href="#" class="share-btn whatsapp" onclick="event.preventDefault()">💬 WhatsApp</a>
    </div>
  `;
    // Related posts
    const related = posts.filter(p => p.id !== id && p.category === post.category).slice(0, 3);
    const relatedGrid = document.getElementById('related-posts');
    if (relatedGrid && related.length) {
        relatedGrid.innerHTML = related.map(p => `
      <div class="blog-card fade-in">
        <img class="blog-card-img" src="${p.image}" alt="${p.title}" loading="lazy">
        <div class="blog-card-body">
          <div class="blog-card-meta"><span class="blog-card-category">${p.category}</span><span>${p.readTime}</span></div>
          <h3><a href="blog-post.html?id=${p.id}">${p.title}</a></h3>
          <p class="blog-card-excerpt">${p.excerpt}</p>
        </div>
      </div>
    `).join('');
    }
}
