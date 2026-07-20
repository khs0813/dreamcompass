(() => {
  let indexPromise;
  const loadIndex = () => indexPromise ||= fetch('/data/dream-index.json').then((response) => {
    if (!response.ok) throw new Error('search index');
    return response.json();
  });
  const normalize = (value) => String(value || '').toLowerCase().replace(/\s+/g, '').replace(/꿈(해몽|풀이)?$/g, '');
  const scoreItem = (item, query) => {
    const q = normalize(query);
    const name = normalize(item.name);
    const aliases = item.aliases.map(normalize);
    if (!q) return 0;
    if (name === q) return 100;
    if (aliases.includes(q)) return 95;
    if (name.startsWith(q)) return 85;
    if (aliases.some((alias) => alias.startsWith(q))) return 80;
    if (name.includes(q)) return 70;
    if (aliases.some((alias) => alias.includes(q) || q.includes(alias))) return 65;
    if (normalize(item.summary).includes(q)) return 45;
    return 0;
  };
  const categoryNames = { animals:'동물 꿈', people:'사람과 관계 꿈', 'body-emotion':'몸과 감정 꿈', nature:'자연과 날씨 꿈', 'places-transport':'장소와 이동 꿈', 'objects-money':'물건과 재물 꿈', 'events-actions':'행동과 사건 꿈', 'mystery-change':'미스터리와 변화 꿈' };

  document.querySelectorAll('[data-dream-search]').forEach((root) => {
    const form = root.querySelector('[data-search-form]');
    const input = root.querySelector('[data-search-input]');
    const results = root.querySelector('[data-search-results]');
    const clear = root.querySelector('[data-search-clear]');
    let lastItems = [];

    const render = async () => {
      const query = input.value.trim();
      clear.hidden = !query;
      if (!query) { results.hidden = true; results.replaceChildren(); return; }
      try {
        const index = await loadIndex();
        lastItems = index.map((item) => ({ item, score: scoreItem(item, query) })).filter((entry) => entry.score > 0).sort((a,b) => b.score - a.score || a.item.name.localeCompare(b.item.name, 'ko')).slice(0, 8).map((entry) => entry.item);
        results.replaceChildren();
        if (!lastItems.length) {
          const empty = document.createElement('div'); empty.className = 'search-empty'; empty.textContent = '일치하는 상징이 없습니다. 더 짧은 단어로 검색해 보세요.'; results.append(empty);
        } else {
          lastItems.forEach((item) => {
            const link = document.createElement('a'); link.className = 'search-result'; link.href = `/dream/${item.slug}/`;
            link.dataset.analyticsEvent = 'search_result_click';
            link.dataset.dreamSlug = item.slug;
            link.dataset.categorySlug = item.category;
            const icon = document.createElement('span'); icon.className = 'search-result-icon'; icon.setAttribute('aria-hidden','true'); icon.textContent = item.emoji;
            const body = document.createElement('span');
            const strong = document.createElement('strong'); strong.textContent = `${item.name} 꿈해몽`;
            const small = document.createElement('small'); small.textContent = `${categoryNames[item.category] || ''} · ${item.summary}`;
            const arrow = document.createElement('span'); arrow.setAttribute('aria-hidden','true'); arrow.textContent = '→';
            body.append(strong, small); link.append(icon, body, arrow); results.append(link);
          });
        }
        results.hidden = false;
      } catch { results.hidden = false; results.textContent = '검색 데이터를 불러오지 못했습니다.'; }
    };

    let timer;
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(render, 90); });
    input.addEventListener('focus', () => { if (input.value.trim()) render(); });
    clear.addEventListener('click', () => { input.value = ''; render(); input.focus(); });
    root.querySelectorAll('[data-query]').forEach((button) => button.addEventListener('click', () => { input.value = button.dataset.query || ''; render(); input.focus(); }));
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      await render();
      if (lastItems.length) location.href = `/dream/${lastItems[0].slug}/`;
      else input.focus();
    });
    document.addEventListener('click', (event) => { if (!root.contains(event.target)) results.hidden = true; });
    input.addEventListener('keydown', (event) => { if (event.key === 'Escape') results.hidden = true; });
    const params = new URLSearchParams(location.search);
    const initial = params.get('q');
    if (initial && !input.value) { input.value = initial; render(); }
  });
})();
