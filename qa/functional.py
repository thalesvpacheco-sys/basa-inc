import asyncio, json, glob, os, re, time
from playwright.async_api import async_playwright
B='http://localhost:4321'
results=[]
def ok(name, cond, detail=''):
    results.append({'teste':name,'resultado':'OK' if cond else 'FALHOU','detalhe':detail}); print(('OK   ' if cond else 'FALHOU ')+name, detail)

async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1440,'height':900})
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)

        # 1) todas as páginas respondem e têm 1 H1, title, description, canonical
        pages=['/','/a-basa/','/engenharia/','/empreendimentos/','/empreendimentos/reserva-das-brisas/','/investidores/','/venda-seu-terreno/','/clientes/','/fornecedores/','/contato/','/politica-de-privacidade/','/politica-de-cookies/']
        titles=set(); descs=set()
        for u in pages:
            r=await pg.goto(B+u, wait_until='networkidle')
            info=await pg.evaluate("""()=>({h1:document.querySelectorAll('h1').length,t:document.title,d:(document.querySelector('meta[name=description]')||{}).content||'',c:(document.querySelector('link[rel=canonical]')||{}).href||'',imgsNoAlt:[...document.querySelectorAll('img')].filter(i=>!i.hasAttribute('alt')).length,ld:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>{try{JSON.parse(s.textContent);return 1}catch(e){return 0}})})""")
            titles.add(info['t']); descs.add(info['d'])
            ok(f'página {u}', r.status==200 and info['h1']==1 and info['d'] and info['c'] and info['imgsNoAlt']==0 and all(info['ld']), f"status {r.status}, h1={info['h1']}, title {len(info['t'])}c, desc {len(info['d'])}c, JSON-LD válidos {sum(info['ld'])}/{len(info['ld'])}")
        ok('titles exclusivos', len(titles)==len(pages), f'{len(titles)}/{len(pages)}')
        ok('descriptions exclusivas', len(descs)==len(pages), f'{len(descs)}/{len(pages)}')

        # 2) links internos sem 404
        hrefs=set()
        for u in pages:
            await pg.goto(B+u, wait_until='domcontentloaded')
            for h in await pg.evaluate("[...document.querySelectorAll('a[href]')].map(a=>a.href)"):
                if h.startswith(B): hrefs.add(h.split('#')[0])
        bad=[]
        for h in sorted(hrefs):
            r=await pg.request.get(h)
            if r.status>=400: bad.append(f'{h} {r.status}')
        ok('links internos', not bad, f'{len(hrefs)} links verificados; quebrados: {bad[:5]}')

        # 3) formulário vazio → erros em português, foco no primeiro campo
        await pg.goto(B+'/contato/', wait_until='networkidle'); await pg.wait_for_timeout(1200)
        try: await pg.click('[data-consent-reject]', timeout=1500)
        except Exception: pass
        await pg.click('#form-contato [data-submit]')
        errs_txt=await pg.evaluate("[...document.querySelectorAll('#form-contato .field__error')].map(e=>e.textContent).filter(Boolean)")
        focused=await pg.evaluate("document.activeElement && document.activeElement.name")
        ok('validação: formulário vazio', len(errs_txt)>=4 and focused=='nome', f'{len(errs_txt)} mensagens; foco em "{focused}"; ex.: {errs_txt[:2]}')

        # 4) dados incorretos
        await pg.fill('#form-contato [name=nome]','Jo'); await pg.fill('#form-contato [name=telefone]','6299'); await pg.fill('#form-contato [name=email]','teste@'); await pg.click('#form-contato [data-submit]')
        e2=await pg.evaluate("[...document.querySelectorAll('#form-contato .field__error')].map(e=>e.textContent).filter(Boolean)")
        ok('validação: dados incorretos', any('DDD' in x for x in e2) and any('e-mail' in x for x in e2), str(e2[:3]))

        # 5) máscara de telefone
        await pg.fill('#form-contato [name=telefone]',''); await pg.type('#form-contato [name=telefone]','62999998888')
        v=await pg.input_value('#form-contato [name=telefone]'); ok('máscara de telefone', v=='(62) 99999-8888', v)

        # 6) envio válido (ambiente de teste) → sucesso só após gravação
        before=len(glob.glob('/tmp/basa-data/submissions/*.jsonl'))
        await pg.fill('#form-contato [name=nome]','TESTE QA Homologação'); await pg.fill('#form-contato [name=email]','qa+teste@exemplo.com')
        await pg.wait_for_timeout(2600)  # anti-bot: tempo mínimo de preenchimento
        await pg.check('#form-contato [name=privacidade]')
        await pg.evaluate("window.dataLayer=window.dataLayer||[]")
        await pg.click('#form-contato [data-submit]'); await pg.wait_for_timeout(1500)
        st=await pg.evaluate("({k:document.querySelector('#form-contato [data-status]').dataset.kind,t:document.querySelector('#form-contato [data-status]').textContent,ev:(window.dataLayer||[]).filter(e=>e.event==='generate_lead').length})")
        rows=[json.loads(l) for f in glob.glob('/tmp/basa-data/submissions/lead-*.jsonl') for l in open(f)]
        stored=[r for r in rows if r.get('nome')=='TESTE QA Homologação']
        ok('envio válido gravado + confirmação', st['k']=='success' and stored, f"status='{st['t'][:60]}', registros={len(stored)}, generate_lead={st['ev']}")
        pii=await pg.evaluate("JSON.stringify((window.dataLayer||[]).filter(e=>e.event==='generate_lead'))")
        ok('sem dados pessoais no dataLayer', 'qa+teste' not in pii and 'TESTE QA' not in pii, pii[:120])

        # 7) idempotência: mesmo submission_id não duplica (via requisição direta)
        if stored:
            sid=stored[0]['id']
            r=await pg.request.post(B+'/api/enviar.php', form={'tipo':'lead','submission_id':sid,'nome':'TESTE QA Homologação','telefone':'62999998888','email':'qa+teste@exemplo.com','privacidade':'1','t0':str(int(time.time()*1000)-5000)}, headers={'Origin':B})
            j=await r.json(); rows2=[json.loads(l) for f in glob.glob('/tmp/basa-data/submissions/lead-*.jsonl') for l in open(f)]
            ok('sem duplicidade no reenvio', j.get('duplicate') and len([x for x in rows2 if x['id']==sid])==1, str(j))

        # 8) honeypot e origem externa
        r=await pg.request.post(B+'/api/enviar.php', form={'tipo':'lead','nome':'Bot','telefone':'62999998888','email':'b@b.com','privacidade':'1','website':'http://spam','t0':'1'}, headers={'Origin':B})
        rows3=[json.loads(l) for f in glob.glob('/tmp/basa-data/submissions/lead-*.jsonl') for l in open(f)]
        ok('honeypot descarta sem gravar', r.status==200 and not any(x['nome']=='Bot' for x in rows3))
        r=await pg.request.post(B+'/api/enviar.php', form={'tipo':'lead'}, headers={'Origin':'https://site-malicioso.com'})
        ok('origem externa bloqueada', r.status==403, str(r.status))
        r=await pg.request.get(B+'/api/enviar.php'); ok('GET recusado no endpoint', r.status==405, str(r.status))
        r=await pg.request.post(B+'/api/enviar.php', form={'tipo':'fornecedor','nome':'Fulano','telefone':'62999998888','email':'f@empresa.com','privacidade':'1','razao_social':'Teste','cnpj':'11.111.111/1111-11','cidade':'Goiânia','uf':'GO','segmento':'Outro','produtos':'x','t0':str(int(time.time()*1000)-5000)}, headers={'Origin':B})
        j=await r.json(); ok('validação no servidor (CNPJ inválido)', r.status==422 and 'cnpj' in j.get('errors',{}), str(j)[:100])

        # 9) indisponibilidade da integração → erro honesto, dados preservados
        await pg.goto(B+'/empreendimentos/reserva-das-brisas/', wait_until='networkidle')
        await pg.route('**/api/enviar.php', lambda route: route.fulfill(status=503, body='{"ok":false,"message":"Serviço temporariamente indisponível."}', headers={'Content-Type':'application/json'}))
        fid='#form-reserva-das-brisas'
        emp=await pg.input_value(f'{fid} [name=empreendimento]')
        await pg.fill(f'{fid} [name=nome]','TESTE QA Falha'); await pg.fill(f'{fid} [name=telefone]','62999997777'); await pg.fill(f'{fid} [name=email]','qa@exemplo.com'); await pg.check(f'{fid} [name=privacidade]')
        await pg.click(f'{fid} [data-submit]'); await pg.wait_for_timeout(1200)
        st=await pg.evaluate(f"({{k:document.querySelector('{fid} [data-status]').dataset.kind,t:document.querySelector('{fid} [data-status]').textContent,v:document.querySelector('{fid} [name=nome]').value}})")
        ok('empreendimento identificado automaticamente', emp=='Reserva das Brisas', emp)
        ok('falha do servidor: erro honesto + dados mantidos', st['k']=='error' and st['v']=='TESTE QA Falha' and 'Não conseguimos' in st['t'], st['t'][:80])
        await pg.unroute('**/api/enviar.php')

        # 10) WhatsApp contextual
        wa=await pg.evaluate("document.querySelector('.wa-float').href")
        ok('WhatsApp contextual na página do empreendimento', '5562999021567' in wa and 'Reserva%20das%20Brisas' in wa, wa[:110])

        # 11) galeria: abrir, teclado, ESC
        await pg.click('.gallery__thumb >> nth=0'); await pg.wait_for_timeout(400)
        c1=await pg.text_content('[data-lb-count]'); await pg.keyboard.press('ArrowRight'); c2=await pg.text_content('[data-lb-count]')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        open_=await pg.evaluate("document.querySelector('[data-lightbox]').open")
        ok('galeria: abrir, setas e ESC', c1.startswith('1 /') and c2.startswith('2 /') and not open_, f'{c1} → {c2}, aberta após ESC: {open_}')
        await pg.click('[data-filter="Lazer"]'); vis=await pg.evaluate("[...document.querySelectorAll('.gallery__item')].filter(i=>!i.hidden).length")
        ok('galeria: filtro por categoria', vis==5, f'{vis} imagens em Lazer')

        # 12) consentimento: GTM não carrega sem ID/consentimento
        gtm=await pg.evaluate("[...document.scripts].some(s=>/googletagmanager/.test(s.src))")
        ok('nenhuma tag de terceiros antes do consentimento', not gtm)

        errs=[e for e in errs if '503' not in e]  # o 503 é o da simulação de falha acima
        ok('sem erros de console/JS no desktop', not errs, str(errs[:3]))
        await ctx.close()

        # 13) mobile: menu abre/fecha, ESC, foco
        m=await b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
        mp=await m.new_page(); await mp.goto(B+'/', wait_until='networkidle')
        await mp.click('[data-menu-toggle]'); await mp.wait_for_timeout(400)
        exp=await mp.get_attribute('[data-menu-toggle]','aria-expanded'); vis=await mp.is_visible('#menu-mobile')
        await mp.keyboard.press('Escape'); await mp.wait_for_timeout(400)
        exp2=await mp.get_attribute('[data-menu-toggle]','aria-expanded'); hid=await mp.evaluate("document.querySelector('#menu-mobile').hidden")
        ok('menu mobile abre e fecha (ESC)', exp=='true' and vis and exp2=='false' and hid)
        fs=await mp.evaluate("getComputedStyle(document.querySelector('.input')).fontSize")
        ok('campos com 16px (sem zoom no iOS)', fs=='16px', fs)
        await m.close()

        # 14) teclado: skip link
        k=await b.new_context(viewport={'width':1280,'height':800}); kp=await k.new_page(); await kp.goto(B+'/', wait_until='networkidle')
        await kp.keyboard.press('Tab'); a=await kp.evaluate("document.activeElement.className")
        ok('primeiro Tab = pular para o conteúdo', 'skip-link' in a, a)
        await k.close(); await b.close()
    json.dump(results, open('/home/claude/BASA_INC_PREMIUM_WEB_EXPERIENCE/qa/resultados-funcionais.json','w'), ensure_ascii=False, indent=1)
    print('TOTAL', sum(r['resultado']=='OK' for r in results), '/', len(results))
asyncio.run(main())
