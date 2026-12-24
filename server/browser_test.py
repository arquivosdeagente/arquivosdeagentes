"""Exercita dois navegadores isolados contra um banco temporário."""
import json
import os
import shutil
import subprocess
import tempfile
import time
from pathlib import Path
from urllib.request import urlopen

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = "http://127.0.0.1:3123/"


def hit(page, action):
    if action in ('criar', 'arqimportar', 'bakall') and page.is_visible('#archiveTools:not([open])'):
        page.click('#archiveTools summary')
    page.locator(f'[data-a="{action}"]:visible').first.click()


def link(page):
    return page.evaluate("""Object.values(JSON.parse(
      localStorage.getItem('ficha_op_nuvem_v2:'+location.origin)||'{}'))[0]""")


def version(page, number):
    page.wait_for_function("""v=>Object.values(JSON.parse(
      localStorage.getItem('ficha_op_nuvem_v2:'+location.origin)||'{}'))[0]?.versao>=v""",
      arg=number, timeout=7000)


def exercise(browser):
    errors = []

    def page(width, touch=False, seed=True):
        window = browser.new_page(viewport=dict(width=width, height=850), has_touch=touch)
        window.on("pageerror", lambda error: errors.append(error))
        window.set_default_timeout(5000)
        # O Pages pode apontar para Supabase. Este teste só usa o SQLite temporário.
        window.route("**/backup-config.js", lambda route: route.fulfill(
            status=200, content_type="application/javascript", body="window.OP_API_BASE = '';"))
        window.goto(URL)
        window.click('.ctas [data-route=files]')
        assert window.is_visible('#archiveStart')
        assert window.locator('.agent-entry').count() == 0
        assert window.evaluate("localStorage.getItem('ficha_op_slots_v3')") is None
        if seed:
            window.click('#archive [data-a=slotnew]')
            hit(window, 'inicio')
        return window

    # A tela inicial mantém as ações e a busca utilizáveis em diferentes larguras.
    home = page(320)
    actions = home.get_by_role('region', name='Ações do arquivo')
    library = home.get_by_role('region', name='Fichas salvas')
    assert actions.locator('button').count() == 5
    assert home.locator('.stage').evaluate("el => el.inert && getComputedStyle(el).opacity === '0'")
    assert home.locator('#archiveCount').inner_text() == '1 ficha'
    home.fill('#agentSearch', 'Agente sem nome')
    assert library.locator('.agent-entry').count() == 1
    home.fill('#agentSearch', '')
    actions.get_by_role('button', name='Novo agente', exact=True).click()
    long_name = 'Érica ' + 'Investigadora' * 8
    home.fill('[data-k=personagem]', long_name)
    home.fill('[data-k=jogador]', 'Vitória')
    hit(home, 'inicio')
    actions.locator('summary').click()
    with home.expect_file_chooser() as file_pick:
        actions.get_by_role('button', name='Importar JSON', exact=True).click()
    file_pick.value.set_files(dict(name='invalido.json', mimeType='application/json', buffer=b'invalido'))
    home.get_by_text('Não consegui ler esse arquivo JSON', exact=False).wait_for()
    assert home.locator('#archiveCount').inner_text() == '2 fichas'
    actions.locator('summary').click()
    actions.get_by_role('button', name='Criar', exact=True).click()
    picker = home.get_by_role('dialog')
    picker.get_by_role('heading', name='Criar', exact=True).wait_for()
    assert not picker.locator('[data-a=centralcriacao],[data-a=new][data-l=anot]').count()
    assert home.locator('#archive').is_visible()
    hit(home, 'close')
    assert home.locator('#archive').is_visible()
    actions.locator('summary').click()
    actions.get_by_role('button', name='Criar', exact=True).click()
    picker.get_by_role('button', name='Equipamento / Item', exact=False).click()
    picker.get_by_role('heading', name='Criar Equipamento').wait_for()
    assert home.locator('#archive').is_hidden()
    assert home.input_value('[data-k=personagem]') == long_name
    home.fill('#f_n','Lanterna da revisão')
    hit(home, 'ok')
    assert home.evaluate("""() => {
      const all = JSON.parse(localStorage.getItem('ficha_op_slots_v3'));
      return all.slots.find(sheet=>sheet.id===all.activeId).inv.some(item=>item.n==='Lanterna da revisão');
    }""")
    hit(home, 'inicio')
    search = library.get_by_role('searchbox', name='Buscar agente')
    search.fill('vitoria')
    assert home.locator('#archiveCount').inner_text() == '1 de 2'
    assert home.locator('#archiveCount').get_attribute('aria-label') == '1 de 2 fichas'
    assert library.get_by_role('button', name=f'Abrir ficha de {long_name}', exact=True).is_visible()
    search.fill('inexistente')
    library.get_by_text('Nenhum agente encontrado.', exact=True).wait_for()
    assert home.locator('#archiveCount').inner_text() == '0 de 2'
    assert home.locator('#archiveCount').get_attribute('aria-label') == '0 de 2 fichas'
    search.fill('')
    assert home.locator('#archiveCount').inner_text() == '2 fichas'
    for width in (320, 390, 768, 1300):
        home.set_viewport_size(dict(width=width, height=850))
        assert home.locator('#archive').evaluate('el => el.scrollWidth <= el.clientWidth + 1')
        assert home.locator('.agent-entry').evaluate_all(
            'cards => cards.every(el => el.scrollWidth <= el.clientWidth + 1)')
        option = library.locator('[data-a=agentoptions]').first
        assert option.get_attribute('aria-label').startswith('Opções de ')
        assert option.get_attribute('aria-haspopup') == 'dialog'
        assert option.bounding_box()['height'] >= 44
        actions.locator('summary').click()
        actions.locator('.archive-dropdown').evaluate(
            'panel => Promise.all(panel.getAnimations().map(animation => animation.finished))')
        assert actions.get_by_role('button').evaluate_all(
            'buttons => buttons.every(el => el.getBoundingClientRect().height >= 44)')
        assert actions.locator('.archive-dropdown').evaluate(
            'panel => panel.getBoundingClientRect().left >= 0 && panel.getBoundingClientRect().right <= innerWidth')
        home.keyboard.press('Escape')
        assert not actions.locator('.archive-dropdown').is_visible()
    home.close()
    # A biblioteca também deve abrir antes da primeira visita à ficha.
    library_page = page(320)
    hit(library_page, 'criar')
    hit(library_page, 'hbsub')
    hit(library_page, 'hbnew')
    library_page.fill('#f_n', 'Óculos de visão')
    hit(library_page, 'ok')
    library_page.fill('#hbSearch', 'oculos')
    library_page.locator('.hb-card').get_by_text('Óculos de visão', exact=True).wait_for()
    library_page.locator('.hb-card .preview-toggle').click()
    hit(library_page, 'hbadd')
    hit(library_page, 'close')
    library_page.reload()
    library_page.click('.ctas [data-route=files]')
    hit(library_page, 'slotload')
    assert library_page.evaluate("""JSON.parse(localStorage.getItem('ficha_op_slots_v3'))
        .slots[0].inv.some(item => item.n === 'Óculos de visão')""")
    library_page.fill('[data-k=personagem]', long_name)
    assert library_page.locator('#agentTitle').text_content() == long_name
    assert library_page.locator('.stage > header').evaluate('el => el.scrollWidth <= el.clientWidth + 1')
    library_page.close()

    grimoire = page(1300)
    hit(grimoire, 'slotload')
    hit(grimoire, 'lib')
    tiles = grimoire.locator('#libList .preview-card')
    assert tiles.count() >= 101
    assert tiles.evaluate_all("""cards => new Set(cards.map(card =>
        card.querySelector('.preview-name').textContent + card.querySelector('img').alt
    )).size === cards.length""")
    grimoire.fill('#libQ', 'amaldicoar arma')
    assert tiles.count() == 4
    grimoire.locator('[data-a=libel][data-i=Sangue]').click()
    tiles.locator('.preview-toggle').click()
    assert tiles.locator('.preview-text').is_visible()
    assert not grimoire.locator('#rl .rit-card').count()
    tiles.locator('[data-a=add]').click()
    card = grimoire.locator('#rl .rit-card').filter(has_text='Amaldiçoar Arma')
    assert card.locator('.rit-rolls').is_hidden()
    assert card.locator('.rit-desc').is_hidden()
    card.locator('.rit-chev').click()
    assert 'Sangue' in card.inner_text()
    assert card.locator('[data-a=conj]').evaluate_all(
        'buttons => buttons.map(b => b.dataset.pe)') == ['1', '3', '6']
    hit(grimoire, 'lib')
    grimoire.locator('[data-a=libtab][data-i="4"]').click()
    grimoire.fill('#libQ', 'deflagracao')
    tiles.locator('[data-a=add]').click()
    card = grimoire.locator('#rl .rit-card').filter(has_text='Deflagração')
    card.locator('h3').click()
    card.locator('[data-a=rroll]').first.click()
    total = int(grimoire.locator('#dlg .dlg-stat strong').inner_text())
    assert 30 <= total <= 300 and total % 10 == 0
    grimoire.close()

    panels = page(360, touch=True)
    panels.evaluate("""() => {
      const key = 'ficha_op_slots_v3';
      const data = JSON.parse(localStorage[key]);
      Object.assign(data.slots[0], {
        nex: 40, trilha: 'Conduíte',
        arm: [{n:'Pistola', dano:'1d12', crit:'18', sk:'Pontaria', cat:'I', esp:1,
               mun:'Balas curtas', cap:12, carga:9, desc:'Nota antiga'}],
        inv: [{n:'Proteção leve',cat:'I',esp:2,desc:'Defesa +5.'}, {n:'Lanterna',cat:'0',esp:1}],
        hab: [{n:'Poder de teste',pe:1,tipo:'Paranormal',desc:'Teste '.repeat(180)}]
      });
      data.savedAt = Date.now()+2000;
      localStorage[key] = JSON.stringify(data);
    }""")
    panels.reload()
    panels.click('.ctas [data-route=files]')
    hit(panels, 'slotload')
    panels.locator('#pnav [data-i=right]').click()
    panels.locator('.main-tabs [data-i=com]').click()
    snapshot = panels.evaluate('localStorage.ficha_op_slots_v3')
    gun = panels.locator('.wp-card')
    assert gun.locator('[data-a=dano]').is_hidden()
    gun.locator('h4').tap()
    gun.locator('[data-a=dano]').wait_for()
    assert '1D12' in gun.inner_text().upper() and 'Nota antiga' not in gun.inner_text()
    assert gun.locator('.xp-chev').get_attribute('aria-expanded') == 'true'
    gun.locator('h4').tap()
    gun.locator('[data-a=dano]').wait_for(state='hidden')
    for item in panels.locator('.inv-card').all():
        item.locator('.xp-chev').tap()
        item.locator('.inv-chips').wait_for()
    assert 'Defesa +5.' in panels.locator('.inv-card').first.inner_text()
    assert panels.evaluate('localStorage.ficha_op_slots_v3') == snapshot
    panels.locator('.main-tabs [data-i=hab]').click()
    for section in ('hpow', 'hcls', 'htr'):
        ability = panels.locator(f'[data-blk={section}] .hab2').first
        assert ability.locator('.hab2-desc').is_hidden()
        ability.locator('h4').tap()
        ability.locator('.hab2-desc').wait_for()
    panels.wait_for_function("""() => [...document.querySelectorAll('.hab2.xp-open')].every(el => {
        const desc = el.querySelector('.hab2-desc');
        return desc.scrollHeight <= desc.clientHeight + 1 &&
          desc.getBoundingClientRect().bottom <= el.getBoundingClientRect().bottom;
    })""")
    panels.close()

    def drag(window, source, end, expected, touch=False, handle=None):
        def center(query):
            node = window.locator(query)
            title = node.locator(':scope > .sec-hd > span')
            if title.count():
                node = title
            box = node.bounding_box()
            assert box
            return (round(box['x'] + box['width']/2),
                    round(box['y'] + min(24, box['height']/2)))

        window.locator(handle or source).scroll_into_view_if_needed()
        sx, sy = center(handle or source)
        tx, ty = center(end) if isinstance(end, str) else (end, sy)
        devtools = window.context.new_cdp_session(window) if touch else None
        if touch:
            devtools.send('Input.dispatchTouchEvent', {
                'type':'touchStart','touchPoints':[{'x':sx,'y':sy}]})
        else:
            window.mouse.move(sx,sy)
            window.mouse.down()
        moving = window.locator(source+'.blk-drag')
        moving.wait_for(state='attached')
        if moving.locator('xpath=ancestor::*[@data-ord="cbOrder" or @data-ord="habOrder"]').count():
            assert moving.evaluate("""el => {
              const style = getComputedStyle(el);
              return style.outlineStyle === 'none' && style.filter === 'none' && style.opacity === '1';
            }""")
        if touch:
            devtools.send('Input.dispatchTouchEvent', {
                'type':'touchMove','touchPoints':[{'x':tx,'y':ty}]})
        else:
            window.mouse.move(tx,ty)
        candidate = window.locator(expected)
        candidate.wait_for(state='attached')
        assert candidate.evaluate("""el => {
          const style = getComputedStyle(el);
          return style.outlineStyle === 'none' && style.backgroundColor === 'rgba(0, 0, 0, 0)' &&
              style.boxShadow === 'none' && style.webkitTapHighlightColor === 'rgba(0, 0, 0, 0)';
        }""")
        if touch:
            devtools.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
            devtools.detach()
        else:
            window.mouse.up()

    review = page(390)
    # Uma ficha antiga travada continua utilizável sem resetar outros dados.
    review.evaluate("""() => {
      const key = 'ficha_op_slots_v3';
      const data = JSON.parse(localStorage.getItem(key));
      const sheet = data.slots[0];
      sheet.play = true;
      sheet.personagem = 'Ficha de revisão';
      sheet.inv = [{n:'Pacote de teste',cat:'0',esp:1,desc:'Descrição legada oculta',mun:'Pacote',qm:3,qmax:3}];
      data.savedAt = Date.now()+2000;
      localStorage.setItem(key,JSON.stringify(data));
    }""")
    review.reload()
    review.click('.ctas [data-route=files]')
    review.get_by_role('button', name='Abrir ficha de Ficha de revisão').click()
    assert not review.locator('[data-k=personagem]').evaluate('el => el.readOnly')
    assert review.locator('#createBtn svg path').count() == 1
    hit(review, 'cfg')
    assert not review.get_by_text('Modo de jogo', exact=True).count()
    hit(review, 'close')
    nex = review.get_by_role('button', name='NEX atual: 5%')
    nex.click()
    assert nex.get_attribute('aria-expanded') == 'true'
    assert nex.evaluate("""el => {
      const style = getComputedStyle(el);
      return new Set(['TopLeft','TopRight','BottomLeft','BottomRight'].map(
          side=>style['border'+side+'Radius'])).size === 1 && style.outlineStyle === 'none';
    }""")
    review.locator('#cselMenu .csel-opt[data-l="40"]').click()
    review.get_by_role('button', name='NEX atual: 40%').wait_for()
    for width, height in ((320, 568), (360, 640), (390, 844), (844, 390), (1280, 720)):
        review.set_viewport_size(dict(width=width, height=height))
        review.wait_for_function('''() => {
          const profile = document.querySelector('#app .col-left');
          const last = profile.querySelector('.res-list').getBoundingClientRect();
          return profile.clientHeight > 0 && profile.scrollHeight <= profile.clientHeight + 1
            && last.bottom <= innerHeight && last.width > 0;
        }''')
        assert review.locator('.id-fields .csel-btn').count() == 3
        assert review.locator('#createBtn').bounding_box()['width'] <= 36
    review.set_viewport_size(dict(width=390,height=850))
    review.locator('#pnav [data-i=right]').click()
    review.locator('.main-tabs [data-i=com]').click()
    items = review.locator('[data-blk=itens] [data-a=cat]')
    items.click()
    review.get_by_role('heading', name='Catálogo de Itens').wait_for()
    assert review.locator('#dlg .cat-tabs button').first.inner_text().strip() == 'TODOS'
    assert review.locator('#dlg [data-a=cattab][data-l=all]').get_attribute('aria-pressed') == 'true'
    review.locator('#dlg [data-a=cattab][data-l=mun]').click()
    assert not review.locator('#catList [data-l=ope]').count()
    assert not review.locator('#catList .preview-text').count()
    review.locator('#dlg [data-a=cattab][data-l=all]').click()
    assert review.locator('#catList [data-l=ope]').count() and review.locator('#catList [data-l=mun]').count()
    assert not review.locator('#catList [data-l=mun][title]').count()
    review.locator('#catQ').fill('mochila militar')
    review.locator('#catList .preview-toggle').click()
    review.locator('#catList .preview-text').wait_for()
    assert not review.locator('[data-org=inv]').filter(has_text='Mochila militar').count()
    review.locator('#catList .preview-name').click()
    assert review.input_value('#catQ') == 'mochila militar'
    assert review.locator('#dlg [data-l=all]').get_attribute('aria-pressed') == 'true'
    hit(review, 'close')

    bag = review.locator('[data-org=inv]').filter(has_text='Mochila militar')
    assert bag.locator('.inv-chips').is_hidden()
    bag.locator('h4').click()
    bag.locator('.inv-chips').wait_for()
    assert '0 espaços' in bag.inner_text().lower() and '+2 de capacidade' in bag.inner_text().lower()
    assert not bag.locator('.inv-chip-ico').count()
    bag.locator('.xp-chev').press('Enter')
    bag.locator('.inv-chips').wait_for(state='hidden')
    ammo = review.locator('[data-org=inv]').filter(has_text='Pacote de teste')
    assert not ammo.locator('.inv-desc').count()
    ammo.locator('.xp-chev').click()
    assert ammo.get_by_role('meter', name='Munição').get_attribute('aria-valuenow') == '3'
    assert not review.locator('#app [data-a=edit]').count()

    assert not review.get_by_role('button', name='Mesclar', exact=True).count()
    drag(review, '[data-blk=itens]', '[data-blk=arm]', '[data-blk=arm].blk-merge')
    merged = review.locator('.combat-group')
    merged.wait_for()
    assert merged.locator('.sec-hd').count() == 1
    assert merged.locator(':scope > .mg-grp').evaluate_all("""groups => groups.every(el => {
      const style = getComputedStyle(el);
      return style.borderTopWidth === '0px' && style.paddingTop === '0px' &&
          style.backgroundColor === 'rgba(0, 0, 0, 0)';
    })""")
    assert not review.get_by_role('button', name='Separar', exact=True).count()
    assert not review.locator('[data-blk=itens]').count()
    assert review.locator('[data-blk=arm]').get_by_text('Mochila militar').is_visible()
    assert review.evaluate("""() => JSON.parse(localStorage.getItem('ficha_op_slots_v3'))
        .slots[0].cbMix.join(',') === 'arm,itens'""")
    review.wait_for_timeout(450)  # o gesto bloqueia o clique residual por 600 ms
    review.locator('[data-blk=arm] [data-a=cat]').click()
    review.get_by_role('heading', name='Catálogo de Armas e Inventário').wait_for()
    assert review.locator('#catList [data-l=arm]').count() and review.locator('#catList [data-l=ope]').count()
    for width in (320,390,768,1300):
        review.set_viewport_size(dict(width=width,height=850))
        assert review.locator('#dlg .cat-tabs').evaluate('el => el.scrollWidth <= el.clientWidth + 1')
        assert review.locator('#dlg .dlg-body').evaluate('el => el.scrollWidth <= el.clientWidth + 1')
    hit(review, 'close')
    review.set_viewport_size(dict(width=390,height=850))
    review.reload()
    review.click('.ctas [data-route=files]')
    review.get_by_role('button', name='Abrir ficha de Ficha de revisão').click()
    review.locator('#pnav [data-i=right]').click()
    review.locator('.main-tabs [data-i=com]').click()
    drag(review, '[data-mg=itens]', 6, '[data-mg=itens].blk-unmerge',
         handle='.combat-group [data-mg=itens] h4:text-is("Mochila militar")')
    review.locator('.combat-group').wait_for(state='detached')
    assert review.locator('[data-blk=itens]').is_visible()
    assert review.locator('[data-blk=itens]').get_by_text('Mochila militar').is_visible()
    assert review.evaluate("() => JSON.parse(localStorage.getItem('ficha_op_slots_v3')).slots[0].cbMix.length===0")
    assert not review.get_by_text('Segure um cartão', exact=False).count()
    review.close()

    # O mesmo arraste funciona com mouse e toque real do navegador.
    def gestures(window, touch):
        hit(window, 'slotload')
        if window.locator('#pnav [data-i=right]').is_visible():
            window.locator('#pnav [data-i=right]').click()
        window.locator('.main-tabs [data-i=com]').click()
        for first, second in (('arm','itens'), ('itens','arm')):
            source, target = f'[data-blk={first}]', f'[data-blk={second}]'
            drag(window, source, target, target+'.blk-merge', touch)
            merged = window.locator('.combat-group')
            merged.wait_for()
            assert merged.locator('.mg-grp').count() == 2
            outside = 6 if touch else window.viewport_size['width'] - 6
            group = merged.locator(':scope > .mg-grp').filter(
                has=window.locator('[data-org]')).first
            key = group.get_attribute('data-mg') if group.count() else 'arm'
            drag(window, f'[data-mg={key}]', outside, f'[data-mg={key}].blk-unmerge', touch,
                 handle='.combat-group > .combat-grip > span')
            merged.wait_for(state='detached')
            window.locator('[data-blk=itens]').wait_for()
            assert window.locator('[data-blk=arm]').is_visible()
        window.close()

    gestures(page(1300), False)
    gestures(page(390, touch=True), True)

    habits = page(1300)
    hit(habits, 'slotload')
    habits.locator('.main-tabs [data-i=hab]').click()
    drag(habits, '[data-blk=hcls]', '[data-blk=hpow]', '[data-blk=hpow].blk-merge')
    habits.locator('[data-mg=hcls]').wait_for()
    drag(habits, '[data-mg=hcls]', 1294, '[data-mg=hcls].blk-unmerge')
    habits.locator('[data-blk=hcls]').wait_for()
    habits.close()

    owner = page(1300)
    version(owner, 1)  # A criação explícita já agenda o primeiro backup.
    owner.click('#archiveTools summary')
    assert owner.locator('#archive [data-a=bakall]').is_visible()
    assert owner.locator('#archive [data-a=criar]').is_visible()
    owner.keyboard.press('Escape')
    hit(owner, 'agentoptions')
    owner.get_by_role('heading', name='Opções do agente').wait_for()
    owner.get_by_role('region', name='Backup e compartilhamento').get_by_role(
        'button', name='Compartilhar por código', exact=False).wait_for()
    owner.get_by_role('region', name='Gerenciar ficha').get_by_role(
        'button', name='Duplicar ficha', exact=False).wait_for()
    assert not owner.locator('.agent-menu [data-a=slotdel]').count()
    hit(owner, 'arqcodigo')
    info = link(owner)
    assert not info['publica'] and len(info['chave']) == 43
    owner.locator('.cloud-code-value').wait_for()
    assert owner.locator('.cloud-code-value').inner_text() == info['codigo']
    assert not owner.locator('#cloudOptions').evaluate('(d) => d.open')
    assert not owner.locator('.cloud-key-value').count()
    owner.locator('#cloudOptions summary').press('Enter')
    hit(owner, 'nuvchavever')
    assert owner.locator('.cloud-key-value').inner_text() == info['chave']
    owner.locator('#cloudOptions summary').click()
    owner.locator('.cloud-key-value').wait_for(state='detached')
    hit(owner, 'close')
    hit(owner, 'slotload')
    assert not owner.locator('.stage [data-a=arquivos]').count()
    hit(owner, 'criar')
    assert not owner.get_by_role('button', name='Agentes', exact=True).is_visible()
    assert not owner.locator('#dlg [data-a=centralcriacao],#dlg [data-l=anot]').count()
    hit(owner, 'close')
    owner.fill('[data-k=personagem]', 'Ana')
    version(owner, 2)

    private = page(390, seed=False)
    hit(private, 'arqimportar')
    assert not private.locator('#impPrivado').evaluate('(d) => d.open')
    private.fill('#impCodigo', 'XYZ')
    private.press('#impCodigo', 'Enter')
    private.get_by_text('O código tem 10 letras e números.').wait_for()
    assert private.input_value('#impCodigo') == 'XYZ'
    private.fill('#impCodigo', info['codigo'].lower())
    hit(private, 'nuvimportar')
    private.get_by_text('Código não encontrado', exact=False).wait_for()
    assert private.input_value('#impCodigo') == info['codigo']
    assert private.locator('#impPrivado').evaluate('(d) => d.open')
    private.fill('#impChave', info['chave'])
    hit(private, 'nuvimportar')
    private.locator('[data-k=personagem]').wait_for()
    assert private.input_value('[data-k=personagem]') == 'Ana'
    assert private.evaluate("JSON.parse(localStorage.ficha_op_slots_v3).slots.length") == 1
    assert link(private)['chave'] == info['chave']

    hit(owner, 'inicio')
    owner.get_by_role('button', name='Opções de Ana', exact=True).click()
    hit(owner, 'bak')
    with owner.expect_download() as event:
        hit(owner, 'bakdl')
    raw = event.value.path().read_text()
    assert info['chave'] not in raw and info['codigo'] not in raw
    saved = json.loads(raw)
    for key in ('theme', 'layoutMode', 'attr', 'inv', 'rit', 'anot'):
        assert saved[key] == private.evaluate(
            "key=>JSON.parse(localStorage.getItem('ficha_op_slots_v3')).slots[0][key]", key)
    hit(owner, 'close')
    owner.get_by_role('button', name='Opções de Ana', exact=True).click()
    hit(owner, 'arqcodigo')
    owner.locator('#cloudOptions summary').click()
    owner.locator('#dlg .csel-btn').first.click()
    owner.locator('.csel-opt[data-l=colaborar]').click()
    owner.get_by_text('Qualquer pessoa com o código pode ver e editar o original.').wait_for()
    assert not link(owner)['publica']
    hit(owner, 'nuvatualizar')
    version(owner, 3)
    assert link(owner)['publica']

    guest = page(390, seed=False)
    hit(guest, 'arqimportar')
    guest.fill('#impCodigo', info['codigo'])
    hit(guest, 'nuvimportar')
    guest.locator('[data-k=personagem]').wait_for()
    assert guest.input_value('[data-k=personagem]') == 'Ana'
    assert not link(guest)['chave']
    hit(guest, 'inicio')
    assert guest.locator('#archive').evaluate('(el) => el.scrollWidth <= el.clientWidth + 1')
    guest.get_by_role('button', name='Opções de Ana', exact=True).click()
    guest.get_by_role('heading', name='Opções do agente').wait_for()
    assert guest.locator('.agent-menu-name').inner_text() == 'Ana'
    assert guest.locator('.agent-menu').evaluate('(el) => el.scrollWidth <= el.clientWidth + 1')
    hit(guest, 'arqcodigo')
    guest.locator('#cloudOptions summary').click()
    assert not guest.locator('[data-a=nuvchavever],[data-a=nuvhistorico]').count()
    assert guest.locator('#cloudPanel').evaluate('(el) => el.scrollWidth <= el.clientWidth + 1')
    hit(guest, 'close')
    guest.get_by_role('button', name='Abrir ficha de Ana', exact=True).click()
    guest.fill('[data-k=personagem]', 'Bia')
    version(guest, 4)
    hit(owner, 'close')
    owner.get_by_role('button', name='Abrir ficha de Ana', exact=True).click()
    with owner.expect_response(lambda r: '/api/fichas/' in r.url and r.status == 409):
        owner.fill('[data-k=personagem]', 'Ana (local)')
    assert not owner.locator('.op-toast').count()
    hit(owner, 'inicio')
    owner.get_by_role('button', name='Opções de Ana (local)', exact=True).click()
    hit(owner, 'arqcodigo')
    owner.get_by_text('Outra pessoa atualizou', exact=False).wait_for()
    owner.locator('#cloudOptions summary').click()
    hit(owner, 'nuvpuxar')
    hit(owner, 'nuvcancelarpuxar')
    assert owner.get_by_role('button', name='Abrir ficha de Ana (local)', exact=True).is_visible()
    hit(owner, 'nuvpuxar')
    hit(owner, 'nuvpuxar')
    version(owner, 4)
    assert owner.get_by_role('button', name='Abrir ficha de Bia', exact=True).is_visible()
    hit(owner, 'nuvhistorico')
    owner.locator('[data-a=nuvversao][data-i="2"]').click()
    owner.locator('#dlg').wait_for(state='hidden')
    assert owner.input_value('[data-k=personagem]') == 'Ana'
    hit(owner, 'inicio')
    owner.get_by_role('button', name='Opções de Ana', exact=True).click()
    hit(owner, 'slotdup')
    duplicate = owner.get_by_role('button', name='Opções de Ana (Cópia)', exact=True)
    duplicate.click()
    hit(owner, 'slotdel')
    owner.get_by_role('button', name='Excluir', exact=True).click()
    duplicate.wait_for(state='detached')
    with owner.expect_download() as event:
        hit(owner, 'bakall')
    archive = json.loads(event.value.path().read_text())
    assert {a['personagem'] for a in archive['slots']} == {'Ana', 'Bia'}
    assert not errors, errors


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp, subprocess.Popen(
        ['node', 'server/app.mjs'], cwd=ROOT,
        env=dict(os.environ, HOST='127.0.0.1', PORT='3123', DB_FILE=tmp+'/db')
    ) as server:
        try:
            for _ in range(50):
                if server.poll() is not None:
                    raise RuntimeError('Servidor local não iniciou')
                try:
                    urlopen(URL+'healthz').close()
                    break
                except OSError:
                    time.sleep(.1)
            else:
                raise RuntimeError('Tempo esgotado')
            with sync_playwright() as pw:
                exercise(pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium')))
            print('OK: menu Criar, gestos por toque e mouse, backup, importação privada, edição pública, conflito e histórico')
        finally:
            server.terminate()
