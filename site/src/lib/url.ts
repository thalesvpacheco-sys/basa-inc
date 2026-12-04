/** Monta URLs respeitando o BASE_PATH (produção "/", homologação pode ser subpasta). */
export function url(path = ''): string {
  const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : import.meta.env.BASE_URL + '/';
  const clean = path.replace(/^\//, '');
  return base + clean;
}
export function absUrl(path = '', site?: URL): string {
  return new URL(url(path), site ?? 'https://basaincorporadora.com.br').toString();
}
