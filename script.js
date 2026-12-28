// ===== NAV SCROLL EFFECT =====
const nav = document.querySelector('.nav');
if (nav) {
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  });
}

// ===== MOBILE NAV TOGGLE =====
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

function openNav() {
  navLinks.classList.add('open');
  navToggle.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
  const spans = navToggle.querySelectorAll('span');
  spans[0].style.transform = 'translateY(7px) rotate(45deg)';
  spans[1].style.opacity = '0';
  spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
  const firstLink = navLinks.querySelector('a');
  if (firstLink) firstLink.focus();
}

function closeNav() {
  navLinks.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
  navToggle.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  navToggle.focus();
}

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    navLinks.classList.contains('open') ? closeNav() : openNav();
  });

  // Close on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => { if (navLinks.classList.contains('open')) closeNav(); });
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) closeNav();
  });

  // Click outside to close
  document.addEventListener('click', e => {
    if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && !navToggle.contains(e.target)) {
      closeNav();
    }
  });

  // Focus trap within open drawer
  document.addEventListener('keydown', e => {
    if (!navLinks.classList.contains('open') || e.key !== 'Tab') return;
    const focusable = Array.from(navLinks.querySelectorAll('a'));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) { last.focus(); e.preventDefault(); }
    } else {
      if (document.activeElement === last) { first.focus(); e.preventDefault(); }
    }
  });
}

matchMedia('(max-width: 1080px)').addEventListener('change', () => {
  if (navLinks.classList.contains('open')) closeNav();
});

// ===== ACTIVE NAV LINK =====
(function () {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (!a.hash && (a.pathname === location.pathname || (page === 'index.html' && href === '/'))) {
      a.classList.add('active');
    }
  });
})();


// Keep only a broad source and the landing page for the current tab.
function visitSource() {
  const ref = document.referrer ? new URL(document.referrer).hostname : '';
  const profile = new URLSearchParams(location.search).get('utm_campaign') === 'business_profile';
  const source = profile ? 'Google Business Profile'
    : /(^|\.)google\.com$/.test(ref) ? 'Google'
    : /(^|\.)bing\.com$/.test(ref) ? 'Bing'
    : ref && ref !== location.hostname ? 'Other referral' : 'Direct or unknown';
  const visit = { source, landing: location.pathname };
  try {
    const saved = sessionStorage.getItem('tcVisit');
    if (saved && !profile && (!ref || ref === location.hostname)) return JSON.parse(saved);
    sessionStorage.setItem('tcVisit', JSON.stringify(visit));
  } catch { /* Forms still work when browser storage is blocked. */ }
  return visit;
}
const visit = visitSource();

// Load GA4 only after opt-in. Keep ad features and automated form tracking off.
const measurementId = 'G-STYS5LSXF5';
const preferenceKey = 'tcAnalytics';
const notice = document.querySelector('#analytics-choice');
let analyticsEnabled = false;
function gtag() {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(arguments);
}
function enableAnalytics() {
  if (analyticsEnabled || location.hostname !== 'trenchcorellc.com') return;
  window['ga-disable-' + measurementId] = false;
  analyticsEnabled = true;
  gtag('consent', 'default', {
    analytics_storage: 'granted', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied'
  });
  gtag('js', new Date());
  const options = {
    allow_google_signals: false, allow_ad_personalization_signals: false,
    page_location: location.origin + location.pathname,
    page_referrer: document.referrer ? new URL(document.referrer).origin : ''
  };
  if (new URLSearchParams(location.search).get('utm_campaign') === 'business_profile') {
    Object.assign(options, { campaign_source: 'google', campaign_medium: 'organic', campaign_name: 'business_profile' });
  }
  gtag('config', measurementId, options);
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(tag);
}
if (notice) {
  document.querySelector('#analytics-settings').hidden = false;
  let choice;
  try { choice = localStorage.getItem(preferenceKey); } catch {}
  if (choice === 'yes') enableAnalytics();
  if (!choice && !navigator.globalPrivacyControl) notice.hidden = false;
  document.querySelector('#analytics-settings').addEventListener('click', () => {
    notice.hidden = false;
    notice.querySelector('button').focus();
  });
  for (const button of notice.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      notice.hidden = true;
      try { localStorage.setItem(preferenceKey, button.value); } catch {}
      if (button.value === 'yes') return enableAnalytics();
      window['ga-disable-' + measurementId] = true;
      for (const cookie of document.cookie.split(';')) {
        const key = cookie.split('=')[0].trim();
        if (!/^_ga($|_)/.test(key)) continue;
        document.cookie = key + '=; Max-Age=0; Path=/; Domain=trenchcorellc.com';
        document.cookie = key + '=; Max-Age=0; Path=/';
      }
      if (analyticsEnabled) location.reload();
    });
  }
}

// Never include form fields, email links or phone numbers in analytics.
function track(event) {
  if (analyticsEnabled) gtag('event', event, { send_to: measurementId });
}
document.querySelectorAll('a[href^="tel:"]').forEach(link => {
  link.addEventListener('click', () => track('phone_click'));
});
const quoteForm = document.querySelector('#quoteForm');
if (quoteForm) {
  const fields = quoteForm.elements;
  document.querySelectorAll('a[data-quote]').forEach(link => {
    link.addEventListener('click', () => {
      fields.serviceType.value = link.dataset.quote;
    });
  });
  const service = new URLSearchParams(location.search).get('service');
  if (service && Array.from(fields.serviceType.options).some(o => o.value === service)) {
    fields.serviceType.value = service;
  }
  quoteForm.addEventListener('input', () => track('quote_start'), { once: true });
  fields.description.addEventListener('input', () => {
    fields.description.setCustomValidity(fields.description.value.trim() ? '' : 'Describe your project.');
  });
  quoteForm.querySelectorAll('.email-draft').forEach(link => {
    link.addEventListener('click', () => {
      const body = ['Name: ' + fields.namedItem('name').value, 'Phone: ' + fields.phone.value,
        'Email: ' + fields.email.value, 'Location: ' + fields.city.value,
        'Service: ' + fields.serviceType.selectedOptions[0].text, fields.description.value].join('\n');
      link.href = 'mailto:Kevin@trenchcorellc.com?subject=Estimate%20request&body=' + encodeURIComponent(body);
      track('quote_email_click');
    });
  });
  quoteForm.addEventListener('submit', async event => {
    event.preventDefault();
    const button = quoteForm.querySelector('button[type=submit]');
    if (button.disabled || fields._honey.value) return;
    const error = quoteForm.querySelector('[role=alert]');
    error.hidden = true;
    button.disabled = true;
    button.textContent = 'Sending…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const data = new FormData(quoteForm);
      if (!data.get('email')) data.delete('email');
      data.set('page', location.pathname);
      data.set('source', visit.source);
      data.set('landing', visit.landing);
      const endpoint = quoteForm.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
      const response = await fetch(endpoint, {
        method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || ![true, 'true'].includes(result.success)) throw new Error('Unconfirmed');
      quoteForm.hidden = true;
      const success = document.querySelector('#formSuccess');
      success.classList.add('visible');
      success.focus();
      track('generate_lead');
    } catch {
      error.hidden = false;
      button.disabled = false;
      button.textContent = 'Request my estimate';
      error.scrollIntoView({ block: 'center' });
      track('quote_error');
    } finally {
      clearTimeout(timer);
    }
  });
}

// ===== SCROLL REVEAL =====
const revealEls = document.querySelectorAll(
  '.reveal, .why-item, .process-step, .testimonial-lead, .testimonial-compact, .service-detail-card, .section-intro, .section-header, .cta-banner .container'
);

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('has-reveal');
  const observer = new IntersectionObserver(
    entries => {
      let batchIndex = 0;
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = Math.min(batchIndex * 0.08, 0.32);
          if (el.classList.contains('reveal')) {
            el.style.transitionDelay = `${delay}s`;
            el.classList.add('visible');
          } else {
            el.style.transitionDelay = `${delay}s`;
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
          }
          observer.unobserve(el);
          batchIndex++;
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  revealEls.forEach(el => {
    if (!el.classList.contains('reveal')) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1), transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)';
    }
    observer.observe(el);
  });
}
