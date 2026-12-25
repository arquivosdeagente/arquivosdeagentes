# Verificação do site e capturas

Execute os testes na raiz do repositório. Use Node 24, Python com Playwright, Chromium e os pacotes de desenvolvimento `playwright` e `@electric-sql/pglite`. Configure `CHROME` e `CHROMIUM_PATH` se o Chromium estiver fora do caminho padrão.

```sh
node --test server/test.mjs
node tests/central.cjs
node tests/portal.cjs
node tests/permissoes-fichas.cjs
node tests/campanhas.cjs
node tests/recados.cjs
node tests/edicao-mestre.cjs
node tests/mesa-online.cjs
python tests/campanhas.py
node tests/leitura.cjs
node tests/api-leitura.cjs
python tests/navegacao.py
node tests/interaction.cjs
CAPTURES=/tmp/arquivos/revisao node tests/redesign.cjs
CAPTURES=/tmp/arquivos/catalogos node tests/catalog.cjs
CAPTURES=/tmp/arquivos/cores node tests/palette.cjs
python server/browser_test.py
CAPTURES=/tmp/arquivos/dev node tests/browser.cjs
CAPTURES=/tmp/arquivos/chromium node tests/visual.cjs
BROWSER=firefox CAPTURES=/tmp/arquivos/firefox node tests/visual.cjs
```

O Firefox deve estar instalado pelo Playwright. Para cada alteração visual, confira as capturas de computador, tablet e celular. Verifique títulos longos, contraste, foco, rolagem, legibilidade dos campos e sobreposições. Compartilhe as capturas da revisão com os resultados.

O teste visual abre o servidor local em uma porta livre, usa um banco em memória e intercepta o status da conta. Os agentes Alfa e Zeta são criados no contexto descartável do navegador. A queda de conexão é simulada com a página aberta. A suíte de contas e administração usa PostgreSQL efêmero e sessões de teste. As suítes não exigem credenciais de produção.

## Organização da versão do GitHub Pages

- `index.html` contém a estrutura e carrega os estilos em `nex/css/`.
- `nex/js/inicio.js` carrega os módulos em ordem. Atualize o parâmetro de versão no HTML quando a inicialização mudar.
- `portal.js` controla o menu e os diálogos. `guia.js` e `documentos.js` contêm o tutorial e os documentos do rodapé.
- `campanhas.js` controla a equipe e as notas do mestre. `campanhas-dados.js` separa o armazenamento de visitante das mesas online. `campanhas-editor.js` abre a ficha autorizada em memória. `campanhas-painel.js` organiza o fundo, a iniciativa e as mensagens. `campanhas-avisos.js` exibe recados na ficha vinculada sem gravar o texto no personagem. O teste de mesa online usa sessões autenticadas simuladas e PostgreSQL descartável.
- `conta.js` acompanha a sessão e sincroniza o arquivo da conta.
- `ficha.js` coordena o editor, a biblioteca e o arquivo local. `compartilhamento.js` gerencia o backup por código, a chave e os modos de acesso.
- A função em `supabase/functions/fichas/` valida os pedidos. O banco decide quem pode alterar o original e consultar o histórico.

Os testes de leitura usam PostgreSQL descartável. O teste de navegação intercepta as chamadas de rede e usa fichas de exemplo. Ao executar o site fora dos testes, confira o destino em `backup-config.js` antes de salvar qualquer ficha.
