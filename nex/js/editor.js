var EditorNex = (() => {
  var w = Object.defineProperty;
  var oe = Object.getOwnPropertyDescriptor;
  var re = Object.getOwnPropertyNames;
  var se = Object.prototype.hasOwnProperty;
  var ie = (r, i) => {
      for (var e in i) w(r, e, { get: i[e], enumerable: !0 });
    },
    te = (r, i, e, d) => {
      if ((i && typeof i == "object") || typeof i == "function")
        for (let a of re(i))
          !se.call(r, a) &&
            a !== e &&
            w(r, a, { get: () => i[a], enumerable: !(d = oe(i, a)) || d.enumerable });
      return r;
    };
  var de = (r) => te(w({}, "__esModule", { value: !0 }), r);
  var ce = {};
  ie(ce, { abrir: () => ne });
  var y = {
    Combatente: [
      {
        n: "Ataque Especial",
        desc: "Ao realizar um ataque, gaste PE para receber b\xF4nus no teste de ataque ou na rolagem de dano. A cada +5, escolha se aplica essa parcela ao ataque ou ao dano. Por exemplo, +10 permite somar +5 a cada um.",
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
        n: "Ecl\xE9tico",
        desc: "Ao testar uma per\xEDcia em que n\xE3o \xE9 treinado, voc\xEA pode gastar 2 PE para ser considerado treinado apenas nesse teste.",
        pe: [2],
        lbl: ["treinado"],
        eclet: !0,
      },
      {
        n: "Perito",
        desc: "Escolha duas per\xEDcias em que \xE9 treinado (exceto Luta e Pontaria). Ao testar uma delas, voc\xEA pode gastar 2 PE para somar 1d6 ao resultado. Em NEX mais alto, pode escolher um dado maior pelo custo indicado.",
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
        desc: "Aprimora Ecl\xE9tico: pelo custo adicional, voc\xEA recebe os benef\xEDcios de grau de treinamento superior na per\xEDcia.",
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
        desc: "Voc\xEA foi marcado pelo Outro Lado e pode conjurar rituais. Come\xE7a com tr\xEAs rituais de 1\xBA c\xEDrculo e, a cada avan\xE7o de NEX, aprende um ritual de qualquer c\xEDrculo que j\xE1 possa lan\xE7ar (esses n\xE3o contam no limite de rituais conhecidos). O custo em PE depende do ritual.",
        tiers: [
          [5, "1\xBA c\xEDrculo"],
          [25, "2\xBA c\xEDrculo"],
          [55, "3\xBA c\xEDrculo"],
          [85, "4\xBA c\xEDrculo"],
        ],
        rituais: !0,
      },
    ],
  };
  for (let [r, i] of Object.entries({ Combatente: 2, Especialista: 5, Ocultista: 3 }))
    y[r].push(
      {
        n: "Aumento de Atributo",
        min: 20,
        desc: "Em NEX 20%, 50%, 80% e 95%, aumente um atributo em 1, at\xE9 o limite de 5. Registre a escolha na aba Agente.",
      },
      {
        n: "Grau de Treinamento",
        min: 35,
        desc:
          "Em NEX 35% e 70%, aumente em um grau o treinamento de " +
          i +
          " + INT per\xEDcias j\xE1 treinadas. Ajuste as escolhas na aba Per\xEDcias.",
      },
      {
        n: "Versatilidade",
        min: 50,
        desc: "Em NEX 50%, escolha um poder da sua classe ou a primeira habilidade de outra trilha da mesma classe.",
      },
    );
  var H = [
      "Artista Marcial",
      "Ataques desarmados causam 1d6 de dano, podem ser letais e contam como armas \xE1geis. O dano sobe para 1d8 no NEX 35% e 1d10 no NEX 70%.",
      0,
      {},
    ],
    U = [
      "Transcender",
      "Escolha um poder paranormal e receba esse poder. Ao escolher esta op\xE7\xE3o, n\xE3o recebe o aumento de Sanidade daquele avan\xE7o de NEX. Pode ser escolhido v\xE1rias vezes.",
      0,
      {},
      !0,
    ],
    X = [
      "Treinamento em Per\xEDcia",
      "Escolha duas per\xEDcias para se tornar treinado. A partir do NEX 35%, pode melhorar per\xEDcias treinadas para veteranas; a partir do NEX 70%, veteranas para experts. Pode ser escolhido v\xE1rias vezes.",
      0,
      {},
      !0,
    ],
    C = {
      Combatente: [
        ["Armamento Pesado", "Recebe profici\xEAncia com armas pesadas.", 0, { a: { FOR: 2 } }],
        H,
        [
          "Ataque de Oportunidade",
          "Quando uma criatura sai voluntariamente de um espa\xE7o adjacente ao seu, use uma rea\xE7\xE3o e gaste 1 PE para fazer um ataque corpo a corpo contra ela.",
          1,
          {},
        ],
        [
          "Combater com Duas Armas",
          "Empunhando duas armas (ao menos uma leve), pode atacar com cada uma ao usar Agredir. Sofre \u22121d20 nos testes de ataque at\xE9 seu pr\xF3ximo turno.",
          0,
          { a: { AGI: 3 }, tAny: ["Luta", "Pontaria"] },
        ],
        [
          "Combate Defensivo",
          "Ao atacar, pode adotar postura defensiva: at\xE9 seu pr\xF3ximo turno, +5 na Defesa e \u22121d20 nos testes de ataque.",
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
          "Incans\xE1vel",
          "Uma vez por cena, gaste 2 PE para fazer uma a\xE7\xE3o adicional de investiga\xE7\xE3o, usando For\xE7a ou Agilidade como atributo-base.",
          2,
          {},
        ],
        [
          "Presteza Atl\xE9tica",
          "Ao facilitar uma investiga\xE7\xE3o, gaste 1 PE para usar For\xE7a ou Agilidade no lugar do atributo-base. Se tiver sucesso, o pr\xF3ximo aliado que aproveitar seu b\xF4nus tamb\xE9m recebe +1d20 no teste.",
          1,
          {},
        ],
        ["Prote\xE7\xE3o Pesada", "Recebe profici\xEAncia com prote\xE7\xF5es pesadas.", 0, { nex: 30 }],
        ["Reflexos Defensivos", "Recebe +2 na Defesa e nos testes de resist\xEAncia.", 0, { a: { AGI: 2 } }],
        [
          "Saque R\xE1pido",
          "Saca ou guarda itens como a\xE7\xE3o livre. Com a regra opcional de muni\xE7\xE3o, tamb\xE9m recarrega uma arma de disparo como a\xE7\xE3o livre uma vez por rodada.",
          0,
          { t: ["Iniciativa"] },
        ],
        [
          "Segurar o Gatilho",
          "Ao acertar um ataque com arma de fogo, pode fazer outro ataque contra o mesmo alvo com a mesma arma. Custa 2 PE pelo primeiro ataque adicional, +2 PE por ataque j\xE1 feito no turno.",
          2,
          { nex: 60 },
        ],
        [
          "Sentido T\xE1tico",
          "A\xE7\xE3o de movimento e 2 PE para analisar o ambiente. Recebe b\xF4nus na Defesa e nos testes de resist\xEAncia igual ao Intelecto at\xE9 o fim da cena.",
          2,
          { a: { INT: 2 }, t: ["Percep\xE7\xE3o", "T\xE1tica"] },
        ],
        [
          "Tanque de Guerra",
          "Usando prote\xE7\xE3o pesada, recebe +2 na Defesa e na resist\xEAncia a dano concedidas por ela.",
          0,
          { p: "Prote\xE7\xE3o Pesada" },
        ],
        [
          "Tiro Certeiro",
          "Com arma de disparo, soma Agilidade no dano e ignora a penalidade por atacar alvo envolvido em combate corpo a corpo, mesmo sem usar Mirar.",
          0,
          { t: ["Pontaria"] },
        ],
        [
          "Tiro de Cobertura",
          "A\xE7\xE3o padr\xE3o e 1 PE: dispara na dire\xE7\xE3o de um alvo para for\xE7\xE1-lo a ficar parado. Pontaria contra Vontade; se vencer, ele n\xE3o pode se deslocar e sofre -5 nos ataques at\xE9 o in\xEDcio do seu pr\xF3ximo turno.",
          1,
          {},
        ],
        U,
        X,
      ],
      Especialista: [
        H,
        [
          "Bal\xEDstica Avan\xE7ada",
          "Recebe profici\xEAncia com armas t\xE1ticas de fogo e +2 nas rolagens de dano com armas de fogo.",
          0,
          {},
        ],
        [
          "Conhecimento Aplicado",
          "Ao fazer um teste de per\xEDcia (exceto Luta e Pontaria), gaste 2 PE para usar Intelecto como atributo-base.",
          2,
          { a: { INT: 2 } },
        ],
        [
          "Hacker",
          "Recebe +5 em Tecnologia para invadir sistemas e reduz o tempo para hackear qualquer sistema para uma a\xE7\xE3o completa.",
          0,
          { t: ["Tecnologia"] },
        ],
        [
          "M\xE3os R\xE1pidas",
          "Ao fazer um teste de Crime, gaste 1 PE para execut\xE1-lo como a\xE7\xE3o livre.",
          1,
          { a: { AGI: 3 }, t: ["Crime"] },
        ],
        [
          "Mochila de Utilidades",
          "Escolha um item que n\xE3o seja arma. Ele conta como uma categoria abaixo e ocupa um espa\xE7o a menos.",
          0,
          {},
        ],
        [
          "Movimento T\xE1tico",
          "Gaste 1 PE para ignorar, at\xE9 o fim do turno, penalidades de deslocamento por terreno dif\xEDcil e escalada.",
          1,
          { t: ["Atletismo"] },
        ],
        [
          "Na Trilha Certa",
          "Ap\xF3s sucesso ao procurar pistas, gaste 1 PE para +1d20 no pr\xF3ximo teste. Os gastos e b\xF4nus acumulam. Com um segundo sucesso, pagar 2 PE d\xE1 um total de +2d20.",
          1,
          {},
        ],
        [
          "Nerd",
          "Uma vez por cena, gaste 2 PE e fa\xE7a um teste de Atualidades (DT 20). Se passar, recebe uma informa\xE7\xE3o \xFAtil para a situa\xE7\xE3o, definida pelo mestre.",
          2,
          {},
        ],
        [
          "Ninja Urbano",
          "Recebe profici\xEAncia com armas t\xE1ticas de ataque corpo a corpo e de disparo.",
          0,
          {},
        ],
        [
          "Pensamento \xC1gil",
          "Uma vez por rodada, em cena de investiga\xE7\xE3o, gaste 2 PE para fazer uma a\xE7\xE3o adicional de procurar pistas.",
          2,
          {},
        ],
        [
          "Perito em Explosivos",
          "Soma Intelecto \xE0 DT para resistir aos seus explosivos e pode excluir da \xE1rea um n\xFAmero de alvos igual ao seu Intelecto.",
          0,
          {},
        ],
        [
          "Primeira Impress\xE3o",
          "Recebe +2d20 no primeiro teste de Diplomacia, Engana\xE7\xE3o, Intimida\xE7\xE3o ou Intui\xE7\xE3o em cada cena.",
          0,
          {},
        ],
        [
          "Acolher o Terror",
          "Voc\xEA j\xE1 sofreu tanto medo que \xE0s vezes aceitar o terror \xE9 como voltar para casa. Voc\xEA pode se entregar para o medo uma vez por sess\xE3o de jogo adicional.",
          0,
          {},
        ],
        [
          "Contatos Oportunos",
          "Ao longo da sua vida, voc\xEA fez amizades \xFAteis com pessoas de v\xE1rios tipos em muitos lugares. Voc\xEA pode usar uma a\xE7\xE3o de interl\xFAdio para acionar seus contatos locais. Voc\xEA recebe um aliado de um tipo \xE0 sua escolha, que lhe acompanha at\xE9 o fim da miss\xE3o ou at\xE9 ser dispensado. Voc\xEA s\xF3 pode ter um desses aliados por vez, e o mestre tem a palavra final sobre a disponibilidade de cada aliado.",
          0,
          { t: ["Crime"] },
        ],
        [
          "Disfarce Sutil",
          "Voc\xEA sabe como se disfar\xE7ar rapidamente, usando pequenos detalhes para alterar sua apar\xEAncia. Quando faz um disfarce em si mesmo usando Engana\xE7\xE3o, voc\xEA pode gastar 1 PE para se disfar\xE7ar como uma a\xE7\xE3o completa e sem necessidade de um kit de disfarces (se usar um kit, recebe +5 no teste).",
          1,
          { a: { PRE: 2 }, t: ["Engana\xE7\xE3o"] },
        ],
        [
          "Esconderijo Desesperado",
          "Voc\xEA j\xE1 esteve diante de coisas que n\xE3o podem ser derrotadas e aprendeu da forma mais tr\xE1gica que \xE0s vezes se esconder \xE9 a \xFAnica chance de vit\xF3ria. Voc\xEA n\xE3o sofre -1d20 em testes de Furtividade por se mover ao seu deslocamento normal. Al\xE9m disso, em cenas de furtividade, sempre que passa em um teste para esconder-se, sua visibilidade diminui em -2 (em vez de apenas -1).",
          0,
          {},
        ],
        [
          "Especialista Diletante",
          "A vida lhe ensinou que todo tipo de conhecimento pode ser \xFAtil. Voc\xEA aprende um poder (exceto poderes de trilha ou paranormais), \xE0 sua escolha, cujos pr\xE9-requisitos possa cumprir.",
          0,
          { nex: 30 },
        ],
        [
          "Flashback",
          "Um novo trauma recente desbloqueia um conhecimento adormecido. Talvez fosse uma mem\xF3ria enterrada fundo em sua mente, ou uma habilidade desenvolvida por seu c\xE9rebro como um mecanismo de defesa. Escolha uma origem que n\xE3o seja a sua. Voc\xEA recebe o poder dessa origem.",
          0,
          {},
        ],
        [
          "Leitura Fria",
          'Voc\xEA estudou t\xE9cnicas de "leitura fria", a capacidade de analisar e compreender uma pessoa atrav\xE9s de suas mais sutis rea\xE7\xF5es. Uma vez em cada interl\xFAdio, se passar alguns minutos interagindo com uma pessoa, ou mesmo observando-a no mesmo ambiente, voc\xEA pode fazer tr\xEAs perguntas pessoais sobre ela, tais como "Qual seu filme favorito?", "Qual sua profiss\xE3o?" ou "Tem algum animal de estima\xE7\xE3o?". O mestre pode responder com a verdade ou se negar a responder, mas, para cada pergunta n\xE3o respondida, voc\xEA recebe 2 PE tempor\xE1rios que duram at\xE9 o fim da miss\xE3o. Esse poder s\xF3 pode ser usado uma vez em cada pessoa, e apenas em NPCs.',
          0,
          { t: ["Intui\xE7\xE3o"] },
        ],
        [
          "M\xE3os Firmes",
          "Quando h\xE1 um ca\xE7ador \xE0 espreita, derrubar sequer uma agulha pode ser o suficiente para revelar sua localiza\xE7\xE3o. E voc\xEA n\xE3o quer que isso aconte\xE7a. Quando faz um teste de Furtividade para esconder-se ou para executar uma a\xE7\xE3o discreta que envolva manipular um objeto (como em uma cena de furtividade), voc\xEA pode gastar 2 PE para receber +1d20 nesse teste.",
          2,
          { t: ["Furtividade"] },
        ],
        [
          "Plano de Fuga",
          "A todo momento voc\xEA est\xE1 criando cen\xE1rios imagin\xE1rios e possibilidades na sua mente, pensando em estrat\xE9gias que usaria para escapar de perseguidores. Voc\xEA pode usar Intelecto no lugar de For\xE7a para a a\xE7\xE3o criar obst\xE1culos em uma persegui\xE7\xE3o. Al\xE9m disso, uma vez por cena, pode gastar 2 PE para dispensar o teste e ser bem-sucedido nesta a\xE7\xE3o.",
          2,
          {},
        ],
        [
          "Remoer Mem\xF3rias",
          "Sua mente est\xE1 constantemente revivendo mem\xF3rias do passado, sejam elas boas ou ruins. Uma vez por cena, quando faz um teste de per\xEDcia baseada em Intelecto ou Presen\xE7a, voc\xEA pode gastar 2 PE para substituir esse teste por um teste de Intelecto com DT 15.",
          2,
          { a: { INT: 1 } },
        ],
        [
          "Resistir \xE0 Press\xE3o",
          "A ansiedade de correr contra o rel\xF3gio o deixa mais eficiente. Uma vez por cena de investiga\xE7\xE3o, voc\xEA pode gastar 5 PE para coordenar os esfor\xE7os de seus companheiros. A urg\xEAncia da investiga\xE7\xE3o aumenta em 1 rodada, e durante esta rodada adicional todos os personagens (incluindo voc\xEA) recebem +2 em testes de per\xEDcia.",
          5,
          { t: ["Investiga\xE7\xE3o"] },
        ],
        U,
        X,
      ],
      Ocultista: [
        [
          "Camuflar Ocultismo",
          "Esconde s\xEDmbolos e sigilos em objetos ou na pele com uma a\xE7\xE3o livre. Ao conjurar, gaste +2 PE para faz\xEA-lo sem componentes e sem gesticular.",
          2,
          {},
        ],
        [
          "Criar Selo",
          "Fabrica selos de rituais que conhece, com uma a\xE7\xE3o de interl\xFAdio e PE igual ao custo de conjura\xE7\xE3o. Mant\xE9m selos simult\xE2neos at\xE9 o valor de Presen\xE7a.",
          0,
          {},
        ],
        [
          "Dom\xEDnio Esot\xE9rico",
          "Voc\xEA estudou a fundo a complexidade de catalisadores esot\xE9ricos e aprendeu a combinar suas propriedades paranormais. Ao lan\xE7ar um ritual, voc\xEA pode combinar os efeitos de at\xE9 dois catalisadores ritual\xEDsticos diferentes ao mesmo tempo.",
          0,
          { a: { INT: 3 } },
        ],
        [
          "Envolto em Mist\xE9rio",
          "Recebe +5 em Engana\xE7\xE3o e Intimida\xE7\xE3o contra pessoas n\xE3o treinadas em Ocultismo.",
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
          "Voc\xEA sabe colidir pequenos objetos amaldi\xE7oados para gerar distra\xE7\xF5es fortuitas em momentos de necessidade. Quando faz uma a\xE7\xE3o para atrapalhar a aten\xE7\xE3o de outro ser (como distrair em uma cena de furtividade ou fintar em combate), voc\xEA pode gastar 1 PE para usar Ocultismo em vez da per\xEDcia original. Se o alvo for uma pessoa ou animal, voc\xEA recebe +5 no teste.",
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
          "Mant\xE9m dois efeitos sustentados de rituais ao mesmo tempo com uma a\xE7\xE3o livre, pagando o custo de cada um separadamente.",
          0,
          { nex: 60 },
        ],
        [
          "Guiado pelo Paranormal",
          "Uma vez por cena, gaste 2 PE para fazer uma a\xE7\xE3o adicional de investiga\xE7\xE3o.",
          2,
          {},
        ],
        [
          "Identifica\xE7\xE3o Paranormal",
          "Recebe +10 em Ocultismo para identificar criaturas, objetos ou rituais.",
          0,
          {},
        ],
        [
          "Improvisar Componentes",
          "Uma vez por cena, a\xE7\xE3o completa e teste de Investiga\xE7\xE3o (DT 15): se passar, encontra objetos que servem de componentes de um elemento escolhido, a crit\xE9rio do mestre.",
          0,
          {},
        ],
        [
          "Intui\xE7\xE3o Paranormal",
          "Ao usar Facilitar Investiga\xE7\xE3o, pode somar Intelecto ou Presen\xE7a ao teste, \xE0 sua escolha.",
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
          "Escolha um ritual que conhece. O custo em PE para conjur\xE1-lo diminui em 1, acumulando com outras redu\xE7\xF5es.",
          0,
          {},
        ],
        [
          "Sincronia Paranormal",
          "A exposi\xE7\xE3o paranormal de momentos terr\xEDveis que voc\xEA compartilhou com seus aliados criou uma conex\xE3o invis\xEDvel de Medo entre voc\xEAs, como uma linha entrela\xE7ada dos seus destinos. Voc\xEA pode gastar uma a\xE7\xE3o padr\xE3o e 2 PE para estabelecer uma sincronia mental com qualquer n\xFAmero de personagens, em alcance m\xE9dio, com os quais voc\xEA j\xE1 tenha sobrevivido a pelo menos um encontro com o Paranormal. Essa sincronia \xE9 uma conex\xE3o inconsciente e n\xE3o permite uma troca clara de informa\xE7\xF5es; em termos de regras, no in\xEDcio de cada rodada em que a sincronia estiver em efeito voc\xEA pode distribuir uma quantidade de d20 de b\xF4nus igual \xE0 sua Presen\xE7a entre os demais participantes. Esses dados podem ser usados em testes de per\xEDcias baseadas em Intelecto ou Presen\xE7a e desaparecem no final de cada rodada. Manter a sincronia custa 1 PE no in\xEDcio de cada rodada.",
          2,
          { a: { PRE: 2 } },
        ],
        [
          "Tatuagem Ritual\xEDstica",
          "Suas tatuagens reduzem em 1 PE o custo de rituais de alcance pessoal que tenham voc\xEA como alvo.",
          0,
          {},
        ],
        [
          "Tra\xE7ado Conjurat\xF3rio",
          "Voc\xEA conhece vers\xF5es de prote\xE7\xE3o e fortalecimento de v\xE1rios s\xEDmbolos paranormais, e pode us\xE1-los para refor\xE7ar seus rituais. Voc\xEA pode gastar 1 PE e uma a\xE7\xE3o completa tra\xE7ando um s\xEDmbolo paranormal no ch\xE3o que ocupa um quadrado de 1,5 m. Enquanto estiver dentro desse s\xEDmbolo, voc\xEA recebe +2 em testes de Ocultismo e de resist\xEAncia e a DT para resistir aos seus rituais aumenta em +2. O s\xEDmbolo dura at\xE9 o fim da cena.",
          1,
          {},
        ],
        [
          "Minha Dor me Impulsiona",
          "Voc\xEA est\xE1 acostumado com sacrif\xEDcios dolorosos e aprendeu a transformar sua dor em impulso f\xEDsico. Quando faz um teste de Acrobacia, Atletismo ou Furtividade, voc\xEA pode gastar 1 PE para receber +1d6 no teste. Voc\xEA s\xF3 pode usar este poder se estiver com pelo menos 5 pontos de dano em seus PV.",
          1,
          { a: { VIG: 2 } },
        ],
        U,
        X,
      ],
    },
    F = [
      [
        "Acrob\xE1tico",
        "Voc\xEA possui um talento natural para piruetas, cambalhotas e outras acrobacias complexas. Voc\xEA recebe treinamento em Acrobacia ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, terreno dif\xEDcil n\xE3o reduz seu deslocamento nem o impede de realizar investidas.",
        0,
        { a: { AGI: 2 } },
      ],
      [
        "\xC1s do Volante",
        "Voc\xEA \xE9 um apaixonado por velocidade, e tem a coragem (ou falta de ju\xEDzo) necess\xE1ria para executar qualquer manobra. Voc\xEA recebe treinamento em Pilotagem ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, uma vez por rodada, quando um ve\xEDculo que voc\xEA est\xE1 pilotando sofre dano, voc\xEA pode fazer um teste de Pilotagem (DT igual ao resultado do teste de ataque ou \xE0 DT do efeito que causou o dano). Se passar, evita esse dano.",
        0,
        { a: { AGI: 2 } },
      ],
      [
        "Atl\xE9tico",
        "Voc\xEA possui um corpo atl\xE9tico, resultado de uma fortuita disposi\xE7\xE3o gen\xE9tica ou \xE1rduo treinamento. Voc\xEA recebe treinamento em Atletismo ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, recebe +3m em seu deslocamento.",
        0,
        { a: { FOR: 2 } },
      ],
      [
        "Atraente",
        "Seja por pura beleza f\xEDsica ou por sua postura e atitude, voc\xEA atrai olhares por onde passa. Voc\xEA recebe +5 em testes de Artes, Diplomacia, Engana\xE7\xE3o e Intimida\xE7\xE3o contra pessoas que possam se sentir fisicamente atra\xEDdas por voc\xEA.",
        0,
        { a: { PRE: 2 } },
      ],
      [
        "Dedos \xC1geis",
        "Voc\xEA possui uma motricidade fina precisa, particularmente \xFAtil para manipular ferramentas delicadas. Voc\xEA recebe treinamento em Crime ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, pode arrombar com uma a\xE7\xE3o padr\xE3o, furtar com uma a\xE7\xE3o livre (apenas uma vez por rodada) e sabotar com uma a\xE7\xE3o completa.",
        0,
        { a: { AGI: 2 } },
      ],
      [
        "Detector de Mentiras",
        "Voc\xEA possui uma aptid\xE3o para perceber os sutis sinais de algu\xE9m que est\xE1 mentindo. Voc\xEA recebe treinamento em Intui\xE7\xE3o ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, outros seres sofrem uma penalidade de -1d20 em testes de Engana\xE7\xE3o para mentir para voc\xEA.",
        0,
        { a: { PRE: 2 } },
      ],
      [
        "Especialista em Emerg\xEAncias",
        "Voc\xEA recebeu treinamento como socorrista de emerg\xEAncia, e sabe como tratar um paciente em situa\xE7\xF5es de urg\xEAncia. Voc\xEA recebe treinamento em Medicina ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, pode aplicar cicatrizantes e medicamentos como uma a\xE7\xE3o de movimento e, uma vez por rodada, pode sacar um desses itens como uma a\xE7\xE3o livre.",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Estigmado",
        "A adrenalina causada pela dor faz voc\xEA se manter focado no que est\xE1 acontecendo. Sempre que sofre dano mental de efeitos de medo, voc\xEA pode converter esse dano em perda de pontos de vida (se sofre 5 pontos de dano mental de medo voc\xEA pode, em vez disso, perder 5 pontos de vida).",
        0,
        {},
      ],
      [
        "Foco em Per\xEDcia",
        "Voc\xEA se dedicou a estudar e treinar os v\xE1rios pormenores de uma \xE1rea de conhecimento espec\xEDfica. Escolha uma per\xEDcia (exceto Luta e Pontaria). Quando faz um teste dessa per\xEDcia, voc\xEA rola +1d20. Voc\xEA pode escolher este poder outras vezes para per\xEDcias diferentes.",
        0,
        {},
        !0,
      ],
      [
        "Invent\xE1rio Organizado",
        "Voc\xEA sabe como organizar sua mochila e seu equipamento de forma organizada e racional. Voc\xEA soma seu Intelecto no limite de espa\xE7os que pode carregar. Para voc\xEA, itens muito leves ou pequenos, que normalmente ocupam meio espa\xE7o (0,5), em vez disso ocupam 1/4 de espa\xE7o (0,25).",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Informado",
        "Voc\xEA passa bastante tempo consumindo fofocas... bem, not\xEDcias sobre o mundo ao seu redor. Voc\xEA recebe treinamento em Atualidades ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, pode usar Atualidades no lugar de qualquer outra per\xEDcia para testes envolvendo informa\xE7\xF5es, desde que aprovado pelo mestre.",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Interrogador",
        "Voc\xEA sabe como usar o medo para extrair todo tipo de informa\xE7\xE3o das outras pessoas. Voc\xEA recebe treinamento em Intimida\xE7\xE3o ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, pode fazer testes de Intimida\xE7\xE3o para coagir como uma a\xE7\xE3o padr\xE3o, mas apenas uma vez por cena contra a mesma pessoa.",
        0,
        { a: { FOR: 2 } },
      ],
      [
        "Mentiroso Nato",
        "Voc\xEA \xE9 um cara de pau, capaz de mentir descaradamente sem que ningu\xE9m perceba. Voc\xEA recebe treinamento em Engana\xE7\xE3o ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, a penalidade que voc\xEA sofre por mentiras muito implaus\xEDveis diminui para -1d20.",
        0,
        { a: { PRE: 2 } },
      ],
      [
        "Observador",
        "Voc\xEA possui uma combina\xE7\xE3o de sentidos apurados para perceber pistas e intelecto afiado para process\xE1-las. Voc\xEA recebe treinamento em Investiga\xE7\xE3o ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, soma seu Intelecto em Intui\xE7\xE3o.",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Pai de Pet",
        "Voc\xEA adora animais, e cuida de seus pets como se fossem seus filhos. Voc\xEA recebe treinamento em Adestramento ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, possui um animal de estima\xE7\xE3o que o auxilia e o acompanha em suas aventuras. Em termos de jogo, \xE9 um aliado que fornece +2 em duas per\xEDcias \xE0 sua escolha (exceto Luta ou Pontaria e aprovadas pelo mestre).",
        0,
        { a: { PRE: 2 } },
      ],
      [
        "Palavras de Devo\xE7\xE3o",
        "Voc\xEA combina uma f\xE9 verdadeira com o conhecimento dos ritos e tradi\xE7\xF5es de sua religi\xE3o. Voc\xEA recebe treinamento em Religi\xE3o ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, uma vez por cena, pode gastar 3 PE e uma a\xE7\xE3o completa para executar uma ora\xE7\xE3o para um n\xFAmero de pessoas at\xE9 o dobro de sua Presen\xE7a. At\xE9 o fim da cena, todos os participantes dessa ora\xE7\xE3o recebem resist\xEAncia a dano mental 5.",
        3,
        { a: { PRE: 2 } },
      ],
      [
        "Parceiro",
        "Em algum momento da sua vida, voc\xEA conquistou uma amizade fiel e verdadeira; algu\xE9m disposto at\xE9 mesmo a se arriscar para lhe ajudar. Voc\xEA possui um parceiro, uma pessoa que o acompanha e o auxilia em suas miss\xF5es. Escolha os detalhes dele, como nome, apar\xEAncia e personalidade. Em termos de jogo, \xE9 um aliado de um tipo \xE0 sua escolha. O parceiro obedece \xE0s suas ordens e se arrisca para ajud\xE1-lo, mas, se for maltratado, pode parar de segui-lo (de acordo com o mestre). Se perder seu aliado, voc\xEA precisa gastar uma folga da Ordem para receber outro.",
        0,
        { t: ["Diplomacia"], nex: 30 },
      ],
      [
        "Pensamento T\xE1tico",
        "Voc\xEA possui uma mente voltada para an\xE1lises t\xE1ticas e pensamento estrat\xE9gico. Voc\xEA recebe treinamento em T\xE1tica ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, quando voc\xEA passa em um teste de T\xE1tica para analisar terreno, voc\xEA e seus aliados em alcance m\xE9dio recebem uma a\xE7\xE3o de movimento adicional na primeira rodada do pr\xF3ximo combate neste terreno (desde que ele ocorra at\xE9 o fim do dia).",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Personalidade Esot\xE9rica",
        "Voc\xEA sempre teve uma afinidade com assuntos esot\xE9ricos. Voc\xEA recebe +3 PE e recebe treinamento em Ocultismo. Se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela.",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Persuasivo",
        "Voc\xEA possui uma personalidade diplom\xE1tica e sabe obter o que deseja por meio de argumenta\xE7\xE3o e conversa. Voc\xEA recebe treinamento em Diplomacia ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, ao fazer um teste para persuas\xE3o, a penalidade que voc\xEA sofre por perguntar ou pedir coisas custosas ou perigosas diminui em -5.",
        0,
        { a: { PRE: 2 } },
      ],
      [
        "Pesquisador Cient\xEDfico",
        "Voc\xEA possui um profundo respeito pela ci\xEAncia e acredita que ela \xE9 a resposta para muitos de seus questionamentos. Voc\xEA recebe treinamento em Ci\xEAncias ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, voc\xEA pode usar Ci\xEAncias no lugar de Ocultismo e Sobreviv\xEAncia para identificar criaturas e animais, respectivamente.",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Proativo",
        "Seu neg\xF3cio \xE9 fazer as coisas, e n\xE3o deixar para depois. Voc\xEA recebe treinamento em Iniciativa ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, ao rolar um 19 ou 20 em pelo menos um dos dados de um teste de Iniciativa, voc\xEA recebe uma a\xE7\xE3o padr\xE3o adicional em seu primeiro turno.",
        0,
        { a: { AGI: 2 } },
      ],
      [
        "Provis\xF5es de Emerg\xEAncia",
        "Voc\xEA \xE9 um sujeito precavido e mant\xE9m uma reserva secreta para quando as coisas ficarem ruins. Voc\xEA possui um esconderijo com equipamentos e suprimentos escondidos para uma situa\xE7\xE3o de emerg\xEAncia. Uma vez por miss\xE3o, voc\xEA pode usar uma a\xE7\xE3o de interl\xFAdio para recuperar o conte\xFAdo de seu esconderijo (pessoalmente ou atrav\xE9s de algum contato). Voc\xEA recebe novos equipamentos \xE0 sua escolha equivalentes \xE0 sua patente no in\xEDcio desta miss\xE3o (como se tivesse uma nova fase de prepara\xE7\xE3o de miss\xE3o).",
        0,
        {},
      ],
      [
        "Racionalidade Inflex\xEDvel",
        "Suas convic\xE7\xF5es e sua vis\xE3o de mundo s\xE3o baseadas em argumentos racionais e l\xF3gicos. Voc\xEA pode usar Intelecto no lugar de Presen\xE7a como atributo-chave de Vontade e para calcular seus pontos de esfor\xE7o.",
        0,
        { a: { INT: 3 } },
      ],
      [
        "Rato de Computador",
        "Voc\xEA adora computadores e outros dispositivos tecnol\xF3gicos. Voc\xEA recebe treinamento em Tecnologia ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Voc\xEA pode hackear, localizar arquivo ou operar dispositivo como uma a\xE7\xE3o completa e, uma vez por cena de investiga\xE7\xE3o, se tiver acesso a um computador, pode fazer um teste de Tecnologia para procurar pistas sem gastar uma rodada de investiga\xE7\xE3o.",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Resposta R\xE1pida",
        "Seus reflexos s\xE3o t\xE3o apurados que o permitem agir antes mesmo de voc\xEA perceber as amea\xE7as de forma consciente. Voc\xEA recebe treinamento em Reflexos ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, ao falhar em um teste de Percep\xE7\xE3o para evitar ficar desprevenido, voc\xEA pode gastar 2 PE para rolar novamente o teste usando Reflexos.",
        2,
        { a: { AGI: 2 } },
      ],
      [
        "Talentoso",
        "Voc\xEA possui inclina\xE7\xE3o para todas as formas de express\xE3o art\xEDstica. Voc\xEA recebe treinamento em Artes ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, quando faz um teste de Artes para impressionar, o b\xF4nus em per\xEDcias que voc\xEA recebe aumenta em +1 para cada 5 pontos adicionais em que o resultado de seu teste passar a DT.",
        0,
        { a: { PRE: 2 } },
      ],
      [
        "Teimosia Obstinada",
        "As pessoas chamam voc\xEA de teimoso. Mas elas est\xE3o erradas! Voc\xEA recebe treinamento em Vontade ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, quando faz um teste de Vontade contra um efeito que cause uma condi\xE7\xE3o mental ou tente modificar sua categoria de atitude (como o ritual Enfeiti\xE7ar), voc\xEA pode gastar 2 PE para receber +5 neste teste.",
        2,
        { a: { PRE: 2 } },
      ],
      [
        "Tenacidade",
        "Seu corpo desenvolveu a capacidade de suportar rigores extremos. Voc\xEA recebe treinamento em Fortitude ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, ao estar morrendo, mas consciente (com pelo menos 1 PV), voc\xEA pode fazer um teste de Fortitude (DT 20 + 10 por teste anterior na mesma cena) como a\xE7\xE3o livre. Se for bem-sucedido, encerra a condi\xE7\xE3o morrendo.",
        0,
        { a: { VIG: 2 } },
      ],
      [
        "Sentidos Agu\xE7ados",
        "Todos os seus sentidos s\xE3o mais agu\xE7ados que o normal. Voc\xEA recebe treinamento em Percep\xE7\xE3o ou, se j\xE1 for treinado nessa per\xEDcia, recebe +2 nela. Al\xE9m disso, n\xE3o fica desprevenido contra inimigos que n\xE3o possa ver e, sempre que erra um ataque devido a camuflagem, pode rolar mais uma vez o dado da chance de falha.",
        0,
        { a: { PRE: 2 } },
      ],
      [
        "Sobrevivencialista",
        "Voc\xEA aprecia \u2014 ou aprecia enfrentar \u2014 a natureza. Voc\xEA recebe treinamento em Sobreviv\xEAncia ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, voc\xEA recebe +2 em testes para resistir a efeitos de clima, e terreno dif\xEDcil natural n\xE3o reduz seu deslocamento nem impede que execute investidas.",
        0,
        { a: { INT: 2 } },
      ],
      [
        "Sorrateiro",
        "Voc\xEA sabe ser discreto em qualquer situa\xE7\xE3o. Voc\xEA recebe treinamento em Furtividade ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, voc\xEA n\xE3o sofre penalidades por se mover normalmente enquanto est\xE1 furtivo, nem por seguir algu\xE9m em ambientes sem esconderijos ou sem movimento.",
        0,
        { a: { AGI: 2 } },
      ],
      [
        "Vitalidade Refor\xE7ada",
        "Voc\xEA possui uma capacidade superior de suportar ferimentos. Voc\xEA recebe +1 PV para cada 5% de NEX (ou para cada n\xEDvel, se estiver usando a regra de n\xEDvel de experi\xEAncia) e +2 em Fortitude.",
        0,
        { a: { VIG: 2 } },
      ],
      [
        "Vontade Inabal\xE1vel",
        "Sua mente \xE9 preparada para suportar os mais rigorosos traumas. Voc\xEA recebe +1 PE para cada 10% de NEX (ou para cada 2 n\xEDveis, se estiver usando a regra de n\xEDvel de experi\xEAncia) e +2 em Vontade.",
        0,
        { a: { PRE: 2 } },
      ],
    ];
  Object.keys(C).forEach((r) => {
    C[r] = C[r].concat(F);
  });
  C.Sobrevivente = F.slice();
  var J = [
    [
      "Aprender Ritual",
      "Geral",
      "",
      0,
      "Escolha um ritual de 1\xBA c\xEDrculo no Grim\xF3rio. A partir de NEX 45%, pode ser de at\xE9 2\xBA c\xEDrculo e, em 75%, de at\xE9 3\xBA. Tamb\xE9m pode substituir um ritual conhecido. Respeite o limite de rituais. O poder pertence ao elemento do ritual e pode ser escolhido novamente.",
    ],
    [
      "Absorver Conhecimento",
      "Conhecimento",
      "",
      1,
      `Voc\xEA se conecta com o Conhecimento do Outro Lado para adquirir informa\xE7\xE3o de forma paranormal, sem precisar gastar tempo de pesquisa. Se estiver empunhando uma fonte de conhecimento escrito (como um livro, um texto aberto em um celular ou uma pedra de runas), voc\xEA pode gastar 1 PE e uma a\xE7\xE3o completa para fazer uma pergunta a esta fonte. Se a resposta estiver armazenada na fonte, voc\xEA a obt\xE9m automaticamente. Se usar este poder em conjunto com a a\xE7\xE3o de interl\xFAdio ler, voc\xEA aumenta o dado de b\xF4nus recebido por esta a\xE7\xE3o em um passo (de 1d6 para 1d8, por exemplo).
Afinidade: quando usa um ritual de Conhecimento que tenha como alvo 1 pessoa (exceto voc\xEA), se puder tocar o alvo o custo desse ritual \xE9 reduzido em 1 PE.`,
    ],
    [
      "Antecipar Vitalidade",
      "Morte",
      "",
      0,
      `Sua liga\xE7\xE3o com a Morte permite que voc\xEA sacrifique sua vitalidade futura para auxiliar seu presente. Quando faz um teste, voc\xEA pode acumular uma carga de antecipa\xE7\xE3o para adicionar +1d20 a esse teste. Voc\xEA pode acumular um m\xE1ximo de cargas de antecipa\xE7\xE3o igual ao seu Vigor. Enquanto tiver uma carga de antecipa\xE7\xE3o, em sua pr\xF3xima a\xE7\xE3o de interl\xFAdio dormir em vez de recuperar pontos de vida voc\xEA perde uma dessas cargas.
Afinidade: voc\xEA amplia sua capacidade de sacrificar o presente pelo futuro. O limite de cargas de antecipa\xE7\xE3o aumenta em +2 e voc\xEA passa a perder 2 cargas por a\xE7\xE3o dormir.`,
    ],
    [
      "Apatia Herege",
      "Conhecimento",
      "Conhecimento 1",
      2,
      `Saber tudo \xE9 perder tudo. Contudo, n\xE3o se deve subestimar a capacidade de adapta\xE7\xE3o humana. Ao se conectar com o Conhecimento do Outro Lado, voc\xEA usa as experi\xEAncias grotescas que j\xE1 viveu para desligar suas emo\xE7\xF5es e blindar sua mente. Quando faz um teste contra uma condi\xE7\xE3o de medo, voc\xEA pode gastar 2 PE para rolar o teste novamente. Voc\xEA deve aceitar o resultado da segunda rolagem, mesmo que seja menor que a primeira. Pr\xE9-requisito: Conhecimento 1.
Afinidade: voc\xEA pode usar esse poder depois de saber se passou no teste, al\xE9m de poder escolher a melhor rolagem entre as duas.`,
    ],
    [
      "Aura de Pavor",
      "Morte",
      "",
      2,
      `Ao receber esse poder, voc\xEA \xE9 tomado por uma aura de Morte que nunca mais o abandona. Do ponto de vista dos outros, \xE9 como se o mundo ao seu redor perdesse as cores e se tornasse mais opressor. Voc\xEA pode gastar 2 PE e uma a\xE7\xE3o de movimento para deixar uma pessoa ou animal em alcance m\xE9dio apavorado (Vontade DT Pre reduz para abalado). O alvo n\xE3o precisa ser capaz de ver voc\xEA. Esta condi\xE7\xE3o termina ao fim da cena, se o alvo se afastar de voc\xEA al\xE9m de alcance m\xE9dio ou se voc\xEA usar este efeito em outro alvo. Uma mesma pessoa ou animal s\xF3 pode sofrer o efeito deste poder uma vez por dia.
Afinidade: a DT para resistir ao poder aumenta em +5 e o n\xFAmero de alvos muda para quaisquer pessoas ou animais escolhidos no alcance.`,
    ],
    [
      "Conex\xE3o Emp\xE1tica",
      "Energia",
      "Energia 1",
      2,
      `Voc\xEA consegue usar a Energia do Outro Lado para se conectar com objetos tecnol\xF3gicos energizados. Voc\xEA pode gastar uma a\xE7\xE3o completa e 2 PE para tocar um objeto el\xE9trico que esteja ligado, como um celular, uma batedeira ou uma m\xE1quina de lavar roupa. At\xE9 o fim da cena, ou at\xE9 deixar de toc\xE1-lo, voc\xEA pode conversar com o objeto como se ele fosse um ser senciente, e de algum jeito consegue escutar respostas. Um objeto tem percep\xE7\xE3o limitada de seus arredores, e sua personalidade e mem\xF3rias s\xE3o definidas apenas pelos arquivos ou programas que cont\xE9m registrado em si; um objeto n\xE3o tem lembran\xE7as do que ocorreu em seus arredores a n\xE3o ser que tenha uma c\xE2mera e arquivos de v\xEDdeo em seu sistema, por exemplo. O objeto possui uma atitude inicial indiferente, mas pode ser persuadido com testes de Diplomacia (objetos normalmente t\xEAm Vontade 1, mas objetos particularmente sofisticados ou protegidos podem ter Vontade 2 ou 3, a crit\xE9rio do mestre). Apenas voc\xEA \xE9 capaz de "ouvir" o objeto e precisa falar em voz alta para que ele te "escute". Quando o efeito termina, o item emite um lamento enquanto experimenta uma sensa\xE7\xE3o traum\xE1tica de morte; se voc\xEA tentar falar novamente com ele, sua atitude ser\xE1 hostil devido ao sofrimento ao qual foi exposto. Pr\xE9-requisito: Energia 1.
Afinidade: voc\xEA recebe +5 em testes de per\xEDcias baseadas em Intelecto ou Presen\xE7a com o item.`,
    ],
    [
      "Espreitar da Dor",
      "Sangue",
      "",
      0,
      `O Sangue do Outro Lado deu a voc\xEA o poder de controlar seu corpo e se mover exatamente como as bestas predadoras fazem. Voc\xEA recebe +5 em Furtividade. Em cenas de persegui\xE7\xE3o, se for o ca\xE7ador, pode usar Furtividade em vez de Atletismo. Em cenas de furtividade, seus movimentos s\xE3o calculados pelos seus instintos, o que permite que fa\xE7a a\xE7\xF5es discretas sem sofrer -1d20 de penalidade.
Afinidade: o b\xF4nus em Furtividade aumenta para +10.`,
    ],
    [
      "Instintos Sanguin\xE1rios",
      "Sangue",
      "",
      0,
      `Ao se conectar com o Sangue do Outro Lado, voc\xEA desperta instintos animalescos paranormais. Voc\xEA recebe vis\xE3o no escuro e faro.
Afinidade: seus instintos agu\xE7ados transformam o terror da persegui\xE7\xE3o em uma tempestade viciante de adrenalina. Voc\xEA n\xE3o pode mais ser flanqueado, n\xE3o fica desprevenido e recebe +5 em testes de resist\xEAncia contra armadilhas da realidade ou paranormais.`,
    ],
    [
      "Valer-se do Caos",
      "Energia",
      "",
      0,
      `Voc\xEA pode tentar manipular o caos do mundo ao seu redor, um ato que fornece grande poder \xE0s custas da ordem de sua mente. Quando faz um teste, voc\xEA pode escolher tentar controlar o caos. Se fizer isso, voc\xEA recebe +1d20 nesse teste. Entretanto, se o teste for uma falha, ou se o resultado desse d20 adicional (use um dado de cor diferente para identific\xE1-lo) for igual ou menor que 5, voc\xEA perde 1d4 pontos de Sanidade.
Afinidade: voc\xEA perde Sanidade se o teste for uma falha ou se o resultado do d20 extra for 1 ou 2.`,
    ],
    [
      "Resistir a <Elemento>",
      "Geral",
      "",
      0,
      `Escolha entre Conhecimento, Energia, Morte ou Sangue. Voc\xEA recebe resist\xEAncia 10 contra esse elemento. Este poder conta como um poder do elemento escolhido.
Afinidade: aumenta a resist\xEAncia para 20.`,
    ],
    [
      "Antecipar",
      "Conhecimento",
      "Conhecimento 1",
      0,
      `Voc\xEA consegue usar a rea\xE7\xE3o especial Bloqueio para ataques \xE0 dist\xE2ncia. Pr\xE9-requisito: Conhecimento 1.
Afinidade: al\xE9m disso, voc\xEA tem duas rea\xE7\xF5es especiais de defesa por turno ao inv\xE9s de uma.`,
    ],
    [
      "Clarivid\xEAncia Coletiva",
      "Conhecimento",
      "Conhecimento 1",
      2,
      `Voc\xEA pode gastar uma a\xE7\xE3o padr\xE3o e 2 PE para se concentrar e compartilhar uma \xFAnica mem\xF3ria \xE0 sua escolha, que voc\xEA possua e se lembre, para outro ser em alcance curto. O alvo enxerga a mem\xF3ria em terceira pessoa, como uma ilus\xE3o acontecendo na sua frente. Pr\xE9-requisito: Conhecimento 1.
Afinidade: voc\xEA pode escolher mostrar um n\xFAmero de mem\xF3rias por ponto de Intelecto para at\xE9 tr\xEAs seres em alcance curto, ou a mesma mem\xF3ria para um n\xFAmero de seres por ponto de Intelecto.`,
    ],
    [
      "Devaneio",
      "Conhecimento",
      "",
      0,
      `Ao realizar uma a\xE7\xE3o de Identificar Criatura, voc\xEA recebe uma informa\xE7\xE3o adicional sobre a criatura analisada caso tenha sucesso no teste.
Afinidade: adicionalmente, voc\xEA pode realizar essa a\xE7\xE3o como a\xE7\xE3o de movimento. Al\xE9m disso, voc\xEA recebe +5 na Defesa contra ataques de uma criatura que voc\xEA tenha analisado com sucesso.`,
    ],
    [
      "Expans\xE3o de Conhecimento",
      "Conhecimento",
      "Conhecimento 1",
      0,
      `Voc\xEA se conecta com o Conhecimento do Outro Lado, rompendo os limites de sua compreens\xE3o. Voc\xEA aprende um poder de classe que n\xE3o perten\xE7a \xE0 sua classe (caso o poder possua pr\xE9-requisitos, voc\xEA precisa preench\xEA-los). Pr\xE9-requisito: Conhecimento 1.
Afinidade: voc\xEA aprende um segundo poder de classe que n\xE3o perten\xE7a \xE0 sua classe.`,
    ],
    [
      "Leitura de Mem\xF3rias",
      "Conhecimento",
      "",
      2,
      `Uma vez por cena de interl\xFAdio, se estiver revisando documentos, voc\xEA pode gastar 2 PE e 1d4 de sanidade m\xE1xima para descobrir o autor de um dos documentos, seja o escritor de uma carta antiga, o filmador de uma fita desconhecida, ou outro algu\xE9m \xE0 crit\xE9rio do mestre. Voc\xEA recebe informa\xE7\xF5es de seu primeiro nome, algumas caracter\xEDsticas f\xEDsicas simples e se est\xE1 vivo ou morto. Pr\xE9-requisito: nenhum.
Afinidade: al\xE9m disso, se a pessoa estiver viva, voc\xEA recebe sua localiza\xE7\xE3o aproximada, e com quantos anos est\xE1.`,
    ],
    [
      "Mente Intacta",
      "Conhecimento",
      "",
      0,
      `O Conhecimento lhe cede resqu\xEDcios de sanidade perdidos em momentos fora do descrito por aqueles acorrentados \xE0 realidade. Voc\xEA recebe +2 pontos de sanidade por NEX (ou n\xEDvel). Quando sobe de NEX, a SAN que recebe por este poder aumenta de acordo. Por exemplo, se escolher este poder em NEX 40%, recebe 16 SAN; ao subir para NEX 45%, recebe +2 SAN, e assim por diante.
Afinidade: voc\xEA recebe +5 em Vontade e se torna imune a condi\xE7\xF5es mentais.`,
    ],
    [
      "Ocultar nas Sombras",
      "Conhecimento",
      "",
      0,
      `Voc\xEA tem o dobro de sua Presen\xE7a em espa\xE7os de invent\xE1rio adicionais. Al\xE9m disso, voc\xEA pode escolher um tipo de componente de ritual para ocupar 0 espa\xE7os em voc\xEA.
Afinidade: voc\xEA pode escolher um tipo adicional de componente de ritual para a habilidade anterior.`,
    ],
    [
      "Percep\xE7\xE3o Paranormal",
      "Conhecimento",
      "",
      0,
      `O Conhecimento sussurra em sua mente. Em cenas de investiga\xE7\xE3o, sempre que fizer um teste para procurar pistas, voc\xEA pode rolar novamente um dado com resultado menor que 10. Voc\xEA deve aceitar a segunda rolagem, mesmo que seja menor que a primeira.
Afinidade: voc\xEA pode rolar novamente at\xE9 dois dados com resultado menor que 10.`,
    ],
    [
      "Precogni\xE7\xE3o",
      "Conhecimento",
      "Conhecimento 1",
      0,
      `Voc\xEA possui um sexto sentido que o avisa do perigo antes que ele aconte\xE7a. Voc\xEA recebe +2 em Defesa e +2 em testes de resist\xEAncia. Pr\xE9-requisito: Conhecimento 1.
Afinidade: voc\xEA fica imune \xE0 condi\xE7\xE3o desprevenido.`,
    ],
    [
      "Reescrever Arma",
      "Conhecimento",
      "Conhecimento 2",
      0,
      `Escolha uma arma; essa arma agora ocupa 0 de espa\xE7o e desaparece e reaparece em sigilos na sua m\xE3o conforme sua vontade. Essa arma causa um b\xF4nus de 1d8 de dano de Conhecimento. Em uma cena de combate, se voc\xEA invocar a arma poucos momentos antes de dar o golpe, o alvo fica desprevenido. Voc\xEA pode escolher esse poder v\xE1rias vezes, mas n\xE3o \xE9 acumul\xE1vel se usado na mesma arma. Pr\xE9-requisito: Conhecimento 2.
Afinidade: al\xE9m do normal, diminui a categoria da arma em 1 e aumenta o b\xF4nus de dano para 2d10 de dano de Conhecimento.`,
    ],
    [
      "Segredos Ocultos",
      "Conhecimento",
      "",
      0,
      `As infinitas vozes sussurradas do Conhecimento lhe contam segredos e regras da realidade ainda n\xE3o conhecidas pela mente humana. Quando realiza um ritual de Conhecimento pode gastar +2 PE para n\xE3o precisar manipular componentes em sua realiza\xE7\xE3o, apenas necessitando da fala.
Afinidade: passa a precisar somente de concentra\xE7\xE3o para a realiza\xE7\xE3o dos rituais de Conhecimento.`,
    ],
    [
      "Sensitivo",
      "Conhecimento",
      "",
      0,
      `Voc\xEA consegue sentir as emo\xE7\xF5es e inten\xE7\xF5es de outros seres, como medo, raiva ou mal\xEDcia, recebendo +5 em testes de Diplomacia, Intimida\xE7\xE3o e Intui\xE7\xE3o.
Afinidade: quando voc\xEA faz um teste oposto usando uma dessas per\xEDcias, o oponente sofre \u22121d20.`,
    ],
    [
      "Sigilos Sin\xE1pticos",
      "Conhecimento",
      "Conhecimento 1",
      0,
      `O Conhecimento sente necessidade de manter voc\xEA s\xE3o. Uma vez por cena, quando receber dano mental que o deixaria com 0 de SAN, voc\xEA reduz esse dano \xE0 metade permanecendo com no m\xEDnimo 1 de SAN. N\xE3o funciona em danos de Presen\xE7a Perturbadora. Pr\xE9-requisito: Conhecimento 1.
Afinidade: em vez do normal, voc\xEA anula completamente o dano. Em caso de danos de Presen\xE7a Perturbadora, o dano \xE9 reduzido \xE0 metade.`,
    ],
    [
      "Vis\xE3o do Oculto",
      "Conhecimento",
      "",
      0,
      `Voc\xEA n\xE3o enxerga mais pelos olhos, mas sim pela percep\xE7\xE3o do Conhecimento em sua mente. Voc\xEA recebe +5 em testes de Percep\xE7\xE3o e enxerga no escuro.
Afinidade: voc\xEA ignora camuflagem.`,
    ],
    [
      "Afortunado",
      "Energia",
      "",
      0,
      `A Energia considera resultados med\xEDocres entediantes. Uma vez por rolagem, voc\xEA pode rolar novamente um resultado 1 em qualquer dado que n\xE3o seja d20.
Afinidade: al\xE9m disso, uma vez por teste, voc\xEA pode rolar novamente um resultado 1 em d20.`,
    ],
    [
      "Campo Protetor",
      "Energia",
      "Energia 1",
      1,
      `Voc\xEA consegue gerar um campo de Energia que o protege de perigos. Quando usa a a\xE7\xE3o esquiva, voc\xEA pode gastar 1 PE para receber +5 em Defesa. Pr\xE9-requisito: Energia 1.
Afinidade: quando usa este poder, voc\xEA tamb\xE9m recebe +5 em Reflexo e, at\xE9 o in\xEDcio de seu pr\xF3ximo turno, se passar em um teste de Reflexo que reduziria o dano \xE0 metade, em vez disso n\xE3o sofre nenhum dano.`,
    ],
    [
      "Causalidade Fortuita",
      "Energia",
      "",
      0,
      `A Energia o conduz rumo a descobertas. Em cenas de investiga\xE7\xE3o, a DT para procurar pistas diminui em \u22125 para voc\xEA at\xE9 voc\xEA encontrar uma pista.
Afinidade: a DT para procurar pistas sempre diminui em \u22125 para voc\xEA.`,
    ],
    [
      "Esfor\xE7o Cr\xEDtico",
      "Energia",
      "",
      0,
      `A causalidade da sorte te auxilia a aumentar seu potencial. Uma vez por rodada, quando tirar 20 natural em um dado, voc\xEA recebe PE tempor\xE1rios equivalentes \xE0 sua quantidade de pontos no atributo em que realizou o teste. Os PE tempor\xE1rios s\xE3o cumulativos (mas n\xE3o podem exceder o seu limite de PE por turno) e duram at\xE9 o fim da cena.
Afinidade: voc\xEA ganha os PE tempor\xE1rios sempre que realizar um cr\xEDtico, n\xE3o necessariamente ao tirar um 20.`,
    ],
    [
      "Forma Fantasmag\xF3rica",
      "Energia",
      "Energia 1",
      3,
      `Ao entrar no estado perturbado, voc\xEA pode gastar 3 PE para ganhar RD 5 (exceto para dano de Conhecimento) pela cena. Seu corpo, em algumas partes, come\xE7a a ficar transl\xFAcido. Pr\xE9-requisito: Energia 1.
Afinidade: a RD sobe para +10.`,
    ],
    [
      "Golpe de Sorte",
      "Energia",
      "Energia 1",
      0,
      `Seus ataques recebem +1 na margem de amea\xE7a. Pr\xE9-requisito: Energia 1.
Afinidade: seus ataques recebem +1 no multiplicador de cr\xEDtico.`,
    ],
    [
      "Manipular Entropia",
      "Energia",
      "Energia 1",
      2,
      `Nada diverte mais a Energia do que a possibilidade de um desastre ainda maior. Quando outro ser em alcance curto faz um teste de per\xEDcia, voc\xEA pode gastar 2 PE para faz\xEA-lo rolar novamente um dos dados desse teste. Pr\xE9-requisito: Energia 1.
Afinidade: o alvo rola novamente todos os dados que voc\xEA escolher.`,
    ],
    [
      "Queimar a Largada",
      "Energia",
      "",
      0,
      `Voc\xEA age primeiro no primeiro turno de todo combate, independente do valor tirado na rolagem de Iniciativa. Ap\xF3s esse turno voc\xEA volta a ordem normal de iniciativa.
Afinidade: al\xE9m disso, voc\xEA tem +1d e +5 em testes de Iniciativa.`,
    ],
    [
      "Revidar Autom\xE1tico",
      "Energia",
      "",
      0,
      `Voc\xEA recebe +5 de Defesa ao utilizar a a\xE7\xE3o contra-atacar contra um alvo que realize um ataque corpo a corpo contra voc\xEA. Al\xE9m disso, caso a rea\xE7\xE3o seja bem sucedida voc\xEA recebe +1 dado de dano nesse ataque.
Afinidade: aumenta o b\xF4nus para +10 na Defesa ao contra-atacar.`,
    ],
    [
      "Sinucada",
      "Energia",
      "Energia 2",
      2,
      `Uma vez por cena, voc\xEA pode gastar 2 PE e uma rea\xE7\xE3o para se teletransportar para frente de um ataque que for realizado contra um aliado em alcance Curto, sendo acertado automaticamente e tomando o dano no lugar dele. Pr\xE9-requisito: Energia 2.
Afinidade: agora voc\xEA pode usar esse poder tr\xEAs vezes por cena ao inv\xE9s de uma.`,
    ],
    [
      "Condicionamento",
      "Morte",
      "",
      0,
      `Voc\xEA ganha mais +3m de movimento e +2 em testes de Atletismo.
Afinidade: voc\xEA se torna imune a terreno dif\xEDcil e recebe +1,5m.`,
    ],
    [
      "Desespero",
      "Morte",
      "Morte 1",
      0,
      `Ao estar com menos de 1/4 de seu PE total, voc\xEA pode escolher um atributo a sua escolha para ganhar um dado extra em todas as suas rolagens at\xE9 o fim da cena. Pr\xE9-requisito: Morte 1.
Afinidade: agora voc\xEA ganha dois dados extras ao inv\xE9s de um no atributo escolhido.`,
    ],
    [
      "Encarar a Morte",
      "Morte",
      "",
      0,
      `Sua conex\xE3o com a Morte faz com que voc\xEA n\xE3o hesite em situa\xE7\xF5es de perigo. Durante cenas de a\xE7\xE3o, seu limite de gasto de PE aumenta em +1 (isso n\xE3o afeta a DT de seus efeitos).
Afinidade: durante cenas de a\xE7\xE3o, seu limite de gasto de PE aumenta em +2 (para um total de +3).`,
    ],
    [
      "Escapar da Morte",
      "Morte",
      "Morte 1",
      0,
      `A Morte tem um interesse especial em sua caminhada. Uma vez por cena, quando receber dano que o deixaria com 0 PV, voc\xEA fica com 1 PV. N\xE3o funciona em caso de dano massivo. Pr\xE9-requisito: Morte 1.
Afinidade: em vez do normal, voc\xEA evita completamente o dano. Em caso de dano massivo, voc\xEA fica com 1 PV.`,
    ],
    [
      "Potencial Aprimorado",
      "Morte",
      "",
      0,
      `A Morte lhe concede potencial latente de momentos roubados de outro lugar. Voc\xEA recebe +1 ponto de esfor\xE7o por NEX. Quando sobe de NEX, os PE que recebe por este poder aumentam de acordo. Por exemplo, se escolher este poder em NEX 30%, recebe 6 PE; ao subir para NEX 35%, recebe +1 PE adicional, e assim por diante.
Afinidade: voc\xEA recebe +1 PE adicional por NEX (para um total de +2 PE por NEX).`,
    ],
    [
      "Potencial Reaproveitado",
      "Morte",
      "",
      0,
      `Voc\xEA absorve os momentos desperdi\xE7ados de outros seres. Uma vez por rodada, quando passa num teste de resist\xEAncia, voc\xEA ganha 2 PE tempor\xE1rios cumulativos. Os pontos desaparecem no final da cena.
Afinidade: voc\xEA ganha 3 PE tempor\xE1rios, em vez de 2.`,
    ],
    [
      "Surto Temporal",
      "Morte",
      "Morte 2",
      3,
      `A sua percep\xE7\xE3o temporal se torna distorcida e espiralizada, fazendo com que a no\xE7\xE3o de passagem do tempo nunca mais seja a mesma para voc\xEA. Uma vez por cena, durante seu turno, voc\xEA pode gastar 3 PE para realizar uma a\xE7\xE3o padr\xE3o adicional. Pr\xE9-requisito: Morte 2.
Afinidade: em vez de uma vez por cena, voc\xEA pode usar este poder uma vez por turno.`,
    ],
    [
      "\xDAltimo Suspiro",
      "Morte",
      "Morte 1",
      2,
      `A primeira vez que um ser reduzir seus pontos de vida a 0 em uma cena, voc\xEA pode gastar 2 PE e uma rea\xE7\xE3o para causar 2d6+5 pontos de dano de Morte de volta, desde que seu alvo esteja em alcance Curto. Pr\xE9-requisito: Morte 1.
Afinidade: o dano sobe para 4d6+5 pontos de dano de Morte. Adicionalmente, voc\xEA tem a op\xE7\xE3o de curar um aliado em alcance curto em 4d6+5 PV ao inv\xE9s de causar dano em um inimigo.`,
    ],
    [
      "Anatomia Insana",
      "Sangue",
      "Sangue 2",
      0,
      `O seu corpo \xE9 transfigurado e parece desenvolver um instinto pr\xF3prio separado da sua consci\xEAncia. Voc\xEA tem 50% de chance (resultado par em 1d4) de ignorar o dano adicional de um acerto cr\xEDtico ou ataque furtivo. Pr\xE9-requisito: Sangue 2.
Afinidade: voc\xEA \xE9 imune aos efeitos de acertos cr\xEDticos e ataques furtivos.`,
    ],
    [
      "Arma de Sangue",
      "Sangue",
      "",
      2,
      `O Sangue devora parte de seu corpo e se manifesta como parte de voc\xEA. Voc\xEA pode gastar uma a\xE7\xE3o de movimento e 2 PE para produzir garras, chifres ou uma l\xE2mina de sangue cristalizado que brota de seu antebra\xE7o. \xC9 considerada uma arma simples, corpo a corpo e leve, que voc\xEA n\xE3o precisa empunhar e causa 1d6 pontos de dano de Sangue. Uma vez por turno, quando voc\xEA usa a a\xE7\xE3o agredir, pode gastar 1 PE para fazer um ataque adicional com essa arma. A arma dura at\xE9 o fim da cena, e ent\xE3o se desfaz numa po\xE7a de sangue coagulado.
Afinidade: a arma se torna parte permanente de voc\xEA e causa 1d10 pontos de dano de Sangue.`,
    ],
    [
      "Chacinar",
      "Sangue",
      "",
      0,
      `Ao atacar um ser que esteja machucado, voc\xEA recebe +2 de dano no ataque e reduz 1 na sua margem de amea\xE7a.
Afinidade: o dano aumenta para +5 e a margem de amea\xE7a agora \xE9 reduzida em 2.`,
    ],
    [
      "Determina\xE7\xE3o",
      "Sangue",
      "Sangue 2",
      0,
      `Independentemente da raz\xE3o, a adrenalina do momento desperta sua determina\xE7\xE3o. Sempre que falhar em um teste de per\xEDcia, voc\xEA recebe um b\xF4nus cumulativo de +2 no pr\xF3ximo teste. Esse b\xF4nus \xE9 consumido ao obter sucesso e pode acumular at\xE9 um m\xE1ximo de +10. Pr\xE9-requisito: Sangue 2.
Afinidade: quando atingir o b\xF4nus m\xE1ximo, voc\xEA pode troc\xE1-lo por uma a\xE7\xE3o padr\xE3o adicional, adicionar +10 ao dano de seu pr\xF3ximo ataque, ou ganhar +10 na Defesa contra o pr\xF3ximo ataque.`,
    ],
    [
      "Devorar",
      "Sangue",
      "Sangue 1",
      2,
      `Ao realizar um golpe final em uma v\xEDtima, voc\xEA pode consumir sua carne e sangue com uma rea\xE7\xE3o e gastando 2 PE, ganhando 2d8+2 PV tempor\xE1rios at\xE9 o pr\xF3ximo descanso. Essa habilidade n\xE3o \xE9 acumul\xE1vel. Ao usar essa habilidade pela primeira vez, voc\xEA recebe 3d6 de dano mental e, a partir da segunda, passa a receber 1d6. Pr\xE9-requisito: Sangue 1.
Afinidade: aumenta a vida tempor\xE1ria ganha para 4d8+2.`,
    ],
    [
      "Enxergar Atrav\xE9s da Dor",
      "Sangue",
      "Sangue 1",
      0,
      `Assim como uma criatura de Sangue, voc\xEA literalmente v\xEA atrav\xE9s da dor: percebe pequenas varia\xE7\xF5es nas correntes de ar e se orienta por mudan\xE7as sutis ao seu redor. Voc\xEA ganha a habilidade de percep\xE7\xE3o \xE0s cegas e se torna imune a condi\xE7\xF5es que afetam os sentidos. Pr\xE9-requisito: Sangue 1.
Afinidade: voc\xEA recebe +5 em testes de Percep\xE7\xE3o e +5 em testes de Sobreviv\xEAncia para rastrear. Al\xE9m disso, durante uma cena de combate, voc\xEA sempre conhece a localiza\xE7\xE3o de todos os seres que sofreram qualquer tipo de dano f\xEDsico na rodada anterior e n\xE3o pode ser surpreendido por eles.`,
    ],
    [
      "F\xEDsico Atroz",
      "Sangue",
      "",
      0,
      `Voc\xEA recebe um deslocamento de escalada igual ao seu deslocamento normal. Al\xE9m disso, escolha entre For\xE7a e Vigor: voc\xEA adiciona o valor do atributo escolhido aos seus PE e em testes para resistir a manobras.
Afinidade: o deslocamento de escalada aumenta para 18 metros (ou o que for maior). Al\xE9m disso, voc\xEA recebe +5 em testes de Atletismo.`,
    ],
    [
      "Imbuir Sistema",
      "Sangue",
      "Sangue 2",
      0,
      `Uma vez por rodada voc\xEA pode usar uma a\xE7\xE3o livre para mudar o local da concentra\xE7\xE3o do Paranormal em uma parte do seu corpo. Cabe\xE7a: Faro, Vis\xE3o na Penumbra e +2 em Observar e Ouvir. Articula\xE7\xF5es: +2 em Atletismo, Acrobacia e Reflexos. Pernas: deslocamento +3m e ignora terreno dif\xEDcil. Bra\xE7os: +2 em ataques corpo a corpo e +2 espa\xE7os. Cora\xE7\xE3o: +20 em Fortitude e RD 2 a dano f\xEDsico. Pr\xE9-requisito: Sangue 2.
Afinidade: voc\xEA pode imbuir duas partes do corpo ao mesmo tempo.`,
    ],
    [
      "Instinto da Besta",
      "Sangue",
      "",
      0,
      `A entidade de Sangue controla sua corrente sangu\xEDnea o ajudando a realizar a\xE7\xF5es que ele n\xE3o saberia. Voc\xEA se torna proficiente em uma arma em que n\xE3o seja. Caso j\xE1 seja proficiente em todos os tipos, voc\xEA recebe +1 na margem de amea\xE7a de seus ataques.
Afinidade: voc\xEA reduz a categoria dessa mesma arma em I.`,
    ],
    [
      "La\xE7os de Irmandade",
      "Sangue",
      "",
      2,
      `Ao adquirir este poder, voc\xEA deve escolher um aliado volunt\xE1rio para se tornar seu parceiro. Cada um pode ter apenas um parceiro. Voc\xEA e seu parceiro sempre sabem a dire\xE7\xE3o em que o outro est\xE1 e, como a\xE7\xE3o livre, voc\xEA pode transmitir uma emo\xE7\xE3o para ele. Ao ver o seu parceiro ser atacado, voc\xEA pode gastar 2 PE e uma rea\xE7\xE3o para ele ganhar uma resist\xEAncia igual ao seu Vigor a esse dano.
Afinidade: adicionalmente, ao ver o seu parceiro recebendo dano mental, voc\xEA pode gastar 4 PE para que o dano seja dividido igualmente entre voc\xEAs dois.`,
    ],
    [
      "Parede Indestrut\xEDvel",
      "Sangue",
      "",
      0,
      `A entidade de Sangue lhe fortifica ao sentir que seu corpo est\xE1 sob amea\xE7a. Voc\xEA recebe +5 em testes de manobra feitos contra voc\xEA. Caso ven\xE7a no teste, voc\xEA pode gastar sua rea\xE7\xE3o para fazer um teste de manobra ou de ataque desarmado contra esse mesmo alvo.
Afinidade: aumenta o b\xF4nus para +10 nos testes. Caso ven\xE7a, pode realizar a manobra ou ataque com uma a\xE7\xE3o livre ao inv\xE9s de uma rea\xE7\xE3o.`,
    ],
    [
      "Sadomasoquismo",
      "Sangue",
      "",
      0,
      `Sentir e infligir dor te motivam e te d\xE3o prazer. Sempre que sofrer 10 pontos de dano de qualquer tipo, voc\xEA ganha +2 PE tempor\xE1rio.
Afinidade: o b\xF4nus recebido aumenta para +4 PE.`,
    ],
    [
      "Sangue de Ferro",
      "Sangue",
      "",
      0,
      `O seu sangue flui de forma paranormal e agressiva, concedendo vigor n\xE3o natural. Voc\xEA recebe +2 pontos de vida por NEX. Quando sobe de NEX, os PV que recebe por este poder aumentam de acordo. Por exemplo, se escolher este poder em NEX 50%, recebe 20 PV; ao subir para NEX 55%, recebe +2 PV, e assim por diante.
Afinidade: voc\xEA recebe +5 em Fortitude e se torna imune a venenos e doen\xE7as.`,
    ],
    [
      "Sangue Fervente",
      "Sangue",
      "Sangue 2",
      0,
      `A intensidade da dor desperta em voc\xEA sentimentos bestiais e prazerosos que voc\xEA nem imaginava que existiam. Enquanto estiver machucado, voc\xEA recebe +1 em Agilidade ou For\xE7a, \xE0 sua escolha (escolha sempre que este efeito for ativado). Pr\xE9-requisito: Sangue 2.
Afinidade: o b\xF4nus que voc\xEA recebe em Agilidade ou For\xE7a aumenta para +2.`,
    ],
    [
      "Sangue Vivo",
      "Sangue",
      "Sangue 1",
      0,
      `A carnificina n\xE3o pode parar, o Sangue precisa continuar fluindo. Na primeira vez que ficar machucado durante uma cena, voc\xEA recebe cura acelerada 2. Esse efeito nunca cura voc\xEA acima da metade dos PV m\xE1ximos (ou seja, voc\xEA nunca deixa de estar machucado) e termina no fim da cena ou caso voc\xEA perca a condi\xE7\xE3o machucado. Pr\xE9-requisito: Sangue 1.
Afinidade: a cura acelerada aumenta para 5.`,
    ],
    [
      "Vampirismo",
      "Sangue",
      "Sangue 2",
      0,
      `Voc\xEA sente como se estivesse lentamente se transformando em uma criatura bestial de Sangue. Uma vez por cena, ao deixar um alvo machucado, voc\xEA pode gastar uma rea\xE7\xE3o para drenar seu sangue, recebendo um b\xF4nus de dano de Sangue igual \xE0 soma dos valores de For\xE7a e Vigor do alvo. Por exemplo, se o alvo possuir 4 de For\xE7a e 3 de Vigor, voc\xEA recebe +7 de dano de Sangue em todo ataque at\xE9 o fim da cena. Pr\xE9-requisito: Sangue 2.
Afinidade: voc\xEA tamb\xE9m recebe esse b\xF4nus em testes de ataque.`,
    ],
  ];
  var pe =
      "Acrobacia AGI,Adestramento PRE,Artes PRE,Atletismo FOR,Atualidades INT,Ci\xEAncias INT,Crime AGI,Diplomacia PRE,Engana\xE7\xE3o PRE,Fortitude VIG,Furtividade AGI,Iniciativa AGI,Intimida\xE7\xE3o PRE,Intui\xE7\xE3o PRE,Investiga\xE7\xE3o INT,Luta FOR,Medicina INT,Ocultismo INT,Percep\xE7\xE3o PRE,Pilotagem AGI,Pontaria AGI,Profiss\xE3o INT,Reflexos AGI,Religi\xE3o PRE,Sobreviv\xEAncia INT,T\xE1tica INT,Tecnologia INT,Vontade PRE"
        .split(",")
        .map((r) => r.split(" ")),
    h = {
      Acadêmico: {
        sk: ["Ci\xEAncias", "Investiga\xE7\xE3o"],
        pow: "Saber \xE9 Poder",
        desc: "Quando faz um teste usando Intelecto, pode gastar 2 PE para receber +5 nesse teste.",
      },
      "Agente de Sa\xFAde": {
        sk: ["Intui\xE7\xE3o", "Medicina"],
        pow: "T\xE9cnica Medicinal",
        desc: "Sempre que cura um personagem, voc\xEA adiciona seu Intelecto no total de PV curados.",
      },
      Amnésico: {
        sk: [],
        pow: "Vislumbres do Passado",
        desc: "Uma vez por sess\xE3o, teste Intelecto DT 10 para reconhecer uma pessoa ou lugar anterior \xE0 amn\xE9sia. Sucesso concede 1d4 PE tempor\xE1rios e, a crit\xE9rio do mestre, uma informa\xE7\xE3o \xFAtil. O mestre escolhe as duas per\xEDcias.",
      },
      Artista: {
        sk: ["Artes", "Engana\xE7\xE3o"],
        pow: "Magnum Opus",
        desc: "Uma vez por miss\xE3o, fa\xE7a um personagem reconhecer voc\xEA em uma intera\xE7\xE3o. Contra ele, +5 em testes de Presen\xE7a e suas per\xEDcias. O mestre pode estender o benef\xEDcio a outros reconhecimentos.",
      },
      Atleta: {
        sk: ["Acrobacia", "Atletismo"],
        pow: "110%",
        desc: "Quando faz um teste de per\xEDcia usando For\xE7a ou Agilidade (exceto Luta e Pontaria), pode gastar 2 PE para receber +5 nesse teste.",
      },
      Blaster: {
        sk: ["Ci\xEAncias", "Profiss\xE3o"],
        pow: "F\xF3rmula Explosiva",
        desc: "Especialista em explosivos; recebe b\xF4nus e resist\xEAncia ao lidar com artefatos incendi\xE1rios e explosivos.",
      },
      Bodyguard: {
        sk: ["Fortitude", "Percep\xE7\xE3o"],
        pow: "Escudo Humano",
        desc: "Pode interceptar ataques direcionados a aliados adjacentes usando sua rea\xE7\xE3o.",
      },
      Chef: {
        sk: ["Fortitude", "Profiss\xE3o"],
        pow: "Ingrediente Secreto",
        desc: "Em interl\xFAdio, use alimentar-se para cozinhar. Voc\xEA e os demais que tamb\xE9m se alimentarem recebem os benef\xEDcios de dois pratos, inclusive o mesmo duas vezes.",
      },
      Cosplayer: {
        sk: ["Artes", "Vontade"],
        pow: "N\xE3o \xE9 Fantasia, \xE9 Cosplay!",
        desc: "Voc\xEA pode usar Artes para se disfar\xE7ar no lugar de Engana\xE7\xE3o. Um cosplay relacionado ao teste de per\xEDcia concede +2 nesse teste.",
      },
      Criminoso: {
        sk: ["Crime", "Furtividade"],
        pow: "O Crime Compensa",
        desc: "Ao fim da miss\xE3o, escolha um item que encontrou. Na pr\xF3xima miss\xE3o, ele n\xE3o conta no limite de itens da patente.",
      },
      "Cultista Arrependido": {
        sk: ["Ocultismo", "Religi\xE3o"],
        pow: "Tra\xE7os do Outro Lado",
        desc: "Voc\xEA possui um poder paranormal \xE0 sua escolha, mas come\xE7a o jogo com metade da Sanidade normal.",
      },
      Desgarrado: {
        sk: ["Fortitude", "Sobreviv\xEAncia"],
        pow: "Calejado",
        desc: "Voc\xEA recebe +1 PV para cada 5% de NEX.",
      },
      Diplomata: {
        sk: ["Atualidades", "Diplomacia"],
        pow: "Conex\xF5es",
        desc: "Voc\xEA recebe +2 em Diplomacia. Se puder consultar um contato com o conhecimento adequado, gaste 10 minutos e 2 PE para substituir um teste relacionado \xE0 especialidade dele por Diplomacia at\xE9 o fim da cena.",
      },
      Engenheiro: {
        sk: ["Profiss\xE3o", "Tecnologia"],
        pow: "Ferramentas Favoritas",
        desc: "Um item a sua escolha (exceto armas) conta como uma categoria abaixo para voc\xEA.",
      },
      Executivo: {
        sk: ["Diplomacia", "Profiss\xE3o"],
        pow: "Processo Otimizado",
        desc: "Sempre que faz um teste de per\xEDcia durante um teste estendido, pode pagar 2 PE para receber +5 nesse teste.",
      },
      Experimento: {
        sk: ["Atletismo", "Fortitude"],
        pow: "Muta\xE7\xE3o",
        desc: "Voc\xEA recebe resist\xEAncia a dano 2 e +2 em uma per\xEDcia \xE0 sua escolha baseada em For\xE7a, Agilidade ou Vigor.",
      },
      Explorador: {
        sk: ["Fortitude", "Sobreviv\xEAncia"],
        pow: "Manual do Sobrevivente",
        desc: "Gaste 2 PE para receber +5 ao resistir a armadilhas, clima, doen\xE7as, fome, sede, fuma\xE7a, sono, sufocamento ou veneno, mesmo de origem paranormal. No interl\xFAdio, condi\xE7\xF5es prec\xE1rias de sono contam como normais.",
      },
      "Fan\xE1tico por Criaturas": {
        sk: ["Investiga\xE7\xE3o", "Ocultismo"],
        pow: "Conhecimento Oculto",
        desc: "Com pistas suficientes, use Ocultismo para descobrir as caracter\xEDsticas da criatura sem revelar sua identidade ou tipo espec\xEDfico. Ao passar no teste de identifica\xE7\xE3o, receba +2 nos testes contra ela at\xE9 o fim da miss\xE3o.",
      },
      Fotógrafo: {
        sk: ["Artes", "Percep\xE7\xE3o"],
        pow: "Atrav\xE9s da Lente",
        desc: "Ao analisar fotos ou observar pela c\xE2mera, gaste 2 PE para receber +5 em Investiga\xE7\xE3o, Percep\xE7\xE3o ou um teste para obter pistas. Desloque-se \xE0 metade da velocidade enquanto olha pela lente.",
      },
      "Inventor Paranormal": {
        sk: ["Profiss\xE3o", "Vontade"],
        pow: "Inven\xE7\xE3o Paranormal",
        desc: "Escolha um ritual de 1\xBA c\xEDrculo para um invento de categoria 0 e 1 espa\xE7o. Use a a\xE7\xE3o do ritual (no m\xEDnimo padr\xE3o) e teste Profiss\xE3o (engenheiro), DT 15 mais 5 por ativa\xE7\xE3o anterior na miss\xE3o. Sucesso produz o efeito b\xE1sico sem custo de PE. Falha emperra o invento. Uma a\xE7\xE3o de interl\xFAdio o conserta e reinicia a DT. Voc\xEA pode trocar o ritual no in\xEDcio da miss\xE3o.",
      },
      Investigador: {
        sk: ["Investiga\xE7\xE3o", "Percep\xE7\xE3o"],
        pow: "Faro para Pistas",
        desc: "Uma vez por cena, quando procurar pistas, pode gastar 1 PE para receber +5 no teste.",
      },
      "Jovem M\xEDstico": {
        sk: ["Ocultismo", "Religi\xE3o"],
        pow: "A Culpa \xE9 das Estrelas",
        desc: "Escolha um n\xFAmero de 1 a 6. No in\xEDcio da cena, voc\xEA pode gastar 1 PE e rolar 1d6. Se acertar, receba +2 nos testes de per\xEDcia at\xE9 o fim da cena e volte a ter um n\xFAmero da sorte. Se errar, acrescente mais um n\xFAmero na pr\xF3xima tentativa.",
      },
      "Legista do Turno da Noite": {
        sk: ["Ci\xEAncias", "Medicina"],
        pow: "Luto Habitual",
        desc: "Sofra metade do dano mental ao presenciar cenas que o mestre considere rotineiras para um legista. Em primeiros socorros ou necropsia, gaste 2 PE para receber +5 em Medicina.",
      },
      Lutador: {
        sk: ["Luta", "Reflexos"],
        pow: "M\xE3o Pesada",
        desc: "Voc\xEA recebe +2 em rolagens de dano com ataques corpo a corpo.",
      },
      Magnata: {
        sk: ["Diplomacia", "Pilotagem"],
        pow: "Patrocinador da Ordem",
        desc: "Seu limite de cr\xE9dito \xE9 sempre considerado um acima do atual.",
      },
      Mateiro: {
        sk: ["Percep\xE7\xE3o", "Sobreviv\xEAncia"],
        pow: "Mapa Celeste",
        desc: "Com o c\xE9u vis\xEDvel, voc\xEA identifica os pontos cardeais e encontra lugares que j\xE1 visitou. Gaste 2 PE para repetir um teste de Sobreviv\xEAncia e ficar com o melhor resultado. No interl\xFAdio, sono prec\xE1rio conta como normal.",
      },
      Mercenário: {
        sk: ["Iniciativa", "Intimida\xE7\xE3o"],
        pow: "Posi\xE7\xE3o de Combate",
        desc: "No primeiro turno de cada cena de a\xE7\xE3o, 2 PE d\xE3o uma a\xE7\xE3o de movimento extra.",
      },
      Mergulhador: {
        sk: ["Atletismo", "Fortitude"],
        pow: "F\xF4lego de Nadador",
        desc: "Voc\xEA ganha 5 PV e pode prender a respira\xE7\xE3o por um n\xFAmero de rodadas igual ao dobro do Vigor. Se passar em Atletismo para nadar, avance seu deslocamento inteiro.",
      },
      Militar: {
        sk: ["Pontaria", "T\xE1tica"],
        pow: "Para Bellum",
        desc: "Voc\xEA recebe +2 em rolagens de dano com armas de fogo.",
      },
      Motorista: {
        sk: ["Pilotagem", "Reflexos"],
        pow: "M\xE3os no Volante",
        desc: "Estar em um ve\xEDculo em movimento n\xE3o penaliza seus ataques. Enquanto pilota, voc\xEA pode gastar 2 PE para somar +5 a um teste de Pilotagem ou de resist\xEAncia.",
      },
      "Nerd Entusiasta": {
        sk: ["Ci\xEAncias", "Tecnologia"],
        pow: "O Inteligent\xE3o",
        desc: "O b\xF4nus obtido ao usar a a\xE7\xE3o de interl\xFAdio Ler aumenta em +1 dado.",
      },
      Operário: {
        sk: ["Fortitude", "Profiss\xE3o"],
        pow: "Ferramenta de Trabalho",
        desc: "Com aprova\xE7\xE3o do mestre, escolha uma arma simples ou t\xE1tica usada como ferramenta na profiss\xE3o. Voc\xEA sabe us\xE1-la e recebe +1 no ataque, dano e margem de amea\xE7a.",
      },
      Policial: {
        sk: ["Percep\xE7\xE3o", "Pontaria"],
        pow: "Patrulha",
        desc: "Voc\xEA recebe +2 em Defesa.",
      },
      Profetizado: {
        sk: ["Vontade"],
        pow: "Luta ou Fuga",
        desc: "Escolha uma per\xEDcia ligada \xE0 premoni\xE7\xE3o da sua morte. Voc\xEA \xE9 treinado nela e em Vontade e recebe +2 em Vontade. Quando surge um sinal dessa premoni\xE7\xE3o, voc\xEA ganha 2 PE tempor\xE1rios at\xE9 o fim da cena.",
      },
      Psicólogo: {
        sk: ["Intui\xE7\xE3o", "Profiss\xE3o"],
        pow: "Terapia",
        desc: "Voc\xEA pode substituir Diplomacia por Profiss\xE3o (psic\xF3logo). Uma vez por rodada, se voc\xEA ou um aliado em alcance curto falhar em uma resist\xEAncia contra um efeito que causa dano mental, gaste 2 PE para substituir o resultado por um teste de Profiss\xE3o (psic\xF3logo).",
      },
      Religioso: {
        sk: ["Religi\xE3o", "Vontade"],
        pow: "Acalentar",
        desc: "Voc\xEA recebe +5 em testes de Religi\xE3o para acalmar. Ao acalmar um aliado, ele recupera 1d6 + PRE de Sanidade.",
      },
      "Rep\xF3rter Investigativo": {
        sk: ["Atualidades", "Investiga\xE7\xE3o"],
        pow: "Encontrar a Verdade",
        desc: "Ao persuadir ou mudar uma atitude, voc\xEA pode usar Investiga\xE7\xE3o em vez de Diplomacia. Em um teste de Investiga\xE7\xE3o, pode gastar 2 PE para somar +5.",
      },
      "Servidor P\xFAblico": {
        sk: ["Intui\xE7\xE3o", "Vontade"],
        pow: "Esp\xEDrito C\xEDvico",
        desc: "Sempre que faz um teste para prestar ajuda, pode gastar 1 PE para aumentar o b\xF4nus concedido em +2.",
      },
      "Te\xF3rico da Conspira\xE7\xE3o": {
        sk: ["Investiga\xE7\xE3o", "Ocultismo"],
        pow: "Eu J\xE1 Sabia",
        desc: "Voc\xEA recebe resist\xEAncia a dano mental igual ao seu Intelecto.",
      },
      "T.I.": {
        sk: ["Investiga\xE7\xE3o", "Tecnologia"],
        pow: "Motor de Busca",
        desc: "Com internet e a crit\xE9rio do mestre, pague 2 PE para substituir um teste de per\xEDcia por Tecnologia.",
      },
      "Trabalhador Rural": {
        sk: ["Adestramento", "Sobreviv\xEAncia"],
        pow: "Desbravador",
        desc: "Gaste 2 PE para +5 em Adestramento ou Sobreviv\xEAncia. Independentemente do gasto, ignore a penalidade de deslocamento por terreno dif\xEDcil.",
      },
      Trambiqueiro: {
        sk: ["Crime", "Engana\xE7\xE3o"],
        pow: "Impostor",
        desc: "Uma vez por cena, pode gastar 2 PE para substituir um teste de per\xEDcia qualquer por Engana\xE7\xE3o.",
      },
      Universitário: {
        sk: ["Atualidades", "Investiga\xE7\xE3o"],
        pow: "Dedica\xE7\xE3o",
        desc: "Voc\xEA recebe +1 PE e, a cada NEX \xEDmpar (15%, 25%...), recebe +1 PE adicional. Seu limite de PE por turno aumenta em +1.",
      },
      Vítima: {
        sk: ["Reflexos", "Vontade"],
        pow: "Cicatrizes Psicol\xF3gicas",
        desc: "Voc\xEA recebe +1 de Sanidade para cada 5% de NEX.",
      },
    };
  Object.assign(h, {
    "Doador de Mem\xF3rias": {
      sk: ["Vontade", "Intui\xE7\xE3o"],
      pow: "Lembran\xE7a Emprestada",
      desc: "1/cena, ap\xF3s ver um aliado testar uma per\xEDcia, 2 PE: +5 no seu pr\xF3ximo teste dela.",
    },
  });
  Object.assign(h, {
    "Ex-presidi\xE1rio": {
      sk: ["Crime", "Intimida\xE7\xE3o"],
      pow: "Casca Grossa",
      desc: "+2 para resistir a intimida\xE7\xE3o ou amea\xE7as.",
    },
  });
  Object.assign(h, {
    "Filho de Celebridade": {
      sk: ["Diplomacia"],
      pow: "Nome Conhecido",
      desc: "+5 em testes de Presen\xE7a para obter favores de quem conhece sua fam\xEDlia.",
    },
  });
  Object.assign(h, {
    Mímico: {
      sk: ["Artes", "Engana\xE7\xE3o"],
      pow: "Imita\xE7\xE3o Perfeita",
      desc: "+5 em Engana\xE7\xE3o para imitar algu\xE9m que conhece.",
    },
  });
  Object.assign(h, {
    "Sobrevivente de Seita": {
      sk: ["Ocultismo", "Vontade"],
      pow: "Trauma Familiar",
      desc: "1/cena, 2 PE: reconhece s\xEDmbolos e pr\xE1ticas de cultos.",
    },
  });
  Object.assign(h, {
    "Lutador de Luta Livre": {
      sk: ["Luta", "Engana\xE7\xE3o"],
      pow: "Aguenta o Tranco",
      desc: "1/cena, 2 PE: reduz 1d8 de um dano corpo a corpo.",
    },
  });
  var $ = (r) =>
      h[r]?.custo ??
      ({
        Acadêmico: 2,
        Atleta: 2,
        Diplomata: 2,
        Executivo: 2,
        Explorador: 2,
        Fotógrafo: 2,
        Investigador: 1,
        "Jovem M\xEDstico": 1,
        Mateiro: 2,
        "Legista do Turno da Noite": 2,
        Mercenário: 2,
        Motorista: 2,
        Psicólogo: 2,
        "Rep\xF3rter Investigativo": 2,
        "Servidor P\xFAblico": 1,
        "T.I.": 2,
        "Trabalhador Rural": 2,
        Trambiqueiro: 2,
        "Doador de Mem\xF3rias": 2,
        "Sobrevivente de Seita": 2,
        "Lutador de Luta Livre": 2,
      }[r] ||
        0),
    le = Object.keys(h),
    T = {
      Arqueiro: [
        ["Arquearia", "Profici\xEAncia em armas de disparo; +1 dado de dano e soma PRE ao dano."],
        [
          "Sentido de Ca\xE7a",
          "2 PE, Percep\xE7\xE3o DT 20: +5 em ataque ou dano (NEX 65: +1 PE, +10, podendo dividir +5 em ataque e +5 em dano; NEX 99: +2 PE, +15). Recarga vira a\xE7\xE3o livre.",
        ],
        ["Disparo R\xE1pido", "2 PE para um segundo ataque; +1 PE por ataque extra al\xE9m dele."],
        ["Ca\xE7ador Letal", "Margem de amea\xE7a aumenta at\xE9 igualar sua PRE; multiplicador +2."],
      ],
      Enxadrista: [
        ["Pe\xE3o", "1/cena, 2 PE (a\xE7\xE3o livre): a\xE7\xE3o de movimento extra."],
        [
          "En Passant",
          "Aliado em alcance curto sofre investida: rea\xE7\xE3o e 2 PE para atacar; se acertar, interrompe a investida.",
        ],
        ["Roque", "1/cena, troca de lugar com aliado adjacente (a\xE7\xE3o livre). Usos extras: 3 PE."],
        [
          "Xeque",
          "1/miss\xE3o, quando um aliado entra na condi\xE7\xE3o morrendo: 8 PE e a\xE7\xE3o padr\xE3o. Um inimigo em alcance curto fica Pasmo por 3 rodadas enquanto voc\xEA mantiver linha de vis\xE3o; se voc\xEA desviar o olhar ou a vis\xE3o for bloqueada, ele fica Apavorado at\xE9 o fim da cena.",
        ],
      ],
      Estrategista: [
        [
          "An\xE1lise T\xE1tica",
          "1/rodada, a\xE7\xE3o de movimento e 2 PE: voc\xEA e aliados em alcance m\xE9dio recebem +2 em ataque contra o alvo at\xE9 seu pr\xF3ximo turno. NEX 35: 3 PE, +2+INT. NEX 65: 5 PE, +5+INT.",
        ],
        [
          "Antecipa\xE7\xE3o",
          "1/cena, rea\xE7\xE3o e 2 PE: alvo em alcance m\xE9dio recebe +5 na Defesa ou Esquiva contra um ataque.",
        ],
        [
          "Plano de Combate",
          "1/cena, a\xE7\xE3o completa e 5 PE: 3 pessoas recebem +5 em ataques e per\xEDcias do plano at\xE9 o fim da cena. N\xE3o acumula com b\xF4nus maior que +5.",
        ],
        [
          "Xeque-Mate",
          "1/cena, a\xE7\xE3o completa e 10 PE: aliados recebem +10 em ataque contra um inimigo at\xE9 o fim da rodada; 1\xBA acerto de cada um +3d10.",
        ],
      ],
      Pirotécnico: [
        [
          "Efeito Surpresa",
          "1/rodada, 2 PE. Clar\xE3o (Fort: ofuscado), Estampido (Vontade: desprevenido) ou Fuma\xE7a (1 rodada, camuflagem leve aos aliados).",
        ],
        [
          "Combust\xE3o R\xE1pida",
          "Efeito Surpresa custa 1 PE. Fagulhas: 3d6 fogo e em chamas (Reflexos metade e evita). Duplo Disparo: 2 efeitos, 1 PE cada.",
        ],
        [
          "Rea\xE7\xE3o em Cadeia",
          "+2 PE: atinge o alvo e inimigos em alcance curto; Fuma\xE7a d\xE1 camuflagem total; Clar\xE3o cega 1 rodada.",
        ],
        [
          "Grand Finale",
          "1/cena, a\xE7\xE3o padr\xE3o e 5 PE, alcance m\xE9dio: 6d6 fogo + 6d6 Energia (exige afinidade), cegos e atordoados (Fort: metade, sem atordoar). Aliados recebem +5 de Defesa.",
        ],
      ],
      "Atirador Silencioso": [
        [
          "Zona Silenciosa",
          "2 PE para se esconder, +2 Furtividade; atacando alvo desatento na pr\xF3xima rodada, +1d20. Mirando a rodada toda, +1 dado de dano.",
        ],
        [
          "Sil\xEAncio Mortal",
          "1/rodada, furtivo, 4 PE: disparo extra com o movimento; perde furtividade e fica im\xF3vel.",
        ],
        [
          "Sombra Viva",
          "Furtivo, 3 PE: mova-se sem penalidade e troque de esconderijo sem teste; -5 para perceberem voc\xEA.",
        ],
        [
          "Disparo Fantasma",
          "1/cena, furtivo, a\xE7\xE3o completa e 8 PE: +2d20, margem +3, multiplicador +1, +6d12 e atordoa (Fort DT 20). -10 para acharem voc\xEA.",
        ],
      ],
      "Rastreador Noturno": [
        [
          "Rastreador de Tens\xE3o",
          "Percep\xE7\xE3o no lugar de Iniciativa se houver emboscada. 2 PE e a\xE7\xE3o padr\xE3o: localiza um ser oculto em alcance curto (DT limite PE + AGI). Cr\xEDticos nesses ambientes +4d10.",
        ],
        [
          "Golpe na Penumbra",
          "Alvo em penumbra/escuro ou que n\xE3o percebeu voc\xEA: +2 ataque, +2d8 dano.",
        ],
        [
          "Cerco Silencioso",
          "Ao acertar, 3 PE: alvo Desprevenido contra o pr\xF3ximo ataque aliado e -5 deslocamento.",
        ],
        [
          "Predador do Escuro",
          "No escuro ou em cobertura parcial, ataques \xE0 dist\xE2ncia exigem teste de Percep\xE7\xE3o para mirar em voc\xEA.",
        ],
      ],
      "Ar\xEDete de Batalha": [
        ["Carga de Impacto", "Investida ou 6 m em linha reta, 1 PE: +2 ataque, +1d8 dano."],
        ["Romper Linha", "Acerto ap\xF3s mover, 2 PE: empurra 3 m e avan\xE7a sem ataque de oportunidade."],
        [
          "Ar\xEDete Impar\xE1vel",
          "Empurrar contra obst\xE1culo/inimigo: ambos sofrem 3d8 de dano de impacto; Ca\xEDdo (Fort DT limite PE + FOR).",
        ],
        [
          "Investida Catacl\xEDsmica",
          "1/cena, 6 PE: investida de 2x deslocamento, ataca todos no caminho, +4d10.",
        ],
      ],
      Retaliador: [
        [
          "Dor Convertida",
          "Ao sofrer 10+ de um golpe, ganha 1 PR (m\xE1x. VIG+2). Ao acertar corpo a corpo, +1d8 por PR gasto. PR some no fim da cena. NEX 40: ganha com 8+ (no PDF, o m\xE1ximo \xE9 VIG).",
        ],
        [
          "Devolu\xE7\xE3o",
          "Sofreu dano corpo a corpo: rea\xE7\xE3o, 2 PE e 1 PR para atacar: +2d6 (at\xE9 10), +3d6 (11\u201324), +4d6 (25+).",
        ],
        [
          "Troca Inevit\xE1vel",
          "Ao acertar, 3 PR: +3d8; alvo (Fort DT 20) sofre membro quebrado/amputado, -2d20 num atributo e atordoado 2 rodadas. Voc\xEA fica exausto 1d4 rodadas.",
        ],
        [
          "Kamikaze",
          "A\xE7\xE3o de movimento, 10 PE, 5 PR, 1d6 rodadas: -5 Defesa; dano corpo a corpo extra: PV 25\u201316 +3d8, 15\u20136 +3d10, 5 ou menos +3d12.",
        ],
      ],
      "Guerreiro de Ringue": [
        [
          "T\xE9cnica R\xE1pida",
          "1 PE at\xE9 o fim da cena: margem +2 (desarmado, leves/\xE1geis) e +1 rea\xE7\xE3o de defesa.",
        ],
        ["Errou, Tomou", "1/rodada, ao Esquivar de ataque corpo a corpo, 2 PE: contra-ataque com +3."],
        [
          "Velocidade Opressora",
          "1/rodada, ao acertar, 3 PE, Acrobacia contra Reflexos: Costas (desprevenido e +5 no pr\xF3ximo turno) ou Ponto Fraco (+2d8).",
        ],
        [
          "Campe\xE3o Invicto",
          "Multiplicador +1 e +1 dado. 1/cena, a\xE7\xE3o de movimento e 6 PE: T\xE9cnica R\xE1pida e Velocidade sem PE; cr\xEDtico com Errou, Tomou atordoa (Fort DT 20).",
        ],
      ],
      Cartomante: [
        [
          "O Mago",
          "Antes da cena, 1 PE, 1d20 para voc\xEA/aliado: \xEDmpar, treino numa per\xEDcia at\xE9 o fim da miss\xE3o; par, +1 atributo na cena.",
        ],
        [
          "O Diabo",
          "1/cena, a\xE7\xE3o completa e 2 PE: revela falha de um NPC; +5 em Diplomacia, Engana\xE7\xE3o, Intimida\xE7\xE3o e Intui\xE7\xE3o no 1\xBA uso.",
        ],
        ["A Sacerdotisa", "1/cena, 5 PE: passa automaticamente num teste de pista."],
        ["O Louco", "Aprende o ritual Conhecendo o Medo."],
      ],
      Receptáculo: [
        ["Olhos do Diabo", "1/cena, 2 PE e 1 SAN: pergunta ao mestre sobre algo em alcance m\xE9dio."],
        [
          "Voz do Hospedeiro",
          "A\xE7\xE3o padr\xE3o e 3 PE, alcance curto, Vontade (DT PRE): -3 Defesa at\xE9 o fim da pr\xF3xima cena.",
        ],
        [
          "Corpo Compartilhado",
          "1/rodada, 3 PE: +2d20 em per\xEDcia; Vontade DT 15 ou o Diabo controla uma a\xE7\xE3o.",
        ],
        ["Aquele que Habita", "1/cena, 10 PE e a\xE7\xE3o completa: presen\xE7a do Diabo por 3 rodadas."],
      ],
    },
    K = {
      Combatente: [20, 4, 2, 2, 12, 3, 6, 3, 2],
      Especialista: [16, 3, 3, 3, 16, 4, 8, 4, 7],
      Ocultista: [12, 2, 4, 4, 20, 5, 10, 5, 5],
      Sobrevivente: [8, 2, 2, 1, 8, 2, 6, 2, 1],
      Mundano: [8, 0, 1, 0, 8, 0, 4, 0, 1],
    };
  K["Sem classe"] = K.Mundano;
  var W = [10, 40, 65, 99];
  T.Aniquilador = [
    [
      "A Favorita",
      "Escolha uma arma favorita (bot\xE3o Favoritar, na aba Invent\xE1rio). A categoria dela diminui em 1.",
    ],
    [
      "T\xE9cnica Secreta",
      "A categoria da arma favorita diminui em 2. Ao atacar com ela, gaste 2 PE por efeito. Amplo: atinge um alvo adicional adjacente ao principal (acumulativo). Destruidor: +1 no multiplicador de cr\xEDtico.",
    ],
    [
      "T\xE9cnica Sublime",
      "Novas op\xE7\xF5es na T\xE9cnica Secreta. Letal: +2 na margem de amea\xE7a, ou +5 se escolhido duas vezes. Perfurante: ignora 5 pontos de resist\xEAncia do alvo.",
    ],
    [
      "M\xE1quina de Matar",
      "A categoria da arma favorita diminui em 3; ela ganha +2 na margem de amea\xE7a e +1 dado de dano.",
    ],
  ];
  Object.assign(T, {
    "Comandante de Campo": [
      [
        "Inspirar Confian\xE7a",
        "Rea\xE7\xE3o, 2 PE: um aliado em alcance curto refaz um teste rec\xE9m-realizado.",
      ],
      [
        "Estrategista",
        "A\xE7\xE3o padr\xE3o, 1 PE por aliado (limite: INT): no pr\xF3ximo turno, eles ganham uma a\xE7\xE3o de movimento adicional.",
      ],
      [
        "Brecha na Guarda",
        "1/rodada, quando um aliado causa dano em inimigo em alcance curto: rea\xE7\xE3o e 2 PE para voc\xEA ou outro aliado em alcance curto atac\xE1-lo. Inspirar Confian\xE7a e Estrategista passam a alcance m\xE9dio.",
      ],
      [
        "Oficial Comandante",
        "A\xE7\xE3o padr\xE3o, 5 PE: cada aliado vis\xEDvel em alcance m\xE9dio ganha uma a\xE7\xE3o padr\xE3o adicional no pr\xF3ximo turno.",
      ],
    ],
    Guerreiro: [
      ["T\xE9cnica Letal", "+2 na margem de amea\xE7a de ataques corpo a corpo."],
      [
        "Revidar",
        "Ao bloquear um ataque: rea\xE7\xE3o e 2 PE para atacar corpo a corpo o inimigo que o atingiu.",
      ],
      [
        "For\xE7a Opressora",
        "Ao acertar corpo a corpo: 1 PE para derrubar ou empurrar como a\xE7\xE3o livre. Empurrar: +5 no teste a cada 10 de dano causado. Se derrubar, +1 PE para um ataque adicional no alvo ca\xEDdo.",
      ],
      ["Pot\xEAncia M\xE1xima", "Dobra os b\xF4nus num\xE9ricos do Ataque Especial com armas corpo a corpo."],
    ],
    "Opera\xE7\xF5es Especiais": [
      [
        "Iniciativa Aprimorada",
        "+5 em Iniciativa e uma a\xE7\xE3o de movimento adicional na primeira rodada.",
      ],
      ["Ataque Extra", "1/rodada, ao atacar: 2 PE para fazer outro ataque."],
      ["Surto de Adrenalina", "1/rodada: 5 PE para uma a\xE7\xE3o padr\xE3o ou de movimento adicional."],
      ["Sempre Alerta", "Uma a\xE7\xE3o padr\xE3o adicional no in\xEDcio de cada cena de combate."],
    ],
    "Tropa de Choque": [
      ["Casca Grossa", "+1 PV para cada 5% de NEX. Ao bloquear, some seu Vigor \xE0 resist\xEAncia a dano."],
      [
        "Cai Dentro",
        "Quando um inimigo em alcance curto ataca um aliado: rea\xE7\xE3o e 1 PE. Se falhar em Vontade (DT Vigor), ele ataca voc\xEA, se puder alcan\xE7\xE1-lo.",
      ],
      [
        "Duro de Matar",
        "Rea\xE7\xE3o, 2 PE: reduz \xE0 metade um dano n\xE3o paranormal. Em NEX 85%, vale tamb\xE9m para dano paranormal.",
      ],
      [
        "Inquebr\xE1vel",
        "Machucado: +5 Defesa e resist\xEAncia a dano 5. Morrendo: ainda pode agir (regras de morte normais).",
      ],
    ],
    "Atirador de Elite": [
      ["Mira de Elite", "Profici\xEAncia com armas de fogo de balas longas; some INT ao dano delas."],
      [
        "Disparo Letal",
        "Ao Mirar: 1 PE para +2 na margem de amea\xE7a do pr\xF3ximo ataque, at\xE9 o fim do pr\xF3ximo turno.",
      ],
      [
        "Disparo Impactante",
        "Com arma de fogo de calibre grosso: 2 PE para derrubar, desarmar, empurrar ou quebrar \xE0 dist\xE2ncia.",
      ],
      ["Atirar para Matar", "Acerto cr\xEDtico com arma de fogo causa o dano m\xE1ximo, sem rolar."],
    ],
    Infiltrador: [
      [
        "Ataque Furtivo",
        "1/rodada, contra alvo desprevenido (corpo a corpo ou em alcance curto) ou flanqueado: 1 PE para +1d6 de dano (+2d6 em NEX 40%, +3d6 em 65%, +4d6 em 99%).",
      ],
      ["Gatuno", "+5 em Atletismo e Crime; esconde-se com deslocamento normal, sem penalidade."],
      [
        "Assassinar",
        "Movimento, 3 PE: analise um alvo em alcance curto. At\xE9 o fim do pr\xF3ximo turno, o primeiro Ataque Furtivo que causar dano dobra os dados extras; Fortitude evita ficar inconsciente ou morrendo (\xE0 sua escolha).",
      ],
      [
        "Sombra Fugaz",
        "3 PE: ignora a penalidade de \u20133d20 em Furtividade ap\xF3s atacar ou agir de forma chamativa.",
      ],
    ],
    "M\xE9dico de Campo": [
      [
        "Param\xE9dico",
        "Requer treino em Medicina e kit (vale para toda a trilha). A\xE7\xE3o padr\xE3o, 2 PE: cura 2d10 PV de voc\xEA ou aliado adjacente. Em NEX 40%, 65% e 99%, +1d10 opcional por +1 PE cada.",
      ],
      [
        "Equipe de Trauma",
        "A\xE7\xE3o padr\xE3o, 2 PE: remove uma condi\xE7\xE3o negativa de aliado adjacente (exceto Morrendo).",
      ],
      [
        "Resgate",
        "1/rodada: v\xE1 como a\xE7\xE3o livre at\xE9 aliado machucado ou morrendo em alcance curto. Ao cur\xE1-lo ou remover condi\xE7\xE3o, ambos ganham +5 Defesa at\xE9 o pr\xF3ximo turno. Carregar personagens ocupa metade dos espa\xE7os.",
      ],
      [
        "Reanima\xE7\xE3o",
        "1/cena, a\xE7\xE3o completa, 10 PE: revive quem morreu nesta cena (exceto por dano massivo).",
      ],
    ],
    Negociador: [
      [
        "Eloqu\xEAncia",
        "A\xE7\xE3o completa, 1 PE por alvo em alcance curto: Diplomacia, Engana\xE7\xE3o ou Intimida\xE7\xE3o contra Vontade. Fascina enquanto mantiver concentra\xE7\xE3o (a\xE7\xE3o padr\xE3o por rodada). Hostis: +5 e novo teste a cada rodada. Quem resiste fica imune por um dia.",
      ],
      [
        "Discurso Motivador",
        "A\xE7\xE3o padr\xE3o, 4 PE: voc\xEA e aliados em alcance curto ganham +1d20 em per\xEDcias at\xE9 o fim da cena (NEX 65%: 8 PE para +2d20).",
      ],
      ["Eu Conhe\xE7o um Cara", "1/miss\xE3o: pe\xE7a um favor \xE0 sua rede de contatos (o mestre decide)."],
      [
        "Truque de Mestre",
        "5 PE: copia uma habilidade que viu um aliado usar na cena, ignorando pr\xE9-requisitos, mas pagando os custos dela.",
      ],
    ],
    Técnico: [
      ["Invent\xE1rio Otimizado", "Some INT \xE0 For\xE7a para calcular a capacidade de carga."],
      [
        "Remend\xE3o",
        "A\xE7\xE3o completa, 1 PE: remove Quebrado de equipamento adjacente at\xE9 o fim da cena. Equipamentos gerais t\xEAm categoria reduzida em I.",
      ],
      [
        "Improvisar",
        "A\xE7\xE3o completa, 2 PE + 2 por categoria: cria um equipamento geral que dura at\xE9 o fim da cena.",
      ],
      [
        "Preparado para Tudo",
        "Movimento, 3 PE por categoria: voc\xEA j\xE1 tinha o item guardado (exceto armas). Segue as regras de invent\xE1rio.",
      ],
    ],
    Conduíte: [
      ["Ampliar Ritual", "+2 PE ao conjurar: alcance uma categoria maior ou \xE1rea dobrada."],
      ["Acelerar Ritual", "1/rodada: +4 PE para conjurar como a\xE7\xE3o livre."],
      [
        "Anular Ritual",
        "Se for alvo de um ritual: gaste PE igual ao custo pago e ven\xE7a um teste oposto de Ocultismo para cancel\xE1-lo.",
      ],
      ["Canalizar o Medo", "Voc\xEA aprende o ritual Canalizar o Medo."],
    ],
    Flagelador: [
      [
        "Poder do Flagelo",
        "Pague o custo de rituais com PV (2 PV por PE). Esses PV s\xF3 voltam com descanso.",
      ],
      ["Abra\xE7ar a Dor", "Rea\xE7\xE3o, 2 PE: reduz \xE0 metade um dano n\xE3o paranormal."],
      [
        "Absorver Agonia",
        "Ao levar inimigos a 0 PV com um ritual, ganhe PE tempor\xE1rios iguais ao c\xEDrculo.",
      ],
      ["Medo Tang\xEDvel", "Voc\xEA aprende o ritual Medo Tang\xEDvel."],
    ],
    Graduado: [
      [
        "Saber Ampliado",
        "Aprenda um ritual extra de 1\xBA c\xEDrculo e outro a cada novo c\xEDrculo (n\xE3o contam no limite).",
      ],
      [
        "Grim\xF3rio Ritual\xEDstico",
        "Aprenda rituais extras de 1\xBA ou 2\xBA c\xEDrculo iguais ao INT, mais um a cada novo c\xEDrculo. Para us\xE1-los, empunhe o grim\xF3rio e gaste uma a\xE7\xE3o completa.",
      ],
      ["Rituais Eficientes", "+5 na DT para resistir aos seus rituais."],
      ["Conhecendo o Medo", "Voc\xEA aprende o ritual Conhecendo o Medo."],
    ],
    Intuitivo: [
      ["Mente S\xE3", "+5 em testes de resist\xEAncia contra efeitos paranormais."],
      ["Presen\xE7a Poderosa", "Some PRE ao limite de PE por turno, s\xF3 para rituais."],
      [
        "Inabal\xE1vel",
        "Resist\xEAncia a dano mental e paranormal 10. Contra efeito paranormal, passando em Vontade que reduziria o dano \xE0 metade, n\xE3o sofre dano.",
      ],
      ["Presen\xE7a do Medo", "Voc\xEA aprende o ritual Presen\xE7a do Medo."],
    ],
    "L\xE2mina Paranormal": [
      [
        "L\xE2mina Maldita",
        "Aprenda Amaldi\xE7oar Arma (se j\xE1 conhece, custa 1 PE a menos). Ao conjur\xE1-lo, pode atacar com a arma usando Ocultismo.",
      ],
      [
        "Gladiador Paranormal",
        "Cada acerto corpo a corpo d\xE1 2 PE tempor\xE1rios (m\xE1ximo: seu limite de PE; somem no fim da cena).",
      ],
      [
        "Conjura\xE7\xE3o Marcial",
        "1/rodada, ao conjurar ritual de a\xE7\xE3o padr\xE3o: 2 PE para um ataque corpo a corpo como a\xE7\xE3o livre.",
      ],
      ["L\xE2mina do Medo", "Voc\xEA aprende o ritual L\xE2mina do Medo."],
    ],
  });
  Object.assign(T, {
    "Agente Secreto": [
      [
        "Carteirada",
        "Escolha Diplomacia ou Engana\xE7\xE3o: voc\xEA recebe treinamento nela ou, se j\xE1 for treinado, +2. No in\xEDcio de cada miss\xE3o voc\xEA recebe documentos que fornecem privil\xE9gios jur\xEDdicos especiais (identidade verdadeira ou n\xE3o; individuais ou para a equipe, conforme a miss\xE3o). Os benef\xEDcios ficam a crit\xE9rio do mestre, mas em geral incluem acesso a locais restritos ou proibidos, permiss\xE3o para portar armas de fogo e autoridade para assumir a jurisdi\xE7\xE3o de investiga\xE7\xF5es da pol\xEDcia. Pessoas comuns n\xE3o percebem que os documentos s\xE3o falsos, mas ag\xEAncias de seguran\xE7a ou veteranos em Crime podem desconfiar. Contam como itens operacionais que n\xE3o ocupam espa\xE7o, mas cuidado para n\xE3o perd\xEA-los em locais onde novos n\xE3o podem ser fornecidos.",
      ],
      [
        "O Sorriso",
        "+2 em Diplomacia e Engana\xE7\xE3o. Quando falha em um teste de uma dessas per\xEDcias, pode gastar 2 PE para repetir a rolagem (apenas uma vez por teste), mas deve aceitar o novo resultado, mesmo que pior. Uma vez por cena, pode fazer um teste de Diplomacia para acalmar a si mesmo.",
      ],
      [
        "M\xE9todo Investigativo",
        'A urg\xEAncia de qualquer cena de investiga\xE7\xE3o em que voc\xEA esteja presente aumenta em 1 rodada. Quando o mestre faz uma rolagem na tabela de eventos de investiga\xE7\xE3o, voc\xEA pode gastar 2 PE para transformar o resultado em "sem evento". Pode usar este efeito mais de uma vez na mesma cena, mas cada uso adicional custa +2 PE.',
      ],
      [
        "Multifacetado",
        "Uma vez por cena, pode gastar 5 pontos de Sanidade para receber todas as habilidades de at\xE9 NEX 65% de uma trilha de combatente ou especialista \xE0 sua escolha (deve cumprir os pr\xE9-requisitos). Pode usar essas habilidades at\xE9 o fim da cena, mas n\xE3o pode escolher a mesma trilha mais de uma vez na mesma miss\xE3o. Os pontos de Sanidade gastos s\xF3 podem ser recuperados ao fim da miss\xE3o.",
      ],
    ],
    Caçador: [
      [
        "Rastrear o Paranormal",
        "Voc\xEA recebe treinamento em Sobreviv\xEAncia ou, se j\xE1 for treinado, +2 nela. Al\xE9m disso, pode usar essa per\xEDcia no lugar de Ocultismo para identificar criaturas e no lugar de Investiga\xE7\xE3o e Percep\xE7\xE3o para perceber e encontrar rastros, pistas e criaturas que tenham tra\xE7os paranormais.",
      ],
      [
        "Estudar Fraquezas",
        "Voc\xEA pode gastar uma a\xE7\xE3o de interl\xFAdio estudando as fraquezas de um ser espec\xEDfico (criatura paranormal, membro de culto etc.). Para isso, precisa de uma pista diretamente ligada ao ser, como parte do corpo ou de suas vestes. Ao fim dos estudos, recebe uma informa\xE7\xE3o \xFAtil sobre o ser (uma caracter\xEDstica relevante ou um h\xE1bito). Al\xE9m disso, para cada pista voc\xEA recebe +1 em testes de per\xEDcia contra a criatura at\xE9 o fim da miss\xE3o. Cada pista fornece apenas uma informa\xE7\xE3o e, a crit\xE9rio do mestre, informa\xE7\xF5es diferentes podem exigir pistas espec\xEDficas.",
      ],
      [
        "Atacar das Sombras",
        "Voc\xEA n\xE3o sofre a penalidade de -1d20 em Furtividade por se mover ao seu deslocamento normal e, se estiver usando uma arma que n\xE3o fa\xE7a barulho (como faca ou arco), a penalidade por atacar na mesma rodada \xE9 reduzida para -1d20. Al\xE9m disso, sua visibilidade inicial em cenas de furtividade \xE9 sempre 1 ponto abaixo da inicial (podendo ser negativa).",
      ],
      [
        "Estudar a Presa",
        'Quando usa Estudar Fraquezas contra uma criatura paranormal ou um cultista, pode transformar o tipo desse ser em sua "presa". Contra seres desse tipo voc\xEA recebe +1d20 em testes de per\xEDcia, +1 na margem de amea\xE7a e no multiplicador de cr\xEDtico e resist\xEAncia a dano 5. Voc\xEA s\xF3 pode ter um tipo de ser como presa por vez.',
      ],
    ],
    Monstruoso: [
      [
        "Ser Amaldi\xE7oado",
        `Voc\xEA se torna treinado em Ocultismo (se j\xE1 for treinado, recebe +2). Escolha um elemento: Sangue, Morte, Conhecimento ou Energia. Uma vez por dia, precisa executar uma etapa ritual\xEDstica do elemento (Sangue: beber sangue humano; Morte: inalar cinzas de mortos; Conhecimento: tatuar palavras que causam medo; Energia: receber choques de cabos el\xE9tricos). Se fizer isso, at\xE9 o fim do dia recebe os efeitos abaixo; caso contr\xE1rio, sofre fome e sede nesse dia. Se adquirir afinidade com um elemento, dever\xE1 escolher aquele selecionado para esta habilidade.
\u2022 SANGUE: presas protuberantes e olhos vermelhos. Resist\xEAncia a bal\xEDstico e Sangue 5, faro e, ao fazer um contra-ataque bem-sucedido, soma Vigor na rolagem de dano; sofre -1d20 em Ci\xEAncias e Intui\xE7\xE3o.
\u2022 MORTE: p\xE1lido, metabolismo lento. Resist\xEAncia a perfura\xE7\xE3o e Morte 5, imunidade a fadiga e soma For\xE7a ao total de PV; sofre -1d20 em Diplomacia e Engana\xE7\xE3o.
\u2022 CONHECIMENTO: olhos banhados em dourado. Resist\xEAncia a bal\xEDstico e Conhecimento 5, vis\xE3o no escuro e soma Intelecto na Defesa; sofre -1d20 em Atletismo e Acrobacia.
\u2022 ENERGIA: cicatrizes de queimaduras el\xE9tricas. Resist\xEAncia a corte, eletricidade, fogo e Energia 5 e soma Agilidade na RD recebida por um bloqueio bem-sucedido; sofre -1d20 em Investiga\xE7\xE3o e Percep\xE7\xE3o.
Especial: esta trilha usa a "Progress\xE3o de NEX" (N\xEDvel de Experi\xEAncia e N\xEDvel de Exposi\xE7\xE3o), mesmo que a regra n\xE3o esteja em uso. Recebe as altera\xE7\xF5es apropriadas ao seu NEX e, se a regra de N\xEDvel de Experi\xEAncia estiver em uso, recebe o dobro de NEX sempre que se exp\xF5e ao paranormal.`,
      ],
      [
        "Ser Macabro",
        `A resist\xEAncia a dano da etapa ritual\xEDstica aumenta para 10 e a penalidade em per\xEDcias aumenta para -2d20. Ao executar a etapa ritual\xEDstica, recebe tamb\xE9m:
\u2022 SANGUE: pode usar For\xE7a para calcular seus pontos de esfor\xE7o (em vez de Presen\xE7a). Al\xE9m disso, com uma a\xE7\xE3o de movimento e 1 ou mais PE (limitado por For\xE7a), recupera 1d8 PV por PE gasto.
\u2022 MORTE: +1d20 em Intimida\xE7\xE3o e pode usar Vigor para calcular seus pontos de esfor\xE7o. Al\xE9m disso, s\xF3 morre se iniciar quatro turnos morrendo na mesma cena (e n\xE3o apenas tr\xEAs) e n\xE3o precisa mais comer ou beber para viver, mas ainda sofre da fome paranormal causada por essa trilha.
\u2022 CONHECIMENTO: Intelecto +1. Pode usar Intelecto como atributo-chave para Engana\xE7\xE3o e para calcular seus pontos de esfor\xE7o (em vez de Presen\xE7a).
\u2022 ENERGIA: pode usar Agilidade como atributo-chave para calcular seus pontos de esfor\xE7o (em vez de Presen\xE7a). Al\xE9m disso, ao acertar um ataque corpo a corpo, pode gastar 1 ou mais PE (limitado por Agilidade); o ataque causa +1d6 de dano de Energia por PE gasto.`,
      ],
      [
        "Ser Assustador",
        `A resist\xEAncia a dano da etapa ritual\xEDstica aumenta para 15, mas sua Presen\xE7a \xE9 reduzida permanentemente em 1. Ao executar a etapa ritual\xEDstica, recebe tamb\xE9m:
\u2022 SANGUE: 50% de chance de ignorar o dano adicional de um acerto cr\xEDtico ou ataque furtivo. Recebe uma arma natural de mordida (1d8, cr\xEDtico x2, perfura\xE7\xE3o). Uma vez por rodada, ao usar agredir para atacar com outra arma, pode gastar 1 PE para fazer um ataque corpo a corpo extra com a mordida.
\u2022 MORTE: no in\xEDcio de cada turno em que estiver morrendo, pode fazer um teste de Vigor (DT 15); se passar, encerra a condi\xE7\xE3o morrendo e acorda com 1 PV. Al\xE9m disso, sempre que faz um acerto cr\xEDtico em combate ou reduz um inimigo a 0 PV, recupera 2 PE.
\u2022 CONHECIMENTO: pode deixar de ser treinado em uma de suas per\xEDcias para receber um n\xFAmero de dados de b\xF4nus igual ao seu Intelecto. At\xE9 o fim da cena, sempre que fizer um teste, pode gastar um desses dados para receber +1d20 nesse teste. Recupera todas as per\xEDcias treinadas perdidas dessa forma ao final do pr\xF3ximo interl\xFAdio.
\u2022 ENERGIA: sua resist\xEAncia a dano passa a se aplicar tamb\xE9m a dano qu\xEDmico. Al\xE9m disso, pode extrair energia de fontes el\xE9tricas: a\xE7\xE3o de movimento e tocar a fonte. Recupera PE conforme a fonte: 1d4 (dispositivo port\xE1til), 2d4 (dispositivo grande, moto ou carro el\xE9trico) ou 4d4 (fonte do tamanho de uma casa). Isso descarrega completamente a fonte e sobrecarrega seus circuitos, que ficam incapazes de transmitir energia.
Transforma\xE7\xE3o (NEX 75%): o personagem se torna permanentemente perturbado. Suas a\xE7\xF5es n\xE3o s\xE3o mais aceitas pela Ordem, que passa a bani-lo e potencialmente ca\xE7\xE1-lo. Ele ainda pode auxiliar antigos colegas, mas perde todo o suporte da Ordem, incluindo equipamentos (come\xE7a cada miss\xE3o com equipamento de uma patente um n\xEDvel abaixo da sua, conseguido por conta pr\xF3pria).`,
      ],
      [
        "Ser Aterrorizante",
        `Os efeitos por executar a etapa ritual\xEDstica se tornam permanentes (mas voc\xEA ainda precisa execut\xE1-la para evitar fome e sede) e voc\xEA passa a ser considerado uma criatura paranormal para efeitos de habilidades e itens. A resist\xEAncia a dano dessa trilha aumenta para 20 e voc\xEA recebe tamb\xE9m:
\u2022 SANGUE: Intelecto -1 e For\xE7a +1. Sempre que causa dano com a mordida, recupera 5 PV (tamb\xE9m multiplicado em acerto cr\xEDtico). Aprende o ritual Forma Monstruosa. Sempre que sofre dano, fa\xE7a um teste de Vontade (DT 10 + dano sofrido); se falhar e n\xE3o estiver sob Forma Monstruosa, sua pr\xF3xima a\xE7\xE3o padr\xE3o deve ser conjurar esse ritual (se n\xE3o puder, perde a a\xE7\xE3o).
\u2022 MORTE: Presen\xE7a -1 e Vigor +1. Imunidade a dano de Morte e imortalidade: se morrer, volta \xE0 vida no dia seguinte, "restaurado" pelo Lodo. Se for reduzido a 0 PV por dano de fogo ou Energia, o Lodo \xE9 destru\xEDdo e voc\xEA n\xE3o retorna. Aprende o ritual Fim Inevit\xE1vel.
\u2022 CONHECIMENTO: Presen\xE7a -1 e Intelecto +1. Recebe Percep\xE7\xE3o \xE0s Cegas e aprende um ritual de Conhecimento de 4\xBA c\xEDrculo \xE0 escolha. Sempre que conjura esse ritual, perde a mem\xF3ria de tudo que viveu desde o in\xEDcio da cena.
\u2022 ENERGIA: For\xE7a -1 e Agilidade +1. Pode pairar a 1,5 m do ch\xE3o com deslocamento 12 m (ignora terreno dif\xEDcil e \xE9 imune a dano por queda), passa por qualquer espa\xE7o por onde uma criatura Min\xFAscula passaria e \xE9 imune a paralisia de origem f\xEDsica (agarrado, enredado). Aprende o ritual Deflagra\xE7\xE3o de Energia. N\xE3o se beneficia mais de itens vestidos e s\xF3 manipula objetos com a mente, um por vez, e apenas objetos que poderia manipular com as duas m\xE3os.
Transforma\xE7\xE3o (NEX 99%): sua mente e corpo est\xE3o no limiar de serem consumidos pelo Outro Lado. Sua Sanidade \xE9 reduzida a 1. Sempre que ficar enlouquecendo, em vez de sofrer um efeito de insanidade, fica confuso (a condi\xE7\xE3o se encerra normalmente ou quando n\xE3o estiver mais enlouquecendo). Se enlouquecer com NEX 99%, torna-se permanentemente uma criatura do Outro Lado. Com a regra opcional Jogando sem Sanidade, considere que o personagem est\xE1 sempre perturbado e fica enlouquecendo (e confuso) sempre que perde 1 ponto de determina\xE7\xE3o por qualquer efeito (exceto custos de habilidades e itens).`,
      ],
    ],
  });
  Object.assign(T, {
    Bibliotecário: [
      [
        "Conhecimento Pr\xE1tico",
        "Voc\xEA pode se lembrar de muitas informa\xE7\xF5es \xFAteis de suas leituras. Quando faz um teste de per\xEDcia (exceto Luta e Pontaria), pode gastar 2 PE para mudar o atributo-base da per\xEDcia para Int. Se possuir o poder Conhecimento Aplicado, em vez disso seu custo \xE9 reduzido em -1 PE.",
      ],
      [
        "Leitor Contumaz",
        "Voc\xEA consome livros de forma obstinada. Cada dado de b\xF4nus que voc\xEA recebe pela a\xE7\xE3o de interl\xFAdio ler aumenta para 1d8 e voc\xEA pode aplicar esse b\xF4nus em testes de qualquer per\xEDcia. Al\xE9m disso, quando usa este b\xF4nus em um teste, pode gastar 2 PE para aument\xE1-lo em +1 dado (de 1d8 para 2d8).",
      ],
      [
        "Rato de Biblioteca",
        "Acostumado com bibliotecas, voc\xEA sabe como extrair informa\xE7\xF5es de qualquer lugar repleto de livros. Se estiver em um ambiente com muitos livros (como uma livraria, uma biblioteca ou um antiqu\xE1rio), pode gastar alguns minutos (ou, se estiver em uma cena de investiga\xE7\xE3o, uma rodada) para receber os benef\xEDcios de uma a\xE7\xE3o de interl\xFAdio \xE0 sua escolha entre ler e revisar caso. Voc\xEA s\xF3 pode usar essa habilidade uma vez por cena.",
      ],
      [
        "A For\xE7a do Saber",
        "Tanto tempo passado entre livros e textos fortaleceu sua mente. Seu Intelecto aumenta em +1 e voc\xEA soma o valor desse atributo em seu total de PE. Al\xE9m disso, escolha uma per\xEDcia qualquer. Voc\xEA troca o atributo-base dessa per\xEDcia para Intelecto.",
      ],
    ],
    Perseverante: [
      [
        "Solu\xE7\xF5es Improvisadas",
        "Voc\xEA \xE9 um sobrevivente nato. Quando as coisas d\xE3o errado, consegue pensar em alguma solu\xE7\xE3o inusitada. Voc\xEA pode gastar 2 PE para rolar novamente 1 dos dados de um teste rec\xE9m-realizado (apenas uma vez por teste) e ficar com o melhor resultado entre as duas rolagens.",
      ],
      [
        "Fuga Obstinada",
        "Seu instinto de sobreviv\xEAncia lhe impulsiona a desprender as mais desesperadas fugas. Voc\xEA recebe +1d20 em testes de per\xEDcia para fugir de um inimigo (seja em uma persegui\xE7\xE3o ou n\xE3o). Al\xE9m disso, em cenas de persegui\xE7\xE3o, se voc\xEA for a presa, pode acumular at\xE9 4 falhas antes de ser pego.",
      ],
      [
        "Determina\xE7\xE3o Inquestion\xE1vel",
        "Nos momentos mais sombrios, voc\xEA consegue encontrar em seu interior a for\xE7a para perseverar. Uma vez por cena, voc\xEA pode gastar 5 PE e uma a\xE7\xE3o padr\xE3o para remover uma condi\xE7\xE3o de medo, mental ou de paralisia que esteja lhe afligindo. A crit\xE9rio do mestre, certas condi\xE7\xF5es, como paralisia causada por uma doen\xE7a, n\xE3o podem ser removidas por essa habilidade.",
      ],
      [
        "S\xF3 Mais um Passo...",
        "Voc\xEA n\xE3o chegou at\xE9 aqui para morrer, e far\xE1 qualquer coisa para escapar com vida. Uma vez por rodada, quando sofre dano que reduziria seus PV a 0, voc\xEA pode gastar 5 PE para, em vez disso, ficar com 1 PV. Esta habilidade n\xE3o funciona contra dano massivo.",
      ],
    ],
    Muambeiro: [
      [
        "Mascate",
        "Voc\xEA aprendeu um of\xEDcio \xFAtil e desenvolveu m\xE9todos para ter sempre \xE0 m\xE3o o que precisa para pratic\xE1-lo. Voc\xEA recebe treinamento em uma Profiss\xE3o \xE0 sua escolha entre armeiro, engenheiro ou qu\xEDmico, e recebe +5 em sua capacidade de carga. Al\xE9m disso, quando fabrica um item improvisado a DT \xE9 reduzida em -10 (em vez de -5).",
      ],
      [
        "Fabrica\xE7\xE3o Pr\xF3pria",
        "Voc\xEA desenvolveu suas pr\xF3prias t\xE9cnicas para fabricar equipamentos rapidamente. Voc\xEA leva apenas metade do tempo para fabricar itens mundanos. Ou seja, com uma a\xE7\xE3o de manuten\xE7\xE3o pode fabricar duas muni\xE7\xF5es, explosivos e demais consum\xEDveis, e precisa de apenas uma a\xE7\xE3o de manuten\xE7\xE3o para armas, prote\xE7\xF5es e demais equipamentos gerais (itens modificados ou paranormais n\xE3o s\xE3o afetados por esta habilidade).",
      ],
      [
        "Laborat\xF3rio de Campo",
        "Sua habilidade em reparar e fabricar itens permite que voc\xEA lide com a complexidade de dispositivos paranormais. Voc\xEA recebe treinamento em uma Profiss\xE3o \xE0 sua escolha entre armeiro, engenheiro ou qu\xEDmico ou, se j\xE1 for treinado em uma dessas per\xEDcias, recebe +5 nela. Al\xE9m disso, voc\xEA pode usar fabrica\xE7\xE3o em campo para fabricar e consertar itens paranormais (fabricar um item paranormal exige tr\xEAs a\xE7\xF5es de interl\xFAdio que n\xE3o precisam ser consecutivas).",
      ],
      [
        "Achado Conveniente",
        'Entre prot\xF3tipos e itens encontrados durante a miss\xE3o, sua mochila sempre pode ter a ferramenta certa para a ocasi\xE3o. Voc\xEA pode gastar uma a\xE7\xE3o completa e 5 PE para "produzir" um item de at\xE9 categoria III (exceto itens paranormais). O item pode ser um prot\xF3tipo em que voc\xEA estava trabalhando, um item encontrado anteriormente na miss\xE3o ou qualquer outra justificativa aprovada pelo mestre. O item permanece em funcionamento at\xE9 o fim da cena, quando ent\xE3o deixa de funcionar permanentemente (fica sem energia ou muni\xE7\xE3o, uma pe\xE7a fundamental se gasta ou quebra etc).',
      ],
    ],
  });
  Object.assign(T, {
    Exorcista: [
      [
        "Revela\xE7\xE3o do Mal",
        "Qualquer que seja sua f\xE9, seus estudos teol\xF3gicos o prepararam para perceber os sinais do paranormal. Voc\xEA recebe treinamento em Religi\xE3o ou, se j\xE1 for treinado nesta per\xEDcia, recebe +2 nela. Al\xE9m disso, pode usar essa per\xEDcia no lugar de Investiga\xE7\xE3o e Percep\xE7\xE3o para notar e encontrar seres, rastros ou pistas que tenham tra\xE7os paranormais e no lugar de Ocultismo.",
      ],
      [
        "Poder da F\xE9",
        "Sua f\xE9 e o estudo de suas doutrinas religiosas alimentam suas defesas mentais e espirituais. Voc\xEA se torna veterano em Religi\xE3o ou, se j\xE1 for veterano, recebe +1d20 nessa per\xEDcia. Quando falha em um teste de resist\xEAncia, voc\xEA pode gastar 2 PE para repetir o teste usando Religi\xE3o, mas deve aceitar o resultado da segunda rolagem, mesmo que seja menor que a primeira.",
      ],
      [
        "Pararreligiosidade",
        "Voc\xEA conjura rituais com uma intensidade t\xE3o fervorosa que potencializa seus efeitos. Quando conjura um ritual, voc\xEA pode gastar +2 PE para adicionar a ele um efeito equivalente ao de um catalisador ritual\xEDstico \xE0 sua escolha.",
      ],
      [
        "Chagas da Resist\xEAncia",
        "Por meio de sua f\xE9, sua mente consegue extrair for\xE7as de seu corpo para suportar qualquer agress\xE3o. Quando sua Sanidade \xE9 reduzida a 0, voc\xEA pode gastar 10 PV para, em vez disso, ficar com SAN 1.",
      ],
    ],
    Possuído: [
      [
        "Poder N\xE3o Desejado",
        "Voc\xEA sente o paranormal tomando forma em seu interior. Ele oferece um poder assustador, mas ao mesmo tempo exige que voc\xEA siga o caminho que ele escolheu. Sempre que receber um novo poder de ocultista, em vez disso voc\xEA recebe o poder Transcender. Entretanto, voc\xEA possui uma reserva paranormal alimentada pela presen\xE7a em seu interior. Essa reserva \xE9 representada por pontos de possess\xE3o (PP); seu total de PP \xE9 igual a 3, mais 2 pontos para cada poder Transcender que possui. O limite de PP que voc\xEA pode gastar por turno \xE9 igual \xE0 sua Presen\xE7a; para cada PP gasto, voc\xEA recupera 10 PV ou 2 PE. Voc\xEA recupera 1 PP a cada a\xE7\xE3o de interl\xFAdio dormir.",
      ],
      [
        "As Sombras Dentro de Mim",
        "Cada vez mais a Entidade cresce dentro de voc\xEA, tomando seus m\xFAsculos e guiando seus movimentos. Sua recupera\xE7\xE3o de PP aumenta para 2 por a\xE7\xE3o dormir. Al\xE9m disso, voc\xEA pode gastar 2 PE para permitir que sua Entidade controle temporariamente seus m\xFAsculos. Voc\xEA assume uma postura desnatural que permite movimentos bizarros e silenciosos; voc\xEA recebe +1d20 em Acrobacia, Atletismo e Furtividade por uma rodada e, se estiver em uma cena de furtividade, nesta rodada o aumento em sua visibilidade por qualquer a\xE7\xE3o \xE9 reduzido em -1.",
      ],
      [
        "Ele Me Ensina",
        "Mais do que apenas uma for\xE7a, o paranormal lentamente se torna uma voz, sussurrando segredos em sua mente. Escolha entre transcender ou receber o primeiro poder de uma trilha de ocultista que n\xE3o a sua. Voc\xEA precisa atender os pr\xE9-requisitos do poder.",
      ],
      [
        "Tornamo-nos Um",
        `Desabrochando em seu interior, o paranormal se manifesta como uma d\xE1diva poderosa. Baseado no elemento com que tem afinidade, voc\xEA recebe um dos poderes a seguir.
\u2022 Presente da Obsess\xE3o (Sangue): uma vez por rodada, voc\xEA pode gastar 6 PE para recuperar 50 PV. Quando faz isso, at\xE9 o in\xEDcio do seu pr\xF3ximo turno, os b\xF4nus por treinamento em suas per\xEDcias baseadas em For\xE7a e Vigor, e em Intimida\xE7\xE3o, mudam para +35. As demais per\xEDcias baseadas em Presen\xE7a mudam para -10. Voc\xEA pode ativar esse poder mesmo inconsciente.
\u2022 Presente do Tempo (Morte): uma vez por rodada, voc\xEA pode gastar 6 PE para receber um turno adicional na \xFAltima contagem de iniciativa da rodada. Voc\xEA pode ativar essa habilidade mesmo inconsciente.
\u2022 Presente do Saber (Conhecimento): uma vez por cena, voc\xEA pode gastar 6 PE para reescrever uma fra\xE7\xE3o de seu pr\xF3prio ser. Voc\xEA recebe um poder qualquer at\xE9 o fim da cena. Voc\xEA deve cumprir os pr\xE9-requisitos do poder escolhido, e n\xE3o pode escolher poderes de trilha de NEX 99%. A cada vez que usa este poder, voc\xEA deve fazer um teste de Vontade (DT 15 + 5 para cada vez que usou este poder na mesma miss\xE3o). Se falhar, perde 1d6 pontos de Sanidade para cada vez que usou esse poder nesta miss\xE3o.
\u2022 Presente do Espa\xE7o (Energia): uma vez por rodada, voc\xEA pode gastar 6 PE para se teletransportar para outro ponto em alcance m\xE9dio. Voc\xEA n\xE3o precisa conhecer o local para onde vai nem precisa v\xEA-lo, mas se teletransportar-se para um espa\xE7o ocupado vai ser arremessado para o espa\xE7o dispon\xEDvel mais pr\xF3ximo.`,
      ],
    ],
    Parapsicólogo: [
      [
        "Terapia",
        "Especial: para escolher esta trilha, voc\xEA precisa ser treinado em Profiss\xE3o (psic\xF3logo). Por meio de seus estudos parapsicol\xF3gicos, voc\xEA come\xE7a a compreender os efeitos do paranormal sobre a mente humana. Voc\xEA pode usar Profiss\xE3o (psic\xF3logo) como Diplomacia. Al\xE9m disso, uma vez por rodada, quando voc\xEA ou um aliado em alcance curto falha em um teste de resist\xEAncia contra um efeito que causa dano mental, voc\xEA pode gastar 2 PE para fazer um teste de Profiss\xE3o (psic\xF3logo) e usar o resultado desse teste no lugar do teste de resist\xEAncia falho. Se j\xE1 possuir esta habilidade, em vez disso seu custo \xE9 reduzido em -1 PE e voc\xEA recebe +2 em Profiss\xE3o (psic\xF3logo).",
      ],
      [
        "Palavras-chave",
        'Combinando psicologia e estudos do Outro Lado, voc\xEA desenvolveu t\xE9cnicas e sabe o que dizer para restaurar a sanidade de seus pacientes. Quando passa em um teste de per\xEDcia para acalmar, voc\xEA pode gastar uma quantidade de pontos de esfor\xE7o at\xE9 seu limite de PE. Para cada 1 PE gasto desta forma, a pessoa que est\xE1 sendo tratada recupera 1 ponto de Sanidade (ou 1 PE, se estiver usando a regra "Jogando sem Sanidade").',
      ],
      [
        "Reprograma\xE7\xE3o Mental",
        "Ignorando os avisos de cautela de seus parceiros, voc\xEA descobriu como hipnotizar e manipular a mente humana para reprogramar suas capacidades. Voc\xEA pode gastar 5 PE e uma a\xE7\xE3o de interl\xFAdio para manipular o c\xE9rebro de outra pessoa volunt\xE1ria em alcance curto (essa pessoa tamb\xE9m gasta sua a\xE7\xE3o de interl\xFAdio). At\xE9 o pr\xF3ximo interl\xFAdio, a pessoa recebe, \xE0 escolha dela, um poder geral, um poder da pr\xF3pria classe ou o primeiro poder de uma trilha que n\xE3o a dela, acreditando que isso sempre fez parte de sua vida. A pessoa precisa cumprir os pr\xE9-requisitos do poder escolhido.",
      ],
      [
        "A Sanidade Est\xE1 L\xE1 Fora",
        "Gra\xE7as aos seus estudos, a capacidade de curar a mente humana de (quase) todas as mazelas est\xE1 ao seu alcance. Voc\xEA pode gastar uma a\xE7\xE3o de movimento e 5 PE para remover todas as condi\xE7\xF5es de medo ou mentais de uma pessoa adjacente (incluindo voc\xEA mesmo).",
      ],
    ],
  });
  var Z = Object.freeze([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 99]),
    ve = Object.freeze([0, ...Z]),
    ge = Object.freeze([0]),
    fe = Object.freeze(Z.slice(0, 5));
  var Q = {
    Aniquilador: [[], [], [], []],
    Arqueiro: [[], [[2], [3, "+10", 65], [4, "+15", 99]], [[2], [1, "ataque extra"]], []],
    Enxadrista: [[[2]], [[2]], [[3, "uso extra"]], [[8]]],
    Estrategista: [[[2], [3, "+2+INT", 35], [5, "+5+INT", 65]], [[2]], [[5]], [[10]]],
    Pirotécnico: [[[2]], [[2, "duplo disparo"]], [[2, "em cadeia"]], [[5]]],
    "Atirador Silencioso": [[[2]], [[4]], [[3]], [[8]]],
    "Rastreador Noturno": [[[2]], [], [[3]], []],
    "Ar\xEDete de Batalha": [[[1]], [[2]], [], [[6]]],
    Retaliador: [[], [[2]], [], [[10]]],
    "Guerreiro de Ringue": [[[1]], [[2]], [[3]], [[6]]],
    Cartomante: [[[1]], [[2]], [[5]], []],
    Receptáculo: [[[2, "", 0, 1]], [[3]], [[3]], [[10]]],
    "Comandante de Campo": [[[2]], [[1, "por aliado"]], [[2]], [[5]]],
    Guerreiro: [
      [],
      [[2]],
      [
        [1, "manobra"],
        [1, "ataque extra"],
      ],
      [],
    ],
    "Opera\xE7\xF5es Especiais": [[], [[2]], [[5]], []],
    "Tropa de Choque": [[], [[1]], [[2]], []],
    "Atirador de Elite": [[], [[1]], [[2]], []],
    Infiltrador: [[[1]], [], [[3]], [[3]]],
    "M\xE9dico de Campo": [[[2], [3, "+1d10", 40], [4, "+2d10", 65], [5, "+3d10", 99]], [[2]], [], [[10]]],
    Negociador: [[[1, "por alvo"]], [[4], [8, "+2d20", 65]], [], [[5]]],
    Técnico: [
      [],
      [[1]],
      [
        [2, "cat. 0"],
        [4, "cat. I"],
        [6, "cat. II"],
        [8, "cat. III"],
        [10, "cat. IV"],
      ],
      [
        [3, "cat. I"],
        [6, "cat. II"],
        [9, "cat. III"],
        [12, "cat. IV"],
      ],
    ],
    Conduíte: [[[2]], [[4]], [], []],
    Flagelador: [[], [[2]], [], []],
    Graduado: [[], [], [], []],
    Intuitivo: [[], [], [], []],
    "L\xE2mina Paranormal": [[], [], [[2]], []],
    "Agente Secreto": [[], [[2, "repetir teste"]], [[2]], [[0, "", 0, 5]]],
    Caçador: [[], [], [], []],
    Monstruoso: [[], [], [], []],
    Bibliotecário: [[[2]], [[2, "aumentar b\xF4nus"]], [], []],
    Perseverante: [[[2]], [], [[5]], [[5]]],
    Muambeiro: [[], [], [], [[5]]],
    Exorcista: [[], [[2, "repetir teste"]], [[2]], []],
    Possuído: [[], [[2]], [], [[6]]],
    Parapsicólogo: [[[2]], [], [[5]], [[5]]],
  };
  function Y(r) {
    !r || typeof r != "object" || (Object.values(r).forEach(Y), Object.freeze(r));
  }
  Y(Q);
  function ee() {
    let r = [];
    function i(e, d, a, o, v, g, b) {
      r.push({ chave: e, grupo: d, nome: a, desc: o, rotulos: v, custos: g, aplicar: b });
    }
    for (let [e, d] of Object.entries(y))
      for (let a of d) {
        let o = a.n === "Engenhosidade",
          v = o ? [2, 4] : a.pe || [0],
          g = o ? ["Adicional veterano", "Adicional expert"] : a.lbl || ["Uso"];
        i(
          "classe:" +
            (a.min && ["Aumento de Atributo", "Grau de Treinamento", "Versatilidade"].includes(a.n)
              ? e + ":"
              : "") +
            a.n,
          "Classe",
          e + " \xB7 " + a.n,
          a.desc,
          g,
          v,
          (b, m) => {
            ((a.desc = b),
              o
                ? ((a.adicionais = m),
                  a.tiers.forEach((u, p) => (u[1] = u[1].replace(/^\+\d+ PE/, "+" + m[p] + " PE"))))
                : (a.pe || m[0]) &&
                  ((a.pe = m),
                  a.lbl || (a.lbl = ["uso"]),
                  a.tiers &&
                    !a.rituais &&
                    a.tiers.forEach((u, p) => (u[1] = u[1].replace(/^\d+ PE/, m[p] + " PE")))));
          },
        );
      }
    for (let [e, d] of Object.entries(T))
      d.forEach((a, o) => {
        let v = e === "Aniquilador" && o === 1,
          g = Q[e][o],
          b = v ? [[2, "por efeito"]] : g.length ? g : [[0]],
          m = e === "Pirot\xE9cnico" && o === 0,
          u = [],
          p = [];
        for (let [E, A, f, V] of b)
          (p.push((A || "Uso " + (p.length + 1)) + (f ? " \xB7 NEX " + f + "%" : "")),
            u.push(E),
            V && (p.push("SAN"), u.push(V)));
        (m && (p.push("NEX 40%"), u.push(1)),
          i(
            "trilha:" + e + ":" + o,
            "Trilha",
            e + " \xB7 NEX " + W[o] + "% \xB7 " + a[0],
            a[1],
            p,
            u,
            (E, A) => {
              a[1] = E;
              let f = 0,
                V = b.map((S) => {
                  let M = [...S];
                  return ((M[0] = A[f++]), S[3] && (M[3] = A[f++]), M);
                });
              (m && V.push([A[f], "", 40]), (a[2] = V.filter((S) => S[0] || S[3] || m)));
            },
          ));
      });
    for (let [e, d] of Object.entries(h))
      i("origem:" + e, "Origem", e + " \xB7 " + d.pow, d.desc, ["Uso"], [$(e)], (a, o) => {
        ((d.desc = a), (d.custo = o[0]));
      });
    for (let e of new Set(Object.values(C).flat())) {
      let d = Object.keys(C).filter((o) => C[o].includes(e)),
        a = F.includes(e) ? "Geral" : d.join(" / ");
      i("poder:" + e[0], "Poder", e[0] + " \xB7 " + a, e[1], ["Uso"], [e[2]], (o, v) => {
        ((e[1] = o), (e[2] = v[0]));
      });
    }
    for (let e of J)
      i("paranormal:" + e[0], "Paranormal", e[0] + " \xB7 " + e[1], e[4], ["Uso"], [e[3]], (d, a) => {
        ((e[4] = d), (e[3] = a[0]));
      });
    return r;
  }
  var L = (r) => r.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  async function ne(r, i) {
    let { data: e, error: d } = await i.rpc("nex_catalogo");
    if (d || !e?.itens) throw Error("N\xE3o foi poss\xEDvel carregar o cat\xE1logo.");
    let a = ee().sort((s, t) => s.nome.localeCompare(t.nome, "pt-BR"));
    r.innerHTML = `<section class="panel editor-hab">
    <div id="pesquisa">
      <form class="filters" role="search">
        <label>Nome ou descri\xE7\xE3o<input type="search" placeholder="Buscar habilidade" enterkeyhint="search" autocomplete="off"></label>
        <label>Grupo<select id="grupo"><option value="">Todos</option></select></label>
        <label>Estado<select id="estado"><option value="">Todos</option>
          <option value="editado">Personalizados</option><option value="base">Padr\xE3o</option>
        </select></label>
        <button class="primary" type="submit">Pesquisar</button>
        <button type="button" id="clear-search">Limpar filtros</button>
      </form>
      <div class="row"><h2>Resultados</h2><small id="total" role="status"></small></div>
      <div id="resultados"></div>
      <div class="pager"><span></span><button type="button">Anterior</button><button type="button">Pr\xF3xima</button></div>
    </div>
    <form id="edicao" hidden>
      <div class="row"><button type="button" id="voltar">\u2039 Voltar \xE0 busca</button><small id="categoria"></small></div>
      <h3 tabindex="-1"></h3>
      <p>Altera\xE7\xF5es entram em vigor ao reabrir o site ou app. Poderes e origens j\xE1 copiados mant\xEAm os valores salvos.</p>
      <label>Descri\xE7\xE3o<textarea required maxlength="6000" rows="7"></textarea></label>
      <p>Edite tamb\xE9m os valores citados no texto. Use 0 para indicar que n\xE3o h\xE1 gasto.</p>
      <div id="custos"></div>
      <div class="row"><button class="primary" type="submit">Salvar para todos</button>
      <button type="button" id="restaurar">Restaurar padr\xE3o</button></div>
    <p role="status"></p></form></section>`;
    let o = (s) => r.querySelector(s),
      v = o("#grupo"),
      g = o("input[type=search]"),
      b = o("#estado"),
      m = o("#edicao"),
      u = o("textarea"),
      p = o("#custos"),
      E = o("#edicao [role=status]"),
      A = o("#pesquisa"),
      f = o("#resultados"),
      V = o(".pager"),
      [S, M] = V.querySelectorAll("button");
    for (let s of [...new Set(a.map((t) => t.grupo))].sort()) v.add(new Option(s, s));
    let P,
      G = !1,
      j = !1,
      z = 0,
      k = 8;
    function B() {
      ((E.textContent = ""),
        (A.hidden = !0),
        (m.hidden = !1),
        (o("#categoria").textContent = P.grupo),
        (G = !1));
      let s = e.itens[P.chave] || P;
      ((o("h3").textContent = P.nome),
        (u.value = s.desc),
        p.replaceChildren(),
        P.rotulos.forEach((t, q) => {
          let n = document.createElement("label"),
            O = document.createElement("input");
          ((n.textContent = t === "SAN" ? "Sanidade (SAN)" : t + " (PE)"),
            Object.assign(O, {
              type: "number",
              min: "0",
              max: "999",
              step: "1",
              required: !0,
              inputMode: "numeric",
              value: s.custos[q],
            }),
            n.append(O),
            p.append(n));
        }),
        (o("#restaurar").disabled = !e.itens[P.chave]));
    }
    function x(s = 0) {
      let t = L(g.value).split(/\s+/).filter(Boolean),
        q = a.filter((c) => {
          if (v.value && v.value !== c.grupo) return !1;
          let l = e.itens[c.chave];
          if (b.value && b.value !== (l ? "editado" : "base")) return !1;
          let R = L([c.nome, c.grupo, (l || c).desc].join(" "));
          return t.every((I) => R.includes(I));
        });
      if (t.length) {
        let c = t.join(" "),
          l = (R) => {
            let I = L(R.nome).split(" \xB7 ");
            return I.includes(c)
              ? 0
              : I.some((N) => N.startsWith(c))
                ? 1
                : t.every((N) => L(R.nome).includes(N))
                  ? 2
                  : 3;
          };
        q.sort((R, I) => l(R) - l(I));
      }
      let n = Math.ceil(q.length / k);
      ((z = Math.max(0, Math.min(s, n - 1))),
        (o("#total").textContent = q.length + " de " + a.length),
        f.replaceChildren(),
        q.length ||
          (f.textContent = "Nenhuma habilidade encontrada. Tente outro termo ou limpe os filtros."));
      let O = z * k;
      for (let c of q.slice(O, O + k)) {
        let l = document.createElement("button");
        ((l.type = "button"),
          (l.dataset.chave = c.chave),
          (l.innerHTML =
            '<span><strong></strong><small></small></span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>'),
          (l.querySelector("strong").textContent = c.nome));
        let I = (e.itens[c.chave] || c).custos.map(
          (N, ae) => N + " " + (c.rotulos[ae] === "SAN" ? "SAN" : "PE"),
        );
        ((l.querySelector("small").textContent = [
          c.grupo,
          I.join(" / "),
          e.itens[c.chave] ? "Personalizado" : "",
        ]
          .filter(Boolean)
          .join(" \xB7 ")),
          (l.onclick = () => {
            ((P = c), B(), o("h3").focus({ preventScroll: !0 }), m.scrollIntoView({ block: "start" }));
          }),
          f.append(l));
      }
      ((V.hidden = n < 2),
        (o(".pager span").textContent = "P\xE1gina " + (z + 1) + " de " + n),
        (S.disabled = z === 0),
        (M.disabled = z >= n - 1));
    }
    function D() {
      let s = o("#resultados button");
      s ? s.focus() : g.focus();
    }
    ((S.onclick = () => {
      (x(z - 1), D());
    }),
      (M.onclick = () => {
        (x(z + 1), D());
      }),
      (v.onchange = b.onchange = g.oninput = () => x()),
      (o(".filters").onsubmit = (s) => {
        (s.preventDefault(), x(), D());
      }),
      (o("#clear-search").onclick = () => {
        (o(".filters").reset(), x(), g.focus());
      }),
      (o("#voltar").onclick = () => {
        if (j || (G && !confirm("Descartar as altera\xE7\xF5es n\xE3o salvas?"))) return;
        ((m.hidden = !0), (A.hidden = !1), x(z));
        let s = Array.from(f.children).find((t) => t.dataset.chave === P.chave);
        s ? s.focus() : D();
      }),
      (m.oninput = () => {
        ((G = !0), (E.textContent = "Ainda n\xE3o salvo."));
      }));
    async function _(s) {
      if (j || !P) return;
      let t = P.chave;
      j = !0;
      let q = Array.from(m.querySelectorAll("button,input,select,textarea"));
      (q.forEach((n) => (n.disabled = !0)), (E.textContent = "Salvando\u2026"));
      try {
        let n = await i.rpc("nex_editar_habilidade", { chave: t, valor: s, versao: e.revisao });
        if (n.error) throw n.error;
        ((e.revisao = n.data.revisao),
          s ? (e.itens[t] = s) : delete e.itens[t],
          B(),
          (E.textContent = s ? "Altera\xE7\xE3o publicada." : "Padr\xE3o restaurado."));
      } catch (n) {
        E.textContent =
          n.code === "40001"
            ? "Outro administrador salvou antes. Copie seu texto e recarregue."
            : "N\xE3o foi poss\xEDvel salvar. Confira sua conex\xE3o e seu acesso.";
      } finally {
        ((j = !1), q.forEach((n) => (n.disabled = !1)), (o("#restaurar").disabled = !e.itens[t]));
      }
    }
    ((m.onsubmit = (s) => {
      if ((s.preventDefault(), !u.value.trim())) {
        (u.focus(), (E.textContent = "Informe uma descri\xE7\xE3o."));
        return;
      }
      _({ desc: u.value.trim(), custos: Array.from(p.querySelectorAll("input"), (t) => t.valueAsNumber) });
    }),
      (o("#restaurar").onclick = () => {
        confirm("Restaurar a descri\xE7\xE3o e os custos originais para todos?") && _(null);
      }),
      x());
  }
  return de(ce);
})();
