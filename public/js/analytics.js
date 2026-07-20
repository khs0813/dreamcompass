(() => {
  const allowedEvents = new Set([
    'ad_slot_mounted',
    'ad_slot_viewport_entered',
    'ad_slot_viewport_50_1s',
    'search_result_click',
    'dream_detail_view',
    'related_dream_click',
    'category_dream_click'
  ]);
  const allowedProps = new Set([
    'route',
    'page_type',
    'placement',
    'device',
    'dream_slug',
    'category_slug',
    'experiment_variant'
  ]);
  const context = () => ({
    route: location.pathname,
    page_type: document.body.dataset.pageType,
    dream_slug: document.body.dataset.dreamSlug,
    category_slug: document.body.dataset.categorySlug
  });
  const clean = (props) => Object.fromEntries(
    Object.entries({ ...context(), ...props })
      .filter(([key, value]) => allowedProps.has(key) && value !== undefined && value !== '')
      .map(([key, value]) => [key, String(value).slice(0, 120)])
  );

  window.dreamAnalytics = {
    track(event, props = {}) {
      if (!allowedEvents.has(event) || typeof window.gtag !== 'function') return;
      window.gtag('event', event, clean(props));
    }
  };

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('[data-analytics-event]') : null;
    if (!target) return;
    window.dreamAnalytics.track(target.dataset.analyticsEvent, {
      dream_slug: target.dataset.dreamSlug,
      category_slug: target.dataset.categorySlug,
      experiment_variant: target.dataset.experimentVariant
    });
  });
})();
