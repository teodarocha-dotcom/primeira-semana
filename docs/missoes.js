// Missões: pedidos de gente da cidade. Cada uma tem quem pede, um motivo, passos e alguma coisa que muda no mundo.
// Os passos se cumprem fazendo as coisas do jogo; o andamento fica na aba Missões do celular e no aviso dourado.
'use strict';
/* experiência e níveis de carreira */
const NIVEIS = [
    [0, 'Recém-formado'],
    [80, 'Da equipe'],
    [200, 'Do território'],
    [360, 'Referência'],
    [560, 'Prata da casa'],
    [780, 'Gente daqui'],
  ],
  nivel = () => NIVEIS.filter((q) => (S.xp || 0) >= q[0]).length,
  // a cada nível, o pagamento de sexta vem com um adicional e os atendimentos cansam um pouco menos
  bonusNivel = () => 25 * (nivel() - 1),
  alivio = (w) => Math.min(4, nivel() - 1) + (w != 'caps' && cxTem(0) ? 2 : 0),
  fundoDe = () => ({ caps: 'caps', home: 'home', boteco: 'boteco' })[S.sc] || '',
  // fala de alguém, com retrato e o fundo do lugar
  diz = async (k, t, b) => {
    local = fundoDe();
    await say(t, k, 1, b);
  },
  pergunta = async (k, t, ops) => {
    local = fundoDe();
    const i = await ask(t, ops, k, 1);
    fecha();
    return i;
  },
  // quanto de um fato aconteceu desde que a missão foi aceita
  desde = (st, k) => (S.fa[k] || 0) - ((st.b && st.b[k]) || 0),
  mdef = (id) => MIS.find((m) => m.id == id),
  feitas = (cap) => MIS.filter((m) => (!cap || m.cap == cap) && S.mi[m.id]?.e == 2).length,
  // para a história andar, a missão pulada conta como passada: ninguém fica preso por não querer fazer um pedido
  passadas = (cap) => MIS.filter((m) => m.cap == cap && S.mi[m.id]?.e >= 2).length,
  // o capítulo 2 abre com duas missões do primeiro; o 3, com três do segundo
  // os capítulos abrem com missões cumpridas e com tempo de cidade: ninguém vira gente daqui em um dia
  capAberto = (cap) => cap == 1 || (cap == 2 ? passadas(1) >= 2 && S.day >= 3 : passadas(2) >= 3 && S.day >= 7),
  disp = (m) => !S.mi[m.id]?.e && capAberto(m.cap) && (!m.pre || m.pre()),
  capsAberto = () => capsOn() && naHora(450, 1020),
  dayFala = () => !!DAYX[ondeDay()] && ondeDay() != 'aula',
  dayX = () => DAYX[ondeDay()] || -999,
  // na mesa de trabalho, a Day fica debaixo do quadro branco: o aviso desce para não cobrir o que está escrito
  dayH = () => (['aula', 'plano'].includes(ondeDay()) ? -89 : -150),
  val = (v, st) => (typeof v == 'function' ? v(st) : v),
  CAPIT = ['', 'Chegar', 'Fazer parte', 'Gente daqui'];

const MIS = [
  {
    id: 'terr',
    cap: 1,
    de: 'iara',
    nome: 'O território',
    onde: { sc: 'caps', x: 924 },
    lugar: 'na supervisão do CAPS',
    quando: capsAberto,
    pre: () => S.vis.caps,
    pede: 'Antes de cuidar de alguém daqui, conheça o daqui. CAPS não trabalha entre quatro paredes: trabalha no território. Vá ver onde os seus pacientes vivem: o calçadão e a praça do coreto, a Ponte dos Boiadeiros, o Parque Dondinho. Depois me conta o que viu.',
    passos: [
      {
        t: 'Descer o Calçadão da 18 até a praça do coreto',
        ok: (st) => desde(st, 'praca') > 0,
        ir: { sc: 'praca', x: 440 + PRC },
      },
      { t: 'Olhar o Rio Verde da ponte', ok: (st) => desde(st, 'rio') > 0, ir: { sc: 'street', x: RUA.ponte } },
      { t: 'Caminhar até o parque', ok: (st) => desde(st, 'parque') > 0, ir: { sc: 'street', x: RUA.banco } },
      {
        t: 'Contar para a Iara o que viu',
        em: { sc: 'caps', x: 924, l: 'Contar para a Iara' },
        quando: capsAberto,
        faz: async () => {
          const i = await pergunta('iara', 'E então? O que o território te contou?', [
            'Que a Dona Lurdes mora a cinco minutos da praça e não vai lá há anos.',
            'Que tem banco, sombra e coreto. Dá para fazer coisa fora daqui.',
            'Que a cidade é pequena e todo mundo se conhece.',
          ]);
          await diz(
            'iara',
            [
              'Anota isso. Não como falta dela: como uma distância a encurtar. A gente volta nesse assunto.',
              'Era aí que eu queria chegar. Tratamento que não cabe na vida não é tratamento.',
              'Para o bem e para o mal. Por isso o sigilo, aqui, vale em dobro.',
            ][i],
          );
        },
      },
    ],
    fim: 'Você agora sabe o caminho da praça, da ponte e do parque. Vai precisar dos três.',
    xp: 40,
    m: 30,
    premio: 'ajuda de custo',
  },
  {
    id: 'bola',
    cap: 1,
    de: 'kid2',
    nome: 'Camisa 10',
    onde: { sc: 'praca', x: 1134 + PRC },
    lugar: 'na praça, quando a meninada está jogando',
    quando: () => bolaNaPraca(),
    // a meninada chama quem já passou pela praça, a partir do segundo dia
    pre: () => S.fa.praca && S.day >= 1,
    pede: 'Ô tio! Bate um pênalti? O Dudu aqui falou que ninguém da rua faz três gols nele. Ninguém. Nem o pai dele.',
    passos: [
      {
        t: 'Fazer 3 gols em 5 pênaltis no Dudu',
        em: { sc: 'praca', x: 1134 + PRC, l: 'Bater pênaltis' },
        quando: () => bolaNaPraca(),
        dica: 'fazer 3 gols no Dudu, na praça (à tarde ou no fim de semana)',
        faz: async () => {
          const g = await penaltis();
          gasta(15, -4, 4 + g * 2);
          if (g < 3) {
            toast(
              `${g} de 5. O Dudu comemora cada defesa como se fosse final. Quer revanche? É só chamar de novo.`,
              4200,
            );
            return false;
          }
        },
      },
    ],
    fim: 'O Dudu jura que escorregou. A meninada agora te chama de “professor”, e a bola sobra para você toda vez que passa.',
    xp: 30,
    premio: 'o respeito da meninada',
    ganha: () => (S.fe.bola = 1),
  },
  {
    id: 'pip',
    cap: 1,
    de: 'day',
    nome: 'Volta completa',
    onde: { sc: 'home', x: dayX, h: dayH },
    lugar: 'em casa',
    quando: dayFala,
    pre: () => S.day >= 1,
    pede: 'A Pipoca só conhece o quarteirão. Leva ela para ver a praça, a ponte e o parque? Um passeio de cada vez, que ela é pequena e dramática.',
    passos: [
      {
        t: 'Passear com a Pipoca até a praça',
        ok: (st) => desde(st, 'pp') > 0,
        // em casa, o aviso aponta para a Pipoca onde ela estiver (um passeio por dia); no passeio, para o destino e depois para casa
        quando: () => !!S.pas || (ondePip() == 'casa' && !S.done.pas),
        ir: () =>
          !S.pas
            ? { sc: 'home', x: PIP.x }
            : S.pas.praca || (S.pas.max || 0) > RUA.estatua - 120
              ? { sc: 'home', x: 60 }
              : { sc: 'street', x: RUA.estatua },
        dica: () =>
          !S.pas
            ? 'levar a Pipoca até a Praça Pelé'
            : S.pas.praca || (S.pas.max || 0) > RUA.estatua - 120
              ? 'voltar para casa com a Pipoca'
              : 'seguir com a Pipoca até a Praça Pelé',
      },
      {
        t: 'Passear com a Pipoca até a ponte',
        ok: (st) => desde(st, 'pt') > 0,
        // em casa, o aviso aponta para a Pipoca onde ela estiver (um passeio por dia); no passeio, para o destino e depois para casa
        quando: () => !!S.pas || (ondePip() == 'casa' && !S.done.pas),
        ir: () =>
          !S.pas
            ? { sc: 'home', x: PIP.x }
            : (S.pas.max || 0) > RUA.ponte - 230
              ? { sc: 'home', x: 60 }
              : { sc: 'street', x: RUA.ponte },
        dica: () =>
          !S.pas
            ? 'levar a Pipoca até a Ponte dos Boiadeiros'
            : (S.pas.max || 0) > RUA.ponte - 230
              ? 'voltar para casa com a Pipoca'
              : 'seguir com a Pipoca até a Ponte dos Boiadeiros',
      },
      {
        t: 'Passear com a Pipoca até o parque',
        ok: (st) => desde(st, 'pq') > 0,
        // em casa, o aviso aponta para a Pipoca onde ela estiver (um passeio por dia); no passeio, para o destino e depois para casa
        quando: () => !!S.pas || (ondePip() == 'casa' && !S.done.pas),
        ir: () =>
          !S.pas
            ? { sc: 'home', x: PIP.x }
            : (S.pas.max || 0) > RUA.parque
              ? { sc: 'home', x: 60 }
              : { sc: 'street', x: RUA.parque + 160 },
        dica: () =>
          !S.pas
            ? 'levar a Pipoca até o Parque Dondinho'
            : (S.pas.max || 0) > RUA.parque
              ? 'voltar para casa com a Pipoca'
              : 'seguir com a Pipoca até o Parque Dondinho',
      },
      {
        t: 'Contar para a Day',
        em: { sc: 'home', x: dayX, h: dayH, l: 'Contar para a Day' },
        quando: dayFala,
        faz: () =>
          diz(
            'day',
            'Três passeios e ela voltou outra cachorra. Olha o que eu comprei: bandana vermelha. She is a rock star now.',
          ),
      },
    ],
    fim: 'A Pipoca ganhou uma bandana vermelha e passou a desfilar pela rua como quem abre show.',
    xp: 30,
    premio: 'bandana da Pipoca',
    ganha: () => (S.fe.band = 1),
  },
  {
    id: 'la',
    cap: 1,
    de: 'nair',
    nome: 'Até o armarinho',
    onde: { sc: 'caps', x: 196 },
    lugar: 'na recepção do CAPS',
    quando: capsAberto,
    // sair com a Dona Lurdes pede um começo de vínculo: uns dias de CAPS e o território já conhecido
    pre: () => S.day >= 2 && (S.mi.terr?.e == 2 || S.b.lurdes >= 6),
    pede: 'Doutor, a Dona Lurdes ficou sem lã azul para a oficina. O armarinho é no Calçadão da 18, passando a Matriz, mas sozinha ela não vai: faz anos, uai. A Iara perguntou se o senhor não iria com ela. Com ela, não por ela.',
    passos: [
      {
        t: 'Buscar a Dona Lurdes em casa, depois do almoço',
        em: { sc: 'street', x: RUA.lurdes, l: 'Chamar a Dona Lurdes' },
        quando: () => naHora(780, 990) && !S.pas && !S.aco,
        ir: { sc: 'street', x: RUA.lurdes },
        dica: () => 'buscar a Dona Lurdes em casa' + (S.livre ? '' : ' (das 13h às 16h30)'),
        faz: async () => {
          await diz(
            'lurdes',
            'Uai, já? Deixa eu pegar a bolsa. E o envelope do dinheiro. E a coragem, que eu guardei não sei onde.',
          );
          S.aco = { k: 'lurdes', f: {} };
          ACO.sc = '';
          gasta(5);
        },
      },
      {
        t: 'Ir com ela até o armarinho, no calçadão',
        em: { sc: 'praca', x: CALC.armarinho, l: 'Entrar no armarinho com ela' },
        quando: () => !!S.aco,
        ir: { sc: 'praca', x: CALC.armarinho },
        faz: async (st) => {
          if (Math.abs(ACO.x - S.x) > 110) {
            toast('Dona Lurdes ainda vem vindo. Acompanhar também é esperar.');
            return false;
          }
          const i = await pergunta('lurdes', 'Nossa, está cheio. E se as vozes começarem lá dentro, doutor?', [
            'A gente entra junto. Se precisar, a gente sai junto.',
            'Elas estão falando agora?',
            'Eu compro. A senhora espera aqui fora.',
          ]);
          st.r = i;
          await diz(
            'lurdes',
            [
              'Junto eu vou. … Moça, eu quero aquela ali, a azul-hortênsia. Dois novelos. Não, três.',
              'Agora… não. Agora quem está falando é a moça do balcão, perguntando se eu quero sacola. Quero, sim.',
              'Então eu fico na porta, segurando a bolsa. … Da próxima vez eu entro. Hoje eu vim até a porta, e a porta já é longe.',
            ][i],
          );
          S.b.lurdes += i == 2 ? 1 : 3;
          gasta(15, 0, 4);
        },
      },
      {
        t: 'Voltar com a Dona Lurdes até a casa dela',
        em: { sc: 'street', x: RUA.lurdes, l: 'Chegar em casa com ela' },
        quando: () => !!S.aco,
        ir: { sc: 'street', x: RUA.lurdes },
        faz: async (st) => {
          if (Math.abs(ACO.x - S.x) > 110) {
            toast('Espere a Dona Lurdes chegar ao portão.');
            return false;
          }
          await diz(
            'lurdes',
            st.r == 2
              ? 'Fui até a porta do armarinho. Escreve isso no seu caderno, que amanhã eu conto na oficina.'
              : 'Eu fui ao armarinho. Eu. Escolhi a lã e contei o troco duas vezes. Amanhã, na oficina, quem conta sou eu: o senhor não se meta.',
          );
          S.aco = 0;
        },
      },
    ],
    fim: 'Acompanhar não é levar pela mão: é ir do lado até a pessoa lembrar que sabe o caminho.',
    xp: 60,
    premio: 'vínculo com Dona Lurdes',
    ganha: () => (S.fe.la = 1),
  },
  {
    id: 'expo',
    cap: 2,
    de: 'iara',
    nome: 'Parede vazia',
    onde: { sc: 'caps', x: 924 },
    lugar: 'na supervisão do CAPS',
    quando: capsAberto,
    pede: 'A oficina de arte produz o ano inteiro e só quem vê é o armário. A Marta, da Casa da Cultura, tem uma parede vazia e um sábado livre. Alguém precisa fazer essa ponte. Você.',
    passos: [
      {
        t: 'Falar com a Marta, na Casa da Cultura',
        em: { sc: 'cultura', x: 196, l: 'Falar com a Marta' },
        dica: 'falar com a Marta, na Casa da Cultura (Praça Pelé, seg. a sáb., 9h às 17h)',
        faz: () =>
          diz(
            'marta',
            'Do CAPS? Faz tempo que eu espero alguém de lá bater nesta porta. A parede é de vocês. Me tragam seis trabalhos, com o nome de quem fez. Com o nome: artista assina.',
          ),
      },
      {
        t: 'Fazer duas oficinas de arte no CAPS',
        ok: (st) => desde(st, 'art') >= 2,
        // a turma topa uma sessão extra em qualquer dia útil, enquanto o pedido estiver de pé
        pede: 'art',
        quando: () => capsOn() && !S.done.art,
        ir: { sc: 'caps', x: 530 },
        dica: (st) => `oficina de arte no CAPS (${Math.min(2, desde(st, 'art'))} de 2)`,
      },
      {
        t: 'Pendurar os trabalhos na Casa da Cultura',
        em: { sc: 'cultura', x: 480, l: 'Pendurar os trabalhos' },
        faz: async () => {
          S.fe.expo = 1;
          gasta(40, -8, 8);
          toast('Seis quadros e seis plaquinhas, com nome e sobrenome. A parede não está mais vazia. Ânimo +8', 4400);
        },
      },
      {
        get t() {
          return 'Ir à abertura da exposição' + (S.livre ? '' : ', num sábado');
        },
        em: { sc: 'cultura', x: 480, l: 'Ir à abertura da exposição' },
        quando: () => S.livre || wd() == 5,
        dica: () => 'abertura da exposição' + (S.livre ? '' : ': sábado') + ', na Casa da Cultura',
        ir: { sc: 'cultura', x: 480 },
        faz: async () => {
          await diz(
            'lurdes',
            'Meu nome está na plaquinha. Lurdes, com sobrenome e tudo. A Sônia tirou foto de mim com a plaquinha, não com o quadro.',
          );
          await diz(
            'rafael',
            'Um moço perguntou se o meu está à venda. Eu disse que ia pensar. Nunca ninguém tinha me perguntado isso.',
          );
          await diz('marta', 'A parede fica com vocês até o fim do ano. Depois a gente conversa sobre a sala inteira.');
          S.b.grupo += 4;
          gasta(60, 0, 18);
        },
      },
    ],
    fim: 'Durante um sábado inteiro, ninguém ali era paciente. Era artista com nome na parede.',
    xp: 70,
    premio: 'vínculo com o grupo',
    ganha: () => (S.fe.expo = 2),
  },
  {
    id: 'roda',
    cap: 2,
    de: 'nair',
    nome: 'Pandeiro no coreto',
    onde: { sc: 'caps', x: 196 },
    lugar: 'na recepção do CAPS',
    quando: capsAberto,
    pede: 'O Rafael parou na porta do coreto no domingo e ficou meia hora ouvindo a banda, com o pandeiro na mochila. Não entrou. Eu, se fosse o senhor, ia ter uma prosa com o maestro.',
    passos: [
      {
        t: 'Falar com o maestro, domingo de manhã no coreto',
        em: { sc: 'praca', x: 850 + PRC, l: 'Falar com o maestro' },
        quando: () => bandaOn(),
        ir: { sc: 'praca', x: 850 + PRC },
        dica: 'falar com o maestro: domingo, das 9h30 ao meio-dia, no coreto',
        faz: () =>
          diz(
            'bandaM',
            'Pandeiro? Uai, a banda é de sopro, moço. … Mas dobrado sem ritmo é procissão. Manda o rapaz vir domingo que vem, uma hora antes. Se ele segurar o andamento, fica.',
          ),
      },
      {
        t: 'Contar ao Rafael, no CAPS',
        em: { sc: 'caps', x: 708, l: 'Contar ao Rafael' },
        quando: capsAberto,
        faz: async () => {
          const i = await pergunta(
            'rafael',
            'O maestro falou isso? De mim? … E se eu errar na frente da praça inteira?',
            [
              'Então você erra na frente da praça inteira. E continua tocando.',
              'O que vocês fazem na roda quando alguém erra?',
              'Você não vai errar.',
            ],
          );
          await diz(
            'rafael',
            [
              'É. Na roda ninguém para a música por causa de erro.',
              'A gente ri e segue. … Tá. Entendi a pergunta.',
              'Vou, sim. Mas obrigado por mentir com tanta educação.',
            ][i],
          );
          S.b.rafael += i == 2 ? 1 : 3;
        },
      },
      {
        t: 'Ouvir a banda com o Rafael, num domingo',
        em: { sc: 'praca', x: 850 + PRC, l: 'Ouvir a banda com o Rafael' },
        quando: (st) => bandaOn() && S.day > st.d0,
        ir: { sc: 'praca', x: 850 + PRC },
        dica: 'domingo de manhã, no coreto: o Rafael toca com a banda',
        faz: async () => {
          S.fe.pand = 1;
          S.done.pbd = 1;
          gasta(40, 0, 16);
          await say(
            '<h2>Domingo no coreto</h2><p>Terceiro dobrado. O Rafael entra meio compasso atrasado, acha o tempo no segundo e não larga mais. O maestro olha por cima dos óculos, faz que sim com a cabeça e não olha de novo: é o maior elogio que ele dá.</p>',
          );
          await diz('rafael', 'Ele disse “domingo que vem, mesma hora”. Não perguntou se eu queria. Avisou.');
        },
      },
    ],
    fim: 'O Rafael agora tem ensaio. Ensaio é compromisso com gente que conta com você.',
    xp: 60,
    premio: 'vínculo com o Rafael',
  },
  {
    id: 'horta',
    cap: 2,
    de: 'joaquim',
    nome: 'Canteiro da praça',
    onde: { sc: 'caps', x: 1120 },
    lugar: 'na horta do CAPS',
    quando: capsAberto,
    pede: 'Sobrou muda de cravo e de manjericão, e a praça tem um canteiro que é só terra, perto do ipê. A falecida dizia que canteiro vazio é convite. O senhor me ajuda a aceitar o convite?',
    passos: [
      {
        t: 'Cuidar da horta do CAPS e separar as mudas',
        ok: (st) => desde(st, 'hor') >= 1,
        pede: 'hor',
        quando: () => capsOn() && !S.done.hor,
        ir: { sc: 'caps', x: 1120 },
      },
      {
        t: 'Plantar as mudas no canteiro da praça',
        em: { sc: 'praca', x: 1206 + PRC, l: 'Plantar as mudas' },
        faz: async (st) => {
          S.fe.cant = 1;
          st.reg = 0;
          st.dr = S.day;
          gasta(25, -6, 8);
          toast('Seis mudas, um palmo entre uma e outra, como o Seu Joaquim ensinou. Ânimo +8', 4200);
        },
      },
      {
        t: 'Regar o canteiro em dois outros dias',
        em: { sc: 'praca', x: 1206 + PRC, l: 'Regar o canteiro' },
        quando: (st) => S.day != st.dr,
        ir: { sc: 'praca', x: 1206 + PRC },
        dica: (st) => `regar o canteiro da praça (${st.reg || 0} de 2 dias)`,
        faz: async (st) => {
          st.dr = S.day;
          st.reg = (st.reg || 0) + 1;
          S.fe.cant = 1 + st.reg;
          gasta(10, 0, 5);
          if (st.reg < 2) {
            toast('Rega de hoje feita. Já tem folha nova. Ânimo +5');
            return false;
          }
          toast('O primeiro cravo abriu. Alguém passou e disse “que capricho”. Ânimo +5', 4200);
        },
      },
      {
        t: 'Contar ao Seu Joaquim, na horta do CAPS',
        em: { sc: 'caps', x: 1120, l: 'Contar ao Seu Joaquim' },
        quando: capsAberto,
        faz: () =>
          diz(
            'joaquim',
            'Pegou? Tudinho? … Domingo eu passo lá para ver. De chapéu: canteiro bonito a gente visita arrumado.',
          ),
      },
    ],
    fim: 'O canteiro da praça agora tem dono, e o dono tem um motivo para sair de casa no domingo.',
    xp: 50,
    premio: 'vínculo com Seu Joaquim',
    ganha: () => {
      S.fe.cant = 4;
      S.b.joaquim += 3;
    },
  },
  {
    id: 'zefa',
    cap: 2,
    de: 'russo',
    nome: 'Queijo da serra',
    onde: { sc: 'boteco', x: 210 },
    lugar: 'no balcão do Bar do Russo',
    pede: 'Ô doutor, o senhor que tem moto: meu meia-cura acabou e o caminhão só passa quinta. A Dona Zefa, do café da primeira parada da Fernão Dias, faz um que é bom demais da conta. Traz uma peça para mim? A tomada da moto eu pago.',
    passos: [
      {
        t: 'Buscar o queijo com a Dona Zefa, no café da estrada',
        em: { sc: 'cafeserra', x: 226, l: 'Buscar o queijo do Russo' },
        ir: { sc: 'street', x: RUA.estrada },
        dica: 'buscar o queijo no café da primeira parada da estrada (de moto)',
        faz: async () => {
          await diz(
            'zefa',
            'Para o Russo? Uai, aquele me deve uma visita desde 1998. Leva esta, que está no ponto. E fala que a próxima ele vem buscar, sô.',
          );
          gasta(5);
        },
      },
      {
        t: 'Entregar o queijo ao Russo',
        em: { sc: 'boteco', x: 210, l: 'Entregar o queijo' },
        faz: async () => {
          await diz(
            'russo',
            'Nossa, olha o peso desse trem! … Ela falou de 1998? Ela não esquece. Senta, doutor: hoje o petisco é por conta da casa, e é queijo.',
          );
          gasta(10, 10, 6);
        },
      },
    ],
    fim: 'O Bar do Russo agora serve meia-cura com goiabada. Está na lousa, com o seu nome: “queijo do doutor”.',
    xp: 40,
    m: 40,
    premio: 'petisco novo no boteco',
    ganha: () => (S.fe.queijo = 1),
  },
  {
    id: 'day',
    cap: 2,
    de: 'day',
    nome: 'Aula aberta',
    onde: { sc: 'home', x: dayX, h: dayH },
    lugar: 'em casa',
    quando: dayFala,
    pede: 'Marquei uma aula aberta de inglês na Casa da Cultura. Dar aula eu sei; o que eu não sei é ficar calma com a sala cheia. Ensaia comigo uns dias? Você faz o aluno, eu ensino, e a Pipoca julga.',
    passos: [
      {
        t: 'Ensaiar a aula com a Day em 4 dias',
        ok: (st) => desde(st, 'quiz') >= 4,
        ir: { sc: 'home', x: dayX },
        dica: (st) => `ensaiar a aula com a Day (${Math.min(4, desde(st, 'quiz'))} de 4 dias)`,
      },
      {
        t: 'Esperar a aula aberta, que é depois de amanhã',
        ok: (st) => S.day >= st.d0 + 2,
        dica: 'a aula aberta da Day está chegando',
      },
      {
        t: 'Perguntar à Day como foi a aula aberta',
        em: { sc: 'home', x: dayX, h: dayH, l: 'Perguntar da aula aberta' },
        quando: dayFala,
        faz: async () => {
          await diz(
            'day',
            confia() >= 66
              ? 'LOTOU. Faltou cadeira e teve gente em pé! No fim, onze nomes na lista da turma nova. Hoje ninguém cozinha: Bar do Russo, e eu pago o torresmo E o resto.'
              : 'Vieram seis. Eu travei no começo, respirei fundo e fui. Os seis assinaram a lista, e turma é turma. Bar do Russo hoje, e eu pago o torresmo E o resto.',
          );
          S.fe.aprov = 1;
          gasta(5, 0, 20);
        },
      },
      {
        t: 'Brindar com a Day no Bar do Russo, depois do expediente',
        em: { sc: 'boteco', x: 464, l: 'Brindar com a Day' },
        quando: () => !expediente(),
        faz: async () => {
          await diz('russo', 'Turma nova? Então a primeira é da casa. A segunda também, mas não espalha.');
          await diz('day', 'To us, love. And to Pipoca, who never missed a class.');
          S.done.bebe = (S.done.bebe || 0) + 1;
          gasta(60, -4, 18);
        },
      },
    ],
    fim: 'A turma nova da Day fechou. No quadro branco de casa, onde ficava o ensaio da aula aberta, agora está escrito “turma nova”.',
    xp: 80,
    premio: 'a turma nova da Day',
  },
  {
    id: 'fuzz',
    cap: 2,
    de: 'maryjene',
    nome: 'O Fuzz sumiu',
    onde: { sc: 'bar', x: QUEENS.mesa + 35 },
    lugar: 'no Queens Pub, de quinta a sábado à noite',
    quando: () => turmaOn(),
    pre: () => S.day >= 3,
    pede: 'Téo, o Fuzz sumiu. Saí de casa com três no colo e cheguei com dois. Ele é o preto, o emburrado. O Kaikin já procurou debaixo da mesa, que é onde ele mesmo se esconde. Você roda essa cidade inteira de motinha: pergunta por aí se alguém viu?',
    passos: [
      {
        t: 'Perguntar à Dona Neide por um gato preto',
        em: { sc: 'padaria', x: 262, l: 'Perguntar do gato preto' },
        quando: () => naHora(360, 1200),
        dica: 'perguntar na padaria se alguém viu um gato preto',
        faz: () =>
          diz(
            'neide',
            'Gato preto, emburrado? Passou aqui cedo. Comeu o miolo do pão que eu dei, não agradeceu e subiu a rua. Entrou no portão da pousada, igual hóspede.',
          ),
      },
      {
        t: 'Procurar o Fuzz na Pousada Bougainville',
        em: { sc: 'pousada', x: FUZZX, l: 'Olhar o gato preto', h: -40 },
        quando: () => naHora(420, 1260),
        dica: 'procurar o Fuzz na Pousada Bougainville',
        faz: () => achaFuzz(),
      },
      {
        t: 'Contar para a Maryjene onde o Fuzz está',
        em: { sc: 'bar', x: QUEENS.mesa + 35, l: 'Contar onde o Fuzz está' },
        quando: () => turmaOn(),
        dica: () =>
          'contar para a Maryjene onde o Fuzz está: Queens' + (S.livre ? '' : ', de quinta a sábado, depois das 19h'),
        faz: () =>
          diz(
            'maryjene',
            'Na pousada? Dormindo no sol com uma cachorra? Esse gato não tem vergonha. Deixa: eu busco. Ou ele volta sozinho, do jeito dele. Valeu, Téo. Kaikin, fala obrigado pro Téo.',
          ),
      },
    ],
    fim: 'O Fuzz voltou para o colo da Maryjene, mas só de quinta a sábado. No resto da semana, ele atravessa o bairro sozinho para dormir no sol com a Maya.',
    xp: 30,
    premio: 'o Fuzz visita a pousada',
    ganha: () => ((S.fe.fuzz = 1), amigo('maryjene', 6, 1), amigo('kaikin', 2, 1)),
  },
  {
    id: 'rot',
    cap: 2,
    de: 'sil',
    nome: 'Roteiro de vizinho',
    onde: { sc: 'pousada', x: () => silX() },
    lugar: 'na Pousada Bougainville',
    quando: () => naHora(420, 1260),
    // ela só pede a quem já conhece a pousada e um pouco da cidade
    pre: () => S.day >= 4 && !!S.lg.pousada && LUG.filter((q) => ROTE[q[0]] && S.lg[q[0]]).length >= 4,
    pede: 'Téo, hóspede vive me perguntando o que tem para fazer na cidade, e eu só sei mandar para a padaria. Você roda isso tudo de motinha. Escolhe três lugares para mim? Eu escrevo à mão e deixo na recepção.',
    passos: [
      {
        t: 'Escolher três lugares para o roteiro da pousada',
        em: { sc: 'pousada', x: () => silX(), l: 'Montar o roteiro com a Sil' },
        quando: () => naHora(420, 1260),
        dica: 'montar o roteiro com a Sil, na pousada',
        faz: () => montaRoteiro(),
      },
      {
        t: 'Esperar o roteiro ir para a recepção, amanhã',
        ok: (st) => S.day > st.d0,
        dica: 'amanhã o roteiro vai para a recepção da pousada',
      },
      {
        t: 'Encontrar os hóspedes num dos lugares do roteiro',
        ok: (st) => desde(st, 'tur') > 0,
        quando: () => !!hospedes(),
        ir: () => {
          const h = hospedes();
          return h ? { sc: ROTE[h].sc, x: ROTE[h].x() } : null;
        },
        dica: () =>
          hospedes()
            ? 'encontrar os hóspedes da pousada, que agora estão ' + ROTE[hospedes()].em
            : 'encontrar os hóspedes da pousada num dos lugares do roteiro, entre 9h e 17h30',
      },
      {
        t: 'Contar para a Sil que o roteiro funcionou',
        em: { sc: 'pousada', x: () => silX(), l: 'Contar do roteiro' },
        quando: () => naHora(420, 1260),
        dica: 'contar para a Sil que o roteiro funcionou',
        faz: () =>
          diz(
            'sil',
            'Voltaram contando tudo, Téo! Um casal já quer ficar mais uma noite. Roteiro de vizinho é outra coisa. Leva este bolo de fubá para você e para a Day.',
          ),
      },
    ],
    fim: 'O roteiro escrito à mão ficou na recepção da pousada. De vez em quando, tem hóspede com ele na mão nos lugares que você escolheu.',
    xp: 40,
    premio: 'hóspedes da pousada pela cidade',
    ganha: () => (S.fe.rotok = 1),
  },
  {
    id: 'show',
    cap: 3,
    de: 'cris',
    nome: 'Abrir o show',
    onde: { sc: 'bar', x: 196 },
    lugar: 'no balcão do Queens',
    pre: () => S.fe.pal || (S.fa.pal || 0) >= 2,
    pede: 'Sexta a Fuzz da Serra precisa de alguém para esquentar o palco. Vinte minutos, três músicas, cachê simbólico e cerveja de verdade. Você já tocou aqui no palco aberto: sexta é a mesma coisa, só que com gente olhando.',
    passos: [
      {
        t: 'Ensaiar na guitarra, em casa, em 3 dias',
        ok: (st) => desde(st, 'gt') >= 3,
        ir: { sc: 'home', x: 530 },
        dica: (st) => `ensaiar na guitarra de casa (${Math.min(3, desde(st, 'gt'))} de 3 dias)`,
      },
      {
        get t() {
          return 'Abrir o show da Fuzz da Serra' + (S.livre ? '' : ', na sexta');
        },
        em: { sc: 'bar', x: QUEENS.palco, l: 'Abrir o show' },
        quando: () => S.livre || (wd() == 4 && S.t >= 1140 && S.t < 1230),
        ir: { sc: 'bar', x: QUEENS.palco },
        dica: () => (S.livre ? 'abrir o show, no palco do Queens' : 'sexta, das 19h às 20h30, no Queens: abrir o show'),
        faz: async (st) => {
          if (cansado(15)) return false;
          const r = await tocaPalco();
          st.r = r;
          gasta(40, -12, 14 + Math.round(r * 14));
          await say(
            `<h2>${r >= 0.7 ? 'Esquentou!' : 'Abertura feita'}</h2><p>${Math.round(r * 100)}% das notas, com o Queens cheio de verdade. Na última música, a vocalista da Fuzz apareceu na coxia batendo palma no tempo.</p>`,
          );
        },
      },
    ],
    fim: 'Seu nome saiu no cartaz do Queens, embaixo do da Fuzz da Serra, em letra menor. Letra menor também é letra.',
    xp: 80,
    m: 80,
    premio: 'cachê',
    ganha: () => (S.fe.abre = 1),
  },
  {
    id: 'festa',
    cap: 3,
    de: 'iara',
    nome: 'Festa na praça',
    onde: { sc: 'caps', x: 924 },
    lugar: 'na supervisão do CAPS',
    quando: capsAberto,
    pre: () => ['expo', 'roda', 'horta'].every((k) => S.mi[k]?.e == 2),
    pede: 'A assembleia aprovou a proposta do Seu Joaquim: festa do CAPS na Praça Odilon Rezende, a do coreto, com a comida da horta. A Dona Lurdes faz as toalhas, o Rafael leva a banda. Falta alguém amarrar as pontas e chamar a cidade. Adivinha quem.',
    passos: [
      {
        t: 'Convidar a cidade: o Russo, a Lu, a Dona Neide e a Day',
        ok: (st) => CONV.every((q) => desde(st, q.k) > 0),
        dica: (st) =>
          'convidar ' +
          CONV.filter((q) => desde(st, q.k) <= 0)
            .map((q) => q.n)
            .join(', '),
        convites: 1,
      },
      {
        get t() {
          return 'Ir à festa do CAPS' + (S.livre ? '' : ': sábado, das 15h às 18h') + ', na praça';
        },
        em: { sc: 'street', x: RUA.calcadao, l: 'Ir à festa' },
        quando: () => S.livre || (wd() == 5 && S.t >= 900 && S.t < 1080),
        ir: { sc: 'street', x: RUA.calcadao },
        dica: () => (S.livre ? '' : 'sábado, das 15h às 18h: ') + 'festa do CAPS na praça',
        faz: () => festaPraca(),
      },
    ],
    fim: 'Na assembleia, o Seu Joaquim tinha perguntado se o bairro viria. O bairro veio.',
    xp: 150,
    premio: 'a praça inteira',
    ganha: () => (S.fe.festa = 1),
  },
];
// convites da festa: cada um no seu balcão
const CONV = [
  {
    k: 'cvr',
    n: 'o Russo',
    sc: 'boteco',
    x: 210,
    de: 'russo',
    f: 'Uai, festa do CAPS? Levo torresmo para cinquenta. Se vierem cem, levo para cinquenta do mesmo jeito, e a gente reparte.',
  },
  {
    k: 'cvl',
    n: 'a Lu',
    sc: 'discos',
    x: 410,
    de: 'lu',
    f: 'Levo a caixa de som e uma mala de vinil. Só não me peça para tocar o que toca em todo lugar.',
  },
  {
    k: 'cvn',
    n: 'a Dona Neide',
    sc: 'padaria',
    x: 262,
    de: 'neide',
    f: 'Mando três tabuleiros de pão de queijo. E vou junto, que tabuleiro meu não anda sozinho.',
  },
  {
    k: 'cvd',
    n: 'a Day',
    sc: 'home',
    x: dayX,
    h: dayH,
    de: 'day',
    f: 'Eu traduzo o cartaz para o inglês, caso apareça um turista. E levo a Pipoca de bandana.',
    quando: dayFala,
  },
];

/* motor: oferta, passos, conclusão */
let misFila = 0;
// o aviso dourado está ligado e, neste momento, aponta para um passo de missão
const guiaNaMissao = () => {
  if (!S.dica || mode != 'walk' || typeof meta != 'function') return false;
  const g = meta();
  return !!g && /^Missão: /.test(g.t);
};
// aviso de missão, sem atropelar o que já está na tela
function avisaMis(s) {
  const d = Math.max(0, misFila - performance.now()) + 1500;
  misFila = performance.now() + d + 3600;
  setTimeout(() => {
    if (mode == 'title') return;
    // se o aviso dourado já está mostrando o passo novo, ele mesmo dá o recado: um toque de som e pronto
    if (guiaNaMissao()) return snd(659, 0.1, 'triangle', 0.06, 880);
    toast(s, 4200, 'mis');
  }, d);
}
// alguma coisa aconteceu no mundo: conta e vê se algum passo andou
function fato(k, n = 1) {
  if (!S.fa) return;
  S.fa[k] = (S.fa[k] || 0) + n;
  misTick();
}
function misTick() {
  if (!S.mi || !S.fa) return;
  for (const m of MIS) {
    let st = S.mi[m.id];
    // a Day só manda avisar que tem um pedido "em casa" quando está mesmo em casa
    if (!st?.e && !st?.av && disp(m) && (m.de != 'day' || DAYX[ondeDay()])) {
      st = S.mi[m.id] = { e: 0, p: 0, av: 1 };
      avisaMis(`${curto(m.de)} tem um pedido para você, ${m.lugar}.`);
    }
    if (st?.e != 1) continue;
    for (let p = m.passos[st.p]; p && p.ok && st.p < m.passos.length - 1 && p.ok(st); p = m.passos[st.p]) {
      st.p++;
      st.d0 = S.day;
      avisaMis(`${m.nome}: ${val(m.passos[st.p].dica, st) || minus(m.passos[st.p].t)}.`);
    }
  }
}
const minus = (s) => s[0].toLowerCase() + s.slice(1);
async function oferta(m) {
  const i = await pergunta(m.de, m.pede, [
    { t: 'Aceitar a missão', go: 1 },
    'Agora não',
    `Pular essa missão${custo(custoMis(m))}`,
  ]);
  if (i == 2) return pulaMis(m, 1);
  if (i) {
    S.mi[m.id] = { ...(S.mi[m.id] || { e: 0, p: 0 }), av: 1, ad: S.day };
    return toast('Fica para outro dia. O pedido continua de pé.');
  }
  S.mi[m.id] = { e: 1, p: 0, b: { ...S.fa }, d: S.day, d0: S.day };
  S.mseg = m.id;
  save();
  snd(523, 0.14, 'triangle', 0.08, 784);
  misTick();
  // aceito o pedido, o aviso dourado já passa a mostrar o primeiro passo; o bilhete só vem se ele não mostrar
  if (!guiaNaMissao()) toast('Missão nova: ' + m.nome, 4200, 'mis');
}
/* pular: ninguém é obrigado a seguir missão nem agenda, mas o que era para fazer e não foi feito tira ponto */
const PULAR = 10, // cada tarefa do trabalho do dia
  custoMis = (m) => Math.max(5, Math.round(m.xp / 10) * 5), // metade do que a missão valia, de cinco em cinco
  custo = (n) => (n ? ` · perde ${n} pontos` : ' · não perde nada'),
  // no modo livre a agenda não cobra: lá, só missão pulada tira ponto
  custoDia = () => (S.livre ? 0 : PULAR),
  NAOFAZ = {
    kid2: 'Ih, o tio ficou com medo do Dudu!',
    day: 'Tá bom, love. Mas eu vou lembrar disso no meu aniversário.',
    anthrax: 'Eu já esperava. Não crio expectativa justamente por isso.',
    kaikin: 'Eeeee… ah. Beleza então.',
    maryjene: 'Sem problema, menino. Eu me viro com os três aqui no colo.',
    iara: 'Tudo bem. Saber dizer não também é do ofício.',
  };
function perdePontos(n) {
  const tinha = S.xp || 0,
    n0 = nivel();
  S.xp = Math.max(0, tinha - n);
  const p = tinha - S.xp;
  return { p, nv: nivel() < n0 ? NIVEIS[nivel() - 1][1] : '' };
}
// tira os pontos e conta o que aconteceu, com a etiqueta vermelha saindo do aviso dourado
function pagaPulo(n, s) {
  const r = perdePontos(n);
  if (r.p) {
    const e = document.createElement('span');
    e.className = 'flo ch neg';
    e.textContent = `−${r.p} pontos`;
    e.style.left = '50%';
    e.style.top = '34%';
    $('flo').append(e);
    setTimeout(() => e.remove(), 1500);
    snd(330, 0.2, 'triangle', 0.07, 196);
  }
  toast(
    s +
      (!n
        ? ''
        : r.p
          ? ` Menos ${r.p} pontos: agora são ${S.xp}.${r.nv ? ` Você voltou para o nível “${r.nv}”.` : ''}`
          : ' Você ainda não tinha ponto para perder.'),
    4600,
  );
}
async function pulaMis(m, fala) {
  const st = S.mi[m.id] || { e: 0, p: 0, av: 1 };
  if (st.e >= 2) return;
  if (fala) await diz(m.de, NAOFAZ[m.de] || 'Tudo bem, doutor. Fica pra outra vez.');
  // no meio da caminhada com a Dona Lurdes, ela volta para casa e o passo recomeça do início
  if (m.id == 'la' && S.aco) {
    await fade(() => (S.aco = 0));
    st.p = 0;
  }
  S.mi[m.id] = { ...st, era: st.e || 0, e: 3, pl: S.day };
  if (S.mseg == m.id) S.mseg = (MIS.find((q) => S.mi[q.id]?.e == 1) || {}).id || '';
  mode = 'walk';
  pagaPulo(custoMis(m), `Missão pulada: ${m.nome}.`);
  hud();
  save();
  misTick();
}
// arrependeu: a missão volta de onde parou. Os pontos perdidos não voltam, mas cumprir rende tudo
function retoma(m) {
  const st = S.mi[m.id];
  if (st?.e != 3) return;
  st.e = st.era || 0;
  delete st.ad;
  if (st.e) S.mseg = m.id;
  save();
  misTick();
}
// o que o trabalho pede hoje: chave e nome
function deveres() {
  if (!util()) return [];
  const k = quem('caps'),
    o = ofHoje();
  return [
    LOOK[k] && ['acolh', minus(tipoAt(k)) + curto(k)],
    o && [o, minus(nomeOf())],
    wd() == 3 && ['vis', 'visitar a Dona Lurdes'],
    ['on', 'sessão online'],
  ].filter(Boolean);
}
// no fim do dia, o que ficou sem fazer e não foi pulado antes; o primeiro dia é de aprender e não cobra
const faltasDoDia = () => (S.livre || !S.day ? [] : deveres().filter(([k]) => !S.done[k] && !S.done['pl_' + k]));
// tocar no aviso dourado: seguir, pular, deixar para depois ou andar sem aviso nenhum
async function avisoMenu() {
  const g = meta(),
    m = g.mis && mdef(g.mis),
    ops = [{ t: g.sc ? 'Seguir com isso' : 'Fechar', go: 1 }],
    fz = [null],
    poe = (t, f) => (ops.push(t), fz.push(f));
  let txtA = 'Nada marcado para agora. O dia é seu.';
  if (m) {
    txtA = g.of
      ? `Você pode ouvir o pedido, deixar para outro dia ou pular. Pular custa <b>${custoMis(m)} pontos</b>.`
      : `Missão “${m.nome}”, pedido ${deQuem(m.de)}. Você não é obrigado a fazer. Pular custa <b>${custoMis(m)} pontos</b>, metade do que ela vale.`;
    poe('Pular a missão' + custo(custoMis(m)), () => pulaMis(m));
    poe((g.of ? 'Hoje não' : 'Parar de seguir') + custo(0), () => {
      if (g.of) S.mi[m.id] = { ...(S.mi[m.id] || { e: 0, p: 0 }), av: 1, ad: S.day };
      else S.mseg = '-';
      save();
      toast(
        g.of ? 'Fica para outro dia. O pedido continua de pé.' : 'A missão fica guardada no Celular, na aba Missões.',
        3600,
      );
    });
  } else if (g.pula) {
    const n = g.vale ? custoDia() : 0;
    txtA = n
      ? `É o trabalho de hoje. Dá para não fazer, mas custa <b>${n} pontos</b>. Você tem ${S.xp || 0}.`
      : 'É só uma sugestão. Pode dispensar sem perder nada.';
    poe((n ? 'Pular' : 'Dispensar por hoje') + custo(n), () => {
      S.done['pl_' + g.pula] = 1;
      pagaPulo(n, n ? 'Pulado.' : 'Dispensado por hoje.');
      save();
    });
  }
  poe('Ver a agenda do dia', () => {
    aba = 'hoje';
    celular();
  });
  poe('Andar sem aviso nenhum', () => {
    S.dica = false;
    save();
    toast('Aviso dourado desligado. Para voltar: Celular, aba Hoje.', 4200);
  });
  const i = await ask(`<h2>${g.t}</h2><p>${txtA}</p>`, ops);
  fecha();
  fz[i]?.();
}
async function cumpre(m, i) {
  const st = S.mi[m.id],
    p = m.passos[i];
  if (p.faz && (await p.faz(st)) === false) return save();
  if (S.mi[m.id] !== st || st.p != i) return;
  st.p++;
  st.d0 = S.day;
  if (st.p >= m.passos.length) return conclui(m);
  save();
  avisaMis(`${m.nome}: ${val(m.passos[st.p].dica, st) || minus(m.passos[st.p].t)}.`);
  misTick();
}
// Experiência também vem do ofício: cada atendimento e cada atividade do CAPS rendem um pouco
function pratica(n) {
  const n0 = nivel();
  S.xp = (S.xp || 0) + n;
  if (nivel() > n0)
    setTimeout(() => {
      if (mode == 'title') return;
      good();
      toast(
        `Novo nível: ${NIVEIS[nivel() - 1][1]}. Sexta vem com adicional de R$ ${bonusNivel()}, e atender cansa um pouco menos.`,
        5600,
      );
    }, 2600);
}
async function conclui(m) {
  const st = S.mi[m.id],
    n0 = nivel();
  st.e = 2;
  st.fim = S.day;
  S.xp = (S.xp || 0) + m.xp;
  if (m.m) S.m += m.m;
  m.ganha?.(st);
  if (S.mseg == m.id) S.mseg = (MIS.find((q) => S.mi[q.id]?.e == 1) || {}).id || '';
  hud();
  save();
  setTimeout(festa, 300);
  snd(523, 0.16, 'triangle', 0.09, 1046);
  await say(
    `<h2>Missão cumprida</h2><p class="mnome">${m.nome}</p><p>${m.fim}</p><p class="premio"><b>+${m.xp} pontos</b>${m.m ? ` · R$ ${m.m}` : ''}${m.premio ? ' · ' + m.premio : ''}</p>`,
    0,
    1,
    'Boa',
  );
  if (nivel() > n0) {
    S.en = cl(S.en + 10, 0, 100);
    S.an = cl(S.an + 10, 0, 100);
    hud();
    await say(
      `<h2>Novo nível: ${NIVEIS[nivel() - 1][1]}</h2><p>Mais experiência, mais confiança da equipe. O pagamento de sexta passa a vir com um adicional de <b>R$ ${bonusNivel()}</b>, e atender cansa um pouco menos.</p>`,
      0,
      1,
      'Seguir',
    );
  }
  if (feitas() == MIS.length)
    await say(
      '<h2>Gente daqui</h2><p>Todas as missões cumpridas. O que era agenda virou vida: tem canteiro na praça, quadro na parede, pandeiro no coreto e mesa de ferro esperando no sábado.</p><p>O jogo continua, sem pressa nenhuma.</p>',
      0,
      1,
      'Continuar',
    );
  save();
  misTick();
}
// passo e destino da missão seguida, para o aviso dourado
function misMeta() {
  // escolheu não seguir nenhuma: o aviso dourado não fala de missão até ele voltar a seguir
  if (!S.mi || S.mseg == '-') return null;
  const a = mdef(S.mseg),
    m = a && S.mi[a.id]?.e == 1 ? a : MIS.find((q) => S.mi[q.id]?.e == 1);
  if (m) {
    const st = S.mi[m.id],
      p = m.passos[st.p],
      pode = !p.quando || p.quando(st),
      irv = typeof p.ir == 'function' ? p.ir(st) : p.ir,
      ir = pode ? irv || p.em || null : null,
      t = 'Missão: ' + (val(p.dica, st) || minus(p.t));
    return ir ? { sc: ir.sc, x: val(ir.x), t, mis: m.id } : { t, espera: !pode, mis: m.id };
  }
  const o = MIS.find((q) => disp(q) && S.mi[q.id]?.ad != S.day && (!q.quando || q.quando()));
  return o ? { sc: o.onde.sc, x: val(o.onde.x), t: curto(o.de) + ' tem um pedido', mis: o.id, of: 1 } : null;
}
// pontos de ação das missões, postos na frente dos pontos normais de cada lugar
(function misPontos() {
  const poe = (em, o) => {
    Object.defineProperty(o, 'x', { get: () => val(em.x), enumerable: true });
    if (em.h) Object.defineProperty(o, 'h', { get: () => val(em.h), enumerable: true });
    SC[em.sc].spots.unshift(o);
  };
  // de trás para a frente: assim, quando alguém tem dois pedidos, o mais antigo aparece primeiro
  for (const m of [...MIS].reverse()) {
    poe(m.onde, {
      mis: m.id,
      l: 'Falar com ' + curtoN(m.de),
      if: () => disp(m) && S.mi[m.id]?.ad != S.day && (!m.quando || m.quando()),
      f: () => oferta(m),
    });
    m.passos.forEach((p, i) => {
      const at = () => S.mi[m.id]?.e == 1 && S.mi[m.id].p == i;
      if (p.em)
        poe(p.em, {
          mis: m.id,
          l: p.em.l,
          if: () => at() && (!p.quando || p.quando(S.mi[m.id])),
          f: () => cumpre(m, i),
        });
      if (p.convites)
        for (const q of CONV)
          poe(q, {
            mis: m.id,
            l: 'Convidar ' + q.n,
            if: () => at() && desde(S.mi[m.id], q.k) <= 0 && (!q.quando || q.quando()),
            f: async () => {
              await diz(q.de, q.f);
              gasta(5, 0, 3);
              fato(q.k);
            },
          });
    });
  }
})();
function deQuem(k) {
  const n = curtoN(k);
  return n.startsWith('a ') ? 'd' + n : n.startsWith('o ') ? 'd' + n : 'de ' + n;
}
function curtoN(k) {
  return (
    {
      kid2: 'a meninada',
      nair: 'a Nair',
      iara: 'a Iara',
      day: 'a Day',
      cris: 'a Cris',
      russo: 'o Russo',
      joaquim: 'Seu Joaquim',
      maryjene: 'a Maryjene',
      kaikin: 'o Kaikin',
      anthrax: 'o Anthrax',
      vinci: 'o Vinci',
      sil: 'a Sil',
    }[k] || LOOK[k].n.split(',')[0]
  );
}

/* a festa do CAPS na praça */
async function festaPraca() {
  S.done.fst = 1;
  S.t = Math.max(S.t, 905);
  await go('praca', 640 + PRC);
  await wait(1100);
  await diz(
    'joaquim',
    'Eu perguntei se o bairro vinha. Olha aí, doutor: tem gente que eu nem conheço comendo o meu bolinho de couve.',
  );
  await diz('lurdes', 'Vendi cinco toalhas. A sexta eu não quis vender: fica para a mesa da oficina.');
  await diz(
    'rafael',
    'O maestro deixou eu puxar o último dobrado. Puxei errado, e a praça bateu palma do mesmo jeito.',
  );
  await diz('russo', 'Cinquenta torresmos para cem pessoas. Fiz o milagre da multiplicação e ninguém anotou.');
  if (S.fe.turmaF) AMK.forEach((k) => amigo(k, 3, 1));
  if (S.fe.turmaF)
    await diz(
      'maryjene',
      'O Kaikin gritou “eeeeeee” da esquina até o coreto. Eu vim atrás, com os gatos e o protetor solar. O Anthrax trouxe guarda-chuva e está ofendido com o sol.',
    );
  await diz('day', 'Você reparou? Ninguém aqui sabe quem é paciente e quem não é. Era essa a ideia, né?');
  await diz(
    'iara',
    'Quando você chegou, eu disse que o tratamento só faz sentido se couber na vida. Hoje coube numa praça inteira. Bom trabalho.',
  );
  gasta(120, -10, 30);
}

/* pênaltis com a meninada da praça: a mira vai e volta, um toque chuta, o Dudu pula para um lado */
function penaltis() {
  P.jogo = 1;
  const { m, g, bw, bh } = tela(
    '<p class="sm">A mira vai e volta. Toque no campo para chutar: o Dudu escolhe um canto e pula.</p>',
    270,
  );
  const fundoP = fundoMg(m, bw, bh, '#8fd0d6', { y: 0.5 });
  return new Promise((res) => {
    let k = 0,
      gols = 0,
      t = Math.random() * 6,
      fase = 0,
      mira = 0,
      alvo = 0,
      gk = 0,
      gkA = 0,
      tf = 0,
      msg = '';
    const hist = [],
      chuta = () => {
        if (fase) return;
        fase = 1;
        tf = 0;
        alvo = mira;
        gkA = (Math.random() < 0.5 ? -1 : 1) * (0.3 + Math.random() * 0.55);
        snd(140, 0.1, 'triangle', 0.1, 70);
      },
      tecla = (e) => {
        if (e.code == 'Space' || e.code == 'Enter') {
          e.preventDefault();
          chuta();
        }
      },
      fim = () => {
        removeEventListener('keydown', tecla, true);
        P.jogo = 0;
        fecha();
        res(gols);
      };
    // bola de capotão com gomos, girando
    const bola3 = (x, y, r, a) => {
      esfera(g, x, y, r, '#f3efe6', 0);
      g.save();
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.clip();
      for (let i = 0; i < 6; i++) {
        const b = a + (i ? (i / 5) * 6.2832 : 0),
          k = i ? r * 0.82 : 0;
        O(g, x + Math.cos(b) * k, y + Math.sin(b) * k, r * (i ? 0.27 : 0.32), '#2b2730d0');
      }
      g.restore();
    };
    m.onpointerdown = chuta;
    addEventListener('keydown', tecla, true);
    laco(m, (dt) => {
      if (!m.isConnected) return (fim(), false);
      t += dt;
      const cx = bw / 2,
        gw = Math.min(bw * 0.72, 300),
        gy = bh * 0.2,
        gh = bh * 0.42,
        X = (u) => cx + (u * gw) / 2;
      if (fase == 0) mira = Math.sin(t * (2.3 + k * 0.4)) * 1.16;
      else if (fase == 1) {
        tf += dt / 0.42;
        gk += (gkA - gk) * Math.min(1, dt * 8);
        if (tf >= 1) {
          const fora = Math.abs(alvo) > 1,
            def = !fora && Math.abs(alvo - gkA) < 0.36;
          fase = 2;
          tf = 0;
          msg = fora ? 'Para fora!' : def ? 'Defendeu!' : 'Gol!';
          hist.push(fora || def ? 0 : 1);
          if (!fora && !def) {
            gols++;
            snd(523, 0.12, 'square', 0.06, 784);
            vib(20);
          } else snd(180, 0.2, 'sawtooth', 0.05, 90);
        }
      } else {
        tf += dt;
        if (tf > 1) {
          k++;
          if (k >= 5) return (fim(), false);
          fase = 0;
          gk = 0;
          t = Math.random() * 6;
        }
      }
      // gramado da praça e a trave de cano
      fundoP(g);
      const hy = gy + gh - 6;
      g.fillStyle = forro(g, 'grama', '#74ad54', 0.4, 0.7);
      g.fillRect(0, hy, bw, bh);
      // faixas do corte em perspectiva e a luz do fim do campo
      for (let i = -6; i < 6; i += 2)
        Pt(g, '#1d4a2430', [
          'M',
          cx + i * 26,
          hy,
          'L',
          cx + (i + 1) * 26,
          hy,
          'L',
          cx + (i + 1) * 74,
          bh,
          'L',
          cx + i * 74,
          bh,
          'Z',
        ]);
      const lz = g.createLinearGradient(0, hy, 0, bh);
      lz.addColorStop(0, '#12301a80');
      lz.addColorStop(0.16, '#12301a00');
      lz.addColorStop(1, '#0d201855');
      g.fillStyle = lz;
      g.fillRect(0, hy, bw, bh);
      g.strokeStyle = '#ffffffb0';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, hy + 7);
      g.lineTo(bw, hy + 7);
      g.stroke();
      // rede com barriga e a trave de cano, redonda
      g.strokeStyle = '#ffffff70';
      g.lineWidth = 0.9;
      for (let i = 0; i <= 16; i++) {
        const a = X(-1) + (i * gw) / 16;
        g.beginPath();
        g.moveTo(a, gy);
        g.quadraticCurveTo(a + (cx - a) * 0.09, gy + gh * 0.6, a + (cx - a) * 0.05, gy + gh - 3);
        g.stroke();
      }
      for (let i = 1; i <= 7; i++) {
        const y = gy + (i * gh) / 7.4;
        g.beginPath();
        g.moveTo(X(-1), y);
        g.quadraticCurveTo(cx, y + 5, X(1), y);
        g.stroke();
      }
      const cano = (w, k, ...p) => {
        Ln(g, w, '#00000040', ...p.map((v, i) => v + (i % 2 ? 3 : 3)));
        Ln(g, w, '#b9c0c8', ...p);
        Ln(g, w * 0.6, '#ffffff', ...p.map((v, i) => v - (i % 2 ? k : k)));
      };
      cano(6.4, 0.8, X(-1), gy + gh, X(-1), gy, X(1), gy, X(1), gy + gh);
      // o Dudu
      const mergulho = fase ? gk : Math.sin(t * 3) * 0.08;
      O(g, X(mergulho) + 4, gy + gh + 3, 30, '#12301a70', 5);
      figuras(g, m, '#fff3d6', '#bfe4ff', (z) => {
        z.translate(X(mergulho), gy + gh - 2);
        z.rotate(fase ? gk * 0.9 : 0);
        person(z, 'kid2', 0, 0, 0.9, { arm: 1, mood: fase == 2 && msg == 'Defendeu!' ? 1 : 0, ns: 1 });
      });
      // mira e bola
      const by0 = bh - 26;
      if (fase == 0) {
        const mx = X(mira),
          my = gy + gh * 0.45;
        clarao(g, mx, my, 34, '#ff3d6e', 0.55);
        g.strokeStyle = '#ff3d6e';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(mx, my, 12, 0, 7);
        g.moveTo(mx - 17, my);
        g.lineTo(mx + 17, my);
        g.moveTo(mx, my - 17);
        g.lineTo(mx, my + 17);
        g.stroke();
        bola3(cx, by0, 12, 0);
      } else {
        const u = fase == 1 ? tf : 1,
          bx = cx + (X(alvo) - cx) * u,
          by = by0 + (gy + gh * 0.45 - by0) * u;
        O(g, bx, by0 + (gy + gh - by0) * u + 4, 11 - 5 * u, '#12301a60', 3.4);
        bola3(bx, by, 12 - 5.4 * u, u * 9);
      }
      // placar
      for (let i = 0; i < 5; i++)
        esfera(g, 16 + i * 18, 16, 6.4, i < hist.length ? (hist[i] ? '#35d68a' : '#ff3d6e') : '#6b6276', 0);
      if (fase == 2) {
        letra(g, msg, cx, bh * 0.86, 32, msg == 'Gol!' ? '#ffcf6a' : '#fff6e6');
      }
    });
  });
}
// depois da missão, a bola continua sobrando para ele
async function baterBola() {
  if (!once('bol', 'A pelada de hoje já teve a sua participação.')) return;
  const g = await penaltis();
  gasta(15, -4, 4 + g * 2);
  toast(
    `${g} de 5 no Dudu. ${g >= 3 ? 'Ele pediu revanche.' : 'Ele não vai deixar você esquecer.'} Ânimo +${4 + g * 2}`,
    4200,
  );
}

/* aba Missões do celular */
function misTela() {
  const nv = nivel(),
    a0 = NIVEIS[nv - 1][0],
    a1 = nv < NIVEIS.length ? NIVEIS[nv][0] : a0,
    pc = nv < NIVEIS.length ? Math.round((((S.xp || 0) - a0) / (a1 - a0)) * 100) : 100,
    ativas = MIS.filter((m) => S.mi[m.id]?.e == 1),
    livres = MIS.filter((m) => disp(m)),
    prontas = MIS.filter((m) => S.mi[m.id]?.e == 2),
    puladas = MIS.filter((m) => S.mi[m.id]?.e == 3),
    btPula = (m) => `<button class="sec pl" data-pula="${m.id}">Pular<em>−${custoMis(m)} pontos</em></button>`,
    cap = capAberto(3) ? 3 : capAberto(2) ? 2 : 1;
  let h = `<div class="nv"><b>Nível ${nv} · ${NIVEIS[nv - 1][1]}</b><span>${S.xp || 0} pontos${nv < NIVEIS.length ? ` · faltam ${a1 - (S.xp || 0)} para “${NIVEIS[nv][1]}”` : ''}</span><i><u style="width:${pc}%"></u></i><em>História: ${prontas.length} de ${MIS.length} missões · capítulo ${cap}, “${CAPIT[cap]}”</em></div>`;
  if (ativas.length) {
    h += '<h2 class="h3">Em andamento</h2>';
    for (const m of ativas) {
      const st = S.mi[m.id];
      h += `<div class="mis${S.mseg == m.id ? ' seg' : ''}"><b>${m.nome}</b><em>pedido ${deQuem(m.de)}</em><ul class="ag">${m.passos
        .map((p, i) => `<li class="${i < st.p ? 'ok' : i == st.p ? 'at' : ''}"><i></i><span>${p.t}</span></li>`)
        .join('')}</ul>${
        S.mseg == m.id ? '<small>O aviso dourado está seguindo esta missão.</small>' : ''
      }<div class="par">${
        S.mseg == m.id
          ? '<button class="sec" data-seg="-">Parar de seguir</button>'
          : `<button class="sec" data-seg="${m.id}">Seguir</button>`
      }${btPula(m)}</div></div>`;
    }
  }
  if (livres.length)
    h +=
      '<h2 class="h3">Pedidos esperando</h2><ul class="ag">' +
      livres
        .map((m) => `<li class="pd"><span><b>${curto(m.de)}</b><em>${m.lugar}</em></span>${btPula(m)}</li>`)
        .join('') +
      '</ul>';
  if (!ativas.length && !livres.length)
    h += `<p class="sm">${prontas.length == MIS.length ? 'Todas as missões cumpridas. A cidade agora é sua também.' : 'Nenhum pedido por enquanto. Eles aparecem conforme você trabalha, conversa e circula pela cidade.'}</p>`;
  if (puladas.length)
    h +=
      '<h2 class="h3">Puladas</h2><ul class="ag">' +
      puladas
        .map(
          (m) =>
            `<li class="pd"><span><b>${m.nome}</b><em>pedido ${deQuem(m.de)}</em></span><button class="sec pl" data-volta="${m.id}">Retomar<em>+${m.xp} pontos</em></button></li>`,
        )
        .join('') +
      '</ul>';
  if (prontas.length)
    h +=
      '<h2 class="h3">Cumpridas</h2><div class="vit">' +
      prontas.map((m) => `<p class="ok"><b>${m.nome}</b>${m.premio || ''}</p>`).join('') +
      '</div>';
  return h;
}
