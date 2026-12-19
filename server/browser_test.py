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

    def page(width):
        window = browser.new_page(viewport=dict(width=width, height=850))
        window.on("pageerror", lambda error: errors.append(error))
        window.set_default_timeout(5000)
        window.goto(URL)
        return window

    owner = page(1300)
    hit(owner, 'slotload')
    hit(owner, 'arquivos')
    hit(owner, 'arqcodigo')
    hit(owner, 'nuvgerar')
    version(owner, 1)
    info = link(owner)
    assert not info['publica'] and len(info['chave']) == 43
    hit(owner, 'close')
    owner.fill('[data-k=personagem]', 'Ana')
    version(owner, 2)

    private = page(390)
    hit(private, 'arqimportar')
    private.fill('#impCodigo', info['codigo'])
    hit(private, 'nuvimportar')
    private.get_by_text('Código não encontrado', exact=False).wait_for()
    private.fill('#impChave', info['chave'])
    hit(private, 'nuvimportar')
    private.locator('[data-k=personagem]').wait_for()
    assert private.input_value('[data-k=personagem]') == 'Ana'
    assert link(private)['chave'] == info['chave']

    hit(owner, 'arquivos')
    owner.locator('[data-a=arqgo][data-i=backup]').click()
    with owner.expect_download() as event:
        hit(owner, 'bakdl')
    raw = event.value.path().read_text()
    assert info['chave'] not in raw and info['codigo'] not in raw
    saved = json.loads(raw)
    for key in ('theme', 'layoutMode', 'attr', 'inv', 'rit', 'anot'):
        assert saved[key] == private.evaluate(
            "key=>JSON.parse(localStorage.getItem('ficha_op_slots_v3')).slots[0][key]", key)
    hit(owner, 'close')
    hit(owner, 'arquivos')
    hit(owner, 'arqcodigo')
    owner.locator('#dlg .csel-btn').first.click()
    owner.locator('.csel-opt[data-l=pub]').click()
    hit(owner, 'nuvatualizar')
    version(owner, 3)
    assert link(owner)['publica']

    guest = page(390)
    hit(guest, 'arqimportar')
    guest.fill('#impCodigo', info['codigo'])
    hit(guest, 'nuvimportar')
    guest.locator('[data-k=personagem]').wait_for()
    assert guest.input_value('[data-k=personagem]') == 'Ana'
    assert not link(guest)['chave']
    guest.fill('[data-k=personagem]', 'Bia')
    version(guest, 4)
    hit(owner, 'nuvatualizar')
    owner.get_by_text('Outra pessoa atualizou', exact=False).wait_for()
    hit(owner, 'nuvpuxar')
    hit(owner, 'nuvpuxar')
    version(owner, 4)
    assert owner.input_value('[data-k=personagem]') == 'Bia'
    hit(owner, 'nuvhistorico')
    owner.locator('[data-a=nuvversao][data-i="2"]').click()
    owner.locator('#dlg').wait_for(state='hidden')
    assert owner.input_value('[data-k=personagem]') == 'Ana'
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
                exercise(pw.chromium.launch(executable_path=shutil.which('chromium')))
            print('OK: backup, importação privada, edição pública, conflito e histórico')
        finally:
            server.terminate()
