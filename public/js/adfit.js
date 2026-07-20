(() => {
  const SDK_SRC = 'https://t1.kakaocdn.net/kas/static/ba.min.js';
  const state = window.__dreamAdFit ||= { requested: new Set(), warned: new Set(), sdkRequested: false };
  const configScript = document.querySelector('script[data-adfit-config]');
  const config = (() => {
    try { return JSON.parse(configScript?.textContent || '{}'); }
    catch { return {}; }
  })();

  const warnOnce = (key, message) => {
    if (!config.dev || state.warned.has(key)) return;
    state.warned.add(key);
    console.warn(message);
  };
  const isDeniedHost = (host) => {
    const normalized = String(host || '').toLowerCase();
    return !normalized ||
      normalized === 'localhost' ||
      normalized === '127.0.0.1' ||
      normalized === '0.0.0.0' ||
      normalized.endsWith('.localhost') ||
      normalized.endsWith('.onrender.com') ||
      normalized.includes('preview');
  };
  const isAllowedHost = () => {
    const host = location.hostname.toLowerCase();
    const allowed = Array.isArray(config.allowedHosts) ? config.allowedHosts.map((item) => String(item).toLowerCase()) : [];
    return Boolean(config.enabled) && !isDeniedHost(host) && allowed.includes(host);
  };
  const isDesktop = () => matchMedia('(min-width: 760px)').matches;
  const useSideRail = () => Boolean(config.desktopSideRailEnabled) && matchMedia('(min-width: 1280px)').matches;
  const track = (event, props) => window.dreamAnalytics?.track?.(event, props);

  const loadSdkOnce = () => {
    if (state.sdkRequested || document.querySelector(`script[src="${SDK_SRC}"]`)) return;
    state.sdkRequested = true;
    const script = document.createElement('script');
    script.async = true;
    script.type = 'text/javascript';
    script.charset = 'utf-8';
    script.src = SDK_SRC;
    script.dataset.adfitSdk = 'true';
    document.body.append(script);
  };

  const observeSlot = (slot, placement, device) => {
    if (!('IntersectionObserver' in window)) return;
    let entered = false;
    let timer = 0;
    const props = { placement, device, page_type: slot.dataset.adPageType };
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      if (entry.isIntersecting && !entered) {
        entered = true;
        track('ad_slot_viewport_entered', props);
      }
      if (entry.intersectionRatio >= 0.5) {
        if (!timer) timer = window.setTimeout(() => {
          track('ad_slot_viewport_50_1s', props);
          observer.disconnect();
        }, 1000);
      } else if (timer) {
        window.clearTimeout(timer);
        timer = 0;
      }
    }, { threshold: [0, 0.5] });
    observer.observe(slot);
  };

  const createAd = (slot) => {
    const placement = slot.dataset.adPlacement;
    if (!placement || state.requested.has(placement)) return false;

    const sideRailRequested = slot.dataset.adSideSlot === 'true';
    const sideRailActive = useSideRail();
    if (sideRailRequested && !sideRailActive) return false;
    if (placement === 'detail.afterScenarios' && sideRailActive && document.querySelector('[data-ad-side-slot="true"]')) return false;

    const device = isDesktop() ? 'desktop' : 'mobile';
    const unit = device === 'desktop' ? slot.dataset.adDesktopUnit : slot.dataset.adMobileUnit;
    const width = device === 'desktop' ? slot.dataset.adDesktopWidth : slot.dataset.adMobileWidth;
    const height = device === 'desktop' ? slot.dataset.adDesktopHeight : slot.dataset.adMobileHeight;
    const frame = slot.querySelector('[data-adfit-frame]');

    if (!unit || !width || !height || !frame) {
      warnOnce(`missing:${placement}:${device}`, `[AdFit] ${placement} ${device} unit is missing`);
      slot.hidden = true;
      return false;
    }

    const ins = document.createElement('ins');
    ins.className = 'kakao_ad_area';
    ins.style.cssText = 'display:none;width:100%;';
    ins.dataset.adUnit = unit;
    ins.dataset.adWidth = width;
    ins.dataset.adHeight = height;
    frame.append(ins);
    slot.dataset.adfitInitialized = 'true';
    state.requested.add(placement);
    track('ad_slot_mounted', { placement, device, page_type: slot.dataset.adPageType });
    observeSlot(slot, placement, device);
    return true;
  };

  const init = () => {
    const slots = [...document.querySelectorAll('[data-adfit-slot]')];
    if (!slots.length) return;
    if (!isAllowedHost()) {
      slots.forEach((slot) => { slot.hidden = true; });
      return;
    }
    const created = slots.map(createAd).some(Boolean);
    if (created) loadSdkOnce();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
