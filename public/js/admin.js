(() => {
  const ART_STYLES = ['art-lavender', 'art-dusk', 'art-mist', 'art-sage-plum'];

  let passcode = '';
  let isLocalMode = false;
  let state = {
    categories: [],
    series: [],
    sessions: []
  };

  // DOM References
  const loginView = document.getElementById('login-view');
  const dashboardView = document.getElementById('dashboard-view');
  const loginForm = document.getElementById('login-form');
  const passcodeInput = document.getElementById('passcode-input');
  const loginError = document.getElementById('login-error');
  const localModeHint = document.getElementById('local-mode-hint');
  const localBanner = document.getElementById('local-banner');
  const logoutBtn = document.getElementById('logout-btn');
  const saveToast = document.getElementById('save-toast');

  // Video form
  const videoForm = document.getElementById('video-form');
  const videoEditId = document.getElementById('video-edit-id');
  const videoFormHeading = document.getElementById('video-form-heading');
  const videoSubmitBtn = document.getElementById('video-submit-btn');
  const cancelVideoEdit = document.getElementById('cancel-video-edit');
  const videoUrlInput = document.getElementById('video-url');
  const fetchTitleBtn = document.getElementById('fetch-title-btn');
  const ytPreview = document.getElementById('yt-preview');
  const ytPreviewImg = document.getElementById('yt-preview-img');
  const ytPreviewId = document.getElementById('yt-preview-id');
  const videoTitleInput = document.getElementById('video-title');
  const videoCategorySelect = document.getElementById('video-category');
  const videoDurationInput = document.getElementById('video-duration');
  const videoDescInput = document.getElementById('video-desc');
  const videoSeriesSelect = document.getElementById('video-series');
  const seriesOrderWrap = document.getElementById('series-order-wrap');
  const videoSeriesOrderInput = document.getElementById('video-series-order');
  const videoFeaturedInput = document.getElementById('video-featured');
  const adminVideoList = document.getElementById('admin-video-list');
  const adminVideoFilter = document.getElementById('admin-video-filter');
  const videoCountEl = document.getElementById('video-count');

  // Series form
  const seriesForm = document.getElementById('series-form');
  const seriesEditId = document.getElementById('series-edit-id');
  const seriesFormHeading = document.getElementById('series-form-heading');
  const seriesSubmitBtn = document.getElementById('series-submit-btn');
  const cancelSeriesEdit = document.getElementById('cancel-series-edit');
  const seriesTitleInput = document.getElementById('series-title');
  const seriesDescInput = document.getElementById('series-desc');
  const adminSeriesList = document.getElementById('admin-series-list');
  const seriesCountEl = document.getElementById('series-count');

  // Category form
  const categoryForm = document.getElementById('category-form');
  const categoryNameInput = document.getElementById('category-name');
  const adminCategoryList = document.getElementById('admin-category-list');
  const categoryCountEl = document.getElementById('category-count');

  /* ------------------------------------------------------------------------
     Utilities
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function slugify(str) {
    return String(str)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
  }

  function extractYouTubeId(input) {
    if (!input) return '';
    const trimmed = input.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

    try {
      const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
      if (url.hostname.includes('youtu.be')) {
        const id = url.pathname.replace(/^\//, '').split('/')[0];
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : '';
      }
      if (url.searchParams.get('v')) {
        const id = url.searchParams.get('v');
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : '';
      }
      const match = url.pathname.match(/\/(embed|shorts|live|v)\/([a-zA-Z0-9_-]{11})/);
      if (match) return match[2];
    } catch {
      // Fall through to regex check
    }

    const fallback = trimmed.match(/(?:v=|\/)([a-zA-Z0-9_-]{11})(?:[?&/]|$)/);
    return fallback ? fallback[1] : '';
  }

  let toastTimer = null;
  function showToast(msg, isError = false) {
    saveToast.textContent = msg;
    saveToast.className = `save-toast visible ${isError ? 'error' : ''}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      saveToast.classList.remove('visible');
    }, 3400);
  }

  /* ------------------------------------------------------------------------
     API & Persistence
     ------------------------------------------------------------------------ */
  async function detectEnvironment() {
    try {
      const res = await fetch('/api/library', { cache: 'no-store' });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        isLocalMode = true;
      }
    } catch {
      isLocalMode = true;
    }

    if (isLocalMode) {
      localModeHint.hidden = false;
    }
  }

  async function verifyPasscode(code) {
    if (isLocalMode) {
      return code === 'demo';
    }

    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${code}`
      },
      body: JSON.stringify({ action: 'verify' })
    });
    if (res.ok) return true;
    if (res.status === 429) {
      throw new Error('Too many attempts. Please wait 10 seconds and try again.');
    }

    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Incorrect passcode.');
  }

  async function fetchCurrentState() {
    const starter = window.UNWINDED_DATA || {
      categories: ['Guided Imagery', 'Stress & Focus', 'Sleep', 'Yoga'],
      series: [],
      sessions: []
    };

    if (isLocalMode) {
      const saved = localStorage.getItem('unwinded_local_library');
      state = saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(starter));
      return;
    }

    const res = await fetch('/api/library', { cache: 'no-store' });
    const payload = await res.json();
    if (payload.initialized && payload.data) {
      state = payload.data;
    } else {
      state = JSON.parse(JSON.stringify(starter));
    }
  }

  async function persistState(successMessage = 'Saved and published live') {
    if (isLocalMode) {
      localStorage.setItem('unwinded_local_library', JSON.stringify(state));
      showToast(`${successMessage} (local preview)`);
      return true;
    }

    showToast('Saving...');
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${passcode}`
        },
        body: JSON.stringify(state)
      });

      if (res.status === 429) {
        showToast('Too many rapid saves. Wait 10 seconds and try again.', true);
        return false;
      }

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showToast(err.error || 'Save failed. Please try again.', true);
        return false;
      }

      showToast(successMessage);
      return true;
    } catch {
      showToast('Network error while saving.', true);
      return false;
    }
  }

  /* ------------------------------------------------------------------------
     Login / Session
     ------------------------------------------------------------------------ */
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    const candidate = passcodeInput.value;

    try {
      const valid = await verifyPasscode(candidate);
      if (!valid) {
        loginError.textContent = 'Incorrect passcode.';
        loginError.hidden = false;
        return;
      }

      passcode = candidate;
      sessionStorage.setItem('unwinded_studio_key', passcode);
      await enterDashboard();
    } catch (err) {
      loginError.textContent = err.message || 'Unable to sign in.';
      loginError.hidden = false;
    }
  });

  logoutBtn.addEventListener('click', () => {
    passcode = '';
    sessionStorage.removeItem('unwinded_studio_key');
    dashboardView.hidden = true;
    logoutBtn.hidden = true;
    loginView.hidden = false;
    passcodeInput.value = '';
  });

  async function enterDashboard() {
    await fetchCurrentState();
    loginView.hidden = true;
    dashboardView.hidden = false;
    logoutBtn.hidden = false;
    localBanner.hidden = !isLocalMode;
    renderAll();
  }

  /* ------------------------------------------------------------------------
     Tabs
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      document.querySelectorAll('.admin-panel').forEach(p => {
        p.hidden = p.id !== `tab-${target}`;
      });
    });
  });

  /* ------------------------------------------------------------------------
     YouTube Preview & Auto-fill Title
     ------------------------------------------------------------------------ */
  function updateYouTubePreview() {
    const id = extractYouTubeId(videoUrlInput.value);
    if (id) {
      ytPreviewImg.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
      ytPreviewId.textContent = `YouTube ID detected: ${id}`;
      ytPreview.hidden = false;
    } else {
      ytPreview.hidden = true;
    }
  }

  videoUrlInput.addEventListener('input', updateYouTubePreview);

  fetchTitleBtn.addEventListener('click', async () => {
    const id = extractYouTubeId(videoUrlInput.value);
    if (!id) {
      showToast('Paste a valid YouTube link first.', true);
      return;
    }

    if (isLocalMode) {
      showToast('Auto-fill works once deployed to Cloudflare.');
      return;
    }

    fetchTitleBtn.disabled = true;
    fetchTitleBtn.textContent = 'Checking...';
    try {
      const res = await fetch(`/api/admin?oembed=${encodeURIComponent(id)}`, {
        headers: { 'Authorization': `Bearer ${passcode}` }
      });
      if (!res.ok) throw new Error();
      const meta = await res.json();
      if (meta.title) {
        videoTitleInput.value = meta.title;
        showToast('Title filled from YouTube');
      }
    } catch {
      showToast('Could not auto-fill title (video may be private).', true);
    } finally {
      fetchTitleBtn.disabled = false;
      fetchTitleBtn.textContent = 'Auto-fill';
    }
  });

  videoSeriesSelect.addEventListener('change', () => {
    const hasSeries = Boolean(videoSeriesSelect.value);
    seriesOrderWrap.hidden = !hasSeries;
    if (hasSeries && !videoSeriesOrderInput.value) {
      const existingCount = state.sessions.filter(s => s.seriesId === videoSeriesSelect.value).length;
      videoSeriesOrderInput.value = existingCount + 1;
    }
  });

  /* ------------------------------------------------------------------------
     CRUD: Videos
     ------------------------------------------------------------------------ */
  function resetVideoForm() {
    videoForm.reset();
    videoEditId.value = '';
    videoFormHeading.textContent = 'Add a Video';
    videoSubmitBtn.textContent = 'Publish Video';
    cancelVideoEdit.hidden = true;
    ytPreview.hidden = true;
    seriesOrderWrap.hidden = true;
  }

  cancelVideoEdit.addEventListener('click', resetVideoForm);

  videoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ytId = extractYouTubeId(videoUrlInput.value);
    if (!ytId) {
      showToast('Please paste a valid YouTube link.', true);
      videoUrlInput.focus();
      return;
    }

    const editingId = videoEditId.value;
    const selectedSeriesId = videoSeriesSelect.value || '';
    const record = {
      id: editingId || `${slugify(videoTitleInput.value)}-${Date.now().toString(36).slice(-4)}`,
      title: videoTitleInput.value.trim(),
      category: videoCategorySelect.value,
      duration: videoDurationInput.value.trim(),
      description: videoDescInput.value.trim(),
      youtubeId: ytId,
      seriesId: selectedSeriesId,
      seriesOrder: selectedSeriesId ? (Number(videoSeriesOrderInput.value) || 1) : null,
      featured: videoFeaturedInput.checked,
      artStyle: ART_STYLES[state.sessions.length % ART_STYLES.length]
    };

    if (editingId) {
      const idx = state.sessions.findIndex(s => s.id === editingId);
      if (idx !== -1) state.sessions[idx] = record;
    } else {
      state.sessions.unshift(record);
    }

    await persistState(editingId ? 'Video updated' : 'Video published');
    resetVideoForm();
    renderAll();
  });

  function startEditVideo(session) {
    videoEditId.value = session.id;
    videoUrlInput.value = session.youtubeId ? `https://youtu.be/${session.youtubeId}` : '';
    videoTitleInput.value = session.title || '';
    videoCategorySelect.value = session.category || (state.categories[0] || '');
    videoDurationInput.value = session.duration || '';
    videoDescInput.value = session.description || '';
    videoSeriesSelect.value = session.seriesId || '';
    seriesOrderWrap.hidden = !session.seriesId;
    videoSeriesOrderInput.value = session.seriesOrder || '';
    videoFeaturedInput.checked = Boolean(session.featured);

    updateYouTubePreview();
    videoFormHeading.textContent = 'Edit Video';
    videoSubmitBtn.textContent = 'Save Changes';
    cancelVideoEdit.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function deleteVideo(id) {
    const item = state.sessions.find(s => s.id === id);
    if (!item || !confirm(`Remove "${item.title}" from the website?`)) return;
    state.sessions = state.sessions.filter(s => s.id !== id);
    if (videoEditId.value === id) resetVideoForm();
    await persistState('Video removed');
    renderAll();
  }

  /* ------------------------------------------------------------------------
     CRUD: Series
     ------------------------------------------------------------------------ */
  function resetSeriesForm() {
    seriesForm.reset();
    seriesEditId.value = '';
    seriesFormHeading.textContent = 'Create a Series';
    seriesSubmitBtn.textContent = 'Save Series';
    cancelSeriesEdit.hidden = true;
  }

  cancelSeriesEdit.addEventListener('click', resetSeriesForm);

  seriesForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = seriesTitleInput.value.trim();
    if (!title) return;

    const editingId = seriesEditId.value;
    if (editingId) {
      const idx = state.series.findIndex(s => s.id === editingId);
      if (idx !== -1) {
        state.series[idx].title = title;
        state.series[idx].description = seriesDescInput.value.trim();
      }
    } else {
      let id = slugify(title);
      if (state.series.some(s => s.id === id)) id = `${id}-${Date.now().toString(36).slice(-3)}`;
      state.series.push({
        id,
        title,
        description: seriesDescInput.value.trim(),
        artStyle: ART_STYLES[state.series.length % ART_STYLES.length]
      });
    }

    await persistState(editingId ? 'Series updated' : 'Series created');
    resetSeriesForm();
    renderAll();
  });

  function startEditSeries(series) {
    seriesEditId.value = series.id;
    seriesTitleInput.value = series.title;
    seriesDescInput.value = series.description || '';
    seriesFormHeading.textContent = 'Edit Series';
    seriesSubmitBtn.textContent = 'Save Changes';
    cancelSeriesEdit.hidden = false;
  }

  async function deleteSeries(id) {
    const target = state.series.find(s => s.id === id);
    if (!target) return;
    if (!confirm(`Delete the "${target.title}" series? Videos inside it will stay in your Library as standalone videos.`)) return;

    state.series = state.series.filter(s => s.id !== id);
    state.sessions.forEach(v => {
      if (v.seriesId === id) {
        v.seriesId = '';
        v.seriesOrder = null;
      }
    });

    if (seriesEditId.value === id) resetSeriesForm();
    await persistState('Series deleted');
    renderAll();
  }

  /* ------------------------------------------------------------------------
     CRUD: Categories
     ------------------------------------------------------------------------ */
  categoryForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = categoryNameInput.value.trim();
    if (!name) return;

    if (state.categories.some(c => c.toLowerCase() === name.toLowerCase())) {
      showToast('That category already exists.', true);
      return;
    }

    state.categories.push(name);
    categoryNameInput.value = '';
    await persistState(`Added "${name}" category`);
    renderAll();
  });

  async function renameCategory(oldName) {
    const nextName = prompt(`Rename category "${oldName}" to:`, oldName);
    if (!nextName || !nextName.trim() || nextName.trim() === oldName) return;
    const clean = nextName.trim();

    const idx = state.categories.indexOf(oldName);
    if (idx !== -1) state.categories[idx] = clean;
    state.sessions.forEach(s => {
      if (s.category === oldName) s.category = clean;
    });

    await persistState(`Renamed category to "${clean}"`);
    renderAll();
  }

  async function deleteCategory(name) {
    const count = state.sessions.filter(s => s.category === name).length;
    const warning = count > 0
      ? `Delete "${name}"? ${count} video(s) currently use this category (they will remain visible under All).`
      : `Delete category "${name}"?`;
    if (!confirm(warning)) return;

    state.categories = state.categories.filter(c => c !== name);
    await persistState(`Removed "${name}" category`);
    renderAll();
  }

  /* ------------------------------------------------------------------------
     Render All Admin Lists & Dropdowns
     ------------------------------------------------------------------------ */
  function renderDropdowns() {
    const prevCat = videoCategorySelect.value;
    videoCategorySelect.innerHTML = state.categories
      .map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
      .join('');
    if (prevCat && state.categories.includes(prevCat)) videoCategorySelect.value = prevCat;

    const prevSeries = videoSeriesSelect.value;
    videoSeriesSelect.innerHTML = `<option value="">None (standalone video)</option>` +
      state.series.map(s => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.title)}</option>`).join('');
    if (prevSeries) videoSeriesSelect.value = prevSeries;

    const prevFilter = adminVideoFilter.value || 'ALL';
    adminVideoFilter.innerHTML = `<option value="ALL">All Videos</option>` +
      state.categories.map(c => `<option value="CAT:${escapeHtml(c)}">Category: ${escapeHtml(c)}</option>`).join('') +
      state.series.map(s => `<option value="SER:${escapeHtml(s.id)}">Series: ${escapeHtml(s.title)}</option>`).join('');
    adminVideoFilter.value = prevFilter;
  }

  function renderVideosList() {
    const filterVal = adminVideoFilter.value || 'ALL';
    let list = [...state.sessions];

    if (filterVal.startsWith('CAT:')) {
      const cat = filterVal.slice(4);
      list = list.filter(v => v.category === cat);
    } else if (filterVal.startsWith('SER:')) {
      const sid = filterVal.slice(4);
      list = list
        .filter(v => v.seriesId === sid)
        .sort((a, b) => (Number(a.seriesOrder) || 999) - (Number(b.seriesOrder) || 999));
    }

    videoCountEl.textContent = list.length;

    if (!list.length) {
      adminVideoList.innerHTML = `<p class="admin-empty">No videos in this view yet.</p>`;
      return;
    }

    adminVideoList.innerHTML = '';
    list.forEach(session => {
      const seriesObj = session.seriesId ? state.series.find(s => s.id === session.seriesId) : null;
      const seriesLabel = seriesObj
        ? `<span class="mini-pill accent">${escapeHtml(seriesObj.title)}${session.seriesOrder ? ` #${session.seriesOrder}` : ''}</span>`
        : '';
      const featuredLabel = session.featured ? `<span class="mini-pill">Featured</span>` : '';
      const thumb = session.youtubeId
        ? `<img src="https://i.ytimg.com/vi/${encodeURIComponent(session.youtubeId)}/default.jpg" alt="" class="admin-thumb">`
        : `<div class="admin-thumb placeholder">No YT</div>`;

      const row = document.createElement('div');
      row.className = 'admin-item';
      row.innerHTML = `
        <div class="admin-item-main">
          ${thumb}
          <div>
            <div class="admin-item-title">${escapeHtml(session.title)}</div>
            <div class="admin-item-meta">
              <span>${escapeHtml(session.category)}</span>
              <span>&middot;</span>
              <span>${escapeHtml(session.duration)}</span>
              ${seriesLabel}
              ${featuredLabel}
            </div>
          </div>
        </div>
        <div class="admin-item-actions">
          <button type="button" class="action-btn edit-btn">Edit</button>
          <button type="button" class="action-btn danger delete-btn">Delete</button>
        </div>
      `;

      row.querySelector('.edit-btn').addEventListener('click', () => startEditVideo(session));
      row.querySelector('.delete-btn').addEventListener('click', () => deleteVideo(session.id));
      adminVideoList.appendChild(row);
    });
  }

  function renderSeriesList() {
    seriesCountEl.textContent = state.series.length;
    if (!state.series.length) {
      adminSeriesList.innerHTML = `<p class="admin-empty">No series created yet.</p>`;
      return;
    }

    adminSeriesList.innerHTML = '';
    state.series.forEach(series => {
      const count = state.sessions.filter(v => v.seriesId === series.id).length;
      const row = document.createElement('div');
      row.className = 'admin-item';
      row.innerHTML = `
        <div>
          <div class="admin-item-title">${escapeHtml(series.title)}</div>
          <div class="admin-item-meta">
            <span>${count} ${count === 1 ? 'video' : 'videos'}</span>
            ${series.description ? `<span>&middot;</span><span>${escapeHtml(series.description.slice(0, 70))}${series.description.length > 70 ? '...' : ''}</span>` : ''}
          </div>
        </div>
        <div class="admin-item-actions">
          <button type="button" class="action-btn edit-btn">Edit</button>
          <button type="button" class="action-btn danger delete-btn">Delete</button>
        </div>
      `;

      row.querySelector('.edit-btn').addEventListener('click', () => startEditSeries(series));
      row.querySelector('.delete-btn').addEventListener('click', () => deleteSeries(series.id));
      adminSeriesList.appendChild(row);
    });
  }

  function renderCategoryList() {
    categoryCountEl.textContent = state.categories.length;
    if (!state.categories.length) {
      adminCategoryList.innerHTML = `<p class="admin-empty">No categories yet.</p>`;
      return;
    }

    adminCategoryList.innerHTML = '';
    state.categories.forEach(cat => {
      const count = state.sessions.filter(v => v.category === cat).length;
      const row = document.createElement('div');
      row.className = 'admin-item';
      row.innerHTML = `
        <div>
          <div class="admin-item-title">${escapeHtml(cat)}</div>
          <div class="admin-item-meta">${count} ${count === 1 ? 'video' : 'videos'}</div>
        </div>
        <div class="admin-item-actions">
          <button type="button" class="action-btn edit-btn">Rename</button>
          <button type="button" class="action-btn danger delete-btn">Delete</button>
        </div>
      `;

      row.querySelector('.edit-btn').addEventListener('click', () => renameCategory(cat));
      row.querySelector('.delete-btn').addEventListener('click', () => deleteCategory(cat));
      adminCategoryList.appendChild(row);
    });
  }

  function renderAll() {
    renderDropdowns();
    renderVideosList();
    renderSeriesList();
    renderCategoryList();
  }

  adminVideoFilter.addEventListener('change', renderVideosList);

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  detectEnvironment().then(async () => {
    const savedKey = sessionStorage.getItem('unwinded_studio_key');
    if (savedKey) {
      try {
        const ok = await verifyPasscode(savedKey);
        if (ok) {
          passcode = savedKey;
          await enterDashboard();
        }
      } catch {
        sessionStorage.removeItem('unwinded_studio_key');
      }
    }
  });
})();
