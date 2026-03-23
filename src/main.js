/**
 * Meme Mono — Trending Characters App
 * Entry point
 */
import './index.css';
import { fetchCharacters } from './api.js';
import { renderHero, renderTabs, renderGrid, renderSkeletons, initSettingsModal } from './ui.js';

let allCharacters = [];
let activeTab = 'all';

function filterByTab(tab) {
  if (tab === 'all') return allCharacters;
  return allCharacters.filter(c => c.media_type === tab);
}

function render() {
  const filtered = filterByTab(activeTab);
  const [hero, ...rest] = filtered;

  renderHero(hero, 1);
  renderTabs(activeTab, allCharacters, (tab) => {
    activeTab = tab;
    render();
  });
  renderGrid(rest, 2);
}

async function loadData() {
  renderSkeletons();
  allCharacters = await fetchCharacters('all');
  activeTab = 'all';
  render();
}

// ─── Init ──────────────────────────────────────
initSettingsModal(async () => {
  await loadData();
});

loadData();
