"""Playwright com dados descartáveis e sem acesso ao Supabase de produção."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ORIGEM = 'https://arquivosdeagente.github.io/arquivosdeagentes/'
API = '/functions/v1/fichas/api/fichas'
erros = []
envios = []
def local(route):
    req = route.request
    url = req.url.split('?')[0].split('#')[0]
    if API in url:
        if req.method == 'OPTIONS':
            return route.fulfill(status=204,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET, POST, PUT'})
        if req.method == "GET":
            return route.fulfill(headers={"Access-Control-Allow-Origin":"*"}, json={
                "codigo":"TESTE12345","versao":2,"publica":True,"somenteLeitura":True,
                "proprietario":False,"ficha":envios[0]["ficha"]})
        dados = req.post_data_json or {}
        envios.append(dados)
        modo = dados.get('acesso')
        return route.fulfill(status=201 if req.method=='POST' else 200, headers={'Access-Control-Allow-Origin':'*'}, json={
            'codigo':'TESTE12345','versao':len(envios),'publica':bool(modo),'somenteLeitura':modo=='leitura','proprietario':True})
    if url.startswith(ORIGEM):
        path = Path(url[len(ORIGEM):] or 'index.html')
        if path.is_file():
            return route.fulfill(path=path)
    route.abort()

def testar(browser, largura):
    envios.clear()
    p = browser.new_page(viewport={'width':largura,'height':800},is_mobile=largura<600,has_touch=largura<600)
    p.set_default_timeout(4000)
    p.on('pageerror',lambda e:erros.append(str(e)))
    p.route('**/*',local)
    def click(sel):
        p.locator(sel+':visible').first.click()
    p.goto(ORIGEM+'#privacidade')
    p.locator('a[href^="mailto:"]').wait_for()
    click('a[href="#termos"]')
    assert 'Somente leitura' in p.locator('.texto-legal').text_content()
    assert p.locator('a[href^="mailto:"]').count()==1
    p.keyboard.press('Escape')
    if largura<600:
        click('.burger')
        assert p.locator('#panel [data-route=import]').is_visible()
        click('#panel [data-route=guia]')
        click('#panel [data-route="guia:indice"]')
        p.keyboard.press('Escape')
    click('[data-route=books]')
    p.locator('#panel select').select_option(label='Classes')
    p.locator('#panel input').fill('cicatrizacao')
    click('[data-busca-global]')
    assert 'Cicatrização' in p.locator('#results').inner_text()
    click('#panel [data-route=close]')
    click('[data-route=new]')
    p.wait_for_function('Object.keys(localStorage).some(k=>k.startsWith("ficha_op_nuvem")&&localStorage[k].includes("TESTE12345"))')
    p.reload()
    click('[data-route=files]')
    click('[data-a=agentoptions]')
    click('[data-a=arqcodigo]')
    click('#cloudOptions summary')
    for modo,nome in [('leitura','Somente leitura'),('colaborar','Leitura e edição'),('priv','Privada')]:
        click('#cloudOptions .csel-btn')
        click('.csel-opt[data-l='+modo+']')
        click('[data-a=nuvatualizar]')
        p.wait_for_function('nome=>document.querySelector(".cloud-code-meta")?.textContent.startsWith(nome)',arg=nome)
        assert envios[-1].get('acesso')==modo if modo!='priv' else envios[-1].get('publica') is False
        assert p.locator('#dlg').evaluate('d=>d.scrollWidth<=d.clientWidth+1')
    if largura == 390:
        # Outro navegador com o código, sem chave de proprietário.
        anteriores = len(envios)
        visitante = browser.new_page(viewport={"width":390,"height":800})
        visitante.route("**/*",local)
        visitante.on("pageerror",lambda e:erros.append(str(e)))
        visitante.set_default_timeout(5000)
        visitante.goto(ORIGEM)
        visitante.locator('[data-route=import]:visible').first.click()
        visitante.locator('#panel [data-route=arqimportar]').click()
        visitante.fill('#impCodigo','TESTE12345')
        visitante.click('[data-a=nuvimportar]')
        visitante.locator('#app').wait_for()
        visitante.reload()
        visitante.locator('[data-route=files]:visible').first.click()
        visitante.get_by_text("Somente leitura · cópia local").wait_for()
        visitante.click('[data-a=agentoptions]')
        visitante.click('[data-a=arqcodigo]')
        visitante.click('#cloudOptions summary')
        assert not visitante.locator('[data-a=nuvatualizar], [data-a=nuvchavever]').count()
        assert len(envios)==anteriores
        visitante.close()
    print(largura,'documentos, menu, busca e permissões OK',erros)
    assert not erros
    p.close()

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for largura in [390,1366,320]:
        testar(browser,largura)
    browser.close()
