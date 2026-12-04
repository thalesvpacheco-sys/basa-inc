import sys, asyncio, subprocess, time, os
from playwright.async_api import async_playwright
ROOT='/home/claude/BASA_INC_PREMIUM_WEB_EXPERIENCE/site/dist'
PORT=4321
async def main(paths, widths, outdir, full=True, settle=2.2):
    os.makedirs(outdir, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for w in widths:
            h = 900 if w>=1024 else (1024 if w>=768 else 844)
            ctx = await b.new_context(viewport={'width':w,'height':h}, device_scale_factor=1, is_mobile=w<768, has_touch=w<768)
            page = await ctx.new_page()
            errs=[]
            page.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
            page.on('pageerror', lambda e: errs.append(str(e)))
            for path in paths:
                await page.goto(f'http://localhost:{PORT}{path}', wait_until='networkidle')
                await page.wait_for_timeout(int(settle*1000))
                # aceita cookies para não cobrir a captura
                try:
                    await page.click('[data-consent-reject]', timeout=1500)
                    await page.wait_for_timeout(400)
                except Exception: pass
                if full:
                    # rola a página inteira para disparar as revelações
                    await page.evaluate("""async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60));} window.scrollTo(0,0); await new Promise(r=>setTimeout(r,500));}""")
                name=(path.strip('/').replace('/','_') or 'home')+f'_{w}.png'
                await page.screenshot(path=f'{outdir}/{name}', full_page=full)
                sw = await page.evaluate('document.documentElement.scrollWidth')
                print(name, 'scrollWidth', sw, 'errors', errs[:3]); errs.clear()
            await ctx.close()
        await b.close()
if __name__=='__main__':
    paths=sys.argv[1].split(','); widths=[int(x) for x in sys.argv[2].split(',')]; out=sys.argv[3]; full=(sys.argv[4]!='0') if len(sys.argv)>4 else True
    asyncio.run(main(paths,widths,out,full))
