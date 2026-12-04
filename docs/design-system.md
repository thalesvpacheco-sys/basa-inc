# Design system — BASA Inc

Fonte única: `site/src/styles/tokens.css` (tokens) e `site/src/styles/global.css` (base, tipografia, utilitários, componentes globais). A leitura da marca que justifica cada decisão está em `brand-audit.md`.

## 1. Conceito: a linha de base

O logo da BASA tem uma barra azul com gradiente sob o nome. O site transforma essa barra no fio condutor visual:

- **Linha de base** (`.baseline`): a barra do logo, em escala, sob títulos de página e de capítulo. Animação de desenho da esquerda para a direita na entrada.
- **Grade técnica** (`.blueprint`): malha fina de desenho técnico em alguns fundos (engenharia como origem).
- **Capítulos numerados** (`Chapter.astro`: "01 — A BASA"): as seções se leem como etapas de um processo, do estudo de viabilidade à entrega das chaves.
- **Contraste de peso da Poppins**: títulos em 200 (Extra Light) com a palavra-chave em 500. É o mesmo gesto do logo, "BASA" pesado e "Inc" leve.

Nada disso cria uma marca nova: são extensões do que já existe no logo e no site atual.

## 2. Cor

| Token | Valor | Uso |
|---|---|---|
| `--basa-blue-600` | `#044c93` | Cor principal (botões primários, links, ativo do menu). É a cor do site atual |
| `--basa-blue-700` | `#013b70` | Extremidade escura da barra do logo |
| `--basa-blue-500` | `#005fb8` | Ponto de luz da barra |
| `--basa-blue-200` | `#a9c4e0` | Apoio sobre fundo escuro |
| `--basa-steel` | `#868686` | Cinza do "BASA" no logo (só em elementos gráficos, não em texto pequeno: contraste 3,3:1) |
| `--basa-bar` | gradiente | A linha de base |
| `--navy-950/900/800` | `#020e1c` / `#03172c` / `#062544` | Superfícies escuras (hero, capítulos de destaque, rodapé) |
| `--paper` / `--paper-2` / `--white` | `#f4f5f3` / `#eaece9` / `#fff` | Superfícies claras |
| `--ink` / `--ink-2` / `--ink-3` | `#0d1521` / `#414b58` / `#5a6370` | Texto sobre claro (o `--ink-3` foi escurecido no QA para passar 4,5:1) |
| `--on-dark` / `-2` / `-3` | `#eef2f6` a 100 / 70 / 66 % | Texto sobre escuro |
| `--focus` | `#5aa2ea` | Anel de foco (visível nos dois fundos) |
| `--error`, `--success` (+ `-dark`) | | Estados de formulário |

Superfícies: `.surface-dark`, `.surface-deep`, `.surface-paper-2`, `.surface-white`. Cada uma ajusta texto, linhas, campos e botões automaticamente.

Contraste: todas as páginas passam na verificação automática de contraste do Lighthouse (acessibilidade 100).

## 3. Tipografia

Poppins (a fonte do site atual), auto-hospedada, só nos pesos 200, 300, 400 e 500. `strong` usa 500, para o navegador nunca sintetizar negrito.

| Estilo | Token | Peso | Observação |
|---|---|---|---|
| Display (H1 da home) | `--fs-display` 40 → 100 px | 200 + 500 na palavra-chave | entrelinha 0,98; tracking −0,035em |
| H1 de página | `--fs-h1` 37 → 84 px | 200 + 500 | |
| H2 | `--fs-h2` 31 → 62 px | 200 + 500 | |
| H3 | `--fs-h3` 20 → 28 px | 400 | |
| Lead | `--fs-lead` 17 → 22 px | 300 | |
| Corpo | `--fs-body` 17 px | 300/400 | entrelinha 1,68; medida máx. 38rem |
| Label | `--fs-label` 12 px | 500 | caixa alta, tracking 0,18em |

Tamanhos fluidos com `clamp()`. Campos de formulário sempre com 16 px (sem zoom automático no iPhone).

## 4. Espaço, grade e forma

- Escala de 4 px (`--s-1` a `--s-8`); seções com `--section` (72 → 160 px); margem lateral `--gutter` (20 → 64 px).
- `.wrap` (até 1440 px), `.wrap--wide` (até 1680 px), `.grid-12` (12 colunas).
- Cantos retos (`--radius-0`), como as formas do logo. Pílula só no botão de WhatsApp e nos filtros.
- Breakpoints de referência: 360, 390, 430, 768, 1024, 1280, 1440, 1920, 2560.

## 5. Componentes

| Componente | Arquivo | Notas |
|---|---|---|
| Header | `Header.astro` | Transparente sobre o hero, sólido ao rolar, esconde ao descer e volta ao subir. Item ativo com a linha de base. Menu em tela cheia abaixo de 1100 px (Esc fecha, foco preso no menu) |
| Footer | `Footer.astro` | Logo negativo, navegação, atendimento, contatos, políticas, "Preferências de cookies" |
| Botões | `Button.astro`, `.btn--primary/--light/--ghost-light` | Barra da marca entra por baixo no hover; pressão `scale(.97)` |
| Capítulo | `Chapter.astro` | Número + fio + rótulo |
| Hero interno | `PageHero.astro` | Imagem à direita (50vw) ou variante simples; breadcrumbs |
| Formulário | `LeadForm.astro` | 5 variações por `tipo`; versões clara e escura; estados de erro, envio, sucesso, indisponível |
| Galeria | `Gallery.astro` | Filtro por categoria, `<dialog>` com setas, teclado, swipe, contador, aviso "imagens ilustrativas" |
| Mapa | `MapEmbed.astro` | Só carrega o Google Maps com clique; link alternativo para o app |
| CTA | `Cta.astro` | Faixa de chamada no fim das páginas |
| Imagem dirigida | `ArtPicture.astro` | Recorte vertical no celular e panorâmico no desktop |
| WhatsApp flutuante | `WhatsAppFloat.astro` | Mensagem por página; respeita área segura; sobe com o banner de cookies |
| Consentimento | `Consent.astro` | Aceitar / só necessários / personalizar |
| Página legal | `LegalPage.astro` | Políticas |

## 6. Movimento

Aplicadas as skills de animação do Emil Kowalski (`emil-design-eng`, `animate`, `choreograph`, `mobile-native`):

- Curvas: `--ease-out` `cubic-bezier(.23,1,.32,1)` para entradas, `--ease-in-out` para trocas, `--ease-drawer` para o menu. Nada de `ease-in` em entradas.
- Durações: pressão 140 ms, interface 200 ms, revelação 640 ms, hero 1100 ms.
- Hero da home coreografado em sequência: imagem → linhas do título → linha de base → texto → botões.
- Revelação ao rolar **uma única vez**; máscaras com `clip-path` nas imagens.
- Parallax leve só no desktop com mouse.
- Hover só em dispositivos com ponteiro fino (`(hover:hover) and (pointer:fine)`), para não "grudar" no toque.
- Sem animação em ações de teclado (setas da galeria trocam a imagem na hora).
- `prefers-reduced-motion`: tudo vira fade curto ou aparece direto.
- Só `transform`, `opacity` e `clip-path` são animados (sem custo de layout).
