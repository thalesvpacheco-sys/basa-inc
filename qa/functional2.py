import asyncio, json, glob
from playwright.async_api import async_playwright
B='http://localhost:4321'; res=[]
def ok(n,c,d=''): res.append({'teste':n,'resultado':'OK' if c else 'FALHOU','detalhe':d}); print(('OK   ' if c else 'FALHOU ')+n, d)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':1280,'height':900})).new_page()
    # cliente
    await pg.goto(B+'/clientes/',wait_until='networkidle'); f='form[data-tipo=cliente]'
    await pg.fill(f+' [name=nome]','TESTE QA Cliente'); await pg.fill(f+' [name=telefone]','62988887777'); await pg.fill(f+' [name=email]','qa-cliente@exemplo.com')
    await pg.select_option(f+' [name=empreendimento]',index=1); await pg.select_option(f+' [name=assunto]',index=1); await pg.fill(f+' [name=mensagem]','Mensagem de teste automatizado (homologação).')
    await pg.check(f+' [name=privacidade]'); await pg.wait_for_timeout(2600); await pg.click(f+' [data-submit]'); await pg.wait_for_timeout(1500)
    k=await pg.evaluate(f"document.querySelector('{f} [data-status]').dataset.kind"); ev=await pg.evaluate("(window.dataLayer||[]).filter(e=>e.event==='client_form_submit').length")
    rows=[json.loads(l) for x in glob.glob('/tmp/basa-data/submissions/cliente-*.jsonl') for l in open(x)]
    ok('formulário de clientes (envio + registro + evento)', k=='success' and rows and ev==1, f'{len(rows)} registro(s), client_form_submit={ev}')
    # fornecedor
    await pg.goto(B+'/fornecedores/',wait_until='networkidle'); f='form[data-tipo=fornecedor]'
    await pg.wait_for_timeout(1300)
    if await pg.is_visible('[data-consent]'): await pg.click('[data-consent-reject]')
    await pg.fill(f+' [name=razao_social]','Empresa Teste QA Ltda'); await pg.type(f+' [name=cnpj]','11222333000181')
    cn=await pg.input_value(f+' [name=cnpj]'); ok('máscara de CNPJ', cn=='11.222.333/0001-81', cn)
    await pg.fill(f+' [name=nome]','TESTE QA Fornecedor'); await pg.fill(f+' [name=telefone]','6233334444'); await pg.fill(f+' [name=email]','qa-fornecedor@exemplo.com')
    await pg.fill(f+' [name=cidade]','Goiânia'); await pg.select_option(f+' [name=segmento]',index=1); await pg.fill(f+' [name=produtos]','Teste'); await pg.fill(f+' [name=site_portfolio]','exemplo')
    await pg.locator(f+' [name=privacidade]').scroll_into_view_if_needed(); await pg.wait_for_timeout(600)
    await pg.check(f+' [name=privacidade]'); await pg.click(f+' [data-submit]'); await pg.wait_for_timeout(500)
    e=await pg.evaluate(f"[...document.querySelectorAll('{f} .field__error')].map(e=>e.textContent).filter(Boolean)")
    ok('validação de URL do portfólio', any('https://' in x for x in e), str(e))
    await pg.fill(f+' [name=site_portfolio]','https://exemplo.com.br'); await pg.wait_for_timeout(2600); await pg.click(f+' [data-submit]'); await pg.wait_for_timeout(1500)
    k=await pg.evaluate(f"document.querySelector('{f} [data-status]').dataset.kind"); t=await pg.text_content(f+' [data-status]')
    rows=[json.loads(l) for x in glob.glob('/tmp/basa-data/submissions/fornecedor-*.jsonl') for l in open(x)]
    ok('formulário de fornecedores (envio + aviso de não-homologação)', k=='success' and rows and 'não representa homologação' in t, t[:90])
    # consentimento
    c=await (await b.new_context()).new_page(); await c.goto(B+'/',wait_until='networkidle'); await c.wait_for_timeout(1300)
    vis=await c.is_visible('[data-consent]'); await c.click('[data-consent-accept]'); await c.wait_for_timeout(300)
    st=await c.evaluate("({s:localStorage.getItem('basa_consent_v1'),ev:(window.dataLayer||[]).filter(e=>e.event==='consent_update').length,gtm:[...document.scripts].some(s=>/googletagmanager/.test(s.src))})")
    await c.reload(wait_until='networkidle'); await c.wait_for_timeout(1300); vis2=await c.is_visible('[data-consent]')
    ok('consentimento: banner, aceite salvo, não reaparece; GTM só com ID configurado', vis and st['s'] and st['ev']>=1 and not vis2 and not st['gtm'], json.dumps(st)[:120])
    await b.close()
  old=json.load(open('resultados-funcionais.json')); json.dump(old+res,open('resultados-funcionais.json','w'),ensure_ascii=False,indent=1)
asyncio.run(main())
