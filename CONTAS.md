# Contas e painel do proprietário

A página continua funcionando como visitante. Ao entrar, abre outro arquivo,
privado e salvo no Supabase Auth pelo identificador da conta. Clique em
**Minha conta → Copiar fichas deste navegador para a conta** para trazer cópias
das fichas existentes; os originais locais não são apagados. Os backups por
código continuam independentes. Não é necessário importar o arquivo inteiro
em outro dispositivo: entre na mesma conta. Se duas sessões salvarem versões
diferentes, a segunda não sobrescreve a primeira; o rascunho pode ser
exportado em JSON e a versão já salva pode ser recarregada.

## Ativação

1. Aplique a migração `supabase/migrations/20261220232500_contas.sql` se ela
   ainda não tiver sido aplicada no projeto. Ela não altera o banco de backups
   existente. Se foi executada pelo SQL Editor, registre a versão como aplicada
   no histórico da CLI antes de usar `supabase db push`.
2. Mantenha **Confirm email** ligado. Configure o endereço base e o endereço de
   redirecionamento do projeto para a URL oficial do GitHub Pages. Para abrir
   cadastros, configure SMTP próprio, teste o envio e confirme uma conta de
   teste antes de mudar `allowSignup` em `account-config.js`.
3. No Supabase, crie ou convide a conta do dono. Confirme a identidade pelo
   e-mail antes de conceder o painel. Use o UUID da conta verificada na consulta
   abaixo. Não adicione senha, chave privilegiada nem dados de usuários ao Git.

```sql
update agentes_contas_private.site s
set admin_id = u.id
from auth.users u
where s.singleton
  and u.id = 'UUID_DA_CONTA_VERIFICADA'::uuid
  and u.email_confirmed_at is not null
returning s.admin_id;
```

O painel mostra o total de contas confirmadas, quantas já fizeram login
e o e-mail e o último acesso de cada conta. Não exibe senhas nem permite ler
fichas de outras pessoas. Em **Colocar site em manutenção**, o site passa a
mostrar uma tela de manutenção e o banco suspende a leitura e a escrita de
fichas de contas comuns. O proprietário ainda pode entrar e reabrir o site.
O modo não despublica os arquivos estáticos do GitHub nem altera o endpoint
anterior de compartilhamento por código.

As duas tabelas ficam em um schema privado, sem acesso direto do navegador,
e as funções de banco autorizam a operação usando o usuário autenticado.
A chave em `account-config.js` é publicável; não use uma chave de servidor.
