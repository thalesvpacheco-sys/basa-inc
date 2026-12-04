# Relatório de testes — BASA Inc (homologação)

Data: 01/12/2026. Ambiente: build estático servido por PHP 8.3 (formulários reais, dados em pasta temporária) e por Apache 2.4 com o `.htaccess` de produção. Navegador: Google Chrome (Playwright). Nenhum teste usou dado real de cliente, e nenhum lead foi enviado ao fluxo comercial nem à WINGS.

## 1. Resumo

| Bloco | Resultado |
|---|---|
| Testes funcionais automatizados (`qa/functional.py` + `qa/functional2.py`) | **40 de 40 OK** (detalhe em `qa/resultados-funcionais.json`) |
| Lighthouse mobile, 11 páginas | Desempenho 96–99 · Acessibilidade 100 · Boas práticas 100 · SEO 100 |
| Redirecionamentos e segurança no Apache | Todos os 301, 410, 403 e 404 conforme `mapa-de-urls.csv` |
| CSP | Nenhuma violação nas páginas testadas, mapa incluído |
| Revisão visual (1440 px e 390 px, 12 páginas) | Sem rolagem lateral, sem erro de console; capturas em `previews/` |

## 2. Testes funcionais

Páginas e SEO: as 12 páginas respondem 200, com um único H1, title e description exclusivos (12/12), canonical, todas as imagens com `alt` e JSON-LD válido. Os links internos foram todos verificados e nenhum está quebrado.

Formulários:
- **Vazio:** mostra mensagens em português e põe o foco no primeiro campo com erro.
- **Dados incorretos:** erros por campo (DDD, e-mail).
- **Máscaras:** telefone e CNPJ.
- **Envio válido:** o registro é gravado e só então aparece a confirmação. O `generate_lead` dispara uma vez, sem dados pessoais no `dataLayer`.
- **Reenvio com o mesmo `submission_id`:** não duplica.
- **Barreiras:**
  - honeypot preenchido: descartado sem gravar;
  - origem externa: 403;
  - GET: 405;
  - CNPJ inválido no servidor: 422.
- **Servidor fora (503 simulado):** mensagem honesta, dados mantidos e WhatsApp oferecido.
- **Página do empreendimento:** o formulário já vem com o empreendimento preenchido.
- **Clientes:** envio registrado e evento `client_form_submit`.
- **Fornecedores:** CNPJ validado, URL validada e aviso de que o cadastro não é homologação.

Interface:
- **WhatsApp:** mensagem contextual por página.
- **Galeria:** abre, navega pelas setas do teclado, fecha com Esc, e o filtro por categoria funciona.
- **Menu mobile:** abre e fecha (Esc incluído).
- **Campos:** 16 px, sem zoom no iPhone.
- **Teclado:** o primeiro Tab leva ao link "pular para o conteúdo".
- **Consentimento:** o banner aparece; o aceite fica salvo e o banner não volta; sem `PUBLIC_GTM_ID` nenhuma tag de terceiros carrega.

WINGS: o script de reenvio foi testado com a integração desligada (não envia nada) e com o endpoint fora do ar (o lead fica na fila, com contador de tentativas).

## 3. Defeitos encontrados e corrigidos durante o QA

1. Imagens com proporção fixa deixavam uma faixa vazia embaixo. O `picture` passou a preencher o quadro.
2. Na home, a ordem das imagens e dos números da seção 01 ficava trocada no tablet e no celular.
3. Imagens com revelação por máscara não apareciam, porque o observador ignorava elementos totalmente recortados. Agora o observador acompanha o elemento pai.
4. O select escuro repetia a imagem de fundo.
5. **Clique perdido:** ao sair de um campo inválido e clicar direto em outro controle (ex.: o aceite da privacidade), a mensagem de erro aparecia, empurrava o layout e o clique não pegava. A validação agora espera o clique terminar.
6. **Checkbox de privacidade:** o erro era apagado pelo opt-in de marketing, que fica no mesmo grupo.
7. **Resposta 5xx:** aparecia como "confira os campos". Agora mostra "não conseguimos enviar agora".
8. Contraste insuficiente em textos secundários (Lighthouse). Os tokens foram escurecidos e agora todas as páginas passam.
9. O negrito era sintetizado pelo navegador (só há arquivos da fonte até o peso 500). `strong` agora usa 500.
10. A regra de cache `<If>` do `.htaccess` foi trocada por um `.htaccess` dentro de `_astro/`, que o LiteSpeed da Hostinger suporta.
11. O HSTS deixou de usar `includeSubDomains`, para não afetar subdomínios desconhecidos.

## 4. Lighthouse (mobile simulado, servidor local sem compressão)

| Página | Desempenho | Acessib. | Boas práticas | SEO | LCP | CLS | TBT | Peso |
|---|---|---|---|---|---|---|---|---|
| / | 98 | 100 | 100 | 100 | 2,1 s | 0,049 | 40 ms | 220 KiB |
| /a-basa/ | 98 | 100 | 100 | 100 | 2,2 s | 0,048 | 0 ms | 264 KiB |
| /engenharia/ | 99 | 100 | 100 | 100 | 2,0 s | 0,048 | 50 ms | 195 KiB |
| /empreendimentos/ | 99 | 100 | 100 | 100 | 1,9 s | 0,060 | 0 ms | 174 KiB |
| /empreendimentos/reserva-das-brisas/ | 96 | 100 | 100 | 100 | 2,5 s | 0,049 | 0 ms | 314 KiB |
| /investidores/ | 99 | 100 | 100 | 100 | 1,9 s | 0,057 | 0 ms | 162 KiB |
| /venda-seu-terreno/ | 98 | 100 | 100 | 100 | 2,3 s | 0,049 | 0 ms | 206 KiB |
| /clientes/ | 99 | 100 | 100 | 100 | 1,7 s | 0,049 | 40 ms | 131 KiB |
| /fornecedores/ | 99 | 100 | 100 | 100 | 1,9 s | 0,048 | 70 ms | 173 KiB |
| /contato/ | 98 | 100 | 100 | 100 | 2,0 s | 0,066 | 0 ms | 137 KiB |
| /politica-de-privacidade/ | 99 | 100 | 100 | 100 | 1,7 s | 0,064 | 10 ms | 120 KiB |

O servidor de teste não comprime nem envia cabeçalhos de cache. Em produção o `.htaccess` liga os dois, então os números tendem a melhorar. Medir de novo no domínio real com o PageSpeed Insights após a publicação.

## 5. Apache com o `.htaccess` de produção

| Pedido | Resultado |
|---|---|
| /sobre-nos/ e /sobre-nos | 301 → /a-basa/ |
| /reserva-das-brisas/ | 301 → /empreendimentos/reserva-das-brisas/ |
| /area-do-investidor/ | 301 → /investidores/ |
| /area-do-corretor/, /contatos/ | 301 → /contato/ |
| /privacy-policy/ | 301 → /politica-de-privacidade/ |
| /wp-sitemap.xml, /wp-sitemap-users-1.xml | 301 → /sitemap-index.xml |
| /wp-admin/, /wp-login.php, /xmlrpc.php | 410 |
| /contato, /empreendimentos/reserva-das-brisas (sem barra) | 301 → com barra |
| www | 301 → sem www |
| /api/config.php, /api/lib.php, /api/ | 403 |
| URL inexistente | 404 com a página própria |
| Cabeçalhos | CSP, X-Frame-Options, HSTS; CSS/JS com hash em cache de 1 ano (`immutable`) |

O redirecionamento para HTTPS não pôde ser testado localmente (sem certificado). Deve ser conferido no domínio real.

## 6. Não testado (e por quê)

- **WINGS real:** não há documentação nem credenciais. A integração está desligada.
- **E-mail de notificação:** não há destinatários definidos e `mail()` depende da Hostinger.
- **GTM, GA4 e Ads:** não há ID. Os eventos existem no `dataLayer` e foram conferidos.
- **Leitores de tela reais (NVDA/VoiceOver) e aparelhos físicos:** só auditoria automática e navegação por teclado. Recomendado testar num iPhone e num Android antes de publicar.
- **Safari/WebKit e Firefox:** testado só no Chrome.

## 7. Checklist pós-publicação

1. As páginas abrem em `https://basaincorporadora.com.br/…`; `http://` e `www` redirecionam.
2. As URLs antigas da seção 5 respondem 301 no domínio real.
3. `/api/config.php` responde 403.
4. Um envio com dados fictícios ("TESTE — favor desconsiderar") grava em `basa-data/submissions/`. Apagar o registro depois.
5. O WhatsApp abre com a mensagem certa no celular.
6. `sitemap-index.xml` e `robots.txt` abrem; o sitemap foi enviado ao Search Console.
7. PageSpeed Insights roda na home e no Reserva das Brisas.
8. O banner de cookies aparece numa janela anônima.
