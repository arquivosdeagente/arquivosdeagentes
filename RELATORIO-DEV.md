# Arquivos de Agentes · Relatório da central DEV

Implementação sobre a revisão `7a347c3`. O trabalho foi validado em ambiente isolado. Os dados e a configuração do projeto hospedado permaneceram intactos. [Instalação e procedimento de emergência](CONTAS.md).

## Alterações

| Área | Implementação |
| --- | --- |
| Navegação | Página `dev.html`, dez seções, retorno ao site, menu recolhível e tela cheia quando suportada. Fonte, selo e destaques de cor da ficha. Módulos carregados conforme a seção. |
| Visão geral | Consultas agregadas, gráfico interativo com seleção de séries e janela temporal, recorte de até 366 dias, relatório e exportação JSON. O banco é verificado pela própria consulta e o servidor de códigos por `healthz`. |
| Contas | Busca global no servidor, filtros, ordenação, 25 registros por página, detalhes e histórico. Advertência, suspensão por até 365 dias, banimento sem término operacional, liberação, sessões, troca de cargo, recuperação por e-mail e exclusão com frase, UUID e confirmação. |
| Segurança | RLS e revogação de acesso direto nas tabelas privadas. Autorização nas funções SQL por UUID, sessão ativa, e-mail confirmado, segundo fator, permissão e hierarquia. Cada cargo tem um limite de atribuições. O dono é fixo. E-mail é restrito a quem tem a permissão correspondente. |
| Fichas | Índice de metadados separado do documento, origem por conta ou código, falhas, exclusões recuperáveis e denúncias em Minha conta. A moderação pode arquivar a denúncia ou tornar a ficha privada. A inspeção devolve campos selecionados. Leitura privada exige permissão excepcional e justificativa registrada. |
| Manutenção | Programação, prévia, motivo, progresso, aviso antecipado, contagem regressiva, retorno automático, controle de acesso por cargo e verificação manual. A mesma regra bloqueia as RPCs de arquivos e o endpoint de código. |
| Comunicados | Banner, notificação ou janela central, avisos globais e individuais, categorias, período, histórico e retirada. O conteúdo do usuário é exibido como texto. |
| Histórico | Horário, responsável, ação, alvo, resultado e justificativa quando aplicável. Consulta por filtros e exportação paginada com autorização. Mudanças efetivas de manutenção entram no histórico na primeira consulta de estado após a transição. |
| Configurações | Cadastros, quantidade de fichas, compartilhamento, gravação de backups, denúncias, diagnóstico experimental, versão, boas-vindas e acesso às preferências de manutenção. |

## Como interpretar os dados

- Contas incluem cadastros pendentes. O dia de cadastro segue Brasília. As demais datas da interface usam o fuso do dispositivo.
- Online significa presença autenticada nos últimos 90 segundos. Um novo acesso é contado depois de 90 segundos de ausência. Abas em segundo plano podem sofrer limitação de temporizadores. A presença é aproximada.
- Cada ficha de conta e cada backup por código conta separadamente. Um backup não tem vínculo de proprietário Auth no esquema anterior. A pesquisa por proprietário é possível nas fichas de conta. Os códigos têm busca pelo próprio código ou pelo nome. A central não conhece fichas exclusivamente locais.
- O histórico de acessos e a data de criação de cada ficha de conta começam com a nova coleta. A data de criação legada desconhecida aparece como traço. A alteração inicial vem do arquivo que contém a ficha. A série de cadastros usa os registros ainda existentes no Auth.
- O armazenamento inclui tabelas e índices de fichas, cópias e versões em PostgreSQL. Não representa toda a cota do projeto. A saúde da função de códigos é independente da disponibilidade do restante do Supabase.
- Restaurar uma exclusão com cópia disponível acrescenta um novo identificador, conserva os demais slots e aumenta a versão da conta. A restauração respeita a cota da conta. Uma sessão antiga deve recarregar o arquivo. Sem cópia anterior não há recuperação retroativa.
- A exclusão explícita de uma conta remove o registro Auth e guarda o documento atual em custódia restrita no banco. Defina a retenção de custódia, cópias e auditoria conforme as necessidades do projeto. A migração não exclui contas nem arquivos.

## Limites operacionais

- O site verifica o estado a cada 30 segundos, ao voltar à aba e perto do agendamento. A sincronização antes do bloqueio é uma tentativa. Interrupções imediatas, rede indisponível ou conflitos podem deixar rascunhos locais. Falhas totalmente offline não chegam ao histórico enquanto a rede estiver indisponível. A página estática pública e os dados já baixados continuam sujeitos ao cache do navegador.
- O controle de backups pausa novas gravações por código e a captura de exclusões. O arquivo da conta e a exportação local continuam disponíveis. A retenção de 50 versões por código e as cotas anteriores permanecem. Durante a manutenção o endpoint por código fica pausado inclusive para a equipe, pois esse protocolo não transmite a sessão Auth.
- Denúncias exigem uma conta autenticada. Tornar uma ficha privada não revoga a chave independente do dono. O protocolo de código não permite atribuir ações anônimas a uma conta.
- A auditoria da redefinição registra a autorização da solicitação. O Auth realiza o envio. Aceitação da solicitação não comprova entrega na caixa postal.
- O painel não altera o mecanismo de combate, inventário ou cálculos da ficha. O esquema SQLite anterior continua independente e não alimenta as estatísticas do Supabase.

## Verificações executadas

| Ambiente | Resultado |
| --- | --- |
| PostgreSQL embarcado PGlite | As três migrações e a suíte de backups passaram. Um arquivo anterior à migração manteve conteúdo e versão. A suíte de central passou com os cinco níveis, RLS, AAL1 recusado, proteção do proprietário, revogação, filtros sobre mais de 3 mil contas, conflitos, recuperação, moderação, manutenção, comunicados e auditoria. |
| Chromium headless | Dez seções testadas em 1440×970, 1024×768, 768×1024, 390×844 e 320×640. Testes de menu, tela cheia, busca, aviso individual, consulta privada, publicação e prévia, permissões, configurações, exportação e tela pública de pausa. |
| Node 24 | Quatro testes do servidor aprovados, incluindo privacidade, concorrência, persistência, CORS e rotas. |
| Deno | Verificação de tipos e teste da Edge Function de backups aprovados. |

Os testes executam as funções reais da migração em um PostgreSQL descartável. O esquema Auth de teste contém só os campos relevantes. Uma identidade de teste substitui o identificador reservado do proprietário nesse banco. O navegador usa o SDK do repositório, sessões de teste e um adaptador local para as RPCs. A resposta de saúde da Edge Function nesse ensaio é controlada. Não houve chamadas administrativas ao projeto real.

**Validação externa pendente** — conferir o UUID confirmado, as permissões e relações do esquema Auth gerenciado, aplicar a migração em homologação, registrar e verificar um TOTP real, validar a revogação de sessões em dois dispositivos, o SMTP e a recuperação pelo link de e-mail, o CORS da função publicada e o limite de armazenamento contratado. Até a migração, a página DEV usa as consultas de contas e o controle de manutenção da versão anterior, restritos ao proprietário. O fluxo de transição e reabertura foi validado separadamente no Chromium com o banco anterior em memória.

## Repetir os testes

Na raiz do projeto, com Node 24, Chromium e Deno disponíveis, instale as dependências de teste em uma pasta fora da publicação.

```sh
npm install --prefix ../test-tools @electric-sql/pglite@0.6.3 playwright@1.62.1
export NODE_PATH="$PWD/../test-tools/node_modules"
export CHROME=/usr/bin/chromium
node tests/central.cjs
node tests/browser.cjs
node --test server/test.mjs
deno check supabase/functions/fichas/index.ts
deno test --allow-env supabase/tests/edge_test.ts
```

O banco de teste é criado em memória. A suíte não exige credenciais reais.

## Revisão de usabilidade após a correção de reabertura

- A manutenção distingue ativação imediata e agendada. O resumo informa quando o bloqueio começa e se o retorno é automático. Uma previsão manual serve apenas para informar o visitante. O formulário verifica horários passados e consulta novamente o plano antes de salvar.
- A busca de destinatário respeita as permissões de consulta. Ao fechar o diálogo, a central remove os dados exibidos. O formulário de cargo impede reenviar o cargo atual e encerrar sessões sem necessidade.
- A exportação do histórico considera os filtros preenchidos mesmo antes de clicar em pesquisar. Os cartões com destino autorizado abrem as respectivas listas. Foi adicionado um botão para fechar o menu no celular.
- Testes em Chromium com banco isolado e autenticação de teste nas resoluções 1440×970, 1024×768, 768×1024, 390×844 e 320×640. Nenhuma nova migração é necessária para esta revisão da interface.
