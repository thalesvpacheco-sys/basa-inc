import { track } from './track';

const onlyDigits = (v: string) => v.replace(/\D+/g, '');
function maskPhone(v: string) {
  const d = onlyDigits(v).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
function maskCnpj(v: string) {
  const d = onlyDigits(v).slice(0, 14);
  return d.replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2');
}
export function validCnpj(v: string) {
  const c = onlyDigits(v);
  if (c.length !== 14 || /^(\d)\1+$/.test(c)) return false;
  const calc = (len: number) => {
    const w = len === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const s = w.reduce((acc, wt, i) => acc + Number(c[i]) * wt, 0);
    const r = s % 11; return r < 2 ? 0 : 11 - r;
  };
  return calc(12) === Number(c[12]) && calc(13) === Number(c[13]);
}
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

function messageFor(el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): string {
  const v = el.value.trim();
  if (el instanceof HTMLInputElement && el.type === 'checkbox') return el.required && !el.checked ? 'Para enviar, confirme que leu a Política de Privacidade.' : '';
  if (el.required && !v) return el.tagName === 'SELECT' ? 'Selecione uma opção.' : 'Preencha este campo.';
  if (!v) return '';
  if (el.name === 'email' && !emailOk(v)) return 'Confira o e-mail (ex.: nome@empresa.com.br).';
  if (el.name === 'telefone') { const d = onlyDigits(v); if (d.length < 10 || d.length > 11) return 'Informe DDD + número (10 ou 11 dígitos).'; }
  if (el.name === 'cnpj' && !validCnpj(v)) return 'CNPJ inválido. Confira os números.';
  if (el.name === 'nome' && v.length < 3) return 'Informe o nome completo.';
  if (el.name === 'site_portfolio' && !/^https?:\/\/\S+\.\S+/.test(v)) return 'Informe o endereço completo, começando com https://';
  return '';
}

function setError(el: HTMLElement, msg: string) {
  const field = el.closest('.field');
  if (!field) return;
  // campo com mais de um controle (ex.: privacidade + opt-in): a mensagem pertence a um controle específico
  const owner = field.querySelector<HTMLElement>('[data-error-for]');
  if (owner && owner.dataset.errorFor !== (el as HTMLInputElement).name) return;
  const out = owner || field.querySelector<HTMLElement>('.field__error');
  if (!out) return;
  if (msg) { field.setAttribute('data-invalid', ''); el.setAttribute('aria-invalid', 'true'); out.textContent = msg; if (out.id) el.setAttribute('aria-describedby', out.id); }
  else { field.removeAttribute('data-invalid'); el.removeAttribute('aria-invalid'); out.textContent = ''; }
}

function uuid() {
  if (crypto && 'randomUUID' in crypto) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16); });
}

function attribution(): Record<string, string> {
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'];
  const p = new URLSearchParams(location.search);
  let stored: Record<string, string> = {};
  try { stored = JSON.parse(sessionStorage.getItem('basa_attr') || '{}'); } catch {}
  const fresh: Record<string, string> = {};
  keys.forEach((k) => { const v = p.get(k); if (v) fresh[k] = v.slice(0, 200); });
  const merged = Object.keys(fresh).length ? fresh : stored;
  try { sessionStorage.setItem('basa_attr', JSON.stringify(merged)); if (!sessionStorage.getItem('basa_ref')) sessionStorage.setItem('basa_ref', document.referrer || ''); } catch {}
  return merged;
}

export function initForms() {
  const attr = attribution();
  document.querySelectorAll<HTMLFormElement>('form[data-form]').forEach((form, idx) => {
    const tipo = form.dataset.tipo || 'lead';
    const status = form.querySelector<HTMLElement>('[data-status]')!;
    const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
    const label = form.querySelector<HTMLElement>('[data-submit-label]')!;
    const originalLabel = label.textContent;
    let started = false;
    let sending = false;

    form.querySelectorAll<HTMLElement>('.field__error').forEach((e, i) => { e.id = e.id || `${form.id}-err-${i}`; });
    form.querySelector<HTMLInputElement>('[data-t0]')!.value = String(Date.now());
    form.querySelector<HTMLInputElement>('[data-page]')!.value = location.pathname;
    let ref = ''; try { ref = sessionStorage.getItem('basa_ref') || document.referrer; } catch { ref = document.referrer; }
    form.querySelector<HTMLInputElement>('[data-referrer]')!.value = ref.slice(0, 300);
    form.querySelectorAll<HTMLInputElement>('[data-utm]').forEach((i) => { i.value = attr[i.dataset.utm!] || ''; });

    form.querySelectorAll<HTMLInputElement>('[data-mask]').forEach((i) => {
      const fn = i.dataset.mask === 'cnpj' ? maskCnpj : maskPhone;
      i.addEventListener('input', () => { const end = i.selectionEnd === i.value.length; i.value = fn(i.value); if (end) i.setSelectionRange(i.value.length, i.value.length); });
    });

    // Validar no blur muda a altura do formulário (a mensagem de erro aparece). Se o blur vem de um
    // clique em outro controle, isso desloca o alvo entre o pressionar e o soltar e o clique se perde.
    // Enquanto o ponteiro está pressionado, a validação espera o clique terminar.
    let pointerDown = false;
    const pending = new Set<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>();
    form.addEventListener('pointerdown', () => { pointerDown = true; });
    document.addEventListener('pointerup', () => {
      if (!pointerDown) return;
      setTimeout(() => { pointerDown = false; pending.forEach((el) => setError(el, messageFor(el))); pending.clear(); }, 0);
    });
    const validateOnBlur = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
      if (pointerDown) pending.add(el); else setError(el, messageFor(el));
    };

    const fields = () => Array.from(form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('.field input:not([type=hidden]), .field select, .field textarea'));
    fields().forEach((el) => {
      el.addEventListener('focus', () => {
        if (!started) { started = true; track('form_start', { form_type: tipo, form_id: form.id }); }
      }, { once: false });
      // valida ao sair do campo; depois do primeiro erro, valida enquanto digita
      el.addEventListener('blur', () => validateOnBlur(el));
      el.addEventListener('input', () => { if (el.closest('.field')?.hasAttribute('data-invalid')) setError(el, messageFor(el)); });
      el.addEventListener('change', () => { if (el instanceof HTMLInputElement && el.type === 'checkbox') setError(el, messageFor(el)); });
    });

    const showStatus = (kind: 'success' | 'error', html: string) => {
      status.dataset.kind = kind;
      status.innerHTML = html;
      status.focus({ preventScroll: true });
      status.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (sending) return; // proteção contra duplo clique
      let first: HTMLElement | null = null;
      fields().forEach((el) => { const m = messageFor(el); setError(el, m); if (m && !first) first = el; });
      if (first) { (first as HTMLElement).focus(); status.textContent = ''; delete status.dataset.kind; return; }

      sending = true;
      form.dataset.state = 'sending';
      submit.setAttribute('aria-busy', 'true');
      submit.disabled = true;
      label.textContent = 'Enviando…';
      status.textContent = ''; delete status.dataset.kind;
      const sid = form.querySelector<HTMLInputElement>('[data-submission-id]')!;
      if (!sid.value) sid.value = uuid(); // mesmo ID em novas tentativas = sem duplicidade

      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 15000);
      try {
        const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, signal: ctrl.signal, credentials: 'same-origin' });
        let data: any = null;
        try { data = await res.json(); } catch { /* resposta não-JSON = servidor indisponível */ }
        if (res.ok && data && data.ok === true) {
          form.dataset.state = 'success';
          const msgs: Record<string, string> = {
            lead: '<strong>Recebemos seu interesse.</strong> Nossa equipe entrará em contato pelos canais informados.',
            investidor: '<strong>Recebemos seu interesse.</strong> Nossa equipe entrará em contato pelos canais informados.',
            terreno: '<strong>Recebemos as informações do seu terreno.</strong> A nossa equipe vai analisar e entrar em contato pelos canais informados.',
            cliente: '<strong>Recebemos a sua solicitação.</strong> Ela foi registrada e será encaminhada à equipe responsável.',
            fornecedor: '<strong>Recebemos o cadastro da sua empresa.</strong> As informações serão avaliadas pela nossa equipe. O envio do cadastro não representa homologação ou contratação.',
          };
          showStatus('success', msgs[tipo] || msgs.lead);
          const emp = form.dataset.empreendimento || (form.querySelector<HTMLSelectElement>('[name=empreendimento]')?.value ?? '');
          const ev = tipo === 'cliente' ? 'client_form_submit' : tipo === 'fornecedor' ? 'supplier_form_submit' : 'generate_lead';
          track(ev, { form_type: tipo, form_id: form.id, empreendimento: emp || undefined, submission_id: sid.value });
        } else {
          // 5xx ou resposta sem JSON = indisponibilidade (dados preservados, nada de "sucesso" falso)
          if (res.status >= 500 || !data) throw new Error('indisponivel');
          if (data.errors) {
            Object.entries<string>(data.errors).forEach(([name, m]) => { const el = form.querySelector<HTMLElement>(`[name="${name}"]`); if (el) setError(el, m); });
            throw new Error(Object.values(data.errors).join(' '));
          }
          const e = new Error(data.message || 'Não foi possível concluir o envio.'); e.name = 'Recusado'; throw e;
        }
      } catch (err: any) {
        const unavailable = err?.name === 'AbortError' || err?.message === 'indisponivel' || err instanceof TypeError;
        const wa = form.querySelector<HTMLAnchorElement>('[data-wa]')?.href;
        showStatus('error', unavailable
          ? `<strong>Não conseguimos enviar agora.</strong> Seus dados continuam preenchidos: tente de novo em instantes${wa ? ` ou <a href="${wa}" target="_blank" rel="noopener">fale pelo WhatsApp</a>` : ''}.`
          : err?.name === 'Recusado'
            ? `<strong>Não foi possível enviar.</strong> ${err.message}${wa ? ` Se preferir, <a href="${wa}" target="_blank" rel="noopener">fale pelo WhatsApp</a>.` : ''}`
            : `<strong>Confira os campos destacados.</strong> ${err.message}`);
        track('form_error', { form_type: tipo, form_id: form.id, reason: unavailable ? 'unavailable' : 'validation' });
        form.dataset.state = 'error';
      } finally {
        window.clearTimeout(timer);
        sending = false;
        submit.removeAttribute('aria-busy');
        submit.disabled = false;
        label.textContent = originalLabel;
      }
    });
  });
}
