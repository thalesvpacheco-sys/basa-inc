# Pendências para publicação — BASA Inc

Itens que dependem da BASA (ou de terceiros) e que **não foram inventados**. Enquanto não chegam, o site simplesmente não exibe a informação, ou usa a redação neutra indicada. O dado entra em `site/src/data/site.ts` ou `site/src/data/empreendimentos.ts` (campos hoje com `null`).

Atualizado em 09/12/2026 com as respostas da BASA (Arlindo).

Legenda: **Bloqueia** = precisa estar resolvido antes de publicar em produção. **Melhora** = o site funciona sem, mas fica mais completo.

## 1. Dados institucionais

| # | Item | Situação atual no site | Prioridade | Onde entra |
|---|---|---|---|---|
| 1.1 | Razão social e CNPJ | ✅ **Resolvido em 08/12/2026**: Basa Engenharia Ltda, CNPJ 14.467.871/0001-24. Exibidos no rodapé, na Política de Privacidade e no schema Organization | — | `company.legalName`, `company.cnpj` |
| 1.2 | Endereço completo do escritório (rua, número, sala, bairro, cidade, CEP) | Só "Edifício New Business", como no site original. O mapa usa a mesma busca do mapa original | Melhora (e melhora SEO local) | `company.office.street`, `company.office.city` |
| 1.3 | Horário de atendimento | Não exibido | Melhora | `company.hours` |
| 1.4 | URL da página do Facebook | O site original mostra "Basa Inc." sem link; o novo também não linka | Melhora | `company.social.facebook.url` |
| 1.5 | Domínio oficial | Site em `basaincorporadora.com.br`; e-mail em `@basainc.com.br`; a política antiga citava `https://basainc.com.br/`. Confirmar qual é o domínio canônico e se o outro deve redirecionar | **Bloqueia** (canonical, sitemap e CSP dependem disso) | `SITE_URL` no build + `.htaccess` |
| 1.6 | Tempo de atuação | Usado "há mais de uma década e meia / mais de 15 anos", como no site original. Se houver ano de fundação, dá para ser exato | Melhora | `company.yearsLabel` |

## 2. Certificações e marca

| # | Item | Situação | Prioridade |
|---|---|---|---|
| 2.1 | ISO 9001 e PBQP-H | ✅ **Resolvido em 08/12/2026**: a BASA informou que os dois estão **vencidos**. Removidos do site (`company.certifications` vazio; os blocos de selos somem da home, A BASA e Engenharia). Se renovarem, basta incluir de novo | — |
| 2.2 | Logo oficial em vetor (SVG/AI/PDF) e versão negativa oficial | Usado o PNG do site; a versão negativa foi derivada por recoloração (ver `brand-audit.md`) | Melhora (nitidez e fidelidade) |
| 2.3 | Manual de marca, se existir | Não recebido; o design system foi derivado do logo e do site atual | Melhora |
| 2.4 | Fotos reais (equipe, obras, escritório) | ✅ **Decidido em 09/12/2026**: não haverá fotos novas. O site usa só as imagens que já existem no site oficial (perspectivas do Reserva das Brisas) | — |

## 3. Reserva das Brisas

Hoje a página informa apenas o que o site original informa: **pré-lançamento, Senador Canedo, casas em condomínio fechado** e os itens visíveis nas perspectivas (portaria, ruas internas arborizadas, piscina, espaço gourmet, playground, pet park, pergolado), sempre como "representado nas perspectivas".

| # | Item | Prioridade |
|---|---|---|
| 3.1 | Bairro e endereço do terreno (ou ponto de referência autorizado) e coordenadas para o mapa | Melhora |
| 3.2 | Tipologia (quartos, suítes), metragens, número de unidades | Melhora |
| 3.3 | Lista oficial de lazer e itens do memorial descritivo (para confirmar que as perspectivas refletem o projeto) | **Bloqueia** se a BASA quiser listar itens como garantidos |
| 3.4 | Número do registro de incorporação (R.I.) e cartório, quando houver | **Bloqueia** antes de qualquer oferta pública de venda; a página hoje não fala em venda nem preço |
| 3.5 | Estágio da obra / cronograma | Melhora |
| 3.6 | Plantas humanizadas | Melhora |
| 3.7 | Identificador do empreendimento na WINGS | Necessário para a integração (seção 4) |

## 4. WhatsApp e WINGS

| # | Item | Situação | Prioridade |
|---|---|---|---|
| 4.1 | Número do WhatsApp | ✅ **Confirmado em 08/12/2026**: (62) 99902-1567 é o número do atendimento, conectado à WINGS | — |
| 4.2 | Documentação oficial da API da WINGS (endpoint, autenticação, formato do payload, campos obrigatórios, resposta de sucesso, limites) | Adaptador pronto e **desligado** (`WINGS_ENABLED=false`). Mapeamento provisório em `site/public/api/wings.php` | **Bloqueia** a integração (não o site) |
| 4.3 | Credenciais (token) para homologação e para produção | Não recebidas; ficam só em `basa-config.php` fora do webroot | **Bloqueia** a integração |
| 4.4 | Ambiente de homologação da WINGS | Necessário para testar sem gerar lead real | **Bloqueia** o teste de integração |
| 4.5 | Regra de distribuição: quais tipos vão para a WINGS (hoje: lead, investidor, terreno) e quem recebe clientes e fornecedores | Clientes e fornecedores ficam fora da WINGS por padrão | Melhora |
| 4.6 | Destinatários de e-mail de notificação | ✅ **Informado em 08/12/2026**: todos os formulários vão para **basa@basainc.com.br** (já no `site/basa-config.example.php`). Na produção, criar a caixa remetente `site@basainc.com.br` no cPanel da HostGator e ligar `BASA_MAIL_ENABLED`. Na homologação o e-mail segue desligado | — |

## 5. Mídia e medição

| # | Item | Situação | Prioridade |
|---|---|---|---|
| 5.1 | ID do Google Tag Manager (e GA4 / Meta / Google Ads dentro dele) | O site atual não tem nenhuma tag. Nenhum ID foi inventado: sem `PUBLIC_GTM_ID`, nada de terceiros carrega | Melhora |
| 5.2 | Configurar no GTM os gatilhos para os eventos já enviados ao `dataLayer` (lista em `integracoes.md`) | — | Melhora |
| 5.3 | Google Search Console: verificar o domínio e enviar `sitemap-index.xml` após a publicação | — | Pós-publicação |

## 6. Jurídico

| # | Item | Prioridade |
|---|---|---|
| 6.1 | Validação da Política de Privacidade e da Política de Cookies | ✅ Aprovadas pela BASA (Arlindo) em 08/12/2026 |
| 6.2 | Encarregado (DPO) | ✅ **Informado em 08/12/2026**: Arlindo Joaquim Bueno Neto, arlindojbn@gmail.com. Publicado na seção 7 da Política de Privacidade (o CPF recebido **não** é publicado). Sugestão: trocar por um e-mail do domínio (ex.: privacidade@basainc.com.br) quando existir |
| 6.3 | Prazo de retenção dos dados dos formulários (sugestão no backend: arquivos mensais; definir quando apagar) | Melhora |
| 6.4 | Aviso legal da página de investidores | ✅ **Captação ativa confirmada em 08/12/2026**; a BASA pediu algo discreto. Publicado bloco "Aviso legal" em letra pequena (informativo, não é oferta pública de valores mobiliários nem registrado na CVM, oferta individual e reservada, riscos, sem garantia de rentabilidade, Lei 4.591/1964 e registro da incorporação). Recomendável o jurídico da BASA ler esse texto |

## 7. Conteúdo e operação

| # | Item | Prioridade |
|---|---|---|
| 7.1 | Área do Corretor: a página original tinha só o título. Hoje redireciona para Contato. Definir se haverá conteúdo (cadastro de corretores, materiais) | Melhora |
| 7.2 | Categorias do formulário de clientes (hoje: Atendimento geral, Contrato e documentação, Financeiro, Acompanhamento de obra, Outros) | Melhora |
| 7.3 | Segmentos do cadastro de fornecedores | Melhora |
| 7.4 | Trabalhe conosco: hoje orienta enviar currículo para contato@basainc.com.br. Confirmar o e-mail ou fornecer outro | Melhora |
| 7.5 | Autorização para publicar em produção e janela de troca (o WordPress atual será substituído; ver README, seção Deploy) | **Bloqueia** |
