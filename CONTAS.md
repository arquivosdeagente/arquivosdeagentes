# Contas e central DEV

A página continua funcionando como visitante. Ao entrar, o site abre o arquivo privado do UUID autenticado. Em **Minha conta**, a opção de copiar as fichas locais preserva os originais. Os backups por código continuam independentes. Se outra sessão salvar primeiro, o site guarda o rascunho para exportação antes de recarregar a versão remota.

## Instalação

1. Confira o projeto Supabase usado em `account-config.js` e `backup-config.js`. Faça um backup verificável. Teste em homologação antes do corte. Consulte [a documentação dos backups](supabase/README.md) para instalar a função `fichas` e configurar CORS.
2. Verifique as migrações `20261220003000_fichas.sql` e `20261220232500_contas.sql`. Em projeto novo aplique essas duas primeiro. Se já foram executadas no SQL Editor, reconcilie o histórico da CLI antes de usar `supabase db push`. Não reaplique migrações anteriores.
3. Antes da terceira migração, confirme que a conta principal indicada pelo proprietário existe, está confirmada pelo Supabase Auth e é única. A consulta abaixo retorna somente os IDs e o estado da confirmação. Compare o UUID com o registro esperado em Authentication → Users. O identificador do e-mail foi calculado em minúsculas para evitar publicar o endereço no repositório.

```sql
select u.id as conta, u.email_confirmed_at is not null as confirmada,
       s.admin_id as proprietario_atual
from auth.users u cross join agentes_contas_private.site s
where encode(sha256(convert_to(lower(u.email),'UTF8')),'hex')
  = '9e029e72bd9fcdd157867c71b564e257937215964020bf8b32758bfb4a860d34'
  and u.deleted_at is null and u.is_anonymous is not true;
```

4. No Auth mantenha a confirmação de e-mail, habilite inscrição e verificação de MFA por TOTP, configure SMTP e autorize as URLs exatas da raiz do site e de `recuperar.html`. Para o Pages padrão, use `https://arquivosdeagente.github.io/arquivosdeagentes/` e `https://arquivosdeagente.github.io/arquivosdeagentes/recuperar.html` se esse for o caminho publicado. A recuperação depende do modelo de e-mail do Auth que usa o link de confirmação e respeita o redirecionamento. A inscrição pública do Auth também precisa estar habilitada se quiser abrir o cadastro pela central. O gatilho de cadastro inicia fechado e afeta inclusive convites e criações administrativas de novas contas.
5. Aplique uma única vez [20261221010000_central_dev.sql](supabase/migrations/20261221010000_central_dev.sql) como administrador do banco. A transação inteira é revertida se o dono estiver ausente, ambíguo, sem confirmação ou divergente do UUID já vinculado. Não substitua o UUID para contornar uma divergência. A partir daí a autorização usa o UUID de sessão. A função de backups mantém a assinatura pública e passa a verificar as regras da central.
6. Aplique também [20261221021020_site_safeupdate.sql](supabase/migrations/20261221021020_site_safeupdate.sql) se ainda não consta do histórico. A correção mantém a proteção `safeupdate` da API e restringe as escritas de manutenção e configurações à linha única do site.
7. Publique os arquivos da raiz e as pastas `dev/` e `vendor/` juntos. O servidor Node também tem uma lista explícita dos arquivos públicos. A central requer HTTPS, exceto em localhost. A única chave no navegador é a publicável. Não copie segredos do Supabase para o código.
8. Acesse **Minha conta → Abrir central DEV**, registre o autenticador e confirme o código. Confira o cargo do dono, os totais e uma leitura e gravação de teste. Use **Segurança** para configurar os cargos e **Configurações** para abrir cadastros após testar o SMTP.

## Operação

- Toda sessão administrativa exige AAL2. Mudanças de cargo, suspensão, banimento e encerramento de sessões invalidam as sessões no banco. Uma aba aberta pode manter dados já renderizados até a próxima consulta de estado. A central revalida cada operação no servidor.
- A manutenção é avaliada pelo relógio do PostgreSQL. A previsão é informativa. Somente a reabertura programada encerra a pausa automaticamente. Se a central não estiver acessível durante uma emergência, um operador autorizado do banco pode executar a consulta abaixo no SQL Editor. Ela registra o procedimento e mantém a configuração para uso futuro.

```sql
begin;
update agentes_contas_private.site set maintenance=false, starts=null, ends=null where singleton;
update agentes_contas_private.notices set cancelled=true where kind='scheduled' and ends>now();
insert into agentes_contas_private.audit(actor,action,target,reason)
values(null,'reopen','site','Intervenção do operador no SQL Editor');
commit;
```

- Antes de reverter a interface, confira a compatibilidade com as RPCs. O painel antigo perde as duas funções administrativas após a migração. Preserve o banco e use uma correção incremental para reverter comportamento. Restaurar uma cópia antiga em cima do banco ativo pode descartar dados recentes.
- Veja [o relatório de entrega](RELATORIO-DEV.md) para entender o que foi testado e o que depende da hospedagem.
