(function () {
  'use strict';

  if (location.hostname !== 'busandrop.vercel.app') return;
  try { if (localStorage.getItem('bd-internal') === '1') return; } catch (_) {}

  const SCREEN_PATH = {
    login: '/busandrop/login',
    home: '/busandrop/home',
    stores: '/busandrop/stores',
    dropplan: '/busandrop/dropplan',
    saved: '/busandrop/saved',
    profile: '/busandrop/profile',
  };

  const params = new URLSearchParams(location.search);
  const utmSource = params.get('utm_source') || '';
  const utmMedium = params.get('utm_medium') || '';
  const utmCampaign = params.get('utm_campaign') || '';
  const utmContent = params.get('utm_content') || '';

  const ua = navigator.userAgent;
  const nativePlatform = window.BUSAN_NATIVE_PLATFORM;
  const isBusanApp = nativePlatform === 'ios' || nativePlatform === 'android' || /BusanDropApp/.test(ua);
  const platform = nativePlatform === 'ios' ? 'ios' : nativePlatform === 'android' ? 'android' : isBusanApp && /Android/.test(ua) ? 'android'
    : isBusanApp ? 'ios'
    : 'web';

  let lastScreen = null;
  const counted = new Set();

  function send(body) {
    try {
      return fetch('/api/busandrop/count', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        keepalive: true,
      }).then(function (response) {
        if (!response.ok) throw Error('count_http_' + response.status);
      }).catch(function () {
        // Increment RPCs are not idempotent: do not blindly retry a timeout.
        window.dispatchEvent(new CustomEvent('busan-page-count-error', { detail: { page: body.page, action: body.action || 'page_view' } }));
      });
    } catch (_) {}
  }

  // Channel acquisition is a document entry, independent of the destination screen.
  const channelEntry = /^(yt|ig|rn|xhs)/.test(utmContent) && !!utmSource;
  if (channelEntry || isBusanApp) {
    counted.add('/busandrop/login');
    const entryBody = { page: '/busandrop/login', platform };
    if (channelEntry) Object.assign(entryBody, { utm_source: utmSource, utm_medium: utmMedium, utm_campaign: utmCampaign, utm_content: utmContent });
    send(entryBody);
  }

  function countScreen(screen) {
    const page = SCREEN_PATH[screen];
    if (!page || document.hidden) return;
    // An intro overlay can cover the login screen before it is actually shown.
    const intro = document.querySelector('#appLaunchIntro');
    if (intro && !intro.hidden) return;
    // A restored session may enter home without rendering login. Acquisition
    // counts one entry per document; page-view counters remain independent.
    if (screen === 'home' && platform === 'web' && !counted.has('/busandrop/login')) {
      counted.add('/busandrop/login');
      send({ page: '/busandrop/login', platform });
    }
    if (page === lastScreen) return;
    lastScreen = page;
    // Preserve the existing rule: each primary URL counts once per document load.
    if (counted.has(page)) return;
    counted.add(page);

    const body = { page, platform };
    if (page === '/busandrop/login' && utmSource) {
      body.utm_source = utmSource;
      if (utmMedium) body.utm_medium = utmMedium;
      if (utmCampaign) body.utm_campaign = utmCampaign;
      if (utmContent) body.utm_content = utmContent;
    }
    send(body);
  }

  // render 래핑 — analytics.js와 동일 패턴
  if (typeof render === 'function') {
    const prevRender = render;
    render = function () {
      prevRender.apply(this, arguments);
      if (typeof state !== 'undefined') countScreen(state.screen);
    };
    if (typeof state !== 'undefined') countScreen(state.screen);
  }

  // Count login only after the intro is dismissed, and resume visible entries.
  const intro = document.querySelector('#appLaunchIntro');
  if (intro && typeof MutationObserver !== 'undefined') {
    new MutationObserver(function () { if (typeof state !== 'undefined') countScreen(state.screen); })
      .observe(intro, { attributes: true, attributeFilter: ['hidden'] });
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && typeof state !== 'undefined') countScreen(state.screen);
  });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted && typeof state !== 'undefined') { lastScreen = null; countScreen(state.screen); }
  });

  // 이벤트 상세 오픈 훅
  const prevOpen = window.BUSAN_OPEN_EVENT_DETAIL;
  if (typeof prevOpen === 'function') {
    window.BUSAN_OPEN_EVENT_DETAIL = function (item) {
      const result = prevOpen.apply(this, arguments);
      const catalog = window.BUSAN_EVENT_CATALOG || [];
      const entry = catalog.find(function (e) { return e.brand === item?.brand; });
      if (entry && entry.id) {
        send({ page: '/busandrop/stores', event_id: entry.id, action: 'view', platform });
      }
      return result;
    };
  }

  // 저장 버튼 클릭 훅
  document.addEventListener('click', function (e) {
    const el = e.target && e.target.closest && e.target.closest('[data-event-social-save]');
    if (!el) return;
    const isSaving = el.getAttribute('aria-pressed') !== 'true';
    if (!isSaving) return;
    const eventId = el.dataset.eventSocialSave;
    if (!eventId) return;
    send({ page: '/busandrop/stores', event_id: eventId, action: 'save', platform });
  }, true);
}());
