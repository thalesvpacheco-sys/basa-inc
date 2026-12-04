# BASA Inc — novo site institucional

Reconstrução de https://basaincorporadora.com.br/ (BASA Inc, incorporadora com origem na engenharia). **Não confundir com a BASAX Engenharia**, que é outro cliente e outro site.

Estado: **versão de homologação**. Nada foi publicado em produção. A publicação depende das pendências marcadas como "Bloqueia" em `docs/pendencias.md` e de autorização da BASA.

## Estrutura

```
BASA_INC_PREMIUM_WEB_EXPERIENCE/
├── README.md                  este arquivo
├── docs/                      auditoria, inventário, mapa de URLs, marca, copy, design system,
│                              arquitetura, integrações, pendências e relatório de testes
├── previews/                  capturas de todas as páginas (desktop 1440 px e mobile 390 px)
├── deploy/
│   ├── .htaccess              HTTPS, sem www, 301 das URLs antigas, segurança, gzip, cache (fonte única)
│   ├── site/                  build pronto e commitado; vira a branch `deploy` publicada na Hostinger
│   └── basa-config.example.php modelo da configuração dos formulários no servidor
├── homologacao/               build antigo do terceiro (fora do Git; substituído por deploy/site)
├── qa/                        scripts de teste (Playwright) e resultados
├── source/                    conteúdo e imagens originais extraídos do site atual
└── site/                      código-fonte
    ├── src/
    │   ├── pages/             uma página por arquivo (rotas)
    │   ├── components/        header, footer, formulário, galeria, mapa, consentimento…
    │   ├── layouts/Base.astro SEO, schema, consent mode, estrutura comum
    │   ├── data/              dados da empresa e dos empreendimentos (fonte única)
    │   ├── styles/            tokens.css (design tokens) e global.css
    │   ├── scripts/           JS do site: formulários, interface, consentimento, eventos
    │   └── assets/            logos e imagens (otimizadas no build: AVIF/WebP + tamanhos)
    ├── public/
    │   ├── api/               backend PHP dos formulários (enviar.php, lib.php, wings.php, config.php)
    │   └── robots.txt, favicons, brand/
    ├── scripts/wings-reprocessar.php   reenvio da fila da WINGS (CLI)
    ├── .env.example           variáveis do build
    └── basa-config.example.php  modelo da configuração do servidor (sem segredos)
```

## Stack

- **Astro 7** gerando site 100% estático (HTML pronto, pouco JavaScript: ~18 KB, 7 KB comprimido). Sem WordPress, sem plugins, sem banco de dados.
- **PHP 8.1+** só para receber os formulários (mesma hospedagem Hostinger do site atual).
- Fonte **Poppins** hospedada no próprio site (sem Google Fonts).
- Imagens otimizadas no build com `sharp` (AVIF e WebP, vários tamanhos, `srcset`).

Para trocar um texto ou dado da empresa, edite `site/src/data/site.ts` ou `site/src/data/empreendimentos.ts` (os dois alimentam todas as páginas, o schema e o rodapé). Para incluir um novo empreendimento, acrescente um item em `empreendimentos.ts` e as imagens em `src/assets/media/`: a página, a vitrine, o sitemap e o schema são gerados sozinhos.

## Rodar localmente

Requisitos: Node.js 20+ (testado no 22) e, para testar formulários, PHP 8.1+.

```bash
cd site
npm ci
cp .env.example .env
npm run dev                 # desenvolvimento em http://localhost:4321 (formulários não funcionam aqui: não há PHP)
npm run build               # gera site/dist/
# servir o build com PHP para testar os formulários de verdade:
BASA_STORAGE_DIR=/tmp/basa-data BASA_ALLOWED_ORIGINS=http://localhost:4321 php -S localhost:4321 -t dist
```

Testes automatizados (com o servidor acima rodando):

```bash
cd qa
python3 functional.py       # páginas, SEO, links, validações, envio, idempotência, antispam, falha do servidor, galeria, menu, teclado
python3 functional2.py      # clientes, fornecedores, consentimento
python3 shot.py / 1440,390 /tmp/shots 1   # capturas
```

## Homologação na Grifo (Hostinger, deploy via Git)

Endereço: `https://basa.grifo.agency` (noindex). Serve para a BASA aprovar antes da troca no domínio oficial.

O Git da Hostinger clona o repositório inteiro na pasta do site e não roda build nem tarefas. Por isso o site pronto vai numa branch separada, **`deploy`**, que contém só `deploy/site/` (HTML, CSS, JS, imagens, fontes, `api/` e `.htaccess`). Código-fonte, docs e material bruto ficam só na `main`.

Para publicar uma alteração:

```bash
cd site
npm run build:homologacao          # lê .env.homologacao, gera ../deploy/site e copia deploy/.htaccess
cd ..
git add -A && git commit -m "..."
git subtree split --prefix=deploy/site -b deploy-tmp && git push origin deploy-tmp:deploy && git branch -D deploy-tmp
git push origin main
```

Depois, no hPanel > Avançado > Git: **Implantar** (ou automático, se o webhook estiver no GitHub).

Formulários: `basa-config.php` fica em `domains/basa.grifo.agency/`, um nível acima do `public_html` (modelo em `deploy/basa-config.example.php`). Os envios são gravados em `domains/basa.grifo.agency/basa-data/`. E-mail e WINGS desligados.

Para a produção, troque `SITE_URL` para `https://basaincorporadora.com.br` e `PUBLIC_NOINDEX=false`. O `deploy/.htaccess` não fixa domínio e serve nos dois.

## Homologação (build manual)

```bash
cd site
SITE_URL=https://ENDERECO-DE-HOMOLOGACAO PUBLIC_NOINDEX=true npm run build
```

- `PUBLIC_NOINDEX=true` coloca `noindex, nofollow` em todas as páginas.
- Se a homologação ficar em subpasta, use também `BASE_PATH=/subpasta/`. Nesse caso os 301 e o `ErrorDocument` do `.htaccess` (que apontam para a raiz) não valem; teste redirecionamentos só em domínio próprio.
- Use formulários só com dados fictícios (ex.: "TESTE QA") e **com a WINGS desligada** ou apontando para o ambiente de homologação dela. Nunca envie teste para o fluxo comercial de produção.
- A pasta `homologacao/` já contém um build com `PUBLIC_NOINDEX=true` para `https://basaincorporadora.com.br` (troque o `SITE_URL` se for publicar em outro endereço).

## Deploy em produção (Hostinger) — só com autorização

O site atual é WordPress no mesmo `public_html`. A troca substitui o WordPress.

1. **Backup completo** antes de tudo: arquivos do `public_html` e exportação do banco do WordPress (hPanel → Backups, ou Gerenciador de Arquivos + phpMyAdmin). Guarde fora do servidor.
2. Confirme no hPanel a versão do PHP do domínio: **8.1 ou superior**.
3. No servidor, **um nível acima** do `public_html`:
   - crie `basa-config.php` a partir de `site/basa-config.example.php` e preencha (sal, pasta de dados, e-mail, WINGS desligada);
   - crie a pasta `basa-data/` com permissão de escrita para o PHP.
4. Gere o build de produção na sua máquina:
   ```bash
   cd site && SITE_URL=https://basaincorporadora.com.br PUBLIC_NOINDEX=false npm run build
   ```
5. Mova o conteúdo do WordPress para uma pasta de rollback fora do `public_html` (não apague) e envie **o conteúdo de `site/dist/`** (incluindo `api/`) e o `deploy/.htaccess` para o `public_html`.
6. Verificações imediatas (ver `docs/relatorio-de-testes.md`, seção "Checklist pós-publicação"):
   - todas as páginas abrem em HTTPS sem www;
   - URLs antigas redirecionam com 301 (`/sobre-nos/`, `/reserva-das-brisas/`, `/area-do-investidor/`, `/contatos/`, `/privacy-policy/`);
   - `https://basaincorporadora.com.br/api/config.php` responde 403;
   - um envio de teste com dados fictícios grava em `basa-data/submissions/` (apague o registro de teste depois);
   - `sitemap-index.xml` e `robots.txt` abrem.
7. Google Search Console: enviar `https://basaincorporadora.com.br/sitemap-index.xml` e inspecionar a home.

### Rollback

Restaure o conteúdo do WordPress guardado no passo 5 para o `public_html` (o banco não foi alterado). Leva poucos minutos. Os leads recebidos pelo site novo continuam em `basa-data/`, fora do `public_html`.

### Atualizações

Edite em `site/`, rode `npm run build` e envie `site/dist/` de novo. `basa-config.php` e `basa-data/` ficam fora do `public_html` e não são afetados.

## Segurança

- Nenhuma senha, token ou ID está no código. Segredos só em `basa-config.php` (fora do webroot) ou variáveis de ambiente.
- O `.htaccess` bloqueia acesso direto a `api/config.php`, `lib.php` e `wings.php`, envia CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` e `X-Frame-Options`, e responde 410 para `/wp-admin`, `/wp-login.php`, `/wp-json` e `/xmlrpc.php`.
- Formulários: mesma origem, honeypot, tempo mínimo de preenchimento, limite por IP, validação no servidor, deduplicação.

## Documentação

| Arquivo | Conteúdo |
|---|---|
| `docs/auditoria-site-original.md` | Auditoria técnica, SEO, conteúdo e conversão do site atual |
| `docs/inventario-conteudo.csv` | Todo o conteúdo encontrado e o destino de cada item |
| `docs/mapa-de-urls.csv` | URLs antigas → novas e redirecionamentos 301 |
| `docs/brand-audit.md` | Leitura da marca e decisões visuais |
| `docs/design-system.md` | Tokens, tipografia, componentes, movimento |
| `docs/arquitetura.md` | Mapa do site, jornadas, SEO técnico e schema |
| `docs/copy-original-vs-novo.md` | O que mudou no texto e por quê |
| `docs/copy-final.md` | Todos os textos publicados |
| `docs/integracoes.md` | Formulários, WhatsApp, WINGS, eventos, consentimento, variáveis |
| `docs/pendencias.md` | O que falta a BASA fornecer ou validar |
| `docs/relatorio-de-testes.md` | Testes feitos, resultados, Lighthouse, checklist pós-publicação |
