/* ============================================================
   Naseem Kitchen – app.js
   ============================================================ */

// Requests go through our Vercel serverless proxy (keeps the API key server-side)
const API_URL = '/api/chat';
// ── DOM refs ──────────────────────────────────────────────
const searchInput  = document.getElementById('searchInput');
const searchBtn    = document.getElementById('searchBtn');
const welcomeState = document.getElementById('welcomeState');
const loadingState = document.getElementById('loadingState');
const errorState   = document.getElementById('errorState');
const errorText    = document.getElementById('errorText');
const resultsState = document.getElementById('resultsState');
const playerOverlay = document.getElementById('playerOverlay');
const playerIframe  = document.getElementById('playerIframe');
const playerTitle   = document.getElementById('playerTitle');

// ── Keyboard shortcut ─────────────────────────────────────
searchInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') doSearch();
});

// ── Close player by clicking backdrop ────────────────────
playerOverlay.addEventListener('click', e => {
  if (e.target === playerOverlay) closePlayer();
});

// ── ESC to close player ───────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closePlayer();
});

// ── Quick search from suggestion chips ───────────────────
function quickSearch(dish) {
  searchInput.value = dish;
  doSearch();
}

// ── State helpers ─────────────────────────────────────────
function showState(id) {
  [welcomeState, loadingState, resultsState, errorState].forEach(el => {
    el.classList.add('hidden');
  });
  document.getElementById(id).classList.remove('hidden');
}

// ── Main search ───────────────────────────────────────────
async function doSearch() {
  const query = searchInput.value.trim();
  if (!query) {
    searchInput.focus();
    return;
  }

  searchBtn.disabled = true;
  showState('loadingState');

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ prompt: buildPrompt(query) })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err?.error || `API error ${response.status}`);
    }

    const data = await response.json();
    const raw  = data.text || '';
    const clean = raw.replace(/```json|```/g, '').trim();

    let recipe;
    try {
      recipe = JSON.parse(clean);
    } catch {
      // Try to extract JSON object from the response
      const match = clean.match(/\{[\s\S]*\}/);
      if (!match) throw new Error('Could not parse recipe data.');
      recipe = JSON.parse(match[0]);
    }

    renderResults(recipe);

  } catch (err) {
    console.error('Search error:', err);
    errorText.textContent = err.message.includes('API')
      ? `API error: ${err.message}. Check your API key in vercel.json.`
      : 'Could not load the recipe. Please try again.';
    showState('errorState');
  } finally {
    searchBtn.disabled = false;
  }
}

// ── Prompt builder ────────────────────────────────────────
function buildPrompt(dish) {
  return `You are a culinary expert. Return ONLY a valid JSON object (no markdown fences, no extra text) for the dish: "${dish}"

Required JSON structure:
{
  "name": "Full dish name",
  "tagline": "One evocative descriptive sentence",
  "origin": "Country or region of origin",
  "cuisine": "Cuisine type (e.g. Middle Eastern, South Asian)",
  "time": "Total prep and cook time (e.g. 1 hr 30 min)",
  "difficulty": "Easy / Medium / Hard",
  "servings": "Number of servings",
  "ingredients": [
    "quantity + ingredient (e.g. 2 cups basmati rice)",
    "..."
  ],
  "steps": [
    "Full instruction for step 1",
    "Full instruction for step 2",
    "..."
  ],
  "history": "Write 2–3 detailed paragraphs about the historical origins, cultural significance, evolution through time, and interesting anecdotes related to this dish. Include specific dates, empires, trade routes, or famous mentions where relevant. Separate paragraphs with \\n\\n.",
  "videos": [
    {
      "title": "Descriptive title of the YouTube video",
      "channel": "YouTube channel name",
      "videoId": "REAL_YOUTUBE_VIDEO_ID",
      "views": "Estimated views e.g. 3.2M"
    },
    { "title": "...", "channel": "...", "videoId": "...", "views": "..." },
    { "title": "...", "channel": "...", "videoId": "...", "views": "..." }
  ]
}

For the videos array: provide REAL YouTube video IDs from well-known food channels (e.g. Tasty, Bon Appétit, Joshua Weissman, Food Wishes, Internet Shaquille, Ethan Chlebowski, Seonkyoung Longest, Chef John, etc.) for highly-viewed tutorials of this specific dish. The videoId must be the actual 11-character YouTube ID.`;
}

// ── Render results ────────────────────────────────────────
function renderResults(r) {
  const ingredientItems = (r.ingredients || [])
    .map(i => `<li>${escHtml(i)}</li>`)
    .join('');

  const stepItems = (r.steps || [])
    .map(s => `<li>${escHtml(s)}</li>`)
    .join('');

  const historyHtml = (r.history || '')
    .split(/\n\n+/)
    .map(p => `<p>${escHtml(p)}</p>`)
    .join('');

  const videoCards = (r.videos || [])
    .map(v => buildVideoCard(v))
    .join('');

  resultsState.innerHTML = `
    <div class="recipe-header">
      <div class="recipe-badge">${escHtml(r.cuisine || r.origin || 'Recipe')}</div>
      <h2 class="recipe-name">${escHtml(r.name)}</h2>
      <p class="recipe-tagline">${escHtml(r.tagline || '')}</p>
      <div class="meta-bar">
        ${r.time       ? `<span class="meta-pill">⏱ ${escHtml(r.time)}</span>` : ''}
        ${r.servings   ? `<span class="meta-pill">🍽 ${escHtml(r.servings)}</span>` : ''}
        ${r.origin     ? `<span class="meta-pill">📍 ${escHtml(r.origin)}</span>` : ''}
        ${r.difficulty ? `<span class="meta-pill">⚡ ${escHtml(r.difficulty)}</span>` : ''}
      </div>
    </div>

    <div class="content-grid">
      <div class="card">
        <div class="card-label">Ingredients</div>
        <ul class="ingredient-list">${ingredientItems}</ul>
      </div>

      <div class="card">
        <div class="card-label">Method</div>
        <ol class="step-list">${stepItems}</ol>
      </div>

      <div class="history-card">
        <div class="card-label">History &amp; Origins</div>
        ${historyHtml}
      </div>
    </div>

    <section class="videos-section">
      <h3 class="section-heading">Watch &amp; Learn</h3>
      <div class="videos-grid">${videoCards}</div>
    </section>
  `;

  showState('resultsState');

  // Smooth scroll to results
  resultsState.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Build a video card ────────────────────────────────────
function buildVideoCard(v) {
  const id      = escAttr(v.videoId || '');
  const title   = escHtml(v.title   || 'Watch Recipe Video');
  const channel = escHtml(v.channel || '');
  const views   = escHtml(v.views   || '');

  return `
    <button class="video-card" onclick="playVideo('${id}', '${escAttr(v.title || '')}')" aria-label="Play: ${title}">
      <div class="video-thumb">
        <img
          src="https://img.youtube.com/vi/${id}/mqdefault.jpg"
          alt="${title}"
          loading="lazy"
          onerror="this.style.visibility='hidden'"
        />
        <div class="play-btn" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
        </div>
      </div>
      <div class="video-info">
        <div class="video-title">${title}</div>
        ${channel ? `<div class="video-channel">${channel}</div>` : ''}
        ${views   ? `<div class="video-views">▶ ${views} views</div>` : ''}
      </div>
    </button>
  `;
}

// ── Player controls ───────────────────────────────────────
function playVideo(videoId, title) {
  if (!videoId) return;
  playerTitle.textContent = title || 'Now playing';
  playerIframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
  playerOverlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closePlayer() {
  playerIframe.src = '';
  playerOverlay.classList.add('hidden');
  document.body.style.overflow = '';
}

// ── Escape helpers ────────────────────────────────────────
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escAttr(str) {
  return String(str).replace(/'/g, "\\'").replace(/"/g, '&quot;');
}
