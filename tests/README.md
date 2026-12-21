# Verificação do site e capturas

Execute os testes na raiz do repositório. Use Node 24, Python com Playwright, Chromium e os pacotes de desenvolvimento `playwright` e `@electric-sql/pglite`. Configure `CHROME` e `CHROMIUM_PATH` se o Chromium estiver fora do caminho padrão.

```sh
node --test server/test.mjs
node tests/central.cjs
node tests/portal.cjs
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

## Organização

- `styles/system.css` reúne fontes, medidas, cores e estilos compartilhados. As três páginas carregam esse arquivo antes dos estilos específicos. O teste visual compara a tipografia dos cabeçalhos e o acabamento das janelas no navegador.
- `index.html` contém a estrutura da página, do arquivo e da ficha.
- `portal/` reúne a apresentação da página inicial e a busca na biblioteca. `home.js` coordena a navegação, as preferências e o estado da conta.
- `sheet/main.js` coordena a ficha e expõe `archiveAPI`. Os catálogos, o pentagrama, os temas e a persistência estão em módulos próprios.
- `styles/` contém os estilos da ficha e do arquivo, carregados na ordem indicada pelo HTML. Os temas reutilizam fontes e o símbolo da Ordem com a Central DEV.
- `assets/` guarda imagens públicas. Os fundos dos temas são resolvidos a partir do módulo de temas para funcionarem em subdiretórios do GitHub Pages.

Ao publicar, envie os diretórios e módulos com o HTML. Para testar localmente, sirva o projeto por HTTP com `node server/app.mjs`.
