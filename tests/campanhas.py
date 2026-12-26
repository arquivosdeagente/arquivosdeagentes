"""Página de Campanhas, dados fictícios e armazenamento de visitante em navegador isolado."""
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
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth && (!document.querySelector("#panel[open]") && campanhas.scrollWidth<=campanhas.clientWidth+1)'),nome
    def click(acao):
        p.locator(f'[data-mesa="{acao}"]').first.click()
    def preencher(chave,valor):
        p.fill(f'#campanhas [name="{chave}"]',valor)
    def enviar():
        p.click("#campanhas [type=submit]")
    p.goto(ORIGEM)
    foto('inicio')
    p.locator('[data-route=new]:visible').first.click()
    p.locator('#app').wait_for()
    p.reload()
    p.locator('.tile[data-route=games]').click()
    foto('vazio')
    assert p.url.endswith('#campanhas') and not p.locator('.hero').is_visible()
    p.go_back()
    p.locator('.hero').wait_for()
    p.go_forward()
    p.locator('#campanhas h1').wait_for()
    assert p.locator('#portal nav [data-route=games]').get_attribute('aria-current')=='page'
    p.click('#campanhas [data-route=home]')
    p.locator('.hero').wait_for()
    if w<1250:
        p.click('.burger')
        p.click('#panel [data-route=games]')
    else:
        p.click('nav [data-route=games]')
    assert not p.locator('dialog[open]').count()
    if w==390:
        p.click('footer [data-route=terms]')
        p.click('#panel [data-route=close]')
        p.wait_for_url('**/#campanhas')
        assert p.locator('#campanhas').is_visible()
    click("nova")
    preencher('title','Operação Névoa')
    preencher('players','Ana, Bia')
    if w==390:
        p.set_input_files('#campanhas input[type=file]', 'assets/bg-floresta-wide.webp')
        p.locator('.previa-fundo.com-fundo').wait_for()
    foto('criar')
    if w==1366:
        p.once('dialog',lambda d:d.dismiss())
        p.go_back()
        p.wait_for_url('**/#campanhas')
        assert p.input_value('#campanhas [name=title]')=='Operação Névoa'
    enviar()
    click("mestre")
    abas = p.get_by_role("tablist",name="Painel do mestre")
    assert abas.get_by_role("tab").all_text_contents()==["Campanha","Equipe","Iniciativa"]
    assert abas.evaluate("""menu => [...menu.children].every(b =>
      b.clientHeight >= 44 && Math.abs(b.clientWidth-menu.firstElementChild.clientWidth)<=1 &&
      b.scrollWidth<=b.clientWidth+1)""")
    foto("mestre")
    if w==390:
        p.locator('.topo-mesa.com-fundo').wait_for()
        click('iniciativa')
        p.locator('.combatente input[type=number]').nth(0).fill('11')
        p.locator('.combatente input[type=number]').nth(1).fill('14')
        enviar()
        p.locator('.ordem [aria-current]').get_by_text("14").wait_for()
        foto("ordem")
        click('proximo')
        p.locator('.ordem [aria-current]').get_by_text("11").wait_for()
        click("detalhes")
        p.click('[data-limpar]')
        preencher('players','Bia')
        enviar()
        p.get_by_text('Alterações salvas.').wait_for()
        click('iniciativa')
        p.locator('.ordem [aria-current]').get_by_text("14").wait_for()
        assert p.locator('.ordem li').count()==1
        click('detalhes')
        preencher('players','Ana, Bia')
        enviar()
        p.get_by_text('Alterações salvas.').wait_for()
        assert not p.locator('.topo-mesa.com-fundo').count()
    assert not p.locator('#campanhas').locator('[data-mesa=agenda], [name=description], [data-mesa=vincular]').count()
    click("agentes")
    p.locator(".equipe-mesa").get_by_text("Ana",exact=True).wait_for()
    assert p.locator(".equipe-mesa .jogador span").all_text_contents()==["Ana","Bia"]
    foto('equipe')
    click('mesa')
    foto('mesa')
    click('lista')
    p.get_by_text('Ativas (1)').wait_for()
    foto('lista')
    assert p.locator('.registro small').inner_text() == 'Mestre · 2 jogadores'
    assert p.locator('.registro').evaluate('''card => {
      const r = card.getBoundingClientRect(), area = campanhas.getBoundingClientRect();
      return Math.abs(r.left + r.right - area.left - area.right) < 2;
    }''')
    p.evaluate("""() => {
      const dados = JSON.parse(localStorage['portal-guest'])
      Object.assign(dados.games[0], {description:'Anterior',sessions:'Histórico',agenda:[{title:'Antiga'}]})
      localStorage['portal-guest'] = JSON.stringify(dados)
    }""")
    click('abrir:0')
    assert 'Anterior' not in p.inner_text('#campanhas')
    click('mestre')
    preencher('notas','Pista secreta')
    # A aba ativa não deve pedir confirmação nem recarregar o formulário.
    def aceitar(dialog):
        dialog.accept()
    p.on('dialog',aceitar)
    click('detalhes')
    p.remove_listener('dialog',aceitar)
    assert p.input_value('[name="notas"]')=='Pista secreta'
    p.once('dialog',lambda d:d.dismiss())
    click('agentes')
    assert p.input_value('[name="notas"]')=='Pista secreta'
    enviar()
    p.get_by_text("Alterações salvas.").wait_for()
    antiga=p.evaluate("JSON.parse(localStorage['portal-guest']).games[0]")
    assert antiga["description"]=="Anterior" and antiga["sessions"]=="Histórico" and antiga["agenda"]==[{"title":"Antiga"}]
    abas.get_by_role('tab',selected=True).press('ArrowRight')
    assert p.evaluate("document.activeElement.dataset.mesa")=='agentes'
    assert abas.get_by_role('tab',selected=True).inner_text()=='Campanha'
    p.keyboard.press('Enter')
    p.wait_for_selector('.equipe-mesa')
    assert p.evaluate("document.activeElement.getAttribute('aria-selected')")=='true'
    p.reload()
    click('abrir:0')
    assert "Pista secreta" not in p.inner_text("#campanhas")
    click("mestre")
    assert p.input_value('[name="notas"]')=="Pista secreta"
    preencher("title","A"*100)
    enviar()
    foto('detalhes')
    p.locator(".opcoes-mesa summary").click()
    click("arquivar")
    click("sim-arquivar:")
    abas.wait_for()
    assert abas.get_by_role("tab").all_text_contents()==["Campanha","Equipe"]
    click("mesa")
    click("lista")
    p.locator('#campanhas summary').click()
    click("abrir:0")
    click("mestre")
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
        p.fill('.busca-mesa','inexistente')
        assert not p.locator('.ativas').is_visible()
        p.get_by_text('Nenhuma campanha encontrada.').wait_for()
        p.fill('.busca-mesa','')
        assert p.locator('.ativas').is_visible()
        p.fill('.busca-mesa','nevoa')
        assert not p.locator('.ativas').is_visible()
        assert p.locator('.registro:visible').count()==1
        click('abrir:4')
        p.get_by_text('Névoa',exact=True).wait_for()
    print(w,"OK",flush=True)
    p.close()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for largura in [390,1366,768,320]:
        teste(b,largura)
    b.close()
