/** Utility helpers */

export function truncate(str, len = 120) {
  if (!str) return '';
  return str.length > len ? str.slice(0, len) + '…' : str;
}

export function mediaTypeLabel(type) {
  const map = {
    movie: '电影',
    tv: '电视剧',
    game: '游戏',
    meme: 'Meme',
    icon: 'Trending',
  };
  return map[type] || type;
}

export function mediaTypeEmoji(type) {
  const map = {
    movie: '🎬',
    tv: '📺',
    game: '🎮',
    meme: '😂',
    icon: '🔥',
  };
  return map[type] || '🎭';
}

/**
 * Create a sanitised HTML string (basic sanitisation).
 */
export function escHtml(str) {
  const el = document.createElement('span');
  el.textContent = str || '';
  return el.innerHTML;
}
