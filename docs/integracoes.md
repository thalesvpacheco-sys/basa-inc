# Integrações — formulários, WhatsApp, WINGS e medição

## 1. Visão geral do fluxo de um lead

```
Visitante → formulário (validação no navegador)
         → POST /api/enviar.php (mesmo domínio, PHP na Hostinger)
              1. aceita só POST e só da origem do site (403 se não)
              2. honeypot "website" preenchido ou envio rápido demais → descarta em silêncio (200, sem gravar)
              3. limite por IP (padrão: 6 envios / 10 min) → 429
              4. valida de novo no servidor (campos obrigatórios, e-mail, telefone, CNPJ, URL) → 422 com erros por campo
              5. deduplicação pelo submission_id (UUID gerado no navegador) → reenvio devolve ok sem duplicar
              6. GRAVA o registro (JSONL mensal fora da pasta pública) ── se falhar → 503
              7. e-mail de notificação (opcional, desligado por padrão)
              8. WINGS (opcional, desligada por padrão); se falhar → fila de reenvio
         ← { ok: true } só depois do passo 6
Navegador mostra sucesso e dispara o evento de conversão (generate_lead etc.)
```

A mensagem de sucesso **nunca** aparece antes de o servidor confirmar a gravação. Se o servidor estiver fora, demorar mais de 15 s ou responder 5xx, o formulário mostra "Não conseguimos enviar agora", mantém os dados preenchidos e oferece o WhatsApp.

## 2. Formulários

| Formulário | Página(s) | `tipo` | Campos obrigatórios | Opcionais |
|---|---|---|---|---|
| Comercial (lead) | Home, Contato, Reserva das Brisas | `lead` | nome, telefone (WhatsApp), e-mail, privacidade | empreendimento (pré-preenchido na página do empreendimento), mensagem, opt-in de marketing |
| Investidor | Investidores | `investidor` | nome, telefone, e-mail, privacidade | interesse (pré-lançamento / aporte / ambos), mensagem, opt-in |
| Terreno | Venda seu terreno | `terreno` | nome, telefone, e-mail, cidade do terreno, localização do terreno, privacidade | área aproximada, modalidade (compra/permuta), mensagem |
| Clientes | Clientes | `cliente` | nome, telefone, e-mail, empreendimento, assunto, mensagem, privacidade | unidade |
| Fornecedores | Fornecedores | `fornecedor` | razão social, CNPJ (validado), responsável, telefone, e-mail, cidade, UF, segmento, produtos/serviços, privacidade | nome fantasia, site/portfólio, apresentação |

Campos ocultos enviados em todos: `tipo`, `submission_id`, `t0` (início do preenchimento), `pagina`, `referrer`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `gclid`, `fbclid`, `website` (honeypot).
UTMs e `gclid`/`fbclid` são guardados na sessão na primeira página visitada, então valem mesmo se o formulário for enviado em outra página.

### Armazenamento

- Pasta definida por `BASA_STORAGE_DIR` (padrão: `../basa-data`, **um nível acima do `public_html`**, fora do alcance da web).
- `submissions/<tipo>-AAAA-MM.jsonl`: um registro por linha.
- `ids/`: controle de duplicidade. `ratelimit/`: contadores por IP (com hash e sal, sem IP em claro).
- `logs/`: só eventos técnicos (sem nome, e-mail ou telefone).
- `wings-queue/pending.jsonl`: leads cuja entrega à WINGS falhou.
- Se a pasta ficar dentro do webroot por engano, o backend grava um `.htaccess` "Require all denied" nela.

## 3. WhatsApp

- Número: **(62) 99902-1567** (`wa.me/5562999021567`), o mesmo do site atual. **Pendente**: confirmar que é o número ligado à WINGS.
- Mensagem pré-preenchida conforme a página:
  - geral: "Olá! Gostaria de conhecer melhor a BASA e seus empreendimentos."
  - contato: "Olá! Gostaria de falar com a equipe da BASA."
  - investidores: "Olá! Tenho interesse nas oportunidades para investidores da BASA."
  - terreno: "Olá! Gostaria de apresentar um terreno para a BASA."
  - empreendimento: "Olá! Tenho interesse no empreendimento {nome} e gostaria de receber mais informações."
- Botão flutuante (canto inferior direito, respeita áreas seguras do celular, sobe quando o banner de cookies está aberto, some enquanto um campo do formulário está em foco no celular) + botões nas páginas.
- Evento `whatsapp_click` com a página e o empreendimento.

## 4. WINGS — preparada, **não ativada**

Nenhuma documentação, endpoint ou credencial da WINGS foi fornecida; por isso nada foi simulado como funcionando.

O que está pronto:
- `site/public/api/wings.php`: monta o payload, envia por HTTPS com `Authorization: Bearer <token>` e `Idempotency-Key: <id do lead>`, timeout configurável, e considera sucesso só resposta 2xx.
- O lead é **gravado antes** de tentar a WINGS: se ela falhar, o visitante não perde nada e o lead vai para a fila.
- `site/scripts/wings-reprocessar.php`: reenvia a fila (rodar por SSH ou cron). Testado com a integração desligada e com endpoint fora do ar: o lead permanece na fila, com contador de tentativas.

Mapeamento **provisório** (trocar pelos nomes oficiais quando a WINGS enviar o contrato):

| Campo interno | Origem |
|---|---|
| nome, telefone, email | formulário |
| empreendimento | campo do formulário ou página do empreendimento |
| mensagem | formulário |
| origem | fixo: `site` |
| tipo_formulario | `lead` / `investidor` / `terreno` |
| pagina_origem, referrer | ocultos |
| utm_source, utm_medium, utm_campaign, utm_content, utm_term | ocultos |
| id_submissao | `submission_id` |
| data_hora | horário do servidor (ISO 8601) |
| consentimento_marketing | opt-in |

Para ativar:
1. Receber da WINGS: documentação, endpoint e token de **homologação**, campos obrigatórios, formato da resposta de sucesso, limites.
2. Ajustar `wings_payload()` e `wings_is_success()` em `wings.php`.
3. Preencher `WINGS_ENDPOINT` e `WINGS_TOKEN` no `basa-config.php` (fora do webroot) e `WINGS_ENABLED=true`.
4. Testar só no ambiente de homologação da WINGS, com dados fictícios marcados como teste.
5. Repetir com credenciais de produção após autorização.

## 5. E-mail de notificação (opcional)

Desligado por padrão. Para ligar: `BASA_MAIL_ENABLED=true`, `BASA_MAIL_FROM` (uma caixa do próprio domínio) e destinatários por tipo (`BASA_MAIL_TO_LEAD`, `_TERRENO`, `_CLIENTE`, `_FORNECEDOR`). Usa `mail()` da Hostinger; se o e-mail falhar, o lead continua gravado e o erro vai para `logs/`.

## 6. Consentimento e medição

- Banner com três escolhas: aceitar tudo, só necessários, personalizar (medição / publicidade). Fica salvo no navegador (`basa_consent_v1`) e pode ser reaberto em "Preferências de cookies" no rodapé.
- Google Consent Mode v2 começa **negado** para tudo.
- O GTM só é carregado **se** houver `PUBLIC_GTM_ID` no build **e** depois do consentimento. Hoje não há ID: nenhuma tag de terceiros é carregada.
- Mapa do Google: só carrega quando o visitante clica em "Carregar mapa".

### Eventos no `dataLayer`

Nenhum evento leva nome, e-mail ou telefone.

| Evento | Quando | Parâmetros |
|---|---|---|
| `form_start` | primeiro foco em um campo | form_type, form_id |
| `generate_lead` | sucesso confirmado pelo servidor (lead, investidor, terreno) | form_type, form_id, empreendimento, submission_id |
| `client_form_submit` | sucesso do formulário de clientes | idem |
| `supplier_form_submit` | sucesso do cadastro de fornecedores | idem |
| `form_error` | erro de envio | form_type, form_id, reason (`validation` / `unavailable`) |
| `whatsapp_click` | qualquer link de WhatsApp | cta_position (ex.: flutuante, hero, formulário), page_path |
| `contact_click` | links de telefone e e-mail | method (`phone`/`email`), cta_position |
| `select_item` | abertura de uma imagem da galeria | item_list_name, item_category |
| `gallery_filter` | filtro da galeria | category |
| `map_load` | mapa carregado | map |
| `consent_update` | escolha no banner | analytics, ads, method |

Sugestão para o GTM: conversões do Google Ads e GA4 em `generate_lead`, deduplicadas por `submission_id`.

## 7. Variáveis de ambiente

Build (arquivo `site/.env`, veja `.env.example`):

| Variável | Uso |
|---|---|
| `SITE_URL` | domínio canônico (canonical, sitemap, OG) |
| `BASE_PATH` | subpasta, só para homologação (ex.: `/homolog/`) |
| `PUBLIC_NOINDEX` | `true` na homologação: noindex em todas as páginas |
| `PUBLIC_GTM_ID` | ID do GTM, quando houver |
| `PUBLIC_FORM_ENDPOINT` | endpoint dos formulários (padrão `api/enviar.php`) |

Servidor (arquivo `basa-config.php` **fora** do `public_html`, veja `basa-config.example.php`): `BASA_ALLOWED_ORIGINS`, `BASA_STORAGE_DIR`, `BASA_IP_SALT`, `BASA_RATE_MAX`, `BASA_RATE_WINDOW`, `BASA_MIN_FILL_MS`, `BASA_MAIL_*`, `WINGS_*`.
