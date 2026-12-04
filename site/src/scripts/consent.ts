import { track } from './track';

const KEY = 'basa_consent_v1';
type Choice = { analytics: boolean; ads: boolean; ts: number };

function read(): Choice | null {
  try { const v = localStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch { return null; }
}
function write(c: Choice) {
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* armazenamento indisponível: a escolha vale só nesta visita */ }
}
let gtmLoaded = false;
function apply(c: Choice) {
  const w = window as any;
  w.gtag('consent', 'update', {
    analytics_storage: c.analytics ? 'granted' : 'denied',
    ad_storage: c.ads ? 'granted' : 'denied',
    ad_user_data: c.ads ? 'granted' : 'denied',
    ad_personalization: c.ads ? 'granted' : 'denied',
  });
  const id: string | null = w.__BASA_GTM_ID__;
  if (id && (c.analytics || c.ads) && !gtmLoaded) {
    gtmLoaded = true;
    w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(s);
  }
}

export function initConsent() {
  const box = document.querySelector<HTMLElement>('[data-consent]');
  if (!box) return;
  const prefs = box.querySelector<HTMLElement>('[data-consent-prefs]')!;
  const save = box.querySelector<HTMLButtonElement>('[data-consent-save]')!;
  const customize = box.querySelector<HTMLButtonElement>('[data-consent-customize]')!;
  const an = box.querySelector<HTMLInputElement>('[data-consent-analytics]')!;
  const ads = box.querySelector<HTMLInputElement>('[data-consent-ads]')!;
  const root = document.documentElement;

  const open = () => {
    const c = read();
    an.checked = !!c?.analytics; ads.checked = !!c?.ads;
    box.hidden = false;
    requestAnimationFrame(() => {
      box.setAttribute('data-open', '');
      root.style.setProperty('--consent-offset', `${box.offsetHeight + 12}px`);
    });
  };
  const close = () => {
    box.removeAttribute('data-open');
    root.style.removeProperty('--consent-offset');
    window.setTimeout(() => { box.hidden = true; }, 260);
  };
  const decide = (c: Choice, how: string) => { write(c); apply(c); track('consent_update', { analytics: c.analytics, ads: c.ads, method: how }); close(); };

  box.querySelector('[data-consent-accept]')!.addEventListener('click', () => decide({ analytics: true, ads: true, ts: Date.now() }, 'accept_all'));
  box.querySelector('[data-consent-reject]')!.addEventListener('click', () => decide({ analytics: false, ads: false, ts: Date.now() }, 'necessary_only'));
  save.addEventListener('click', () => decide({ analytics: an.checked, ads: ads.checked, ts: Date.now() }, 'custom'));
  customize.addEventListener('click', () => {
    const show = prefs.hidden;
    prefs.hidden = !show; save.hidden = !show;
    customize.setAttribute('aria-expanded', String(show));
    root.style.setProperty('--consent-offset', `${box.offsetHeight + 12}px`);
  });
  document.querySelectorAll('[data-consent-open]').forEach((b) => b.addEventListener('click', () => { prefs.hidden = false; save.hidden = false; customize.setAttribute('aria-expanded', 'true'); open(); }));

  const existing = read();
  if (existing) apply(existing);
  else window.setTimeout(open, 900); // não compete com a abertura do hero
}
