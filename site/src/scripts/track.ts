/** Eventos para o dataLayer. Nunca enviar dados pessoais (nome, e-mail, telefone). */
type Params = Record<string, string | number | boolean | undefined>;
export function track(event: string, params: Params = {}) {
  const w = window as any;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...params });
}
