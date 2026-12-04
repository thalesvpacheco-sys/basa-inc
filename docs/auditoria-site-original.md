# Auditoria do site original — basaincorporadora.com.br

Data da captura: 01/12/2026 (via navegador; API REST do WordPress + HTML renderizado de cada página).
Arquivos brutos: `source/original-site/basa-conteudo.json` (HTML e REST de todas as páginas) e `source/media/` (49 imagens originais da biblioteca de mídia + `_media-index.json`).

> Escopo: somente o domínio oficial basaincorporadora.com.br. Nenhuma informação foi trazida de empresas com nome parecido (BASAX Engenharia, Grupo Base etc.).

## 1. Plataforma e infraestrutura

| Item | Encontrado |
|---|---|
| CMS | WordPress 6.9.12 |
| Tema / construtor | Astra + Elementor + Header Footer Elementor |
| Plugins visíveis | `elementor`, `header-footer-elementor`, `creame-whatsapp-me` (Joinchat — botão flutuante), `hostinger-reach` |
| Hospedagem | Hostinger (indicado pelo plugin `hostinger-reach`) |
| HTTPS | Sim |
| Rastreamento | **Nenhuma tag encontrada** (sem GTM, GA4, Google Ads, Meta Pixel, Clarity, TikTok, RD Station ou WINGS) |
| Formulários | **Nenhum formulário** em todo o site — todo contato vai para o WhatsApp |
| Integração WINGS | Nenhum script ou endpoint da WINGS no site |

## 2. Páginas existentes (9)

| URL | Title | H1 | Conteúdo |
|---|---|---|---|
| `/` | Basa Inc | — (sem H1) | Hero institucional, carrossel de 9 perspectivas, chamada de empreendimentos, chamada "trabalhe conosco", banner "Compramos o seu terreno" |
| `/sobre-nos/` | Sobre Nós – Basa Inc | — | Texto institucional, Política de Qualidade, selos ISO 9001 e PBQP-H, Missão, Visão, Valores, galeria |
| `/empreendimentos/` | Empreendimentos – Basa Inc | — | 1 card: Reserva das Brisas (lançamento em breve) |
| `/reserva-das-brisas/` | Reserva das Brisas – Basa Inc | — | 1 frase + galeria de 18 perspectivas |
| `/area-do-corretor/` | Área do Corretor – Basa Inc | — | **Vazia** (só o título) |
| `/area-do-investidor/` | Área do Investidor – Basa Inc | — | Pré-lançamento para investidores; Parceiro de aporte |
| `/venda-seu-terreno/` | Venda seu Terreno – Basa Inc | — | Texto sobre aquisição de áreas (compra direta ou permuta) |
| `/contatos/` | **Trabalhe Conosco** – Basa Inc | — | Contatos e mapa (title não corresponde ao conteúdo) |
| `/privacy-policy/` | Política de Privacidade – Basa Inc | Política de Privacidade | Política genérica |

Menu principal: Página Inicial · Sobre Nós · Empreendimentos · Área do Corretor · Área do Investidor (submenu Venda seu Terreno) · Trabalhe Conosco · ícone de WhatsApp.

## 3. Informações institucionais verdadeiras (fonte: site oficial)

- **Nome:** Basa Inc (grafia no site). Logotipo: "BASA" + barra azul + "INC".
- **Trajetória:** "Há mais de uma década e meia, transformamos o cenário urbano de Goiás e do Distrito Federal".
- **Modelo:** "domina cada etapa do processo, da viabilidade econômica à entrega das chaves"; "para morar ou investir"; "transparência e solidez financeira".
- **Origem:** "unem a experiência da engenharia à visão estratégica da incorporação".
- **Política de Qualidade, Missão, Visão e Valores:** existem oficialmente (preservados literalmente — ver inventário).
- **Certificações exibidas:** ISO 9001 e PBQP-H (apenas como imagem de selo). ⚠ Validar antes de publicar.
- **Empreendimento publicado:** Reserva das Brisas — pré-lançamento — Senador Canedo (GO). 18 perspectivas: portaria, ruas internas, playground, pergolado, piscina, espaço gourmet/salão, sala de estar/jantar, cozinha. Tipo: casas em condomínio fechado (visível nas imagens).
- **Programas:** Investidor (compra em pré-lançamento; parceiro de aporte com participação proporcional nos lucros) e Venda seu terreno (compra direta ou permuta, em Goiânia, Aparecida de Goiânia e Senador Canedo).
- **Contatos:** WhatsApp e telefone (62) 99902-1567 · contato@basainc.com.br · Instagram @basainc · Facebook "Basa Inc." · Escritório no Edifício New Business (mapa).

## 4. Problemas identificados

**SEO técnico e on-page**
| Página | Problema | Gravidade | Correção no novo site |
|---|---|---|---|
| Todas | Sem meta description | Alta | Description exclusiva por página |
| 8 de 9 | Sem H1 (títulos são H2) | Alta | Um H1 por página |
| `/` | Title "Basa Inc" sem contexto | Alta | "BASA Inc · Engenharia e incorporação imobiliária em Goiás" |
| `/contatos/` | Title "Trabalhe Conosco" para página de contatos | Média | Title/slug corretos + 301 |
| Todas | `alt` das imagens = nome do arquivo (ex.: "3-2.jpg") ou vazio | Média | Alt descritivo |
| Home | Texto "Compramos o seu terreno… Goiânia, Aparecida, Senador Canedo" só dentro de imagem | Média | Texto em HTML |
| `/area-do-corretor/` | Página vazia indexável (thin content) | Média | 301 para /contato |
| Sitemap | `wp-sitemap-users-1.xml` expõe usuários do WordPress; `elementor-hf` (cabeçalho/rodapé) listado como conteúdo | Média | Sitemap limpo |
| Todas | Sem dados estruturados (Organization, Breadcrumb) | Média | JSON-LD por página |
| Todas | Sem Open Graph específico | Baixa | OG por página |

**Performance**
- Imagens sem otimização: PNGs de 1–1,8 MB (ex.: `1-1.png` 1.838 KB, `3-1.png` 1.524 KB), sem WebP/AVIF.
- 3 famílias do Google Fonts com 18 pesos cada (Poppins, Roboto, Roboto Slab) carregadas em todas as páginas.
- Carrossel, Elementor e Astra: CSS/JS de construtor genérico.
- Não foi possível medir Core Web Vitals reais (sem acesso ao Search Console/CrUX).

**Conteúdo e conversão**
- Nenhum formulário: lead só chega por WhatsApp, sem origem/UTM e sem identificação do empreendimento.
- Página do empreendimento sem localização, tipologia, metragens, plantas, informações legais (registro de incorporação) nem CTA contextual.
- Afirmações sem sustentação: "garantindo valorização", "uma das opções mais seguras do mercado", "valores mais atrativos do que os praticados no mercado".
- Política de privacidade genérica (fala de compras, pagamentos e newsletter, que o site não tem) e cita outro domínio (basainc.com.br).
- Redes sociais sem link.

**Segurança / LGPD**
- Sem banner de consentimento (hoje não há tags, então não há coleta por cookies de terceiros; passa a ser obrigatório quando houver GTM/GA4/Pixel).
- Enumeração de usuários via sitemap/REST (`/wp-json/wp/v2/users` e `wp-sitemap-users`).

## 5. Oportunidades
1. Narrativa "engenharia → incorporação" (já presente no texto original) como eixo do site.
2. Página individual do Reserva das Brisas com galeria por ambiente e formulário com o produto já identificado.
3. Formulários com origem e UTM, prontos para a WINGS.
4. Programas Investidor e Venda seu Terreno como jornadas próprias (hoje sem formulário).
5. SEO local: Goiânia, Aparecida de Goiânia, Senador Canedo, Goiás e DF (regiões citadas pela própria BASA).

## 6. Pendências de informação (bloqueiam publicação de partes do conteúdo)
Ver lista consolidada em `docs/pendencias.md`.

## 7. Limitações desta auditoria
- Acesso feito pelo navegador; o terminal não alcança o domínio. Toda a biblioteca de mídia e o HTML das 9 páginas foram capturados.
- Sem acesso a Search Console, Analytics, painel do WordPress, brandbook ou arquivos vetoriais da marca.
- Rankings, tráfego e backlinks não foram levantados (não há ferramenta de SEO conectada) — nada foi estimado.
