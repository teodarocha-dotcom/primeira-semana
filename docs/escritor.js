// O Téo também é escritor: a estante que toma a parede do fundo da casa, a escrivaninha com a máquina de escrever e o
// livro dele, que cresce com o que ele vive na cidade. Paciente nunca vira personagem.
'use strict';
const EST = { x: 926, w: 150, h: 196, mesa: 1132 },
  COR_LIVRO = [
    '#7a2438',
    '#0f6b68',
    '#c98a35',
    '#2f4858',
    '#efe6d4',
    '#8a3b22',
    '#3c6fb0',
    '#4a5d3a',
    '#c2417a',
    '#2b2d33',
    '#b5533c',
    '#d9ae52',
  ];
function estante() {
  const { x, w, h } = EST,
    n = 6,
    v = (h - 14) / n;
  // corpo de madeira até quase o teto, com cornija e rodapé
  R(c, x, FL - h, w, h, 2, '#4a2c20');
  R(c, x + 5, FL - h + 7, w - 10, h - 14, 1, '#2b1a14');
  R(c, x - 4, FL - h - 5, w + 8, 8, 2, '#6b4030');
  R(c, x - 2, FL - 9, w + 4, 9, 1, '#5b3626');
  R(c, x + w / 2 - 2, FL - h + 7, 4, h - 16, 0, '#5b3626');
  for (let i = 0; i < n; i++) {
    const y = FL - 9 - i * v;
    if (i) R(c, x + 4, y - 1, w - 8, 4, 0.6, '#6b4030');
    for (let l = 0; l < 2; l++) {
      let q = x + 8 + l * (w / 2 - 1);
      const fim = x + (l ? w - 8 : w / 2 - 4),
        s = (k) => sorte(i * 23 + l * 97 + k, 301);
      for (let k = 0; q < fim - 3; k++) {
        // aqui e ali um respiro: um porta-retrato, uma pilha deitada, a caveira de brinquedo, a caneca de lápis
        if (k == 5 && (i + l) % 3 == 0 && fim - q > 22) {
          objEstante((i * 2 + l) % 5, q + 9, y - 1);
          q += 20;
          continue;
        }
        const lw = 3.6 + s(k) * 3.8,
          lh = v * (0.6 + s(k + 40) * 0.24),
          cor = COR_LIVRO[(s(k + 80) * COR_LIVRO.length) | 0];
        if (q + lw > fim) break;
        const cai = s(k + 9) > 0.93;
        c.save();
        if (cai) {
          c.translate(q + lw, y - 1);
          c.rotate(-0.16);
          c.translate(-q - lw, -y + 1);
        }
        R(c, q, y - 1 - lh, lw, lh, 0.7, cor);
        c.fillStyle = cor == '#efe6d4' ? '#8a3b22' : '#f3e2b4';
        c.fillRect(q + 0.8, y - 1 - lh * 0.84, lw - 1.6, 1.5);
        if (s(k + 60) > 0.4) c.fillRect(q + 0.8, y - 1 - lh * 0.2, lw - 1.6, 1);
        c.restore();
        q += lw + 0.5 + (cai ? 3 : 0);
      }
    }
  }
  // os livros que ele já terminou de escrever ficam de capa para a frente, na altura dos olhos
  for (let i = 0; i < Math.min(3, (S.esc && S.esc.prontos.length) || 0); i++) {
    const q = x + 92 + i * 17,
      y = FL - 9 - 3 * v - 1;
    R(c, q, y - 22, 15, 22, 0.8, ['#ff2f63', '#0f6b68', '#f6b93b'][i]);
    R(c, q + 2, y - 19, 11, 5, 0.4, '#fff6e6');
    txt(S.nm.slice(0, 8), q + 7.5, y - 4, 3.6, '#fff6e6');
  }
  glow(x + w / 2, FL - h + 4, 86, '#ffcf7a55', 0.5);
}
function objEstante(k, x, y) {
  if (k == 0) {
    R(c, x - 7, y - 17, 14, 17, 1, '#c9a24a');
    R(c, x - 5, y - 15, 10, 13, 0.5, '#efe6d4');
    O(c, x - 1.6, y - 9, 2.2, '#c98f68');
    O(c, x + 2, y - 8, 2, '#e3b18c');
  } else if (k == 1) {
    ['#c2417a', '#efe6d4', '#2f4858', '#c98a35'].forEach((q, i) =>
      R(c, x - 8 + (i % 2), y - 4.4 * (i + 1), 16, 4.2, 0.6, q),
    );
  } else if (k == 2) {
    O(c, x, y - 10, 6.6, '#efe6d4', 7);
    R(c, x - 4, y - 5.4, 8, 5.4, 1.4, '#efe6d4');
    for (const d of [-2.6, 2.6]) O(c, x + d, y - 9.6, 1.8, '#2b1a14');
  } else if (k == 3) {
    R(c, x - 5, y - 10, 10, 10, 1.4, '#0f6b68');
    for (const [d, q] of [
      [-2.6, '#f6b93b'],
      [0, '#d8432f'],
      [2.6, '#efe6d4'],
    ])
      Ln(c, 1.5, q, x + d, y - 9, x + d * 1.5, y - 18);
  } else {
    O(c, x, y - 8, 7.4, '#3c6fb0');
    O(c, x - 1.5, y - 9, 3.6, '#4fae78', 2.6);
    Ln(c, 1.2, '#c9a24a', x - 6, y - 2, x + 6, y - 2);
    R(c, x - 4, y - 2, 8, 2, 0.6, '#6b4030');
  }
}
// escrivaninha com a máquina de escrever, a pilha de folhas que cresce e a luminária de braço
function escrivaninha() {
  const x = EST.mesa,
    e = S.esc,
    n = e ? Math.min(20, 3 + e.p * 0.17) : 2,
    bate = P.ato && P.ato.maquina;
  cadeira(x - 24, 1);
  tresD({ zf: 1.14, d: 0.5, pe: 1 }, () => {
    for (const d of [-44, 40]) {
      R(c, x + d, FL - 47, 5, 47, 1, '#5b3626');
      R(c, x + d + (d < 0 ? 4 : -4), FL - 16, 5, 3, 1, '#4a2c20');
    }
    R(c, x + 12, FL - 47, 30, 15, 1, '#6b4030');
    O(c, x + 27, FL - 39.5, 1.6, '#d9ae52');
    R(c, x - 50, FL - 54, 102, 7, 1.6, '#8a5636');
    // máquina verde-oliva, rolo preto e a folha saindo
    R(c, x - 14, FL - 60, 36, 7, 2, '#3f5a48');
    R(c, x - 10, FL - 69, 28, 10, [4, 4, 1, 1], '#56775f');
    R(c, x - 15, FL - 73, 38, 5, 2.4, '#23262c');
    O(c, x - 16, FL - 70.5, 3, '#c9ced4');
    O(c, x + 24, FL - 70.5, 3, '#c9ced4');
    const fl = bate ? 8 + 16 * cl((T - P.ato.t0) / P.ato.d, 0, 1) : 15;
    R(c, x - 6, FL - 72 - fl, 20, fl, 0.6, '#fffaf0');
    for (let i = 0; i * 3.4 < fl - 4; i++) R(c, x - 3.4, FL - 70 - fl + 2 + i * 3.4, 14 - (i % 3) * 3, 1, 0, '#6b5d50');
    for (let i = 0; i < 6; i++)
      O(c, x - 9 + i * 5.2, FL - 57 - (bate && (T * 9 + i * 3.7) % 6 < 1 ? -1 : 0), 1.7, '#f3ede2');
    // folhas prontas
    for (let i = 0; i < n / 2; i++)
      R(c, x + 29 + (i % 3) * 0.8, FL - 55.6 - i * 1.9, 19, 1.7, 0.2, i % 2 ? '#f1e7d3' : '#fffaf0');
    // luminária
    Ln(c, 2.2, '#c98a35', x - 40, FL - 55, x - 45, FL - 78, x - 30, FL - 92);
    O(c, x - 40, FL - 55, 7, '#8a5a1e', 2.2);
    Pt(c, '#c98a35', ['M', x - 35, FL - 95, 'L', x - 24, FL - 98, 'L', x - 16, FL - 84, 'L', x - 31, FL - 81, 'Z']);
    O(c, x - 23.4, FL - 82.4, 7, '#fff1c0', 2.2);
    glow(x - 22, FL - 78, 74, '#ffcf7a77', 0.75);
  });
  // o quadro de cortiça com as ideias presas
  R(c, x - 40, 78, 80, 54, 2, '#6b4030');
  R(c, x - 37, 81, 74, 48, 1, '#b98a5a');
  [
    [-30, 86, '#fff6e6', -0.05],
    [-8, 90, '#f6e38a', 0.06],
    [14, 84, '#bfe3d8', -0.03],
    [-24, 106, '#f4cfdc', 0.05],
    [4, 108, '#fff6e6', -0.06],
  ].forEach(([d, y, k, a], i) => {
    c.save();
    c.translate(x + d + 9, y + 8);
    c.rotate(a);
    R(c, -9, -8, 18, 17, 0.6, k);
    for (let j = 0; j < 3; j++)
      ((c.fillStyle = '#6b5d50aa'), c.fillRect(-6, -3 + j * 3.6, 11 - ((i + j) % 3) * 2.4, 1));
    O(c, 0, -7, 1.6, '#d8432f');
    c.restore();
  });
}
/* ---------- o livro dele ---------- */
const OBRAS = [
    ['Trem das sete', 'romance', 'Um maquinista aposentado que continua acordando na hora do trem.'],
    ['Café coado', 'crônicas', 'A cidade inteira vista da mesa da janela.'],
    ['O homem que escutava', 'contos', 'Doze histórias de quem fala pouco e ouve muito.'],
  ],
  // [de onde veio a ideia, a frase que saiu, quando ela está ao alcance]
  IDEIAS = [
    ['Os velhos do Café do Pedrinho', 'Quatro mesas, quatro presidentes do mundo. Nenhum paga o próprio café.'],
    ['A Pipoca na porta', 'A cachorra sabia a hora em que ele voltava. Ele é que nunca soube.'],
    ['O balcão do Bar do Russo', 'Ali todo mundo mente a idade e o tamanho do peixe, e ninguém é preso por isso.'],
    ['O baixo no porão do Queens', 'O som chegava antes da música, pela sola do sapato.'],
    ['A serra com neblina', 'A estrada sumiu. Ele foi em frente porque a estrada não sabia que ele estava com medo.'],
    ['O Mike de colete', 'Chegou todo equipado para salvar uma coxinha do frio.'],
    ['O sino da Matriz', 'O sino bateu sete vezes, e a cidade fingiu que já estava acordada.'],
    ['A Day corrigindo caderno', 'Ela riscava de verde. Dizia que vermelho assusta quem está aprendendo.'],
    ['Os gatos da Maryjene', 'Três gatos no colo e nenhum espaço para mágoa.'],
    ['As gavetas da Dona Lurdes', 'Cada botão daquela gaveta já fechou um casaco que não existe mais.'],
    ['O pessimismo do Anthrax', 'Ele esperava o pior com tanta pontualidade que o pior passou a chegar atrasado.'],
    ['A buzina do pão das cinco', 'Às cinco, a rua inteira largava o que era importante e ia atrás do pão.'],
    ['Um domingo de chuva', 'Choveu tanto que as conversas ficaram compridas.'],
    ['O coreto vazio', 'O coreto guardava as músicas de ontem para o caso de alguém voltar.'],
  ],
  DIADELE = [
    'Ficou bonito, amor. A parte do pão me deu fome.',
    'Lê de novo o começo? Devagar.',
    'Esse personagem sou eu, né? Pode falar.',
    'Tá bom demais. Só tira esse “outrossim”.',
  ];
const obra = () => OBRAS[S.esc.t];
async function escrever() {
  if (P.ato) return;
  if ((S.done.esc || 0) >= 2) return toast('As melhores frases já saíram hoje. O resto fica para amanhã.');
  if (S.en < 12) return toast('Cansado, ele só escreve vírgula. Melhor dormir antes.');
  largaMao();
  if (!(S.esc?.t >= 0)) {
    S.esc = { t: -1, p: 0, us: [], prontos: [], ...S.esc };
    const l = OBRAS.map((o, i) => i).filter((i) => !S.esc.prontos.includes(i)),
      i = await ask(
        '<h2>Uma folha em branco</h2><p>Desde a faculdade ele escreve. Hoje começa um livro de verdade. Qual deles?</p>',
        [...l.map((k) => `<b>${OBRAS[k][0]}</b>, ${OBRAS[k][1]}`), 'Só limpar a máquina'],
      );
    fecha();
    if (i >= l.length) return ((S.esc.t = -1), toast('Fita trocada, teclas limpas. A folha espera.'));
    Object.assign(S.esc, { t: l[i], p: 0, us: [] });
    toast(`${OBRAS[l[i]][2]} Regra da casa: paciente nunca vira personagem.`, 5200);
  }
  // três ideias por vez, das que ainda não viraram página
  let l = IDEIAS.map((q, i) => i).filter((i) => !S.esc.us.includes(i));
  if (l.length < 3) ((S.esc.us = []), (l = IDEIAS.map((q, i) => i)));
  const tres = [];
  while (tres.length < 3) tres.push(l.splice((Math.random() * l.length) | 0, 1)[0]);
  const i = await ask(`<h2>${obra()[0]}</h2><p>Página ${S.esc.p + 1}. Do que ele vai falar hoje?</p>`, [
    ...tres.map((k) => IDEIAS[k][0]),
    'Agora não',
  ]);
  fecha();
  if (i >= 3) return;
  const k = tres[i],
    pg = 6 + ((Math.random() * 4) | 0) + (S.an > 60 ? 2 : 0);
  deFrente(
    EST.mesa - 2,
    24,
    () => {
      let n = 0;
      ato({
        l: 'Escrevendo…',
        x: EST.mesa,
        y: 62,
        inc: 0.12,
        d: 3.4,
        maquina: 1,
        senta: 1,
        z3: -0.5,
        cada: (u, dt) => {
          if (Math.random() < dt * 11) snd(1500 + Math.random() * 500, 0.025, 'square', 0.022);
          if (u > (n + 1) / 3.2) {
            // fim da linha: a campainha e o carro voltando
            n++;
            snd(2100, 0.22, 'sine', 0.035);
            setTimeout(() => snd(240, 0.14, 'sawtooth', 0.02, 420), 90);
          }
        },
        fim: () => paginaPronta(k, pg),
      });
      P.ato.semMao = 0; // sentado, mas com as mãos na máquina
    },
    -1,
  );
}
async function paginaPronta(k, pg) {
  const e = S.esc,
    antes = Math.floor(e.p / 25),
    livre = DAYX[ondeDay()] && !['aula', 'dorme'].includes(ondeDay());
  e.us.push(k);
  e.p = Math.min(100, e.p + pg);
  S.done.esc = (S.done.esc || 0) + 1;
  gasta(55, -7, 9);
  const i = await ask(
    `<h2>${obra()[0]}</h2><p class="folha">“${IDEIAS[k][1]}”</p><p>${pg} páginas novas. São ${e.p} de 100.</p>`,
    livre ? ['Guardar na pilha', 'Ler em voz alta para a Day'] : ['Guardar na pilha'],
  );
  fecha();
  if (i == 1) {
    const a = balao('eu', IDEIAS[k][1]);
    balao('day', gira(DIADELE), { t: a.d * 0.85 });
    gasta(5, 0, 6);
  }
  if (e.p >= 100) {
    e.prontos.push(e.t);
    const o = obra();
    e.t = -1;
    e.p = 0;
    gasta(0, 0, 20);
    good();
    part('brilho', S.x, FL - 90, 18, { w: 40 });
    S.done.esc = 2;
    const j = await ask(
      `<h2>Ponto-final</h2><p>“${o[0]}” está pronto. Cem páginas batidas uma a uma. O primeiro exemplar vai para a estante, de capa para a frente.</p>`,
      ['Pôr na estante'],
    );
    fecha();
    return j;
  }
  if (Math.floor(e.p / 25) > antes) {
    good();
    toast(
      `Mais um quarto do livro. ${['', 'O começo já se sustenta sozinho.', 'Metade! A Day pediu para ler do início.', 'Falta pouco, e ele já está com saudade dos personagens.'][Math.floor(e.p / 25)]}`,
      5200,
    );
  }
  save();
}
async function verEstante() {
  if (P.ato) return;
  const l = livro(),
    n = S.done.le || 0,
    i = await ask(
      `<h2>A estante</h2><p>Psicologia na altura dos olhos, romance por toda parte, rock em cima. Mais livros do que prateleira.</p>`,
      [
        `Ler “${l[0]}”${S.liv.p >= 1 ? ', da página ' + Math.floor(S.liv.p) : ''}`,
        'Passar o dedo nas lombadas',
        'Agora não',
      ],
    );
  fecha();
  if (i == 1)
    return toast(
      gira([
        'Nise da Silveira, Fanon, Freud. Todos com orelha dobrada na página que importa.',
        'Um livro emprestado do Anthrax. Na dedicatória: “Devolve. Mas eu sei que não vai”.',
        'Machado três vezes, em três edições. Ele diz que são três livros diferentes.',
        'Atrás da fileira da frente tem outra fileira. A Day finge que não viu.',
        'Um caderno da faculdade cheio de começos de conto. Nenhum fim.',
        'A gramática de inglês da Day, infiltrada entre dois romances russos.',
      ]),
      5200,
    );
  if (i) return;
  if (n >= 3) return toast('Os olhos pedem descanso. O marcador fica na página.');
  largaMao();
  deFrente(EST.x + 74, 26, () =>
    ato({
      l: 'Lendo…',
      x: EST.x + 74,
      y: 90,
      semMao: 1,
      mexe: 'livro',
      d: 3,
      fim: () => {
        S.done.le = n + 1;
        S.liv.p += 18;
        gasta(25, -1, 6);
        if (S.liv.p < l[1]) return toast(`Página ${Math.floor(S.liv.p)} de ${l[1]}. Ânimo +6`);
        S.liv.i++;
        S.liv.p = 0;
        S.lidos = (S.lidos || 0) + 1;
        good();
        toast(`Fim de “${l[0]}”. ${l[2]} O próximo da pilha: “${livro()[0]}”.`, 7000);
      },
    }),
  );
}
SC.home.spots.push(
  { x: EST.x + 74, l: 'Ver a estante', h: -214, f: () => verEstante() },
  { x: EST.mesa, l: 'Escrever', h: -178, f: () => escrever() },
);
