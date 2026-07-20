(async () => {
  const root = document.querySelector('[data-bookmarks-list]');
  const recentRoot = document.querySelector('[data-recent-list]');
  if (!root) return;
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; } };
  const index = await fetch('/data/dream-index.json').then((r) => r.json()).catch(() => []);
  const map = new Map(index.map((item) => [item.slug,item]));
  const render = (target, items, empty) => {
    target.replaceChildren();
    if (!items.length) { const box=document.createElement('div'); box.className='empty-state'; box.textContent=empty; target.append(box); return; }
    items.forEach((saved) => {
      const item = map.get(saved.slug) || saved;
      const link=document.createElement('a'); link.className='dream-card'; link.href=`/dream/${saved.slug}/`;
      const icon=document.createElement('span'); icon.className='dream-card-icon'; icon.textContent=item.emoji || '☾';
      const body=document.createElement('span'); body.className='dream-card-body';
      const meta=document.createElement('span'); meta.className='dream-card-meta'; meta.textContent='저장한 꿈';
      const strong=document.createElement('strong'); strong.textContent=`${item.name} 꿈해몽`;
      const summary=document.createElement('span'); summary.textContent=item.summary || '꿈의 상황별 의미를 확인하세요.';
      const arrow=document.createElement('span'); arrow.className='dream-card-arrow'; arrow.textContent='→';
      body.append(meta,strong,summary); link.append(icon,body,arrow); target.append(link);
    });
  };
  render(root,read('dream-compass:bookmarks:v1'),'저장한 꿈이 없습니다. 꿈해몽 페이지의 ‘꿈 저장’ 버튼을 눌러 보세요.');
  if (recentRoot) render(recentRoot,read('dream-compass:recent:v1'),'최근 본 꿈이 없습니다.');
  document.querySelector('[data-clear-bookmarks]')?.addEventListener('click', () => {
    if (!confirm('저장한 꿈을 모두 삭제할까요?')) return;
    localStorage.removeItem('dream-compass:bookmarks:v1'); render(root,[],'저장한 꿈이 없습니다.'); window.showToast?.('저장 목록을 비웠습니다.');
  });
})();
