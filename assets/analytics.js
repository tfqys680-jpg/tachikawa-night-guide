(() => {
  'use strict';
  const id = 'G-KWTKLCZK6G';
  const host = 'tachikawa-night.jp';
  const key = 'night-guide:analytics:v1';
  const panel = document.getElementById('access-choice');
  const settings = document.getElementById('access-settings');
  if (!panel || !settings || panel.dataset.ready) return;
  panel.dataset.ready = '1';
  const privacy = () => navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  const eligible = location.protocol === 'https:' &&
    [host, 'www.' + host].includes(location.hostname) &&
    /^\/(?:(?:index|chess|candydrop|chicchi|jobs)\.html)?$/.test(location.pathname);
  const off = 'ga-disable-' + id;
  let loaded = false;
  function read() {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function stop() {
    window[off] = true;
    // Only this property's first-party GA cookies use this prefix.
    for (const part of document.cookie.split(';')) {
      const name = part.split('=')[0].trim();
      if (!/^tnight_ga(?:_|$)/.test(name)) continue;
      document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
    }
  }
  function enable() {
    if (!eligible || privacy() || read() !== 'yes') return;
    window[off] = false;
    if (loaded || window.gtag || document.querySelector('script[src*="googletagmanager.com/"]')) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    let referrer = '';
    try {
      const ref = new URL(document.referrer);
      if (['http:', 'https:'].includes(ref.protocol)) referrer = ref.origin + '/';
    } catch { /* No usable referrer. */ }
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('set', {
      page_location: location.origin + location.pathname,
      page_referrer: referrer,
      allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_prefix: 'tnight', cookie_domain: 'none', cookie_expires: 7776000
    });
    gtag('config', id, { send_page_view: true });
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(tag);
    document.addEventListener('click', e => {
      if (e.isTrusted && !window[off] && read() === 'yes' && !privacy() &&
          e.target.closest?.('a[href^="tel:"]')) {
        gtag('event', 'phone_tap', { send_to: id });
      }
    }, true);
  }
  function sync() {
    const choice = read();
    settings.hidden = false;
    panel.hidden = privacy() || ['yes','no'].includes(choice);
    if (privacy()) {
      settings.textContent = 'ブラウザの設定によりアクセス解析は停止中です';
      settings.disabled = true;
    }
    if (choice === 'yes' && !privacy()) enable();
    else if (loaded || privacy() || choice === 'no') stop();
  }
  settings.addEventListener('click', () => {
    panel.hidden = false;
    panel.querySelector('button').focus();
  });
  panel.addEventListener('click', e => {
    const choice = e.target.dataset.choice;
    if (!['yes','no'].includes(choice)) return;
    if (choice === 'no') stop();
    try { localStorage.setItem(key, choice); }
    catch {
      panel.hidden = true;
      settings.textContent = '設定を保存できないためアクセス解析は停止中です';
      return;
    }
    sync();
  });
  window.addEventListener('storage', e => { if (!e.key || e.key === key) sync(); });
  window.addEventListener('pageshow', sync);
  sync();
})();
