"""Gera docs/copy-final.md a partir do build (site/dist). Uso: python3 qa/gerar-copy-final.py"""
import re, html, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
pages = [('/', 'index.html'), ('/a-basa/', 'a-basa/index.html'), ('/engenharia/', 'engenharia/index.html'),
         ('/empreendimentos/', 'empreendimentos/index.html'), ('/empreendimentos/reserva-das-brisas/', 'empreendimentos/reserva-das-brisas/index.html'),
         ('/investidores/', 'investidores/index.html'), ('/venda-seu-terreno/', 'venda-seu-terreno/index.html'), ('/clientes/', 'clientes/index.html'),
         ('/fornecedores/', 'fornecedores/index.html'), ('/contato/', 'contato/index.html'), ('/404', '404.html')]
out = ['# Copy final — BASA Inc', '', 'Textos publicados na versão de homologação, extraídos do build (`site/dist`) por `qa/gerar-copy-final.py`. Formulários, rodapé e menus foram omitidos; as políticas estão nas próprias páginas.', '']
for u, f in pages:
    h = (root / 'site/dist' / f).read_text(encoding='utf-8')
    title = html.unescape(re.search(r'<title>(.*?)</title>', h).group(1))
    desc = html.unescape(re.search(r'<meta name="description" content="(.*?)"', h).group(1))
    m = re.search(r'<main[\s\S]*?</main>', h).group(0)
    m = re.sub(r'<form[\s\S]*?</form>', '', m); m = re.sub(r'<(script|style|svg|dialog)[\s\S]*?</\1>', '', m)
    out += [f'## {u}', '', f'- **Title:** {title}', f'- **Meta description:** {desc}', '']
    seen = set()
    for tag, body in re.findall(r'<(h1|h2|h3|p|li|dt|dd|blockquote|figcaption)\b[^>]*>([\s\S]*?)</\1>', m):
        t = re.sub(r'<br\s*/?>', ' ', body); t = re.sub(r'<[^>]+>', '', t); t = html.unescape(re.sub(r'\s+', ' ', t)).strip()
        if len(t) < 2 or t in seen: continue
        seen.add(t)
        out += [{'h1': '### H1 — ', 'h2': '**', 'h3': '*'}.get(tag, '') + t + {'h2': '**', 'h3': '*'}.get(tag, ''), '']
(root / 'docs/copy-final.md').write_text('\n'.join(out), encoding='utf-8')
print('ok', len(out))
