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
  'Cris, do Porão: “Hoje tem palco aberto. Traz a guitarra!”',
  'Mãe: “Domingo! Comeu fruta?”',
  'Nair: “Semana nova, e chegou gente nova para o acolhimento.”',
  'Mãe: “Chuva de novo. Cuidado com a moto!”',
  'Rafael, no mural do CAPS: “Assembleia hoje. Vai ter pauta boa.”',
  'Beto, do café: “Guardei a sua xícara verde.”',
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
  'A água passa e não pede opinião.',
  'Um rapaz pesca sem isca. Diz que é só para ficar.',
  'O sol bate no rio e some por um segundo.',
  'Alguém assobia uma música que você quase conhece.',
];

// sentado: o que ele lê, vê no celular ou observa
const SENTA = {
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
  ['Lu, da Lado B', 'Separei um compacto raro. Não mostro para ninguém antes de você.'],
  ['Grupo da faculdade', 'Alguém tem o PDF daquele texto? Qualquer texto.'],
  ['Beto, do Café Grão', 'Chegou grão novo. Notas de chocolate e de exagero.'],
  ['Iara', 'Li seu registro de ontem. Claro e respeitoso. Segue assim.'],
  ['Banco', 'Seu limite continua o mesmo. Achamos que você devia saber.'],
  ['Mãe', 'Seu pai mandou um abraço. Do jeito dele: um joinha.'],
  ['Cris, do Porão', 'Afina essa guitarra, que tem palco aberto esta semana.'],
  ['Vizinho do 302', 'Era você na guitarra ontem? Toca aquela de novo.'],
  ['Operadora', 'Você ganhou 1 GB! Válido por 4 horas.'],
  ['Grupo da faculdade', 'Churrasco dos formados: 12 confirmados, 0 organizadores.'],
  ['Padaria Aurora', 'Fornada das 17h saindo. Só avisando os de casa.'],
  ['Mãe', 'Vi uma reportagem sobre saúde mental e lembrei de você. Que orgulho.'],
  ['Nair', 'Doutor, a Dona Lurdes deixou um paninho de crochê na sua mesa.'],
  ['Seu Arnaldo', 'Hoje tem pastel de palmito. Raridade.'],
  ['Lu, da Lado B', 'Tocou sua banda preferida na loja e eu aumentei o som.'],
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
  'Cris, do Porão: “Quinta é dia de palco. A guitarra está afinada?”',
  'Banco: “Sexta-feira: as contas da semana vencem hoje.”',
  'Lu, da Lado B: “Sábado de sol. A estrada está chamando.”',
  'Mãe: “Domingo é dia de não fazer nada. Aprende.”',
];
