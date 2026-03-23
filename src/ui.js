/**
 * UI rendering module for the trending characters app.
 */
import { truncate, mediaTypeLabel, mediaTypeEmoji, escHtml } from './utils.js';
import { refreshCharacters } from './api.js';

// A placeholder image for when no image is available
const PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
    <rect fill="#1a1c2e" width="400" height="600"/>
    <text fill="#555" font-family="Inter,sans-serif" font-size="48" text-anchor="middle" x="200" y="310">?</text>
  </svg>`
);

/** Maximum popularity value for normalising bar widths */
function maxPop(characters) {
  return Math.max(...characters.map(c => c.popularity || 0), 1);
}

// ─── Hero ──────────────────────────────────────
export function renderHero(character, rank = 1) {
  const el = document.getElementById('hero');
  if (!character) {
    el.innerHTML = '';
    return;
  }
  const pop = character.popularity || 0;

  // For meme/icon types, the image IS the main visual
  const isMeme = character.media_type === 'meme';
  const isIcon = character.media_type === 'icon';
  const avatarSrc = character.image_url || PLACEHOLDER;
  const backdropSrc = character.backdrop_url || (isMeme ? character.image_url : null);

  el.innerHTML = `
    <div class="hero-card">
      ${backdropSrc
        ? `<img class="hero-backdrop" src="${backdropSrc}" alt="" loading="eager" />`
        : ''}
      <div class="hero-gradient"></div>
      <div class="hero-content">
        <img class="hero-avatar ${isMeme ? 'meme-avatar' : ''}" src="${avatarSrc}" alt="${escHtml(character.character_name || character.name)}" onerror="this.src='${PLACEHOLDER}'" />
        <div class="hero-info">
          <div class="hero-badge">
            <span class="rank">${rank}</span>
            正在热门
          </div>
          <h1 class="hero-character-name">${escHtml(character.character_name || character.name)}</h1>
          <div class="hero-media-title">
            <span class="media-tag ${character.media_type}">${mediaTypeEmoji(character.media_type)} ${mediaTypeLabel(character.media_type)}</span>
            ${escHtml(character.media_title)}${character.media_year ? ` (${character.media_year})` : ''}
          </div>
          <p class="hero-overview">${escHtml(character.overview)}</p>
          <div class="hero-popularity">
            <div class="bar-bg"><div class="bar-fill" style="width:${Math.min(pop, 100)}%"></div></div>
            <span class="score">${pop}</span>
          </div>
          ${character.external_url ? `<a href="${character.external_url}" target="_blank" rel="noopener" class="hero-link">查看详情 →</a>` : ''}
        </div>
      </div>
    </div>
  `;
}

// ─── Tabs ──────────────────────────────────────
const TABS = [
  { key: 'all', label: '全部' },
  { key: 'movie', label: '🎬 电影' },
  { key: 'tv', label: '📺 电视剧' },
  { key: 'game', label: '🎮 游戏' },
  { key: 'meme', label: '😂 Meme' },
  { key: 'icon', label: '🔥 Trending' },
];

export function renderTabs(activeTab, characters, onTabChange) {
  const el = document.getElementById('tabs');

  const counts = { all: characters.length };
  for (const c of characters) {
    counts[c.media_type] = (counts[c.media_type] || 0) + 1;
  }

  el.innerHTML = TABS.map(t => `
    <button class="tab-btn ${activeTab === t.key ? 'active' : ''}" data-tab="${t.key}">
      ${t.label}<span class="tab-count">${counts[t.key] || 0}</span>
    </button>
  `).join('');

  el.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => onTabChange(btn.dataset.tab));
  });
}

// ─── Character Grid ────────────────────────────
export function renderGrid(characters, startRank = 2) {
  const el = document.getElementById('mainGrid');
  const mp = maxPop(characters);

  if (characters.length === 0) {
    el.innerHTML = `
      <div class="empty-state">
        <div class="emoji">🔍</div>
        <h3>暂无该分类的内容</h3>
        <p>尝试切换到其他分类查看，或点击刷新获取最新数据</p>
      </div>
    `;
    return;
  }

  el.innerHTML = characters.map((c, i) => {
    const rank = startRank + i;
    const popPct = Math.round(((c.popularity || 0) / mp) * 100);
    const isMeme = c.media_type === 'meme';
    const linkAttr = c.external_url ? `onclick="window.open('${c.external_url}','_blank')"` : '';

    return `
      <article class="char-card ${isMeme ? 'meme-card' : ''}" style="animation-delay:${i * 0.06}s" title="${escHtml(c.character_name || c.name)} — ${escHtml(c.media_title)}" ${linkAttr}>
        <div class="char-card-img-wrap">
          <img class="char-card-img" src="${c.image_url || PLACEHOLDER}" alt="${escHtml(c.character_name || c.name)}" loading="lazy" onerror="this.src='${PLACEHOLDER}'" />
          <span class="char-card-rank">${rank}</span>
          <span class="char-card-tag media-tag ${c.media_type}">${mediaTypeLabel(c.media_type)}</span>
        </div>
        <div class="char-card-body">
          <div class="char-card-name">${escHtml(c.character_name || c.name)}</div>
          <div class="char-card-media">${escHtml(c.media_title)}${c.media_year ? ` (${c.media_year})` : ''}</div>
          <div class="char-card-pop">
            <div class="mini-bar"><div class="mini-fill" style="width:${popPct}%"></div></div>
            <span class="mini-score">${c.popularity || 0}</span>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

// ─── Skeletons ─────────────────────────────────
export function renderSkeletons(count = 8) {
  const grid = document.getElementById('mainGrid');
  const hero = document.getElementById('hero');

  hero.innerHTML = `
    <div class="hero-card" style="min-height:360px">
      <div style="position:absolute;inset:0;background:linear-gradient(110deg,var(--bg-secondary) 25%,hsla(228,16%,18%,1) 37%,var(--bg-secondary) 63%);background-size:200% 100%;animation:shimmer 1.5s ease infinite"></div>
    </div>
  `;

  grid.innerHTML = Array.from({ length: count }, () => `
    <div class="skeleton">
      <div class="skeleton-img"></div>
      <div class="skeleton-body">
        <div class="skeleton-line"></div>
        <div class="skeleton-line short"></div>
      </div>
    </div>
  `).join('');
}

// ─── Settings Modal → now a Refresh / Info modal ─
export function initSettingsModal(onRefresh) {
  const overlay = document.getElementById('modalOverlay');
  const modal = document.getElementById('settingsModal');
  const btn = document.getElementById('settingsBtn');

  function show() {
    modal.innerHTML = `
      <h2>🔄 数据刷新</h2>
      <p>点击下方按钮从所有数据源拉取最新热门数据。数据源包括：</p>
      <ul class="source-list">
        <li>🎬📺 TMDB — 热门电影 & 电视剧角色</li>
        <li>🎮 IGDB — 热门游戏角色</li>
        <li>😂 Imgflip — 热门 Meme 模板</li>
        <li>🔥 GitHub — Trending 开源项目图标</li>
      </ul>
      <div class="modal-actions">
        <button class="btn-secondary" id="modalCancel">取消</button>
        <button class="btn-primary" id="modalRefresh">🔄 立即刷新</button>
      </div>
      <div id="refreshStatus" class="refresh-status"></div>
    `;
    overlay.classList.add('visible');

    document.getElementById('modalCancel').addEventListener('click', hide);
    document.getElementById('modalRefresh').addEventListener('click', async () => {
      const statusEl = document.getElementById('refreshStatus');
      const refreshBtn = document.getElementById('modalRefresh');
      refreshBtn.disabled = true;
      refreshBtn.textContent = '⏳ 刷新中…';
      statusEl.textContent = '正在从各数据源拉取最新数据…';
      statusEl.className = 'refresh-status loading';

      const result = await refreshCharacters();

      if (result.success) {
        statusEl.textContent = `✅ 刷新成功！共获取 ${result.count} 条数据`;
        statusEl.className = 'refresh-status success';
        setTimeout(() => {
          hide();
          if (onRefresh) onRefresh();
        }, 1000);
      } else {
        statusEl.textContent = `❌ 刷新失败：${result.error || '未知错误'}`;
        statusEl.className = 'refresh-status error';
        refreshBtn.disabled = false;
        refreshBtn.textContent = '🔄 重试';
      }
    });
  }

  function hide() {
    overlay.classList.remove('visible');
  }

  btn.addEventListener('click', show);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) hide();
  });
}
