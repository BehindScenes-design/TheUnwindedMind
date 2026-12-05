(() => {
  const sessions = window.UNWINDED_SESSIONS || [];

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
    pause: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
    audio: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
    video: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>`,
    wave: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M2 12h2m4-6v12m4-9v6m4-11v16m4-10v4"/></svg>`
  };

  /* ------------------------------------------------------------------------
     Card Renderer
     ------------------------------------------------------------------------ */
  function buildSessionCard(session, index) {
    const isAudio = session.type === 'audio';
    const formatLabel = isAudio ? 'Audio' : 'Video';
    const formatIcon = isAudio ? ICONS.audio : ICONS.video;

    // Resolve thumbnail: Custom image > YouTube auto-thumb > Zen gradient art
    let mediaMarkup = '';
    if (session.thumbnail) {
      mediaMarkup = `<img src="${session.thumbnail}" alt="${session.title}" loading="lazy">`;
    } else if (!isAudio && session.youtubeId) {
      mediaMarkup = `<img src="https://i.ytimg.com/vi/${session.youtubeId}/hqdefault.jpg" alt="${session.title}" loading="lazy">`;
    } else {
      const styleClass = session.artStyle || 'art-lavender';
      const motif = ART_MOTIFS[index % ART_MOTIFS.length];
      mediaMarkup = `<div class="card-art ${styleClass}">${motif}</div>`;
    }

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'session-card';
    card.setAttribute('aria-label', `Play ${session.title} (${formatLabel}, ${session.duration})`);
    card.innerHTML = `
      <div class="card-media">
        ${mediaMarkup}
        <div class="card-badges">
          <span class="badge badge-format">${formatIcon} ${formatLabel}</span>
          <span class="badge">${session.duration}</span>
        </div>
        <span class="card-play-btn" aria-hidden="true">${ICONS.play}</span>
      </div>
      <div class="card-body">
        <span class="card-category">${session.category}</span>
        <h3 class="card-title">${session.title}</h3>
        <p class="card-desc">${session.description}</p>
      </div>
    `;

    card.addEventListener('click', () => openTheaterModal(session));
    return card;
  }

  /* ------------------------------------------------------------------------
     Home Page: Featured Sessions
     ------------------------------------------------------------------------ */
  const featuredContainer = document.getElementById('featured-sessions');
  if (featuredContainer) {
    const featured = sessions.filter(s => s.featured).slice(0, 3);
    featured.forEach((session, idx) => {
      featuredContainer.appendChild(buildSessionCard(session, idx));
    });
  }

  /* ------------------------------------------------------------------------
     Library Page: Auto-Categories + Format Filter
     ------------------------------------------------------------------------ */
  const libraryGrid = document.getElementById('library-grid');
  const categoryBar = document.getElementById('category-filters');
  const formatButtons = document.querySelectorAll('.format-btn');

  if (libraryGrid && categoryBar) {
    let activeCategory = 'All';
    let activeFormat = 'all';

    // Automatically extract unique categories from sessions.js
    const categories = ['All', ...new Set(sessions.map(s => s.category))];

    function renderCategoryPills() {
      categoryBar.innerHTML = '';
      categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `filter-pill ${cat === activeCategory ? 'active' : ''}`;
        btn.textContent = cat;
        btn.addEventListener('click', () => {
          activeCategory = cat;
          renderCategoryPills();
          renderLibrary();
        });
        categoryBar.appendChild(btn);
      });
    }

    function renderLibrary() {
      const filtered = sessions.filter(s => {
        const matchCat = activeCategory === 'All' || s.category === activeCategory;
        const matchFmt = activeFormat === 'all' || s.type === activeFormat;
        return matchCat && matchFmt;
      });

      libraryGrid.innerHTML = '';
      if (!filtered.length) {
        libraryGrid.innerHTML = `
          <div class="empty-state">
            <p>No sessions match this combination yet. Try selecting <strong>All</strong> to view the full library.</p>
          </div>
        `;
        return;
      }

      filtered.forEach((session, idx) => {
        libraryGrid.appendChild(buildSessionCard(session, idx));
      });
    }

    formatButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        formatButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFormat = btn.dataset.format;
        renderLibrary();
      });
    });

    renderCategoryPills();
    renderLibrary();
  }

  /* ------------------------------------------------------------------------
     Theater Modal (YouTube Facade + Custom R2 Audio Player)
     ------------------------------------------------------------------------ */
  let modalBackdrop = null;
  let activeAudio = null;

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
          <button type="button" class="modal-close" aria-label="Close session player">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div id="modal-stage"></div>
        <div class="modal-body">
          <h3 id="modal-title"></h3>
          <p id="modal-desc"></p>
        </div>
      </div>
    `;

    document.body.appendChild(modalBackdrop);

    modalBackdrop.querySelector('.modal-close').addEventListener('click', closeTheaterModal);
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

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function openTheaterModal(session) {
    const modal = ensureModal();
    const stage = modal.querySelector('#modal-stage');

    modal.querySelector('#modal-category').textContent = session.category;
    modal.querySelector('#modal-duration').textContent = session.duration;
    modal.querySelector('#modal-title').textContent = session.title;
    modal.querySelector('#modal-desc').textContent = session.description;

    if (session.type === 'youtube') {
      if (session.youtubeId) {
        stage.innerHTML = `
          <div class="video-stage">
            <iframe
              src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(session.youtubeId)}?autoplay=1&rel=0&modestbranding=1"
              title="${session.title}"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen>
            </iframe>
          </div>
        `;
      } else {
        stage.innerHTML = `
          <div class="audio-stage">
            <div class="breath-orb">${ICONS.video}</div>
            <p class="media-notice">Video preview slot — add a YouTube ID in <code>js/sessions.js</code> to stream here.</p>
          </div>
        `;
      }
    } else {
      // Custom Cloudflare R2 Audio Sanctuary
      stage.innerHTML = `
        <div class="audio-stage">
          <div class="breath-orb" id="breath-orb">${ICONS.wave}</div>
          <div class="audio-controls">
            <button type="button" class="audio-skip" id="skip-back">-15s</button>
            <button type="button" class="audio-play-main" id="audio-play-btn" aria-label="Play or pause audio">
              ${ICONS.play}
            </button>
            <button type="button" class="audio-skip" id="skip-fwd">+15s</button>
          </div>
          <div class="audio-progress-wrap">
            <input type="range" class="audio-scrubber" id="audio-scrubber" min="0" max="100" value="0" step="0.1" aria-label="Audio progress">
            <div class="audio-times">
              <span id="audio-current">0:00</span>
              <span id="audio-total">${session.duration}</span>
            </div>
          </div>
          <div id="audio-status"></div>
        </div>
      `;

      const playBtn = stage.querySelector('#audio-play-btn');
      const skipBack = stage.querySelector('#skip-back');
      const skipFwd = stage.querySelector('#skip-fwd');
      const scrubber = stage.querySelector('#audio-scrubber');
      const currentEl = stage.querySelector('#audio-current');
      const totalEl = stage.querySelector('#audio-total');
      const orb = stage.querySelector('#breath-orb');
      const statusEl = stage.querySelector('#audio-status');

      if (!session.audioUrl) {
        statusEl.innerHTML = `<p class="media-notice">Audio preview slot — add your Cloudflare R2 MP3 URL in <code>js/sessions.js</code>.</p>`;
        playBtn.addEventListener('click', () => {
          orb.classList.toggle('playing');
          playBtn.innerHTML = orb.classList.contains('playing') ? ICONS.pause : ICONS.play;
        });
      } else {
        activeAudio = new Audio(session.audioUrl);
        activeAudio.preload = 'metadata';

        activeAudio.addEventListener('loadedmetadata', () => {
          totalEl.textContent = formatTime(activeAudio.duration);
        });

        activeAudio.addEventListener('timeupdate', () => {
          if (!activeAudio || !activeAudio.duration) return;
          scrubber.value = (activeAudio.currentTime / activeAudio.duration) * 100;
          currentEl.textContent = formatTime(activeAudio.currentTime);
        });

        activeAudio.addEventListener('ended', () => {
          orb.classList.remove('playing');
          playBtn.innerHTML = ICONS.play;
        });

        activeAudio.addEventListener('error', () => {
          statusEl.innerHTML = `<p class="media-notice">Unable to load audio file. Check the R2 public URL and CORS settings.</p>`;
          orb.classList.remove('playing');
          playBtn.innerHTML = ICONS.play;
        });

        playBtn.addEventListener('click', () => {
          if (activeAudio.paused) {
            activeAudio.play();
            orb.classList.add('playing');
            playBtn.innerHTML = ICONS.pause;
          } else {
            activeAudio.pause();
            orb.classList.remove('playing');
            playBtn.innerHTML = ICONS.play;
          }
        });

        skipBack.addEventListener('click', () => {
          activeAudio.currentTime = Math.max(0, activeAudio.currentTime - 15);
        });

        skipFwd.addEventListener('click', () => {
          if (activeAudio.duration) {
            activeAudio.currentTime = Math.min(activeAudio.duration, activeAudio.currentTime + 15);
          }
        });

        scrubber.addEventListener('input', () => {
          if (activeAudio.duration) {
            activeAudio.currentTime = (scrubber.value / 100) * activeAudio.duration;
          }
        });
      }
    }

    document.body.classList.add('modal-open');
    requestAnimationFrame(() => modal.classList.add('open'));
  }

  function closeTheaterModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('open');
    document.body.classList.remove('modal-open');

    if (activeAudio) {
      activeAudio.pause();
      activeAudio.src = '';
      activeAudio = null;
    }

    // Clear stage after transition so YouTube playback stops immediately
    setTimeout(() => {
      const stage = modalBackdrop.querySelector('#modal-stage');
      if (stage) stage.innerHTML = '';
    }, 300);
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
})();
