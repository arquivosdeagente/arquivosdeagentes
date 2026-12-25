function prepararDocumentos({ painel: r, portal: o, abrir: P, arquivo: B }) {
  // Conteúdo estático do rodapé. Nenhum dado de conta ou de ficha é interpolado.
  const revisao = '<p class="revisao">Última atualização em <time datetime="2026-12-24">24 de dezembro de 2026</time></p>';
  const L = {
    terms: [
      "Termos de uso",
      `<article class="texto-legal" aria-labelledby="panelTitle">
        ${revisao}
        <p>O Arquivos de Agentes é um projeto independente de fãs. Aqui você pode criar personagens, organizar fichas e consultar material de apoio para suas partidas de Ordem Paranormal RPG.</p>
        <h3>Usar o site e cuidar da conta</h3>
        <p>Você pode jogar como visitante ou entrar em uma conta para sincronizar fichas. Use um e-mail ao qual tenha acesso. Mantenha em segredo sua senha, os links de recuperação e as chaves dos backups.</p>
        <p>Se você for menor de idade, peça a um responsável para ler estes termos com você. Obtenha a autorização necessária antes de criar uma conta ou compartilhar dados pessoais.</p>
        <h3>Compartilhar uma ficha</h3>
        <p><strong>Você escolhe quem pode alterar o original.</strong> Em “Compartilhar por código”, abra “Mais opções”, escolha o acesso e confirme em “Aplicar privacidade”. Aguarde a confirmação antes de enviar o código.</p>
        <p><strong>Privada.</strong> É o modo inicial. Para abrir o backup, são necessários o código e a chave do proprietário.</p>
        <p><strong>Somente leitura.</strong> Quem tem o código pode baixar uma cópia e alterá-la no próprio aparelho. Só o proprietário pode salvar mudanças no original.</p>
        <p><strong>Leitura e edição.</strong> Qualquer pessoa com o código pode alterar o original. Esse é o modo das fichas que já eram públicas e editáveis.</p>
        <p>Antes de compartilhar, revise fotos e anotações. Volte a “Privada” para encerrar o acesso pelo código. Cópias já baixadas continuam com quem as recebeu. Se reabrir o acesso, quem já conhece o código poderá usá-lo novamente.</p>
        <p>Se outra pessoa compartilhou uma ficha com você, combine as alterações com ela. Não divulgue o código nem repasse o conteúdo sem autorização.</p>
        <h3>Participar de campanhas</h3>
        <p>Só o criador da campanha é mestre. Ele administra a campanha e controla os convites. Quem entra por convite participa como jogador. Envie o código apenas aos jogadores convidados. Quem tiver o código ativo e uma conta poderá entrar. Combine com a equipe antes de divulgar nomes ou resumos.</p>
        <p>O mestre pode remover participantes, arquivar a campanha ou excluí-la para toda a mesa. Jogadores podem usar “Sair da campanha” abaixo da equipe. Essas ações preservam as fichas originais.</p>
        <p>Ao entrar em uma campanha online, você concorda que o mestre poderá ler e editar a ficha original que você vincular àquela campanha. O acesso começa com o vínculo e inclui imagens e anotações. O mestre deve respeitar o que foi combinado e manter o conteúdo em sigilo. Para encerrar o acesso, desvincule a ficha ou saia da campanha. Alterações já salvas permanecem na ficha.</p>
        <h3>Conteúdo e autoria</h3>
        <p>Você mantém os direitos que tiver sobre suas criações. Ao enviar conteúdo, autoriza o site a armazená-lo, exibi-lo, sincronizá-lo e compartilhá-lo conforme os recursos e as opções que escolher.</p>
        <p>Use apenas textos e imagens que tenha permissão para utilizar. Ordem Paranormal RPG é uma criação de Cellbit. Os direitos sobre as obras, marcas e ilustrações de terceiros continuam com seus respectivos titulares.</p>
        <h3>Convivência e moderação</h3>
        <p>Não use o site para assediar pessoas, expor dados alheios, distribuir conteúdo ilegal, acessar contas ou fichas sem permissão ou prejudicar o serviço. A equipe pode analisar denúncias e restringir o acesso em caso de abuso. Para denunciar uma ficha pública, use “Denunciar ficha pública” em “Minha conta”, quando disponível.</p>
        <h3>Salvamento e disponibilidade</h3>
        <p>Falhas de conexão, manutenção, limites de armazenamento e edições simultâneas podem interromper o salvamento. Confira a sincronização antes de sair e exporte uma cópia em JSON antes de limpar o navegador ou trocar de aparelho.</p>
        <h3>Atualizações e privacidade</h3>
        <p>Consulte a data no início deste texto para identificar a versão atual. Estes termos preservam os direitos garantidos pela legislação aplicável. Em caso de dúvida sobre os termos ou seus dados, escreva para <a href="mailto:Carlosozir485@gmail.com?subject=Privacidade%20-%20Arquivos%20de%20Agentes">Carlosozir485@gmail.com</a>.</p>
        <p><a href="#privacidade">Ler a Política de Privacidade</a></p>
      </article>`,
    ],
    privacy: [
      "Política de privacidade",
      `<article class="texto-legal" aria-labelledby="panelTitle">
        ${revisao}
        <p><strong>Mesmo sem conta, sua ficha pode ter um backup na nuvem.</strong> Veja o que fica no aparelho, o que vai para o servidor e quem pode acessar cada cópia.</p>
        <h3>Como visitante</h3>
        <p>O navegador guarda fichas, preferências, itens da biblioteca pessoal e a ordem dos acessos recentes. Com os backups ativos, criar, salvar ou exportar uma ficha pode enviar automaticamente uma cópia ao Supabase. O backup começa privado.</p>
        <h3>Ao entrar na conta</h3>
        <p>O Supabase processa e-mail, senha e dados de sessão para autenticar você e recuperar o acesso. O site usa o nome de jogador e, se você escolher, nome de exibição e foto de perfil. Fichas, imagens, anotações, preferências e dados de campanhas que você salvar na conta podem ser sincronizados entre dispositivos.</p>
        <p>O navegador também guarda dados de sessão e rascunhos. Em aparelhos compartilhados, saia da conta e proteja o perfil do navegador.</p>
        <h3>Código e chave do proprietário</h3>
        <p>Para abrir um backup privado em outro aparelho, guarde o código e a chave do proprietário separadamente. O navegador guarda a chave fora da ficha. Ela não acompanha o arquivo JSON. Quem tiver o código e a chave pode controlar o backup.</p>
        <p><strong>As duas opções públicas permitem baixar a ficha, inclusive fotos e anotações.</strong> Em “Somente leitura”, terceiros podem alterar sua própria cópia. Em “Leitura e edição”, também podem salvar no original. A chave do proprietário dá acesso ao histórico e permite mudar a permissão. Mantenha a chave em segredo.</p>
        <p>Ao voltar para “Privada”, o código sozinho deixa de dar acesso. A mudança não remove cópias baixadas nem troca o código. Se voltar a compartilhar, pessoas que o receberam antes poderão acessar a ficha novamente.</p>
        <h3>Quem vê as campanhas?</h3>
        <p>Campanhas de visitante ficam neste navegador. Campanhas online ficam no Supabase, vinculadas às contas dos participantes. A mesa vê o fundo escolhido, a iniciativa, os apelidos e os nomes dos personagens. O mestre pode enviar mensagens aos jogadores selecionados ou a toda a equipe atual. O histórico guarda as 100 mensagens mais recentes da campanha. Cada jogador recebe apenas as mensagens destinadas a ele desde a entrada atual. Registros de missões e sessões anteriores podem continuar armazenados e acessíveis aos participantes.</p>
        <p>Ao vincular um agente, você envia nome do personagem, classe, trilha quando exibida, progresso e recursos. O resumo é atualizado automaticamente quando você ou o mestre salva a ficha. Só o mestre pode consultar os dados da ficha de outro jogador. Os demais jogadores veem apenas o apelido e o nome do personagem. Na mesa, só o mestre tem acesso às notas privadas e ao código de convite.</p>
        <p>Ao entrar, você concorda que o criador da campanha, único mestre, poderá ver e editar a ficha original vinculada, inclusive fotos, inventário, rituais e anotações. As mudanças ficam salvas na sua conta e atualizam o resumo. O mestre não recebe acesso a outras fichas, credenciais ou chaves de backup. Quem já participava verá a nova regra ao entrar novamente.</p>
        <p>Para encerrar o acesso, use “Desvincular” em “Campanhas” → “Equipe” ou saia da campanha em “Detalhes”. Ao trocar de ficha, o acesso passa para a nova e termina para a anterior. Remover o jogador, arquivar ou excluir a campanha também encerra o acesso. Isso não desfaz alterações salvas nem apaga o que já foi visualizado.</p>
        <p>Arquivar mantém os registros e desativa o convite. Ao sair ou ser removido, você perde acesso e seu resumo sai da equipe. Excluir a campanha remove a mesa e seus registros. Cópias que outras pessoas já fizeram podem permanecer com elas.</p>
        <h3>Hospedagem e segurança</h3>
        <p>O GitHub Pages entrega as páginas do site. O Supabase oferece autenticação, banco de dados e backups. Esses serviços podem processar endereço IP, data, hora e informações do navegador, inclusive fora do Brasil, para operar e proteger o serviço.</p>
        <p>A equipe usa registros de acesso, sincronização e denúncias para investigar falhas e abusos. O painel de administração exige permissões específicas, segundo fator e justificativa para consultar o conteúdo de uma ficha privada.</p>
        <p>Para entender como cada serviço trata seus dados, consulte as políticas de privacidade do <a href="https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">GitHub</a> e do <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer">Supabase</a>.</p>
        <h3>Por quanto tempo ficam os dados?</h3>
        <p>Os dados locais podem permanecer até você ou o navegador removê-los. Limpar o navegador pode apagar fichas locais e chaves, mas não apaga os backups no servidor. Exporte suas fichas e guarde as chaves antes de limpar os dados.</p>
        <p>O backup por código mantém até 50 versões recentes por ficha. Ao excluir uma ficha da conta, uma cópia pode permanecer para recuperação. A exclusão local, a exclusão da conta e a remoção de um backup por código são operações distintas.</p>
        <h3>Dados de crianças e adolescentes</h3>
        <p>Se você for menor de idade, peça ajuda a um responsável antes de incluir fotos ou informações pessoais. Prefira um apelido e evite colocar nome completo, escola, endereço ou telefone nas fichas. Responsáveis também podem solicitar a revisão ou a remoção de dados.</p>
        <h3>Seus direitos e como pedir ajuda</h3>
        <p>Nos termos da Lei Geral de Proteção de Dados (LGPD), você pode pedir confirmação do tratamento, acesso, correção, informações sobre compartilhamento e, quando aplicável, portabilidade, bloqueio ou exclusão dos dados. Também pode revogar o consentimento quando ele for a base do tratamento.</p>
        <p>Para baixar suas fichas, use “Minha conta” e “Exportar fichas da conta” ou faça um backup em JSON pelo menu da ficha.</p>
        <p>Para fazer um pedido à equipe do Arquivos de Agentes, escreva para <a href="mailto:Carlosozir485@gmail.com?subject=Privacidade%20-%20Arquivos%20de%20Agentes">Carlosozir485@gmail.com</a>. Se tiver conta, prefira o e-mail cadastrado. Informe o que deseja consultar, corrigir ou excluir e indique se o pedido se refere à conta ou a um backup por código. Nunca envie senha, chave do proprietário ou a ficha por e-mail.</p>
        <p>Usamos o endereço do remetente e a mensagem para atender ao pedido. Para proteger as fichas, pode ser necessário confirmar que você é o titular antes de fornecer ou remover dados.</p>
        <p><strong>“Reportar problema” abre uma página pública no GitHub.</strong> Não publique e-mail, senha, códigos, chaves, arquivos de ficha ou capturas com dados pessoais.</p>
        <p><a href="#termos">Ler os Termos de Uso</a></p>
      </article>`,
    ],
    credits: [
      "Créditos",
      "Ordem Paranormal RPG é uma criação de Cellbit. Arquivos de Agentes é um projeto independente de fãs.",
    ],
  };
  // Os links diretos abrem o mesmo diálogo usado pelos botões do rodapé.
  function documentoDaURL() {
    if (location.hash === "#privacidade") return "privacy";
    if (location.hash === "#termos") return "terms";
  }
  function abrirDocumento() {
    const id = documentoDaURL();
    if (id && !o.hidden) {
      P(...L[id]);
      r.scrollTop = 0;
    } else if (!id && r.open && r.querySelector(".texto-legal")) {
      r.close();
    }
  }
  function mostrar(id) {
    if (id === "credits") return P(...L.credits);
    history.replaceState(history.state, "", id === "privacy" ? "#privacidade" : "#termos");
    abrirDocumento();
  }
  r.addEventListener("click", (event) => {
    const link = event.target.closest('.texto-legal a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    mostrar(link.hash === "#termos" ? "terms" : "privacy");
  });
  B.ready.then(abrirDocumento);
  addEventListener("hashchange", abrirDocumento);
  r.addEventListener("close", () => {
    if (!r.open && documentoDaURL() && r.querySelector(".texto-legal"))
      history.replaceState(history.state, "", o.classList.contains("em-campanhas") ? "#campanhas" : location.pathname + location.search);
  });
  return mostrar;
}
