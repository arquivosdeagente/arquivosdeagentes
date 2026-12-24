"""Janelas do portal, dados fictícios e armazenamento de visitante em navegador isolado."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ORIGEM="https://arquivosdeagente.github.io/arquivosdeagentes/"
def rotear(r):
    url=r.request.url.split('?')[0].split('#')[0]
    if url.startswith(ORIGEM):
        caminho=Path(url[len(ORIGEM):] or "index.html")
        if caminho.is_file():
            return r.fulfill(path=caminho)
    r.abort()
def teste(b,w):
    p=b.new_page(viewport={'width':w,'height':800},is_mobile=w<500,has_touch=w<500)
    erros=[]
    p.on('pageerror',lambda e:erros.append(str(e)))
    p.set_default_timeout(3800)
    p.route('**/*',rotear)
    def foto(nome):
        p.wait_for_timeout(350)
        p.screenshot(path=f'/tmp/camp-{w}-{nome}.png')
        assert not erros,erros
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth && (!document.querySelector("#panel[open]") || panel.scrollWidth<=panel.clientWidth+1)'),nome
    def click(acao):
        p.locator(f'[data-mesa="{acao}"]').first.click()
    def preencher(chave,valor):
        p.fill(f'#panel [name="{chave}"]',valor)
    def enviar():
        p.click("#panel [type=submit]")
    p.goto(ORIGEM)
    foto('inicio')
    p.locator('[data-route=new]:visible').first.click()
    p.locator('#app').wait_for()
    p.reload()
    p.locator('.tile[data-route=games]').click()
    foto('vazio')
    click("nova")
    preencher('title','Operação Névoa')
    preencher('description','Investigue a estação abandonada.')
    foto('criar')
    enviar()
    click("mestre:agenda")
    foto("mestre")
    click("agenda")
    click("sessao")
    preencher("title","A última transmissão")
    preencher("when","2030-02-03T18:30")
    preencher("log","Uma mensagem no rádio.")
    enviar()
    p.get_by_text("A última transmissão").wait_for()
    assert p.locator('.proxima time').get_attribute('datetime').startswith('2030-02')
    foto('agenda')
    click('mesa')
    foto('mesa')
    click('lista')
    p.get_by_text('Ativas (1)').wait_for()
    foto('lista')
    click('abrir:0')
    click('mestre:agenda')
    click('agenda')
    click('concluir:0')
    p.get_by_text('Histórico (1)').wait_for()
    assert p.locator('.proxima').count()==0
    click('agentes')
    click('vincular')
    enviar()
    p.locator('.resumo').wait_for()
    foto('equipe')
    click('detalhes')
    preencher('notas','Pista secreta')
    p.once('dialog',lambda d:d.dismiss())
    click('agenda')
    assert p.input_value('[name="notas"]')=='Pista secreta'
    enviar()
    p.get_by_text("Alterações salvas.").wait_for()
    p.reload()
    click('abrir:0')
    assert "Pista secreta" not in p.inner_text("#panel")
    click("mestre:agenda")
    assert p.input_value('[name="notas"]')=="Pista secreta"
    preencher("title","A"*100)
    enviar()
    foto('detalhes')
    p.locator(".opcoes-mesa summary").click()
    click("arquivar")
    click("sim-arquivar:")
    click("mesa")
    click("lista")
    p.locator('#panel summary').click()
    click("abrir:0")
    click("mestre:agenda")
    p.locator(".opcoes-mesa summary").click()
    click('arquivar')
    p.locator(".opcoes-mesa summary").click()
    click('excluir')
    click('sim-excluir:')
    p.locator('.vazio').wait_for()
    assert p.evaluate('JSON.parse(localStorage["ficha_op_slots_v3"]).slots.length')==1
    assert not erros,erros
    if w==390:
        p.evaluate("""localStorage['portal-guest']=JSON.stringify({games:
          ['Eco','Sombras','Luz','Lua','Névoa'].map((title,i)=>({title,archived:i===4}))})""")
        click('lista')
        p.fill('.busca-mesa','nevoa')
        assert p.locator('.registro:visible').count()==1
        click('abrir:4')
        p.get_by_text('Névoa',exact=True).wait_for()
    print(w,"OK",flush=True)
    p.close()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for largura in [390,1366,320]:
        teste(b,largura)
    b.close()
