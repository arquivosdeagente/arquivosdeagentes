# Backup por código

O GitHub Pages usa [Supabase](supabase/README.md) para os backups. As instruções de publicação no Render abaixo se aplicam ao servidor alternativo com Node.js 24 e SQLite. O servidor entrega a ficha e a API, sem dependências de produção. O GitHub Pages sozinho mantém a ficha local e a exportação JSON. Ele não executa a API.

## Publicar com o Render

1. Integre esta revisão na branch `(Root)` do GitHub.
2. No [painel do Render](https://dashboard.render.com/), escolha **New → Blueprint**. Conecte a conta do GitHub e selecione `arquivosdeagente/arquivosdeagentes`, branch `(Root)` e arquivo `render.yaml`.
3. Confira os custos antes de aprovar. A configuração usa um serviço Starter e um disco persistente de 1 GB. Mantenha uma única instância e o banco em `/var/data`. Um sistema de arquivos temporário perde os backups ao reiniciar.
4. Após a publicação, abra a URL HTTPS fornecida pelo Render. Em `/healthz`, o servidor deve responder `{"ok":true}`. A ficha nesse endereço já usa o banco.
5. Para usar a mesma API no endereço antigo, edite [backup-config.js](backup-config.js) na branch publicada. Coloque a URL HTTPS real do serviço entre as aspas de `window.OP_API_BASE`, sem barra final ou `/api`. Publique a alteração. Não use um endereço de terceiros desconhecido. Ele receberá as fichas e as credenciais de acesso.
6. Volte ao GitHub Pages no navegador em que estão os agentes. Os slots são locais a cada endereço. Em **Arquivos de Agente → Compartilhar por código**, escolha **Gerar código** para cada ficha existente que deseja salvar. Se o código já apareceu por salvamento automático, copie-o. Teste uma ficha fictícia primeiro.

## Uso

- Novos agentes, edições salvas e exportações geram backups privados por padrão quando há servidor configurado. A gravação automática agrupa mudanças próximas. Aguarde a confirmação em **Salvar agora** antes de fechar o navegador se precisar garantir que tudo foi enviado. Sem rede, mantenha uma cópia JSON. O navegador pode interromper requisições ao fechar.
- Guarde o código e, separadamente, a **chave do proprietário** em um gerenciador de senhas. O navegador guarda a chave fora da ficha. Ela não acompanha o arquivo JSON. Sem a chave, o código sozinho não recupera uma ficha privada. Quem obtiver a chave e o código poderá agir como proprietário.
- Em **Importar por código**, informe o código e, se necessário, a chave. A ficha abre em um novo slot vinculado ao mesmo registro. A biblioteca pessoal de modelos e outras fichas não são compartilhadas.
- Em **Compartilhar por código → Mais opções**, escolha **Somente leitura** para permitir cópias ou **Leitura e edição** para permitir que qualquer pessoa com o código altere o original. Confirme em **Aplicar privacidade** e aguarde a confirmação. As duas opções incluem notas e imagens. Compartilhe apenas o código. Voltar a privada impede novos acessos de terceiros, mas não apaga cópias já baixadas.
- A colaboração funciona por versões. Use **Baixar da nuvem** para ver alterações feitas por outra pessoa. Se duas edições partirem da mesma versão, só a primeira será gravada. Duplique seu slot antes de baixar a versão remota para conciliar mudanças manualmente.
- **Histórico de versões** mostra ao proprietário as 50 versões mais recentes. Abrir uma versão recupera uma cópia independente sem substituir o registro compartilhado. Para substituir o conteúdo do código original, exporte a cópia e cole o JSON no slot original em **Salvar & Backup**, depois confirme em **Atualizar backup**.

## Operação

Execute `node server/app.mjs` e abra `http://127.0.0.1:3000/`. Teste com `node --test server/test.mjs`. O teste de navegador opcional usa Python, Playwright e Chromium e executa com `python server/browser_test.py`. A API aceita `DB_FILE`, `HOST`, `PORT` e `ALLOWED_ORIGINS` (origens HTTPS separadas por vírgulas). Use HTTPS em produção. Não publique o diretório data.

Cada ficha tem UUID, código único, identificador de proprietário, hash de chave aleatória de 256 bits, privacidade, datas, versão e JSON. A API aceita até 16 MiB por envio. Uma transação SQLite salva o JSON atual e a revisão compactada em gzip. As revisões não expiram automaticamente. Monitore o espaço do disco, restrinja tráfego abusivo no proxy e faça cópias externas criptografadas usando a API de backup do SQLite. Histórico no mesmo disco não protege contra perda do disco. A chave protege o acesso pela API, sem criptografia de ponta a ponta. Restrinja o acesso administrativo e evite registrar URLs de compartilhamento e cabeçalhos de credenciais.
