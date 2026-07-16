/* =============================================
   WISSEN.AI — Article Page JavaScript
   ============================================= */

'use strict';

/* -----------------------------------------------
   Like Counter
----------------------------------------------- */
const likeBtn   = document.querySelector('.like-btn');
const likeCount = document.querySelector('.like-count');

const articleId = document.querySelector('meta[name="article-id"]')?.content || 'default';
const STORAGE_KEY     = `wissen-likes-${articleId}`;
const STORAGE_LIKED   = `wissen-liked-${articleId}`;

let count   = parseInt(localStorage.getItem(STORAGE_KEY)) || 1842;
let isLiked = localStorage.getItem(STORAGE_LIKED) === 'true';

function formatCount(n) {
  if (n >= 1000) {
    return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  }
  return n.toLocaleString();
}

function updateLikeUI(animate = false) {
  if (likeCount) likeCount.textContent = formatCount(count);
  if (likeBtn) {
    likeBtn.classList.toggle('liked', isLiked);
    likeBtn.setAttribute('aria-label', isLiked ? 'Unlike this article' : 'Like this article');
    if (animate && isLiked) {
      likeBtn.querySelector('.like-btn-inner')?.classList.remove('heartbeat');
      // Force reflow
      void likeBtn.querySelector('.like-btn-inner')?.offsetWidth;
      likeBtn.querySelector('.like-btn-inner')?.classList.add('heartbeat');
    }
  }
}

function handleLike() {
  if (isLiked) {
    isLiked = false;
    count   = Math.max(0, count - 1);
  } else {
    isLiked = true;
    count++;
    spawnConfetti();
  }
  localStorage.setItem(STORAGE_KEY,   String(count));
  localStorage.setItem(STORAGE_LIKED, String(isLiked));
  updateLikeUI(true);
}

likeBtn?.addEventListener('click', handleLike);
updateLikeUI(false);

/* -----------------------------------------------
   Confetti Burst on Like
----------------------------------------------- */
function spawnConfetti() {
  const btn = document.querySelector('.like-btn');
  if (!btn) return;

  const COLORS = ['#a78bfa','#f472b6','#60a5fa','#34d399','#f59e0b','#f87171'];
  const rect   = btn.getBoundingClientRect();
  const cx     = rect.left + rect.width / 2;
  const cy     = rect.top  + rect.height / 2;

  for (let i = 0; i < 14; i++) {
    const el = document.createElement('div');
    const size  = Math.random() * 7 + 4;
    const dx    = (Math.random() - 0.5) * 90;
    const dy    = (Math.random() - 0.5) * 90;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];

    el.style.cssText = `
      position: fixed;
      width: ${size}px; height: ${size}px;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      background: ${color};
      left: ${cx}px; top: ${cy}px;
      pointer-events: none;
      z-index: 9999;
      --dx: ${dx}px; --dy: ${dy}px;
      animation: confettiPop 0.85s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
    `;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }
}

/* -----------------------------------------------
   Table of Contents — Auto Generate
----------------------------------------------- */
const tocList = document.querySelector('.toc__list');
const article  = document.querySelector('.article-content');

if (tocList && article) {
  const headings = article.querySelectorAll('h2, h3');

  headings.forEach((heading, i) => {
    // Ensure heading has an ID
    if (!heading.id) {
      heading.id = `heading-${i}-${heading.textContent.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
    }

    const item = document.createElement('li');
    item.className = 'toc__item' + (heading.tagName === 'H3' ? ' h3' : '');
    item.innerHTML = `<a href="#${heading.id}">${heading.textContent}</a>`;

    // Smooth scroll
    item.querySelector('a').addEventListener('click', e => {
      e.preventDefault();
      document.getElementById(heading.id)?.scrollIntoView({ behavior: 'smooth' });
    });

    tocList.appendChild(item);
  });

  // Active TOC item on scroll
  if (headings.length > 0) {
    const tocLinks = tocList.querySelectorAll('a');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          tocLinks.forEach(link => link.parentElement.classList.remove('active'));
          const active = tocList.querySelector(`a[href="#${entry.target.id}"]`);
          active?.parentElement.classList.add('active');
        }
      });
    }, {
      rootMargin: '-10% 0px -75% 0px',
      threshold:  0.1,
    });

    headings.forEach(h => observer.observe(h));
  }
}

/* -----------------------------------------------
   Code Block Copy Button
----------------------------------------------- */
document.querySelectorAll('.code-block__copy').forEach(btn => {
  btn.addEventListener('click', async () => {
    const codeEl = btn.closest('.code-block')?.querySelector('code');
    if (!codeEl) return;

    try {
      await navigator.clipboard.writeText(codeEl.innerText);
      const original = btn.innerHTML;
      btn.innerHTML   = '✓ Copied!';
      btn.style.color = 'var(--green-400)';
      btn.style.borderColor = 'rgba(74,222,128,0.4)';
      setTimeout(() => {
        btn.innerHTML   = original;
        btn.style.color = '';
        btn.style.borderColor = '';
      }, 2200);
    } catch {
      btn.textContent = 'Failed';
      setTimeout(() => { btn.innerHTML = originalHTML; }, 1500);
    }
  });
});

/* -----------------------------------------------
   Heartbeat CSS injection (for like animation)
----------------------------------------------- */
const styleEl = document.createElement('style');
styleEl.textContent = `
  @keyframes heartbeat {
    0%   { transform: scale(1);    }
    15%  { transform: scale(1.38); }
    30%  { transform: scale(1.15); }
    45%  { transform: scale(1.3);  }
    65%  { transform: scale(1);    }
    100% { transform: scale(1);    }
  }
  .like-btn-inner.heartbeat {
    animation: heartbeat 0.65s ease forwards;
  }
`;
document.head.appendChild(styleEl);
