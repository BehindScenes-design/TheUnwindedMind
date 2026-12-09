(() => {
  // Minimalist Zen line art SVGs used on fallback cards
  const ART_MOTIFS = [
    `<svg viewBox="0 0 200 120" fill="none" stroke="currentColor" stroke-width="1">
       <circle cx="100" cy="60" r="44"/>
       <circle cx="100" cy="60" r="28" stroke-dasharray="3 5"/>
       <path d="M22 60 Q 60 22, 100 60 T 178 60"/>
     </svg>`,
    `<svg viewBox="0 0 200 120" fill="none" stroke="currentColor" stroke-width="1">
       <path d="M20 82 C 60 32, 140 32, 180 82"/>
       <path d="M35 90 C 70 48, 130 48, 165 90" opacity="0.6"/>
       <circle cx="100" cy="40" r="10"/>
     </svg>`,
    `<svg viewBox="0 0 200 120" fill="none" stroke="currentColor" stroke-width="1">
       <path d="M100 18 C 128 40, 128 80, 100 102 C 72 80, 72 40, 100 18 Z"/>
       <line x1="100" y1="18" x2="100" y2="102" opacity="0.5"/>
     </svg>`
  ];

  const ICONS = {
    play: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    video: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>`,
    moon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
    eye: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
    layers: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    arrowRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
    arrowLeft: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`
  };

  let libraryData = {
    categories: [],
    series: [],
    sessions: []
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ------------------------------------------------------------------------
     Load Data (Cloudflare KV API -> localStorage preview -> sessions.js)
     ------------------------------------------------------------------------ */
  async function loadLibraryData() {
    const fallback = window.UNWINDED_DATA || { categories: [], series: [], sessions: [] };

    try {
      const res = await fetch('/api/library', { cache: 'no-store' });
      if (res.ok) {
        const payload = await res.json();
        if (payload && payload.initialized && payload.data) {
          return payload.data;
        }
      }
    } catch {
      // Offline / local file:// preview
    }

    // Check local preview edits saved via admin.html in local mode
    try {
      const localDraft = localStorage.getItem('unwinded_local_library');
      if (localDraft) return JSON.parse(localDraft);
    } catch {
      // Ignore storage restrictions
    }

    return fallback;
  }

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function getSeriesById(id) {
    return (libraryData.series || []).find(s => s.id === id) || null;
  }

  function getSeriesSessions(seriesId) {
    return (libraryData.sessions || [])
      .filter(s => s.seriesId === seriesId)
      .sort((a, b) => (Number(a.seriesOrder) || 999) - (Number(b.seriesOrder) || 999));
  }

  /* ------------------------------------------------------------------------
     Card Renderers
     ------------------------------------------------------------------------ */
  function buildSessionCard(session, index, options = {}) {
    const { showSeriesBadge = true } = options;
    const parentSeries = session.seriesId ? getSeriesById(session.seriesId) : null;

    let mediaMarkup = '';
    if (session.thumbnail) {
      mediaMarkup = `<img src="${escapeHtml(session.thumbnail)}" alt="${escapeHtml(session.title)}" loading="lazy">`;
    } else if (session.youtubeId) {
      mediaMarkup = `<img src="https://i.ytimg.com/vi/${encodeURIComponent(session.youtubeId)}/hqdefault.jpg" alt="${escapeHtml(session.title)}" loading="lazy">`;
    } else {
      const styleClass = session.artStyle || 'art-lavender';
      const motif = ART_MOTIFS[index % ART_MOTIFS.length];
      mediaMarkup = `<div class="card-art ${escapeHtml(styleClass)}">${motif}</div>`;
    }

    let leftBadge = '';
    if (showSeriesBadge && parentSeries) {
      const partTxt = session.seriesOrder ? ` · Part ${session.seriesOrder}` : '';
      leftBadge = `<span class="badge badge-format">${ICONS.layers} ${escapeHtml(parentSeries.title)}${escapeHtml(partTxt)}</span>`;
    } else if (!showSeriesBadge && session.seriesOrder) {
      leftBadge = `<span class="badge badge-format">Part ${escapeHtml(session.seriesOrder)}</span>`;
    } else {
      leftBadge = `<span></span>`;
    }

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'session-card';
    card.setAttribute('aria-label', `Play ${session.title} (${session.duration})`);
    card.innerHTML = `
      <div class="card-media">
        ${mediaMarkup}
        <div class="card-badges">
          ${leftBadge}
          ${session.duration ? `<span class="badge">${escapeHtml(session.duration)}</span>` : ''}
        </div>
        <span class="card-play-btn" aria-hidden="true">${ICONS.play}</span>
      </div>
      <div class="card-body">
        <span class="card-category">${escapeHtml(session.category)}</span>
        <h3 class="card-title">${escapeHtml(session.title)}</h3>
        <p class="card-desc">${escapeHtml(session.description)}</p>
      </div>
    `;

    card.addEventListener('click', () => openTheaterModal(session));
    return card;
  }

  function buildSeriesCard(series, count, onSelect) {
    const firstVideoWithThumb = getSeriesSessions(series.id).find(v => v.youtubeId);
    const thumbMarkup = firstVideoWithThumb
      ? `<img src="https://i.ytimg.com/vi/${encodeURIComponent(firstVideoWithThumb.youtubeId)}/hqdefault.jpg" alt="${escapeHtml(series.title)}" loading="lazy">`
      : `<div class="card-art ${escapeHtml(series.artStyle || 'art-dusk')}">${ART_MOTIFS[1]}</div>`;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'series-card';
    card.innerHTML = `
      <div class="series-card-media">
        ${thumbMarkup}
        <span class="badge badge-format series-count-badge">${ICONS.layers} ${count} ${count === 1 ? 'Session' : 'Sessions'}</span>
      </div>
      <div class="series-card-body">
        <span class="card-category">Series Collection</span>
        <h3 class="series-card-title">${escapeHtml(series.title)}</h3>
        <p class="card-desc">${escapeHtml(series.description || '')}</p>
        <span class="series-open-link">Open collection ${ICONS.arrowRight}</span>
      </div>
    `;

    card.addEventListener('click', () => onSelect(series.id));
    return card;
  }

  /* ------------------------------------------------------------------------
     Theater Modal (YouTube Video + Dim Screen / Listen Mode + Series Next)
     ------------------------------------------------------------------------ */
  let modalBackdrop = null;
  let isDimmed = false;

  function ensureModal() {
    if (modalBackdrop) return modalBackdrop;

    modalBackdrop = document.createElement('div');
    modalBackdrop.className = 'modal-backdrop';
    modalBackdrop.setAttribute('role', 'dialog');
    modalBackdrop.setAttribute('aria-modal', 'true');
    modalBackdrop.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-top">
          <div class="modal-meta">
            <span id="modal-category"></span>
            <span class="dot"></span>
            <span id="modal-duration"></span>
          </div>
          <div class="modal-top-actions">
            <button type="button" class="dim-toggle-btn" id="dim-toggle-btn" title="Dim the video for eyes-closed listening">
              ${ICONS.moon} <span>Listen Mode</span>
            </button>
            <button type="button" class="modal-close" aria-label="Close video player">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>
        <div id="modal-stage"></div>
        <div class="modal-body">
          <div class="modal-body-head">
            <div>
              <p id="modal-series-tag" class="modal-series-tag" hidden></p>
              <h3 id="modal-title"></h3>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="modal-next-btn" hidden>
              Next in Series ${ICONS.arrowRight}
            </button>
          </div>
          <p id="modal-desc"></p>
        </div>
      </div>
    `;

    document.body.appendChild(modalBackdrop);

    modalBackdrop.querySelector('.modal-close').addEventListener('click', closeTheaterModal);
    modalBackdrop.querySelector('#dim-toggle-btn').addEventListener('click', toggleDimMode);
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeTheaterModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalBackdrop.classList.contains('open')) {
        closeTheaterModal();
      }
    });

    return modalBackdrop;
  }

  function updateThemeColor(dark) {
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = dark ? '#15111A' : '#F9F8F6';
  }

  function setDimMode(active) {
    isDimmed = active;
    document.documentElement.classList.toggle('listen-mode', active);
    updateThemeColor(active);
    if (!modalBackdrop) return;
    modalBackdrop.classList.toggle('listen-mode', active);
    const veil = modalBackdrop.querySelector('#listen-veil');
    const btn = modalBackdrop.querySelector('#dim-toggle-btn');
    if (veil) veil.classList.toggle('active', active);
    if (btn) {
      btn.classList.toggle('active', active);
      btn.innerHTML = active
        ? `${ICONS.eye} <span>Show Video</span>`
        : `${ICONS.moon} <span>Listen Mode</span>`;
    }
  }

  function toggleDimMode() {
    setDimMode(!isDimmed);
  }

  function openTheaterModal(session) {
    const modal = ensureModal();
    const stage = modal.querySelector('#modal-stage');
    const dimBtn = modal.querySelector('#dim-toggle-btn');
    const seriesTag = modal.querySelector('#modal-series-tag');
    const nextBtn = modal.querySelector('#modal-next-btn');

    setDimMode(false);

    modal.querySelector('#modal-category').textContent = session.category || '';
    modal.querySelector('#modal-duration').textContent = session.duration || '';
    modal.querySelector('#modal-title').textContent = session.title || '';
    modal.querySelector('#modal-desc').textContent = session.description || '';

    // Check if part of a Series
    const parentSeries = session.seriesId ? getSeriesById(session.seriesId) : null;
    if (parentSeries) {
      const ordered = getSeriesSessions(parentSeries.id);
      const currentIdx = ordered.findIndex(v => v.id === session.id);
      const partLabel = session.seriesOrder ? `Part ${session.seriesOrder}` : `Session ${currentIdx + 1}`;
      seriesTag.textContent = `${parentSeries.title} · ${partLabel} of ${ordered.length}`;
      seriesTag.hidden = false;

      const nextSession = currentIdx >= 0 && currentIdx < ordered.length - 1 ? ordered[currentIdx + 1] : null;
      if (nextSession) {
        nextBtn.hidden = false;
        nextBtn.onclick = () => openTheaterModal(nextSession);
      } else {
        nextBtn.hidden = true;
      }
    } else {
      seriesTag.hidden = true;
      nextBtn.hidden = true;
    }

    if (session.youtubeId) {
      dimBtn.hidden = false;
      stage.innerHTML = `
        <div class="video-stage">
          <iframe
            src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(session.youtubeId)}?autoplay=1&rel=0&modestbranding=1"
            title="${escapeHtml(session.title)}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen>
          </iframe>
          <div class="listen-veil" id="listen-veil">
            <div class="listen-veil-inner">
              <div class="breath-orb playing"></div>
              <p class="listen-veil-title">Listen Mode</p>
              <p class="listen-veil-sub">Audio will continue playing beneath the dimmed screen.</p>
              <button type="button" class="btn-veil-reveal" id="reveal-video-btn">Tap to return to video</button>
            </div>
          </div>
        </div>
      `;
      stage.querySelector('#reveal-video-btn').addEventListener('click', () => setDimMode(false));
    } else {
      dimBtn.hidden = true;
      stage.innerHTML = `
        <div class="video-placeholder-stage">
          <div class="breath-orb">${ICONS.video}</div>
          <p class="media-notice">Under Construction - Add a YouTube link in the Admin Portal.</p>
        </div>
      `;
    }

    document.body.classList.add('modal-open');
    requestAnimationFrame(() => modal.classList.add('open'));
  }

  function closeTheaterModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('open');
    document.body.classList.remove('modal-open');
    setDimMode(false);

    setTimeout(() => {
      const stage = modalBackdrop.querySelector('#modal-stage');
      if (stage) stage.innerHTML = '';
    }, 300);
  }

  /* ------------------------------------------------------------------------
     Page Initializers
     ------------------------------------------------------------------------ */
  function initHomePage() {
    const featuredContainer = document.getElementById('featured-sessions');
    if (!featuredContainer) return;

    const featured = (libraryData.sessions || []).filter(s => s.featured).slice(0, 3);
    featuredContainer.innerHTML = '';

    if (!featured.length) {
      featuredContainer.innerHTML = `
        <div class="empty-state">
          <p>New guided sessions are on their way. Visit the <a href="library.html" style="color: var(--accent); text-decoration: underline;">Library</a> soon.</p>
        </div>
      `;
      return;
    }

    featured.forEach((session, idx) => {
      featuredContainer.appendChild(buildSessionCard(session, idx));
    });
  }

  function initLibraryPage() {
    const libraryGrid = document.getElementById('library-grid');
    const categoryBar = document.getElementById('category-filters');
    const seriesSection = document.getElementById('series-section');
    const seriesGrid = document.getElementById('series-grid');
    const seriesBanner = document.getElementById('series-detail-banner');
    const libraryControls = document.getElementById('library-controls');

    if (!libraryGrid || !categoryBar) return;

    let activeCategory = 'All';
    let activeSeriesId = null;

    // Support direct links like library.html?series=12-days-of-christmas
    const urlParams = new URLSearchParams(window.location.search);
    const paramSeries = urlParams.get('series');
    if (paramSeries && getSeriesById(paramSeries)) {
      activeSeriesId = paramSeries;
    }

    // Build category list from configured categories + any categories used on videos
    const usedCats = (libraryData.sessions || []).map(s => s.category).filter(Boolean);
    const allCats = [...new Set([...(libraryData.categories || []), ...usedCats])];
    const categories = ['All', ...allCats];

    function renderCategoryPills() {
      categoryBar.innerHTML = '';
      categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `filter-pill ${!activeSeriesId && cat === activeCategory ? 'active' : ''}`;
        btn.textContent = cat;
        btn.addEventListener('click', () => {
          activeSeriesId = null;
          activeCategory = cat;
          updateUrlParam(null);
          renderAll();
        });
        categoryBar.appendChild(btn);
      });
    }

    function updateUrlParam(seriesId) {
      if (!window.history || !window.history.replaceState) return;
      const url = new URL(window.location.href);
      if (seriesId) {
        url.searchParams.set('series', seriesId);
      } else {
        url.searchParams.delete('series');
      }
      window.history.replaceState({}, '', url);
    }

    function openSeries(seriesId) {
      activeSeriesId = seriesId;
      updateUrlParam(seriesId);
      renderAll();
      window.scrollTo({ top: 140, behavior: 'smooth' });
    }

    function renderSeriesRow() {
      if (!seriesSection || !seriesGrid) return;
      const availableSeries = (libraryData.series || []).filter(s => getSeriesSessions(s.id).length > 0);

      // Show Collections shelf when viewing "All" (and not already drilled into a series)
      if (!activeSeriesId && activeCategory === 'All' && availableSeries.length > 0) {
        seriesSection.hidden = false;
        seriesGrid.innerHTML = '';
        availableSeries.forEach(series => {
          const count = getSeriesSessions(series.id).length;
          seriesGrid.appendChild(buildSeriesCard(series, count, openSeries));
        });
      } else {
        seriesSection.hidden = true;
      }
    }

    function renderSeriesBanner() {
      if (!seriesBanner) return;
      if (!activeSeriesId) {
        seriesBanner.hidden = true;
        if (libraryControls) libraryControls.hidden = false;
        return;
      }

      const series = getSeriesById(activeSeriesId);
      if (!series) {
        activeSeriesId = null;
        seriesBanner.hidden = true;
        if (libraryControls) libraryControls.hidden = false;
        return;
      }

      if (libraryControls) libraryControls.hidden = true;
      const count = getSeriesSessions(series.id).length;
      seriesBanner.hidden = false;
      seriesBanner.innerHTML = `
        <button type="button" class="back-link" id="back-to-library">${ICONS.arrowLeft} Back to full library</button>
        <div class="series-banner-content">
          <span class="eyebrow">Series Collection · ${count} ${count === 1 ? 'Session' : 'Sessions'}</span>
          <h2>${escapeHtml(series.title)}</h2>
          ${series.description ? `<p>${escapeHtml(series.description)}</p>` : ''}
        </div>
      `;
      seriesBanner.querySelector('#back-to-library').addEventListener('click', () => {
        activeSeriesId = null;
        updateUrlParam(null);
        renderAll();
      });
    }

    function renderGrid() {
      libraryGrid.innerHTML = '';

      if (activeSeriesId) {
        const items = getSeriesSessions(activeSeriesId);
        if (!items.length) {
          libraryGrid.innerHTML = `<div class="empty-state"><p>No videos have been added to this series yet.</p></div>`;
          return;
        }
        items.forEach((session, idx) => {
          libraryGrid.appendChild(buildSessionCard(session, idx, { showSeriesBadge: false }));
        });
        return;
      }

      const filtered = (libraryData.sessions || []).filter(s => {
        return activeCategory === 'All' || s.category === activeCategory;
      });

      if (!filtered.length) {
        libraryGrid.innerHTML = `
          <div class="empty-state">
            <p>No sessions in <strong>${escapeHtml(activeCategory)}</strong> yet. Check back soon or select <strong>All</strong>.</p>
          </div>
        `;
        return;
      }

      filtered.forEach((session, idx) => {
        libraryGrid.appendChild(buildSessionCard(session, idx, { showSeriesBadge: true }));
      });
    }

    function renderAll() {
      renderCategoryPills();
      renderSeriesRow();
      renderSeriesBanner();
      renderGrid();
    }

    renderAll();
  }

  /* ------------------------------------------------------------------------
     Mobile Nav + Scroll Reveal + Footer Year
     ------------------------------------------------------------------------ */
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const expanded = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(expanded));
    });
  }

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => observer.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Boot
  loadLibraryData().then(data => {
    libraryData = data;
    initHomePage();
    initLibraryPage();
  });
})();
