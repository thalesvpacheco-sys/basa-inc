# Brand audit — BASA Inc

Fonte: arquivos publicados em basaincorporadora.com.br (não foi fornecido brandbook nem arquivo vetorial). Tudo abaixo foi **extraído** da marca existente; nada foi redesenhado.

## 1. Logotipo
| Arquivo original | Uso | Observação |
|---|---|---|
| `3.png` (1080×309, PNG com transparência) | Assinatura horizontal principal | "BASA" em cinza neutro (#868686), barra horizontal azul com degradê (#013B70 → #005FB8 → #00376B) sob o nome e "INC" em azul (#014E96) alinhado à direita |
| `cropped-Design-sem-nome.png` (512×512) | Favicon / ícone do site | Mesma assinatura em formato quadrado |

**Estrutura da assinatura:** palavra "BASA" em caixa alta, letras largas e geométricas; abaixo, uma barra horizontal longa (≈70% da largura) e "INC" compacto à direita da barra. A barra funciona como **linha de base** — é o único grafismo proprietário identificável e vira o elemento gráfico do novo site (ver §5).

**Versões disponíveis:** apenas a positiva (para fundo claro). **Não existe versão negativa publicada.**
- Para fundos escuros, o site usa uma **derivação técnica** do PNG oficial: mesmas formas, com "BASA" e "INC" em branco e a barra mantida em azul (`public/brand/basa-inc-negativo.png`, gerada por recoloração dos pixels, sem redesenho). ⚠ Substituir pela versão negativa oficial assim que a BASA enviar.
- Pendente: arquivo vetorial (SVG/AI/PDF) para nitidez em telas de alta densidade.

**Área de proteção adotada:** altura do "INC" em volta da assinatura. **Tamanho mínimo digital:** 112 px de largura (abaixo disso o "INC" perde leitura).

## 2. Paleta cromática (extraída)
| Token | Hex | Origem |
|---|---|---|
| `--basa-blue-600` | **#044C93** | Cor mais usada no site atual (324 ocorrências) e meio da barra do logo |
| `--basa-blue-700` | #013B70 | Extremidade escura da barra do logo |
| `--basa-blue-500` | #005FB8 | Ponto de luz do degradê da barra |
| `--basa-steel` | **#868686** | Cinza do "BASA" no logo |
| `--basa-navy-900` | #03172C | Derivado do #013B70 (−luminosidade) para fundos escuros — mesma matiz |
| `--basa-navy-800` | #062544 | Derivado intermediário |
| Neutros | #F4F5F3 (papel), #E6E8E6 (linha), #0D1521 (texto) | Neutros de apoio, sem matiz própria |

Não há dourado, verde ou outra cor institucional. Os verdes/azuis do site atual (#00B30E, #046BD2) são do plugin de WhatsApp e do tema Astra — **não são da marca**.

## 3. Tipografia
- **Site atual:** Poppins (Google Fonts) em todos os títulos e textos. Roboto e Roboto Slab são carregadas pelo Elementor, mas não aparecem no conteúdo.
- **Logo:** tipografia própria do desenho (larga, geométrica); é imagem, não fonte.
- **Decisão:** manter **Poppins** como fonte institucional do site (é a que a marca já usa), agora auto-hospedada em WOFF2 e só nos pesos usados (200, 300, 400, 500, 600). O caráter vem do contraste de pesos (200 em display × 500 em rótulos), da escala fluida e do tracking em caixa alta, não da troca de fonte.
- Licença: Poppins é SIL Open Font License (uso web livre).

## 4. Fotografia e imagens
- Todas as imagens arquitetônicas publicadas são **perspectivas (renders) do Reserva das Brisas**: arquitetura contemporânea clara, volumes brancos, madeira, céu azul, paisagismo tropical.
- Não há fotos de obra, equipe, escritório nem empreendimentos entregues.
- Ícones de linha azul em círculo (missão/visão etc.) são genéricos; não são usados no novo site.
- Banners com degradê azul (BANNER-DE-FUNDO) são fundos sem conteúdo; não reutilizados.
- Imagem "Compramos o seu terreno" é foto aérea de terraços de arroz (banco de imagem genérico) com texto embutido; reutilizada só como textura de fundo, com o texto passado para HTML.

**Tratamento no novo site:** só recorte, compressão e conversão (AVIF/WebP). Nenhuma alteração arquitetônica; nenhuma imagem gerada por IA. Renders identificados como "Imagens meramente ilustrativas" nas páginas de produto.

## 5. Elementos gráficos derivados
1. **Linha de base (barra do logo):** fio horizontal azul, com o mesmo degradê do logo, usado sob títulos de capítulo, no indicador de navegação ativo, no progresso de rolagem e como animação de "fundação" no hero. Proporção: espessura = 1/12 da altura do texto que sustenta.
2. **Grade técnica:** fios finos (1 px, cinza a 12–18%) e marcações de cota (traços de dimensão) em seções de engenharia — linguagem de desenho técnico coerente com a origem da empresa, sem criar símbolo novo.
3. **Numeração de capítulos** (01, 02…) em Poppins 500, caixa alta e tracking aberto.

## 6. Tom institucional
Sóbrio, técnico, direto. O texto original já fala em confiança, transparência, solidez, qualidade e responsabilidade — manter. Evitar superlativos e promessas (valorização, segurança de investimento, "alto padrão em cada detalhe").

## 7. Design tokens
Ver `site/src/styles/tokens.css` (cores, tipografia fluida com clamp, espaçamento, raios, sombras, curvas e durações de movimento, breakpoints, larguras máximas).

## 8. Pendências de marca
- Versão negativa oficial do logo e arquivo vetorial.
- Manual de marca (se existir), para confirmar cores exatas (CMYK/RGB oficiais) e área de proteção.
- KV e logotipo do Reserva das Brisas em arquivo (hoje só aparece dentro do render da portaria).
