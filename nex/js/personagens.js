// Catálogos de classe, poderes, origens e trilhas. Cada inicialização pode aplicar
// as alterações da central sem modificar as definições das demais sessões.
function criarCatalogoDePersonagens() {
  var Ca = {
    Combatente: [
      {
        n: "Ataque Especial",
        desc: "Ao realizar um ataque, gaste PE para receber bônus no teste de ataque ou na rolagem de dano. A cada +5, escolha se aplica essa parcela ao ataque ou ao dano. Por exemplo, +10 permite somar +5 a cada um.",
        tiers: [
          [5, "2 PE, +5"],
          [25, "3 PE, +10"],
          [55, "4 PE, +15"],
          [85, "5 PE, +20"],
        ],
        pe: [2, 3, 4, 5],
        lbl: ["+5", "+10", "+15", "+20"],
      },
    ],
    Especialista: [
      {
        n: "Eclético",
        desc: "Ao testar uma perícia em que não é treinado, você pode gastar 2 PE para ser considerado treinado apenas nesse teste.",
        pe: [2],
        lbl: ["treinado"],
        eclet: !0,
      },
      {
        n: "Perito",
        desc: "Escolha duas perícias em que é treinado (exceto Luta e Pontaria). Ao testar uma delas, você pode gastar 2 PE para somar 1d6 ao resultado. Em NEX mais alto, pode escolher um dado maior pelo custo indicado.",
        tiers: [
          [5, "2 PE, +1d6"],
          [25, "3 PE, +1d8"],
          [55, "4 PE, +1d10"],
          [85, "5 PE, +1d12"],
        ],
        pe: [2, 3, 4, 5],
        lbl: ["+1d6", "+1d8", "+1d10", "+1d12"],
      },
      {
        n: "Engenhosidade",
        desc: "Aprimora Eclético: pelo custo adicional, você recebe os benefícios de grau de treinamento superior na perícia.",
        min: 40,
        tiers: [
          [40, "+2 PE: veterano"],
          [75, "+4 PE: expert"],
        ],
      },
    ],
    Ocultista: [
      {
        n: "Escolhido pelo Outro Lado",
        desc: "Você foi marcado pelo Outro Lado e pode conjurar rituais. Começa com três rituais de 1º círculo e, a cada avanço de NEX, aprende um ritual de qualquer círculo que já possa lançar (esses não contam no limite de rituais conhecidos). O custo em PE depende do ritual.",
        tiers: [
          [5, "1º círculo"],
          [25, "2º círculo"],
          [55, "3º círculo"],
          [85, "4º círculo"],
        ],
        rituais: !0,
      },
    ],
  };
  for (let [e, a] of Object.entries({ Combatente: 2, Especialista: 5, Ocultista: 3 }))
    Ca[e].push(
      {
        n: "Aumento de Atributo",
        min: 20,
        desc: "Em NEX 20%, 50%, 80% e 95%, aumente um atributo em 1, até o limite de 5. Registre a escolha na aba Agente.",
      },
      {
        n: "Grau de Treinamento",
        min: 35,
        desc:
          "Em NEX 35% e 70%, aumente em um grau o treinamento de " +
          a +
          " + INT perícias já treinadas. Ajuste as escolhas na aba Perícias.",
      },
      {
        n: "Versatilidade",
        min: 50,
        desc: "Em NEX 50%, escolha um poder da sua classe ou a primeira habilidade de outra trilha da mesma classe.",
      },
    );
  var Ni = [
      "Artista Marcial",
      "Ataques desarmados causam 1d6 de dano, podem ser letais e contam como armas ágeis. O dano sobe para 1d8 no NEX 35% e 1d10 no NEX 70%.",
      0,
      {},
    ],
    hs = [
      "Transcender",
      "Escolha um poder paranormal e receba esse poder. Ao escolher esta opção, não recebe o aumento de Sanidade daquele avanço de NEX. Pode ser escolhido várias vezes.",
      0,
      {},
      !0,
    ],
    Es = [
      "Treinamento em Perícia",
      "Escolha duas perícias para se tornar treinado. A partir do NEX 35%, pode melhorar perícias treinadas para veteranas; a partir do NEX 70%, veteranas para experts. Pode ser escolhido várias vezes.",
      0,
      {},
      !0,
    ],
    Ie = {
      Combatente: [
        ["Armamento Pesado", "Recebe proficiência com armas pesadas.", 0, { a: { FOR: 2 } }],
        Ni,
        [
          "Ataque de Oportunidade",
          "Quando uma criatura sai voluntariamente de um espaço adjacente ao seu, use uma reação e gaste 1 PE para fazer um ataque corpo a corpo contra ela.",
          1,
          {},
        ],
        [
          "Combater com Duas Armas",
          "Empunhando duas armas (ao menos uma leve), pode atacar com cada uma ao usar Agredir. Sofre −1d20 nos testes de ataque até seu próximo turno.",
          0,
          { a: { AGI: 3 }, tAny: ["Luta", "Pontaria"] },
        ],
        [
          "Combate Defensivo",
          "Ao atacar, pode adotar postura defensiva: até seu próximo turno, +5 na Defesa e −1d20 nos testes de ataque.",
          0,
          { a: { INT: 2 } },
        ],
        [
          "Golpe Demolidor",
          "Ao atacar um objeto ou usar a manobra Quebrar, gaste 1 PE para causar dois dados adicionais de dano do mesmo tipo da arma.",
          1,
          { a: { FOR: 2 }, t: ["Luta"] },
        ],
        ["Golpe Pesado", "Suas armas corpo a corpo causam um dado adicional de dano do mesmo tipo.", 0, {}],
        [
          "Incansável",
          "Uma vez por cena, gaste 2 PE para fazer uma ação adicional de investigação, usando Força ou Agilidade como atributo-base.",
          2,
          {},
        ],
        [
          "Presteza Atlética",
          "Ao facilitar uma investigação, gaste 1 PE para usar Força ou Agilidade no lugar do atributo-base. Se tiver sucesso, o próximo aliado que aproveitar seu bônus também recebe +1d20 no teste.",
          1,
          {},
        ],
        ["Proteção Pesada", "Recebe proficiência com proteções pesadas.", 0, { nex: 30 }],
        ["Reflexos Defensivos", "Recebe +2 na Defesa e nos testes de resistência.", 0, { a: { AGI: 2 } }],
        [
          "Saque Rápido",
          "Saca ou guarda itens como ação livre. Com a regra opcional de munição, também recarrega uma arma de disparo como ação livre uma vez por rodada.",
          0,
          { t: ["Iniciativa"] },
        ],
        [
          "Segurar o Gatilho",
          "Ao acertar um ataque com arma de fogo, pode fazer outro ataque contra o mesmo alvo com a mesma arma. Custa 2 PE pelo primeiro ataque adicional, +2 PE por ataque já feito no turno.",
          2,
          { nex: 60 },
        ],
        [
          "Sentido Tático",
          "Ação de movimento e 2 PE para analisar o ambiente. Recebe bônus na Defesa e nos testes de resistência igual ao Intelecto até o fim da cena.",
          2,
          { a: { INT: 2 }, t: ["Percepção", "Tática"] },
        ],
        [
          "Tanque de Guerra",
          "Usando proteção pesada, recebe +2 na Defesa e na resistência a dano concedidas por ela.",
          0,
          { p: "Proteção Pesada" },
        ],
        [
          "Tiro Certeiro",
          "Com arma de disparo, soma Agilidade no dano e ignora a penalidade por atacar alvo envolvido em combate corpo a corpo, mesmo sem usar Mirar.",
          0,
          { t: ["Pontaria"] },
        ],
        [
          "Tiro de Cobertura",
          "Ação padrão e 1 PE: dispara na direção de um alvo para forçá-lo a ficar parado. Pontaria contra Vontade; se vencer, ele não pode se deslocar e sofre -5 nos ataques até o início do seu próximo turno.",
          1,
          {},
        ],
        hs,
        Es,
      ],
      Especialista: [
        Ni,
        [
          "Balística Avançada",
          "Recebe proficiência com armas táticas de fogo e +2 nas rolagens de dano com armas de fogo.",
          0,
          {},
        ],
        [
          "Conhecimento Aplicado",
          "Ao fazer um teste de perícia (exceto Luta e Pontaria), gaste 2 PE para usar Intelecto como atributo-base.",
          2,
          { a: { INT: 2 } },
        ],
        [
          "Hacker",
          "Recebe +5 em Tecnologia para invadir sistemas e reduz o tempo para hackear qualquer sistema para uma ação completa.",
          0,
          { t: ["Tecnologia"] },
        ],
        [
          "Mãos Rápidas",
          "Ao fazer um teste de Crime, gaste 1 PE para executá-lo como ação livre.",
          1,
          { a: { AGI: 3 }, t: ["Crime"] },
        ],
        [
          "Mochila de Utilidades",
          "Escolha um item que não seja arma. Ele conta como uma categoria abaixo e ocupa um espaço a menos.",
          0,
          {},
        ],
        [
          "Movimento Tático",
          "Gaste 1 PE para ignorar, até o fim do turno, penalidades de deslocamento por terreno difícil e escalada.",
          1,
          { t: ["Atletismo"] },
        ],
        [
          "Na Trilha Certa",
          "Após sucesso ao procurar pistas, gaste 1 PE para +1d20 no próximo teste. Os gastos e bônus acumulam. Com um segundo sucesso, pagar 2 PE dá um total de +2d20.",
          1,
          {},
        ],
        [
          "Nerd",
          "Uma vez por cena, gaste 2 PE e faça um teste de Atualidades (DT 20). Se passar, recebe uma informação útil para a situação, definida pelo mestre.",
          2,
          {},
        ],
        [
          "Ninja Urbano",
          "Recebe proficiência com armas táticas de ataque corpo a corpo e de disparo.",
          0,
          {},
        ],
        [
          "Pensamento Ágil",
          "Uma vez por rodada, em cena de investigação, gaste 2 PE para fazer uma ação adicional de procurar pistas.",
          2,
          {},
        ],
        [
          "Perito em Explosivos",
          "Soma Intelecto à DT para resistir aos seus explosivos e pode excluir da área um número de alvos igual ao seu Intelecto.",
          0,
          {},
        ],
        [
          "Primeira Impressão",
          "Recebe +2d20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição em cada cena.",
          0,
          {},
        ],
        [
          "Acolher o Terror",
          "Você já sofreu tanto medo que às vezes aceitar o terror é como voltar para casa. Você pode se entregar para o medo uma vez por sessão de jogo adicional.",
          0,
          {},
        ],
        [
          "Contatos Oportunos",
          "Ao longo da sua vida, você fez amizades úteis com pessoas de vários tipos em muitos lugares. Você pode usar uma ação de interlúdio para acionar seus contatos locais. Você recebe um aliado de um tipo à sua escolha, que lhe acompanha até o fim da missão ou até ser dispensado. Você só pode ter um desses aliados por vez, e o mestre tem a palavra final sobre a disponibilidade de cada aliado.",
          0,
          { t: ["Crime"] },
        ],
        [
          "Disfarce Sutil",
          "Você sabe como se disfarçar rapidamente, usando pequenos detalhes para alterar sua aparência. Quando faz um disfarce em si mesmo usando Enganação, você pode gastar 1 PE para se disfarçar como uma ação completa e sem necessidade de um kit de disfarces (se usar um kit, recebe +5 no teste).",
          1,
          { a: { PRE: 2 }, t: ["Enganação"] },
        ],
        [
          "Esconderijo Desesperado",
          "Você já esteve diante de coisas que não podem ser derrotadas e aprendeu da forma mais trágica que às vezes se esconder é a única chance de vitória. Você não sofre -1d20 em testes de Furtividade por se mover ao seu deslocamento normal. Além disso, em cenas de furtividade, sempre que passa em um teste para esconder-se, sua visibilidade diminui em -2 (em vez de apenas -1).",
          0,
          {},
        ],
        [
          "Especialista Diletante",
          "A vida lhe ensinou que todo tipo de conhecimento pode ser útil. Você aprende um poder (exceto poderes de trilha ou paranormais), à sua escolha, cujos pré-requisitos possa cumprir.",
          0,
          { nex: 30 },
        ],
        [
          "Flashback",
          "Um novo trauma recente desbloqueia um conhecimento adormecido. Talvez fosse uma memória enterrada fundo em sua mente, ou uma habilidade desenvolvida por seu cérebro como um mecanismo de defesa. Escolha uma origem que não seja a sua. Você recebe o poder dessa origem.",
          0,
          {},
        ],
        [
          "Leitura Fria",
          'Você estudou técnicas de "leitura fria", a capacidade de analisar e compreender uma pessoa através de suas mais sutis reações. Uma vez em cada interlúdio, se passar alguns minutos interagindo com uma pessoa, ou mesmo observando-a no mesmo ambiente, você pode fazer três perguntas pessoais sobre ela, tais como "Qual seu filme favorito?", "Qual sua profissão?" ou "Tem algum animal de estimação?". O mestre pode responder com a verdade ou se negar a responder, mas, para cada pergunta não respondida, você recebe 2 PE temporários que duram até o fim da missão. Esse poder só pode ser usado uma vez em cada pessoa, e apenas em NPCs.',
          0,
          { t: ["Intuição"] },
        ],
        [
          "Mãos Firmes",
          "Quando há um caçador à espreita, derrubar sequer uma agulha pode ser o suficiente para revelar sua localização. E você não quer que isso aconteça. Quando faz um teste de Furtividade para esconder-se ou para executar uma ação discreta que envolva manipular um objeto (como em uma cena de furtividade), você pode gastar 2 PE para receber +1d20 nesse teste.",
          2,
          { t: ["Furtividade"] },
        ],
        [
          "Plano de Fuga",
          "A todo momento você está criando cenários imaginários e possibilidades na sua mente, pensando em estratégias que usaria para escapar de perseguidores. Você pode usar Intelecto no lugar de Força para a ação criar obstáculos em uma perseguição. Além disso, uma vez por cena, pode gastar 2 PE para dispensar o teste e ser bem-sucedido nesta ação.",
          2,
          {},
        ],
        [
          "Remoer Memórias",
          "Sua mente está constantemente revivendo memórias do passado, sejam elas boas ou ruins. Uma vez por cena, quando faz um teste de perícia baseada em Intelecto ou Presença, você pode gastar 2 PE para substituir esse teste por um teste de Intelecto com DT 15.",
          2,
          { a: { INT: 1 } },
        ],
        [
          "Resistir à Pressão",
          "A ansiedade de correr contra o relógio o deixa mais eficiente. Uma vez por cena de investigação, você pode gastar 5 PE para coordenar os esforços de seus companheiros. A urgência da investigação aumenta em 1 rodada, e durante esta rodada adicional todos os personagens (incluindo você) recebem +2 em testes de perícia.",
          5,
          { t: ["Investigação"] },
        ],
        hs,
        Es,
      ],
      Ocultista: [
        [
          "Camuflar Ocultismo",
          "Esconde símbolos e sigilos em objetos ou na pele com uma ação livre. Ao conjurar, gaste +2 PE para fazê-lo sem componentes e sem gesticular.",
          2,
          {},
        ],
        [
          "Criar Selo",
          "Fabrica selos de rituais que conhece, com uma ação de interlúdio e PE igual ao custo de conjuração. Mantém selos simultâneos até o valor de Presença.",
          0,
          {},
        ],
        [
          "Domínio Esotérico",
          "Você estudou a fundo a complexidade de catalisadores esotéricos e aprendeu a combinar suas propriedades paranormais. Ao lançar um ritual, você pode combinar os efeitos de até dois catalisadores ritualísticos diferentes ao mesmo tempo.",
          0,
          { a: { INT: 3 } },
        ],
        [
          "Envolto em Mistério",
          "Recebe +5 em Enganação e Intimidação contra pessoas não treinadas em Ocultismo.",
          0,
          {},
        ],
        [
          "Especialista em Elemento",
          "Escolha um elemento. A DT para resistir aos seus rituais desse elemento aumenta em +2.",
          0,
          {},
        ],
        [
          "Estalos Macabros",
          "Você sabe colidir pequenos objetos amaldiçoados para gerar distrações fortuitas em momentos de necessidade. Quando faz uma ação para atrapalhar a atenção de outro ser (como distrair em uma cena de furtividade ou fintar em combate), você pode gastar 1 PE para usar Ocultismo em vez da perícia original. Se o alvo for uma pessoa ou animal, você recebe +5 no teste.",
          1,
          {},
        ],
        [
          "Ferramentas Paranormais",
          "Reduz em I a categoria de um item paranormal e ativa itens paranormais sem pagar o custo em PE.",
          0,
          {},
        ],
        [
          "Fluxo de Poder",
          "Mantém dois efeitos sustentados de rituais ao mesmo tempo com uma ação livre, pagando o custo de cada um separadamente.",
          0,
          { nex: 60 },
        ],
        [
          "Guiado pelo Paranormal",
          "Uma vez por cena, gaste 2 PE para fazer uma ação adicional de investigação.",
          2,
          {},
        ],
        [
          "Identificação Paranormal",
          "Recebe +10 em Ocultismo para identificar criaturas, objetos ou rituais.",
          0,
          {},
        ],
        [
          "Improvisar Componentes",
          "Uma vez por cena, ação completa e teste de Investigação (DT 15): se passar, encontra objetos que servem de componentes de um elemento escolhido, a critério do mestre.",
          0,
          {},
        ],
        [
          "Intuição Paranormal",
          "Ao usar Facilitar Investigação, pode somar Intelecto ou Presença ao teste, à sua escolha.",
          0,
          {},
        ],
        [
          "Mestre em Elemento",
          "Escolha um elemento em que tenha Especialista em Elemento. O custo em PE para conjurar rituais desse elemento diminui em 1.",
          0,
          { nex: 45, p: "Especialista em Elemento" },
        ],
        [
          "Ritual Potente",
          "Soma Intelecto nas rolagens de dano ou nos efeitos de cura dos seus rituais.",
          0,
          { a: { INT: 2 } },
        ],
        [
          "Ritual Predileto",
          "Escolha um ritual que conhece. O custo em PE para conjurá-lo diminui em 1, acumulando com outras reduções.",
          0,
          {},
        ],
        [
          "Sincronia Paranormal",
          "A exposição paranormal de momentos terríveis que você compartilhou com seus aliados criou uma conexão invisível de Medo entre vocês, como uma linha entrelaçada dos seus destinos. Você pode gastar uma ação padrão e 2 PE para estabelecer uma sincronia mental com qualquer número de personagens, em alcance médio, com os quais você já tenha sobrevivido a pelo menos um encontro com o Paranormal. Essa sincronia é uma conexão inconsciente e não permite uma troca clara de informações; em termos de regras, no início de cada rodada em que a sincronia estiver em efeito você pode distribuir uma quantidade de d20 de bônus igual à sua Presença entre os demais participantes. Esses dados podem ser usados em testes de perícias baseadas em Intelecto ou Presença e desaparecem no final de cada rodada. Manter a sincronia custa 1 PE no início de cada rodada.",
          2,
          { a: { PRE: 2 } },
        ],
        [
          "Tatuagem Ritualística",
          "Suas tatuagens reduzem em 1 PE o custo de rituais de alcance pessoal que tenham você como alvo.",
          0,
          {},
        ],
        [
          "Traçado Conjuratório",
          "Você conhece versões de proteção e fortalecimento de vários símbolos paranormais, e pode usá-los para reforçar seus rituais. Você pode gastar 1 PE e uma ação completa traçando um símbolo paranormal no chão que ocupa um quadrado de 1,5 m. Enquanto estiver dentro desse símbolo, você recebe +2 em testes de Ocultismo e de resistência e a DT para resistir aos seus rituais aumenta em +2. O símbolo dura até o fim da cena.",
          1,
          {},
        ],
        [
          "Minha Dor me Impulsiona",
          "Você está acostumado com sacrifícios dolorosos e aprendeu a transformar sua dor em impulso físico. Quando faz um teste de Acrobacia, Atletismo ou Furtividade, você pode gastar 1 PE para receber +1d6 no teste. Você só pode usar este poder se estiver com pelo menos 5 pontos de dano em seus PV.",
          1,
          { a: { VIG: 2 } },
        ],
        hs,
        Es,
      ],
    },
    pa = [
      [
        "Acrobático",
        "Você possui um talento natural para piruetas, cambalhotas e outras acrobacias complexas. Você recebe treinamento em Acrobacia ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, terreno difícil não reduz seu deslocamento nem o impede de realizar investidas.",
        0,
        { a: { AGI: 2 } },
      ],
      [
        "Ás do Volante",
        "Você é um apaixonado por velocidade, e tem a coragem (ou falta de juízo) necessária para executar qualquer manobra. Você recebe treinamento em Pilotagem ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, uma vez por rodada, quando um veículo que você está pilotando sofre dano, você pode fazer um teste de Pilotagem (DT igual ao resultado do teste de ataque ou à DT do efeito que causou o dano). Se passar, evita esse dano.",
        0,
        { a: { AGI: 2 } },
      ],
      [
        "Atlético",
        "Você possui um corpo atlético, resultado de uma fortuita disposição genética ou árduo treinamento. Você recebe treinamento em Atletismo ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, recebe +3m em seu deslocamento.",
        0,
        { a: { FOR: 2 } },
      ],
      [
        "Atraente",
        "Seja por pura beleza física ou por sua postura e atitude, você atrai olhares por onde passa. Você recebe +5 em testes de Artes, Diplomacia, Enganação e Intimidação contra pessoas que possam se sentir fisicamente atraídas por você.",
        0,
        { a: { PRE: 2 } },
      ],
      [
        "Dedos Ágeis",
        "Você possui uma motricidade fina precisa, particularmente útil para manipular ferramentas delicadas. Você recebe treinamento em Crime ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, pode arrombar com uma ação padrão, furtar com uma ação livre (apenas uma vez por rodada) e sabotar com uma ação completa.",
        0,
        { a: { AGI: 2 } },
      ],
      [
        "Detector de Mentiras",
        "Você possui uma aptidão para perceber os sutis sinais de alguém que está mentindo. Você recebe treinamento em Intuição ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, outros seres sofrem uma penalidade de -1d20 em testes de Enganação para mentir para você.",
        0,
        { a: { PRE: 2 } },
      ],
      [
        "Especialista em Emergências",
        "Você recebeu treinamento como socorrista de emergência, e sabe como tratar um paciente em situações de urgência. Você recebe treinamento em Medicina ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, pode aplicar cicatrizantes e medicamentos como uma ação de movimento e, uma vez por rodada, pode sacar um desses itens como uma ação livre.",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Estigmado",
        "A adrenalina causada pela dor faz você se manter focado no que está acontecendo. Sempre que sofre dano mental de efeitos de medo, você pode converter esse dano em perda de pontos de vida (se sofre 5 pontos de dano mental de medo você pode, em vez disso, perder 5 pontos de vida).",
        0,
        {},
      ],
      [
        "Foco em Perícia",
        "Você se dedicou a estudar e treinar os vários pormenores de uma área de conhecimento específica. Escolha uma perícia (exceto Luta e Pontaria). Quando faz um teste dessa perícia, você rola +1d20. Você pode escolher este poder outras vezes para perícias diferentes.",
        0,
        {},
        !0,
      ],
      [
        "Inventário Organizado",
        "Você sabe como organizar sua mochila e seu equipamento de forma organizada e racional. Você soma seu Intelecto no limite de espaços que pode carregar. Para você, itens muito leves ou pequenos, que normalmente ocupam meio espaço (0,5), em vez disso ocupam 1/4 de espaço (0,25).",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Informado",
        "Você passa bastante tempo consumindo fofocas... bem, notícias sobre o mundo ao seu redor. Você recebe treinamento em Atualidades ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, pode usar Atualidades no lugar de qualquer outra perícia para testes envolvendo informações, desde que aprovado pelo mestre.",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Interrogador",
        "Você sabe como usar o medo para extrair todo tipo de informação das outras pessoas. Você recebe treinamento em Intimidação ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, pode fazer testes de Intimidação para coagir como uma ação padrão, mas apenas uma vez por cena contra a mesma pessoa.",
        0,
        { a: { FOR: 2 } },
      ],
      [
        "Mentiroso Nato",
        "Você é um cara de pau, capaz de mentir descaradamente sem que ninguém perceba. Você recebe treinamento em Enganação ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, a penalidade que você sofre por mentiras muito implausíveis diminui para -1d20.",
        0,
        { a: { PRE: 2 } },
      ],
      [
        "Observador",
        "Você possui uma combinação de sentidos apurados para perceber pistas e intelecto afiado para processá-las. Você recebe treinamento em Investigação ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, soma seu Intelecto em Intuição.",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Pai de Pet",
        "Você adora animais, e cuida de seus pets como se fossem seus filhos. Você recebe treinamento em Adestramento ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, possui um animal de estimação que o auxilia e o acompanha em suas aventuras. Em termos de jogo, é um aliado que fornece +2 em duas perícias à sua escolha (exceto Luta ou Pontaria e aprovadas pelo mestre).",
        0,
        { a: { PRE: 2 } },
      ],
      [
        "Palavras de Devoção",
        "Você combina uma fé verdadeira com o conhecimento dos ritos e tradições de sua religião. Você recebe treinamento em Religião ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, uma vez por cena, pode gastar 3 PE e uma ação completa para executar uma oração para um número de pessoas até o dobro de sua Presença. Até o fim da cena, todos os participantes dessa oração recebem resistência a dano mental 5.",
        3,
        { a: { PRE: 2 } },
      ],
      [
        "Parceiro",
        "Em algum momento da sua vida, você conquistou uma amizade fiel e verdadeira; alguém disposto até mesmo a se arriscar para lhe ajudar. Você possui um parceiro, uma pessoa que o acompanha e o auxilia em suas missões. Escolha os detalhes dele, como nome, aparência e personalidade. Em termos de jogo, é um aliado de um tipo à sua escolha. O parceiro obedece às suas ordens e se arrisca para ajudá-lo, mas, se for maltratado, pode parar de segui-lo (de acordo com o mestre). Se perder seu aliado, você precisa gastar uma folga da Ordem para receber outro.",
        0,
        { t: ["Diplomacia"], nex: 30 },
      ],
      [
        "Pensamento Tático",
        "Você possui uma mente voltada para análises táticas e pensamento estratégico. Você recebe treinamento em Tática ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, quando você passa em um teste de Tática para analisar terreno, você e seus aliados em alcance médio recebem uma ação de movimento adicional na primeira rodada do próximo combate neste terreno (desde que ele ocorra até o fim do dia).",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Personalidade Esotérica",
        "Você sempre teve uma afinidade com assuntos esotéricos. Você recebe +3 PE e recebe treinamento em Ocultismo. Se já for treinado nesta perícia, recebe +2 nela.",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Persuasivo",
        "Você possui uma personalidade diplomática e sabe obter o que deseja por meio de argumentação e conversa. Você recebe treinamento em Diplomacia ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, ao fazer um teste para persuasão, a penalidade que você sofre por perguntar ou pedir coisas custosas ou perigosas diminui em -5.",
        0,
        { a: { PRE: 2 } },
      ],
      [
        "Pesquisador Científico",
        "Você possui um profundo respeito pela ciência e acredita que ela é a resposta para muitos de seus questionamentos. Você recebe treinamento em Ciências ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, você pode usar Ciências no lugar de Ocultismo e Sobrevivência para identificar criaturas e animais, respectivamente.",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Proativo",
        "Seu negócio é fazer as coisas, e não deixar para depois. Você recebe treinamento em Iniciativa ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, ao rolar um 19 ou 20 em pelo menos um dos dados de um teste de Iniciativa, você recebe uma ação padrão adicional em seu primeiro turno.",
        0,
        { a: { AGI: 2 } },
      ],
      [
        "Provisões de Emergência",
        "Você é um sujeito precavido e mantém uma reserva secreta para quando as coisas ficarem ruins. Você possui um esconderijo com equipamentos e suprimentos escondidos para uma situação de emergência. Uma vez por missão, você pode usar uma ação de interlúdio para recuperar o conteúdo de seu esconderijo (pessoalmente ou através de algum contato). Você recebe novos equipamentos à sua escolha equivalentes à sua patente no início desta missão (como se tivesse uma nova fase de preparação de missão).",
        0,
        {},
      ],
      [
        "Racionalidade Inflexível",
        "Suas convicções e sua visão de mundo são baseadas em argumentos racionais e lógicos. Você pode usar Intelecto no lugar de Presença como atributo-chave de Vontade e para calcular seus pontos de esforço.",
        0,
        { a: { INT: 3 } },
      ],
      [
        "Rato de Computador",
        "Você adora computadores e outros dispositivos tecnológicos. Você recebe treinamento em Tecnologia ou, se já for treinado nesta perícia, recebe +2 nela. Você pode hackear, localizar arquivo ou operar dispositivo como uma ação completa e, uma vez por cena de investigação, se tiver acesso a um computador, pode fazer um teste de Tecnologia para procurar pistas sem gastar uma rodada de investigação.",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Resposta Rápida",
        "Seus reflexos são tão apurados que o permitem agir antes mesmo de você perceber as ameaças de forma consciente. Você recebe treinamento em Reflexos ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, ao falhar em um teste de Percepção para evitar ficar desprevenido, você pode gastar 2 PE para rolar novamente o teste usando Reflexos.",
        2,
        { a: { AGI: 2 } },
      ],
      [
        "Talentoso",
        "Você possui inclinação para todas as formas de expressão artística. Você recebe treinamento em Artes ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, quando faz um teste de Artes para impressionar, o bônus em perícias que você recebe aumenta em +1 para cada 5 pontos adicionais em que o resultado de seu teste passar a DT.",
        0,
        { a: { PRE: 2 } },
      ],
      [
        "Teimosia Obstinada",
        "As pessoas chamam você de teimoso. Mas elas estão erradas! Você recebe treinamento em Vontade ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, quando faz um teste de Vontade contra um efeito que cause uma condição mental ou tente modificar sua categoria de atitude (como o ritual Enfeitiçar), você pode gastar 2 PE para receber +5 neste teste.",
        2,
        { a: { PRE: 2 } },
      ],
      [
        "Tenacidade",
        "Seu corpo desenvolveu a capacidade de suportar rigores extremos. Você recebe treinamento em Fortitude ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, ao estar morrendo, mas consciente (com pelo menos 1 PV), você pode fazer um teste de Fortitude (DT 20 + 10 por teste anterior na mesma cena) como ação livre. Se for bem-sucedido, encerra a condição morrendo.",
        0,
        { a: { VIG: 2 } },
      ],
      [
        "Sentidos Aguçados",
        "Todos os seus sentidos são mais aguçados que o normal. Você recebe treinamento em Percepção ou, se já for treinado nessa perícia, recebe +2 nela. Além disso, não fica desprevenido contra inimigos que não possa ver e, sempre que erra um ataque devido a camuflagem, pode rolar mais uma vez o dado da chance de falha.",
        0,
        { a: { PRE: 2 } },
      ],
      [
        "Sobrevivencialista",
        "Você aprecia — ou aprecia enfrentar — a natureza. Você recebe treinamento em Sobrevivência ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, você recebe +2 em testes para resistir a efeitos de clima, e terreno difícil natural não reduz seu deslocamento nem impede que execute investidas.",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Sorrateiro",
        "Você sabe ser discreto em qualquer situação. Você recebe treinamento em Furtividade ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, você não sofre penalidades por se mover normalmente enquanto está furtivo, nem por seguir alguém em ambientes sem esconderijos ou sem movimento.",
        0,
        { a: { AGI: 2 } },
      ],
      [
        "Vitalidade Reforçada",
        "Você possui uma capacidade superior de suportar ferimentos. Você recebe +1 PV para cada 5% de NEX (ou para cada nível, se estiver usando a regra de nível de experiência) e +2 em Fortitude.",
        0,
        { a: { VIG: 2 } },
      ],
      [
        "Vontade Inabalável",
        "Sua mente é preparada para suportar os mais rigorosos traumas. Você recebe +1 PE para cada 10% de NEX (ou para cada 2 níveis, se estiver usando a regra de nível de experiência) e +2 em Vontade.",
        0,
        { a: { PRE: 2 } },
      ],
    ];
  Object.keys(Ie).forEach((e) => {
    Ie[e] = Ie[e].concat(pa);
  });
  Ie.Sobrevivente = pa.slice();
  var qa = [
      [
        "Aprender Ritual",
        "Geral",
        "",
        0,
        "Escolha um ritual de 1º círculo no Grimório. A partir de NEX 45%, pode ser de até 2º círculo e, em 75%, de até 3º. Também pode substituir um ritual conhecido. Respeite o limite de rituais. O poder pertence ao elemento do ritual e pode ser escolhido novamente.",
      ],
      [
        "Absorver Conhecimento",
        "Conhecimento",
        "",
        1,
        `Você se conecta com o Conhecimento do Outro Lado para adquirir informação de forma paranormal, sem precisar gastar tempo de pesquisa. Se estiver empunhando uma fonte de conhecimento escrito (como um livro, um texto aberto em um celular ou uma pedra de runas), você pode gastar 1 PE e uma ação completa para fazer uma pergunta a esta fonte. Se a resposta estiver armazenada na fonte, você a obtém automaticamente. Se usar este poder em conjunto com a ação de interlúdio ler, você aumenta o dado de bônus recebido por esta ação em um passo (de 1d6 para 1d8, por exemplo).
Afinidade: quando usa um ritual de Conhecimento que tenha como alvo 1 pessoa (exceto você), se puder tocar o alvo o custo desse ritual é reduzido em 1 PE.`,
      ],
      [
        "Antecipar Vitalidade",
        "Morte",
        "",
        0,
        `Sua ligação com a Morte permite que você sacrifique sua vitalidade futura para auxiliar seu presente. Quando faz um teste, você pode acumular uma carga de antecipação para adicionar +1d20 a esse teste. Você pode acumular um máximo de cargas de antecipação igual ao seu Vigor. Enquanto tiver uma carga de antecipação, em sua próxima ação de interlúdio dormir em vez de recuperar pontos de vida você perde uma dessas cargas.
Afinidade: você amplia sua capacidade de sacrificar o presente pelo futuro. O limite de cargas de antecipação aumenta em +2 e você passa a perder 2 cargas por ação dormir.`,
      ],
      [
        "Apatia Herege",
        "Conhecimento",
        "Conhecimento 1",
        2,
        `Saber tudo é perder tudo. Contudo, não se deve subestimar a capacidade de adaptação humana. Ao se conectar com o Conhecimento do Outro Lado, você usa as experiências grotescas que já viveu para desligar suas emoções e blindar sua mente. Quando faz um teste contra uma condição de medo, você pode gastar 2 PE para rolar o teste novamente. Você deve aceitar o resultado da segunda rolagem, mesmo que seja menor que a primeira. Pré-requisito: Conhecimento 1.
Afinidade: você pode usar esse poder depois de saber se passou no teste, além de poder escolher a melhor rolagem entre as duas.`,
      ],
      [
        "Aura de Pavor",
        "Morte",
        "",
        2,
        `Ao receber esse poder, você é tomado por uma aura de Morte que nunca mais o abandona. Do ponto de vista dos outros, é como se o mundo ao seu redor perdesse as cores e se tornasse mais opressor. Você pode gastar 2 PE e uma ação de movimento para deixar uma pessoa ou animal em alcance médio apavorado (Vontade DT Pre reduz para abalado). O alvo não precisa ser capaz de ver você. Esta condição termina ao fim da cena, se o alvo se afastar de você além de alcance médio ou se você usar este efeito em outro alvo. Uma mesma pessoa ou animal só pode sofrer o efeito deste poder uma vez por dia.
Afinidade: a DT para resistir ao poder aumenta em +5 e o número de alvos muda para quaisquer pessoas ou animais escolhidos no alcance.`,
      ],
      [
        "Conexão Empática",
        "Energia",
        "Energia 1",
        2,
        `Você consegue usar a Energia do Outro Lado para se conectar com objetos tecnológicos energizados. Você pode gastar uma ação completa e 2 PE para tocar um objeto elétrico que esteja ligado, como um celular, uma batedeira ou uma máquina de lavar roupa. Até o fim da cena, ou até deixar de tocá-lo, você pode conversar com o objeto como se ele fosse um ser senciente, e de algum jeito consegue escutar respostas. Um objeto tem percepção limitada de seus arredores, e sua personalidade e memórias são definidas apenas pelos arquivos ou programas que contém registrado em si; um objeto não tem lembranças do que ocorreu em seus arredores a não ser que tenha uma câmera e arquivos de vídeo em seu sistema, por exemplo. O objeto possui uma atitude inicial indiferente, mas pode ser persuadido com testes de Diplomacia (objetos normalmente têm Vontade 1, mas objetos particularmente sofisticados ou protegidos podem ter Vontade 2 ou 3, a critério do mestre). Apenas você é capaz de "ouvir" o objeto e precisa falar em voz alta para que ele te "escute". Quando o efeito termina, o item emite um lamento enquanto experimenta uma sensação traumática de morte; se você tentar falar novamente com ele, sua atitude será hostil devido ao sofrimento ao qual foi exposto. Pré-requisito: Energia 1.
Afinidade: você recebe +5 em testes de perícias baseadas em Intelecto ou Presença com o item.`,
      ],
      [
        "Espreitar da Dor",
        "Sangue",
        "",
        0,
        `O Sangue do Outro Lado deu a você o poder de controlar seu corpo e se mover exatamente como as bestas predadoras fazem. Você recebe +5 em Furtividade. Em cenas de perseguição, se for o caçador, pode usar Furtividade em vez de Atletismo. Em cenas de furtividade, seus movimentos são calculados pelos seus instintos, o que permite que faça ações discretas sem sofrer -1d20 de penalidade.
Afinidade: o bônus em Furtividade aumenta para +10.`,
      ],
      [
        "Instintos Sanguinários",
        "Sangue",
        "",
        0,
        `Ao se conectar com o Sangue do Outro Lado, você desperta instintos animalescos paranormais. Você recebe visão no escuro e faro.
Afinidade: seus instintos aguçados transformam o terror da perseguição em uma tempestade viciante de adrenalina. Você não pode mais ser flanqueado, não fica desprevenido e recebe +5 em testes de resistência contra armadilhas da realidade ou paranormais.`,
      ],
      [
        "Valer-se do Caos",
        "Energia",
        "",
        0,
        `Você pode tentar manipular o caos do mundo ao seu redor, um ato que fornece grande poder às custas da ordem de sua mente. Quando faz um teste, você pode escolher tentar controlar o caos. Se fizer isso, você recebe +1d20 nesse teste. Entretanto, se o teste for uma falha, ou se o resultado desse d20 adicional (use um dado de cor diferente para identificá-lo) for igual ou menor que 5, você perde 1d4 pontos de Sanidade.
Afinidade: você perde Sanidade se o teste for uma falha ou se o resultado do d20 extra for 1 ou 2.`,
      ],
      [
        "Resistir a <Elemento>",
        "Geral",
        "",
        0,
        `Escolha entre Conhecimento, Energia, Morte ou Sangue. Você recebe resistência 10 contra esse elemento. Este poder conta como um poder do elemento escolhido.
Afinidade: aumenta a resistência para 20.`,
      ],
      [
        "Antecipar",
        "Conhecimento",
        "Conhecimento 1",
        0,
        `Você consegue usar a reação especial Bloqueio para ataques à distância. Pré-requisito: Conhecimento 1.
Afinidade: além disso, você tem duas reações especiais de defesa por turno ao invés de uma.`,
      ],
      [
        "Clarividência Coletiva",
        "Conhecimento",
        "Conhecimento 1",
        2,
        `Você pode gastar uma ação padrão e 2 PE para se concentrar e compartilhar uma única memória à sua escolha, que você possua e se lembre, para outro ser em alcance curto. O alvo enxerga a memória em terceira pessoa, como uma ilusão acontecendo na sua frente. Pré-requisito: Conhecimento 1.
Afinidade: você pode escolher mostrar um número de memórias por ponto de Intelecto para até três seres em alcance curto, ou a mesma memória para um número de seres por ponto de Intelecto.`,
      ],
      [
        "Devaneio",
        "Conhecimento",
        "",
        0,
        `Ao realizar uma ação de Identificar Criatura, você recebe uma informação adicional sobre a criatura analisada caso tenha sucesso no teste.
Afinidade: adicionalmente, você pode realizar essa ação como ação de movimento. Além disso, você recebe +5 na Defesa contra ataques de uma criatura que você tenha analisado com sucesso.`,
      ],
      [
        "Expansão de Conhecimento",
        "Conhecimento",
        "Conhecimento 1",
        0,
        `Você se conecta com o Conhecimento do Outro Lado, rompendo os limites de sua compreensão. Você aprende um poder de classe que não pertença à sua classe (caso o poder possua pré-requisitos, você precisa preenchê-los). Pré-requisito: Conhecimento 1.
Afinidade: você aprende um segundo poder de classe que não pertença à sua classe.`,
      ],
      [
        "Leitura de Memórias",
        "Conhecimento",
        "",
        2,
        `Uma vez por cena de interlúdio, se estiver revisando documentos, você pode gastar 2 PE e 1d4 de sanidade máxima para descobrir o autor de um dos documentos, seja o escritor de uma carta antiga, o filmador de uma fita desconhecida, ou outro alguém à critério do mestre. Você recebe informações de seu primeiro nome, algumas características físicas simples e se está vivo ou morto. Pré-requisito: nenhum.
Afinidade: além disso, se a pessoa estiver viva, você recebe sua localização aproximada, e com quantos anos está.`,
      ],
      [
        "Mente Intacta",
        "Conhecimento",
        "",
        0,
        `O Conhecimento lhe cede resquícios de sanidade perdidos em momentos fora do descrito por aqueles acorrentados à realidade. Você recebe +2 pontos de sanidade por NEX (ou nível). Quando sobe de NEX, a SAN que recebe por este poder aumenta de acordo. Por exemplo, se escolher este poder em NEX 40%, recebe 16 SAN; ao subir para NEX 45%, recebe +2 SAN, e assim por diante.
Afinidade: você recebe +5 em Vontade e se torna imune a condições mentais.`,
      ],
      [
        "Ocultar nas Sombras",
        "Conhecimento",
        "",
        0,
        `Você tem o dobro de sua Presença em espaços de inventário adicionais. Além disso, você pode escolher um tipo de componente de ritual para ocupar 0 espaços em você.
Afinidade: você pode escolher um tipo adicional de componente de ritual para a habilidade anterior.`,
      ],
      [
        "Percepção Paranormal",
        "Conhecimento",
        "",
        0,
        `O Conhecimento sussurra em sua mente. Em cenas de investigação, sempre que fizer um teste para procurar pistas, você pode rolar novamente um dado com resultado menor que 10. Você deve aceitar a segunda rolagem, mesmo que seja menor que a primeira.
Afinidade: você pode rolar novamente até dois dados com resultado menor que 10.`,
      ],
      [
        "Precognição",
        "Conhecimento",
        "Conhecimento 1",
        0,
        `Você possui um sexto sentido que o avisa do perigo antes que ele aconteça. Você recebe +2 em Defesa e +2 em testes de resistência. Pré-requisito: Conhecimento 1.
Afinidade: você fica imune à condição desprevenido.`,
      ],
      [
        "Reescrever Arma",
        "Conhecimento",
        "Conhecimento 2",
        0,
        `Escolha uma arma; essa arma agora ocupa 0 de espaço e desaparece e reaparece em sigilos na sua mão conforme sua vontade. Essa arma causa um bônus de 1d8 de dano de Conhecimento. Em uma cena de combate, se você invocar a arma poucos momentos antes de dar o golpe, o alvo fica desprevenido. Você pode escolher esse poder várias vezes, mas não é acumulável se usado na mesma arma. Pré-requisito: Conhecimento 2.
Afinidade: além do normal, diminui a categoria da arma em 1 e aumenta o bônus de dano para 2d10 de dano de Conhecimento.`,
      ],
      [
        "Segredos Ocultos",
        "Conhecimento",
        "",
        0,
        `As infinitas vozes sussurradas do Conhecimento lhe contam segredos e regras da realidade ainda não conhecidas pela mente humana. Quando realiza um ritual de Conhecimento pode gastar +2 PE para não precisar manipular componentes em sua realização, apenas necessitando da fala.
Afinidade: passa a precisar somente de concentração para a realização dos rituais de Conhecimento.`,
      ],
      [
        "Sensitivo",
        "Conhecimento",
        "",
        0,
        `Você consegue sentir as emoções e intenções de outros seres, como medo, raiva ou malícia, recebendo +5 em testes de Diplomacia, Intimidação e Intuição.
Afinidade: quando você faz um teste oposto usando uma dessas perícias, o oponente sofre −1d20.`,
      ],
      [
        "Sigilos Sinápticos",
        "Conhecimento",
        "Conhecimento 1",
        0,
        `O Conhecimento sente necessidade de manter você são. Uma vez por cena, quando receber dano mental que o deixaria com 0 de SAN, você reduz esse dano à metade permanecendo com no mínimo 1 de SAN. Não funciona em danos de Presença Perturbadora. Pré-requisito: Conhecimento 1.
Afinidade: em vez do normal, você anula completamente o dano. Em caso de danos de Presença Perturbadora, o dano é reduzido à metade.`,
      ],
      [
        "Visão do Oculto",
        "Conhecimento",
        "",
        0,
        `Você não enxerga mais pelos olhos, mas sim pela percepção do Conhecimento em sua mente. Você recebe +5 em testes de Percepção e enxerga no escuro.
Afinidade: você ignora camuflagem.`,
      ],
      [
        "Afortunado",
        "Energia",
        "",
        0,
        `A Energia considera resultados medíocres entediantes. Uma vez por rolagem, você pode rolar novamente um resultado 1 em qualquer dado que não seja d20.
Afinidade: além disso, uma vez por teste, você pode rolar novamente um resultado 1 em d20.`,
      ],
      [
        "Campo Protetor",
        "Energia",
        "Energia 1",
        1,
        `Você consegue gerar um campo de Energia que o protege de perigos. Quando usa a ação esquiva, você pode gastar 1 PE para receber +5 em Defesa. Pré-requisito: Energia 1.
Afinidade: quando usa este poder, você também recebe +5 em Reflexo e, até o início de seu próximo turno, se passar em um teste de Reflexo que reduziria o dano à metade, em vez disso não sofre nenhum dano.`,
      ],
      [
        "Causalidade Fortuita",
        "Energia",
        "",
        0,
        `A Energia o conduz rumo a descobertas. Em cenas de investigação, a DT para procurar pistas diminui em −5 para você até você encontrar uma pista.
Afinidade: a DT para procurar pistas sempre diminui em −5 para você.`,
      ],
      [
        "Esforço Crítico",
        "Energia",
        "",
        0,
        `A causalidade da sorte te auxilia a aumentar seu potencial. Uma vez por rodada, quando tirar 20 natural em um dado, você recebe PE temporários equivalentes à sua quantidade de pontos no atributo em que realizou o teste. Os PE temporários são cumulativos (mas não podem exceder o seu limite de PE por turno) e duram até o fim da cena.
Afinidade: você ganha os PE temporários sempre que realizar um crítico, não necessariamente ao tirar um 20.`,
      ],
      [
        "Forma Fantasmagórica",
        "Energia",
        "Energia 1",
        3,
        `Ao entrar no estado perturbado, você pode gastar 3 PE para ganhar RD 5 (exceto para dano de Conhecimento) pela cena. Seu corpo, em algumas partes, começa a ficar translúcido. Pré-requisito: Energia 1.
Afinidade: a RD sobe para +10.`,
      ],
      [
        "Golpe de Sorte",
        "Energia",
        "Energia 1",
        0,
        `Seus ataques recebem +1 na margem de ameaça. Pré-requisito: Energia 1.
Afinidade: seus ataques recebem +1 no multiplicador de crítico.`,
      ],
      [
        "Manipular Entropia",
        "Energia",
        "Energia 1",
        2,
        `Nada diverte mais a Energia do que a possibilidade de um desastre ainda maior. Quando outro ser em alcance curto faz um teste de perícia, você pode gastar 2 PE para fazê-lo rolar novamente um dos dados desse teste. Pré-requisito: Energia 1.
Afinidade: o alvo rola novamente todos os dados que você escolher.`,
      ],
      [
        "Queimar a Largada",
        "Energia",
        "",
        0,
        `Você age primeiro no primeiro turno de todo combate, independente do valor tirado na rolagem de Iniciativa. Após esse turno você volta a ordem normal de iniciativa.
Afinidade: além disso, você tem +1d e +5 em testes de Iniciativa.`,
      ],
      [
        "Revidar Automático",
        "Energia",
        "",
        0,
        `Você recebe +5 de Defesa ao utilizar a ação contra-atacar contra um alvo que realize um ataque corpo a corpo contra você. Além disso, caso a reação seja bem sucedida você recebe +1 dado de dano nesse ataque.
Afinidade: aumenta o bônus para +10 na Defesa ao contra-atacar.`,
      ],
      [
        "Sinucada",
        "Energia",
        "Energia 2",
        2,
        `Uma vez por cena, você pode gastar 2 PE e uma reação para se teletransportar para frente de um ataque que for realizado contra um aliado em alcance Curto, sendo acertado automaticamente e tomando o dano no lugar dele. Pré-requisito: Energia 2.
Afinidade: agora você pode usar esse poder três vezes por cena ao invés de uma.`,
      ],
      [
        "Condicionamento",
        "Morte",
        "",
        0,
        `Você ganha mais +3m de movimento e +2 em testes de Atletismo.
Afinidade: você se torna imune a terreno difícil e recebe +1,5m.`,
      ],
      [
        "Desespero",
        "Morte",
        "Morte 1",
        0,
        `Ao estar com menos de 1/4 de seu PE total, você pode escolher um atributo a sua escolha para ganhar um dado extra em todas as suas rolagens até o fim da cena. Pré-requisito: Morte 1.
Afinidade: agora você ganha dois dados extras ao invés de um no atributo escolhido.`,
      ],
      [
        "Encarar a Morte",
        "Morte",
        "",
        0,
        `Sua conexão com a Morte faz com que você não hesite em situações de perigo. Durante cenas de ação, seu limite de gasto de PE aumenta em +1 (isso não afeta a DT de seus efeitos).
Afinidade: durante cenas de ação, seu limite de gasto de PE aumenta em +2 (para um total de +3).`,
      ],
      [
        "Escapar da Morte",
        "Morte",
        "Morte 1",
        0,
        `A Morte tem um interesse especial em sua caminhada. Uma vez por cena, quando receber dano que o deixaria com 0 PV, você fica com 1 PV. Não funciona em caso de dano massivo. Pré-requisito: Morte 1.
Afinidade: em vez do normal, você evita completamente o dano. Em caso de dano massivo, você fica com 1 PV.`,
      ],
      [
        "Potencial Aprimorado",
        "Morte",
        "",
        0,
        `A Morte lhe concede potencial latente de momentos roubados de outro lugar. Você recebe +1 ponto de esforço por NEX. Quando sobe de NEX, os PE que recebe por este poder aumentam de acordo. Por exemplo, se escolher este poder em NEX 30%, recebe 6 PE; ao subir para NEX 35%, recebe +1 PE adicional, e assim por diante.
Afinidade: você recebe +1 PE adicional por NEX (para um total de +2 PE por NEX).`,
      ],
      [
        "Potencial Reaproveitado",
        "Morte",
        "",
        0,
        `Você absorve os momentos desperdiçados de outros seres. Uma vez por rodada, quando passa num teste de resistência, você ganha 2 PE temporários cumulativos. Os pontos desaparecem no final da cena.
Afinidade: você ganha 3 PE temporários, em vez de 2.`,
      ],
      [
        "Surto Temporal",
        "Morte",
        "Morte 2",
        3,
        `A sua percepção temporal se torna distorcida e espiralizada, fazendo com que a noção de passagem do tempo nunca mais seja a mesma para você. Uma vez por cena, durante seu turno, você pode gastar 3 PE para realizar uma ação padrão adicional. Pré-requisito: Morte 2.
Afinidade: em vez de uma vez por cena, você pode usar este poder uma vez por turno.`,
      ],
      [
        "Último Suspiro",
        "Morte",
        "Morte 1",
        2,
        `A primeira vez que um ser reduzir seus pontos de vida a 0 em uma cena, você pode gastar 2 PE e uma reação para causar 2d6+5 pontos de dano de Morte de volta, desde que seu alvo esteja em alcance Curto. Pré-requisito: Morte 1.
Afinidade: o dano sobe para 4d6+5 pontos de dano de Morte. Adicionalmente, você tem a opção de curar um aliado em alcance curto em 4d6+5 PV ao invés de causar dano em um inimigo.`,
      ],
      [
        "Anatomia Insana",
        "Sangue",
        "Sangue 2",
        0,
        `O seu corpo é transfigurado e parece desenvolver um instinto próprio separado da sua consciência. Você tem 50% de chance (resultado par em 1d4) de ignorar o dano adicional de um acerto crítico ou ataque furtivo. Pré-requisito: Sangue 2.
Afinidade: você é imune aos efeitos de acertos críticos e ataques furtivos.`,
      ],
      [
        "Arma de Sangue",
        "Sangue",
        "",
        2,
        `O Sangue devora parte de seu corpo e se manifesta como parte de você. Você pode gastar uma ação de movimento e 2 PE para produzir garras, chifres ou uma lâmina de sangue cristalizado que brota de seu antebraço. É considerada uma arma simples, corpo a corpo e leve, que você não precisa empunhar e causa 1d6 pontos de dano de Sangue. Uma vez por turno, quando você usa a ação agredir, pode gastar 1 PE para fazer um ataque adicional com essa arma. A arma dura até o fim da cena, e então se desfaz numa poça de sangue coagulado.
Afinidade: a arma se torna parte permanente de você e causa 1d10 pontos de dano de Sangue.`,
      ],
      [
        "Chacinar",
        "Sangue",
        "",
        0,
        `Ao atacar um ser que esteja machucado, você recebe +2 de dano no ataque e reduz 1 na sua margem de ameaça.
Afinidade: o dano aumenta para +5 e a margem de ameaça agora é reduzida em 2.`,
      ],
      [
        "Determinação",
        "Sangue",
        "Sangue 2",
        0,
        `Independentemente da razão, a adrenalina do momento desperta sua determinação. Sempre que falhar em um teste de perícia, você recebe um bônus cumulativo de +2 no próximo teste. Esse bônus é consumido ao obter sucesso e pode acumular até um máximo de +10. Pré-requisito: Sangue 2.
Afinidade: quando atingir o bônus máximo, você pode trocá-lo por uma ação padrão adicional, adicionar +10 ao dano de seu próximo ataque, ou ganhar +10 na Defesa contra o próximo ataque.`,
      ],
      [
        "Devorar",
        "Sangue",
        "Sangue 1",
        2,
        `Ao realizar um golpe final em uma vítima, você pode consumir sua carne e sangue com uma reação e gastando 2 PE, ganhando 2d8+2 PV temporários até o próximo descanso. Essa habilidade não é acumulável. Ao usar essa habilidade pela primeira vez, você recebe 3d6 de dano mental e, a partir da segunda, passa a receber 1d6. Pré-requisito: Sangue 1.
Afinidade: aumenta a vida temporária ganha para 4d8+2.`,
      ],
      [
        "Enxergar Através da Dor",
        "Sangue",
        "Sangue 1",
        0,
        `Assim como uma criatura de Sangue, você literalmente vê através da dor: percebe pequenas variações nas correntes de ar e se orienta por mudanças sutis ao seu redor. Você ganha a habilidade de percepção às cegas e se torna imune a condições que afetam os sentidos. Pré-requisito: Sangue 1.
Afinidade: você recebe +5 em testes de Percepção e +5 em testes de Sobrevivência para rastrear. Além disso, durante uma cena de combate, você sempre conhece a localização de todos os seres que sofreram qualquer tipo de dano físico na rodada anterior e não pode ser surpreendido por eles.`,
      ],
      [
        "Físico Atroz",
        "Sangue",
        "",
        0,
        `Você recebe um deslocamento de escalada igual ao seu deslocamento normal. Além disso, escolha entre Força e Vigor: você adiciona o valor do atributo escolhido aos seus PE e em testes para resistir a manobras.
Afinidade: o deslocamento de escalada aumenta para 18 metros (ou o que for maior). Além disso, você recebe +5 em testes de Atletismo.`,
      ],
      [
        "Imbuir Sistema",
        "Sangue",
        "Sangue 2",
        0,
        `Uma vez por rodada você pode usar uma ação livre para mudar o local da concentração do Paranormal em uma parte do seu corpo. Cabeça: Faro, Visão na Penumbra e +2 em Observar e Ouvir. Articulações: +2 em Atletismo, Acrobacia e Reflexos. Pernas: deslocamento +3m e ignora terreno difícil. Braços: +2 em ataques corpo a corpo e +2 espaços. Coração: +20 em Fortitude e RD 2 a dano físico. Pré-requisito: Sangue 2.
Afinidade: você pode imbuir duas partes do corpo ao mesmo tempo.`,
      ],
      [
        "Instinto da Besta",
        "Sangue",
        "",
        0,
        `A entidade de Sangue controla sua corrente sanguínea o ajudando a realizar ações que ele não saberia. Você se torna proficiente em uma arma em que não seja. Caso já seja proficiente em todos os tipos, você recebe +1 na margem de ameaça de seus ataques.
Afinidade: você reduz a categoria dessa mesma arma em I.`,
      ],
      [
        "Laços de Irmandade",
        "Sangue",
        "",
        2,
        `Ao adquirir este poder, você deve escolher um aliado voluntário para se tornar seu parceiro. Cada um pode ter apenas um parceiro. Você e seu parceiro sempre sabem a direção em que o outro está e, como ação livre, você pode transmitir uma emoção para ele. Ao ver o seu parceiro ser atacado, você pode gastar 2 PE e uma reação para ele ganhar uma resistência igual ao seu Vigor a esse dano.
Afinidade: adicionalmente, ao ver o seu parceiro recebendo dano mental, você pode gastar 4 PE para que o dano seja dividido igualmente entre vocês dois.`,
      ],
      [
        "Parede Indestrutível",
        "Sangue",
        "",
        0,
        `A entidade de Sangue lhe fortifica ao sentir que seu corpo está sob ameaça. Você recebe +5 em testes de manobra feitos contra você. Caso vença no teste, você pode gastar sua reação para fazer um teste de manobra ou de ataque desarmado contra esse mesmo alvo.
Afinidade: aumenta o bônus para +10 nos testes. Caso vença, pode realizar a manobra ou ataque com uma ação livre ao invés de uma reação.`,
      ],
      [
        "Sadomasoquismo",
        "Sangue",
        "",
        0,
        `Sentir e infligir dor te motivam e te dão prazer. Sempre que sofrer 10 pontos de dano de qualquer tipo, você ganha +2 PE temporário.
Afinidade: o bônus recebido aumenta para +4 PE.`,
      ],
      [
        "Sangue de Ferro",
        "Sangue",
        "",
        0,
        `O seu sangue flui de forma paranormal e agressiva, concedendo vigor não natural. Você recebe +2 pontos de vida por NEX. Quando sobe de NEX, os PV que recebe por este poder aumentam de acordo. Por exemplo, se escolher este poder em NEX 50%, recebe 20 PV; ao subir para NEX 55%, recebe +2 PV, e assim por diante.
Afinidade: você recebe +5 em Fortitude e se torna imune a venenos e doenças.`,
      ],
      [
        "Sangue Fervente",
        "Sangue",
        "Sangue 2",
        0,
        `A intensidade da dor desperta em você sentimentos bestiais e prazerosos que você nem imaginava que existiam. Enquanto estiver machucado, você recebe +1 em Agilidade ou Força, à sua escolha (escolha sempre que este efeito for ativado). Pré-requisito: Sangue 2.
Afinidade: o bônus que você recebe em Agilidade ou Força aumenta para +2.`,
      ],
      [
        "Sangue Vivo",
        "Sangue",
        "Sangue 1",
        0,
        `A carnificina não pode parar, o Sangue precisa continuar fluindo. Na primeira vez que ficar machucado durante uma cena, você recebe cura acelerada 2. Esse efeito nunca cura você acima da metade dos PV máximos (ou seja, você nunca deixa de estar machucado) e termina no fim da cena ou caso você perca a condição machucado. Pré-requisito: Sangue 1.
Afinidade: a cura acelerada aumenta para 5.`,
      ],
      [
        "Vampirismo",
        "Sangue",
        "Sangue 2",
        0,
        `Você sente como se estivesse lentamente se transformando em uma criatura bestial de Sangue. Uma vez por cena, ao deixar um alvo machucado, você pode gastar uma reação para drenar seu sangue, recebendo um bônus de dano de Sangue igual à soma dos valores de Força e Vigor do alvo. Por exemplo, se o alvo possuir 4 de Força e 3 de Vigor, você recebe +7 de dano de Sangue em todo ataque até o fim da cena. Pré-requisito: Sangue 2.
Afinidade: você também recebe esse bônus em testes de ataque.`,
      ],
    ],
    lo = { AGI: "Agilidade", FOR: "Força", INT: "Intelecto", PRE: "Presença", VIG: "Vigor" };
  function mo(e) {
    return Object.hasOwn(Ie, e) ? Ie[e] : pa;
  }
  var Ze = {
      AGI: ["Agilidade", 144, 47],
      INT: ["Intelecto", 238, 113],
      VIG: ["Vigor", 202, 217],
      PRE: ["Presença", 86, 217],
      FOR: ["Força", 50, 113],
    },
    Do =
      "Acrobacia AGI,Adestramento PRE,Artes PRE,Atletismo FOR,Atualidades INT,Ciências INT,Crime AGI,Diplomacia PRE,Enganação PRE,Fortitude VIG,Furtividade AGI,Iniciativa AGI,Intimidação PRE,Intuição PRE,Investigação INT,Luta FOR,Medicina INT,Ocultismo INT,Percepção PRE,Pilotagem AGI,Pontaria AGI,Profissão INT,Reflexos AGI,Religião PRE,Sobrevivência INT,Tática INT,Tecnologia INT,Vontade PRE"
        .split(",")
        .map((e) => e.split(" ")),
    ve = {
      Acadêmico: {
        sk: ["Ciências", "Investigação"],
        pow: "Saber é Poder",
        desc: "Quando faz um teste usando Intelecto, pode gastar 2 PE para receber +5 nesse teste.",
      },
      "Agente de Saúde": {
        sk: ["Intuição", "Medicina"],
        pow: "Técnica Medicinal",
        desc: "Sempre que cura um personagem, você adiciona seu Intelecto no total de PV curados.",
      },
      Amnésico: {
        sk: [],
        pow: "Vislumbres do Passado",
        desc: "Uma vez por sessão, teste Intelecto DT 10 para reconhecer uma pessoa ou lugar anterior à amnésia. Sucesso concede 1d4 PE temporários e, a critério do mestre, uma informação útil. O mestre escolhe as duas perícias.",
      },
      Artista: {
        sk: ["Artes", "Enganação"],
        pow: "Magnum Opus",
        desc: "Uma vez por missão, faça um personagem reconhecer você em uma interação. Contra ele, +5 em testes de Presença e suas perícias. O mestre pode estender o benefício a outros reconhecimentos.",
      },
      Atleta: {
        sk: ["Acrobacia", "Atletismo"],
        pow: "110%",
        desc: "Quando faz um teste de perícia usando Força ou Agilidade (exceto Luta e Pontaria), pode gastar 2 PE para receber +5 nesse teste.",
      },
      Blaster: {
        sk: ["Ciências", "Profissão"],
        pow: "Fórmula Explosiva",
        desc: "Especialista em explosivos; recebe bônus e resistência ao lidar com artefatos incendiários e explosivos.",
      },
      Bodyguard: {
        sk: ["Fortitude", "Percepção"],
        pow: "Escudo Humano",
        desc: "Pode interceptar ataques direcionados a aliados adjacentes usando sua reação.",
      },
      Chef: {
        sk: ["Fortitude", "Profissão"],
        pow: "Ingrediente Secreto",
        desc: "Em interlúdio, use alimentar-se para cozinhar. Você e os demais que também se alimentarem recebem os benefícios de dois pratos, inclusive o mesmo duas vezes.",
      },
      Cosplayer: {
        sk: ["Artes", "Vontade"],
        pow: "Não é Fantasia, é Cosplay!",
        desc: "Você pode usar Artes para se disfarçar no lugar de Enganação. Um cosplay relacionado ao teste de perícia concede +2 nesse teste.",
      },
      Criminoso: {
        sk: ["Crime", "Furtividade"],
        pow: "O Crime Compensa",
        desc: "Ao fim da missão, escolha um item que encontrou. Na próxima missão, ele não conta no limite de itens da patente.",
      },
      "Cultista Arrependido": {
        sk: ["Ocultismo", "Religião"],
        pow: "Traços do Outro Lado",
        desc: "Você possui um poder paranormal à sua escolha, mas começa o jogo com metade da Sanidade normal.",
      },
      Desgarrado: {
        sk: ["Fortitude", "Sobrevivência"],
        pow: "Calejado",
        desc: "Você recebe +1 PV para cada 5% de NEX.",
      },
      Diplomata: {
        sk: ["Atualidades", "Diplomacia"],
        pow: "Conexões",
        desc: "Você recebe +2 em Diplomacia. Se puder consultar um contato com o conhecimento adequado, gaste 10 minutos e 2 PE para substituir um teste relacionado à especialidade dele por Diplomacia até o fim da cena.",
      },
      Engenheiro: {
        sk: ["Profissão", "Tecnologia"],
        pow: "Ferramentas Favoritas",
        desc: "Um item a sua escolha (exceto armas) conta como uma categoria abaixo para você.",
      },
      Executivo: {
        sk: ["Diplomacia", "Profissão"],
        pow: "Processo Otimizado",
        desc: "Sempre que faz um teste de perícia durante um teste estendido, pode pagar 2 PE para receber +5 nesse teste.",
      },
      Experimento: {
        sk: ["Atletismo", "Fortitude"],
        pow: "Mutação",
        desc: "Você recebe resistência a dano 2 e +2 em uma perícia à sua escolha baseada em Força, Agilidade ou Vigor.",
      },
      Explorador: {
        sk: ["Fortitude", "Sobrevivência"],
        pow: "Manual do Sobrevivente",
        desc: "Gaste 2 PE para receber +5 ao resistir a armadilhas, clima, doenças, fome, sede, fumaça, sono, sufocamento ou veneno, mesmo de origem paranormal. No interlúdio, condições precárias de sono contam como normais.",
      },
      "Fanático por Criaturas": {
        sk: ["Investigação", "Ocultismo"],
        pow: "Conhecimento Oculto",
        desc: "Com pistas suficientes, use Ocultismo para descobrir as características da criatura sem revelar sua identidade ou tipo específico. Ao passar no teste de identificação, receba +2 nos testes contra ela até o fim da missão.",
      },
      Fotógrafo: {
        sk: ["Artes", "Percepção"],
        pow: "Através da Lente",
        desc: "Ao analisar fotos ou observar pela câmera, gaste 2 PE para receber +5 em Investigação, Percepção ou um teste para obter pistas. Desloque-se à metade da velocidade enquanto olha pela lente.",
      },
      "Inventor Paranormal": {
        sk: ["Profissão", "Vontade"],
        pow: "Invenção Paranormal",
        desc: "Escolha um ritual de 1º círculo para um invento de categoria 0 e 1 espaço. Use a ação do ritual (no mínimo padrão) e teste Profissão (engenheiro), DT 15 mais 5 por ativação anterior na missão. Sucesso produz o efeito básico sem custo de PE. Falha emperra o invento. Uma ação de interlúdio o conserta e reinicia a DT. Você pode trocar o ritual no início da missão.",
      },
      Investigador: {
        sk: ["Investigação", "Percepção"],
        pow: "Faro para Pistas",
        desc: "Uma vez por cena, quando procurar pistas, pode gastar 1 PE para receber +5 no teste.",
      },
      "Jovem Místico": {
        sk: ["Ocultismo", "Religião"],
        pow: "A Culpa é das Estrelas",
        desc: "Escolha um número de 1 a 6. No início da cena, você pode gastar 1 PE e rolar 1d6. Se acertar, receba +2 nos testes de perícia até o fim da cena e volte a ter um número da sorte. Se errar, acrescente mais um número na próxima tentativa.",
      },
      "Legista do Turno da Noite": {
        sk: ["Ciências", "Medicina"],
        pow: "Luto Habitual",
        desc: "Sofra metade do dano mental ao presenciar cenas que o mestre considere rotineiras para um legista. Em primeiros socorros ou necropsia, gaste 2 PE para receber +5 em Medicina.",
      },
      Lutador: {
        sk: ["Luta", "Reflexos"],
        pow: "Mão Pesada",
        desc: "Você recebe +2 em rolagens de dano com ataques corpo a corpo.",
      },
      Magnata: {
        sk: ["Diplomacia", "Pilotagem"],
        pow: "Patrocinador da Ordem",
        desc: "Seu limite de crédito é sempre considerado um acima do atual.",
      },
      Mateiro: {
        sk: ["Percepção", "Sobrevivência"],
        pow: "Mapa Celeste",
        desc: "Com o céu visível, você identifica os pontos cardeais e encontra lugares que já visitou. Gaste 2 PE para repetir um teste de Sobrevivência e ficar com o melhor resultado. No interlúdio, sono precário conta como normal.",
      },
      Mercenário: {
        sk: ["Iniciativa", "Intimidação"],
        pow: "Posição de Combate",
        desc: "No primeiro turno de cada cena de ação, 2 PE dão uma ação de movimento extra.",
      },
      Mergulhador: {
        sk: ["Atletismo", "Fortitude"],
        pow: "Fôlego de Nadador",
        desc: "Você ganha 5 PV e pode prender a respiração por um número de rodadas igual ao dobro do Vigor. Se passar em Atletismo para nadar, avance seu deslocamento inteiro.",
      },
      Militar: {
        sk: ["Pontaria", "Tática"],
        pow: "Para Bellum",
        desc: "Você recebe +2 em rolagens de dano com armas de fogo.",
      },
      Motorista: {
        sk: ["Pilotagem", "Reflexos"],
        pow: "Mãos no Volante",
        desc: "Estar em um veículo em movimento não penaliza seus ataques. Enquanto pilota, você pode gastar 2 PE para somar +5 a um teste de Pilotagem ou de resistência.",
      },
      "Nerd Entusiasta": {
        sk: ["Ciências", "Tecnologia"],
        pow: "O Inteligentão",
        desc: "O bônus obtido ao usar a ação de interlúdio Ler aumenta em +1 dado.",
      },
      Operário: {
        sk: ["Fortitude", "Profissão"],
        pow: "Ferramenta de Trabalho",
        desc: "Com aprovação do mestre, escolha uma arma simples ou tática usada como ferramenta na profissão. Você sabe usá-la e recebe +1 no ataque, dano e margem de ameaça.",
      },
      Policial: { sk: ["Percepção", "Pontaria"], pow: "Patrulha", desc: "Você recebe +2 em Defesa." },
      Profetizado: {
        sk: ["Vontade"],
        pow: "Luta ou Fuga",
        desc: "Escolha uma perícia ligada à premonição da sua morte. Você é treinado nela e em Vontade e recebe +2 em Vontade. Quando surge um sinal dessa premonição, você ganha 2 PE temporários até o fim da cena.",
      },
      Psicólogo: {
        sk: ["Intuição", "Profissão"],
        pow: "Terapia",
        desc: "Você pode substituir Diplomacia por Profissão (psicólogo). Uma vez por rodada, se você ou um aliado em alcance curto falhar em uma resistência contra um efeito que causa dano mental, gaste 2 PE para substituir o resultado por um teste de Profissão (psicólogo).",
      },
      Religioso: {
        sk: ["Religião", "Vontade"],
        pow: "Acalentar",
        desc: "Você recebe +5 em testes de Religião para acalmar. Ao acalmar um aliado, ele recupera 1d6 + PRE de Sanidade.",
      },
      "Repórter Investigativo": {
        sk: ["Atualidades", "Investigação"],
        pow: "Encontrar a Verdade",
        desc: "Ao persuadir ou mudar uma atitude, você pode usar Investigação em vez de Diplomacia. Em um teste de Investigação, pode gastar 2 PE para somar +5.",
      },
      "Servidor Público": {
        sk: ["Intuição", "Vontade"],
        pow: "Espírito Cívico",
        desc: "Sempre que faz um teste para prestar ajuda, pode gastar 1 PE para aumentar o bônus concedido em +2.",
      },
      "Teórico da Conspiração": {
        sk: ["Investigação", "Ocultismo"],
        pow: "Eu Já Sabia",
        desc: "Você recebe resistência a dano mental igual ao seu Intelecto.",
      },
      "T.I.": {
        sk: ["Investigação", "Tecnologia"],
        pow: "Motor de Busca",
        desc: "Com internet e a critério do mestre, pague 2 PE para substituir um teste de perícia por Tecnologia.",
      },
      "Trabalhador Rural": {
        sk: ["Adestramento", "Sobrevivência"],
        pow: "Desbravador",
        desc: "Gaste 2 PE para +5 em Adestramento ou Sobrevivência. Independentemente do gasto, ignore a penalidade de deslocamento por terreno difícil.",
      },
      Trambiqueiro: {
        sk: ["Crime", "Enganação"],
        pow: "Impostor",
        desc: "Uma vez por cena, pode gastar 2 PE para substituir um teste de perícia qualquer por Enganação.",
      },
      Universitário: {
        sk: ["Atualidades", "Investigação"],
        pow: "Dedicação",
        desc: "Você recebe +1 PE e, a cada NEX ímpar (15%, 25%...), recebe +1 PE adicional. Seu limite de PE por turno aumenta em +1.",
      },
      Vítima: {
        sk: ["Reflexos", "Vontade"],
        pow: "Cicatrizes Psicológicas",
        desc: "Você recebe +1 de Sanidade para cada 5% de NEX.",
      },
    };
  Object.assign(ve, {
    "Doador de Memórias": {
      sk: ["Vontade", "Intuição"],
      pow: "Lembrança Emprestada",
      desc: "1/cena, após ver um aliado testar uma perícia, 2 PE: +5 no seu próximo teste dela.",
    },
  });
  Object.assign(ve, {
    "Ex-presidiário": {
      sk: ["Crime", "Intimidação"],
      pow: "Casca Grossa",
      desc: "+2 para resistir a intimidação ou ameaças.",
    },
  });
  Object.assign(ve, {
    "Filho de Celebridade": {
      sk: ["Diplomacia"],
      pow: "Nome Conhecido",
      desc: "+5 em testes de Presença para obter favores de quem conhece sua família.",
    },
  });
  Object.assign(ve, {
    Mímico: {
      sk: ["Artes", "Enganação"],
      pow: "Imitação Perfeita",
      desc: "+5 em Enganação para imitar alguém que conhece.",
    },
  });
  Object.assign(ve, {
    "Sobrevivente de Seita": {
      sk: ["Ocultismo", "Vontade"],
      pow: "Trauma Familiar",
      desc: "1/cena, 2 PE: reconhece símbolos e práticas de cultos.",
    },
  });
  Object.assign(ve, {
    "Lutador de Luta Livre": {
      sk: ["Luta", "Enganação"],
      pow: "Aguenta o Tranco",
      desc: "1/cena, 2 PE: reduz 1d8 de um dano corpo a corpo.",
    },
  });
  var Vi = {
      Profetizado:
        "Você teve uma visão da sua própria morte e recebe +2 em Vontade (e +5 contra efeitos de Medo).",
      Motorista:
        "Você não sofre penalidades em testes de Pilotagem por terreno ruim e pode gastar 2 PE para +5.",
      Psicólogo:
        "Você pode usar Profissão (Psicólogo) como Diplomacia para acalmar aliados e remover condições mentais.",
      "Repórter Investigativo":
        "Você pode usar Investigação no lugar de Diplomacia ao persuadir pessoas revelando fatos.",
      Cosplayer:
        "Pode criar disfarces e caracterizações convincentes rapidamente e recebe bônus ao interpretar personagens.",
      Diplomata:
        "Você recebe +2 em Diplomacia e pode gastar 2 PE para substituir um teste de perícia de interação por Diplomacia.",
      Explorador:
        "Ao fazer um teste para resistir a armadilhas, clima, doenças, fome, sede ou terreno difícil, pode gastar 2 PE para receber +5.",
      Fotógrafo:
        "Quando faz testes de Investigação ou Percepção olhando através de uma câmera ou lente, pode gastar 2 PE para receber +5.",
      "Inventor Paranormal":
        "Possui um item paranormal experimental de 1º círculo que pode ativar com testes de Profissão.",
      "Jovem Místico":
        "Escolha um número da sorte (1 a 6); ao rolar esse valor em testes, pode gastar 2 PE para rerrolar ou ganhar bônus.",
      "Legista do Turno da Noite":
        "Você sofre metade do dano mental por cenas de gore/cadáveres e recebe +5 em Medicina para necropsia.",
      Mateiro:
        "Você nunca se perde em ambientes naturais e recebe +5 em Sobrevivência para rastrear e acampar.",
      Mergulhador:
        "Recebe deslocamento de natação igual ao terrestre e pode prender a respiração pelo dobro do tempo normal.",
      "Fanático por Criaturas":
        "Pode usar Ocultismo para identificar criaturas paranormais a partir de pistas e recebe +2 contra suas habilidades.",
    },
    ka = (e) =>
      ve[e]?.custo ??
      ({
        Acadêmico: 2,
        Atleta: 2,
        Diplomata: 2,
        Executivo: 2,
        Explorador: 2,
        Fotógrafo: 2,
        Investigador: 1,
        "Jovem Místico": 1,
        Mateiro: 2,
        "Legista do Turno da Noite": 2,
        Mercenário: 2,
        Motorista: 2,
        Psicólogo: 2,
        "Repórter Investigativo": 2,
        "Servidor Público": 1,
        "T.I.": 2,
        "Trabalhador Rural": 2,
        Trambiqueiro: 2,
        "Doador de Memórias": 2,
        "Sobrevivente de Seita": 2,
        "Lutador de Luta Livre": 2,
      }[e] ||
        0),
    Di = Object.keys(ve),
    Ge = {
      Arqueiro: [
        ["Arquearia", "Proficiência em armas de disparo; +1 dado de dano e soma PRE ao dano."],
        [
          "Sentido de Caça",
          "2 PE, Percepção DT 20: +5 em ataque ou dano (NEX 65: +1 PE, +10, podendo dividir +5 em ataque e +5 em dano; NEX 99: +2 PE, +15). Recarga vira ação livre.",
        ],
        ["Disparo Rápido", "2 PE para um segundo ataque; +1 PE por ataque extra além dele."],
        ["Caçador Letal", "Margem de ameaça aumenta até igualar sua PRE; multiplicador +2."],
      ],
      Enxadrista: [
        ["Peão", "1/cena, 2 PE (ação livre): ação de movimento extra."],
        [
          "En Passant",
          "Aliado em alcance curto sofre investida: reação e 2 PE para atacar; se acertar, interrompe a investida.",
        ],
        ["Roque", "1/cena, troca de lugar com aliado adjacente (ação livre). Usos extras: 3 PE."],
        [
          "Xeque",
          "1/missão, quando um aliado entra na condição morrendo: 8 PE e ação padrão. Um inimigo em alcance curto fica Pasmo por 3 rodadas enquanto você mantiver linha de visão; se você desviar o olhar ou a visão for bloqueada, ele fica Apavorado até o fim da cena.",
        ],
      ],
      Estrategista: [
        [
          "Análise Tática",
          "1/rodada, ação de movimento e 2 PE: você e aliados em alcance médio recebem +2 em ataque contra o alvo até seu próximo turno. NEX 35: 3 PE, +2+INT. NEX 65: 5 PE, +5+INT.",
        ],
        [
          "Antecipação",
          "1/cena, reação e 2 PE: alvo em alcance médio recebe +5 na Defesa ou Esquiva contra um ataque.",
        ],
        [
          "Plano de Combate",
          "1/cena, ação completa e 5 PE: 3 pessoas recebem +5 em ataques e perícias do plano até o fim da cena. Não acumula com bônus maior que +5.",
        ],
        [
          "Xeque-Mate",
          "1/cena, ação completa e 10 PE: aliados recebem +10 em ataque contra um inimigo até o fim da rodada; 1º acerto de cada um +3d10.",
        ],
      ],
      Pirotécnico: [
        [
          "Efeito Surpresa",
          "1/rodada, 2 PE. Clarão (Fort: ofuscado), Estampido (Vontade: desprevenido) ou Fumaça (1 rodada, camuflagem leve aos aliados).",
        ],
        [
          "Combustão Rápida",
          "Efeito Surpresa custa 1 PE. Fagulhas: 3d6 fogo e em chamas (Reflexos metade e evita). Duplo Disparo: 2 efeitos, 1 PE cada.",
        ],
        [
          "Reação em Cadeia",
          "+2 PE: atinge o alvo e inimigos em alcance curto; Fumaça dá camuflagem total; Clarão cega 1 rodada.",
        ],
        [
          "Grand Finale",
          "1/cena, ação padrão e 5 PE, alcance médio: 6d6 fogo + 6d6 Energia (exige afinidade), cegos e atordoados (Fort: metade, sem atordoar). Aliados recebem +5 de Defesa.",
        ],
      ],
      "Atirador Silencioso": [
        [
          "Zona Silenciosa",
          "2 PE para se esconder, +2 Furtividade; atacando alvo desatento na próxima rodada, +1d20. Mirando a rodada toda, +1 dado de dano.",
        ],
        [
          "Silêncio Mortal",
          "1/rodada, furtivo, 4 PE: disparo extra com o movimento; perde furtividade e fica imóvel.",
        ],
        [
          "Sombra Viva",
          "Furtivo, 3 PE: mova-se sem penalidade e troque de esconderijo sem teste; -5 para perceberem você.",
        ],
        [
          "Disparo Fantasma",
          "1/cena, furtivo, ação completa e 8 PE: +2d20, margem +3, multiplicador +1, +6d12 e atordoa (Fort DT 20). -10 para acharem você.",
        ],
      ],
      "Rastreador Noturno": [
        [
          "Rastreador de Tensão",
          "Percepção no lugar de Iniciativa se houver emboscada. 2 PE e ação padrão: localiza um ser oculto em alcance curto (DT limite PE + AGI). Críticos nesses ambientes +4d10.",
        ],
        ["Golpe na Penumbra", "Alvo em penumbra/escuro ou que não percebeu você: +2 ataque, +2d8 dano."],
        [
          "Cerco Silencioso",
          "Ao acertar, 3 PE: alvo Desprevenido contra o próximo ataque aliado e -5 deslocamento.",
        ],
        [
          "Predador do Escuro",
          "No escuro ou em cobertura parcial, ataques à distância exigem teste de Percepção para mirar em você.",
        ],
      ],
      "Aríete de Batalha": [
        ["Carga de Impacto", "Investida ou 6 m em linha reta, 1 PE: +2 ataque, +1d8 dano."],
        ["Romper Linha", "Acerto após mover, 2 PE: empurra 3 m e avança sem ataque de oportunidade."],
        [
          "Aríete Imparável",
          "Empurrar contra obstáculo/inimigo: ambos sofrem 3d8 de dano de impacto; Caído (Fort DT limite PE + FOR).",
        ],
        [
          "Investida Cataclísmica",
          "1/cena, 6 PE: investida de 2x deslocamento, ataca todos no caminho, +4d10.",
        ],
      ],
      Retaliador: [
        [
          "Dor Convertida",
          "Ao sofrer 10+ de um golpe, ganha 1 PR (máx. VIG+2). Ao acertar corpo a corpo, +1d8 por PR gasto. PR some no fim da cena. NEX 40: ganha com 8+ (no PDF, o máximo é VIG).",
        ],
        [
          "Devolução",
          "Sofreu dano corpo a corpo: reação, 2 PE e 1 PR para atacar: +2d6 (até 10), +3d6 (11–24), +4d6 (25+).",
        ],
        [
          "Troca Inevitável",
          "Ao acertar, 3 PR: +3d8; alvo (Fort DT 20) sofre membro quebrado/amputado, -2d20 num atributo e atordoado 2 rodadas. Você fica exausto 1d4 rodadas.",
        ],
        [
          "Kamikaze",
          "Ação de movimento, 10 PE, 5 PR, 1d6 rodadas: -5 Defesa; dano corpo a corpo extra: PV 25–16 +3d8, 15–6 +3d10, 5 ou menos +3d12.",
        ],
      ],
      "Guerreiro de Ringue": [
        [
          "Técnica Rápida",
          "1 PE até o fim da cena: margem +2 (desarmado, leves/ágeis) e +1 reação de defesa.",
        ],
        ["Errou, Tomou", "1/rodada, ao Esquivar de ataque corpo a corpo, 2 PE: contra-ataque com +3."],
        [
          "Velocidade Opressora",
          "1/rodada, ao acertar, 3 PE, Acrobacia contra Reflexos: Costas (desprevenido e +5 no próximo turno) ou Ponto Fraco (+2d8).",
        ],
        [
          "Campeão Invicto",
          "Multiplicador +1 e +1 dado. 1/cena, ação de movimento e 6 PE: Técnica Rápida e Velocidade sem PE; crítico com Errou, Tomou atordoa (Fort DT 20).",
        ],
      ],
      Cartomante: [
        [
          "O Mago",
          "Antes da cena, 1 PE, 1d20 para você/aliado: ímpar, treino numa perícia até o fim da missão; par, +1 atributo na cena.",
        ],
        [
          "O Diabo",
          "1/cena, ação completa e 2 PE: revela falha de um NPC; +5 em Diplomacia, Enganação, Intimidação e Intuição no 1º uso.",
        ],
        ["A Sacerdotisa", "1/cena, 5 PE: passa automaticamente num teste de pista."],
        ["O Louco", "Aprende o ritual Conhecendo o Medo."],
      ],
      Receptáculo: [
        ["Olhos do Diabo", "1/cena, 2 PE e 1 SAN: pergunta ao mestre sobre algo em alcance médio."],
        [
          "Voz do Hospedeiro",
          "Ação padrão e 3 PE, alcance curto, Vontade (DT PRE): -3 Defesa até o fim da próxima cena.",
        ],
        [
          "Corpo Compartilhado",
          "1/rodada, 3 PE: +2d20 em perícia; Vontade DT 15 ou o Diabo controla uma ação.",
        ],
        ["Aquele que Habita", "1/cena, 10 PE e ação completa: presença do Diabo por 3 rodadas."],
      ],
    },
    uo = {
      Combatente: [20, 4, 2, 2, 12, 3, 6, 3, 2],
      Especialista: [16, 3, 3, 3, 16, 4, 8, 4, 7],
      Ocultista: [12, 2, 4, 4, 20, 5, 10, 5, 5],
      Sobrevivente: [8, 2, 2, 1, 8, 2, 6, 2, 1],
      Mundano: [8, 0, 1, 0, 8, 0, 4, 0, 1],
    };
  uo["Sem classe"] = uo.Mundano;
  var xs = {
      Combatente: [
        "Sem Trilha",
        "Aniquilador",
        "Comandante de Campo",
        "Guerreiro",
        "Operações Especiais",
        "Tropa de Choque",
        "Agente Secreto",
        "Caçador",
        "Monstruoso",
        "Rastreador Noturno",
        "Aríete de Batalha",
        "Retaliador",
        "Guerreiro de Ringue",
        "Receptáculo",
      ],
      Especialista: [
        "Sem Trilha",
        "Atirador de Elite",
        "Infiltrador",
        "Médico de Campo",
        "Negociador",
        "Técnico",
        "Bibliotecário",
        "Muambeiro",
        "Perseverante",
        "Arqueiro",
        "Enxadrista",
        "Estrategista",
        "Pirotécnico",
        "Atirador Silencioso",
        "Receptáculo",
      ],
      Ocultista: [
        "Sem Trilha",
        "Conduíte",
        "Flagelador",
        "Graduado",
        "Intuitivo",
        "Lâmina Paranormal",
        "Exorcista",
        "Parapsicólogo",
        "Possuído",
        "Cartomante",
        "Receptáculo",
      ],
      Sobrevivente: ["Sem Trilha (Estágio 1)", "Durão", "Esperto", "Esotérico"],
      Mundano: ["Nenhuma (Mundano)"],
    },
    As = {
      Nenhum: null,
      Recruta: [0, 2, 0, 0, 0],
      Operador: [0, 3, 1, 0, 0],
      "Agente Especial": [0, 3, 2, 1, 0],
      "Oficial de Operações": [0, 3, 3, 2, 1],
      "Agente de Elite": [0, 3, 3, 3, 2],
    },
    To = ["Energia", "Morte", "Sangue", "Conhecimento", "Medo"],
    Sa = ["I", "II", "III", "IV"],
    Ti = [1, 3, 6, 10],
    Be = [10, 40, 65, 99];
  Ge.Aniquilador = [
    [
      "A Favorita",
      "Escolha uma arma favorita (botão Favoritar, na aba Inventário). A categoria dela diminui em 1.",
    ],
    [
      "Técnica Secreta",
      "A categoria da arma favorita diminui em 2. Ao atacar com ela, gaste 2 PE por efeito. Amplo: atinge um alvo adicional adjacente ao principal (acumulativo). Destruidor: +1 no multiplicador de crítico.",
    ],
    [
      "Técnica Sublime",
      "Novas opções na Técnica Secreta. Letal: +2 na margem de ameaça, ou +5 se escolhido duas vezes. Perfurante: ignora 5 pontos de resistência do alvo.",
    ],
    [
      "Máquina de Matar",
      "A categoria da arma favorita diminui em 3; ela ganha +2 na margem de ameaça e +1 dado de dano.",
    ],
  ];
  Object.assign(Ge, {
    "Comandante de Campo": [
      ["Inspirar Confiança", "Reação, 2 PE: um aliado em alcance curto refaz um teste recém-realizado."],
      [
        "Estrategista",
        "Ação padrão, 1 PE por aliado (limite: INT): no próximo turno, eles ganham uma ação de movimento adicional.",
      ],
      [
        "Brecha na Guarda",
        "1/rodada, quando um aliado causa dano em inimigo em alcance curto: reação e 2 PE para você ou outro aliado em alcance curto atacá-lo. Inspirar Confiança e Estrategista passam a alcance médio.",
      ],
      [
        "Oficial Comandante",
        "Ação padrão, 5 PE: cada aliado visível em alcance médio ganha uma ação padrão adicional no próximo turno.",
      ],
    ],
    Guerreiro: [
      ["Técnica Letal", "+2 na margem de ameaça de ataques corpo a corpo."],
      ["Revidar", "Ao bloquear um ataque: reação e 2 PE para atacar corpo a corpo o inimigo que o atingiu."],
      [
        "Força Opressora",
        "Ao acertar corpo a corpo: 1 PE para derrubar ou empurrar como ação livre. Empurrar: +5 no teste a cada 10 de dano causado. Se derrubar, +1 PE para um ataque adicional no alvo caído.",
      ],
      ["Potência Máxima", "Dobra os bônus numéricos do Ataque Especial com armas corpo a corpo."],
    ],
    "Operações Especiais": [
      ["Iniciativa Aprimorada", "+5 em Iniciativa e uma ação de movimento adicional na primeira rodada."],
      ["Ataque Extra", "1/rodada, ao atacar: 2 PE para fazer outro ataque."],
      ["Surto de Adrenalina", "1/rodada: 5 PE para uma ação padrão ou de movimento adicional."],
      ["Sempre Alerta", "Uma ação padrão adicional no início de cada cena de combate."],
    ],
    "Tropa de Choque": [
      ["Casca Grossa", "+1 PV para cada 5% de NEX. Ao bloquear, some seu Vigor à resistência a dano."],
      [
        "Cai Dentro",
        "Quando um inimigo em alcance curto ataca um aliado: reação e 1 PE. Se falhar em Vontade (DT Vigor), ele ataca você, se puder alcançá-lo.",
      ],
      [
        "Duro de Matar",
        "Reação, 2 PE: reduz à metade um dano não paranormal. Em NEX 85%, vale também para dano paranormal.",
      ],
      [
        "Inquebrável",
        "Machucado: +5 Defesa e resistência a dano 5. Morrendo: ainda pode agir (regras de morte normais).",
      ],
    ],
    "Atirador de Elite": [
      ["Mira de Elite", "Proficiência com armas de fogo de balas longas; some INT ao dano delas."],
      [
        "Disparo Letal",
        "Ao Mirar: 1 PE para +2 na margem de ameaça do próximo ataque, até o fim do próximo turno.",
      ],
      [
        "Disparo Impactante",
        "Com arma de fogo de calibre grosso: 2 PE para derrubar, desarmar, empurrar ou quebrar à distância.",
      ],
      ["Atirar para Matar", "Acerto crítico com arma de fogo causa o dano máximo, sem rolar."],
    ],
    Infiltrador: [
      [
        "Ataque Furtivo",
        "1/rodada, contra alvo desprevenido (corpo a corpo ou em alcance curto) ou flanqueado: 1 PE para +1d6 de dano (+2d6 em NEX 40%, +3d6 em 65%, +4d6 em 99%).",
      ],
      ["Gatuno", "+5 em Atletismo e Crime; esconde-se com deslocamento normal, sem penalidade."],
      [
        "Assassinar",
        "Movimento, 3 PE: analise um alvo em alcance curto. Até o fim do próximo turno, o primeiro Ataque Furtivo que causar dano dobra os dados extras; Fortitude evita ficar inconsciente ou morrendo (à sua escolha).",
      ],
      [
        "Sombra Fugaz",
        "3 PE: ignora a penalidade de –3d20 em Furtividade após atacar ou agir de forma chamativa.",
      ],
    ],
    "Médico de Campo": [
      [
        "Paramédico",
        "Requer treino em Medicina e kit (vale para toda a trilha). Ação padrão, 2 PE: cura 2d10 PV de você ou aliado adjacente. Em NEX 40%, 65% e 99%, +1d10 opcional por +1 PE cada.",
      ],
      [
        "Equipe de Trauma",
        "Ação padrão, 2 PE: remove uma condição negativa de aliado adjacente (exceto Morrendo).",
      ],
      [
        "Resgate",
        "1/rodada: vá como ação livre até aliado machucado ou morrendo em alcance curto. Ao curá-lo ou remover condição, ambos ganham +5 Defesa até o próximo turno. Carregar personagens ocupa metade dos espaços.",
      ],
      [
        "Reanimação",
        "1/cena, ação completa, 10 PE: revive quem morreu nesta cena (exceto por dano massivo).",
      ],
    ],
    Negociador: [
      [
        "Eloquência",
        "Ação completa, 1 PE por alvo em alcance curto: Diplomacia, Enganação ou Intimidação contra Vontade. Fascina enquanto mantiver concentração (ação padrão por rodada). Hostis: +5 e novo teste a cada rodada. Quem resiste fica imune por um dia.",
      ],
      [
        "Discurso Motivador",
        "Ação padrão, 4 PE: você e aliados em alcance curto ganham +1d20 em perícias até o fim da cena (NEX 65%: 8 PE para +2d20).",
      ],
      ["Eu Conheço um Cara", "1/missão: peça um favor à sua rede de contatos (o mestre decide)."],
      [
        "Truque de Mestre",
        "5 PE: copia uma habilidade que viu um aliado usar na cena, ignorando pré-requisitos, mas pagando os custos dela.",
      ],
    ],
    Técnico: [
      ["Inventário Otimizado", "Some INT à Força para calcular a capacidade de carga."],
      [
        "Remendão",
        "Ação completa, 1 PE: remove Quebrado de equipamento adjacente até o fim da cena. Equipamentos gerais têm categoria reduzida em I.",
      ],
      [
        "Improvisar",
        "Ação completa, 2 PE + 2 por categoria: cria um equipamento geral que dura até o fim da cena.",
      ],
      [
        "Preparado para Tudo",
        "Movimento, 3 PE por categoria: você já tinha o item guardado (exceto armas). Segue as regras de inventário.",
      ],
    ],
    Conduíte: [
      ["Ampliar Ritual", "+2 PE ao conjurar: alcance uma categoria maior ou área dobrada."],
      ["Acelerar Ritual", "1/rodada: +4 PE para conjurar como ação livre."],
      [
        "Anular Ritual",
        "Se for alvo de um ritual: gaste PE igual ao custo pago e vença um teste oposto de Ocultismo para cancelá-lo.",
      ],
      ["Canalizar o Medo", "Você aprende o ritual Canalizar o Medo."],
    ],
    Flagelador: [
      ["Poder do Flagelo", "Pague o custo de rituais com PV (2 PV por PE). Esses PV só voltam com descanso."],
      ["Abraçar a Dor", "Reação, 2 PE: reduz à metade um dano não paranormal."],
      ["Absorver Agonia", "Ao levar inimigos a 0 PV com um ritual, ganhe PE temporários iguais ao círculo."],
      ["Medo Tangível", "Você aprende o ritual Medo Tangível."],
    ],
    Graduado: [
      [
        "Saber Ampliado",
        "Aprenda um ritual extra de 1º círculo e outro a cada novo círculo (não contam no limite).",
      ],
      [
        "Grimório Ritualístico",
        "Aprenda rituais extras de 1º ou 2º círculo iguais ao INT, mais um a cada novo círculo. Para usá-los, empunhe o grimório e gaste uma ação completa.",
      ],
      ["Rituais Eficientes", "+5 na DT para resistir aos seus rituais."],
      ["Conhecendo o Medo", "Você aprende o ritual Conhecendo o Medo."],
    ],
    Intuitivo: [
      ["Mente Sã", "+5 em testes de resistência contra efeitos paranormais."],
      ["Presença Poderosa", "Some PRE ao limite de PE por turno, só para rituais."],
      [
        "Inabalável",
        "Resistência a dano mental e paranormal 10. Contra efeito paranormal, passando em Vontade que reduziria o dano à metade, não sofre dano.",
      ],
      ["Presença do Medo", "Você aprende o ritual Presença do Medo."],
    ],
    "Lâmina Paranormal": [
      [
        "Lâmina Maldita",
        "Aprenda Amaldiçoar Arma (se já conhece, custa 1 PE a menos). Ao conjurá-lo, pode atacar com a arma usando Ocultismo.",
      ],
      [
        "Gladiador Paranormal",
        "Cada acerto corpo a corpo dá 2 PE temporários (máximo: seu limite de PE; somem no fim da cena).",
      ],
      [
        "Conjuração Marcial",
        "1/rodada, ao conjurar ritual de ação padrão: 2 PE para um ataque corpo a corpo como ação livre.",
      ],
      ["Lâmina do Medo", "Você aprende o ritual Lâmina do Medo."],
    ],
  });
  Object.assign(Ge, {
    "Agente Secreto": [
      [
        "Carteirada",
        "Escolha Diplomacia ou Enganação: você recebe treinamento nela ou, se já for treinado, +2. No início de cada missão você recebe documentos que fornecem privilégios jurídicos especiais (identidade verdadeira ou não; individuais ou para a equipe, conforme a missão). Os benefícios ficam a critério do mestre, mas em geral incluem acesso a locais restritos ou proibidos, permissão para portar armas de fogo e autoridade para assumir a jurisdição de investigações da polícia. Pessoas comuns não percebem que os documentos são falsos, mas agências de segurança ou veteranos em Crime podem desconfiar. Contam como itens operacionais que não ocupam espaço, mas cuidado para não perdê-los em locais onde novos não podem ser fornecidos.",
      ],
      [
        "O Sorriso",
        "+2 em Diplomacia e Enganação. Quando falha em um teste de uma dessas perícias, pode gastar 2 PE para repetir a rolagem (apenas uma vez por teste), mas deve aceitar o novo resultado, mesmo que pior. Uma vez por cena, pode fazer um teste de Diplomacia para acalmar a si mesmo.",
      ],
      [
        "Método Investigativo",
        'A urgência de qualquer cena de investigação em que você esteja presente aumenta em 1 rodada. Quando o mestre faz uma rolagem na tabela de eventos de investigação, você pode gastar 2 PE para transformar o resultado em "sem evento". Pode usar este efeito mais de uma vez na mesma cena, mas cada uso adicional custa +2 PE.',
      ],
      [
        "Multifacetado",
        "Uma vez por cena, pode gastar 5 pontos de Sanidade para receber todas as habilidades de até NEX 65% de uma trilha de combatente ou especialista à sua escolha (deve cumprir os pré-requisitos). Pode usar essas habilidades até o fim da cena, mas não pode escolher a mesma trilha mais de uma vez na mesma missão. Os pontos de Sanidade gastos só podem ser recuperados ao fim da missão.",
      ],
    ],
    Caçador: [
      [
        "Rastrear o Paranormal",
        "Você recebe treinamento em Sobrevivência ou, se já for treinado, +2 nela. Além disso, pode usar essa perícia no lugar de Ocultismo para identificar criaturas e no lugar de Investigação e Percepção para perceber e encontrar rastros, pistas e criaturas que tenham traços paranormais.",
      ],
      [
        "Estudar Fraquezas",
        "Você pode gastar uma ação de interlúdio estudando as fraquezas de um ser específico (criatura paranormal, membro de culto etc.). Para isso, precisa de uma pista diretamente ligada ao ser, como parte do corpo ou de suas vestes. Ao fim dos estudos, recebe uma informação útil sobre o ser (uma característica relevante ou um hábito). Além disso, para cada pista você recebe +1 em testes de perícia contra a criatura até o fim da missão. Cada pista fornece apenas uma informação e, a critério do mestre, informações diferentes podem exigir pistas específicas.",
      ],
      [
        "Atacar das Sombras",
        "Você não sofre a penalidade de -1d20 em Furtividade por se mover ao seu deslocamento normal e, se estiver usando uma arma que não faça barulho (como faca ou arco), a penalidade por atacar na mesma rodada é reduzida para -1d20. Além disso, sua visibilidade inicial em cenas de furtividade é sempre 1 ponto abaixo da inicial (podendo ser negativa).",
      ],
      [
        "Estudar a Presa",
        'Quando usa Estudar Fraquezas contra uma criatura paranormal ou um cultista, pode transformar o tipo desse ser em sua "presa". Contra seres desse tipo você recebe +1d20 em testes de perícia, +1 na margem de ameaça e no multiplicador de crítico e resistência a dano 5. Você só pode ter um tipo de ser como presa por vez.',
      ],
    ],
    Monstruoso: [
      [
        "Ser Amaldiçoado",
        `Você se torna treinado em Ocultismo (se já for treinado, recebe +2). Escolha um elemento: Sangue, Morte, Conhecimento ou Energia. Uma vez por dia, precisa executar uma etapa ritualística do elemento (Sangue: beber sangue humano; Morte: inalar cinzas de mortos; Conhecimento: tatuar palavras que causam medo; Energia: receber choques de cabos elétricos). Se fizer isso, até o fim do dia recebe os efeitos abaixo; caso contrário, sofre fome e sede nesse dia. Se adquirir afinidade com um elemento, deverá escolher aquele selecionado para esta habilidade.
• SANGUE: presas protuberantes e olhos vermelhos. Resistência a balístico e Sangue 5, faro e, ao fazer um contra-ataque bem-sucedido, soma Vigor na rolagem de dano; sofre -1d20 em Ciências e Intuição.
• MORTE: pálido, metabolismo lento. Resistência a perfuração e Morte 5, imunidade a fadiga e soma Força ao total de PV; sofre -1d20 em Diplomacia e Enganação.
• CONHECIMENTO: olhos banhados em dourado. Resistência a balístico e Conhecimento 5, visão no escuro e soma Intelecto na Defesa; sofre -1d20 em Atletismo e Acrobacia.
• ENERGIA: cicatrizes de queimaduras elétricas. Resistência a corte, eletricidade, fogo e Energia 5 e soma Agilidade na RD recebida por um bloqueio bem-sucedido; sofre -1d20 em Investigação e Percepção.
Especial: esta trilha usa a "Progressão de NEX" (Nível de Experiência e Nível de Exposição), mesmo que a regra não esteja em uso. Recebe as alterações apropriadas ao seu NEX e, se a regra de Nível de Experiência estiver em uso, recebe o dobro de NEX sempre que se expõe ao paranormal.`,
      ],
      [
        "Ser Macabro",
        `A resistência a dano da etapa ritualística aumenta para 10 e a penalidade em perícias aumenta para -2d20. Ao executar a etapa ritualística, recebe também:
• SANGUE: pode usar Força para calcular seus pontos de esforço (em vez de Presença). Além disso, com uma ação de movimento e 1 ou mais PE (limitado por Força), recupera 1d8 PV por PE gasto.
• MORTE: +1d20 em Intimidação e pode usar Vigor para calcular seus pontos de esforço. Além disso, só morre se iniciar quatro turnos morrendo na mesma cena (e não apenas três) e não precisa mais comer ou beber para viver, mas ainda sofre da fome paranormal causada por essa trilha.
• CONHECIMENTO: Intelecto +1. Pode usar Intelecto como atributo-chave para Enganação e para calcular seus pontos de esforço (em vez de Presença).
• ENERGIA: pode usar Agilidade como atributo-chave para calcular seus pontos de esforço (em vez de Presença). Além disso, ao acertar um ataque corpo a corpo, pode gastar 1 ou mais PE (limitado por Agilidade); o ataque causa +1d6 de dano de Energia por PE gasto.`,
      ],
      [
        "Ser Assustador",
        `A resistência a dano da etapa ritualística aumenta para 15, mas sua Presença é reduzida permanentemente em 1. Ao executar a etapa ritualística, recebe também:
• SANGUE: 50% de chance de ignorar o dano adicional de um acerto crítico ou ataque furtivo. Recebe uma arma natural de mordida (1d8, crítico x2, perfuração). Uma vez por rodada, ao usar agredir para atacar com outra arma, pode gastar 1 PE para fazer um ataque corpo a corpo extra com a mordida.
• MORTE: no início de cada turno em que estiver morrendo, pode fazer um teste de Vigor (DT 15); se passar, encerra a condição morrendo e acorda com 1 PV. Além disso, sempre que faz um acerto crítico em combate ou reduz um inimigo a 0 PV, recupera 2 PE.
• CONHECIMENTO: pode deixar de ser treinado em uma de suas perícias para receber um número de dados de bônus igual ao seu Intelecto. Até o fim da cena, sempre que fizer um teste, pode gastar um desses dados para receber +1d20 nesse teste. Recupera todas as perícias treinadas perdidas dessa forma ao final do próximo interlúdio.
• ENERGIA: sua resistência a dano passa a se aplicar também a dano químico. Além disso, pode extrair energia de fontes elétricas: ação de movimento e tocar a fonte. Recupera PE conforme a fonte: 1d4 (dispositivo portátil), 2d4 (dispositivo grande, moto ou carro elétrico) ou 4d4 (fonte do tamanho de uma casa). Isso descarrega completamente a fonte e sobrecarrega seus circuitos, que ficam incapazes de transmitir energia.
Transformação (NEX 75%): o personagem se torna permanentemente perturbado. Suas ações não são mais aceitas pela Ordem, que passa a bani-lo e potencialmente caçá-lo. Ele ainda pode auxiliar antigos colegas, mas perde todo o suporte da Ordem, incluindo equipamentos (começa cada missão com equipamento de uma patente um nível abaixo da sua, conseguido por conta própria).`,
      ],
      [
        "Ser Aterrorizante",
        `Os efeitos por executar a etapa ritualística se tornam permanentes (mas você ainda precisa executá-la para evitar fome e sede) e você passa a ser considerado uma criatura paranormal para efeitos de habilidades e itens. A resistência a dano dessa trilha aumenta para 20 e você recebe também:
• SANGUE: Intelecto -1 e Força +1. Sempre que causa dano com a mordida, recupera 5 PV (também multiplicado em acerto crítico). Aprende o ritual Forma Monstruosa. Sempre que sofre dano, faça um teste de Vontade (DT 10 + dano sofrido); se falhar e não estiver sob Forma Monstruosa, sua próxima ação padrão deve ser conjurar esse ritual (se não puder, perde a ação).
• MORTE: Presença -1 e Vigor +1. Imunidade a dano de Morte e imortalidade: se morrer, volta à vida no dia seguinte, "restaurado" pelo Lodo. Se for reduzido a 0 PV por dano de fogo ou Energia, o Lodo é destruído e você não retorna. Aprende o ritual Fim Inevitável.
• CONHECIMENTO: Presença -1 e Intelecto +1. Recebe Percepção às Cegas e aprende um ritual de Conhecimento de 4º círculo à escolha. Sempre que conjura esse ritual, perde a memória de tudo que viveu desde o início da cena.
• ENERGIA: Força -1 e Agilidade +1. Pode pairar a 1,5 m do chão com deslocamento 12 m (ignora terreno difícil e é imune a dano por queda), passa por qualquer espaço por onde uma criatura Minúscula passaria e é imune a paralisia de origem física (agarrado, enredado). Aprende o ritual Deflagração de Energia. Não se beneficia mais de itens vestidos e só manipula objetos com a mente, um por vez, e apenas objetos que poderia manipular com as duas mãos.
Transformação (NEX 99%): sua mente e corpo estão no limiar de serem consumidos pelo Outro Lado. Sua Sanidade é reduzida a 1. Sempre que ficar enlouquecendo, em vez de sofrer um efeito de insanidade, fica confuso (a condição se encerra normalmente ou quando não estiver mais enlouquecendo). Se enlouquecer com NEX 99%, torna-se permanentemente uma criatura do Outro Lado. Com a regra opcional Jogando sem Sanidade, considere que o personagem está sempre perturbado e fica enlouquecendo (e confuso) sempre que perde 1 ponto de determinação por qualquer efeito (exceto custos de habilidades e itens).`,
      ],
    ],
  });
  Object.assign(Ge, {
    Bibliotecário: [
      [
        "Conhecimento Prático",
        "Você pode se lembrar de muitas informações úteis de suas leituras. Quando faz um teste de perícia (exceto Luta e Pontaria), pode gastar 2 PE para mudar o atributo-base da perícia para Int. Se possuir o poder Conhecimento Aplicado, em vez disso seu custo é reduzido em -1 PE.",
      ],
      [
        "Leitor Contumaz",
        "Você consome livros de forma obstinada. Cada dado de bônus que você recebe pela ação de interlúdio ler aumenta para 1d8 e você pode aplicar esse bônus em testes de qualquer perícia. Além disso, quando usa este bônus em um teste, pode gastar 2 PE para aumentá-lo em +1 dado (de 1d8 para 2d8).",
      ],
      [
        "Rato de Biblioteca",
        "Acostumado com bibliotecas, você sabe como extrair informações de qualquer lugar repleto de livros. Se estiver em um ambiente com muitos livros (como uma livraria, uma biblioteca ou um antiquário), pode gastar alguns minutos (ou, se estiver em uma cena de investigação, uma rodada) para receber os benefícios de uma ação de interlúdio à sua escolha entre ler e revisar caso. Você só pode usar essa habilidade uma vez por cena.",
      ],
      [
        "A Força do Saber",
        "Tanto tempo passado entre livros e textos fortaleceu sua mente. Seu Intelecto aumenta em +1 e você soma o valor desse atributo em seu total de PE. Além disso, escolha uma perícia qualquer. Você troca o atributo-base dessa perícia para Intelecto.",
      ],
    ],
    Perseverante: [
      [
        "Soluções Improvisadas",
        "Você é um sobrevivente nato. Quando as coisas dão errado, consegue pensar em alguma solução inusitada. Você pode gastar 2 PE para rolar novamente 1 dos dados de um teste recém-realizado (apenas uma vez por teste) e ficar com o melhor resultado entre as duas rolagens.",
      ],
      [
        "Fuga Obstinada",
        "Seu instinto de sobrevivência lhe impulsiona a desprender as mais desesperadas fugas. Você recebe +1d20 em testes de perícia para fugir de um inimigo (seja em uma perseguição ou não). Além disso, em cenas de perseguição, se você for a presa, pode acumular até 4 falhas antes de ser pego.",
      ],
      [
        "Determinação Inquestionável",
        "Nos momentos mais sombrios, você consegue encontrar em seu interior a força para perseverar. Uma vez por cena, você pode gastar 5 PE e uma ação padrão para remover uma condição de medo, mental ou de paralisia que esteja lhe afligindo. A critério do mestre, certas condições, como paralisia causada por uma doença, não podem ser removidas por essa habilidade.",
      ],
      [
        "Só Mais um Passo...",
        "Você não chegou até aqui para morrer, e fará qualquer coisa para escapar com vida. Uma vez por rodada, quando sofre dano que reduziria seus PV a 0, você pode gastar 5 PE para, em vez disso, ficar com 1 PV. Esta habilidade não funciona contra dano massivo.",
      ],
    ],
    Muambeiro: [
      [
        "Mascate",
        "Você aprendeu um ofício útil e desenvolveu métodos para ter sempre à mão o que precisa para praticá-lo. Você recebe treinamento em uma Profissão à sua escolha entre armeiro, engenheiro ou químico, e recebe +5 em sua capacidade de carga. Além disso, quando fabrica um item improvisado a DT é reduzida em -10 (em vez de -5).",
      ],
      [
        "Fabricação Própria",
        "Você desenvolveu suas próprias técnicas para fabricar equipamentos rapidamente. Você leva apenas metade do tempo para fabricar itens mundanos. Ou seja, com uma ação de manutenção pode fabricar duas munições, explosivos e demais consumíveis, e precisa de apenas uma ação de manutenção para armas, proteções e demais equipamentos gerais (itens modificados ou paranormais não são afetados por esta habilidade).",
      ],
      [
        "Laboratório de Campo",
        "Sua habilidade em reparar e fabricar itens permite que você lide com a complexidade de dispositivos paranormais. Você recebe treinamento em uma Profissão à sua escolha entre armeiro, engenheiro ou químico ou, se já for treinado em uma dessas perícias, recebe +5 nela. Além disso, você pode usar fabricação em campo para fabricar e consertar itens paranormais (fabricar um item paranormal exige três ações de interlúdio que não precisam ser consecutivas).",
      ],
      [
        "Achado Conveniente",
        'Entre protótipos e itens encontrados durante a missão, sua mochila sempre pode ter a ferramenta certa para a ocasião. Você pode gastar uma ação completa e 5 PE para "produzir" um item de até categoria III (exceto itens paranormais). O item pode ser um protótipo em que você estava trabalhando, um item encontrado anteriormente na missão ou qualquer outra justificativa aprovada pelo mestre. O item permanece em funcionamento até o fim da cena, quando então deixa de funcionar permanentemente (fica sem energia ou munição, uma peça fundamental se gasta ou quebra etc).',
      ],
    ],
  });
  Object.assign(Ge, {
    Exorcista: [
      [
        "Revelação do Mal",
        "Qualquer que seja sua fé, seus estudos teológicos o prepararam para perceber os sinais do paranormal. Você recebe treinamento em Religião ou, se já for treinado nesta perícia, recebe +2 nela. Além disso, pode usar essa perícia no lugar de Investigação e Percepção para notar e encontrar seres, rastros ou pistas que tenham traços paranormais e no lugar de Ocultismo.",
      ],
      [
        "Poder da Fé",
        "Sua fé e o estudo de suas doutrinas religiosas alimentam suas defesas mentais e espirituais. Você se torna veterano em Religião ou, se já for veterano, recebe +1d20 nessa perícia. Quando falha em um teste de resistência, você pode gastar 2 PE para repetir o teste usando Religião, mas deve aceitar o resultado da segunda rolagem, mesmo que seja menor que a primeira.",
      ],
      [
        "Pararreligiosidade",
        "Você conjura rituais com uma intensidade tão fervorosa que potencializa seus efeitos. Quando conjura um ritual, você pode gastar +2 PE para adicionar a ele um efeito equivalente ao de um catalisador ritualístico à sua escolha.",
      ],
      [
        "Chagas da Resistência",
        "Por meio de sua fé, sua mente consegue extrair forças de seu corpo para suportar qualquer agressão. Quando sua Sanidade é reduzida a 0, você pode gastar 10 PV para, em vez disso, ficar com SAN 1.",
      ],
    ],
    Possuído: [
      [
        "Poder Não Desejado",
        "Você sente o paranormal tomando forma em seu interior. Ele oferece um poder assustador, mas ao mesmo tempo exige que você siga o caminho que ele escolheu. Sempre que receber um novo poder de ocultista, em vez disso você recebe o poder Transcender. Entretanto, você possui uma reserva paranormal alimentada pela presença em seu interior. Essa reserva é representada por pontos de possessão (PP); seu total de PP é igual a 3, mais 2 pontos para cada poder Transcender que possui. O limite de PP que você pode gastar por turno é igual à sua Presença; para cada PP gasto, você recupera 10 PV ou 2 PE. Você recupera 1 PP a cada ação de interlúdio dormir.",
      ],
      [
        "As Sombras Dentro de Mim",
        "Cada vez mais a Entidade cresce dentro de você, tomando seus músculos e guiando seus movimentos. Sua recuperação de PP aumenta para 2 por ação dormir. Além disso, você pode gastar 2 PE para permitir que sua Entidade controle temporariamente seus músculos. Você assume uma postura desnatural que permite movimentos bizarros e silenciosos; você recebe +1d20 em Acrobacia, Atletismo e Furtividade por uma rodada e, se estiver em uma cena de furtividade, nesta rodada o aumento em sua visibilidade por qualquer ação é reduzido em -1.",
      ],
      [
        "Ele Me Ensina",
        "Mais do que apenas uma força, o paranormal lentamente se torna uma voz, sussurrando segredos em sua mente. Escolha entre transcender ou receber o primeiro poder de uma trilha de ocultista que não a sua. Você precisa atender os pré-requisitos do poder.",
      ],
      [
        "Tornamo-nos Um",
        `Desabrochando em seu interior, o paranormal se manifesta como uma dádiva poderosa. Baseado no elemento com que tem afinidade, você recebe um dos poderes a seguir.
• Presente da Obsessão (Sangue): uma vez por rodada, você pode gastar 6 PE para recuperar 50 PV. Quando faz isso, até o início do seu próximo turno, os bônus por treinamento em suas perícias baseadas em Força e Vigor, e em Intimidação, mudam para +35. As demais perícias baseadas em Presença mudam para -10. Você pode ativar esse poder mesmo inconsciente.
• Presente do Tempo (Morte): uma vez por rodada, você pode gastar 6 PE para receber um turno adicional na última contagem de iniciativa da rodada. Você pode ativar essa habilidade mesmo inconsciente.
• Presente do Saber (Conhecimento): uma vez por cena, você pode gastar 6 PE para reescrever uma fração de seu próprio ser. Você recebe um poder qualquer até o fim da cena. Você deve cumprir os pré-requisitos do poder escolhido, e não pode escolher poderes de trilha de NEX 99%. A cada vez que usa este poder, você deve fazer um teste de Vontade (DT 15 + 5 para cada vez que usou este poder na mesma missão). Se falhar, perde 1d6 pontos de Sanidade para cada vez que usou esse poder nesta missão.
• Presente do Espaço (Energia): uma vez por rodada, você pode gastar 6 PE para se teletransportar para outro ponto em alcance médio. Você não precisa conhecer o local para onde vai nem precisa vê-lo, mas se teletransportar-se para um espaço ocupado vai ser arremessado para o espaço disponível mais próximo.`,
      ],
    ],
    Parapsicólogo: [
      [
        "Terapia",
        "Especial: para escolher esta trilha, você precisa ser treinado em Profissão (psicólogo). Por meio de seus estudos parapsicológicos, você começa a compreender os efeitos do paranormal sobre a mente humana. Você pode usar Profissão (psicólogo) como Diplomacia. Além disso, uma vez por rodada, quando você ou um aliado em alcance curto falha em um teste de resistência contra um efeito que causa dano mental, você pode gastar 2 PE para fazer um teste de Profissão (psicólogo) e usar o resultado desse teste no lugar do teste de resistência falho. Se já possuir esta habilidade, em vez disso seu custo é reduzido em -1 PE e você recebe +2 em Profissão (psicólogo).",
      ],
      [
        "Palavras-chave",
        'Combinando psicologia e estudos do Outro Lado, você desenvolveu técnicas e sabe o que dizer para restaurar a sanidade de seus pacientes. Quando passa em um teste de perícia para acalmar, você pode gastar uma quantidade de pontos de esforço até seu limite de PE. Para cada 1 PE gasto desta forma, a pessoa que está sendo tratada recupera 1 ponto de Sanidade (ou 1 PE, se estiver usando a regra "Jogando sem Sanidade").',
      ],
      [
        "Reprogramação Mental",
        "Ignorando os avisos de cautela de seus parceiros, você descobriu como hipnotizar e manipular a mente humana para reprogramar suas capacidades. Você pode gastar 5 PE e uma ação de interlúdio para manipular o cérebro de outra pessoa voluntária em alcance curto (essa pessoa também gasta sua ação de interlúdio). Até o próximo interlúdio, a pessoa recebe, à escolha dela, um poder geral, um poder da própria classe ou o primeiro poder de uma trilha que não a dela, acreditando que isso sempre fez parte de sua vida. A pessoa precisa cumprir os pré-requisitos do poder escolhido.",
      ],
      [
        "A Sanidade Está Lá Fora",
        "Graças aos seus estudos, a capacidade de curar a mente humana de (quase) todas as mazelas está ao seu alcance. Você pode gastar uma ação de movimento e 5 PE para remover todas as condições de medo ou mentais de uma pessoa adjacente (incluindo você mesmo).",
      ],
    ],
  });
  return { Ca, Ie, pa, qa, lo, mo, Ze, Do, ve, Vi, ka, Di, Ge, uo, xs, As, To, Sa, Ti, Be };
}
