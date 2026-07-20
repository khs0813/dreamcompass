(() => {
  const root = document.querySelector('[data-dream-page]');
  if (!root) return;
  const dream = { slug: root.dataset.slug, name: root.dataset.name, emoji: root.dataset.emoji, path: location.pathname };
  window.dreamAnalytics?.track?.('dream_detail_view', { dream_slug: dream.slug, category_slug: root.dataset.category });
  const bookmarkKey = 'dream-compass:bookmarks:v1';
  const recentKey = 'dream-compass:recent:v1';
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  let recent = read(recentKey).filter((item) => item.slug !== dream.slug);
  recent.unshift({ ...dream, visitedAt: new Date().toISOString() });
  write(recentKey, recent.slice(0, 12));

  document.querySelectorAll('[data-bookmark]').forEach((button) => {
    const sync = () => {
      const saved = read(bookmarkKey).some((item) => item.slug === dream.slug);
      button.setAttribute('aria-pressed', String(saved));
      button.querySelector('[data-bookmark-label]').textContent = saved ? '저장됨' : '꿈 저장';
    };
    button.addEventListener('click', () => {
      let items = read(bookmarkKey);
      if (items.some((item) => item.slug === dream.slug)) { items = items.filter((item) => item.slug !== dream.slug); window.showToast?.('저장에서 삭제했습니다.'); }
      else { items.unshift({ ...dream, savedAt: new Date().toISOString() }); window.showToast?.('꿈을 저장했습니다.'); }
      write(bookmarkKey, items.slice(0, 40)); sync();
    });
    sync();
  });
})();
