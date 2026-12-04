import { track } from './track';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Header: transparente no topo → sólido; some ao rolar para baixo e volta ao subir */
export function initHeader() {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;
  let lastY = window.scrollY;
  let ticking = false;
  const menuOpen = () => header.querySelector('[data-menu-toggle]')?.getAttribute('aria-expanded') === 'true';
  const update = () => {
    const y = window.scrollY;
    header.dataset.state = y > 24 || menuOpen() ? 'solid' : 'top';
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (!menuOpen() && !header.contains(document.activeElement)) {
      if (goingDown && y > 480) header.dataset.hidden = 'true';
      else if (goingUp || y < 480) header.dataset.hidden = 'false';
    }
    lastY = y;
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  header.addEventListener('focusin', () => { header.dataset.hidden = 'false'; });
  update();
}

/* Menu mobile: abre/fecha, Esc, foco preso, sem rolagem do fundo */
export function initMenu() {
  const btn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const menu = document.querySelector<HTMLElement>('[data-menu]');
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!btn || !menu || !header) return;
  const label = btn.querySelector('[data-menu-label]')!;
  let closeTimer = 0;
  const focusables = () => Array.from(header.querySelectorAll<HTMLElement>('[data-menu-toggle], [data-menu] a, [data-menu] button')).filter((e) => !e.closest('[hidden]'));
  const open = () => {
    window.clearTimeout(closeTimer);
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    label.textContent = 'Fechar menu';
    header.dataset.state = 'solid';
    header.dataset.hidden = 'false';
    document.documentElement.classList.add('no-scroll');
    requestAnimationFrame(() => menu.setAttribute('data-open', ''));
  };
  const close = (returnFocus = true) => {
    btn.setAttribute('aria-expanded', 'false');
    label.textContent = 'Abrir menu';
    menu.removeAttribute('data-open');
    document.documentElement.classList.remove('no-scroll');
    header.dataset.state = window.scrollY > 24 ? 'solid' : 'top';
    closeTimer = window.setTimeout(() => { menu.hidden = true; }, reduced() ? 0 : 260);
    if (returnFocus) btn.focus();
  };
  btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? close() : open()));
  document.addEventListener('keydown', (e) => {
    if (btn.getAttribute('aria-expanded') !== 'true') return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab') {
      const f = focusables(); const first = f[0]; const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  menu.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) close(false); });
  window.matchMedia('(min-width: 1100px)').addEventListener('change', (m) => { if (m.matches && btn.getAttribute('aria-expanded') === 'true') close(false); });
}

/* Revelações no scroll: uma vez, sem bloquear nada.
   Elementos com máscara (clip-path) ou linha (scaleX 0) têm área visível zero e o
   IntersectionObserver nunca os considera "na tela" — por isso observamos o pai. */
export function initReveal() {
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  const reveal = (e: HTMLElement) => e.classList.add('is-in');
  if (!('IntersectionObserver' in window)) { els.forEach(reveal); return; }
  const targets = new Map<Element, HTMLElement[]>();
  els.forEach((e) => {
    const hidden = e.dataset.reveal === 'mask' || e.dataset.reveal === 'line';
    const t = hidden ? (e.parentElement ?? e) : e;
    targets.set(t, [...(targets.get(t) ?? []), e]);
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      (targets.get(en.target) ?? []).forEach(reveal);
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
  targets.forEach((_, t) => io.observe(t));
  // segurança: nunca deixar conteúdo já visível escondido
  window.setTimeout(() => els.forEach((e) => { const r = (e.parentElement ?? e).getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) reveal(e); }), 1500);
}

/* Parallax leve (só desktop com mouse, sem movimento reduzido) */
export function initParallax() {
  if (reduced() || !window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)').matches) return;
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'));
  if (!els.length) return;
  let ticking = false;
  const run = () => {
    const vh = window.innerHeight;
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const k = Number(el.dataset.parallax || 0.06);
      const p = (r.top + r.height / 2 - vh / 2) / vh; // -1..1
      el.style.transform = `translate3d(0, ${(-p * k * 100).toFixed(2)}px, 0) scale(1.08)`;
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
  run();
}

/* Galeria + lightbox (teclado, gestos, foco) */
export function initGallery() {
  document.querySelectorAll<HTMLElement>('[data-gallery]').forEach((g) => {
    const items = Array.from(g.querySelectorAll<HTMLElement>('.gallery__item'));
    const filters = Array.from(g.querySelectorAll<HTMLButtonElement>('[data-filter]'));
    const dlg = g.querySelector<HTMLDialogElement>('[data-lightbox]')!;
    const img = dlg.querySelector<HTMLImageElement>('[data-lb-img]')!;
    const cap = dlg.querySelector<HTMLElement>('[data-lb-alt]')!;
    const cat = dlg.querySelector<HTMLElement>('[data-lb-cat]')!;
    const count = dlg.querySelector<HTMLElement>('[data-lb-count]')!;
    let visible: HTMLButtonElement[] = [];
    let idx = 0;
    let opener: HTMLElement | null = null;
    const refresh = () => { visible = items.filter((i) => !i.hidden).map((i) => i.querySelector('button')!) as HTMLButtonElement[]; };
    refresh();

    filters.forEach((f) => f.addEventListener('click', () => {
      filters.forEach((x) => x.setAttribute('aria-pressed', String(x === f)));
      const c = f.dataset.filter;
      items.forEach((i) => { i.hidden = !(c === '*' || i.dataset.cat === c); i.classList.add('is-in'); });
      refresh();
      track('gallery_filter', { category: c });
    }));

    const show = (i: number) => {
      idx = (i + visible.length) % visible.length;
      const b = visible[idx];
      img.src = b.dataset.full!; img.alt = b.dataset.alt!;
      cap.textContent = b.dataset.alt!; cat.textContent = b.dataset.cat!;
      count.textContent = `${idx + 1} / ${visible.length}`;
      // pré-carrega a vizinha para a troca ser instantânea
      const n = visible[(idx + 1) % visible.length]; if (n) { const pre = new Image(); pre.src = n.dataset.full!; }
    };
    visible.forEach(() => {});
    g.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.gallery__thumb');
      if (!b) return;
      refresh(); opener = b; show(visible.indexOf(b));
      dlg.showModal();
      document.documentElement.classList.add('no-scroll');
      track('select_item', { item_list_name: 'galeria', item_category: b.dataset.cat });
    });
    const close = () => { dlg.close(); };
    dlg.addEventListener('close', () => { document.documentElement.classList.remove('no-scroll'); opener?.focus(); });
    dlg.querySelector('[data-lb-close]')!.addEventListener('click', close);
    dlg.querySelector('[data-lb-prev]')!.addEventListener('click', () => show(idx - 1));
    dlg.querySelector('[data-lb-next]')!.addEventListener('click', () => show(idx + 1));
    dlg.addEventListener('click', (e) => { if (e.target === dlg || (e.target as HTMLElement).classList.contains('lightbox__frame')) close(); });
    // Setas trocam sem animação (ação de teclado repetida — skill do Emil)
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); }
    });
    // Gesto: arrastar na horizontal troca a imagem (rápido ou > 60px)
    let x0 = 0, t0 = 0, active = false;
    const frame = dlg.querySelector<HTMLElement>('.lightbox__frame')!;
    frame.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; active = true; x0 = e.clientX; t0 = performance.now(); });
    frame.addEventListener('pointerup', (e) => {
      if (!active) return; active = false;
      const dx = e.clientX - x0; const v = Math.abs(dx) / (performance.now() - t0);
      if (Math.abs(dx) > 60 || v > 0.4) show(dx < 0 ? idx + 1 : idx - 1);
    });
    frame.addEventListener('pointercancel', () => { active = false; });
  });
}

/* Mapa sob demanda (o iframe do Google só carrega com o clique) */
export function initMaps() {
  document.querySelectorAll<HTMLElement>('[data-map]').forEach((m) => {
    m.querySelector('[data-map-load]')?.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = m.dataset.src!; f.title = m.dataset.title!; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      m.querySelector('.map__placeholder')?.remove(); m.appendChild(f);
      track('map_load', { map: m.dataset.title });
    });
  });
}

/* Cliques de contato (não são leads) */
export function initContactTracking() {
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a');
    if (!a) return;
    if (a.dataset.wa || a.href.includes('wa.me/')) track('whatsapp_click', { cta_position: a.dataset.wa || 'link', page_path: location.pathname });
    else if (a.href.startsWith('tel:') || a.href.startsWith('mailto:')) track('contact_click', { method: a.href.startsWith('tel:') ? 'phone' : 'email', cta_position: a.dataset.contact || 'link' });
  });
  // No celular, o botão flutuante sai da frente enquanto a pessoa preenche um formulário
  const wa = document.querySelector<HTMLElement>('.wa-float');
  if (wa && window.matchMedia('(max-width: 767px)').matches) {
    document.addEventListener('focusin', (e) => { if ((e.target as HTMLElement).closest('form')) wa.dataset.hidden = 'true'; });
    document.addEventListener('focusout', (e) => { if ((e.target as HTMLElement).closest('form')) wa.dataset.hidden = 'false'; });
  }
}
