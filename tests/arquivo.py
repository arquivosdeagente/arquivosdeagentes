"""Organização de Minhas Fichas com dados fictícios em um navegador isolado."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = 'http://localhost/'
def local(route):
    url = route.request.url.split('?')[0]
    if url.startswith(BASE):
        path = Path(url[len(BASE):] or 'index.html')
        if path.is_file():
            return route.fulfill(path=path)
    route.abort()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    p = browser.new_page(viewport={'width': 1366, 'height': 1060}, has_touch=True, reduced_motion='reduce')
    erros = []
    p.on('pageerror', lambda err: erros.append(str(err)))
    p.route('**/*', local)
    p.set_default_timeout(5000)
    p.goto(BASE)
    p.click('.ctas [data-route=files]')
    p.click('#archive [data-a=slotnew]')
    p.fill('#app [data-k=personagem]', 'Aurora')
    p.click('[data-a=inicio]:visible')
    p.locator('.agent-entry').wait_for()
    p.evaluate("""()=>{
      const val=JSON.parse(localStorage.ficha_op_slots_v3), base=val.slots[0];
      val.slots=['Aurora','Vicente Marques','Helena','Sam','Rafael'].map((personagem,i)=>({
        ...base,id:'agente'+i,personagem,
        classe:['Especialista','Combatente','Ocultista','Sobrevivente','Especialista'][i],
        jogador:['Ana','Caio','','','Gustavo'][i],nex:[5,15,20,0,10][i],noSan:i===4,
        auto:false,max:{pv:105,san:34,pe:18},cur:{pv:[12,101,15,0,8][i],san:9,pe:13},
        ts:Date.now()-86400000*i,trilha:'Sem Trilha'
      }));
      val.activeId='agente0';
      localStorage.ficha_op_slots_v3=JSON.stringify(val);
    }""")
    def recarregar():
        p.reload()
        p.click('.ctas [data-route=files]')
        p.wait_for_selector('.agent-entry:nth-child(5)')
    def ordem():
        return p.locator('.agent-details b').all_text_contents()
    def foto(nome):
        p.mouse.move(1, 1)
        p.evaluate('document.activeElement.blur()')
        p.eval_on_selector('#archive', 'el => el.scrollTop = 0')
        p.evaluate('document.fonts.ready')
        p.screenshot(path='/tmp/arquivo-'+nome+'.png')
    recarregar()
    anterior = p.evaluate('localStorage.ficha_op_slots_v3')
    assert p.locator('.agent-footer > :not(.agent-actions)').count() == 0
    p.locator('.agent-options').nth(2).click()
    p.click('#dlg [data-a=agentfavorite]')
    assert ordem()[0] == 'Helena'
    p.locator('.agent-grip').first.drag_to(p.locator('.agent-entry').nth(2))
    assert ordem() == ['Helena','Vicente Marques','Aurora','Sam','Rafael'], ordem()
    p.locator('.agent-grip').first.press('ArrowRight')
    assert ordem()[1] == 'Aurora'
    p.locator('.agent-grip').first.tap()
    p.wait_for_selector('#dlg .agent-menu')
    p.keyboard.press('Escape')
    p.locator('.agent-grip').first.press('ArrowRight')
    assert ordem()[1] == 'Vicente Marques'
    assert json.loads(anterior)['slots'] == p.evaluate('JSON.parse(localStorage.ficha_op_slots_v3).slots')
    recarregar()
    assert ordem() == ['Helena','Vicente Marques','Aurora','Sam','Rafael']
    assert json.loads(anterior)['slots'] == p.evaluate('JSON.parse(localStorage.ficha_op_slots_v3).slots')
    foto('computador')
    p.click('#archiveFilter')
    p.select_option('#archiveClass','Especialista')
    assert ordem() == ['Aurora','Rafael']
    p.locator('.agent-grip').first.press('ArrowDown')
    p.select_option('#archiveLevel','NEX 5%')
    assert ordem() == ['Aurora']
    p.fill('#agentSearch','naoexiste')
    p.click('[data-clear]')
    assert ordem() == ['Helena','Vicente Marques','Rafael','Sam','Aurora']
    p.select_option('#archiveLevel', 'Estágio 1')
    assert ordem() == ['Sam']
    p.click('#archiveClear')
    p.select_option('#archiveSort','changed')
    assert ordem() == ['Helena','Aurora','Vicente Marques','Sam','Rafael']
    p.select_option('#archiveSort','default')
    for width in [320,360,390,640,768,900,1024,1366]:
        p.set_viewport_size({'width':width,'height':1010})
        assert p.evaluate("""()=>[...document.querySelectorAll(
          '#archive, .agent-entry, .archive-heading-bar, #archiveFilters, .agent-actions'
        )].every(el=>el.scrollWidth<=el.clientWidth+1)"""), width
        assert p.locator('.agent-entry').evaluate_all('''cards => cards.every(card => {
            const box = card.getBoundingClientRect();
            const button = card.querySelector('.agent-record').getBoundingClientRect();
            return Math.abs((box.bottom - button.bottom) - (button.left - box.left)) < 1;
        })'''), width
        assert p.locator('#archiveGrid .record-bars').evaluate_all('''groups => groups.every(group => {
            const bars = [...group.querySelectorAll('.meter-face')];
            const divider = bar => bar.querySelector('data').getBoundingClientRect().right;
            return bars.length === 3 && bars.every(bar =>
                Math.abs(divider(bar) - divider(bars[0])) < .5 &&
                bar.clientHeight === bars[0].clientHeight &&
                bar.scrollWidth <= bar.clientWidth + 1 &&
                Math.abs(parseFloat(bar.style.getPropertyValue('--fill')) -
                    bar.previousElementSibling.position * 100) < .01
            );
        })'''), width
        if width == 768:
            foto('tablet')
    p.click('#archiveFilter')
    p.set_viewport_size({'width':390,'height':985})
    foto('celular')
    p.locator('.agent-entry').nth(1).evaluate("el => el.scrollIntoView({block:'start'})")
    inicio = p.locator('.agent-grip').first.bounding_box()
    fim = p.locator('.agent-entry').nth(2).bounding_box()
    tela = p.context.new_cdp_session(p)
    for i in range(9):
        tela.send('Input.dispatchTouchEvent', {
            'type': 'touchMove' if i else 'touchStart',
            'touchPoints': [{'x': inicio['x']+15, 'y': inicio['y']+15+(fim['y']+90-inicio['y'])*i/8}]
        })
        p.wait_for_timeout(32)
    tela.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    assert ordem()[1:3] == ['Rafael','Vicente Marques'], ordem()
    assert not erros, erros
    print('OK favoritos, arrasto, teclado, toque, persistência, filtros e alinhamento')
    browser.close()
