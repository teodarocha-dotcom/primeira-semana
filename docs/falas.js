// Todos os textos do jogo: conversas, recados, registros e pequenas histórias.
'use strict';
const TALK = {
  lurdes: [
    [
      [
        'Faz quarenta anos que eu escuto umas vozes. Todo mundo que chega novo aqui já pergunta se eu tomei o remédio.',
        [
          'Quarenta anos é muita história. O que a senhora quer que eu saiba primeiro?',
          2,
          'Que eu faço o melhor crochê do bairro. O resto vem depois.',
        ],
        ['Deve ser difícil. Me conta das vozes?', 1, 'Conto, meu filho. Mas não no primeiro dia.'],
        ['Certo. E o remédio, tomou hoje?', 0, 'Viu só? Igualzinho aos outros.'],
      ],
      [
        'Minha filha acha que eu devia ficar quieta em casa. Mas aqui me chamam pelo nome.',
        [
          'O que muda no seu dia quando chamam a senhora pelo nome?',
          2,
          'Muda que eu existo. Em casa eu virei “a mãe doente”.',
        ],
        ['Sua filha está errada. Venha sempre.', 1, 'Ela não é ruim, não. Só tem medo.'],
        ['Ela deve querer o seu bem.', 0, 'É. Todo mundo sempre quer o meu bem.'],
      ],
    ],
    [
      [
        'Trouxe o crochê. Uma das vozes disse que está feio.',
        ['E a senhora, o que acha dele?', 2, 'Eu? Eu acho que a azul ficou bonita. Nunca tinham me perguntado.'],
        ['Está lindo! Não ligue para a voz.', 1, 'Obrigada. Mas ela continua falando, viu?'],
        ['Essa voz não existe, Dona Lurdes.', 0, 'Para o senhor, não.'],
      ],
      [
        'Queria ensinar crochê na oficina. Será que eu dou conta?',
        [
          'Vamos pensar juntos no que ajudaria a senhora a começar?',
          2,
          'Uma mesa perto da janela. E a Nair do meu lado.',
        ],
        ['Claro que dá, vai ser um sucesso!', 1, 'Tomara. Agora fiquei até nervosa.'],
        ['Melhor esperar a senhora estabilizar.', 0, 'Eu espero faz quarenta anos.'],
      ],
    ],
    [
      [
        'Ensinei três pessoas ontem! Hoje acordei com medo de ser só um dia bom.',
        ['Dá para guardar o dia bom e o medo na mesma sacola?', 2, 'Dá. Cabe tudo. É sacola de crochê, estica.'],
        ['Vão vir muitos dias bons, eu garanto.', 1, 'Garantia ninguém tem. Mas gostei da torcida.'],
        ['É melhor não criar expectativa.', 0, 'Então é para eu largar?'],
      ],
      [
        'Minha filha quer vir conhecer o CAPS. Fiquei com vergonha.',
        ['Como a senhora gostaria que fosse essa visita?', 2, 'Ela sentada, eu ensinando. Uma vez na vida.'],
        ['Que bom! Traga ela na segunda.', 1, 'Segunda já? Deixa eu respirar.'],
        ['Vergonha de quê?', 0, 'Deixa para lá.'],
      ],
    ],
    [
      [
        'Minha filha ligou para perguntar da oficina, não do remédio. Fiquei sem saber o que responder.',
        ['Como foi ouvir essa pergunta?', 2, 'Foi como abrir a janela. Falei quinze minutos de ponto alto.'],
        ['Que bom que ela mudou!', 1, 'Mudou um pouquinho. Eu também, né.'],
        ['E o remédio, como anda?', 0, 'Anda bem. Mas hoje eu queria falar da ligação.'],
      ],
      [
        'As vozes continuam aí. Só que eu ando ocupada.',
        [
          'O que muda na conversa com elas quando a senhora está ocupada?',
          2,
          'Elas esperam a vez. Igual na fila do posto.',
        ],
        ['Então logo elas vão sumir.', 0, 'Quarenta anos, meu filho. Não tenho pressa de promessa.'],
        ['Ficar ocupada faz bem mesmo.', 1, 'Faz. Mas domingo ainda é comprido.'],
      ],
    ],
  ],
  rafael: [
    [
      [
        'Saí de uma crise faz um mês. Minha mãe me olha como se eu fosse quebrar.',
        ['Como é, para você, ser olhado desse jeito?', 2, 'Cansa. Parece que eu tenho que provar que estou bem.'],
        ['Ela só está preocupada.', 1, 'Eu sei. Mas ninguém pergunta de mim, só da crise.'],
        ['E você acha que vai ter outra crise?', 0, '...Você também, né.'],
      ],
      [
        'Quero voltar a trabalhar. Só que na entrevista vão perguntar desse buraco no currículo.',
        ['Você decide o que contar. Quer ensaiar aqui comigo?', 2, 'Sério? Dá para fazer isso aqui? Quero.'],
        ['Diz que estava viajando.', 0, 'Então é mesmo para ter vergonha.'],
        ['Você vai conseguir, tenho certeza.', 1, 'Valeu. Queria ter essa certeza.'],
      ],
    ],
    [
      [
        'Fui na entrevista. Travei no meio e saí andando.',
        [
          'Você foi. O que passou por você na hora em que travou?',
          2,
          'O barulho da sala. Aprendi que preciso chegar antes e respirar.',
        ],
        ['Acontece com todo mundo.', 1, 'É, deve acontecer.'],
        ['Você devia ter ficado até o fim.', 0, 'Eu sei. Já me falei isso cem vezes.'],
      ],
      [
        'O pessoal da música me chamou para tocar pandeiro na roda.',
        [
          'O que te deu vontade de responder?',
          2,
          'Que sim. Fazia tempo que alguém me chamava para algo sem ser consulta.',
        ],
        ['Vai, vai te fazer bem!', 1, 'Todo mundo diz isso. Mas eu vou.'],
        ['Foca primeiro no emprego.', 0, 'Achei que podia querer as duas coisas.'],
      ],
    ],
    [
      [
        'Consegui um teste de uma semana numa gráfica. Não contei da crise.',
        [
          'O que te ajudaria a decidir se, quando e para quem contar?',
          2,
          'Saber que a decisão é minha. Isso já ajuda.',
        ],
        ['Conta logo, honestidade é tudo.', 0, 'Fácil falar quando não é com você.'],
        ['Parabéns pelo teste!', 1, 'Valeu! Estou meio apavorado, mas valeu.'],
      ],
      [
        'Se eu perceber que não estou bem lá, não sei o que faço.',
        [
          'Vamos montar um plano juntos? Sinais, pausas e quem você chama.',
          2,
          'Bora. Primeiro sinal: eu paro de almoçar.',
        ],
        ['Me liga que eu resolvo.', 1, 'Legal. Mas e quando você não puder?'],
        ['Não pensa nisso agora.', 0, 'Eu já estou pensando.'],
      ],
    ],
    [
      [
        'Teve um dia ruim na gráfica. Usei o plano: almocei, respirei, mandei mensagem para a minha tia.',
        [
          'Você reconheceu o sinal e agiu. Como foi perceber isso?',
          2,
          'Estranho e bom. Foi a primeira vez que eu cheguei antes da crise.',
        ],
        ['Viu? O plano que eu fiz funciona.', 0, 'Que a gente fez, né.'],
        ['Muito bem!', 1, 'Obrigado. Ainda estou digerindo.'],
      ],
      [
        'Queriam que eu ficasse no horário da roda de música. Falei que não dava.',
        [
          'O que você estava protegendo com esse “não”?',
          2,
          'A parte da semana em que eu não sou currículo nem prontuário.',
        ],
        ['Será que não vão te mandar embora?', 0, 'Pronto, agora estou com medo de novo.'],
        ['A roda agradece!', 1, 'O pandeiro também.'],
      ],
    ],
  ],
  bia: [
    [
      [
        'Oi, minha câmera está ruim. Olha, eu respondo e-mail até no banho. Minha chefe diz que eu sou “dedicada”.',
        ['E você, que palavra usaria?', 2, '...Assustada. Nossa. Nunca tinha dito isso.'],
        ['Tenta desligar o celular às oito.', 1, 'Já tentei. Fico olhando para ele desligado.'],
        ['Hoje em dia todo mundo é assim.', 0, 'É, deve ser frescura minha.'],
      ],
      [
        'Aliás, se apitar aqui, é o trabalho. Posso responder rapidinho?',
        [
          'Pode escolher. O que você imagina que acontece se não responder agora?',
          2,
          'Que descobrem que não precisam de mim. Uau, que pensamento.',
        ],
        ['Pode, eu espero.', 1, 'Pronto. Onde a gente estava mesmo?'],
        ['Assim a terapia não funciona, Bia.', 0, 'Desculpa. Desculpa mesmo.'],
      ],
    ],
    [
      [
        'Fiquei um jantar inteiro sem celular! E passei o jantar inteiro pensando nele.',
        [
          'As duas coisas são informação. Como foi esse jantar no corpo?',
          2,
          'Ombro duro até a sobremesa. Depois soltou um pouquinho.',
        ],
        ['Parabéns, que vitória!', 1, 'Obrigada. Não pareceu uma vitória, mas obrigada.'],
        ['Então ainda não resolveu.', 0, 'Pois é. Nem nisso eu sou boa.'],
      ],
      [
        'Minha mãe trabalhou a vida toda sem reclamar. Quem sou eu para cansar?',
        [
          'O que você acha que ela diria do próprio cansaço, se perguntassem?',
          2,
          'Acho que ela choraria. Acho que eu vou perguntar.',
        ],
        ['Eram outros tempos.', 1, 'É. Pode ser.'],
        ['Pensa que tem gente em situação pior.', 0, 'Já penso. Todo dia.'],
      ],
    ],
    [
      [
        'Pedi para não ser acionada no fim de semana. Minha chefe respondeu só “ok”. Estou apavorada.',
        ['O que você está lendo dentro desse “ok”?', 2, 'Uma demissão inteira. Em duas letras.'],
        ['“Ok” é bom sinal, relaxa.', 1, 'Relaxar, eu? Mas tudo bem.'],
        ['Talvez tenha sido arriscado.', 0, 'Eu sabia. Vou me desculpar com ela.'],
      ],
      [
        'Sábado livre. Não faço ideia do que eu gosto de fazer.',
        ['Que tal o sábado servir só para você descobrir, sem meta?', 2, 'Sem meta. Que ideia esquisita. Gostei.'],
        ['Faz uma lista de hobbies.', 1, 'Já abri a planilha.'],
        ['Aproveita e adianta a semana.', 0, 'Ha. É o que eu ia fazer mesmo.'],
      ],
    ],
    [
      [
        'No sábado livre, dormi, fiz um bolo ruim e chorei vendo propaganda de margarina.',
        ['O que esse choro encontrou quando teve espaço?', 2, 'Cansaço antigo. E um pouco de saudade da minha avó.'],
        ['Descansar faz isso mesmo.', 1, 'Ninguém me avisou.'],
        ['Mas você aproveitou o dia?', 0, 'Eu sabia que tinha um jeito certo de fazer.'],
      ],
      [
        'Minha chefe perguntou se eu “ainda estou comprometida”.',
        ['Comprometida com o quê, para você, hoje?', 2, 'Com não sumir da minha própria vida. Vou anotar isso.'],
        ['Isso é assédio, processa.', 0, 'Calma. Eu nem sei o que senti ainda.'],
        ['Que pergunta chata.', 1, 'Muito. Fiquei remoendo no ônibus.'],
      ],
    ],
  ],
  marcos: [
    [
      [
        'Me separei. Estou ótimo. Só marquei porque minha irmã insistiu.',
        [
          'Já que você está aqui, tem algo que valha a pena para você, não para ela?',
          2,
          'Tem o silêncio da casa às sete da noite. Esse aí é difícil.',
        ],
        ['Bom saber que está ótimo.', 1, 'Pois é. Ótimo.'],
        ['Ninguém se separa e fica ótimo.', 0, 'Você nem me conhece, rapaz.'],
      ],
      [
        'Meu pai dizia que homem resolve sozinho.',
        ['E o que isso já te custou?', 2, 'Uns amigos. Talvez o casamento. Pergunta difícil essa.'],
        ['Hoje a gente sabe que não é assim.', 1, 'Sabe, sabe. Fazer é outra coisa.'],
        ['Seu pai estava errado.', 0, 'Epa. Do meu pai falo eu.'],
      ],
    ],
    [
      [
        'Minha filha dormiu lá em casa. Queimei o arroz e ela riu. Aí eu chorei no banheiro.',
        [
          'Quer ficar um pouco nesse momento? O que tinha naquele choro?',
          2,
          'Alívio. Achei que ela não ia mais rir comigo.',
        ],
        ['Chorar faz bem.', 1, 'Dizem. Foi estranho.'],
        ['O importante é ela não ter visto.', 0, 'É... foi o que eu pensei também.'],
      ],
      [
        'Um colega me chamou para o futebol. Eu ia inventar uma desculpa.',
        ['“Ia”? O que mudou?', 2, 'Pensei nas sete da noite. Eu vou, nem que seja no gol.'],
        ['Vai sim, você precisa sair.', 1, 'Agora falou igual à minha irmã.'],
        ['Se não quer, não vai.', 0, 'É, mais fácil mesmo.'],
      ],
    ],
    [
      [
        'Fui ao futebol. Tomei cinco gols. Me chamaram para voltar.',
        ['O que será que eles viram em você, além dos gols?', 2, 'Companhia, talvez. Fiquei para o churrasco.'],
        ['Na próxima você defende mais.', 1, 'Com esse joelho? Duvido.'],
        ['Que bom que não desistiu.', 1, 'Quase desisti no terceiro gol.'],
      ],
      [
        'Sete da noite ainda é difícil. Mas quarta eu nem vi a hora passar.',
        ['O que tinha na quarta?', 2, 'Liguei para a minha irmã. Sem ela ter que ligar primeiro.'],
        ['Então já está superando.', 0, 'Superando é palavra grande demais.'],
        ['Todo dia melhora um pouco.', 1, 'Nem todo dia. Mas quarta, sim.'],
      ],
    ],
    [
      [
        'Minha ex e eu conversamos sobre a escola da menina. Sem gritar.',
        ['Como você conseguiu ficar nessa conversa?', 2, 'Falei que estava triste em vez de falar que estava certo.'],
        ['Será que dá para voltar?', 0, 'Não era disso que eu estava falando.'],
        ['Civilidade é importante.', 1, 'É. Pareceu coisa de folheto, mas é.'],
      ],
      [
        'Meu pai fez aniversário. Liguei e disse que sentia falta dele.',
        [
          'E do outro lado da linha, o que veio?',
          2,
          'Silêncio. Depois: “eu também, filho”. Homem resolve sozinho, sei...',
        ],
        ['Bonito isso.', 1, 'Foi. Ainda estou meio sem jeito.'],
        ['Demorou, hein?', 0, 'Demorou. Precisava lembrar?'],
      ],
    ],
  ],
  joaquim: [
    [
      [
        'Minha esposa morreu em março. Eu ainda ponho dois pratos na mesa.',
        ['Como é pôr o segundo prato?', 2, 'É quando eu converso com ela. Acharam que eu estava ficando doido.'],
        ['Já faz tempo. Hora de guardar o prato.', 0, 'Cinquenta e um anos, moço. Você tem quantos?'],
        ['Meus sentimentos, Seu Joaquim.', 1, 'Obrigado. Ela ia gostar da sua educação.'],
      ],
      [
        'O médico do posto falou em depressão. Eu acho que é saudade.',
        ['Me conta como é essa saudade, no senhor?', 2, 'Tem cheiro de café. Dói mais na hora do rádio.'],
        ['Pode ser depressão, sim. Vamos ver os sintomas.', 1, 'Pode olhar. Mas olha a saudade também.'],
        ['Se o médico falou, está falado.', 0, 'Então por que me mandaram conversar?'],
      ],
    ],
    [
      [
        'Plantei uma muda na horta. Ela é que cuidava das plantas. Eu só carregava a terra.',
        ['O que o senhor aprendeu carregando a terra?', 2, 'Que eu estava prestando atenção esse tempo todo.'],
        ['Agora o senhor tem um hobby!', 1, 'Hobby... pode ser. É mais uma conversa.'],
        ['Cuidado com as costas.', 0, 'As costas vão bem. O resto é que pesa.'],
      ],
      [
        'Ontem ri com o Rafael na roda. Cheguei em casa e me senti traindo ela.',
        [
          'O que ela diria desse riso, se estivesse na cozinha?',
          2,
          'Ia perguntar qual era a piada. E contar errado depois.',
        ],
        ['O senhor tem direito de ser feliz.', 1, 'Tenho. Falta avisar o peito.'],
        ['Não precisa sentir culpa.', 0, 'Precisar, não precisa. Mas eu sinto.'],
      ],
    ],
  ],
  dani: [
    [
      [
        'Meu bebê tem quatro meses. Todo mundo pergunta se ele dorme. Ninguém pergunta se eu durmo.',
        ['E você, tem dormido?', 2, 'Duas horas por vez. Eu ia dizer “está tudo bem” no automático.'],
        ['Passa rápido, aproveita essa fase.', 0, 'É o que todo mundo diz.'],
        ['Deve ser puxado.', 1, 'É. Muito.'],
      ],
      [
        'Amo meu filho. E ontem me tranquei no banheiro só para ficar sozinha. Que mãe faz isso?',
        [
          'Uma mãe cansada que ama o filho. Cabe as duas coisas aí?',
          2,
          'Se cabem, então talvez eu não seja um monstro.',
        ],
        ['Toda mãe passa por isso.', 1, 'Então por que ninguém fala?'],
        ['E ele ficou bem lá fora?', 0, 'Ficou com o pai. Viu? Já me senti julgada.'],
      ],
    ],
    [
      [
        'Pedi ajuda para a minha sogra. Ela dobrou a roupa toda errada. Eu quase refiz.',
        ['O que aconteceu nesse “quase”?', 2, 'Sentei. Tomei um café quente. Quente! Até o fim!'],
        ['O importante é a roupa dobrada.', 1, 'Torta, mas dobrada.'],
        ['Ensina o jeito certo para ela.', 0, 'Mais uma tarefa para mim.'],
      ],
      [
        'Comecei a responder “hoje está difícil” quando perguntam. As pessoas travam.',
        ['E como é para você dizer isso em voz alta?', 2, 'Um alívio. E duas amigas responderam “aqui também”.'],
        ['Elas não sabem lidar.', 1, 'Não sabem. Mas algumas aprenderam.'],
        ['Talvez assuste um pouco.', 0, 'Então volto ao “tudo bem”?'],
      ],
    ],
  ],
};
// visita domiciliar com a filha da Dona Lurdes (quintas) e assembleia (quartas)
const VIS = [
  [
    [
      'Entra, não repara. O senhor é do CAPS? Eu achei que vinham internar a minha mãe.',
      [
        'Vim conhecer a casa e ouvir vocês. O que te preocupa mais?',
        2,
        'Ela sair sozinha. E eu não estar aqui no dia em que precisar.',
      ],
      ['Ninguém interna ninguém à toa.', 1, 'Espero. Já vi coisa feia quando eu era menina.'],
      ['Só se ela piorar.', 0, 'Então eu estava certa em ter medo.'],
    ],
    [
      'Eu cuido dela desde os doze anos. Nunca perguntaram quem cuida de mim.',
      ['Quem cuida de você, Sônia?', 2, '...Ninguém nunca perguntou mesmo. Desculpa, vou pegar um café.'],
      ['Você é uma guerreira.', 1, 'Cansei de ser guerreira.'],
      ['Família é assim mesmo.', 0, 'É. Assim mesmo.'],
    ],
  ],
  [
    [
      'Fui à oficina dela na segunda. Ela me corrigiu o ponto na frente de todo mundo.',
      ['Como foi ver a sua mãe ensinando?', 2, 'Vi a mulher que ela é. Eu só conhecia a paciente.'],
      ['Ela é brava, né?', 1, 'Brava e boa. Puxei a ela.'],
      ['Tenha paciência com ela.', 0, 'Mais? Eu tenho paciência há trinta anos.'],
    ],
    [
      'Esse grupo de familiares do CAPS, será que serve para mim?',
      ['O que você gostaria de encontrar lá?', 2, 'Alguém que entenda sem eu ter que explicar desde o começo.'],
      ['Serve, sim. É na terça.', 1, 'Vou ver se consigo folga.'],
      ['É mais para casos graves.', 0, 'Ah. Então deixa.'],
    ],
  ],
];
const ASS = [
  [
    [
      { k: 'rafael', t: 'A pauta é o horário da sala de música. A gente queria usar também depois do almoço.' },
      [
        'Quem mais usa a sala nesse horário? Vamos ouvir todo mundo.',
        2,
        'O pessoal do bordado! Dá para revezar: terça e quinta para cada um.',
      ],
      ['A coordenação decide isso.', 0, 'Então para que serve a assembleia?'],
      ['Por mim, pode.', 1, 'Boa! Mas o bordado reclamou depois.'],
    ],
    [
      { k: 'lurdes', t: 'E o café, que está saindo fraco? Coloca na ata!' },
      ['Está na ata. Alguém quer cuidar do café com a Nair?', 2, 'Eu cuido. Café fraco é falta de respeito.'],
      ['Café não é assunto de assembleia.', 0, 'É sim, senhor. Aqui tudo que é nosso é assunto.'],
      ['Vou falar com a cozinha.', 1, 'Fala, mas fala mesmo.'],
    ],
  ],
  [
    [
      { k: 'joaquim', t: 'Proponho uma festa na praça, com a comida da horta. Será que o bairro vem?' },
      ['O que faria o bairro querer vir?', 2, 'Música do Rafael, crochê da Lurdes e bolinho de couve. Aprovado!'],
      ['Melhor fazer aqui dentro, é mais seguro.', 0, 'Seguro para quem? A praça também é nossa.'],
      ['Adorei! Eu faço os cartazes.', 1, 'Obrigado, mas a oficina de arte já se ofereceu.'],
    ],
    [
      { k: 'nair', t: 'Precisamos de alguém para falar com a associação de moradores.' },
      ['Quem gostaria de ir? Eu posso ir junto.', 2, 'Três mãos levantadas. Nunca vi isso.'],
      ['Eu falo com eles.', 1, 'Resolve. Mas podia ser um de nós, né?'],
      ['A gente manda um ofício.', 0, 'Ofício ninguém lê, doutor.'],
    ],
  ],
];
// o que cabe no prontuário
const EVO = [
  [
    ['Usuária acolhida, fala sobre ser chamada pelo nome. Quer participar da oficina. Retorno na quarta.', 1],
    [
      'Usuária contou briga com a filha, com nomes e detalhes da família...',
      0,
      'O prontuário é lido pela equipe toda: só o que é necessário ao cuidado.',
    ],
    ['Usuária teimosa, não responde sobre a medicação.', 0, '“Teimosa” é julgamento. Descreva o que aconteceu.'],
  ],
  [
    ['Paciente parece preguiçoso para procurar emprego.', 0, 'Isso é opinião, não registro.'],
    ['Relata incômodo com o olhar da mãe e desejo de voltar ao trabalho. Combinado ensaio de entrevista.', 1],
    ['Conversa boa.', 0, 'Curto demais: a colega de plantão não saberia o que fazer.'],
  ],
  [
    ['Trouxe crochê e pede para ensinar na oficina. Articular com a Nair uma mesa perto da janela.', 1],
    ['Alucina com vozes que falam mal do crochê, coitada.', 0, '“Coitada” tira a pessoa de cena.'],
    ['Sem alterações.', 0, 'Ela pediu para ensinar! Isso é uma mudança enorme.'],
  ],
  [
    ['Travou na entrevista. Fracassou.', 0, 'Ele foi, percebeu o gatilho e fez um plano. Cadê isso?'],
    ['Compareceu à entrevista, saiu por desconforto com o barulho. Identifica estratégias para a próxima.', 1],
    ['Ver com a mãe por que ele saiu.', 0, 'Primeiro com ele. A história é dele.'],
  ],
  [
    ['Ensinou três colegas. Teme que a melhora não dure. Filha virá conhecer o serviço.', 1],
    ['Curada.', 0, 'Cuidado não é isso, e ela mesma falou do medo.'],
    ['Muito emotiva hoje.', 0, 'O que ela disse? O que ficou combinado?'],
  ],
];
const ORD = {
  caps: [
    'lurdes',
    'rafael',
    'lurdes',
    'rafael',
    'lurdes',
    0,
    0,
    'joaquim',
    'rafael',
    'joaquim',
    'lurdes',
    'rafael',
    0,
    0,
  ],
  on: ['bia', 'marcos', 'bia', 'marcos', 'bia', 0, 0, 'marcos', 'bia', 'dani', 'marcos', 'dani', 0, 0],
};
const MSG = [
  'Mãe: “Filho, primeiro dia! Leva casaco.”',
  'Iara: “Bom ter você na equipe. Traz a sua caneca.”',
  'Mãe: “Vai chover, meu bem. Vi no jornal.”',
  'Lu, da loja: “Chegou caixa nova de rock. Só avisando.”',
  'Proprietário: “Bom dia, jovem. Hoje é sexta, viu?”',
  'Cris, do Queens: “Hoje tem palco aberto. Traz a guitarra!”',
  'Mãe: “Domingo! Comeu fruta?”',
  'Nair: “Semana nova, e chegou gente nova para o acolhimento.”',
  'Mãe: “Chuva de novo. Cuidado com a moto!”',
  'Rafael, no mural do CAPS: “Assembleia hoje. Vai ter pauta boa.”',
  'Pedrinho, do café: “Guardei a sua xícara verde.”',
  'Loja da moto: “Lembrete: a parcela vence hoje.”',
  'Cris: “Palco aberto. O pessoal perguntou de você.”',
  'Mãe: “Domingo é dia de não fazer nada. Aprende.”',
];
const TIPS = [
  'Você não precisa ter a resposta. Precisa ter a pergunta que cabe naquela pessoa.',
  'Conselho bom demais costuma aliviar mais quem dá do que quem recebe.',
  'O CAPS é de portas abertas: o cuidado também acontece na oficina, no corredor e no café.',
  'Se a gente corre para consolar, a pessoa para de contar.',
  'Cuidar de você não é prêmio por trabalhar. Faz parte do trabalho.',
  '',
  '',
  'Luto não é defeito para consertar. É companhia para caminhar junto.',
  'Plano de crise se faz com a pessoa, nunca para a pessoa.',
  'Quando a família chega, chega mais gente para cuidar e para ser cuidada.',
  'Rua, praça, trabalho: o tratamento só faz sentido se couber na vida.',
  'Duas semanas e você já faz falta quando não vem. Isso também é vínculo.',
  '',
  '',
];
const RIO = [
  'O Rio Verde passa e não pede opinião.',
  'Um rapaz pesca sem isca. Diz que é só para ficar.',
  'O sol bate no Rio Verde e some por um segundo.',
  'Alguém assobia uma música que você quase conhece.',
  'Uma capivara atravessa o rio sem pressa nenhuma, como quem conhece o caminho.',
  'Dizem que o rio dá três voltas em forma de coração. Daqui da ponte só dá para ver meia.',
];
// a prosa dos senhores do Café do Pedrinho: a cidade inteira passa por aquelas quatro mesas
const PROSAV = [
  '“Em cinquenta e oito eu ouvi a final no rádio do meu pai, nesta mesma rua.” “Você conta isso desde cinquenta e nove.”',
  '“Vai chover.” “Vai nada, sô.” “Meu joelho disse que vai.” “Seu joelho errou a semana inteira.”',
  '“O café subiu.” “Uai, subiu nada: você é que encolheu a xícara, Pedrinho!”',
  '“Antigamente o trem apitava ali embaixo.” “Antigamente você escutava, também.”',
  '“Diz que vão asfaltar a rua de cima.” “Nossa, dizem isso desde o governo que fez a ponte.”',
  'Os quatro da mesa do fundo conferem o resultado do bicho num papelzinho. Ninguém ganhou, todos têm um palpite para amanhã.',
  '“Quem é o moço de óculos?” “O psicólogo do CAPS.” “Ah. Então senta direito, que ele repara.”',
  'Alguém bate o dominó imaginário na mesa: aqui é café, o dominó de verdade fica no Russo.',
];
// sentado no banco da praça do coreto
const PRACA = [
  'Dois senhores discutem um pênalti de 1982 como se o juiz ainda pudesse voltar atrás.',
  'O sino dá a hora certa. O relógio da torre, cinco minutos depois.',
  'Um menino dribla o irmão, o banco e um pombo. E ainda narra o lance.',
  'O pipoqueiro gira a manivela e a praça inteira fica com cheiro de domingo.',
  'Uma turma de alunos da Escola de Sargentos atravessa a praça de folga. Todos com o mesmo corte de cabelo.',
  'Uma senhora atravessa a praça devagar, cumprimentando banco por banco.',
  'O vento traz cheiro de café torrado de algum lugar. Ninguém estranha.',
  'O senhor da boina divide o milho com os pombos: um punhado para eles, uma prosa para quem passar.',
];

// sentado: o que ele lê, vê no celular ou observa
const SENTA = {
  boteco: [
    'Na TV, um zagueiro isola a bola. O bar inteiro xinga junto, cada um torcendo para um time.',
    'O Russo passa o pano no balcão pela décima vez. O balcão já estava limpo na primeira.',
    'O Zé bate a pedra na mesa: “Lasquei!”. Ninguém sabe se ele ganhou.',
    'A garrafa sua dentro da camisinha de isopor. O copo americano também.',
    'Alguém pede “a saideira” pela terceira vez.',
    'O ventilador de teto gira torto e ninguém nunca consertou. Faz parte.',
    'Gol! Não se sabe de quem. Todo mundo comemora por garantia.',
    'Um freguês jura que jogou no juvenil. Cada semana, num time diferente.',
  ],
  livro: [
    '“Escutar é ficar.” Ele sublinha a frase a lápis.',
    'O detetive do conto também não dorme direito.',
    'Uma página inteira sobre silêncio. Ele lê duas vezes.',
    'O marcador é um ingresso de show de 2019.',
    'Capítulo sobre luto. Ele pensa no segundo prato de alguém.',
    'A história fica boa, e o café esfria sem ninguém notar.',
    'Uma migalha na página 84. Agora faz parte do livro.',
    '“Toda pessoa é um idioma.” Mais um risco de lápis.',
  ],
  cel: [
    'Vídeo de um cara afinando a guitarra com um garfo. Funciona.',
    'Mãe: “Bom dia com flores”. Desta vez, com glitter.',
    'A banda “Trovão de Garagem” anunciou show. Ele salva a data.',
    'Um meme sobre recém-formados. Dói porque é verdade.',
    'Grupo da faculdade: 47 mensagens, nenhuma importante.',
    'Um vídeo de vinte minutos sobre pedais. Ele vê inteiro.',
    'Notícia, notícia, propaganda, gato. Ele para no gato.',
    'Alguém vende uma jaqueta de couro. Ele quase manda mensagem.',
  ],
  olhar: [
    'Uma senhora escolhe o pão como quem escolhe um noivo.',
    'Dois amigos discutem futebol com as mesmas palavras de ontem.',
    'Uma criança desenha no vidro embaçado.',
    'O carteiro toma café de pé, em três goles.',
    'Alguém ri sozinho lendo uma mensagem. Contagia.',
    'O sol chega até a mesa e fica.',
    'Um cachorro espera o dono com muita fé.',
    'A máquina de café chia. É quase um riff.',
  ],
  turma: [
    'O Anthrax explica que disco bom tem chiado, e que nem chiado se faz mais como antigamente.',
    'A Maryjene limpa a boca do Kaikin com o guardanapo, sem parar de falar.',
    'O Riff sobe na mesa, cheira o seu copo e decide que não é para ele.',
    'A mesa vota a melhor banda de todos os tempos. Dá empate. O Anthrax vota em branco, por protesto.',
    'Os dois psicólogos da mesa disputam quem faz a melhor cara de “hum, e depois?”. A Maryjene dá nota. O Anthrax anula a prova.',
    'O Kaikin conta que quase montou uma banda. Faltaram baterista, baixista, ensaio e música. O nome já estava pronto.',
    'Você e o Kaikin trocam nome de livro de psicanálise em guardanapo. A Maryjene guarda o dele, para não perder.',
    'O Anthrax tira do bolso um ingresso de 1989, dobrado em quatro. Passa de mão em mão; no Kaikin, a Maryjene segura junto.',
    'Na mesa ao lado, alguém fala em aniversário. O Kaikin nem foi convidado e já levantou os dois braços.',
    'Ninguém olha o relógio. A banda emenda outra, e a conversa também.',
  ],
  anthrax: [
    'O Anthrax gira o copo no balcão e conta o que piorou desde ontem. A lista é comprida.',
    'A Cris passa o pano no balcão. O Anthrax levanta o copo sem interromper a reclamação.',
    'Ele aponta o palco com o queixo: “Antigamente desafinavam com mais convicção.”',
    'Um silêncio comprido. Com o Anthrax, silêncio também é conversa.',
    'Ele confere a previsão do tempo no celular e mostra a tela, satisfeito: chuva.',
    'O Anthrax quase ri de uma coisa que você disse. Disfarça tossindo.',
    'Ele empurra o pratinho de amendoim para o seu lado, sem olhar.',
    'O trio toca uma que ele conhece. O pé dele acompanha. Ele finge que não.',
  ],
  pousada: [
    'A Maya não tira o olho do seu pão. Pisca devagar, por educação.',
    'Uma flor branca da primavera cai dentro do pires.',
    'A Sil passa com a garrafa térmica e completa a xícara sem perguntar.',
    'No chalé 2, um hóspede vira a página e esquece o café esfriando.',
    'O Vinci varre as folhas da pedra São Tomé. O vento devolve metade.',
    'Um bem-te-vi pousa no pergolado e confere o bolo de longe.',
    'O sol entra de lado pelas folhas da bananeira e risca a mesa.',
    'A Maya suspira, deita o queixo na pata e continua de olho.',
  ],
  serra: [
    'Um caminhoneiro conta a mesma história para o café.',
    'A neblina sobe o morro devagar, como quem não quer acordar ninguém.',
    'O cachorro troca de lado no sono e suspira.',
    'Dona Zefa vira o bolo sem olhar. Quarenta anos de prática.',
    'Um ônibus para, desce uma senhora com três sacolas e uma galinha.',
    'O sol bate na toalha xadrez e esquenta a mão.',
    'Lá fora, a moto descansa ao lado de um trator. Parecem se entender.',
    'O rádio toca uma moda antiga. O pé acompanha sozinho.',
  ],
};

// recados que chegam no celular ao longo do dia (12h20 e 16h10) e o que aparece no feed
const REC = [
  ['Mãe', 'Almoçou? Quero foto do prato.'],
  ['Kaikin', 'Téo, tem festa? Se tiver festa: eeeeeee. Se não tiver, me avisa quando tiver.'],
  [
    'Kaikin',
    'Colega! Hoje eu fiz uma pergunta aberta tão boa que quase gritei. Não gritei. Eeeeeee! Pronto, agora sim.',
  ],
  ['Maryjene', 'Foto dos quatro dormindo no sofá: Riff, Fuzz, Dó Maior e Kaikin. Só um deles ronca.'],
  ['Mike, da Rango Já', 'Téo, na escuta? Coxinha saindo do óleo agora. Aguardo ordens.'],
  ['Anthrax', 'Achei a fita daquele show de 89. Mofou. Eu sabia que ia mofar.'],
  ['Sil, da pousada', 'Hoje tem bolo de fubá no café. A Maya já está de plantão do lado da mesa.'],
  ['Lu, da Lado B', 'Separei um compacto raro. Não mostro para ninguém antes de você.'],
  [
    'Vinci, da pousada',
    'Hóspede perguntou onde tem rock na cidade. Mandei para o Queens e falei que era indicação sua.',
  ],
  ['Grupo da faculdade', 'Alguém tem o PDF daquele texto? Qualquer texto.'],
  ['Pedrinho, do café', 'Chegou grão novo. Os senhores da mesa dois já aprovaram, por unanimidade e com ressalvas.'],
  ['Iara', 'Li seu registro de ontem. Claro e respeitoso. Segue assim.'],
  ['Banco', 'Seu limite continua o mesmo. Achamos que você devia saber.'],
  ['Mãe', 'Seu pai mandou um abraço. Do jeito dele: um joinha.'],
  ['Cris, do Queens', 'Afina essa guitarra, que tem palco aberto esta semana.'],
  ['Vizinho do 302', 'Era você na guitarra ontem? Toca aquela de novo.'],
  ['Operadora', 'Você ganhou 1 GB! Válido por 4 horas.'],
  ['Grupo da faculdade', 'Churrasco dos formados: 12 confirmados, 0 organizadores.'],
  ['Padaria Aurora', 'Fornada das 17h saindo. Só avisando os de casa.'],
  ['Mãe', 'Vi uma reportagem sobre saúde mental e lembrei de você. Que orgulho.'],
  ['Nair', 'Doutor, a Dona Lurdes deixou um paninho de crochê na sua mesa.'],
  ['Seu Arnaldo', 'Hoje tem pastel de palmito. Raridade.'],
  ['Lu, da Lado B', 'Tocou sua banda preferida na loja e eu aumentei o som.'],
  ['Day', 'Traz pão? A Pipoca comeu o último. Não me pergunte como.'],
  ['Day', 'O aluno das 10h desmarcou. Ganhei uma hora pra corrigir redação. Uhul.'],
  ['Day', 'A Pipoca está te esperando na janela desde as cinco. Eu também, mas com mais dignidade.'],
  ['Day', 'Aula de hoje: três “the book is on the table” e um “teacher, pode ser em português?”.'],
  ['Day', 'Domingo tem banda no coreto. Levo a Pipoca, você leva a pipoca.'],
  ['Mãe', 'Passei na praça e o sino bateu na hora certinha. Lembrei de você pequeno, contando as badaladas.'],
  ['Russo', 'Chegou torresmo de barriga. Guardei uma mesa de ferro até as sete.'],
];
const FEED = [
  'Um cara restaura uma guitarra de 1974. Você assiste até o verniz.',
  'Receita de pão de queijo em 15 segundos. Parece fácil. Não é.',
  'Um cachorro que “canta” junto com o dono. Três vezes seguidas.',
  'Polêmica do dia: xícara pequena ou xícara grande?',
  'Vídeo de moto elétrica subindo ladeira. Você torce pela bateria.',
  'Um psicólogo explicando memes. Você discorda de dois e ri de todos.',
  'Anúncio de pedal de distorção. O algoritmo te conhece.',
  'Um gato derrubando copos em câmera lenta. Arte.',
  'A página da cidade postou a capivara da ponte do Rio Verde. Já é a quarta foto da semana, e você curte todas.',
  'Pôr do sol atrás da torre da Matriz. Duzentas curtidas, todas de gente daqui.',
  'Enquete: o melhor pão de queijo de Três Corações. Os comentários viraram guerra civil.',
  'Vídeo de drone mostrando as voltas do Rio Verde. Você conta os corações. Dá dois e meio.',
];
const SUMIU = [
  'Vinte minutos sumiram. O polegar continua.',
  'Você já viu esse vídeo. Viu de novo.',
  'O feed acabou? Não. Ele nunca acaba.',
];

// Modo livre: depois das duas semanas da história, a agenda segue em rodízio (cerca de três anos de dias)
{
  const noCaps = ['lurdes', 'rafael', 'joaquim'],
    online = ['bia', 'marcos', 'dani'];
  for (let d = 14, a = 0; d < 14 + 7 * 160; d++) {
    const util = d % 7 < 5;
    ORD.caps.push(util ? noCaps[a % 3] : 0);
    ORD.on.push(util ? online[(a + 1) % 3] : 0);
    if (util) a++;
  }
}
// Retornos: encontros curtos, de uma pergunta só, quando as sessões da história acabam
const SEG = {
  lurdes: [
    [
      [
        'Semana cheia na oficina. Uma aluna nova chorou porque errou o ponto. Eu não soube o que fazer.',
        [
          'O que a senhora gostaria que tivessem feito com a senhora, lá atrás?',
          2,
          'Que esperassem eu parar de chorar. Foi o que eu fiz com ela. Esperei.',
        ],
        ['A senhora devia ter chamado a equipe.', 0, 'Então eu não sirvo para ensinar?'],
        ['Acontece. Ela vai aprender.', 1, 'Vai. Mas eu fiquei pensando nela a noite toda.'],
      ],
    ],
    [
      [
        'As vozes ficaram mais altas no domingo. Depois passou.',
        [
          'O que tinha de diferente no domingo?',
          2,
          'Silêncio demais. Minha filha não veio. Na segunda eu vim para cá e baixou.',
        ],
        ['Quer que eu fale com a médica sobre o remédio?', 1, 'Pode falar. Mas eu queria primeiro entender o domingo.'],
        ['Isso é normal, não se preocupe.', 0, 'Normal para quem, meu filho?'],
      ],
    ],
    [
      [
        'Vendi três paninhos na feira. Me pagaram e ainda pediram mais.',
        [
          'Como foi receber por uma coisa feita pelas suas mãos?',
          2,
          'Faz quarenta anos que eu só recebia remédio. Dinheiro meu é outra conversa.',
        ],
        ['Que ótimo! Tem que aumentar a produção.', 1, 'Calma, doutor. Uma coisa de cada vez.'],
        ['Cuidado para não se cansar demais.', 0, 'Cansar de coisa boa eu aguento.'],
      ],
    ],
  ],
  rafael: [
    [
      [
        'Meu chefe na gráfica elogiou meu serviço. Fiquei desconfiado.',
        [
          'Desconfiado de quê?',
          2,
          'De que é pena. Mas ele nem sabe da crise. Então é do serviço mesmo. Estranho isso.',
        ],
        ['Você merece, aceita o elogio.', 1, 'Estou tentando. Não é automático.'],
        ['Elogio de chefe sempre tem segunda intenção.', 0, 'Pronto, agora é que eu não durmo.'],
      ],
    ],
    [
      [
        'Dormi mal três noites. Usei o plano, mas fiquei com medo de estar voltando.',
        ['O que o plano te mostrou desta vez?', 2, 'Que eu percebi no primeiro dia, não no décimo. Isso é novo.'],
        ['Vamos marcar com a psiquiatra, por garantia.', 1, 'Pode ser. Só não quero que vire alarme toda vez.'],
        ['Três noites não é nada.', 0, 'Para mim começou assim.'],
      ],
    ],
    [
      [
        'Minha mãe parou de perguntar se eu tomei o remédio. Agora pergunta da banda.',
        ['Como é ser perguntado pela banda?', 2, 'Parece que eu voltei a ser filho. Antes eu era um boletim médico.'],
        ['Viu? Ela confia em você agora.', 1, 'Aos poucos. Ainda me olha de canto, às vezes.'],
        ['E o remédio, você está tomando?', 0, 'Está vendo? Até você.'],
      ],
    ],
  ],
  joaquim: [
    [
      [
        'A couve deu flor. A Nair disse que passou do ponto. Eu achei bonito.',
        [
          'O que o senhor viu de bonito nela?',
          2,
          'Que não serve mais para comer e mesmo assim enfeita. Tem gente assim.',
        ],
        ['Na próxima o senhor colhe antes.', 1, 'Colho. Mas essa eu deixo.'],
        ['Então perdeu a couve.', 0, 'Perdi nada. Ganhei a flor.'],
      ],
    ],
    [
      [
        'Domingo fiz o almoço dela. Frango com quiabo. Comi sozinho e ficou bom.',
        [
          'Como foi sentir esse gosto de novo?',
          2,
          'Chorei no primeiro garfo. No segundo já estava reclamando do sal, igual a ela.',
        ],
        ['Que bom que o senhor está se cuidando.', 1, 'Estou. Dá trabalho, mas estou.'],
        ['Não é bom comer sozinho.', 0, 'E eu não sei?'],
      ],
    ],
    [
      [
        'Meu neto quer que eu more com eles. Eu não quero sair da minha casa.',
        [
          'O que tem naquela casa que o senhor não quer deixar?',
          2,
          'O rádio no lugar. A marca dela na parede. E a minha teimosia, que também mora lá.',
        ],
        ['Seria mais seguro para o senhor.', 0, 'Seguro eu já fui a vida toda.'],
        ['Dá para visitar sem se mudar.', 1, 'É o que eu vou dizer para ele.'],
      ],
    ],
  ],
  bia: [
    [
      [
        'Tirei férias. Dez dias. No terceiro eu abri o e-mail escondida no banheiro.',
        [
          'O que você estava procurando naquele e-mail?',
          2,
          'Prova de que sentiam minha falta. Não tinha nada urgente. Doeu e aliviou.',
        ],
        ['Recaída faz parte, não se culpe.', 1, 'Faz parte. Mas eu queria entender, não só me perdoar.'],
        ['Assim as férias não adiantam.', 0, 'Eu sei. Sou péssima até em descansar.'],
      ],
    ],
    [
      [
        'Me ofereceram uma promoção. Mais dinheiro, mais reunião.',
        [
          'O que a Bia de um ano atrás responderia? E a de hoje?',
          2,
          'A antiga dizia sim antes de a pergunta acabar. A de hoje pediu uma semana para pensar.',
        ],
        ['Aceita, você batalhou por isso.', 0, 'Batalhei tanto que quase sumi.'],
        ['Recusa. Saúde em primeiro lugar.', 1, 'Talvez. Mas quero que a decisão seja minha, não sua.'],
      ],
    ],
    [
      [
        'Comecei aula de cerâmica. Sou horrível. Adorei.',
        [
          'Como é fazer uma coisa sem precisar ser boa nela?',
          2,
          'É a primeira vez desde os sete anos. Minha tigela é torta e eu tenho orgulho.',
        ],
        ['Com prática você melhora.', 1, 'Não! Não quero melhorar. Quero ser ruim em paz.'],
        ['E isso ajuda na carreira?', 0, '...Você está brincando, né?'],
      ],
    ],
  ],
  marcos: [
    [
      [
        'Minha filha perguntou por que eu e a mãe dela não moramos mais juntos.',
        [
          'O que você respondeu? E o que queria ter respondido?',
          2,
          'Falei que a gente briga menos assim. Queria ter dito que a culpa não é dela. Vou dizer.',
        ],
        ['Criança não precisa saber dos detalhes.', 1, 'Detalhe, não. Mas alguma verdade ela merece.'],
        ['Diz que foi a mãe que quis.', 0, 'Não vou fazer isso com a menina.'],
      ],
    ],
    [
      [
        'Conheci uma pessoa. Fiquei com culpa de gostar.',
        [
          'Culpa de quê, exatamente?',
          2,
          'De seguir em frente antes de entender o que eu errei no outro. Mas talvez dê para fazer as duas coisas.',
        ],
        ['Bola para a frente, você merece.', 1, 'Mereço, né? Queria sentir isso, além de ouvir.'],
        ['Não é cedo demais?', 0, 'Era o que eu tinha medo de ouvir.'],
      ],
    ],
    [
      [
        'Sete da noite, ontem: fiz janta, lavei a louça, liguei para o meu pai. Nem lembrei de ficar triste.',
        [
          'O que mudou na casa das sete da noite?',
          2,
          'Ela tem barulho agora. Barulho meu. Demorei para entender que podia.',
        ],
        ['Então já passou.', 0, 'Passou ontem. Hoje eu não sei.'],
        ['Rotina ajuda mesmo.', 1, 'Ajuda. Mas não foi só rotina.'],
      ],
    ],
  ],
  dani: [
    [
      [
        'Voltei a trabalhar. Chorei na porta da creche. Ele não chorou.',
        ['Como foi ver que ele ficou bem?', 2, 'Um alívio e uma facada. Acho que posso sentir os dois.'],
        ['Ele se adapta rápido, você vai ver.', 1, 'Ele já se adaptou. Quem não se adaptou fui eu.'],
        ['Você não devia chorar na frente dele.', 0, 'Mais uma coisa que eu faço errado.'],
      ],
    ],
    [
      [
        'Meu marido disse que eu “só fico em casa”. Contei as tarefas num papel. Deu 43.',
        [
          'O que aconteceu quando você viu o número?',
          2,
          'Parei de pedir desculpa. Colei o papel na geladeira. Ele leu em silêncio.',
        ],
        ['Ele precisa ajudar mais.', 1, 'Precisa. Mas “ajudar” já é a palavra errada, né?'],
        ['Homem é assim mesmo.', 0, 'Então é para eu engolir?'],
      ],
    ],
    [
      [
        'Saí sozinha por duas horas. Sentei num café e não fiz nada.',
        [
          'Como foi não fazer nada?',
          2,
          'Nos primeiros dez minutos, pânico. Depois lembrei que eu existia antes dele. Pedi um segundo café.',
        ],
        ['Que bom, você precisava.', 1, 'Precisava. Vou precisar de novo na semana que vem.'],
        ['E quem ficou com o bebê?', 0, 'A sogra. Por que todo mundo pergunta isso primeiro?'],
      ],
    ],
  ],
};
// Recado da manhã no modo livre, por dia da semana
const MSGL = [
  'Mãe: “Boa semana, filho. Toma café direito.”',
  'Nair: “Hoje tem bolo na copa. Não conta para ninguém.”',
  'Rafael, no mural do CAPS: “Assembleia hoje. A pauta é a festa na praça.”',
  'Cris, do Queens: “Quinta é dia de palco. A guitarra está afinada?”',
  'Banco: “Sexta-feira: as contas da semana vencem hoje.”',
  'Lu, da Lado B: “Sábado de sol. A estrada está chamando.”',
  'Mãe: “Domingo é dia de não fazer nada. Aprende.”',
];

/* ---------- Histórias que continuam ---------- */
// Cada resposta é [texto, pontos, réplica, tipo, semente].
// tipo 's' é ficar em silêncio, 'd' é devolver a pergunta; a semente é algo que volta dias depois.
// Uma fala pode ter duas versões: { se: semente, t: se ela foi plantada, alt: se não foi }.
const CAP = {
  lurdes: [
    [
      [
        'A Sônia veio. Sentou do meu lado na oficina e errou o ponto três vezes. Eu ri dela. Depois fiquei com medo de ter rido.',
        [
          'O que a senhora viu no rosto dela quando riu?',
          2,
          'Ela riu junto. Disse que fazia tempo que não me via mandar em alguma coisa.',
        ],
        [
          'Ficar em silêncio e esperar ela continuar.',
          1,
          '...O senhor ficou quieto. Eu também fico, quando não sei se posso ter gostado de uma coisa.',
          's',
        ],
        ['Rir da filha não foi muito gentil, foi?', 0, 'É. Eu sabia que tinha feito coisa errada.'],
      ],
      [
        'Doutor, o senhor acha que eu sou louca?',
        [
          'O que essa palavra quer dizer, quando falam dela para a senhora?',
          2,
          'Quer dizer “não escute o que ela diz”. E o senhor escuta. Então não deve ser.',
          'd',
        ],
        ['Claro que não, Dona Lurdes!', 1, 'Falou depressa demais. Igual a todo mundo que fica com pena.'],
        [
          'O nome do que a senhora tem é esquizofrenia.',
          0,
          'Esse nome eu conheço faz quarenta anos. Não foi isso que eu perguntei.',
        ],
      ],
    ],
    [
      [
        {
          se: 'ofic',
          t: 'A mesa perto da janela, que a gente combinou, ficou pequena. Agora querem que eu leve o crochê para a feira de sábado. Com banca e tudo.',
          alt: 'Querem que eu leve o crochê para a feira de sábado. Com banca e tudo. Eu, que nem na oficina tinha coragem.',
        },
        [
          'O que a senhora imagina quando pensa na banca montada?',
          2,
          'Um pano azul na frente. E uma plaquinha: “Lurdes”. Sem o “Dona”, que é para parecer loja.',
          0,
          'banca',
        ],
        ['Vai vender tudo, tenho certeza!', 1, 'E se não vender nada? O senhor volta para buscar comigo?', 0, 'banca'],
        [
          'Feira é barulhenta. As vozes podem piorar.',
          0,
          'Podem. Em casa elas pioram também, e lá ninguém compra nada.',
        ],
      ],
      [
        'E se uma voz falar comigo no meio da feira e eu responder alto?',
        [
          'O que a senhora já faz, aqui na oficina, quando isso acontece?',
          2,
          'Eu digo “agora não, estou trabalhando”. As alunas até acham graça. Na feira eu digo igual.',
        ],
        ['Ficar em silêncio.', 0, 'O senhor também não sabe, né. Então estou sozinha nessa.', 's'],
        [
          'Ninguém vai reparar, feira é assim mesmo.',
          1,
          'Reparam, sim. Mas hoje em dia reparam em todo mundo que fala sozinho de fone.',
        ],
      ],
    ],
  ],
  rafael: [
    [
      [
        'Me efetivaram na gráfica. Aí o RH mandou um formulário: “possui alguma condição de saúde?”. Fiquei olhando o quadradinho uns dez minutos.',
        [
          'O que cada resposta naquele quadradinho mudaria para você?',
          2,
          'Marcar “sim” me dá direito a consulta sem inventar desculpa. Marcar “não” me dá sossego. Acho que eu quero o direito.',
        ],
        ['A lei protege você, pode marcar sem medo.', 1, 'A lei é uma coisa. O olhar do encarregado é outra.'],
        ['Melhor não marcar, vai que te mandam embora.', 0, 'Então é para eu continuar escondido. Beleza.'],
      ],
      [
        'Você vai continuar aqui? Porque trocaram de psicólogo três vezes desde que eu cheguei.',
        ['Vou. E, se um dia isso mudar, você vai saber por mim, com tempo.', 2, 'Tá. Era só isso. Dá para respirar.'],
        ['O que te faz perguntar isso hoje?', 0, 'Eu perguntei se você fica. Era sim ou não.', 'd'],
        ['Isso não depende só de mim, é da prefeitura.', 1, 'Eu sei. Mas podia ter dito que quer ficar.'],
      ],
    ],
    [
      [
        {
          se: 'pand',
          t: 'Lembra do pandeiro na roda? Virou banda. A gente ensaia no fundo da gráfica. Chamaram a gente para abrir uma sexta no Queens.',
          alt: 'Montei uma banda com o pessoal da roda. A gente ensaia no fundo da gráfica. Chamaram a gente para abrir uma sexta no Queens.',
        },
        [
          'Como o seu plano entra num dia de palco?',
          2,
          'Chegar antes, comer, um canto para respirar. E a minha tia na primeira fila. O plano vai junto, no case do pandeiro.',
          0,
          'banda',
        ],
        ['Que demais! Eu vou estar lá.', 1, 'Aí já fiquei nervoso de novo. Mas vai, sim.', 0, 'banda'],
        [
          'Palco, barulho, noite... não é arriscado para você?',
          0,
          'Arriscado é ficar em casa esperando a próxima crise.',
        ],
      ],
      [
        'Minha mãe quer ir ver. Se eu travar na frente dela, ela nunca mais dorme.',
        [
          'Ficar em silêncio e deixar ele pensar.',
          2,
          '...Na real, ela já me viu no pior dia da minha vida. Travar num pandeiro ela aguenta. Quem tem medo sou eu. Mas eu aguento também.',
          's',
        ],
        ['Você não vai travar.', 1, 'Você não tem como saber. Mas valeu.'],
        ['Então talvez seja melhor ela não ir.', 0, 'É. Esconder de novo.'],
      ],
    ],
  ],
  joaquim: [
    [
      [
        'Ontem tocou a música dela no rádio. Eu... (Ele para, com a mão na boina.)',
        [
          'Ficar em silêncio. Esperar o tempo dele.',
          2,
          '...Chorei na cozinha, de pé, com o pano de prato na mão. O senhor é o primeiro que não me manda parar.',
          's',
          'siljo',
        ],
        ['Pode chorar, Seu Joaquim. Faz bem.', 1, 'Eu sei que faz. Mas quando mandam, seca.'],
        ['Talvez seja melhor desligar o rádio por uns tempos.', 0, 'Desligar o rádio é desligar ela.'],
      ],
      [
        'Meu neto diz que eu preciso “virar a página”. Eu nem terminei de ler esta.',
        [
          'Em que parte da página o senhor está?',
          2,
          'Na parte em que ela reclama do meu ronco. Ainda quero ler devagar.',
        ],
        ['Cada um tem o seu tempo.', 1, 'É o que dizem. Mas depois perguntam quando acaba.'],
        ['Ele tem razão, já faz bastante tempo.', 0, 'Bastante para quem?'],
      ],
    ],
    [
      [
        {
          se: 'muda',
          t: 'Aquela muda que eu plantei aqui pegou. Fiz mais vinte em casa, nos copinhos dela. A Nair quer que eu leve para a feira.',
          alt: 'Fiz vinte mudas em casa, nos copinhos que eram dela. A Nair quer que eu leve para a feira.',
        },
        [
          'O que o senhor gostaria que a pessoa soubesse ao levar uma muda dessas?',
          2,
          'Que foi ela que me ensinou sem eu perceber. Vou escrever num papelzinho: “regar de manhã, conversar à tarde”.',
          0,
          'mudas',
        ],
        ['Ótima ideia, ocupa a cabeça.', 1, 'Não é para ocupar. É para ela continuar por aí.', 0, 'mudas'],
        ['Vender as coisas dela não vai doer mais?', 0, 'As coisas dela eu guardo. Muda é para dar.'],
      ],
      [
        'O senhor já perdeu alguém?',
        [
          'Já. Não é igual, mas sei que não tem atalho. E hoje o tempo aqui é do senhor.',
          2,
          'Então o senhor sabe. Não precisava contar mais nada. Obrigado.',
        ],
        ['Por que o senhor quer saber?', 1, 'Para saber se estou falando com parede. Deixa.', 'd'],
        ['Aqui a gente não fala de mim.', 0, 'Desculpe a intromissão.'],
      ],
    ],
  ],
  bia: [
    [
      [
        'Me ofereceram a coordenação. Minha primeira reação foi abrir a agenda para ver onde cabia. Não cabia. Eu ia encaixar mesmo assim.',
        [
          'O que teria de sair da agenda para isso caber? E o que você não aceita tirar?',
          2,
          'O sábado eu não tiro. Nem a terapia. Olha só, eu tenho duas coisas inegociáveis. Mês passado eu tinha zero.',
        ],
        ['Você merece, trabalhou muito por isso.', 1, 'Mereço. Essa palavra sempre me custa caro.'],
        ['Recusa. Você sabe que vai se afundar.', 0, 'Você decidiu por mim igual a minha chefe decide.'],
      ],
      [
        'Me fala a verdade: você acha que eu devia aceitar?',
        [
          'Se eu respondesse, de quem seria a decisão? O que a sua resposta diz, quando ninguém está olhando?',
          2,
          'Diz “sim, mas do meu jeito”: sem celular depois das sete. Vou propor. Se não toparem, a resposta vira outra.',
          'd',
        ],
        ['Acho que sim, com limites.', 1, 'Tá. Era o que eu queria ouvir. Acho. Não sei se era meu.'],
        ['Não posso te dizer o que fazer.', 0, 'Nossa. Tá bom. Pergunta proibida, anotado.'],
      ],
    ],
    [
      [
        {
          se: 'sab',
          t: 'Lembra do sábado sem meta? Já são seis. Neste último eu fui à feira e comprei flores. Para ninguém.',
          alt: 'Fui à feira no sábado e comprei flores. Para ninguém. Foi a primeira coisa sem utilidade que eu comprei em anos.',
        },
        [
          'Como ficou a casa com flores que não são para ninguém?',
          2,
          'Ficou com cara de casa de gente. Eu sentei e fiquei olhando. Dez minutos sem produzir nada.',
        ],
        ['Ficar em silêncio.', 1, '...Você não vai perguntar das flores? Tudo bem. Eram amarelas.', 's'],
        ['E o trabalho, como ficou nesse meio-tempo?', 0, 'Puxa. Eu estava falando de flor.'],
      ],
      [
        'Propus a coordenação sem celular depois das sete. Minha chefe respondeu “ok”. De novo. Dessa vez eu dormi.',
        [
          'O que mudou entre o primeiro “ok” e este?',
          2,
          'O “ok” é o mesmo. Eu é que parei de ler demissão onde só tem duas letras.',
          0,
          'ok',
        ],
        ['Viu? Era só pedir.', 1, 'Não era “só”. Levei vinte e oito anos e uns meses de terapia.'],
        ['Cuidado para ela não mudar de ideia.', 0, 'Pronto. Lá se foi o sono de hoje.'],
      ],
    ],
  ],
  marcos: [
    [
      [
        'A Júlia, minha filha, viu uma mensagem no meu celular. Perguntou quem é “Carla com coração”. Eu disse que era do trabalho.',
        [
          'O que você estava protegendo quando respondeu isso?',
          2,
          'Ela. Não: eu. Fiquei com medo de ela achar que eu troquei a mãe dela. Vou conversar de verdade no sábado.',
        ],
        ['Criança entende mais do que a gente pensa.', 1, 'Entende. Por isso mesmo eu travei.'],
        ['Mentir para filha é o pior caminho.', 0, 'Eu sei. Não precisava do carimbo.'],
      ],
      [
        'Meu pai foi internado para uns exames. Passei a noite na cadeira do hospital. Ele segurou a minha mão dormindo. (Marcos olha para o lado, fora da câmera.)',
        ['Ficar em silêncio com ele.', 2, '...Quarenta e um anos. Primeira vez. Eu não tirei a mão.', 's'],
        ['Que momento bonito.', 1, 'Foi. Mas se eu falar muito, estraga.'],
        ['E os exames, deram o quê?', 0, 'Nada grave. Não era disso que eu estava falando.'],
      ],
    ],
    [
      [
        {
          se: 'gol',
          t: 'O futebol de quarta virou sagrado. Semana passada levei a Júlia. Ela ficou no gol comigo e a gente tomou sete.',
          alt: 'Levei a Júlia num jogo com uns colegas. Ela ficou no gol comigo e a gente tomou sete.',
        },
        [
          'O que ela viu do pai dela naquela quadra?',
          2,
          'Um cara que perde rindo. Em casa eu nunca perdia: eu saía da sala.',
        ],
        ['Sete gols? Precisa treinar, hein.', 1, 'Ha. Preciso. Mas a graça era outra.'],
        ['Isso é ambiente para criança?', 0, 'Era o melhor ambiente em que ela me viu este ano.'],
      ],
      [
        'Você acha que eu fui um marido ruim?',
        [
          'Que resposta você daria hoje, sendo justo com os dois?',
          2,
          'Fui um marido calado. Ruim é outra coisa. Calado eu estou aprendendo a não ser. Disse isso para ela ontem, sem pedir nada em troca.',
          'd',
        ],
        ['Não, você fez o que pôde.', 1, 'Será? Eu podia mais. Mas obrigado.'],
        ['Pelo que você conta, deixou a desejar.', 0, 'Pois é. Homem resolve sozinho, lembra? Resolvi errado.'],
      ],
    ],
  ],
  dani: [
    [
      [
        'Primeira febre dele na creche. Me ligaram no meio de uma reunião. Saí correndo e ainda pedi desculpa para todo mundo: para o chefe, para a creche, para o bebê.',
        [
          'Se você pudesse devolver uma dessas desculpas, qual seria?',
          2,
          'A do chefe. Filho com febre não é falta de educação. A do bebê eu guardo, que essa foi de amor.',
        ],
        ['Você fez o que qualquer mãe faria.', 1, 'Fiz. E o pai, que estava a dez minutos de lá, nem ficou sabendo.'],
        ['Será que não é cedo para ele ficar na creche?', 0, 'Pronto. Mais um na fila para me dizer isso.'],
      ],
      [
        {
          se: 'difi',
          t: 'O grupo “Hoje está difícil” tem nove mães agora. Ontem uma escreveu às três da manhã e eu estava acordada. (Ela boceja e pede desculpa.)',
          alt: 'Ontem uma amiga escreveu às três da manhã: “hoje está difícil”. Eu estava acordada. (Ela boceja e pede desculpa.)',
        },
        [
          'Como é estar do outro lado, sendo a que responde?',
          2,
          'Dá um sono bom depois. Parece que o meu cansaço serviu para alguma coisa.',
        ],
        ['Ficar em silêncio.', 1, '...Desculpa, acho que eu cochilei de olho aberto. Onde eu estava?', 's'],
        ['Às três da manhã você devia estar dormindo.', 0, 'Diz isso para ele.'],
      ],
    ],
    [
      [
        'Meu marido pegou a lista da geladeira e riscou doze tarefas. Disse “essas são minhas”. Eu fiquei com raiva. Faz sentido?',
        [
          'Raiva de quê, se você olhar de perto?',
          2,
          'De ter precisado de um papel para ele ver. Mas ele viu. As duas coisas são verdade.',
        ],
        ['Faz sentido para você?', 1, 'Se fizesse, eu não perguntava. Mas tá, vou pensar em voz alta...', 'd'],
        ['Ele ajudou e você ficou com raiva? Assim fica difícil.', 0, 'É. Ingrata. Já ouvi essa da minha sogra.'],
      ],
      [
        'Dormi seis horas seguidas. Acordei em pânico, achando que tinha acontecido alguma coisa. Ele só estava dormindo.',
        [
          'O que o seu corpo precisou reaprender nessa noite?',
          2,
          'Que silêncio também pode ser notícia boa. Vou demorar. Mas seis horas, gente.',
          0,
          'seis',
        ],
        ['Que maravilha, seis horas!', 1, 'Maravilha. E o susto ninguém comemora, né.'],
        ['Você precisa relaxar mais.', 0, 'Ah, é? Não tinha pensado nisso.'],
      ],
    ],
  ],
};
// Alta: o último encontro semanal. min é o número de encontros antes dela; fim é o que fica combinado.
const ALTA = {
  lurdes: {
    min: 7,
    e: [
      'A Nair falou que o senhor quer conversar sobre eu não precisar mais vir toda semana. Eu fiz alguma coisa errada?',
      [
        'Fez muita coisa certa. Vamos olhar juntos o que mudou desde o primeiro dia?',
        2,
        'No primeiro dia eu disse que fazia o melhor crochê do bairro. Agora o bairro sabe. Então tá: venho na oficina, e no senhor, só de visita.',
      ],
      [
        'Não, a senhora está de alta. Parabéns!',
        1,
        'Alta. Palavra de hospital. Mas, se a porta fica aberta, eu aceito.',
      ],
      ['É que tem gente precisando mais do horário.', 0, 'Ah. Então eu saio porque sobro. Entendi.'],
    ],
    fim: 'Dona Lurdes segue na oficina de crochê. O atendimento individual fica de porta aberta: ela volta quando quiser.',
  },
  rafael: {
    min: 8,
    e: [
      'Marcaram ensaio no horário daqui. Fiquei sem saber como falar isso.',
      [
        'Você acabou de falar. O que isso diz sobre o lugar que o CAPS tem hoje na sua semana?',
        2,
        'Que virou visita, não muleta. Posso vir só na roda? E, se o primeiro sinal aparecer, eu bato aqui antes.',
      ],
      ['Pode faltar, a gente remarca.', 1, 'Não é falta. Acho que é outra coisa. Mas tá.'],
      ['O tratamento vem antes do ensaio.', 0, 'Achei que o tratamento era para eu ter ensaio.'],
    ],
    fim: 'Rafael segue na roda de música, com o plano no bolso. O atendimento individual fica de porta aberta.',
  },
  joaquim: {
    min: 6,
    e: [
      {
        se: 'siljo',
        t: 'Naquele dia do rádio o senhor não disse nada. Foi a primeira vez que alguém me deixou chorar inteiro. Agora eu queria pedir uma coisa: vir menos.',
        alt: 'Eu queria pedir uma coisa, e não é desfeita: vir menos.',
      },
      [
        'O que o senhor vai fazer com as manhãs que sobrarem?',
        2,
        'Horta na terça, feira no sábado e almoço no neto no domingo. Mas durmo na minha casa. O segundo prato eu guardei. Não joguei: guardei.',
      ],
      ['Claro, o senhor está ótimo.', 1, 'Ótimo, não. Mas dou conta. É diferente.'],
      ['Tem certeza? O luto pode voltar forte.', 0, 'Ela não vai voltar. A saudade eu já sei onde mora.'],
    ],
    fim: 'Seu Joaquim segue na horta do CAPS. A porta do atendimento fica aberta.',
  },
  bia: {
    min: 7,
    e: [
      'Eu fiz uma planilha. Brincadeira. Mas eu contei: faz três semanas que não tenho nada urgente para trazer. Isso é ruim?',
      [
        'O que você acha que isso está dizendo?',
        2,
        'Que talvez eu consiga andar sem rodinha. Posso voltar de vez em quando, só para contar como foi? Sem meta.',
      ],
      ['É ótimo, você está de alta!', 1, 'Alta. Olha eu ganhando um troféu de novo. Mas aceito.'],
      ['Sempre tem alguma coisa para trabalhar.', 0, 'Trabalhar. Você usou justamente essa palavra.'],
    ],
    fim: 'Bia encerra as sessões semanais. Combinaram um retorno de vez em quando, sem meta.',
  },
  marcos: {
    min: 9,
    e: [
      'Minha irmã perguntou se eu ainda “preciso” vir. Respondi que agora eu venho porque quero. Aí pensei: e se eu quiser parar?',
      [
        'Como seria parar sem sumir, diferente do que você fez com outras coisas?',
        2,
        'Avisando. Agradecendo. Marcando uma volta. Olha eu fazendo uma despedida direito pela primeira vez.',
      ],
      ['Você pode parar quando quiser.', 1, 'Eu sei que posso. Queria era saber fazer.'],
      ['Acho cedo. Você ainda tem muito a resolver.', 0, 'Resolver. Sozinho ou acompanhado, sempre devendo.'],
    ],
    fim: 'Marcos encerra as sessões semanais com uma despedida de verdade. Deixou uma volta marcada.',
  },
  dani: {
    min: 7,
    e: [
      'Hoje eu quase esqueci da sessão. Antes eu contava os dias. Fiquei com vergonha de quase esquecer.',
      [
        'O que cabia na sua semana antes, e o que cabe agora?',
        2,
        'Antes cabia só sobreviver até quinta. Agora tem trabalho, o grupo, um café sozinha. Acho que eu vim hoje me despedir sem saber.',
      ],
      ['Esquecer é bom sinal!', 1, 'É? Então por que deu vontade de chorar? ...Tá, é bom sinal mesmo.'],
      ['Compromisso é compromisso, Dani.', 0, 'Mais uma coisa na lista de quem eu decepcionei.'],
    ],
    fim: 'Dani encerra as sessões semanais. O grupo das mães continua, e ela sabe onde te achar.',
  },
};
// Sementes das duas primeiras semanas: a melhor resposta de certas conversas volta dias depois
const SEED = {
  'lurdes:1': [0, 'ofic'],
  'rafael:1': [0, 'pand'],
  'joaquim:1': ['muda', 0],
  'bia:2': [0, 'sab'],
  'marcos:1': [0, 'gol'],
  'dani:1': [0, 'difi'],
};
// O que volta: [semente, dias depois, recado]
const ECO = [
  [
    'ofic',
    10,
    'Nair: “A mesa perto da janela, que a Dona Lurdes combinou com o senhor, virou ponto de encontro. Tem lista de espera para o ponto alto.”',
  ],
  [
    'pand',
    10,
    'Nair: “Lembra do pandeiro que o Rafael aceitou tocar? Agora é ele quem ensina o ritmo para quem chega novo na roda.”',
  ],
  ['muda', 10, 'Nair: “A muda do Seu Joaquim pegou. Ele mede com o dedo toda manhã e anota num caderninho.”'],
  [
    'sab',
    10,
    'Bia: “Sábado sem meta número três. Descobri que gosto de pão de queijo e de não fazer nada na praça. Quem diria.”',
  ],
  ['gol', 10, 'Marcos: “Lembra do futebol que eu ia desmarcar? Me promoveram a zagueiro. Tomamos só dois.”'],
  ['difi', 10, 'Dani: “Aquele ‘hoje está difícil’ virou grupo. Somos seis mães. Regra única: ninguém dá conselho.”'],
  [
    'banca',
    4,
    'Nair: “Sábado tem banca da Dona Lurdes na feira. Pano azul e plaquinha, do jeito que ela descreveu para o senhor.”',
  ],
  [
    'banda',
    3,
    'Nair: “O Rafael pediu para avisar: sexta a banda dele abre o show no Queens. Disse que o plano vai no case do pandeiro.”',
  ],
  [
    'mudas',
    4,
    'Nair: “Seu Joaquim vai levar as mudas para a feira de sábado. Cada uma com um papelzinho: regar de manhã, conversar à tarde.”',
  ],
  [
    'siljo',
    12,
    'Nair: “Seu Joaquim contou na roda que chorou ‘inteiro’ pela primeira vez. Disse que foi porque ninguém mandou parar.”',
  ],
  ['ok', 9, 'Bia: “Marcaram reunião às 19h30. Respondi que não posso. Sabe o que veio de volta? ‘ok’. Dormi bem.”'],
  ['seis', 8, 'Dani: “Sete horas seguidas. Acordei sem pânico. Fiquei olhando ele dormir e voltei para a cama.”'],
  ['sabcida', 7, 'Nair: “A Cida veio de cabelo arrumado. Disse que sábado agora é dos irmãos.”'],
  [
    'mural',
    7,
    'Nair: “O Wesley terminou a parede da oficina. É um ônibus visto de cima, pequenininho. Todo mundo freia para olhar.”',
  ],
  [
    'caio',
    7,
    'Caio: “Sexta a minha banda abre o show no Queens. Oito metros. Se você for, fica no fundo: era lá que eu ficava.”',
  ],
  ['biblio', 7, 'Helô: “Terça agora tem crachá. De papel, escrito com canetinha: Tia Helô.”'],
];

/* ---------- Gente nova, que chega quando alguém recebe alta ---------- */
TALK.cida = [
  [
    [
      'O posto me mandou para cá porque eu choro no ônibus. Mas eu não tenho tempo de adoecer: minha mãe tem Alzheimer e só eu cuido.',
      [
        'Quem cuida de você enquanto você cuida dela?',
        2,
        '...Ninguém nunca perguntou isso. A resposta é a televisão ligada, de madrugada.',
      ],
      ['Você é uma guerreira.', 1, 'Guerreira. Todo mundo fala isso e ninguém pega um turno.'],
      ['Você precisa pensar em você primeiro.', 0, 'E deixo minha mãe com quem? Fácil falar.'],
    ],
    [
      'Ontem ela me chamou de “moça”. Perguntou se eu tinha visto a filha dela.',
      [
        'Ficar em silêncio. Deixar a frase pousar.',
        2,
        '...Eu disse que a filha já vinha. Fui chorar no tanque e voltei sendo a moça. Aqui eu posso ser a filha um pouquinho?',
        's',
      ],
      ['Deve doer demais.', 1, 'Dói. Mas não tenho onde pôr.'],
      ['É a doença, não leve para o lado pessoal.', 0, 'Eu sei que é a doença. Sou eu que dou o remédio.'],
    ],
  ],
  [
    [
      'Tenho dois irmãos. Mandam dinheiro e mensagem de “força, mana”. Eu queria era um sábado.',
      [
        'Como seria pedir esse sábado com todas as letras?',
        2,
        '“Sábado é de vocês. Eu volto às seis.” Nossa. Falei alto. Dá para mandar assim mesmo?',
        0,
        'sabcida',
      ],
      ['Eles deviam ter vergonha.', 1, 'Deviam. Mas vergonha não dá banho em ninguém.'],
      ['Família é assim mesmo, não adianta esperar.', 0, 'Então é para eu aguentar calada. Isso eu já sei fazer.'],
    ],
    [
      'Tem dia em que eu queria que a doença dela acabasse logo, essa espera toda. Pensar isso faz de mim uma filha ruim?',
      [
        'Faz de você uma filha cansada, que ama e está no limite. O que esse pensamento está pedindo?',
        2,
        'Pede descanso. Não pede que ela vá embora. Eu precisava ouvir a diferença.',
      ],
      ['O que você acha?', 1, 'Acho que sou. Por isso perguntei para alguém estudado.', 'd'],
      ['Não pense assim, sua mãe precisa de você.', 0, 'Eu sei que precisa. É só disso que eu sei.'],
    ],
  ],
];
SEG.cida = [
  [
    [
      {
        se: 'sabcida',
        t: 'Mandei a mensagem do sábado. Meu irmão veio. Dobrou a fralda ao contrário e deixou a mãe ver novela até tarde. Eu fui à feira sozinha.',
        alt: 'Meu irmão apareceu num sábado, sem eu pedir. Dobrou a fralda ao contrário. Eu fui à feira sozinha.',
      },
      [
        'Como foi andar na feira sem relógio?',
        2,
        'Comprei um pastel e comi sentada. Sentada! Depois fiquei com culpa. Depois comi outro.',
      ],
      ['Viu como dá para confiar neles?', 1, 'Confiar é muito. Mas um sábado eu aceito.'],
      ['Ele precisa aprender a fazer direito.', 0, 'Se eu for ensinar, não saio de casa.'],
    ],
  ],
  [
    [
      'Tem um grupo de familiares aqui, às quintas. Eu fui. Uma senhora contou a minha vida inteira com outras palavras.',
      [
        'O que mudou ao ouvir a sua história na boca de outra pessoa?',
        2,
        'Que não é defeito meu. É peso mesmo. E peso se divide.',
      ],
      ['Que bom, continue indo.', 1, 'Vou. Se o meu irmão ficar com a mãe.'],
      ['Cuidado para não ficar só reclamando lá.', 0, 'Reclamar é o que eu não faço há seis anos.'],
    ],
  ],
];
TALK.wesley = [
  [
    [
      'Minha mãe que marcou. Eu só vim para ela parar de chorar. (Ele senta na ponta da cadeira, de capuz.)',
      [
        'Já que você veio, tem alguma coisa daqui que valeria a pena para você?',
        2,
        'Conseguir pegar o ônibus sem achar que vou morrer. Mas isso não tem jeito.',
      ],
      ['Ficar em silêncio.', 1, '...Vai ficar me olhando? Tá. Eu também sei ficar quieto.', 's'],
      ['Sua mãe só quer o seu bem.', 0, 'Todo mundo quer. Ninguém pergunta o que eu quero.'],
    ],
    [
      'Falaram que é frescura. Que na minha idade o meu pai já trabalhava de servente.',
      [
        'E o que acontece no seu corpo quando a crise vem?',
        2,
        'O peito fecha, a mão formiga, o ônibus fica do tamanho de uma caixa. Você é o primeiro que pergunta como é, em vez de por quê.',
      ],
      ['Não é frescura, é pânico. Tem tratamento.', 1, 'Tá. Pelo menos tem nome.'],
      ['Seu pai tem um pouco de razão: enfrentar ajuda.', 0, 'Sabia. Valeu, tchau.'],
    ],
  ],
  [
    [
      'Eu desenho. No caderno, só. (Ele mostra de longe e fecha depressa.) Ninguém vê.',
      [
        'O que você escolheria me mostrar, se fosse uma página só?',
        2,
        'Esta. É o ônibus. Mas visto de cima, pequenininho. De cima ele não assusta.',
        0,
        'mural',
      ],
      ['Você tem talento, devia postar!', 1, 'Postar para os outros zoarem? Não.'],
      ['Desenho é um bom passatempo. E a faculdade?', 0, 'Trancada. Igual ao caderno.'],
    ],
    [
      'Você já teve isso? Crise?',
      [
        'Já senti medo grande, sim. O seu eu quero conhecer pelo que você me conta.',
        2,
        'Justo. Achei que ia dizer que entende. Ninguém entende. Mas você pergunta.',
      ],
      ['O que mudaria para você saber disso?', 1, 'Sei lá. Saber se você é gente.', 'd'],
      ['Isso não vem ao caso.', 0, 'Beleza. Então eu também não conto mais nada.'],
    ],
  ],
];
SEG.wesley = [
  [
    [
      {
        se: 'mural',
        t: 'A Nair viu a página do ônibus e me deu uma parede da oficina de arte. Uma parede. Fui de ônibus comprar tinta. Dois pontos só. Desci tremendo.',
        alt: 'Fui de ônibus comprar tinta para a oficina de arte. Dois pontos só. Desci tremendo.',
      },
      [
        'Dois pontos. O que você fez dentro do ônibus para chegar ao segundo?',
        2,
        'Desenhei ele de cima, na cabeça. Pequenininho. Funcionou até a porta abrir.',
      ],
      ['Parabéns, na próxima você vai mais longe!', 1, 'Calma. Deixa eu curtir os dois pontos.'],
      ['Só dois? Ainda falta muito.', 0, 'Eu sei quanto falta.'],
    ],
  ],
  [
    [
      'Meu pai foi ver a parede. Ficou um tempão parado. Depois perguntou quanto custa a tinta.',
      [
        'O que você ouviu dentro dessa pergunta?',
        2,
        'Que ele não sabe pedir desculpa, mas sabe comprar tinta. Aceitei as duas latas.',
      ],
      ['Ele está orgulhoso de você.', 1, 'Será? Ele não falou isso.'],
      ['Você devia ter explicado a doença para ele.', 0, 'Para ele dizer que é frescura de novo?'],
    ],
  ],
];
TALK.caio = [
  [
    [
      'Eu tenho doze músicas gravadas no quarto. Ninguém ouviu. Toda vez que eu vou postar, acho um defeito novo.',
      [
        'O que o defeito te poupa de descobrir?',
        2,
        'Se elas são boas. Ou se são ruins. Enquanto estão no HD, são as duas coisas. Que frase horrível, cara.',
      ],
      ['Aposto que são ótimas.', 1, 'Você nem ouviu. Mas obrigado, acho.'],
      ['Perfeccionismo é desculpa para não fazer.', 0, 'Uau. Meu pai fala igualzinho.'],
    ],
    [
      'Posso te mandar uma? Para você dizer se presta?',
      [
        'Posso ouvir. Mas antes: o que você quer que aconteça depois que alguém ouvir?',
        2,
        'Quero que a pessoa peça outra. Só isso. Nem precisa elogiar.',
        'd',
      ],
      ['Manda! Eu adoro rock.', 1, 'Tá... agora fiquei com medo de você não gostar.'],
      ['Não seria ético eu avaliar o seu trabalho.', 0, 'Tá bom. Era só uma música.'],
    ],
  ],
  [
    [
      'Tem palco aberto no Queens. Eu fui três vezes. Fiquei no fundo, com a guitarra no case.',
      [
        'O que acontece entre o fundo do bar e o palco?',
        2,
        'Uns oito metros e a cara do meu pai dizendo “isso não dá camisa”. Oito metros dá para andar.',
        0,
        'caio',
      ],
      ['Na próxima você sobe, tenho certeza.', 1, 'Você tem. Eu ainda não.'],
      ['Se é para sofrer assim, talvez não seja para você.', 0, 'É. Deve ser isso.'],
    ],
    [
      'Toquei uma música para a minha vó, no telefone. Ela disse que parecia “aquele rapaz do rádio”. (Ele ri e fica quieto.)',
      [
        'Ficar em silêncio, sorrindo.',
        2,
        '...Ela não sabe o nome de nenhum rapaz do rádio. Era elogio puro. Toquei até o fim, sem parar para pedir desculpa.',
        's',
      ],
      ['Vó é sempre plateia garantida.', 1, 'É. Mas valeu igual.'],
      ['Sua vó não conta como público.', 0, 'Para mim contou.'],
    ],
  ],
];
SEG.caio = [
  [
    [
      {
        se: 'caio',
        t: 'Andei os oito metros. Subi no palco aberto. Errei a segunda estrofe e inventei outra na hora. Aplaudiram.',
        alt: 'Subi no palco aberto do Queens. Errei a segunda estrofe e inventei outra na hora. Aplaudiram.',
      },
      [
        'O que você fez de diferente com o erro, desta vez?',
        2,
        'Segui tocando. No quarto eu apagava a faixa. No palco não tem como apagar, e foi isso que salvou.',
      ],
      ['Eu sabia que você ia conseguir.', 1, 'Eu não sabia. Por isso valeu.'],
      ['Errar a letra é falta de ensaio.', 0, 'Era nervoso. Mas tá.'],
    ],
  ],
  [
    [
      'Postei três músicas. Uma tem 41 plays. Eu sei de cor, porque olho de hora em hora.',
      [
        'O que os 41 te dizem, e o que você queria que dissessem?',
        2,
        'Dizem que 41 pessoas ouviram até o fim. Eu queria que dissessem que eu presto. Talvez seja a mesma coisa.',
      ],
      ['Logo vira mil!', 1, 'E se não virar?'],
      ['Número não quer dizer nada.', 0, 'Para mim, hoje, quer.'],
    ],
  ],
];
TALK.helo = [
  [
    [
      'Me aposentei. Trinta e dois anos de banco. Fizeram bolo e me deram um relógio. Para que eu quero relógio agora?',
      [
        'O que as horas marcavam antes, e o que marcam hoje?',
        2,
        'Marcavam que precisavam de mim às oito. Agora marcam que são oito. Só isso.',
      ],
      ['Agora é hora de aproveitar a vida!', 1, 'Todo mundo diz isso. Ninguém explica como.'],
      [
        'Tem gente que daria tudo para se aposentar.',
        0,
        'Eu sei. Por isso não reclamo com ninguém. Só com você, e olhe lá.',
      ],
    ],
    [
      'Terça-feira é o pior dia. Segunda ainda parece folga. Na terça eu ponho a roupa do banco e fico sentada na cozinha.',
      [
        'O que a roupa do banco faz por você, na cozinha?',
        2,
        'Me deixa com cara de alguém. De pijama eu fico transparente.',
      ],
      [
        'Ficar em silêncio.',
        1,
        '...Travou a ligação? Ah, não, você está aí. Desculpe: no banco, silêncio era sistema fora do ar.',
        's',
      ],
      ['Guarde essa roupa, isso só prolonga a tristeza.', 0, 'Eu não disse que estava triste.'],
    ],
  ],
  [
    [
      'Meu marido quer viajar. Eu não quero. Passei a vida esperando as férias e, agora que tudo é férias, eu quero uma segunda-feira.',
      [
        'Que segunda-feira seria essa, se você pudesse inventar?',
        2,
        'Uma com hora para chegar em algum lugar. Onde alguém note se eu faltar. Tem uma biblioteca aqui perto pedindo voluntário.',
        0,
        'biblio',
      ],
      ['Viajar pode fazer bem.', 1, 'Pode. Depois eu volto e a cozinha continua lá.'],
      ['Você está sendo ingrata com ele.', 0, 'Estou. Com todo mundo, pelo visto.'],
    ],
    [
      'Você é novo. Acha mesmo que entende uma velha de cinquenta e oito?',
      [
        'Talvez não entenda. Por isso eu pergunto, e você me corrige quando eu errar.',
        2,
        'Hum. No banco, estagiário que admitia que não sabia ia longe. Pode perguntar.',
      ],
      ['O que te preocupa na minha idade?', 1, 'Que você me ache um caso simples. “Aposentada entediada.”', 'd'],
      ['Tenho formação para atender qualquer idade.', 0, 'Certo. Diploma eu também tinha.'],
    ],
  ],
];
SEG.helo = [
  [
    [
      {
        se: 'biblio',
        t: 'Fui à biblioteca. Me deram um crachá de papel e a seção infantil. Terça de manhã. Justo a terça.',
        alt: 'Arrumei um trabalho voluntário numa biblioteca. Terça de manhã. Justo a terça.',
      },
      [
        'Como foi ter hora para chegar de novo?',
        2,
        'Cheguei vinte minutos antes, de puro costume. Um menino perguntou se eu era a “tia dos livros”. Sou. Pelo visto sou.',
      ],
      ['Que ótimo, você achou uma ocupação.', 1, 'Ocupação eu tinha no banco. Disto aqui eu ainda não sei o nome.'],
      ['Trabalhar de graça depois de aposentada?', 0, 'De graça, não. Me pagaram com um desenho.'],
    ],
  ],
  [
    [
      'Fiz a viagem com o meu marido. Três dias. No segundo eu ri tanto que ele perguntou se eu estava bem.',
      [
        'O que apareceu nesse riso que andava guardado?',
        2,
        'A Helô de antes do crachá. Ela é meio boba. Meu marido casou com ela, não com a gerente.',
      ],
      ['Viu? Viajar fez bem.', 1, 'Fez. Mas não foi a viagem, foi o riso.'],
      ['Então o problema era só falta de passeio.', 0, 'Se fosse, eu não precisava de você.'],
    ],
  ],
];
// quem entra na vaga de quem teve alta, em cada lugar
const FILA = { caps: ['cida', 'wesley'], on: ['caio', 'helo'] },
  ORIG = { caps: ['lurdes', 'rafael', 'joaquim'], on: ['bia', 'marcos', 'dani'] };

/* ---------- Day e Pipoca ---------- */
// o que a Day diz quando você puxa conversa
// palavra do dia: [expressão, o que a Day explica]
const ING = [
  ['Saudade', 'Não tem tradução. O mais perto é “I miss you”, mas falta o resto todo.'],
  ['Dive bar', 'É o nosso boteco. Só que “dive bar” não tem torresmo nem o Russo.'],
  ['To make ends meet', 'Fechar o mês. Você, de CAPS e consultório, é fluente nisso.'],
  ['Break a leg', 'É “boa sorte” para quem sobe no palco. Leva para o Queens.'],
  ['Piece of cake', 'Moleza. O contrário de “phrasal verb”.'],
  ['Rain check', 'Deixar para outro dia, sem desmarcar de vez. Seus pacientes iam gostar.'],
  ['Night owl', 'Coruja: quem rende de madrugada. Eu, corrigindo redação.'],
  ['Hangover', 'Ressaca. A terceira cerveja do Russo explica melhor que eu.'],
  ['Long story short', 'Resumindo. Coisa que ninguém faz depois de dizer isso.'],
  ['Cozy', 'Aconchegante. Tipo domingo: você, eu e a Pipoca ocupando a cama inteira.'],
];
// ensaio da aula, com ele de aluno: [pergunta, opções, a certa]
const QUIZ = [
  ['Complete: “She ___ coffee every morning.”', ['drink', 'drinks', 'drinking'], 1],
  ['Como se diz a idade?', ['I have 28 years.', 'I am 28 years old.', 'I am with 28 years.'], 1],
  ['“Actually” quer dizer...', ['atualmente', 'na verdade', 'ativamente'], 1],
  ['Complete: “I have lived here ___ 2019.”', ['since', 'for', 'from'], 0],
  ['O passado de “go” é...', ['goed', 'gone', 'went'], 2],
  ['Qual está certa?', ['She don’t like rain.', 'She doesn’t likes rain.', 'She doesn’t like rain.'], 2],
  ['“To pretend” quer dizer...', ['pretender', 'fingir', 'prender'], 1],
  ['Complete: “There ___ two dogs in the square.”', ['is', 'are', 'be'], 1],
  ['Na porta da loja, “puxe” é...', ['Push', 'Pull', 'Press'], 1],
  ['Complete: “I’m good ___ listening.”', ['in', 'at', 'on'], 1],
  ['O plural de “child” é...', ['childs', 'childrens', 'children'], 2],
  ['Complete: “If it rains, I ___ stay home.”', ['will', 'would to', 'am'], 0],
];

/* Mineirês do Sul de Minas: vale para tudo o que é fala (diálogos, respostas, recados e o que vem entre aspas).
   O texto é escrito em português corrente e passa por aqui na hora de aparecer; narração e avisos ficam como estão. */
const MG1 = {
    você: 'cê',
    vocês: 'cês',
    estou: 'tô',
    está: 'tá',
    estão: 'tão',
    estamos: 'tamos',
    estava: 'tava',
    estavam: 'tavam',
    estiver: 'tiver',
    vamos: 'vamo',
    negócio: 'trem',
    pouquinho: 'pouquim',
    sozinho: 'sozim',
    cafezinho: 'cafezim',
    devagarinho: 'devagarim',
    rapidinho: 'rapidim',
    direitinho: 'direitim',
    certinho: 'certim',
    pertinho: 'pertim',
    cedinho: 'cedim',
    minutinho: 'minutim',
    jeitinho: 'jeitim',
    tudinho: 'tudim',
    bonitinho: 'bonitim',
    quietinho: 'quietim',
    bocadinho: 'bocadim',
    tempinho: 'tempim',
    lugarzinho: 'lugarzim',
    paninho: 'panim',
    bolinho: 'bolim',
    dinheirinho: 'dinheirim',
    velhinho: 'velhim',
    pãozinho: 'pãozim',
    golinho: 'golim',
    passinho: 'passim',
    barulhinho: 'barulhim',
    cantinho: 'cantim',
    novinho: 'novim',
    igualzinho: 'igualzim',
  },
  MG2 = {
    'para você': 'procê',
    'pra você': 'procê',
    'para vocês': 'procês',
    'pra vocês': 'procês',
    'de você': 'docê',
    'de vocês': 'docês',
    'com você': 'cocê',
    'com vocês': 'cocês',
    'em você': 'nocê',
    'para o': 'pro',
    'para os': 'pros',
    'para a': 'pra',
    'para as': 'pras',
    'para um': 'prum',
    'para uma': 'pruma',
    'um pouco': 'um cadim',
    'olha só': 'ó só',
    'olha aí': 'ó aí',
    'espera aí': 'peraí',
    'alguma coisa': 'algum trem',
    'qualquer coisa': 'qualquer trem',
    'coisa nenhuma': 'trem nenhum',
    'outra coisa': 'outro trem',
    'essa coisa': 'esse trem',
    'aquela coisa': 'aquele trem',
    'está bom': 'tá bão',
    'tá bom': 'tá bão',
    'bom demais': 'bão demais',
    'muito bom': 'bão demais',
    'tudo bom': 'tudo bão',
    'é bom': 'é bão',
    'café bom': 'café bão',
  },
  // "não" vira "num" antes de verbo; antes destas palavras, fica "não"
  NAOFICA = new Set(
    'só mais muito muita tão tanto como sem por para pra pro de do da dos das em no na com a o os as um uma que apenas bem sempre hoje agora aqui ali lá eu ela ele nós eles elas você vocês isso esse essa este esta aquele aquela nem e ou mas senhor senhora doutor obrigado obrigada necessariamente exatamente sua seu suas seus minha meu minhas meus muleta'.split(
      ' ',
    ),
  ),
  // "muito difícil" vira "difícil demais"
  DEMAIS = new Set(
    'difícil fácil cansado cansada bonito bonita medo sono longe caro cara tarde cedo feliz triste quieto quieta grande pequeno pequena chato chata sério séria frio quente'.split(
      ' ',
    ),
  ),
  // terminam em "inho" e não são diminutivo
  NAOIM = new Set(
    'caminho carinho vizinho sobrinho padrinho moinho espinho pinho vinho linho ninho toucinho focinho armarinho pedrinho dondinho marinho mesquinho burburinho golfinho adivinho alinho definho sublinho encaminho'.split(
      ' ',
    ),
  ),
  // "ocê" quando não é quem faz a ação: depois de verbo no infinitivo, de certas palavrinhas ou no fim da frase
  OCE = new Set('a e ou nem por sem sobre entre contra até como igual que nem'.split(' ').filter((q) => q != 'que')),
  // se depois de "para" vem uma destas, é preposição mesmo
  PREPN = new Set('ela ele elas eles mim nós você vocês a o as os isso quem todo todos sempre casa cá lá'.split(' ')),
  // depois destas palavras, "para" é do verbo parar e fica como está
  PARAV = new Set('não num nunca que ninguém ele ela se cabeça coração música chuva relógio'.split(' '));
function mineires(s) {
  if (!s) return s;
  const t = String(s).match(/<[^>]*>|\p{L}+|[^\p{L}<]+|</gu) || [],
    eh = (x) => x != null && /^\p{L}/u.test(x),
    cap = (o, r) => (o[0] != o[0].toLowerCase() ? r[0].toUpperCase() + r.slice(1) : r),
    out = [];
  for (let i = 0; i < t.length; i++) {
    const w = t[i];
    if (!eh(w)) {
      out.push(w);
      continue;
    }
    const lw = w.toLowerCase(),
      sp = t[i + 1],
      nx = sp != null && /^[ \u00a0]+$/.test(sp) && eh(t[i + 2]) ? t[i + 2].toLowerCase() : null,
      pv = i > 1 && /^[ \u00a0]+$/.test(t[i - 1]) && eh(t[i - 2]) ? t[i - 2].toLowerCase() : null,
      parar = lw == 'para' && (nx == 'de' || !nx || (PARAV.has(pv) && !PREPN.has(nx)));
    if (parar) out.push(w);
    else if (lw == 'não' && nx == 'é' && /^\s*\?/.test(t[i + 3] || '')) {
      out.push(cap(w, 'né'));
      i += 2;
    } else if (nx && MG2[lw + ' ' + nx]) {
      out.push(cap(w, MG2[lw + ' ' + nx]));
      i += 2;
    } else if (lw == 'muito' && DEMAIS.has(nx)) {
      out.push(cap(w, t[i + 2].toLowerCase()) + ' demais');
      i += 2;
    } else if (lw == 'não' && nx && !NAOFICA.has(nx) && t[i + 2][0] == nx[0]) out.push(cap(w, 'num'));
    else if (lw == 'para') out.push(cap(w, 'pra'));
    else if (lw == 'você' && (!nx || (pv && (OCE.has(pv) || /[aei]r$/.test(pv))))) out.push(cap(w, 'ocê'));
    else if (w == 'Nossa' && /^[,!….]/.test(sp || '')) out.push('Nó');
    else if (w == 'Olha' && /^,/.test(sp || '')) out.push('Ó');
    else if (w == 'Espera' && /^([,.!]| aí)/.test(sp || '')) out.push('Pera');
    else if (/^obrigad[oa]$/.test(lw)) out.push(cap(w, lw.slice(1)));
    else if (/inhos?$/.test(lw) && lw.length > 6 && !NAOIM.has(lw.replace(/s$/, '')))
      out.push(cap(w, lw.replace(/inhos$/, 'ins').replace(/inho$/, 'im')));
    else out.push(MG1[lw] ? cap(w, MG1[lw]) : w);
  }
  return out.join('');
}
// só o que está entre aspas: a fala de alguém no meio de uma narração
const aspas = (s) => (s && s.includes('“') ? String(s).replace(/“[^”]*”/g, mineires) : s);
