# Banco de fichas no Supabase

O Supabase substitui o serviço Node/SQLite como destino de **novos backups em nuvem** no Pages, sem mudar o layout, slots locais ou exportação JSON. O banco é PostgreSQL; as tabelas ficam em um schema privado, e apenas a Edge Function invoca a operação do banco com a credencial server-side fornecida pelo Supabase. O código público não é a chave de proprietário. Não existe migração automática de um SQLite que já tenha sido publicado: preserve o backup existente e faça um plano separado antes de trocar um endpoint em uso.

## Publicação em um projeto Free vazio

Se a estrutura já foi aplicada manualmente pelo SQL Editor, não reaplique a mesma migração. Verifique a estrutura e alinhe o histórico da CLI antes do próximo `db push` (a CLI usa `supabase migration repair --status applied 20261220003000` para registrar uma migração já aplicada).

1. Confirme no [painel do Supabase](https://supabase.com/dashboard) o projeto Free de destino. Use um projeto dedicado. No plano Free, verifique as cotas e o status do projeto antes de ativar a nuvem.
2. Na raiz do repo, use a [CLI oficial](https://supabase.com/docs/guides/cli): `supabase login`, depois `supabase link --project-ref <project-ref>`. Confira o destino antes de rodar `supabase db push`. Não coloque credenciais em arquivos versionados nem use `--include-all` para importar outras migrações.
3. Execute `supabase functions deploy fichas --project-ref <project-ref>`. A função pública precisa de `verify_jwt = false` no arquivo de configuração para aceitar o protocolo existente por código; a autenticação da ficha permanece na operação do banco. Confira também o ajuste no painel. O projeto fornece `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` apenas à Edge Function. Não configure chaves no Pages. A origem permitida por padrão é `https://arquivosdeagente.github.io`; se mudar o domínio, ajuste `FICHAS_ALLOWED_ORIGINS` nos secrets da função com a origem HTTPS exata.
4. Verifique `https://<project-ref>.supabase.co/functions/v1/fichas/healthz`; isso confirma a função, não as tabelas. Esteja com uma ficha fictícia em ambiente de teste. Confira gravação, importação privada em segunda sessão e conflito. Depois configure essa URL-base (sem `/healthz` nem `/api`) em `backup-config.js` e publique o Pages. Esse arquivo deve continuar vazio até a validação.
5. Para desativar o acesso em nuvem pelo Pages, volte `OP_API_BASE` a vazio; isso não apaga dados no banco. Não exclua o banco para fazer rollback do site.

## Validação local

- Valide com `deno check supabase/functions/fichas/index.ts` e `deno test --allow-env supabase/tests/edge_test.ts`.
- Compare as duas cópias antes de editar: `cmp backup-schema.js supabase/functions/fichas/backup-schema.js`. Faça a mesma mudança nas duas.
- Em Postgres de teste (ou `supabase start` com Docker), aplique a migração e use `psql -v ON_ERROR_STOP=1 -f supabase/tests/backup.sql` apontando para o banco de teste. O teste SQL usa registros fictícios e reverte suas alterações.
- Testar o SQL fora do Supabase e usar simulação da API não substitui testar as permissões, a rota e o CORS no projeto hospedado.

## Limites e operação

O serviço limita JSON a 4 MiB por ficha, mantém as 50 versões mais recentes, limita a criação em massa e usa uma cota de até 500 fichas e 128 MiB de JSON não comprimido. CORS não autentica requisições. Como o contrato permite criação pública, monitore uso e erros e suspenda a função se houver abuso; não aumente as cotas sem medir. Não registre chaves ou fichas. Recursos offline e backup JSON devem continuar disponíveis se o projeto Free pausar ou atingir limites. Para fichas privadas, guarde código e chave de proprietário separadamente; eles não acompanham o JSON.
