document.addEventListener('DOMContentLoaded', () => {
  // Determine if we are on the blog listing page or individual blog post page
  const blogListContainer = document.getElementById('blog-posts-grid');
  const blogPostContainer = document.getElementById('blog-post-content');

  if (blogListContainer) {
    initBlogList(blogListContainer);
  } else if (blogPostContainer) {
    initBlogPost(blogPostContainer);
  }
});

/* --- Blog List Page Logic --- */
function initBlogList(container) {
  const searchInput = document.getElementById('blog-search');
  const loadMoreBtn = document.getElementById('load-more-btn');
  const activeTagsContainer = document.getElementById('active-tags-filter');
  
  let allPosts = [];
  let filteredPosts = [];
  let postsToShow = 2; // Initial amount to show (configurable)
  let selectedTag = null;

  // Fetch posts from backend API
  fetch((window.API_BASE || '') + '/api/blogs')
    .then(response => {
      if (!response.ok) throw new Error('Error loading blog posts from API.');
      return response.json();
    })
    .then(data => {
      allPosts = data;
      filteredPosts = [...allPosts];
      
      renderPosts();
      renderTagFilters();
      
      // Hook search event
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          filterAndRender(e.target.value.trim());
        });
      }

      // Hook load more event
      if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
          postsToShow += 2;
          renderPosts();
        });
      }
    })
    .catch(error => {
      console.error(error);
      container.innerHTML = `<p class="error-msg">Error loading posts. Please try running via a local server.</p>`;
    });

  // Render tag categories dynamically based on unique tags in JSON
  function renderTagFilters() {
    if (!activeTagsContainer) return;
    
    const tags = new Set();
    allPosts.forEach(post => {
      post.tags.forEach(tag => tags.add(tag));
    });

    const tagsHtml = ['<button class="tag-btn active" data-tag="all">All</button>'];
    tags.forEach(tag => {
      tagsHtml.push(`<button class="tag-btn" data-tag="${tag}">${tag}</button>`);
    });

    activeTagsContainer.innerHTML = tagsHtml.join('');

    // Add filter triggers
    const tagButtons = activeTagsContainer.querySelectorAll('.tag-btn');
    tagButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        tagButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        selectedTag = btn.getAttribute('data-tag');
        if (selectedTag === 'all') selectedTag = null;
        
        filterAndRender(searchInput ? searchInput.value.trim() : '');
      });
    });
  }

  // Filter posts by search query & selected tag
  function filterAndRender(query = '') {
    const lowerQuery = query.toLowerCase();

    filteredPosts = allPosts.filter(post => {
      const matchesSearch = post.title.toLowerCase().includes(lowerQuery) || 
                            post.excerpt.toLowerCase().includes(lowerQuery);
      const matchesTag = !selectedTag || post.tags.includes(selectedTag);
      return matchesSearch && matchesTag;
    });

    postsToShow = 2; // Reset pagination count on search/filter change
    renderPosts();
  }

  // Render post cards inside container
  function renderPosts() {
    container.innerHTML = '';
    
    if (filteredPosts.length === 0) {
      container.innerHTML = `<div class="no-results">No blog posts found matching your criteria.</div>`;
      if (loadMoreBtn) loadMoreBtn.style.display = 'none';
      return;
    }

    const postsToDisplay = filteredPosts.slice(0, postsToShow);

    postsToDisplay.forEach((post, index) => {
      const card = document.createElement('article');
      card.className = 'blog-card glass-card';
      card.setAttribute('data-aos', 'fade-up');
      card.setAttribute('data-aos-delay', `${index * 100}`);

      const tagsList = post.tags.map(t => `<span class="blog-card-tag">${t}</span>`).join('');

      card.innerHTML = `
        <div class="blog-card-meta">
          <span class="blog-card-date">${post.date}</span>
          <span class="blog-card-read-time">${post.readTime}</span>
        </div>
        <h3 class="blog-card-title"><a href="blog-post.html?id=${post.id}">${post.title}</a></h3>
        <p class="blog-card-excerpt">${post.excerpt}</p>
        <div class="blog-card-tags">${tagsList}</div>
        <a href="blog-post.html?id=${post.id}" class="blog-card-link">
          Read Article 
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-right"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </a>
      `;

      container.appendChild(card);
    });

    // Handle load more button visibility
    if (loadMoreBtn) {
      if (postsToShow >= filteredPosts.length) {
        loadMoreBtn.style.display = 'none';
      } else {
        loadMoreBtn.style.display = 'inline-flex';
      }
    }

    // Re-initialize dynamic Lucide icons inside loaded elements
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }
}

/* --- Individual Blog Post Detail Logic --- */
function initBlogPost(container) {
  // Extract ID from query param
  const urlParams = new URLSearchParams(window.location.search);
  const postId = urlParams.get('id');

  if (!postId) {
    renderErrorState('Missing post identification parameter.');
    return;
  }

  fetch((window.API_BASE || '') + '/api/blogs')
    .then(response => {
      if (!response.ok) throw new Error('Error fetching blog posts database.');
      return response.json();
    })
    .then(posts => {
      const postIndex = posts.findIndex(p => p.id === postId);
      if (postIndex === -1) {
        renderErrorState('The requested article was not found.');
        return;
      }

      const post = posts[postIndex];
      renderPostDetail(post);
      renderNavigationLinks(posts, postIndex);
    })
    .catch(error => {
      console.error(error);
      renderErrorState('Failed to fetch the article database. Check browser CORS settings or try opening via local server.');
    });

  function renderPostDetail(post) {
    // Populate header info
    document.title = `${post.title} | Developer Portfolio`;
    document.getElementById('article-title').textContent = post.title;
    document.getElementById('article-date').textContent = post.date;
    document.getElementById('article-read-time').textContent = post.readTime;

    const tagsContainer = document.getElementById('article-tags');
    if (tagsContainer) {
      tagsContainer.innerHTML = post.tags.map(t => `<span class="post-header-tag">${t}</span>`).join('');
    }

    // Update meta tags dynamically for SEO and sharing previews
    const updateMeta = (selector, attr, value) => {
      const el = document.querySelector(selector);
      if (el) {
        el.setAttribute(attr, value);
      } else {
        const head = document.head;
        const newEl = document.createElement('meta');
        if (selector.startsWith('meta[name')) {
          const match = selector.match(/"([^"]+)"/);
          if (match) newEl.setAttribute('name', match[1]);
        } else if (selector.startsWith('meta[property')) {
          const match = selector.match(/"([^"]+)"/);
          if (match) newEl.setAttribute('property', match[1]);
        }
        newEl.setAttribute(attr, value);
        head.appendChild(newEl);
      }
    };

    updateMeta('meta[name="description"]', 'content', post.excerpt);
    updateMeta('meta[property="og:title"]', 'content', post.title);
    updateMeta('meta[property="og:description"]', 'content', post.excerpt);
    updateMeta('meta[property="og:url"]', 'content', window.location.href);
    updateMeta('meta[name="twitter:title"]', 'content', post.title);
    updateMeta('meta[name="twitter:description"]', 'content', post.excerpt);

    // Dynamically insert JSON-LD Structured Data for this blog post
    let scriptEl = document.getElementById('blog-post-schema');
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = 'blog-post-schema';
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    const schemaData = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "headline": post.title,
      "description": post.excerpt,
      "datePublished": post.date,
      "url": window.location.href,
      "image": "https://saurabh-9528.github.io/Portfolio/assets/profile.jpg",
      "author": {
        "@type": "Person",
        "name": "Saurabh",
        "url": "https://saurabh-9528.github.io/Portfolio"
      }
    };
    scriptEl.text = JSON.stringify(schemaData);

    // Render body sections
    container.innerHTML = '';
    let headingCounter = 0;

    post.body.forEach(section => {
      if (section.type === 'paragraph') {
        const p = document.createElement('p');
        p.className = 'post-paragraph';
        p.textContent = section.text;
        container.appendChild(p);
      } 
      else if (section.type === 'heading-2') {
        headingCounter++;
        const h2 = document.createElement('h2');
        h2.className = 'post-heading-2';
        h2.textContent = section.text;
        // Assign ID for anchoring TOC links
        h2.id = `section-heading-${headingCounter}`;
        container.appendChild(h2);
      } 
      else if (section.type === 'code') {
        const pre = document.createElement('pre');
        pre.className = 'post-code-block';
        const code = document.createElement('code');
        code.className = `language-${section.language || 'text'}`;
        code.textContent = section.text;
        pre.appendChild(code);
        container.appendChild(pre);
      }
    });

    // Build Table of Contents sidebar
    generateTableOfContents();
  }

  function renderNavigationLinks(posts, currentIndex) {
    const prevBtn = document.getElementById('prev-post-btn');
    const nextBtn = document.getElementById('next-post-btn');

    // Previous Link logic
    if (currentIndex > 0) {
      const prevPost = posts[currentIndex - 1];
      prevBtn.href = `blog-post.html?id=${prevPost.id}`;
      prevBtn.querySelector('.nav-label').textContent = prevPost.title;
      prevBtn.classList.remove('disabled');
    } else {
      prevBtn.classList.add('disabled');
      prevBtn.removeAttribute('href');
    }

    // Next Link logic
    if (currentIndex < posts.length - 1) {
      const nextPost = posts[currentIndex + 1];
      nextBtn.href = `blog-post.html?id=${nextPost.id}`;
      nextBtn.querySelector('.nav-label').textContent = nextPost.title;
      nextBtn.classList.remove('disabled');
    } else {
      nextBtn.classList.add('disabled');
      nextBtn.removeAttribute('href');
    }
  }

  function generateTableOfContents() {
    const tocList = document.getElementById('toc-list');
    const headings = container.querySelectorAll('.post-heading-2');

    if (!tocList) return;

    if (headings.length === 0) {
      document.querySelector('.toc-sidebar').style.display = 'none';
      return;
    }

    tocList.innerHTML = '';
    headings.forEach(h2 => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${h2.id}`;
      a.textContent = h2.textContent;
      a.className = 'toc-link';
      li.appendChild(a);
      tocList.appendChild(li);
    });

    // TOC Scroll-Spy logic
    const tocLinks = tocList.querySelectorAll('.toc-link');
    window.addEventListener('scroll', () => {
      let currentHeadingId = '';
      headings.forEach(heading => {
        const headingTop = heading.offsetTop;
        if (pageYOffset >= headingTop - 150) {
          currentHeadingId = heading.id;
        }
      });

      tocLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentHeadingId}`) {
          link.classList.add('active');
        }
      });
    });
  }

  function renderErrorState(message) {
    container.innerHTML = `
      <div class="error-state-box">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-alert-circle error-icon"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12" y1="16" y2="16.01"/></svg>
        <h3>Oops! Something went wrong</h3>
        <p>${message}</p>
        <a href="blog.html" class="btn btn-primary">Return to Blog Listing</a>
      </div>
    `;
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }
}
