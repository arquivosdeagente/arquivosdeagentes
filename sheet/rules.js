import {groups,tracks} from './expansion.js';
/* 03-sistema */
const AT = {
  AGI: ['Agilidade', 144, 47],
  INT: ['Intelecto', 238, 113],
  VIG: ['Vigor', 202, 217],
  PRE: ['Presença', 86, 217],
  FOR: ['Força', 50, 113],
};

const SK =
  'Acrobacia AGI,Adestramento PRE,Artes PRE,Atletismo FOR,Atualidades INT,Ciências INT,Crime AGI,Diplomacia PRE,Enganação PRE,Fortitude VIG,Furtividade AGI,Iniciativa AGI,Intimidação PRE,Intuição PRE,Investigação INT,Luta FOR,Medicina INT,Ocultismo INT,Percepção PRE,Pilotagem AGI,Pontaria AGI,Profissão INT,Reflexos AGI,Religião PRE,Sobrevivência INT,Tática INT,Tecnologia INT,Vontade PRE'
    .split(',')
    .map((s) => s.split(' '));

const ORIGIN_DATA = {
  Acadêmico: {
    sk: ['Ciências', 'Investigação'],
    pow: 'Saber é Poder',
    desc: 'Quando faz um teste usando Intelecto, pode gastar 2 PE para receber +5 nesse teste.',
  },
  'Agente de Saúde': {
    sk: ['Intuição', 'Medicina'],
    pow: 'Técnica Medicinal',
    desc: 'Sempre que cura um personagem, você adiciona seu Intelecto no total de PV curados.',
  },
  Amnésico: {
    sk: [],
    pow: 'Vislumbres do Passado',
    desc: 'Duas perícias à escolha do mestre. Uma vez por sessão, pode fazer teste de Intelecto (DT 10) para reconhecer algo familiar (+1d4 em teste relacionado).',
  },
  Artista: {
    sk: ['Artes', 'Enganação'],
    pow: 'Magnum Opus',
    desc: 'Uma vez por missão, pode determinar que um personagem envolvido em uma cena de interação o reconheça (+5 em Presença contra ele).',
  },
  Atleta: {
    sk: ['Acrobacia', 'Atletismo'],
    pow: '110%',
    desc: 'Quando faz um teste de perícia usando Força ou Agilidade (exceto Luta e Pontaria), pode gastar 2 PE para receber +5 nesse teste.',
  },
  Blaster: {
    sk: ['Ciências', 'Profissão'],
    pow: 'Fórmula Explosiva',
    desc: 'Especialista em explosivos; recebe bônus e resistência ao lidar com artefatos incendiários e explosivos.',
  },
  Bodyguard: {
    sk: ['Fortitude', 'Percepção'],
    pow: 'Escudo Humano',
    desc: 'Pode interceptar ataques direcionados a aliados adjacentes usando sua reação.',
  },
  Chef: {
    sk: ['Fortitude', 'Profissão'],
    pow: 'Ingrediente Secreto',
    desc: 'Em cenas de interlúdio, pode preparar um prato especial que concede bônus em testes ou recuperação extra.',
  },
  Cosplayer: {
    sk: ['Artes', 'Vontade'],
    pow: 'Não é Fantasia, é Cosplay!',
    desc: 'Você pode usar Artes para se disfarçar no lugar de Enganação. Um cosplay relacionado ao teste de perícia concede +2 nesse teste.',
  },
  Criminoso: {
    sk: ['Crime', 'Furtividade'],
    pow: 'O Crime Compensa',
    desc: 'No final de uma missão, escolhe um item encontrado para manter sem contar no limite de itens da patente.',
  },
  'Cultista Arrependido': {
    sk: ['Ocultismo', 'Religião'],
    pow: 'Traços do Outro Lado',
    desc: 'Você possui um poder paranormal à sua escolha, mas começa o jogo com metade da Sanidade normal.',
  },
  Desgarrado: {
    sk: ['Fortitude', 'Sobrevivência'],
    pow: 'Calejado',
    desc: 'Você recebe +1 PV para cada 5% de NEX.',
  },
  Diplomata: {
    sk: ['Atualidades', 'Diplomacia'],
    pow: 'Conexões',
    desc: 'Você recebe +2 em Diplomacia. Se puder consultar um contato com o conhecimento adequado, gaste 10 minutos e 2 PE para substituir um teste relacionado à especialidade dele por Diplomacia até o fim da cena.',
  },
  Engenheiro: {
    sk: ['Profissão', 'Tecnologia'],
    pow: 'Ferramentas Favoritas',
    desc: 'Um item a sua escolha (exceto armas) conta como uma categoria abaixo para você.',
  },
  Executivo: {
    sk: ['Diplomacia', 'Profissão'],
    pow: 'Processo Otimizado',
    desc: 'Sempre que faz um teste de perícia durante um teste estendido, pode pagar 2 PE para receber +5 nesse teste.',
  },
  Experimento: {
    sk: ['Atletismo', 'Fortitude'],
    pow: 'Mutação',
    desc: 'Você recebe resistência a dano 2 e +2 em uma perícia à sua escolha baseada em Força, Agilidade ou Vigor.',
  },
  Explorador: {
    sk: ['Fortitude', 'Sobrevivência'],
    pow: 'Manual do Sobrevivente',
    desc: 'Gaste 2 PE para receber +5 ao resistir a armadilhas, clima, doenças, fome, sede, fumaça, sono, sufocamento ou veneno, mesmo de origem paranormal. No interlúdio, condições precárias de sono contam como normais.',
  },
  'Fanático por Criaturas': {
    sk: ['Investigação', 'Ocultismo'],
    pow: 'Conhecimento Oculto',
    desc: 'Com pistas suficientes, use Ocultismo para descobrir as características da criatura sem revelar sua identidade ou tipo específico. Ao passar no teste de identificação, receba +2 nos testes contra ela até o fim da missão.',
  },
  Fotógrafo: {
    sk: ['Artes', 'Percepção'],
    pow: 'Através da Lente',
    desc: 'Ao analisar fotos ou observar pela câmera, gaste 2 PE para receber +5 em Investigação, Percepção ou um teste para obter pistas. Desloque-se à metade da velocidade enquanto olha pela lente.',
  },
  'Inventor Paranormal': {
    sk: ['Profissão', 'Vontade'],
    pow: 'Invenção Paranormal',
    desc: 'Escolha um ritual de 1º círculo para um invento de categoria 0 e 1 espaço. Use a ação do ritual (no mínimo padrão) e teste Profissão (engenheiro), DT 15 mais 5 por ativação anterior na missão. Sucesso produz o efeito básico sem custo de PE. Falha emperra o invento. Uma ação de interlúdio o conserta e reinicia a DT. Você pode trocar o ritual no início da missão.',
  },
  Investigador: {
    sk: ['Investigação', 'Percepção'],
    pow: 'Faro para Pistas',
    desc: 'Uma vez por cena, quando procurar pistas, pode gastar 1 PE para receber +5 no teste.',
  },
  'Jovem Místico': {
    sk: ['Ocultismo', 'Religião'],
    pow: 'A Culpa é das Estrelas',
    desc: 'Escolha um número de 1 a 6. No início da cena, você pode gastar 1 PE e rolar 1d6. Se acertar, receba +2 nos testes de perícia até o fim da cena e volte a ter um número da sorte. Se errar, acrescente mais um número na próxima tentativa.',
  },
  'Legista do Turno da Noite': {
    sk: ['Ciências', 'Medicina'],
    pow: 'Luto Habitual',
    desc: 'Sofra metade do dano mental ao presenciar cenas que o mestre considere rotineiras para um legista. Em primeiros socorros ou necropsia, gaste 2 PE para receber +5 em Medicina.',
  },
  Lutador: {
    sk: ['Luta', 'Reflexos'],
    pow: 'Mão Pesada',
    desc: 'Você recebe +2 em rolagens de dano com ataques corpo a corpo.',
  },
  Magnata: {
    sk: ['Diplomacia', 'Pilotagem'],
    pow: 'Patrocinador da Ordem',
    desc: 'Seu limite de crédito é sempre considerado um acima do atual.',
  },
  Mateiro: {
    sk: ['Percepção', 'Sobrevivência'],
    pow: 'Mapa Celeste',
    desc: 'Com o céu visível, você identifica os pontos cardeais e encontra lugares que já visitou. Gaste 2 PE para repetir um teste de Sobrevivência e ficar com o melhor resultado. No interlúdio, sono precário conta como normal.',
  },
  Mercenário: {
    sk: ['Iniciativa', 'Intimidação'],
    pow: 'Posição de Combate',
    desc: 'No primeiro turno de cada combate, pode gastar 2 PE para receber uma ação de movimento adicional.',
  },
  Mergulhador: {
    sk: ['Atletismo', 'Fortitude'],
    pow: 'Fôlego de Nadador',
    desc: 'Você ganha 5 PV e pode prender a respiração por um número de rodadas igual ao dobro do Vigor. Se passar em Atletismo para nadar, avance seu deslocamento inteiro.',
  },
  Militar: {
    sk: ['Pontaria', 'Tática'],
    pow: 'Para Bellum',
    desc: 'Você recebe +2 em rolagens de dano com armas de fogo.',
  },
  Motorista: {
    sk: ['Pilotagem', 'Reflexos'],
    pow: 'Mãos no Volante',
    desc: 'Estar em um veículo em movimento não penaliza seus ataques. Enquanto pilota, você pode gastar 2 PE para somar +5 a um teste de Pilotagem ou de resistência.',
  },
  'Nerd Entusiasta': {
    sk: ['Ciências', 'Tecnologia'],
    pow: 'O Inteligentão',
    desc: 'O bônus obtido ao usar a ação de interlúdio Ler aumenta em +1 dado.',
  },
  Operário: {
    sk: ['Fortitude', 'Profissão'],
    pow: 'Ferramenta de Trabalho',
    desc: 'Escolha uma arma simples ou tática que seria usada como ferramenta; você recebe +1 em ataque, dano e margem de ameaça com ela.',
  },
  Policial: { sk: ['Percepção', 'Pontaria'], pow: 'Patrulha', desc: 'Você recebe +2 em Defesa.' },
  Profetizado: {
    sk: ['Vontade'],
    pow: 'Luta ou Fuga',
    desc: 'Escolha uma perícia ligada à premonição da sua morte. Você é treinado nela e em Vontade e recebe +2 em Vontade. Quando surge um sinal dessa premonição, você ganha 2 PE temporários até o fim da cena.',
  },
  Psicólogo: {
    sk: ['Intuição', 'Profissão'],
    pow: 'Terapia',
    desc: 'Você pode substituir Diplomacia por Profissão (psicólogo). Uma vez por rodada, se você ou um aliado em alcance curto falhar em uma resistência contra um efeito que causa dano mental, gaste 2 PE para substituir o resultado por um teste de Profissão (psicólogo).',
  },
  Religioso: {
    sk: ['Religião', 'Vontade'],
    pow: 'Acalentar',
    desc: 'Você recebe +5 em testes de Religião para acalmar. Ao acalmar um aliado, ele recupera 1d6 + PRE de Sanidade.',
  },
  'Repórter Investigativo': {
    sk: ['Atualidades', 'Investigação'],
    pow: 'Encontrar a Verdade',
    desc: 'Ao persuadir ou mudar uma atitude, você pode usar Investigação em vez de Diplomacia. Em um teste de Investigação, pode gastar 2 PE para somar +5.',
  },
  'Servidor Público': {
    sk: ['Intuição', 'Vontade'],
    pow: 'Espírito Cívico',
    desc: 'Sempre que faz um teste para prestar ajuda, pode gastar 1 PE para aumentar o bônus concedido em +2.',
  },
  'Teórico da Conspiração': {
    sk: ['Investigação', 'Ocultismo'],
    pow: 'Eu Já Sabia',
    desc: 'Você recebe resistência a dano mental igual ao seu Intelecto.',
  },
  'T.I.': {
    sk: ['Investigação', 'Tecnologia'],
    pow: 'Motor de Busca',
    desc: 'Sempre que tiver acesso à internet, pode gastar 2 PE para substituir qualquer teste de perícia por Tecnologia.',
  },
  'Trabalhador Rural': {
    sk: ['Adestramento', 'Sobrevivência'],
    pow: 'Desbravador',
    desc: 'Quando faz um teste de Adestramento ou Sobrevivência, pode gastar 2 PE para receber +5 e ignora terreno difícil natural.',
  },
  Trambiqueiro: {
    sk: ['Crime', 'Enganação'],
    pow: 'Impostor',
    desc: 'Uma vez por cena, pode gastar 2 PE para substituir um teste de perícia qualquer por Enganação.',
  },
  Universitário: {
    sk: ['Atualidades', 'Investigação'],
    pow: 'Dedicação',
    desc: 'Você recebe +1 PE e, a cada NEX ímpar (15%, 25%...), recebe +1 PE adicional. Seu limite de PE por turno aumenta em +1.',
  },
  Vítima: {
    sk: ['Reflexos', 'Vontade'],
    pow: 'Cicatrizes Psicológicas',
    desc: 'Você recebe +1 de Sanidade para cada 5% de NEX.',
  },
};
Object.assign(ORIGIN_DATA, {
  'Doador de Memórias': {
    sk: ['Vontade', 'Intuição'],
    pow: 'Lembrança Emprestada',
    desc: '1/cena, após ver um aliado testar uma perícia, 2 PE: +5 no seu próximo teste dela.',
  },
});
Object.assign(ORIGIN_DATA, {
  'Ex-presidiário': {
    sk: ['Crime', 'Intimidação'],
    pow: 'Casca Grossa',
    desc: '+2 para resistir a intimidação ou ameaças.',
  },
});
Object.assign(ORIGIN_DATA, {
  'Filho de Celebridade': {
    sk: ['Diplomacia'],
    pow: 'Nome Conhecido',
    desc: '+5 em testes de Presença para obter favores de quem conhece sua família.',
  },
});
Object.assign(ORIGIN_DATA, {
  Mímico: {
    sk: ['Artes', 'Enganação'],
    pow: 'Imitação Perfeita',
    desc: '+5 em Enganação para imitar alguém que conhece.',
  },
});
Object.assign(ORIGIN_DATA, {
  'Sobrevivente de Seita': {
    sk: ['Ocultismo', 'Vontade'],
    pow: 'Trauma Familiar',
    desc: '1/cena, 2 PE: reconhece símbolos e práticas de cultos.',
  },
});
Object.assign(ORIGIN_DATA, {
  'Lutador de Luta Livre': {
    sk: ['Luta', 'Enganação'],
    pow: 'Aguenta o Tranco',
    desc: '1/cena, 2 PE: reduz 1d8 de um dano corpo a corpo.',
  },
});
const oldOriginText = {
  Profetizado:
    'Você teve uma visão da sua própria morte e recebe +2 em Vontade (e +5 contra efeitos de Medo).',
  Motorista:
    'Você não sofre penalidades em testes de Pilotagem por terreno ruim e pode gastar 2 PE para +5.',
  Psicólogo:
    'Você pode usar Profissão (Psicólogo) como Diplomacia para acalmar aliados e remover condições mentais.',
  'Repórter Investigativo':
    'Você pode usar Investigação no lugar de Diplomacia ao persuadir pessoas revelando fatos.',
  Cosplayer:
    'Pode criar disfarces e caracterizações convincentes rapidamente e recebe bônus ao interpretar personagens.',
  Diplomata:
    'Você recebe +2 em Diplomacia e pode gastar 2 PE para substituir um teste de perícia de interação por Diplomacia.',
  Explorador:
    'Ao fazer um teste para resistir a armadilhas, clima, doenças, fome, sede ou terreno difícil, pode gastar 2 PE para receber +5.',
  Fotógrafo:
    'Quando faz testes de Investigação ou Percepção olhando através de uma câmera ou lente, pode gastar 2 PE para receber +5.',
  'Inventor Paranormal':
    'Possui um item paranormal experimental de 1º círculo que pode ativar com testes de Profissão.',
  'Jovem Místico':
    'Escolha um número da sorte (1 a 6); ao rolar esse valor em testes, pode gastar 2 PE para rerrolar ou ganhar bônus.',
  'Legista do Turno da Noite':
    'Você sofre metade do dano mental por cenas de gore/cadáveres e recebe +5 em Medicina para necropsia.',
  Mateiro:
    'Você nunca se perde em ambientes naturais e recebe +5 em Sobrevivência para rastrear e acampar.',
  Mergulhador:
    'Recebe deslocamento de natação igual ao terrestre e pode prender a respiração pelo dobro do tempo normal.',
  'Fanático por Criaturas':
    'Pode usar Ocultismo para identificar criaturas paranormais a partir de pistas e recebe +2 contra suas habilidades.',
};
const originCost = (name) =>
  ({
    Acadêmico: 2,
    Atleta: 2,
    Diplomata: 2,
    Executivo: 2,
    Explorador: 2,
    Fotógrafo: 2,
    Investigador: 1,
    'Jovem Místico': 1,
    Mateiro: 2,
    'Legista do Turno da Noite': 2,
    Mercenário: 2,
    Motorista: 2,
    Psicólogo: 2,
    'Repórter Investigativo': 2,
    'Servidor Público': 1,
    'T.I.': 2,
    'Trabalhador Rural': 2,
    Trambiqueiro: 2,
    'Doador de Memórias': 2,
    'Sobrevivente de Seita': 2,
    'Lutador de Luta Livre': 2,
  })[name] || 0;
const ORI = Object.keys(ORIGIN_DATA);
const EXP_TRILHAS = {
  Arqueiro: [
    ['Arquearia', 'Proficiência em armas de disparo; +1 dado de dano e soma PRE ao dano.'],
    [
      'Sentido de Caça',
      '2 PE, Percepção DT 20: +5 em ataque ou dano (NEX 65: +1 PE, +10, podendo dividir +5 em ataque e +5 em dano; NEX 99: +2 PE, +15). Recarga vira ação livre.',
    ],
    ['Disparo Rápido', '2 PE para um segundo ataque; +1 PE por ataque extra além dele.'],
    ['Caçador Letal', 'Margem de ameaça aumenta até igualar sua PRE; multiplicador +2.'],
  ],
  Enxadrista: [
    ['Peão', '1/cena, 2 PE (ação livre): ação de movimento extra.'],
    [
      'En Passant',
      'Aliado em alcance curto sofre investida: reação e 2 PE para atacar; se acertar, interrompe a investida.',
    ],
    ['Roque', '1/cena, troca de lugar com aliado adjacente (ação livre). Usos extras: 3 PE.'],
    [
      'Xeque',
      '1/missão, quando um aliado entra na condição morrendo: 8 PE e ação padrão. Um inimigo em alcance curto fica Pasmo por 3 rodadas enquanto você mantiver linha de visão; se você desviar o olhar ou a visão for bloqueada, ele fica Apavorado até o fim da cena.',
    ],
  ],
  Estrategista: [
    [
      'Análise Tática',
      '1/rodada, ação de movimento e 2 PE: você e aliados em alcance médio recebem +2 em ataque contra o alvo até seu próximo turno. NEX 35: 3 PE, +2+INT. NEX 65: 5 PE, +5+INT.',
    ],
    [
      'Antecipação',
      '1/cena, reação e 2 PE: alvo em alcance médio recebe +5 na Defesa ou Esquiva contra um ataque.',
    ],
    [
      'Plano de Combate',
      '1/cena, ação completa e 5 PE: 3 pessoas recebem +5 em ataques e perícias do plano até o fim da cena. Não acumula com bônus maior que +5.',
    ],
    [
      'Xeque-Mate',
      '1/cena, ação completa e 10 PE: aliados recebem +10 em ataque contra um inimigo até o fim da rodada; 1º acerto de cada um +3d10.',
    ],
  ],
  Pirotécnico: [
    [
      'Efeito Surpresa',
      '1/rodada, 2 PE. Clarão (Fort: ofuscado), Estampido (Vontade: desprevenido) ou Fumaça (1 rodada, camuflagem leve aos aliados).',
    ],
    [
      'Combustão Rápida',
      'Efeito Surpresa custa 1 PE. Fagulhas: 3d6 fogo e em chamas (Reflexos metade e evita). Duplo Disparo: 2 efeitos, 1 PE cada.',
    ],
    [
      'Reação em Cadeia',
      '+2 PE: atinge o alvo e inimigos em alcance curto; Fumaça dá camuflagem total; Clarão cega 1 rodada.',
    ],
    [
      'Grand Finale',
      '1/cena, ação padrão e 5 PE, alcance médio: 6d6 fogo + 6d6 Energia (exige afinidade), cegos e atordoados (Fort: metade, sem atordoar). Aliados recebem +5 de Defesa.',
    ],
  ],
  'Atirador Silencioso': [
    [
      'Zona Silenciosa',
      '2 PE para se esconder, +2 Furtividade; atacando alvo desatento na próxima rodada, +1d20. Mirando a rodada toda, +1 dado de dano.',
    ],
    [
      'Silêncio Mortal',
      '1/rodada, furtivo, 4 PE: disparo extra com o movimento; perde furtividade e fica imóvel.',
    ],
    [
      'Sombra Viva',
      'Furtivo, 3 PE: mova-se sem penalidade e troque de esconderijo sem teste; -5 para perceberem você.',
    ],
    [
      'Disparo Fantasma',
      '1/cena, furtivo, ação completa e 8 PE: +2d20, margem +3, multiplicador +1, +6d12 e atordoa (Fort DT 20). -10 para acharem você.',
    ],
  ],
  'Rastreador Noturno': [
    [
      'Rastreador de Tensão',
      'Percepção no lugar de Iniciativa se houver emboscada. 2 PE e ação padrão: localiza um ser oculto em alcance curto (DT limite PE + AGI). Críticos nesses ambientes +4d10.',
    ],
    ['Golpe na Penumbra', 'Alvo em penumbra/escuro ou que não percebeu você: +2 ataque, +2d8 dano.'],
    [
      'Cerco Silencioso',
      'Ao acertar, 3 PE: alvo Desprevenido contra o próximo ataque aliado e -5 deslocamento.',
    ],
    [
      'Predador do Escuro',
      'No escuro ou em cobertura parcial, ataques à distância exigem teste de Percepção para mirar em você.',
    ],
  ],
  'Aríete de Batalha': [
    ['Carga de Impacto', 'Investida ou 6 m em linha reta, 1 PE: +2 ataque, +1d8 dano.'],
    ['Romper Linha', 'Acerto após mover, 2 PE: empurra 3 m e avança sem ataque de oportunidade.'],
    [
      'Aríete Imparável',
      'Empurrar contra obstáculo/inimigo: ambos sofrem 3d8 de dano de impacto; Caído (Fort DT limite PE + FOR).',
    ],
    [
      'Investida Cataclísmica',
      '1/cena, 6 PE: investida de 2x deslocamento, ataca todos no caminho, +4d10.',
    ],
  ],
  Retaliador: [
    [
      'Dor Convertida',
      'Ao sofrer 10+ de um golpe, ganha 1 PR (máx. VIG+2). Ao acertar corpo a corpo, +1d8 por PR gasto. PR some no fim da cena. NEX 40: ganha com 8+ (no PDF, o máximo é VIG).',
    ],
    [
      'Devolução',
      'Sofreu dano corpo a corpo: reação, 2 PE e 1 PR para atacar: +2d6 (até 10), +3d6 (11–24), +4d6 (25+).',
    ],
    [
      'Troca Inevitável',
      'Ao acertar, 3 PR: +3d8; alvo (Fort DT 20) sofre membro quebrado/amputado, -2d20 num atributo e atordoado 2 rodadas. Você fica exausto 1d4 rodadas.',
    ],
    [
      'Kamikaze',
      'Ação de movimento, 10 PE, 5 PR, 1d6 rodadas: -5 Defesa; dano corpo a corpo extra: PV 25–16 +3d8, 15–6 +3d10, 5 ou menos +3d12.',
    ],
  ],
  'Guerreiro de Ringue': [
    [
      'Técnica Rápida',
      '1 PE até o fim da cena: margem +2 (desarmado, leves/ágeis) e +1 reação de defesa.',
    ],
    ['Errou, Tomou', '1/rodada, ao Esquivar de ataque corpo a corpo, 2 PE: contra-ataque com +3.'],
    [
      'Velocidade Opressora',
      '1/rodada, ao acertar, 3 PE, Acrobacia contra Reflexos: Costas (desprevenido e +5 no próximo turno) ou Ponto Fraco (+2d8).',
    ],
    [
      'Campeão Invicto',
      'Multiplicador +1 e +1 dado. 1/cena, ação de movimento e 6 PE: Técnica Rápida e Velocidade sem PE; crítico com Errou, Tomou atordoa (Fort DT 20).',
    ],
  ],
  Cartomante: [
    [
      'O Mago',
      'Antes da cena, 1 PE, 1d20 para você/aliado: ímpar, treino numa perícia até o fim da missão; par, +1 atributo na cena.',
    ],
    [
      'O Diabo',
      '1/cena, ação completa e 2 PE: revela falha de um NPC; +5 em Diplomacia, Enganação, Intimidação e Intuição no 1º uso.',
    ],
    ['A Sacerdotisa', '1/cena, 5 PE: passa automaticamente num teste de pista.'],
    ['O Louco', 'Aprende o ritual Conhecendo o Medo.'],
  ],
  Receptáculo: [
    ['Olhos do Diabo', '1/cena, 2 PE e 1 SAN: pergunta ao mestre sobre algo em alcance médio.'],
    [
      'Voz do Hospedeiro',
      'Ação padrão e 3 PE, alcance curto, Vontade (DT PRE): -3 Defesa até o fim da próxima cena.',
    ],
    [
      'Corpo Compartilhado',
      '1/rodada, 3 PE: +2d20 em perícia; Vontade DT 15 ou o Diabo controla uma ação.',
    ],
    ['Aquele que Habita', '1/cena, 10 PE e ação completa: presença do Diabo por 3 rodadas.'],
  ],
};

const CL = {
  Combatente: [20, 4, 2, 2, 12, 3, 6, 3, 2],
  Especialista: [16, 3, 3, 3, 16, 4, 8, 4, 7],
  Ocultista: [12, 2, 4, 4, 20, 5, 10, 5, 5],
  Sobrevivente: [8, 2, 2, 1, 8, 2, 6, 2, 1],
  Mundano: [8, 0, 1, 0, 8, 0, 4, 0, 1],
};

const TRILHAS = {
  Combatente: [
    'Sem Trilha',
    'Aniquilador',
    'Comandante de Campo',
    'Guerreiro',
    'Operações Especiais',
    'Tropa de Choque',
    'Agente Secreto',
    'Caçador',
    'Monstruoso',
    'Rastreador Noturno',
    'Aríete de Batalha',
    'Retaliador',
    'Guerreiro de Ringue',
    'Receptáculo',
  ],
  Especialista: [
    'Sem Trilha',
    'Atirador de Elite',
    'Infiltrador',
    'Médico de Campo',
    'Negociador',
    'Técnico',
    'Bibliotecário',
    'Muambeiro',
    'Perseverante',
    'Arqueiro',
    'Enxadrista',
    'Estrategista',
    'Pirotécnico',
    'Atirador Silencioso',
    'Receptáculo',
  ],
  Ocultista: [
    'Sem Trilha',
    'Conduíte',
    'Flagelador',
    'Graduado',
    'Intuitivo',
    'Lâmina Paranormal',
    'Exorcista',
    'Parapsicólogo',
    'Possuído',
    'Cartomante',
    'Receptáculo',
  ],
  Sobrevivente: ['Sem Trilha (Estágio 1)', 'Durão', 'Esperto', 'Esotérico'],
  Mundano: ['Nenhuma (Mundano)'],
};

const PAT = {
  Recruta: [0, 2, 0, 0, 0],
  Operador: [0, 3, 1, 0, 0],
  'Agente Especial': [0, 3, 2, 1, 0],
  'Oficial de Operações': [0, 3, 3, 2, 1],
  'Agente de Elite': [0, 3, 3, 3, 2],
};

const ELEMENTS = ['Energia', 'Morte', 'Sangue', 'Conhecimento', 'Medo'];
const ROM = ['I', 'II', 'III', 'IV'];
const COST = [1, 3, 6, 10];
const TRACK_MILESTONES = [10, 40, 65, 99];
/* ===== Trilha Aniquilador ===== */
EXP_TRILHAS['Aniquilador'] = [
  [
    'A Favorita',
    'Escolha uma arma favorita (botão Favoritar, na aba Inventário). A categoria dela diminui em 1.',
  ],
  [
    'Técnica Secreta',
    'A categoria da arma favorita diminui em 2. Ao atacar com ela, gaste 2 PE por efeito. Amplo: atinge um alvo adicional adjacente ao principal (acumulativo). Destruidor: +1 no multiplicador de crítico.',
  ],
  [
    'Técnica Sublime',
    'Novas opções na Técnica Secreta. Letal: +2 na margem de ameaça, ou +5 se escolhido duas vezes. Perfurante: ignora 5 pontos de resistência do alvo.',
  ],
  [
    'Máquina de Matar',
    'A categoria da arma favorita diminui em 3; ela ganha +2 na margem de ameaça e +1 dado de dano.',
  ],
];
Object.assign(EXP_TRILHAS, {
  'Comandante de Campo': [
    ['Inspirar Confiança', 'Reação, 2 PE: um aliado em alcance curto refaz um teste recém-realizado.'],
    [
      'Estrategista',
      'Ação padrão, 1 PE por aliado (limite: INT): no próximo turno, eles ganham uma ação de movimento adicional.',
    ],
    [
      'Brecha na Guarda',
      '1/rodada, quando um aliado causa dano em inimigo em alcance curto: reação e 2 PE para você ou outro aliado em alcance curto atacá-lo. Inspirar Confiança e Estrategista passam a alcance médio.',
    ],
    [
      'Oficial Comandante',
      'Ação padrão, 5 PE: cada aliado visível em alcance médio ganha uma ação padrão adicional no próximo turno.',
    ],
  ],
  Guerreiro: [
    ['Técnica Letal', '+2 na margem de ameaça de ataques corpo a corpo.'],
    [
      'Revidar',
      'Ao bloquear um ataque: reação e 2 PE para atacar corpo a corpo o inimigo que o atingiu.',
    ],
    [
      'Força Opressora',
      'Ao acertar corpo a corpo: 1 PE para derrubar ou empurrar como ação livre. Empurrar: +5 no teste a cada 10 de dano causado. Se derrubar, +1 PE para um ataque adicional no alvo caído.',
    ],
    ['Potência Máxima', 'Dobra os bônus numéricos do Ataque Especial com armas corpo a corpo.'],
  ],
  'Operações Especiais': [
    ['Iniciativa Aprimorada', '+5 em Iniciativa e uma ação de movimento adicional na primeira rodada.'],
    ['Ataque Extra', '1/rodada, ao atacar: 2 PE para fazer outro ataque.'],
    ['Surto de Adrenalina', '1/rodada: 5 PE para uma ação padrão ou de movimento adicional.'],
    ['Sempre Alerta', 'Uma ação padrão adicional no início de cada cena de combate.'],
  ],
  'Tropa de Choque': [
    ['Casca Grossa', '+1 PV para cada 5% de NEX. Ao bloquear, some seu Vigor à resistência a dano.'],
    [
      'Cai Dentro',
      'Quando um inimigo em alcance curto ataca um aliado: reação e 1 PE. Se falhar em Vontade (DT Vigor), ele ataca você, se puder alcançá-lo.',
    ],
    [
      'Duro de Matar',
      'Reação, 2 PE: reduz à metade um dano não paranormal. Em NEX 85%, vale também para dano paranormal.',
    ],
    [
      'Inquebrável',
      'Machucado: +5 Defesa e resistência a dano 5. Morrendo: ainda pode agir (regras de morte normais).',
    ],
  ],
  'Atirador de Elite': [
    ['Mira de Elite', 'Proficiência com armas de fogo de balas longas; some INT ao dano delas.'],
    [
      'Disparo Letal',
      'Ao Mirar: 1 PE para +2 na margem de ameaça do próximo ataque, até o fim do próximo turno.',
    ],
    [
      'Disparo Impactante',
      'Com arma de fogo de calibre grosso: 2 PE para derrubar, desarmar, empurrar ou quebrar à distância.',
    ],
    ['Atirar para Matar', 'Acerto crítico com arma de fogo causa o dano máximo, sem rolar.'],
  ],
  Infiltrador: [
    [
      'Ataque Furtivo',
      '1/rodada, contra alvo desprevenido ou flanqueado: 1 PE para +1d6 de dano (+2d6 em NEX 40%, +3d6 em 65%, +4d6 em 99%).',
    ],
    ['Gatuno', '+5 em Atletismo e Crime; esconde-se com deslocamento normal, sem penalidade.'],
    [
      'Assassinar',
      'Movimento, 3 PE: analise um alvo em alcance curto. Até o fim do próximo turno, o primeiro Ataque Furtivo que causar dano dobra os dados extras; Fortitude evita ficar inconsciente ou morrendo (à sua escolha).',
    ],
    [
      'Sombra Fugaz',
      '3 PE: ignora a penalidade de –3d20 em Furtividade após atacar ou agir de forma chamativa.',
    ],
  ],
  'Médico de Campo': [
    [
      'Paramédico',
      'Requer treino em Medicina e kit (vale para toda a trilha). Ação padrão, 2 PE: cura 2d10 PV de você ou aliado adjacente. Em NEX 40%, 65% e 99%, +1d10 opcional por +1 PE cada.',
    ],
    [
      'Equipe de Trauma',
      'Ação padrão, 2 PE: remove uma condição negativa de aliado adjacente (exceto Morrendo).',
    ],
    [
      'Resgate',
      '1/rodada: vá como ação livre até aliado machucado ou morrendo em alcance curto. Ao curá-lo ou remover condição, ambos ganham +5 Defesa até o próximo turno. Carregar personagens ocupa metade dos espaços.',
    ],
    [
      'Reanimação',
      '1/cena, ação completa, 10 PE: revive quem morreu nesta cena (exceto por dano massivo).',
    ],
  ],
  Negociador: [
    [
      'Eloquência',
      'Ação completa, 1 PE por alvo em alcance curto: Diplomacia, Enganação ou Intimidação contra Vontade. Fascina enquanto mantiver concentração (ação padrão por rodada). Hostis: +5 e novo teste a cada rodada. Quem resiste fica imune por um dia.',
    ],
    [
      'Discurso Motivador',
      'Ação padrão, 4 PE: você e aliados em alcance curto ganham +1d20 em perícias até o fim da cena (NEX 65%: 8 PE para +2d20).',
    ],
    ['Eu Conheço um Cara', '1/missão: peça um favor à sua rede de contatos (o mestre decide).'],
    [
      'Truque de Mestre',
      '5 PE: copia uma habilidade que viu um aliado usar na cena, ignorando pré-requisitos, mas pagando os custos dela.',
    ],
  ],
  Técnico: [
    ['Inventário Otimizado', 'Some INT à Força para calcular a capacidade de carga.'],
    [
      'Remendão',
      'Ação completa, 1 PE: remove Quebrado de equipamento adjacente até o fim da cena. Equipamentos gerais têm categoria reduzida em I.',
    ],
    [
      'Improvisar',
      'Ação completa, 2 PE + 2 por categoria: cria um equipamento geral que dura até o fim da cena.',
    ],
    [
      'Preparado para Tudo',
      'Movimento, 3 PE por categoria: você já tinha o item guardado (exceto armas). Segue as regras de inventário.',
    ],
  ],
  Conduíte: [
    ['Ampliar Ritual', '+2 PE ao conjurar: alcance uma categoria maior ou área dobrada.'],
    ['Acelerar Ritual', '1/rodada: +4 PE para conjurar como ação livre.'],
    [
      'Anular Ritual',
      'Se for alvo de um ritual: gaste PE igual ao custo pago e vença um teste oposto de Ocultismo para cancelá-lo.',
    ],
    ['Canalizar o Medo', 'Você aprende o ritual Canalizar o Medo.'],
  ],
  Flagelador: [
    [
      'Poder do Flagelo',
      'Pague o custo de rituais com PV (2 PV por PE). Esses PV só voltam com descanso.',
    ],
    ['Abraçar a Dor', 'Reação, 2 PE: reduz à metade um dano não paranormal.'],
    [
      'Absorver Agonia',
      'Ao levar inimigos a 0 PV com um ritual, ganhe PE temporários iguais ao círculo.',
    ],
    ['Medo Tangível', 'Você aprende o ritual Medo Tangível.'],
  ],
  Graduado: [
    [
      'Saber Ampliado',
      'Aprenda um ritual extra de 1º círculo e outro a cada novo círculo (não contam no limite).',
    ],
    [
      'Grimório Ritualístico',
      'Aprenda rituais extras de 1º ou 2º círculo iguais ao INT, mais um a cada novo círculo. Para usá-los, empunhe o grimório e gaste uma ação completa.',
    ],
    ['Rituais Eficientes', '+5 na DT para resistir aos seus rituais.'],
    ['Conhecendo o Medo', 'Você aprende o ritual Conhecendo o Medo.'],
  ],
  Intuitivo: [
    ['Mente Sã', '+5 em testes de resistência contra efeitos paranormais.'],
    ['Presença Poderosa', 'Some PRE ao limite de PE por turno, só para rituais.'],
    [
      'Inabalável',
      'Resistência a dano mental e paranormal 10. Passando em Vontade que reduziria o dano à metade, não sofre dano.',
    ],
    ['Presença do Medo', 'Você aprende o ritual Presença do Medo.'],
  ],
  'Lâmina Paranormal': [
    [
      'Lâmina Maldita',
      'Aprenda Amaldiçoar Arma (se já conhece, custa 1 PE a menos). Ao conjurá-lo, pode atacar com a arma usando Ocultismo.',
    ],
    [
      'Gladiador Paranormal',
      'Cada acerto corpo a corpo dá 2 PE temporários (máximo: seu limite de PE; somem no fim da cena).',
    ],
    [
      'Conjuração Marcial',
      '1/rodada, ao conjurar ritual de ação padrão: 2 PE para um ataque corpo a corpo como ação livre.',
    ],
    ['Lâmina do Medo', 'Você aprende o ritual Lâmina do Medo.'],
  ],
});
/* ===== Trilhas: Agente Secreto, Caçador, Monstruoso (Sobrevivendo ao Horror) ===== */
Object.assign(EXP_TRILHAS, {
  'Agente Secreto': [
    [
      'Carteirada',
      'Escolha Diplomacia ou Enganação: você recebe treinamento nela ou, se já for treinado, +2. No início de cada missão você recebe documentos que fornecem privilégios jurídicos especiais (identidade verdadeira ou não; individuais ou para a equipe, conforme a missão). Os benefícios ficam a critério do mestre, mas em geral incluem acesso a locais restritos ou proibidos, permissão para portar armas de fogo e autoridade para assumir a jurisdição de investigações da polícia. Pessoas comuns não percebem que os documentos são falsos, mas agências de segurança ou veteranos em Crime podem desconfiar. Contam como itens operacionais que não ocupam espaço, mas cuidado para não perdê-los em locais onde novos não podem ser fornecidos.',
    ],
    [
      'O Sorriso',
      '+2 em Diplomacia e Enganação. Quando falha em um teste de uma dessas perícias, pode gastar 2 PE para repetir a rolagem (apenas uma vez por teste), mas deve aceitar o novo resultado, mesmo que pior. Uma vez por cena, pode fazer um teste de Diplomacia para acalmar a si mesmo.',
    ],
    [
      'Método Investigativo',
      'A urgência de qualquer cena de investigação em que você esteja presente aumenta em 1 rodada. Quando o mestre faz uma rolagem na tabela de eventos de investigação, você pode gastar 2 PE para transformar o resultado em "sem evento". Pode usar este efeito mais de uma vez na mesma cena, mas cada uso adicional custa +2 PE.',
    ],
    [
      'Multifacetado',
      'Uma vez por cena, pode gastar 5 pontos de Sanidade para receber todas as habilidades de até NEX 65% de uma trilha de combatente ou especialista à sua escolha (deve cumprir os pré-requisitos). Pode usar essas habilidades até o fim da cena, mas não pode escolher a mesma trilha mais de uma vez na mesma missão. Os pontos de Sanidade gastos só podem ser recuperados ao fim da missão.',
    ],
  ],
  Caçador: [
    [
      'Rastrear o Paranormal',
      'Você recebe treinamento em Sobrevivência ou, se já for treinado, +2 nela. Além disso, pode usar essa perícia no lugar de Ocultismo para identificar criaturas e no lugar de Investigação e Percepção para perceber e encontrar rastros, pistas e criaturas que tenham traços paranormais.',
    ],
    [
      'Estudar Fraquezas',
      'Você pode gastar uma ação de interlúdio estudando as fraquezas de um ser específico (criatura paranormal, membro de culto etc.). Para isso, precisa de uma pista diretamente ligada ao ser, como parte do corpo ou de suas vestes. Ao fim dos estudos, recebe uma informação útil sobre o ser (uma característica relevante ou um hábito). Além disso, para cada pista você recebe +1 em testes de perícia contra a criatura até o fim da missão. Cada pista fornece apenas uma informação e, a critério do mestre, informações diferentes podem exigir pistas específicas.',
    ],
    [
      'Atacar das Sombras',
      'Você não sofre a penalidade de -1d20 em Furtividade por se mover ao seu deslocamento normal e, se estiver usando uma arma que não faça barulho (como faca ou arco), a penalidade por atacar na mesma rodada é reduzida para -1d20. Além disso, sua visibilidade inicial em cenas de furtividade é sempre 1 ponto abaixo da inicial (podendo ser negativa).',
    ],
    [
      'Estudar a Presa',
      'Quando usa Estudar Fraquezas contra uma criatura paranormal ou um cultista, pode transformar o tipo desse ser em sua "presa". Contra seres desse tipo você recebe +1d20 em testes de perícia, +1 na margem de ameaça e no multiplicador de crítico e resistência a dano 5. Você só pode ter um tipo de ser como presa por vez.',
    ],
  ],
  Monstruoso: [
    [
      'Ser Amaldiçoado',
      'Você se torna treinado em Ocultismo (se já for treinado, recebe +2). Escolha um elemento: Sangue, Morte, Conhecimento ou Energia. Uma vez por dia, precisa executar uma etapa ritualística do elemento (Sangue: beber sangue humano; Morte: inalar cinzas de mortos; Conhecimento: tatuar palavras que causam medo; Energia: receber choques de cabos elétricos). Se fizer isso, até o fim do dia recebe os efeitos abaixo; caso contrário, sofre fome e sede nesse dia. Se adquirir afinidade com um elemento, deverá escolher aquele selecionado para esta habilidade.\n• SANGUE: presas protuberantes e olhos vermelhos. Resistência a balístico e Sangue 5, faro e, ao fazer um contra-ataque bem-sucedido, soma Vigor na rolagem de dano; sofre -1d20 em Ciências e Intuição.\n• MORTE: pálido, metabolismo lento. Resistência a perfuração e Morte 5, imunidade a fadiga e soma Força ao total de PV; sofre -1d20 em Diplomacia e Enganação.\n• CONHECIMENTO: olhos banhados em dourado. Resistência a balístico e Conhecimento 5, visão no escuro e soma Intelecto na Defesa; sofre -1d20 em Atletismo e Acrobacia.\n• ENERGIA: cicatrizes de queimaduras elétricas. Resistência a corte, eletricidade, fogo e Energia 5 e soma Agilidade na RD recebida por um bloqueio bem-sucedido; sofre -1d20 em Investigação e Percepção.\nEspecial: esta trilha usa a "Progressão de NEX" (Nível de Experiência e Nível de Exposição), mesmo que a regra não esteja em uso. Recebe as alterações apropriadas ao seu NEX e, se a regra de Nível de Experiência estiver em uso, recebe o dobro de NEX sempre que se expõe ao paranormal.',
    ],
    [
      'Ser Macabro',
      'A resistência a dano da etapa ritualística aumenta para 10 e a penalidade em perícias aumenta para -2d20. Ao executar a etapa ritualística, recebe também:\n• SANGUE: pode usar Força para calcular seus pontos de esforço (em vez de Presença). Além disso, com uma ação de movimento e 1 ou mais PE (limitado por Força), recupera 1d8 PV por PE gasto.\n• MORTE: +1d20 em Intimidação e pode usar Vigor para calcular seus pontos de esforço. Além disso, só morre se iniciar quatro turnos morrendo na mesma cena (e não apenas três) e não precisa mais comer ou beber para viver, mas ainda sofre da fome paranormal causada por essa trilha.\n• CONHECIMENTO: Intelecto +1. Pode usar Intelecto como atributo-chave para Enganação e para calcular seus pontos de esforço (em vez de Presença).\n• ENERGIA: pode usar Agilidade como atributo-chave para calcular seus pontos de esforço (em vez de Presença). Além disso, ao acertar um ataque corpo a corpo, pode gastar 1 ou mais PE (limitado por Agilidade); o ataque causa +1d6 de dano de Energia por PE gasto.',
    ],
    [
      'Ser Assustador',
      'A resistência a dano da etapa ritualística aumenta para 15, mas sua Presença é reduzida permanentemente em 1. Ao executar a etapa ritualística, recebe também:\n• SANGUE: 50% de chance de ignorar o dano adicional de um acerto crítico ou ataque furtivo. Recebe uma arma natural de mordida (1d8, crítico x2, perfuração). Uma vez por rodada, ao usar agredir para atacar com outra arma, pode gastar 1 PE para fazer um ataque corpo a corpo extra com a mordida.\n• MORTE: no início de cada turno em que estiver morrendo, pode fazer um teste de Vigor (DT 15); se passar, encerra a condição morrendo e acorda com 1 PV. Além disso, sempre que faz um acerto crítico em combate ou reduz um inimigo a 0 PV, recupera 2 PE.\n• CONHECIMENTO: pode deixar de ser treinado em uma de suas perícias para receber um número de dados de bônus igual ao seu Intelecto. Até o fim da cena, sempre que fizer um teste, pode gastar um desses dados para receber +1d20 nesse teste. Recupera todas as perícias treinadas perdidas dessa forma ao final do próximo interlúdio.\n• ENERGIA: sua resistência a dano passa a se aplicar também a dano químico. Além disso, pode extrair energia de fontes elétricas: ação de movimento e tocar a fonte. Recupera PE conforme a fonte: 1d4 (dispositivo portátil), 2d4 (dispositivo grande, moto ou carro elétrico) ou 4d4 (fonte do tamanho de uma casa). Isso descarrega completamente a fonte e sobrecarrega seus circuitos, que ficam incapazes de transmitir energia.\nTransformação (NEX 75%): o personagem se torna permanentemente perturbado. Suas ações não são mais aceitas pela Ordem, que passa a bani-lo e potencialmente caçá-lo. Ele ainda pode auxiliar antigos colegas, mas perde todo o suporte da Ordem, incluindo equipamentos (começa cada missão com equipamento de uma patente um nível abaixo da sua, conseguido por conta própria).',
    ],
    [
      'Ser Aterrorizante',
      'Os efeitos por executar a etapa ritualística se tornam permanentes (mas você ainda precisa executá-la para evitar fome e sede) e você passa a ser considerado uma criatura paranormal para efeitos de habilidades e itens. A resistência a dano dessa trilha aumenta para 20 e você recebe também:\n• SANGUE: Intelecto -1 e Força +1. Sempre que causa dano com a mordida, recupera 5 PV (também multiplicado em acerto crítico). Aprende o ritual Forma Monstruosa. Sempre que sofre dano, faça um teste de Vontade (DT 10 + dano sofrido); se falhar e não estiver sob Forma Monstruosa, sua próxima ação padrão deve ser conjurar esse ritual (se não puder, perde a ação).\n• MORTE: Presença -1 e Vigor +1. Imunidade a dano de Morte e imortalidade: se morrer, volta à vida no dia seguinte, "restaurado" pelo Lodo. Se for reduzido a 0 PV por dano de fogo ou Energia, o Lodo é destruído e você não retorna. Aprende o ritual Fim Inevitável.\n• CONHECIMENTO: Presença -1 e Intelecto +1. Recebe Percepção às Cegas e aprende um ritual de Conhecimento de 4º círculo à escolha. Sempre que conjura esse ritual, perde a memória de tudo que viveu desde o início da cena.\n• ENERGIA: Força -1 e Agilidade +1. Pode pairar a 1,5 m do chão com deslocamento 12 m (ignora terreno difícil e é imune a dano por queda), passa por qualquer espaço por onde uma criatura Minúscula passaria e é imune a paralisia de origem física (agarrado, enredado). Aprende o ritual Deflagração de Energia. Não se beneficia mais de itens vestidos e só manipula objetos com a mente, um por vez, e apenas objetos que poderia manipular com as duas mãos.\nTransformação (NEX 99%): sua mente e corpo estão no limiar de serem consumidos pelo Outro Lado. Sua Sanidade é reduzida a 1. Sempre que ficar enlouquecendo, em vez de sofrer um efeito de insanidade, fica confuso (a condição se encerra normalmente ou quando não estiver mais enlouquecendo). Se enlouquecer com NEX 99%, torna-se permanentemente uma criatura do Outro Lado. Com a regra opcional Jogando sem Sanidade, considere que o personagem está sempre perturbado e fica enlouquecendo (e confuso) sempre que perde 1 ponto de determinação por qualquer efeito (exceto custos de habilidades e itens).',
    ],
  ],
});
Object.assign(EXP_TRILHAS, {
  Bibliotecário: [
    [
      'Conhecimento Prático',
      'Você pode se lembrar de muitas informações úteis de suas leituras. Quando faz um teste de perícia (exceto Luta e Pontaria), pode gastar 2 PE para mudar o atributo-base da perícia para Int. Se possuir o poder Conhecimento Aplicado, em vez disso seu custo é reduzido em -1 PE.',
    ],
    [
      'Leitor Contumaz',
      'Você consome livros de forma obstinada. Cada dado de bônus que você recebe pela ação de interlúdio ler aumenta para 1d8 e você pode aplicar esse bônus em testes de qualquer perícia. Além disso, quando usa este bônus em um teste, pode gastar 2 PE para aumentá-lo em +1 dado (de 1d8 para 2d8).',
    ],
    [
      'Rato de Biblioteca',
      'Acostumado com bibliotecas, você sabe como extrair informações de qualquer lugar repleto de livros. Se estiver em um ambiente com muitos livros (como uma livraria, uma biblioteca ou um antiquário), pode gastar alguns minutos (ou, se estiver em uma cena de investigação, uma rodada) para receber os benefícios de uma ação de interlúdio à sua escolha entre ler e revisar caso. Você só pode usar essa habilidade uma vez por cena.',
    ],
    [
      'A Força do Saber',
      'Tanto tempo passado entre livros e textos fortaleceu sua mente. Seu Intelecto aumenta em +1 e você soma o valor desse atributo em seu total de PE. Além disso, escolha uma perícia qualquer. Você troca o atributo-base dessa perícia para Intelecto.',
    ],
  ],
  Perseverante: [
    [
      'Soluções Improvisadas',
      'Você é um sobrevivente nato. Quando as coisas dão errado, consegue pensar em alguma solução inusitada. Você pode gastar 2 PE para rolar novamente 1 dos dados de um teste recém-realizado (apenas uma vez por teste) e ficar com o melhor resultado entre as duas rolagens.',
    ],
    [
      'Fuga Obstinada',
      'Seu instinto de sobrevivência lhe impulsiona a desprender as mais desesperadas fugas. Você recebe +1d20 em testes de perícia para fugir de um inimigo (seja em uma perseguição ou não). Além disso, em cenas de perseguição, se você for a presa, pode acumular até 4 falhas antes de ser pego.',
    ],
    [
      'Determinação Inquestionável',
      'Nos momentos mais sombrios, você consegue encontrar em seu interior a força para perseverar. Uma vez por cena, você pode gastar 5 PE e uma ação padrão para remover uma condição de medo, mental ou de paralisia que esteja lhe afligindo. A critério do mestre, certas condições, como paralisia causada por uma doença, não podem ser removidas por essa habilidade.',
    ],
    [
      'Só Mais um Passo...',
      'Você não chegou até aqui para morrer, e fará qualquer coisa para escapar com vida. Uma vez por rodada, quando sofre dano que reduziria seus PV a 0, você pode gastar 5 PE para, em vez disso, ficar com 1 PV. Esta habilidade não funciona contra dano massivo.',
    ],
  ],
  Muambeiro: [
    [
      'Mascate',
      'Você aprendeu um ofício útil e desenvolveu métodos para ter sempre à mão o que precisa para praticá-lo. Você recebe treinamento em uma Profissão à sua escolha entre armeiro, engenheiro ou químico, e recebe +5 em sua capacidade de carga. Além disso, quando fabrica um item improvisado a DT é reduzida em -10 (em vez de -5).',
    ],
    [
      'Fabricação Própria',
      'Você desenvolveu suas próprias técnicas para fabricar equipamentos rapidamente. Você leva apenas metade do tempo para fabricar itens mundanos. Ou seja, com uma ação de manutenção pode fabricar duas munições, explosivos e demais consumíveis, e precisa de apenas uma ação de manutenção para armas, proteções e demais equipamentos gerais (itens modificados ou paranormais não são afetados por esta habilidade).',
    ],
    [
      'Laboratório de Campo',
      'Sua habilidade em reparar e fabricar itens permite que você lide com a complexidade de dispositivos paranormais. Você recebe treinamento em uma Profissão à sua escolha entre armeiro, engenheiro ou químico ou, se já for treinado em uma dessas perícias, recebe +5 nela. Além disso, você pode usar fabricação em campo para fabricar e consertar itens paranormais (fabricar um item paranormal exige três ações de interlúdio que não precisam ser consecutivas).',
    ],
    [
      'Achado Conveniente',
      'Entre protótipos e itens encontrados durante a missão, sua mochila sempre pode ter a ferramenta certa para a ocasião. Você pode gastar uma ação completa e 5 PE para "produzir" um item de até categoria III (exceto itens paranormais). O item pode ser um protótipo em que você estava trabalhando, um item encontrado anteriormente na missão ou qualquer outra justificativa aprovada pelo mestre. O item permanece em funcionamento até o fim da cena, quando então deixa de funcionar permanentemente (fica sem energia ou munição, uma peça fundamental se gasta ou quebra etc).',
    ],
  ],
});
Object.assign(EXP_TRILHAS, {
  Exorcista: [
    [
      'Revelação do Mal',
      'Qualquer que seja sua fé, seus estudos teológicos o prepararam para perceber os sinais do paranormal. Você recebe treinamento em Religião ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, pode usar essa perícia no lugar de Investigação e Percepção para notar e encontrar seres, rastros ou pistas que tenham traços paranormais e no lugar de Ocultismo.',
    ],
    [
      'Poder da Fé',
      'Sua fé e o estudo de suas doutrinas religiosas alimentam suas defesas mentais e espirituais. Você se torna veterano em Religião ou, se já for veterano, recebe +1d20 nessa perícia. Quando falha em um teste de resistência, você pode gastar 2 PE para repetir o teste usando Religião, mas deve aceitar o resultado da segunda rolagem, mesmo que seja menor que a primeira.',
    ],
    [
      'Pararreligiosidade',
      'Você conjura rituais com uma intensidade tão fervorosa que potencializa seus efeitos. Quando conjura um ritual, você pode gastar +2 PE para adicionar a ele um efeito equivalente ao de um catalisador ritualístico à sua escolha.',
    ],
    [
      'Chagas da Resistência',
      'Por meio de sua fé, sua mente consegue extrair forças de seu corpo para suportar qualquer agressão. Quando sua Sanidade é reduzida a 0, você pode gastar 10 PV para, em vez disso, ficar com SAN 1.',
    ],
  ],
  Possuído: [
    [
      'Poder Não Desejado',
      'Você sente o paranormal tomando forma em seu interior. Ele oferece um poder assustador, mas ao mesmo tempo exige que você siga o caminho que ele escolheu. Sempre que receber um novo poder de ocultista, em vez disso você recebe o poder Transcender. Entretanto, você possui uma reserva paranormal alimentada pela presença em seu interior. Essa reserva é representada por pontos de possessão (PP); seu total de PP é igual a 3, mais 2 pontos para cada poder Transcender que possui. O limite de PP que você pode gastar por turno é igual à sua Presença; para cada PP gasto, você recupera 10 PV ou 2 PE. Você recupera 1 PP a cada ação de interlúdio dormir.',
    ],
    [
      'As Sombras Dentro de Mim',
      'Cada vez mais a Entidade cresce dentro de você, tomando seus músculos e guiando seus movimentos. Sua recuperação de PP aumenta para 2 por ação dormir. Além disso, você pode gastar 2 PE para permitir que sua Entidade controle temporariamente seus músculos. Você assume uma postura desnatural que permite movimentos bizarros e silenciosos; você recebe +1d20 em Acrobacia, Atletismo e Furtividade por uma rodada e, se estiver em uma cena de furtividade, nesta rodada o aumento em sua visibilidade por qualquer ação é reduzido em -1.',
    ],
    [
      'Ele Me Ensina',
      'Mais do que apenas uma força, o paranormal lentamente se torna uma voz, sussurrando segredos em sua mente. Escolha entre transcender ou receber o primeiro poder de uma trilha de ocultista que não a sua. Você precisa atender os pré-requisitos do poder.',
    ],
    [
      'Tornamo-nos Um',
      'Desabrochando em seu interior, o paranormal se manifesta como uma dádiva poderosa. Baseado no elemento com que tem afinidade, você recebe um dos poderes a seguir.\n• Presente da Obsessão (Sangue): uma vez por rodada, você pode gastar 6 PE para recuperar 50 PV. Quando faz isso, até o início do seu próximo turno, os bônus por treinamento em suas perícias baseadas em Força e Vigor, e em Intimidação, mudam para +35. As demais perícias baseadas em Presença mudam para -10. Você pode ativar esse poder mesmo inconsciente.\n• Presente do Tempo (Morte): uma vez por rodada, você pode gastar 6 PE para receber um turno adicional na última contagem de iniciativa da rodada. Você pode ativar essa habilidade mesmo inconsciente.\n• Presente do Saber (Conhecimento): uma vez por cena, você pode gastar 6 PE para reescrever uma fração de seu próprio ser. Você recebe um poder qualquer até o fim da cena. Você deve cumprir os pré-requisitos do poder escolhido, e não pode escolher poderes de trilha de NEX 99%. A cada vez que usa este poder, você deve fazer um teste de Vontade (DT 15 + 5 para cada vez que usou este poder na mesma missão). Se falhar, perde 1d6 pontos de Sanidade para cada vez que usou esse poder nesta missão.\n• Presente do Espaço (Energia): uma vez por rodada, você pode gastar 6 PE para se teletransportar para outro ponto em alcance médio. Você não precisa conhecer o local para onde vai nem precisa vê-lo, mas se teletransportar-se para um espaço ocupado vai ser arremessado para o espaço disponível mais próximo.',
    ],
  ],
  Parapsicólogo: [
    [
      'Terapia',
      'Especial: para escolher esta trilha, você precisa ser treinado em Profissão (psicólogo). Por meio de seus estudos parapsicológicos, você começa a compreender os efeitos do paranormal sobre a mente humana. Você pode usar Profissão (psicólogo) como Diplomacia. Além disso, uma vez por rodada, quando você ou um aliado em alcance curto falha em um teste de resistência contra um efeito que causa dano mental, você pode gastar 2 PE para fazer um teste de Profissão (psicólogo) e usar o resultado desse teste no lugar do teste de resistência falho. Se já possuir esta habilidade, em vez disso seu custo é reduzido em -1 PE e você recebe +2 em Profissão (psicólogo).',
    ],
    [
      'Palavras-chave',
      'Combinando psicologia e estudos do Outro Lado, você desenvolveu técnicas e sabe o que dizer para restaurar a sanidade de seus pacientes. Quando passa em um teste de perícia para acalmar, você pode gastar uma quantidade de pontos de esforço até seu limite de PE. Para cada 1 PE gasto desta forma, a pessoa que está sendo tratada recupera 1 ponto de Sanidade (ou 1 PE, se estiver usando a regra "Jogando sem Sanidade").',
    ],
    [
      'Reprogramação Mental',
      'Ignorando os avisos de cautela de seus parceiros, você descobriu como hipnotizar e manipular a mente humana para reprogramar suas capacidades. Você pode gastar 5 PE e uma ação de interlúdio para manipular o cérebro de outra pessoa voluntária em alcance curto (essa pessoa também gasta sua ação de interlúdio). Até o próximo interlúdio, a pessoa recebe, à escolha dela, um poder geral, um poder da própria classe ou o primeiro poder de uma trilha que não a dela, acreditando que isso sempre fez parte de sua vida. A pessoa precisa cumprir os pré-requisitos do poder escolhido.',
    ],
    [
      'A Sanidade Está Lá Fora',
      'Graças aos seus estudos, a capacidade de curar a mente humana de (quase) todas as mazelas está ao seu alcance. Você pode gastar uma ação de movimento e 5 PE para remover todas as condições de medo ou mentais de uma pessoa adjacente (incluindo você mesmo).',
    ],
  ],
});
Object.assign(EXP_TRILHAS,tracks);
for(const [cls,list] of Object.entries(groups)) TRILHAS[cls].push(...list);
const TRAIL_MS = {};

export { AT, SK, ORIGIN_DATA, oldOriginText, originCost, ORI, EXP_TRILHAS, CL, TRILHAS, PAT, ELEMENTS, ROM, COST, TRACK_MILESTONES, TRAIL_MS };
