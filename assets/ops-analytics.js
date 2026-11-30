(() => {
  const measurementId = document.currentScript?.dataset.measurementId;
  const testMode = new URLSearchParams(location.search).has('ops_qa');
  if (testMode) return;
  const sourceField = document.currentScript?.dataset.entryField;
  const channelField = document.currentScript?.dataset.channelField;
  const consentKey = 'portfolio-analytics-consent';
  const page = location.origin + location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
  let started = false;
  const tracked = document.body.dataset;
  const config = { page_location: page, page_referrer: document.referrer.split(/[?#]/)[0] };
  function leadChannel() {
    let channel = '';
    try { channel = sessionStorage.getItem('buyer-acquisition-channel') || ''; } catch (_) {}
    const landing = new URLSearchParams(location.search);
    if (landing.has('utm_source')) channel = 'campaign';
    if (!channel) {
      if (!document.referrer) channel = 'direct';
      else {
        const from = new URL(document.referrer).hostname;
        channel = /(^|\.)google\.[a-z.]+$|(^|\.)bing\.com$|(^|\.)duckduckgo\.com$/.test(from) ? 'organic' : 'referral';
      }
    }
    try { sessionStorage.setItem('buyer-acquisition-channel', channel); } catch (_) {}
    return channel;
  }
  if (sourceField && channelField) {
    const channel = leadChannel();
    document.querySelectorAll('a[href*="docs.google.com/forms/"]').forEach(link => {
      const destination = new URL(link.href);
      destination.searchParams.set(sourceField, page);
      destination.searchParams.set(channelField, channel);
      link.href = destination.href;
    });
  }
  if (!measurementId) return;
  function start() {
    if (started) return;
    started = true;
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.append(script);
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('js', new Date());
    gtag('config', measurementId, { ...config, allow_google_signals: false, allow_ad_personalization_signals: false, send_page_view: false });
    gtag('event', 'page_view', config);
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link) return;
      const buyer = link.matches('[data-inquiry]') || /^https:\/\/docs\.google\.com\/forms\//.test(link.href);
      const seller = (tracked.brand === 'golf-cart-parts' || location.pathname.includes('/golf-cart-parts/')) &&
        link.origin !== location.origin && /^(Buy at|View at|Shop at|Check availability)/i.test(link.textContent.trim());
      if (!buyer && !seller) return;
      gtag('event', seller ? 'seller_outbound' : 'inquiry_open', {
        ...config,
        target_host: new URL(link.href).hostname,
        transport_type: 'beacon',
      });
    });
  }
  function readConsent() {
    try { return localStorage.getItem(consentKey); } catch (_) { return 'declined'; }
  }
  function writeConsent(value) {
    try { localStorage.setItem(consentKey, value); } catch (_) {}
  }
  const saved=readConsent();
  if (saved === 'accepted') return start();
  if (saved === 'declined') return;
  const banner = document.createElement('aside');
  banner.setAttribute('aria-label','Website analytics preferences');
  banner.style.cssText = 'position:fixed;z-index:2147483640;bottom:14px;right:14px;max-width:min(345px,calc(100vw - 28px));background:#fff;color:#1d2c34;border:1px solid #cdd7db;border-radius:10px;padding:12px 14px;box-shadow:0 4px 24px #13273224;font:14px/1.5 system-ui;text-align:left';
  const text = document.createElement('p');
  text.textContent='Allow analytics to help us understand how customers use this website?';
  text.style.margin='0 0 8px';
  const buttons=document.createElement('div');
  buttons.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
  for(const [title,value,color] of [['Allow','accepted','#e4f1ed'],['Decline','declined','#fff']]){
    const button=document.createElement('button');
    button.type='button';button.textContent=title;
    button.style.cssText='min-height:44px;padding:6px 12px;border-radius:6px;border:1px solid #aabbbb;background:'+color+';color:#1d2c34;font:inherit;cursor:pointer';
    button.addEventListener('click',()=>{
      writeConsent(value);banner.remove();if(value==='accepted') start();
    });
    buttons.append(button);
  }
  banner.append(text,buttons);
  document.body.append(banner);
})();
