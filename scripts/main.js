/* =============================================
   WISSEN.AI — Main JavaScript
   ============================================= */

'use strict';

/* -----------------------------------------------
   Scroll Progress Bar
----------------------------------------------- */
const progressBar = document.querySelector('.scroll-progress-bar');

function updateScrollProgress() {
  if (!progressBar) return;
  const scrolled  = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const pct       = maxScroll > 0 ? (scrolled / maxScroll) * 100 : 0;
  progressBar.style.width = `${pct}%`;
}

window.addEventListener('scroll', updateScrollProgress, { passive: true });
updateScrollProgress();

/* -----------------------------------------------
   Navbar Scroll Behavior
----------------------------------------------- */
const navbar = document.querySelector('.navbar');

function updateNavbar() {
  if (!navbar) return;
  if (window.scrollY > 10) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

if (navbar && !navbar.classList.contains('scrolled')) {
  // Only auto-toggle if not already forced scrolled (article pages keep it always dark)
  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();
}

/* -----------------------------------------------
   Categories Dropdown
----------------------------------------------- */
const dropdownWrapper = document.querySelector('.dropdown-wrapper');
const dropdownMenu    = document.querySelector('.dropdown-menu');
const dropdownTrigger = dropdownWrapper?.querySelector('.nav-link');
let   dropdownTimeout;

if (dropdownWrapper && dropdownMenu) {
  dropdownWrapper.addEventListener('mouseenter', () => {
    clearTimeout(dropdownTimeout);
    dropdownMenu.classList.add('is-open');
    dropdownTrigger?.classList.add('dropdown-open');
    dropdownTrigger?.setAttribute('aria-expanded', 'true');
  });

  dropdownWrapper.addEventListener('mouseleave', () => {
    dropdownTimeout = setTimeout(() => {
      dropdownMenu.classList.remove('is-open');
      dropdownTrigger?.classList.remove('dropdown-open');
      dropdownTrigger?.setAttribute('aria-expanded', 'false');
    }, 180);
  });

  // Also support click for touch/keyboard
  dropdownTrigger?.addEventListener('click', () => {
    const isOpen = dropdownMenu.classList.toggle('is-open');
    dropdownTrigger.classList.toggle('dropdown-open', isOpen);
    dropdownTrigger.setAttribute('aria-expanded', isOpen);
  });
}

/* -----------------------------------------------
   Search Modal
----------------------------------------------- */
const searchBtn           = document.querySelector('#search-btn');
const searchModalOverlay  = document.querySelector('.search-modal-overlay');
const searchInput         = document.querySelector('.search-input');
const searchResults       = document.querySelector('.search-results');

const ARTICLES_DATA = [
  {
    id:       'what-is-machine-learning',
    title:    'What is Machine Learning? From Confusion to Clarity',
    category: 'ML Basics',
    date:     'July 10, 2026',
    url:      'article.html',
    excerpt:  'Machine learning sounds intimidating but it\'s not magic. Start here.',
  },
  {
    id:       'neural-networks',
    title:    'How Neural Networks Actually Work — No Black Box',
    category: 'Deep Learning',
    date:     'July 5, 2026',
    url:      'article.html',
    excerpt:  'Build a neural network neuron by neuron, from math to code.',
  },
  {
    id:       'linear-algebra',
    title:    'Linear Algebra for ML: The Only Guide You Need',
    category: 'Math for ML',
    date:     'June 28, 2026',
    url:      'article.html',
    excerpt:  'Vectors, matrices, dot products — the language of machine learning.',
  },
  {
    id:       'python-setup',
    title:    'Python for AI: Setting Up Your First ML Environment',
    category: 'Python & Tools',
    date:     'June 20, 2026',
    url:      'article.html',
    excerpt:  'Conda, Jupyter, NumPy, Pandas — get everything installed and ready.',
  },
  {
    id:       'gradient-descent',
    title:    'Gradient Descent: How AI Models Actually Learn',
    category: 'Deep Learning',
    date:     'June 8, 2026',
    url:      'article.html',
    excerpt:  'The engine behind all neural network training, explained visually.',
  },
  {
    id:       'first-ml-model',
    title:    'Building Your First ML Model in 30 Minutes',
    category: 'Projects',
    date:     'June 15, 2026',
    url:      'article.html',
    excerpt:  'A spam classifier from scratch. Enough theory — let\'s build.',
  },
];

function openSearch() {
  searchModalOverlay?.classList.add('is-open');
  renderSearchResults('');
  setTimeout(() => searchInput?.focus(), 80);
  document.body.style.overflow = 'hidden';
}

function closeSearch() {
  searchModalOverlay?.classList.remove('is-open');
  document.body.style.overflow = '';
}

function renderSearchResults(query) {
  if (!searchResults) return;
  if (!query.trim()) {
    searchResults.innerHTML = `
      <p style="padding:1.25rem 1rem; color:var(--text-muted); font-size:0.875rem; text-align:center;">
        Type to search articles&hellip;
      </p>`;
    return;
  }
  const q = query.toLowerCase();
  const filtered = ARTICLES_DATA.filter(a =>
    a.title.toLowerCase().includes(q) ||
    a.category.toLowerCase().includes(q) ||
    a.excerpt.toLowerCase().includes(q)
  );
  if (filtered.length === 0) {
    searchResults.innerHTML = `
      <p style="padding:1.25rem 1rem; color:var(--text-muted); font-size:0.875rem; text-align:center;">
        No articles found for "<strong style="color:var(--text-secondary)">${escapeHtml(query)}</strong>"
      </p>`;
    return;
  }
  searchResults.innerHTML = filtered.map(a => `
    <a href="${a.url}" class="search-result-item" onclick="closeSearch()">
      <div style="flex:1; min-width:0;">
        <div style="font-size:0.9rem;font-weight:600;color:var(--text-primary);margin-bottom:0.2rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          ${escapeHtml(a.title)}
        </div>
        <div style="font-size:0.8rem;color:var(--text-muted);">${escapeHtml(a.category)} · ${a.date}</div>
      </div>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="color:var(--text-muted);flex-shrink:0;" aria-hidden="true">
        <path d="M5 12h14M12 5l7 7-7 7"/>
      </svg>
    </a>
  `).join('');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// Expose closeSearch globally for onclick in search results
window.closeSearch = closeSearch;

searchBtn?.addEventListener('click', openSearch);

searchModalOverlay?.addEventListener('click', e => {
  if (e.target === searchModalOverlay) closeSearch();
});

searchInput?.addEventListener('input', e => renderSearchResults(e.target.value));

document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    openSearch();
  }
  if (e.key === 'Escape' && searchModalOverlay?.classList.contains('is-open')) {
    closeSearch();
  }
});

/* -----------------------------------------------
   Stars Background
----------------------------------------------- */
function createStars(container, count = 65) {
  if (!container) return;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const star   = document.createElement('div');
    const size   = Math.random() * 1.8 + 0.4;
    const dur    = Math.random() * 4 + 2.5;
    const delay  = Math.random() * 5;
    const left   = Math.random() * 100;
    const top    = Math.random() * 85;
    star.className = 'star';
    star.style.cssText = `
      width:${size}px; height:${size}px;
      left:${left}%; top:${top}%;
      animation-duration:${dur}s;
      animation-delay:${delay}s;
      opacity:${Math.random() * 0.4 + 0.08};
    `;
    frag.appendChild(star);
  }
  container.appendChild(frag);
}

createStars(document.querySelector('.hero__stars'));
createStars(document.querySelector('.article-hero__stars'), 50);

/* -----------------------------------------------
   Scroll Reveal Observer
----------------------------------------------- */
const revealEls = document.querySelectorAll('.reveal');

if (revealEls.length) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));
}

/* -----------------------------------------------
   Mobile Menu (basic toggle)
----------------------------------------------- */
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');

mobileMenuBtn?.addEventListener('click', () => {
  const nav = document.querySelector('.navbar__nav');
  if (!nav) return;
  const isOpen = nav.classList.toggle('mobile-open');
  nav.style.display = isOpen ? 'flex' : '';
  if (isOpen) {
    nav.style.cssText = `
      display: flex;
      flex-direction: column;
      position: fixed;
      top: var(--nav-height);
      left: 0; right: 0;
      background: rgba(13,17,23,0.97);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border-subtle);
      padding: 1rem 1.5rem 1.5rem;
      gap: 0.25rem;
      z-index: 150;
    `;
  } else {
    nav.style.cssText = '';
  }
});
