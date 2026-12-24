"""Formulários reais em Chromium, com respostas locais e sem enviar e-mail."""
from pathlib import Path
from playwright.sync_api import sync_playwright

SITE = "https://arquivosdeagente.github.io/arquivosdeagentes/"
VALIDA = "abcdefg1"

def testar(browser, largura):
    pagina = browser.new_page(viewport={"width":largura, "height":820},is_mobile=largura<600,has_touch=largura<600)
    pagina.set_default_timeout(5000)
    erros, enviados = [], []
    pagina.on('pageerror', lambda e: erros.append(str(e)))

    def rota(r):
        req = r.request
        url = req.url.split('?')[0].split('#')[0]
        if url.startswith(SITE):
            caminho = Path(url[len(SITE):] or "index.html")
            if caminho.is_file():
                return r.fulfill(path=caminho)
            return r.abort()
        headers = {'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'}
        if req.method == 'OPTIONS':
            return r.fulfill(status=204,headers=headers)
        if url.endswith('/op_account_status'):
            return r.fulfill(headers=headers,json={"settings":{"signup":True},"notices":[]})
        if url.endswith('/auth/v1/signup'):
            enviados.append(('cadastro',req.post_data_json['password']))
            return r.fulfill(headers=headers,json={'id':'teste','identities':[]})
        if url.endswith('/auth/v1/token'):
            enviados.append(('login',req.post_data_json['password']))
            return r.fulfill(headers=headers,status=400,json={'code':'invalid_credentials','message':'Teste de login'})
        return r.abort()

    def conferir(campo,botao):
        assert campo.get_attribute('inputmode')!='numeric'
        for valor in ["abcdef1","abcdefgh","12345678","abcdefg!"]:
            campo.fill(valor)
            botao.click()
            assert not campo.evaluate('e=>e.validity.valid')
        for valor in ["1abcdefg","abc1defg","ação1234","abc12345!",VALIDA]:
            campo.fill(valor)
            assert campo.evaluate('e=>e.validity.valid')

    pagina.route('**/*', rota)
    pagina.goto(SITE)
    pagina.wait_for_function('window.OP_SITE?.signup===true')
    pagina.locator('#identity [data-route=account]').click()
    janela = pagina.locator('#op-account-dialog')
    janela.get_by_text("Cadastre-se",exact=True).click()
    janela.locator('[autocomplete=nickname]').fill('Teste')
    janela.locator('input[type=email]').fill('teste@example.org')
    senha = janela.locator('#op-password')
    botao = janela.locator('button[type=submit]')
    conferir(senha,botao)
    janela.get_by_role('button',name='Mostrar senha').click()
    assert senha.input_value()==VALIDA
    assert janela.evaluate('d=>d.scrollWidth<=d.clientWidth+1')
    assert not enviados
    botao.click()
    janela.get_by_text('Reenviar confirmação').wait_for()
    assert enviados==[('cadastro',VALIDA)]
    pagina.keyboard.press('Escape')
    pagina.locator('#identity [data-route=account]').click()
    janela.locator('input[type=email]').fill('teste@example.org')
    senha.fill('12345678')
    botao.click()
    pagina.wait_for_timeout(300)
    assert enviados[-1]==('login','12345678')

    # Simula a abertura de um link válido sem criar uma conta ou usar tokens verdadeiros.
    pagina.route('**/vendor/supabase.min.js',lambda r:r.fulfill(content_type='application/javascript',body="""
        window.alteracoes=[];
        window.supabase={createClient(){return {auth:{
          onAuthStateChange(fn){fn('PASSWORD_RECOVERY',{})},
          async updateUser({password}){window.alteracoes.push(password);return {error:null}},
          async signOut(){}
        }}}};
    """))
    for caminho in ['recuperar.html','?painel=recuperar']:
        pagina.goto(SITE+caminho)
        campo=pagina.locator('input[autocomplete=new-password]')
        confirmar=pagina.get_by_text('Salvar nova senha')
        conferir(campo,confirmar)
        assert pagina.evaluate('window.alteracoes.length')==0
        confirmar.click()
        pagina.get_by_text('Senha alterada.',exact=False).wait_for()
        assert pagina.evaluate('window.alteracoes')==[VALIDA]
    assert not erros,erros
    print(largura,"cadastro, login e redefinição OK",flush=True)
    pagina.close()

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for w in [390,1366,320]:
        testar(b,w)
    b.close()
