# Arquitetura da informação, SEO técnico e schema

## 1. Mapa do site

```
/                                   Home
├── /a-basa/                        Institucional: história, política de qualidade, missão, visão, valores
├── /empreendimentos/               Vitrine
│   └── /empreendimentos/reserva-das-brisas/
├── /engenharia/                    Origem técnica, ciclo da viabilidade à entrega, qualidade
├── /investidores/                  Pré-lançamento e parceiro de aporte (+ formulário)
├── /venda-seu-terreno/             Compra direta ou permuta (+ formulário)
├── /clientes/                      Atendimento a quem já é cliente (+ formulário)
├── /fornecedores/                  Cadastro de fornecedores (+ formulário)
├── /contato/                       Canais, formulário, escritório, mapa, trabalhe conosco
├── /politica-de-privacidade/
├── /politica-de-cookies/
└── /404.html
```

Menu principal: A BASA · Empreendimentos · Engenharia · Investidores · Clientes · Contato + botão "Fale com a BASA".
"Venda seu terreno" e "Fornecedores" ficam no rodapé e em chamadas dentro das páginas, para o menu caber em uma linha até 1100 px.

O que mudou em relação ao site atual (9 páginas no WordPress):

- "Sobre Nós" virou **A BASA** e ganhou uma página irmã, **Engenharia**, que conta a origem técnica (o diferencial que a marca diz ter).
- "Reserva das Brisas" passou para dentro de **/empreendimentos/**, que é o padrão para incluir os próximos.
- "Área do Investidor" virou **/investidores/**, com formulário próprio.
- "Contatos" (que tinha título "Trabalhe Conosco") virou **/contato/**, com o trabalhe conosco como seção.
- **Clientes** e **Fornecedores** são novos: tiram do comercial o atendimento de quem já comprou e de quem quer vender para a BASA.
- "Área do Corretor" (vazia no site atual) redireciona para Contato até a BASA decidir o conteúdo.

Todos os 301 estão em `mapa-de-urls.csv` e foram testados num Apache real (ver `relatorio-de-testes.md`).

## 2. Jornadas

| Quem | Entrada provável | Caminho | Conversão |
|---|---|---|---|
| Comprador | Busca pela marca, anúncio do Reserva das Brisas | Home ou página do empreendimento → galeria → localização | Formulário "Tenho interesse" (empreendimento já preenchido) ou WhatsApp com mensagem do empreendimento |
| Investidor | Busca, indicação | Home → Investidores | Formulário com o tipo de interesse ou WhatsApp |
| Dono de terreno | Busca "vender terreno Goiânia/Senador Canedo" | Venda seu terreno | Formulário de terreno |
| Cliente | Busca pela marca | Menu → Clientes | Formulário de atendimento (fora do comercial) |
| Fornecedor | Rodapé, busca | Fornecedores | Cadastro com CNPJ |
| Candidato | Contato → Trabalhe conosco | | E-mail |

Toda página tem pelo menos um caminho de contato visível sem rolar muito, e o WhatsApp flutuante em todas.

## 3. SEO técnico

- HTML estático, com o conteúdo completo na resposta (sem depender de JavaScript para indexar).
- Um H1 por página; hierarquia H2/H3 sem saltos.
- `title` e `meta description` exclusivos em todas as páginas (testado: 12/12).
- `canonical` absoluto, HTTPS, sem www, com barra final.
- Open Graph e Twitter Card com imagem 1200×630 gerada no build.
- `sitemap-index.xml` gerado no build; `robots.txt` aponta para ele e bloqueia `/api/`.
- `PUBLIC_NOINDEX=true` na homologação.
- 301 das URLs antigas, 410 para as rotas do WordPress, 404 próprio.
- Imagens com `alt` descritivo, AVIF/WebP, `srcset`, `width`/`height` (sem salto de layout), `loading="lazy"` fora da primeira dobra e `fetchpriority="high"` na imagem principal das páginas com foto no topo.
- Fonte auto-hospedada com `font-display: swap`.
- Lighthouse (mobile, simulado): SEO 100 em todas as páginas.

### Palavras e intenções por página

| Página | Intenção principal | Termos trabalhados no title, H1 e texto |
|---|---|---|
| Home | Marca | BASA Inc, incorporadora, engenharia e incorporação, Goiás, Distrito Federal |
| A BASA | Institucional | engenharia e incorporação imobiliária, política de qualidade, missão, visão, valores |
| Engenharia | Confiança técnica | engenharia, viabilidade econômica, entrega das chaves, ISO 9001, PBQP-H |
| Reserva das Brisas | Produto | Reserva das Brisas, condomínio fechado, casas, Senador Canedo, pré-lançamento |
| Investidores | Investimento | investidores, pré-lançamento, parceria de aporte |
| Venda seu terreno | Captação de áreas | venda seu terreno, compra direta, permuta, Goiânia, Aparecida de Goiânia, Senador Canedo |
| Clientes / Fornecedores / Contato | Navegacional | atendimento ao cliente BASA, cadastro de fornecedores, contato |

Nenhum termo foi usado para afirmar algo que a BASA não informou (sem "alto padrão" para o Reserva das Brisas, sem metragens, sem prazos).

## 4. Dados estruturados (JSON-LD)

| Página | Tipos |
|---|---|
| Todas | `Organization` (nome, logo, e-mail, telefone, Instagram, áreas atendidas), `WebSite`, `BreadcrumbList` (internas) |
| Empreendimentos | `ItemList` |
| Reserva das Brisas | `GatedResidenceCommunity` com `AdministrativeArea` (Senador Canedo, GO); endereço e coordenadas entram sozinhos quando forem informados |
| Contato | `ContactPage` |

Todos os blocos foram validados como JSON no teste automatizado. Razão social, CNPJ e endereço do escritório entram no `Organization` assim que forem fornecidos (pendência 1.1 e 1.2).
Não foi usado `RealEstateListing`/`Offer`: não há preço nem condição de venda publicada.
