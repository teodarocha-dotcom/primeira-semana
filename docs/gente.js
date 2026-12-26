// Personagens: corpo inteiro (vista de lado) e retratos grandes para as conversas.
'use strict';
// Compatibilidade: navegadores de celular mais antigos não têm roundRect nem at().
if (!CanvasRenderingContext2D.prototype.roundRect)
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    let q = [].concat(r ?? 0);
    q =
      q.length == 1
        ? [q[0], q[0], q[0], q[0]]
        : q.length == 2
          ? [q[0], q[1], q[0], q[1]]
          : q.length == 3
            ? [q[0], q[1], q[2], q[1]]
            : q;
    const m = Math.min(Math.abs(w), Math.abs(h)) / 2;
    q = q.map((v) => Math.max(0, Math.min(v, m)));
    this.moveTo(x + q[0], y);
    this.lineTo(x + w - q[1], y);
    this.quadraticCurveTo(x + w, y, x + w, y + q[1]);
    this.lineTo(x + w, y + h - q[2]);
    this.quadraticCurveTo(x + w, y + h, x + w - q[2], y + h);
    this.lineTo(x + q[3], y + h);
    this.quadraticCurveTo(x, y + h, x, y + h - q[3]);
    this.lineTo(x, y + q[0]);
    this.quadraticCurveTo(x, y, x + q[0], y);
    this.closePath();
  };
if (!Array.prototype.at)
  Array.prototype.at = function (i) {
    return this[i < 0 ? this.length + i : i];
  };
const hx6 = (h) => (h.length == 4 ? '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h.slice(0, 7));
const hex = (h) => {
    h = hx6(h);
    return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  },
  mix = (a, b, k) => {
    a = hex(a);
    b = hex(b);
    return (
      '#' +
      a
        .map((v, i) =>
          Math.round(v + (b[i] - v) * k)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    );
  };
const esc2 = (h, k = 0.22) => mix(h, '#1a1020', k),
  cla = (h, k = 0.2) => mix(h, '#ffffff', k);
const EU = { s: '#e8b793', h: '#211a19', hs: 'fade', bd: 'full', g: '#17171a', p: '#3a3f4c', sh: '#26262b' };
const LOOK = {
  teo: { ...EU, c: '#2c4c70', ct: 'puf', c2: '#4a4f5a', bg: '#b98147' },
  casa: { ...EU, c: '#2a2830', ct: 'tee', raio: 1, bg: '#e08a68' },
  pij: { ...EU, c: '#efe6d4', ct: 'tee', p: '#bcd6d8', sh: '#efe6d4', bg: '#0b2b45' },
  lurdes: {
    s: '#8f5b3c',
    h: '#dcd7d2',
    hs: 'bun',
    c: '#c2417a',
    ct: 'xale',
    c2: '#f4cfdc',
    p: '#5b3a5e',
    saia: 1,
    velho: 1,
    brinco: '#f6b93b',
    alt: 0.93,
    n: 'Dona Lurdes',
    bg: '#e9b44c',
    tom: 300,
    mania: 'escuta',
    inc: 0.07,
  },
  rafael: {
    s: '#dba57c',
    h: '#54321f',
    hs: 'cap',
    bone: '#d8432f',
    c: '#2f7d5b',
    ct: 'moletom',
    c2: '#e5efe0',
    p: '#3b3b46',
    bd: 'ralo',
    n: 'Rafael',
    bg: '#e0875c',
    tom: 190,
    mania: 'inquieto',
  },
  bia: {
    s: '#f1cbad',
    h: '#a3421f',
    hs: 'long',
    c: '#3f6fae',
    ct: 'camisa',
    c2: '#ffffff',
    p: '#444450',
    sarda: 1,
    n: 'Bia',
    bg: '#8fbfb9',
    tom: 340,
    mania: 'celular',
    inc: -0.02,
  },
  marcos: {
    s: '#74482f',
    h: '#1c1412',
    hs: 'curto',
    bd: 'cav',
    c: '#8596a8',
    ct: 'polo',
    c2: '#ffffff',
    p: '#444450',
    n: 'Marcos',
    bg: '#c7a27c',
    tom: 140,
    mania: 'relogio',
    inc: -0.03,
  },
  joaquim: {
    s: '#d8a47f',
    h: '#f0ede8',
    hs: 'boina',
    bd: 'big',
    c: '#e6dcc6',
    ct: 'susp',
    c2: '#7a5a3a',
    p: '#4b4a45',
    velho: 1,
    alt: 0.95,
    n: 'Seu Joaquim',
    bg: '#9db894',
    tom: 130,
    mania: 'lento',
    inc: 0.09,
  },
  dani: {
    s: '#80502f',
    h: '#1b1210',
    hs: 'afro',
    faixa: '#f6b93b',
    c: '#e8a13a',
    ct: 'camiseta',
    c2: '#ffffff',
    p: '#444450',
    olheira: 1,
    paninho: 1,
    n: 'Dani',
    bg: '#dba0ae',
    tom: 310,
    mania: 'sono',
    inc: 0.03,
  },
  // gente que chega no modo livre, quando alguém recebe alta
  cida: {
    s: '#a9704a',
    h: '#3a2a26',
    hs: 'rabo',
    c: '#5d8f8a',
    ct: 'camiseta',
    c2: '#ffffff',
    p: '#4a4350',
    olheira: 1,
    alt: 0.96,
    n: 'Cida',
    bg: '#d9a878',
    tom: 280,
    mania: 'suspiro',
    inc: 0.05,
  },
  wesley: {
    s: '#6e432c',
    h: '#17100e',
    hs: 'fade',
    c: '#3d4250',
    ct: 'moletom',
    c2: '#c9ced4',
    p: '#2f3038',
    sh: '#e9e4d8',
    n: 'Wesley',
    bg: '#8fa3c4',
    tom: 175,
    mania: 'esquiva',
    inc: 0.11,
  },
  caio: {
    s: '#e6b894',
    h: '#2b1d16',
    hs: 'long',
    bd: 'full',
    c: '#2a2830',
    ct: 'couro',
    c2: '#8f2f2a',
    p: '#33333b',
    n: 'Caio',
    bg: '#7d6a94',
    tom: 165,
    mania: 'batuque',
  },
  helo: {
    s: '#f0c9a8',
    h: '#cfc8c0',
    hs: 'chanel',
    g: '#7a2f4a',
    c: '#b5527a',
    ct: 'camisa',
    c2: '#ffffff',
    p: '#3f4450',
    brinco: '#f6b93b',
    velho: 1,
    n: 'Helô',
    bg: '#a8c3a0',
    tom: 320,
    mania: 'postura',
    inc: -0.04,
  },
  // Day, a namorada: professora de inglês, dá aula em casa. Patricinha assumida: blazer rosa, pantalona clara,
  // salto, tiara, argola dourada e, na rua, a bolsa de corrente
  day: {
    s: '#f4d6bd',
    h: '#17120f',
    hs: 'medio',
    olho: '#221815',
    c: '#e8799f',
    ct: 'blazer',
    c2: '#fffaf2',
    p: '#f1e6d2',
    sh: '#d9a07c',
    salto: 1,
    pantalona: 1,
    tiara: '#fff1e2',
    argola: '#eebf4a',
    colar: '#eebf4a',
    bolsa: '#8f2f4f',
    unha: '#d83a72',
    batom: '#d5587c',
    alt: 0.9,
    n: 'Day',
    bg: '#f3c3d2',
    tom: 335,
  },
  // o boteco da esquina
  russo: {
    s: '#eac6a8',
    h: '#d8cda6',
    hs: 'curto',
    bd: 'big',
    c: '#f3ead8',
    ct: 'camisa',
    c2: '#f3ead8',
    p: '#4b4a45',
    velho: 1,
    paninho: 1,
    n: 'Russo, do boteco',
    bg: '#cfe3d2',
    tom: 120,
  },
  ze: {
    s: '#6e432c',
    h: '#eeebe6',
    hs: 'curto',
    bd: 'ralo',
    c: '#3f6fae',
    ct: 'polo',
    c2: '#ffffff',
    p: '#4b4a45',
    velho: 1,
    n: 'Zé do dominó',
    bg: '#cfe3d2',
    tom: 135,
  },
  // a banda de sexta no Queens Pub e o violeiro da ponte e da feira
  // hóspedes da pousada, de passeio pela cidade com o roteiro do Téo na mão
  turA: {
    s: '#e9c5a6',
    h: '#8a6a4a',
    hs: 'cap',
    bone: '#efe6d4',
    c: '#3c8f8a',
    ct: 'camisa',
    c2: '#f2c230',
    p: '#b8a27a',
    sh: '#ffffff',
  },
  turB: {
    s: '#c98f68',
    h: '#2a1c18',
    hs: 'chanel',
    g: '#2b2320',
    gs: '#33292a',
    c: '#e98b6d',
    ct: 'camiseta',
    c2: '#ffffff',
    p: '#efe6d4',
    sh: '#d8432f',
    brinco: '#f6b93b',
    alt: 0.93,
  },
  // o Trio Capivara, a banda da casa do Queens: toca toda noite
  capV: {
    s: '#8a5a3c',
    h: '#17100e',
    hs: 'tranca',
    c: '#f2c230',
    ct: 'tee',
    p: '#2f3038',
    sh: '#17171a',
    brinco: '#c9ced4',
    n: 'Vocal do Trio Capivara',
    bg: '#5a3358',
    tom: 230,
  },
  capB: {
    s: '#e2b48e',
    h: '#5b3a2e',
    hs: 'long',
    bd: 'full',
    c: '#2f7d5b',
    ct: 'camiseta',
    c2: '#2f7d5b',
    p: '#3d4a63',
    n: 'Baixista do Trio Capivara',
    bg: '#5a3358',
    tom: 130,
  },
  capD: {
    s: '#f0c9a8',
    h: '#a5573a',
    hs: 'bun',
    g: '#2a2a30',
    c: '#26242a',
    ct: 'tee',
    p: '#33333b',
    n: 'Baterista do Trio Capivara',
    bg: '#5a3358',
    tom: 200,
  },
  bandaV: {
    s: '#c98f68',
    h: '#7a1f2a',
    hs: 'rabo',
    c: '#26242a',
    ct: 'couro',
    c2: '#f6b93b',
    p: '#26262c',
    brinco: '#c9ced4',
    n: 'Vocal da Fuzz da Serra',
    bg: '#5a3358',
    tom: 260,
  },
  bandaB: {
    s: '#74482f',
    h: '#17100e',
    hs: 'fade',
    bd: 'cav',
    c: '#8f2f2a',
    ct: 'tee',
    p: '#2f3038',
    n: 'Baixista da Fuzz da Serra',
    bg: '#5a3358',
    tom: 150,
  },
  bandaD: {
    s: '#f0c9a8',
    h: '#2b1d16',
    hs: 'afro',
    faixa: '#d8432f',
    c: '#efe6d4',
    ct: 'camiseta',
    c2: '#ffffff',
    p: '#33333b',
    n: 'Baterista da Fuzz da Serra',
    bg: '#5a3358',
    tom: 180,
  },
  musico: {
    s: '#a96c43',
    h: '#1f1714',
    hs: 'boina',
    bd: 'full',
    c: '#7d6a45',
    ct: 'camisa',
    c2: '#efe6d4',
    p: '#3b3b46',
    n: 'Violeiro',
    bg: '#d9a878',
    tom: 150,
  },
  sonia: {
    s: '#966241',
    h: '#2a1a14',
    hs: 'rabo',
    c: '#40748a',
    ct: 'camisa',
    c2: '#f4ead8',
    p: '#333340',
    brinco: '#ffffff',
    n: 'Sônia, filha da Dona Lurdes',
    bg: '#d8b27a',
    tom: 270,
  },
  nair: {
    s: '#a96c43',
    h: '#1f1714',
    hs: 'tranca',
    c: '#d8432f',
    ct: 'camiseta',
    c2: '#ffffff',
    p: '#333340',
    cra: 1,
    n: 'Nair, da recepção',
    bg: '#7fb8b0',
    tom: 330,
  },
  iara: {
    s: '#603c29',
    h: '#17100e',
    hs: 'afro',
    c: '#0f6b68',
    ct: 'camisa',
    c2: '#f6b93b',
    p: '#2b2320',
    g: '#8a2f22',
    brinco: '#f6b93b',
    cra: 1,
    n: 'Iara, supervisora',
    bg: '#e6ac3d',
    tom: 250,
  },
  lu: {
    s: '#f0c9a8',
    h: '#2b8793',
    hs: 'chanel',
    c: '#2a2830',
    ct: 'tee',
    raio: 1,
    p: '#5b3a5e',
    n: 'Lu, da loja de discos',
    bg: '#b03f6d',
    tom: 360,
  },
  pedrinho: {
    s: '#8f5b3c',
    h: '#1c1412',
    hs: 'curto',
    bd: 'full',
    c: '#efe6d4',
    ct: 'avental',
    c2: '#5b3a2e',
    p: '#333340',
    n: 'Pedrinho, do café',
    bg: '#6e8d79',
    tom: 150,
  },
  cris: {
    s: '#c98f68',
    h: '#eadcae',
    hs: 'curto',
    c: '#26242a',
    ct: 'couro',
    c2: '#8a2a3a',
    p: '#26262c',
    brinco: '#c9ced4',
    n: 'Cris, do Queens',
    bg: '#5a3358',
    tom: 230,
  },
  seu: {
    s: '#d29a70',
    h: '#eeebe6',
    hs: 'curto',
    bd: 'big',
    c: '#ffffff',
    ct: 'avental',
    c2: '#d8432f',
    p: '#40566b',
    velho: 1,
    n: 'Seu Arnaldo',
    bg: '#79c6d9',
    tom: 160,
  },
  neide: {
    s: '#d8a27a',
    h: '#6b4a3a',
    hs: 'bun',
    touca: 1,
    c: '#ffffff',
    ct: 'avental',
    c2: '#3c6fb0',
    p: '#40566b',
    velho: 1,
    brinco: '#d8432f',
    alt: 0.94,
    n: 'Dona Neide, da padaria',
    bg: '#e2b563',
    tom: 290,
  },
  kid: {
    s: '#74482f',
    h: '#1c1412',
    hs: 'rabo',
    c: '#f6b93b',
    ct: 'camiseta',
    c2: '#ffffff',
    p: '#c2417a',
    sh: '#ffffff',
  },
  // quem atende na Pousada Bougainville
  vinci: {
    s: '#e4b896',
    h: '#b4b1ad',
    hs: 'curto',
    bd: 'ralo',
    g: '#2a2a30',
    c: '#7d9aa6',
    ct: 'polo',
    c2: '#7d9aa6',
    p: '#5b5546',
    sh: '#4a3a30',
    n: 'Vinci, da pousada',
    bg: '#e9c46a',
    tom: 140,
  },
  sil: {
    s: '#e9c5a6',
    h: '#17120f',
    hs: 'chanel',
    c: '#c9622f',
    ct: 'camiseta',
    c2: '#c9622f',
    p: '#3f4756',
    sh: '#efe6d4',
    brinco: '#e9c46a',
    cheia: 1,
    alt: 0.86,
    n: 'Sil, da pousada',
    bg: '#e9c46a',
    tom: 300,
  },
  // Mike, o entregador: roupa preta de operação tática, colete, joelheira e coturno. O equipamento é todo para a comida
  mike: {
    s: '#e3b18c',
    h: '#17120f',
    hs: 'curto',
    bd: 'bigode',
    g: '#1b1b20',
    fundo: 1,
    c: '#2b2e35',
    c2: '#2b2e35',
    ct: 'tatico',
    p: '#2f333b',
    sh: '#131316',
    gordo: 1,
    sorriso: 1,
    n: 'Mike, entregador',
    bg: '#c9d8e6',
    tom: 150,
  },
  // a turma do Téo, que se encontra no Queens Pub
  kaikin: {
    s: '#e2b48e',
    h: '#17120f',
    hs: 'meio',
    // cabelo curto repartido no meio, boné preto por cima e óculos escuros
    bone: '#1b1b20',
    g: '#111114',
    gs: '#16161b',
    c: '#1d1c21',
    ct: 'tee',
    estampa: 1,
    xadrez: '#b5332e',
    p: '#3d4a63',
    sh: '#17171a',
    lona: 1,
    magro: 1,
    n: 'Kaikin, psicólogo',
    bg: '#5a3358',
    tom: 170,
  },
  anthrax: {
    s: '#e6bd9c',
    h: '#b9b6b1',
    hs: 'long',
    // barba bem curta, um tom mais escura que o cabelo para aparecer no rosto
    bd: 'curta',
    bc: '#8f8b86',
    g: '#2a2a30',
    c: '#5b6b58',
    ct: 'camiseta',
    c2: '#5b6b58',
    p: '#3f4756',
    sh: '#4a3a30',
    n: 'Anthrax',
    bg: '#5a3358',
    tom: 110,
  },
  maryjene: {
    s: '#f0cdb0',
    h: '#e8c86a',
    hs: 'rabo',
    g: '#2a2a30',
    c: '#1f1e24',
    ct: 'couro',
    c2: '#8a2f3a',
    p: '#26262c',
    sh: '#17171a',
    brinco: '#c9ced4',
    gatos: 1,
    alt: 0.95,
    n: 'Maryjene',
    bg: '#5a3358',
    tom: 300,
  },
  // gente da praça e da cidade
  marta: {
    s: '#6e432c',
    h: '#cfc9c2',
    hs: 'afro',
    g: '#c2417a',
    c: '#17908b',
    ct: 'camisa',
    c2: '#fff6e6',
    p: '#3b3b46',
    brinco: '#f6b93b',
    n: 'Marta, da Casa da Cultura',
    bg: '#e8c87a',
    tom: 300,
  },
  // os senhores das quatro mesas do Café do Pedrinho
  vel1: {
    s: '#e2b693',
    h: '#eeebe6',
    hs: 'curto',
    bd: 'cav',
    c: '#7a8a9a',
    ct: 'camisa',
    c2: '#efe6d4',
    p: '#4b4a45',
    velho: 1,
  },
  vel2: {
    s: '#8a5a3c',
    h: '#dcd7d2',
    hs: 'boina',
    bd: 'ralo',
    c: '#b9a27a',
    ct: 'susp',
    c2: '#5b3a2e',
    p: '#3b3b46',
    velho: 1,
  },
  vel3: {
    s: '#c98f68',
    h: '#f2f0ea',
    hs: 'curto',
    g: '#5b3a2e',
    c: '#efe6d4',
    ct: 'camisa',
    c2: '#efe6d4',
    p: '#5b4a3a',
    velho: 1,
  },
  vel4: {
    s: '#f0c9a8',
    h: '#e6e1da',
    hs: 'curto',
    bone: '#2f7d5b',
    c: '#6b7fa0',
    ct: 'polo',
    c2: '#ffffff',
    p: '#4b4a45',
    velho: 1,
  },
  vel5: {
    s: '#6e432c',
    h: '#eeebe6',
    hs: 'curto',
    bd: 'big',
    c: '#8a9a7a',
    ct: 'camisa',
    c2: '#efe6d4',
    p: '#3b3b46',
    velho: 1,
  },
  vel6: {
    s: '#e8b793',
    h: '#d9d2c8',
    hs: 'boina',
    g: '#2b2320',
    c: '#a5573a',
    ct: 'moletom',
    c2: '#efe6d4',
    p: '#4b4a45',
    velho: 1,
  },
  vel7: {
    s: '#a96c43',
    h: '#f2f0ea',
    hs: 'curto',
    bd: 'cav',
    c: '#fff6e6',
    ct: 'susp',
    c2: '#7b4a2f',
    p: '#5b4a3a',
    velho: 1,
  },
  vel8: {
    s: '#d29a70',
    h: '#e6e1da',
    hs: 'curto',
    bone: '#23308f',
    bd: 'ralo',
    c: '#c9b27a',
    ct: 'polo',
    c2: '#ffffff',
    p: '#3b3b46',
    velho: 1,
  },
  beata: { s: '#c98f68', h: '#e6e1da', hs: 'bun', c: '#5a4a6a', ct: 'xale', c2: '#3b3246', p: '#2f2a33', velho: 1 },
  pipoq: {
    s: '#8a5a3c',
    h: '#1f1714',
    hs: 'curto',
    bone: '#d8432f',
    c: '#ffffff',
    ct: 'avental',
    c2: '#f6b93b',
    p: '#3b3b46',
    bd: 'ralo',
  },
  vovo: {
    s: '#e2b693',
    h: '#e6e1da',
    hs: 'boina',
    c: '#8a9a7a',
    ct: 'camisa',
    c2: '#efe6d4',
    p: '#5b4a3a',
    velho: 1,
    bd: 'cav',
  },
  kid2: {
    n: 'Dudu, o goleiro',
    bg: '#8fd0b6',
    tom: 520,
    s: '#c98f68',
    h: '#2a1c18',
    hs: 'curto',
    c: '#f6c62e',
    ct: 'camiseta',
    c2: '#2f7d5b',
    p: '#23308f',
    sh: '#ffffff',
  },
  recruta: { s: '#a96c43', h: '#1f1714', hs: 'fade', c: '#f3f0e8', ct: 'tee', p: '#55663d', sh: '#2b2320' },
  recruta2: { s: '#e2b693', h: '#3a2a1e', hs: 'fade', c: '#f3f0e8', ct: 'tee', p: '#55663d', sh: '#2b2320' },
  recruta3: { s: '#6e432c', h: '#17100e', hs: 'fade', c: '#f3f0e8', ct: 'tee', p: '#55663d', sh: '#2b2320' },
  bandaM: {
    n: 'Maestro Juca, da banda',
    bg: '#c9d7e8',
    tom: 110,
    s: '#a96c43',
    h: '#dcd7d2',
    hs: 'curto',
    bone: '#23308f',
    c: '#23308f',
    ct: 'camisa',
    c2: '#f6c62e',
    p: '#f3f0e8',
    velho: 1,
    bd: 'cav',
  },
  bandaM2: {
    s: '#6e432c',
    h: '#17100e',
    hs: 'curto',
    bone: '#23308f',
    c: '#23308f',
    ct: 'camisa',
    c2: '#f6c62e',
    p: '#f3f0e8',
  },
  bandaM3: {
    s: '#f0c9a8',
    h: '#7a4a2a',
    hs: 'rabo',
    bone: '#23308f',
    c: '#23308f',
    ct: 'camisa',
    c2: '#f6c62e',
    p: '#f3f0e8',
  },
  p1: { s: '#c98f68', h: '#2a1c18', hs: 'rabo', c: '#f0a63c', ct: 'camiseta', p: '#40566b', brinco: '#ffffff' },
  p2: { s: '#6e432c', h: '#17100e', hs: 'curto', c: '#efe6d4', ct: 'camisa', c2: '#efe6d4', p: '#5b4a3a', bd: 'ralo' },
  p3: { s: '#f0c9a8', h: '#7a4a2a', hs: 'chanel', c: '#7d9a86', ct: 'moletom', c2: '#efe6d4', p: '#2f3a4c' },
  p4: { s: '#a96c43', h: '#dcd7d2', hs: 'boina', c: '#6b7fa0', ct: 'camisa', c2: '#efe6d4', p: '#4b4a45', velho: 1 },
};
function R(g, x, y, w, h, r, f) {
  g.fillStyle = f;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
  // no cenário, toda peça opaca ganha um fio de luz em cima e um de sombra embaixo: madeira, metal e reboco com espessura
  if (w >= 9 && h >= 4 && h < 320 && w < 480 && f && f.length == 7 && typeof c != 'undefined' && g === c && !R.liso) {
    const q = Math.min(w / 3, h / 2, Array.isArray(r) ? Math.max(...r) : +r || 0) * 0.7,
      e = Math.min(1.3, h * 0.16);
    g.fillStyle = parseInt(f.slice(1, 3), 16) < 70 ? '#ffffff16' : '#ffffff30';
    g.fillRect(x + q, y, w - 2 * q, e);
    g.fillStyle = '#1a10202e';
    g.fillRect(x + q, y + h - e, w - 2 * q, e);
    if (h > 14 && w > 14) {
      g.fillStyle = '#1a10201a';
      g.fillRect(x + w - Math.min(2.4, w * 0.06), y + q, Math.min(2.4, w * 0.06), h - 2 * q);
    }
  }
}
function O(g, x, y, r, f, ry) {
  g.fillStyle = f;
  g.beginPath();
  g.ellipse(x, y, r, ry || r, 0, 0, 7);
  g.fill();
}
function Ln(g, w, f, ...p) {
  g.strokeStyle = f;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
}
// caminho em curvas: ['M',x,y,'Q',cx,cy,x,y,'C',...,'L',x,y]
function Pt(g, f, a, st, lw) {
  g.beginPath();
  for (let i = 0; i < a.length;) {
    const k = a[i++];
    if (k == 'M') {
      g.moveTo(a[i], a[i + 1]);
      i += 2;
    } else if (k == 'L') {
      g.lineTo(a[i], a[i + 1]);
      i += 2;
    } else if (k == 'Q') {
      g.quadraticCurveTo(a[i], a[i + 1], a[i + 2], a[i + 3]);
      i += 4;
    } else if (k == 'C') {
      g.bezierCurveTo(a[i], a[i + 1], a[i + 2], a[i + 3], a[i + 4], a[i + 5]);
      i += 6;
    } else g.closePath();
  }
  if (f) {
    g.fillStyle = f;
    g.fill();
  }
  if (st) {
    g.strokeStyle = st;
    g.lineWidth = lw;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.stroke();
  }
}
// membro com duas partes e articulação calculada
function junta(x0, y0, x1, y1, a, b, dir) {
  const dx = x1 - x0,
    dy = y1 - y0,
    d = Math.min(a + b - 0.01, Math.hypot(dx, dy) || 0.01),
    q = (a * a - b * b + d * d) / (2 * d),
    h = Math.sqrt(Math.max(0, a * a - q * q)),
    ux = dx / d,
    uy = dy / d;
  return [x0 + ux * q - uy * h * dir, y0 + uy * q + ux * h * dir];
}

// xícara verde de cerâmica do café, ou copo americano de média
// três gatos enrolados no colo: cinza, preto e laranja, com uma cauda sobrando
// os três gatos da Maryjene: Dó Maior (cinza), Fuzz (preto) e Riff (laranja). Sem o Fuzz, sobram dois
function gatosNoColo(g, hy, semFuzz) {
  const y = hy - 17;
  Pt(g, 0, ['M', 3, y + 4, 'Q', 0, y + 13, 4.6, y + 15.4], '#8d8f96', 2.6);
  O(g, 5, y, 6.2, '#8d8f96', 5.2);
  if (!semFuzz) O(g, 10.6, y + 1, 6.4, '#1f1d22', 5.4);
  O(g, semFuzz ? 12.6 : 15, y + 2.4, 5.6, '#e0872c', 4.8);
  for (const [x, yy, cor, cl2] of [
    [3.4, y - 7.4, '#8d8f96', '#a8aab0'],
    ...(semFuzz ? [] : [[9.6, y - 6.4, '#1f1d22', '#34313a']]),
    [semFuzz ? 12.8 : 15.4, y - 3.6, '#e0872c', '#f0a352'],
  ]) {
    Pt(g, cor, ['M', x - 3.6, yy - 1.4, 'L', x - 2.8, yy - 6, 'L', x - 0.4, yy - 2.8, 'Z']);
    Pt(g, cor, ['M', x + 3.6, yy - 1.4, 'L', x + 2.8, yy - 6, 'L', x + 0.4, yy - 2.8, 'Z']);
    O(g, x, yy, 4, cor, 3.5);
    O(g, x + 0.2, yy + 1.2, 2, cl2, 1.5);
    O(g, x - 1.5, yy - 0.5, 0.7, '#f2d25a');
    O(g, x + 1.7, yy - 0.5, 0.7, '#f2d25a');
    O(g, x + 0.1, yy + 0.8, 0.45, '#c9786c');
  }
}
function xic(g, x, y, tp, s = 1) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  if (tp == 'cerveja' || tp == 'guarana') {
    // copo americano: cerveja com dois dedos de espuma, ou guaraná
    Pt(g, '#ffffffaa', ['M', -5, -6, 'L', 5, -6, 'L', 4, 7, 'L', -4, 7, 'Z']);
    Pt(g, tp == 'cerveja' ? '#f0b63a' : '#8a4b1f', ['M', -4.5, -3, 'L', 4.5, -3, 'L', 3.6, 6, 'L', -3.6, 6, 'Z']);
    if (tp == 'cerveja') Pt(g, '#fffaf0', ['M', -4.7, -5.4, 'L', 4.7, -5.4, 'L', 4.5, -2.6, 'L', -4.5, -2.6, 'Z']);
    for (const q of [-2, 0, 2]) Ln(g, 0.6, '#ffffff88', q, -5, q * 0.8, 6);
  } else if (tp == 'media') {
    Pt(g, '#ffffffaa', ['M', -5, -6, 'L', 5, -6, 'L', 4, 7, 'L', -4, 7, 'Z']);
    Pt(g, '#b9814f', ['M', -4.4, -2.6, 'L', 4.4, -2.6, 'L', 3.6, 6, 'L', -3.6, 6, 'Z']);
    Pt(g, '#e8cfa8', ['M', -4.6, -4, 'L', 4.6, -4, 'L', 4.4, -2.2, 'L', -4.4, -2.2, 'Z']);
    for (const q of [-2, 0, 2]) Ln(g, 0.6, '#ffffff88', q, -5, q * 0.8, 6);
  } else if (tp == 'pipoca') {
    // saquinho de papel listrado, com a pipoca transbordando
    Pt(g, '#fff6e6', ['M', -5, -3, 'L', 5, -3, 'L', 3.6, 8, 'L', -3.6, 8, 'Z']);
    for (const q of [-3.2, 0, 3.2])
      Pt(g, '#d8432f', ['M', q - 0.9, -3, 'L', q + 0.9, -3, 'L', q * 0.72 + 0.7, 8, 'L', q * 0.72 - 0.7, 8, 'Z']);
    for (const [a, b] of [
      [-3.4, -4.6],
      [0, -6.4],
      [3.4, -4.8],
      [-1.6, -3.8],
      [1.8, -4],
    ])
      O(g, a, b, 2.3, '#fff8dc');
    O(g, 0.6, -6.9, 1, '#f7e7a8');
  } else if (tp == 'pastel') {
    Pt(g, '#fff6e6', ['M', -6, 1, 'L', 6, 1, 'L', 4, 8, 'L', -4, 8, 'Z']);
    Pt(g, '#e0a94e', ['M', -7, 1.5, 'Q', 0, -10, 7, 1.5, 'Z']);
    Pt(g, 0, ['M', -5.4, 0.2, 'Q', 0, -7, 5.4, 0.2], '#c98a35', 1);
    O(g, -2, -2.6, 0.9, '#c98a35');
    O(g, 2.2, -1.8, 0.8, '#c98a35');
  } else if (tp == 'fruta') {
    O(g, 0, 0, 5.4, '#f0921e');
    O(g, -1.6, -1.8, 1.6, '#ffb24d');
    Ln(g, 1.2, '#2f7d5b', 0, -5, 1.4, -7.4);
  } else if (tp == 'queijo') {
    Ln(g, 0.9, '#c9b18a', -1.5, 3, -1.5, 9);
    R(g, -6, -2, 12, 6, 1.5, '#fff6e6');
    R(g, -6, -4.8, 12, 3.2, 1.2, '#8a1f2e');
  } else if (tp == 'paoq') {
    Pt(g, '#fff6e6', ['M', -5, 0, 'L', 5, 0, 'L', 3.6, 8, 'L', -3.6, 8, 'Z']);
    O(g, -2, -2, 3.6, '#e9c46a');
    O(g, 2.4, -2.6, 3.4, '#e2b95a');
    O(g, 0.4, -5, 3.2, '#efd08a');
  } else if (tp == 'copinho') {
    Pt(g, '#fffdf4', ['M', -3.6, -4.6, 'L', 3.6, -4.6, 'L', 2.6, 5, 'L', -2.6, 5, 'Z']);
    O(g, 0, -4.6, 3.6, '#3a2015', 1);
  } else if (tp == 'coco') {
    O(g, 0, 1, 6.6, '#3f9a4f');
    O(g, 0, -4.4, 3.2, '#f3ede2', 1.4);
    Ln(g, 1.3, '#d8432f', 1, -4.4, 4, -10.6);
  } else if (tp == 'marmita') {
    R(g, -8, -3, 16, 8, 2, '#c9ced4');
    R(g, -9, -4.4, 18, 2.4, 1, '#e4e8ec');
    O(g, -3.4, -4.6, 3.4, '#fffaf0', 1.8);
    O(g, 1.6, -4.8, 3, '#6b3f28', 1.8);
    O(g, 5, -4.6, 2.2, '#3f9a4f', 1.8);
    Ln(g, 0.7, '#ffffffaa', -4, -8, -3, -11);
    Ln(g, 0.7, '#ffffffaa', 2, -8.4, 3, -11.4);
  } else if (tp == 'coxinha') {
    Pt(g, '#fff6e6', ['M', -4, 1, 'L', 4, 1, 'L', 3, 8, 'L', -3, 8, 'Z']);
    Pt(g, '#d99a3e', ['M', 0, -9.6, 'Q', 6.4, -1, 5, 2.4, 'Q', 0, 5.4, -5, 2.4, 'Q', -6.4, -1, 0, -9.6, 'Z']);
    Pt(g, 0, ['M', 0.6, -7.6, 'Q', 4, -2, 3.4, 1], '#f1c46c', 1);
  } else if (tp == 'acai') {
    Pt(g, '#fff6e6', ['M', -7, -3, 'L', 7, -3, 'L', 4.6, 6, 'L', -4.6, 6, 'Z']);
    O(g, 0, -3.4, 7, '#4a1c4f', 2.8);
    O(g, -2.4, -4.4, 2, '#f6e3a0', 1.2);
    O(g, 1.4, -4.8, 2, '#f6e3a0', 1.2);
    O(g, 4, -3.8, 1.2, '#d8432f');
  } else if (tp == 'prato') {
    O(g, 0, 2, 9, '#fff6e6', 3);
    O(g, -3, 0.2, 4, '#f3ede2', 2.4);
    O(g, 2.6, 0.4, 3.6, '#7b4a2f', 2.2);
    O(g, 0.6, -1.2, 2.2, '#f6c453', 1.6);
    Ln(g, 1, '#9aa1a8', 6.5, -1, 9.5, -7);
  } else if (tp == 'sacola' || tp == 'disco' || tp == 'croche') {
    // sacola pendurada na mão: a da feira com as verduras, a da loja com o disco, o embrulho de papel de pão
    Pt(g, 0, ['M', -3, -7.6, 'Q', 0, -11, 3, -7.6], '#5b3a2e', 1);
    if (tp == 'disco') {
      R(g, -7.5, -8, 15, 15, 1, '#c2417a');
      O(g, 0, -0.5, 4.6, '#26242a');
      O(g, 0, -0.5, 1.5, '#f6b93b');
    } else if (tp == 'croche') {
      Pt(g, '#e8d3a6', ['M', -6, -8, 'L', 6, -8, 'L', 6.6, 6, 'L', -6.6, 6, 'Z']);
      Ln(g, 0.9, '#c2417a', -6.2, -1, 6.3, -1);
      Ln(g, 0.9, '#c2417a', 0, -8, 0, 6);
    } else {
      O(g, -2.6, -9, 3, '#4fae78');
      O(g, 2, -9.6, 2.6, '#3f9a6b');
      O(g, 4.2, -8.4, 2, '#f0921e');
      Pt(g, '#f3e2bb', ['M', -6, -8, 'L', 6, -8, 'L', 7, 7, 'L', -7, 7, 'Z']);
      Ln(g, 0.8, '#d9c39a', -6.4, -3, 6.4, -3);
    }
  } else if (tp == 'planta') {
    O(g, -2.4, -3, 3.2, '#4fae78', 4.4);
    O(g, 2.6, -3.6, 3, '#3f9a6b', 4.6);
    O(g, 0, -6, 2.6, '#5cbf86', 4);
    Pt(g, '#b5523a', ['M', -4.4, 0, 'L', 4.4, 0, 'L', 3.2, 7, 'L', -3.2, 7, 'Z']);
  } else if (tp == 'pao') {
    Ln(g, 3.4, '#d49a4a', -1.6, -1, -3.2, -9);
    Ln(g, 3.4, '#c98a48', 1.8, -1, 2.6, -8.4);
    Pt(g, '#e8d3a6', ['M', -4.4, -2, 'L', 4.4, -2, 'L', 3.6, 8, 'L', -3.6, 8, 'Z']);
  } else {
    Pt(g, 0, ['M', 5, -4, 'Q', 11, -4, 9, 1, 'Q', 7.6, 3.6, 4, 3], '#6d8a78', 1.8);
    Pt(g, '#7a9a86', ['M', -6, -6, 'L', 6, -6, 'Q', 7, 4, 2.6, 6.4, 'L', -2.6, 6.4, 'Q', -7, 4, -6, -6, 'Z']);
    for (const q of [-3, 0, 3]) Ln(g, 0.8, '#5b7665', -5.8 + Math.max(0, q) * 0.3, q, 5.8 - Math.max(0, q) * 0.3, q);
    O(g, 0, -6, 6, '#93b09d', 1.6);
    O(g, 0, -6, 4.8, '#3a2015', 1.1);
  }
  g.restore();
}
/* ---------- retrato grande, de frente; espaço de 240 x 240 ---------- */
function busto(g, k, m = 0, o = {}) {
  const L = LOOK[k],
    fem = CORPO.fem(k),
    sk = L.s,
    sd = esc2(sk, 0.17),
    sdd = esc2(sk, 0.34),
    h = L.h,
    hc = cla(h, 0.14),
    hd = esc2(h, 0.35),
    t = o.t ?? T,
    fala = o.fala ? Math.max(0, Math.sin(t * 15) * 0.6 + Math.sin(t * 9.3) * 0.4) : 0,
    ct = L.ct,
    cor = L.c,
    guri = k.startsWith('kid'),
    cs = esc2(cor, 0.28);
  // respiração, olhar e cabeça; cada pessoa tem uma mania que mexe nisso de tempos em tempos
  let resp = Math.sin(t * 1.5) * 1.3,
    gx = Math.sin(t * 0.45) * 1.6,
    gy = m < -0.2 ? 1.4 : 0,
    hdx = 0,
    hrot = 0,
    lid = 1,
    sw = 1,
    psc = 0.13;
  {
    const mn = o.t == null && !calm ? L.mania : 0,
      // vale de 0 a 1 e volta a 0, durante d segundos, a cada p segundos
      ev = (p, d, f = 0) => {
        const u = ((t + f) % p) / d;
        return u < 1 ? Math.sin(u * Math.PI) : 0;
      };
    if (mn == 'escuta') {
      // Dona Lurdes vira o ouvido, como quem escuta outra conversa
      const e = ev(9.5, 2.3, 3);
      gx += e * 3.4;
      hrot += e * 0.05;
      hdx += e * 1.6;
    } else if (mn == 'inquieto') {
      // Rafael não para: o joelho balança e o olhar passeia
      resp += Math.sin(t * 9) * 0.7;
      gx = Math.sin(t * 1.4) * 2.3 - ev(6.3, 1.1) * 3;
    } else if (mn == 'lento') {
      // Seu Joaquim respira devagar e de vez em quando o olhar vai longe
      const e = ev(8.5, 3.2, 2);
      resp = Math.sin(t * 1.0) * 1.5;
      gy += e * 2;
      hrot += e * 0.03;
      lid = 1 - e * 0.3;
      psc = 0.3;
    } else if (mn == 'celular') {
      // Bia dá uma espiada rápida no celular
      const e = ev(6.2, 1, 1);
      gy += e * 3;
      gx -= e * 1.2;
      hrot += e * 0.035;
    } else if (mn == 'relogio') {
      // Marcos fica duro na cadeira e confere a hora
      const e = ev(11, 0.9, 4);
      sw = 0.35;
      gy += e * 2.6;
      gx += e * 3;
    } else if (mn == 'sono') {
      // Dani pesca de sono e volta
      const e = ev(7.5, 2.6, 1);
      hrot += e * 0.06;
      lid = 0.8 - e * 0.45;
    } else if (mn == 'suspiro') {
      // Cida solta um suspiro comprido
      const e = ev(9, 2.4, 5);
      resp += e * 3.4;
      gy += e * 1.2;
    } else if (mn == 'esquiva') {
      // Wesley olha para baixo e só às vezes arrisca o olho no olho
      const e = ev(5.5, 0.9, 2);
      gy += 1.7 - e * 1.9;
      gx = -2.2 + Math.sin(t * 0.5) * 0.8 + e * 2.2;
      hrot += 0.035;
    } else if (mn == 'batuque') {
      // Caio marca o tempo com a cabeça
      hrot += Math.sin(t * 5.2) * 0.012;
      resp += Math.abs(Math.sin(t * 5.2)) * 0.6;
    } else if (mn == 'postura') {
      // Helô se endireita na cadeira, como no banco
      sw = 0.35;
      resp -= ev(10, 1.6, 6) * 2.2;
    }
  }
  const vx = k == 'rafael' || k == 'bia' || k == 'lu' ? -1 : 0;
  g.save();
  // cabelo atrás
  const Hy = resp * 0.5;
  g.save();
  g.translate(120 + Math.sin(t * 0.7) * 0.8 * sw + hdx, Hy);
  g.rotate(Math.sin(t * 0.6) * 0.012 * sw + (m < 0 ? 0.02 : 0) + hrot);
  if (L.hs == 'afro') {
    O(g, 0, 84, 66, h, 60);
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (1 + i / 10);
      O(g, Math.cos(a) * 56, 88 + Math.sin(a) * 52, 15, h);
    }
    O(g, -34, 54, 14, hc, 10);
  }
  if (L.hs == 'long')
    Pt(g, h, [
      'M',
      -40,
      70,
      'C',
      -60,
      110,
      -56,
      160,
      -50,
      188,
      'Q',
      -30,
      200,
      -12,
      186,
      'L',
      12,
      186,
      'Q',
      34,
      200,
      50,
      188,
      'C',
      56,
      160,
      60,
      110,
      40,
      70,
      'Z',
    ]);
  if (L.hs == 'chanel')
    Pt(g, h, ['M', -40, 70, 'C', -56, 104, -52, 136, -46, 150, 'L', 46, 150, 'C', 52, 136, 56, 104, 40, 70, 'Z']);
  if (L.hs == 'medio')
    Pt(g, h, ['M', -40, 70, 'C', -60, 108, -57, 152, -50, 176, 'L', 50, 176, 'C', 57, 152, 60, 108, 40, 70, 'Z']);
  if (L.hs == 'bun') {
    O(g, 0, 40, 21, h, 18);
    Pt(g, 0, ['M', -12, 38, 'Q', 0, 28, 13, 39], hc, 2.4);
  }
  if (L.hs == 'rabo') Pt(g, h, ['M', 26, 60, 'C', 64, 72, 60, 130, 46, 166, 'Q', 38, 150, 36, 110, 'Z']);
  if (L.hs == 'tranca')
    for (let i = 0; i < 7; i++) {
      const x = -42 + i * 14;
      Ln(g, 9, i % 2 ? hc : h, x * 0.9, 80, x * 1.12, 190 + Math.abs(3 - i) * 4);
    }
  g.restore();
  // pescoço e roupa
  g.save();
  g.translate(120, resp);
  Pt(g, sd, ['M', -17, 138, 'L', 17, 138, 'Q', 17, 168, 26, 180, 'L', -26, 180, 'Q', -17, 168, -17, 138, 'Z']);
  Pt(g, sdd, ['M', -16.6, 148, 'Q', 0, 170, 16.6, 148, 'L', 17, 140, 'L', -17, 140, 'Z']);
  const W = L.gordo
      ? 106
      : guri
        ? 66
        : ct == 'puf'
          ? 98
          : L.velho
            ? 80
            : L.saia || ['bia', 'dani', 'sonia', 'nair', 'lu', 'iara', 'neide', 'day', 'cida'].includes(k)
              ? 76
              : 88,
    omb = [
      'M',
      -22,
      170,
      'C',
      -40,
      180,
      -W + 8,
      182,
      -W,
      212,
      'L',
      -W - 6,
      262,
      'L',
      W + 6,
      262,
      'L',
      W,
      212,
      'C',
      W - 8,
      182,
      40,
      180,
      22,
      170,
      'Q',
      0,
      194,
      -22,
      170,
      'Z',
    ];
  if (ct == 'puf')
    Pt(g, esc2(cor, 0.36), [
      'M',
      -30,
      196,
      'C',
      -62,
      170,
      -44,
      140,
      -22,
      146,
      'L',
      22,
      146,
      'C',
      44,
      140,
      62,
      170,
      30,
      196,
      'Z',
    ]);
  if (ct == 'moletom')
    Pt(g, cs, ['M', -28, 196, 'C', -54, 174, -38, 152, -18, 158, 'L', 18, 158, 'C', 38, 152, 54, 174, 28, 196, 'Z']);
  if (ct == 'puf' || ct == 'couro' || ct == 'blazer' || ct == 'xale' || ct == 'avental') {
    Pt(g, ct == 'avental' ? cor : L.c2, ['M', -24, 168, 'Q', 0, 192, 24, 168, 'L', 40, 262, 'L', -40, 262, 'Z']);
    if (ct == 'puf') Pt(g, sk, ['M', -17, 164, 'Q', 0, 184, 17, 164, 'L', 17, 158, 'L', -17, 158, 'Z']);
    else Pt(g, sk, ['M', -19, 164, 'Q', 0, 190, 19, 164, 'L', 17, 158, 'L', -17, 158, 'Z']);
  }
  if (ct == 'puf') {
    for (const d of [-1, 1]) {
      g.save();
      g.scale(d, 1);
      Pt(g, cor, [
        'M',
        20,
        164,
        'C',
        36,
        176,
        W - 10,
        178,
        W,
        210,
        'L',
        W + 8,
        262,
        'L',
        7,
        262,
        'L',
        9,
        214,
        'Q',
        12,
        184,
        20,
        164,
        'Z',
      ]);
      g.clip();
      for (let i = 0; i < 4; i++) {
        Pt(g, 0, ['M', 2, 204 + i * 19, 'Q', 50, 212 + i * 17, W + 10, 196 + i * 20], esc2(cor, 0.38), 2.2);
        Pt(g, 0, ['M', 2, 208 + i * 19, 'Q', 50, 216 + i * 17, W + 10, 200 + i * 20], cla(cor, 0.17), 1.8);
      }
      const q = g.createLinearGradient(40, 0, W, 0);
      q.addColorStop(0, '#1a102000');
      q.addColorStop(1, '#1a102055');
      g.fillStyle = q;
      g.fillRect(0, 150, 120, 120);
      g.restore();
      Pt(g, esc2(cor, 0.18), [
        'M',
        d * 17,
        160,
        'Q',
        d * 34,
        166,
        d * 30,
        186,
        'Q',
        d * 20,
        204,
        d * 12,
        212,
        'Q',
        d * 12,
        186,
        d * 17,
        160,
        'Z',
      ]);
    }
    Ln(g, 2.2, '#b8c6d4', -9, 214, -7, 262);
    Ln(g, 2.2, '#b8c6d4', 9, 214, 7, 262);
    R(g, -11.5, 216, 5, 10, 2, '#d7dfe7');
  } else if (ct == 'couro' || ct == 'blazer') {
    for (const d of [-1, 1]) {
      Pt(g, cor, [
        'M',
        d * 20,
        166,
        'C',
        d * 36,
        178,
        d * (W - 10),
        180,
        d * W,
        212,
        'L',
        d * (W + 6),
        262,
        'L',
        d * 12,
        262,
        'Z',
      ]);
      Pt(g, cla(cor, 0.16), [
        'M',
        d * 20,
        166,
        'L',
        d * 44,
        190,
        'L',
        d * 32,
        200,
        'L',
        d * 15,
        240,
        'Q',
        d * 12,
        200,
        d * 20,
        166,
        'Z',
      ]);
      if (ct == 'couro') Ln(g, 1.6, '#c9ced4', d * 16, 240, d * 13, 262);
    }
    if (ct == 'blazer') {
      for (const d of [-1, 1])
        Pt(g, 0, ['M', d * 21, 168, 'L', d * 43, 190, 'L', d * 32, 200, 'L', d * 15, 240], esc2(cor, 0.3), 1.4);
      O(g, -19, 246, 3.4, '#eebf4a');
      O(g, -20, 245, 1.1, '#fff6d8');
    }
  } else if (ct == 'xale') {
    Pt(g, cor, [
      'M',
      -22,
      168,
      'C',
      -42,
      180,
      -W,
      184,
      -W,
      214,
      'L',
      -W - 4,
      262,
      'L',
      W + 4,
      262,
      'L',
      W,
      214,
      'C',
      W,
      184,
      42,
      180,
      22,
      168,
      'Q',
      16,
      220,
      0,
      234,
      'Q',
      -16,
      220,
      -22,
      168,
      'Z',
    ]);
    g.save();
    g.clip();
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 5; j++) {
        const x = -88 + i * 22 + (j % 2) * 11,
          y = 178 + j * 18;
        for (let q = 0; q < 4; q++)
          O(
            g,
            x + Math.cos(q * 1.57 + 0.8) * 4,
            y + Math.sin(q * 1.57 + 0.8) * 4,
            3.1,
            ['#f6b93b', '#f4cfdc', '#e36a98'][(i + j) % 3],
          );
        O(g, x, y, 2.2, '#fff');
      }
    g.restore();
  } else if (ct == 'avental') {
    for (const d of [-1, 1])
      Pt(g, cor, [
        'M',
        d * 20,
        166,
        'C',
        d * 36,
        180,
        d * (W - 8),
        182,
        d * W,
        212,
        'L',
        d * (W + 4),
        262,
        'L',
        d * 20,
        262,
        'Z',
      ]);
    Pt(g, cor, ['M', -22, 170, 'L', 22, 170, 'L', 30, 262, 'L', -30, 262, 'Z']);
    Pt(g, sk, ['M', -17, 160, 'Q', 0, 184, 17, 160, 'Z']);
    Pt(g, L.c2, ['M', -34, 212, 'L', 34, 212, 'L', 46, 262, 'L', -46, 262, 'Z']);
    Ln(g, 5, L.c2, -32, 214, -26, 176);
    Ln(g, 5, L.c2, 32, 214, 26, 176);
  } else {
    Pt(g, cor, omb);
    g.save();
    g.clip();
    if (ct == 'camisa') {
      Pt(g, L.c2 == '#ffffff' || L.c2 == '#efe6d4' || L.c2 == '#f4ead8' ? cla(cor, 0.14) : L.c2, [
        'M',
        -20,
        166,
        'L',
        0,
        204,
        'L',
        20,
        166,
        'L',
        36,
        176,
        'L',
        10,
        214,
        'L',
        0,
        206,
        'L',
        -10,
        214,
        'L',
        -36,
        176,
        'Z',
      ]);
      Pt(g, sk, ['M', -17, 160, 'L', 0, 202, 'L', 17, 160, 'Z']);
      Ln(g, 1.6, cs, 0, 206, 0, 262);
      for (let i = 0; i < 3; i++) O(g, 4, 220 + i * 18, 2, '#ffffffcc');
    } else if (ct == 'polo') {
      Pt(g, sk, ['M', -15, 162, 'L', 0, 196, 'L', 15, 162, 'Z']);
      for (const d of [-1, 1])
        Pt(g, cla(cor, 0.22), ['M', d * 18, 162, 'L', d * 33, 178, 'L', d * 10, 200, 'L', 0, 194, 'Z']);
      Ln(g, 1.6, cs, 0, 196, 0, 226);
    } else if (ct == 'susp') {
      Pt(g, sk, ['M', -16, 162, 'L', 0, 190, 'L', 16, 162, 'Z']);
      for (const d of [-1, 1]) {
        Pt(g, cla(cor, 0.3), ['M', d * 17, 162, 'L', d * 32, 176, 'L', d * 9, 198, 'L', 0, 190, 'Z']);
        Ln(g, 10, L.c2, d * 48, 176, d * 42, 262);
      }
      for (let i = -5; i < 6; i++) Ln(g, 1.2, '#b9a98255', i * 17, 170, i * 17, 262);
      for (let i = 0; i < 5; i++) Ln(g, 1.2, '#b9a98255', -90, 186 + i * 17, 90, 186 + i * 17);
      Ln(g, 1.5, '#b9a982', 0, 192, 0, 262);
    } else if (ct == 'moletom') {
      Pt(g, sk, ['M', -16, 162, 'Q', 0, 184, 16, 162, 'Z']);
      Pt(g, 0, ['M', -24, 170, 'Q', 0, 198, 24, 170], cs, 5);
      for (const d of [-1, 1]) {
        Ln(g, 2.6, L.c2, d * 10, 190, d * 12, 226);
        R(g, d * 12 - 2, 224, 4, 7, 1, '#c9ced4');
      }
    } else {
      Pt(g, sk, ['M', -19, 162, 'Q', 0, 190, 19, 162, 'Z']);
      Pt(g, 0, ['M', -21, 168, 'Q', 0, 194, 21, 168], ct == 'tee' ? cla(cor, 0.14) : cs, 3.4);
      if (ct == 'tatico') {
        // colete de bolsos por cima da camisa: alça, fita, emblema de garfo e faca e pedido no bolso
        const v = '#17181d',
          vl = '#3a3e48';
        Pt(g, v, [
          'M',
          -66,
          172,
          'L',
          -34,
          168,
          'Q',
          -30,
          206,
          0,
          212,
          'Q',
          30,
          206,
          34,
          168,
          'L',
          66,
          172,
          'L',
          74,
          262,
          'L',
          -74,
          262,
          'Z',
        ]);
        for (const d of [-1, 1]) {
          Ln(g, 1.6, vl, d * 38, 172, d * 42, 206);
          R(g, d * 52 - 9, 186, 18, 9, 2, vl);
          O(g, d * 52, 190.5, 2, '#8d939d');
        }
        for (let i = 0; i < 2; i++) Pt(g, 0, ['M', -71, 214 + i * 9, 'Q', 0, 226 + i * 9, 71, 214 + i * 9], vl, 2.4);
        for (const x of [-60, 24]) {
          R(g, x, 236, 36, 30, 4, vl);
          R(g, x - 1, 234, 38, 10, 3, '#24262c');
          O(g, x + 18, 240, 2, '#8d939d');
        }
        R(g, 34, 224, 15, 14, 1, '#fff6e6');
        for (let i = 0; i < 3; i++) Ln(g, 1.2, '#b9a98a', 37, 227 + i * 3, 46, 227 + i * 3);
        O(g, 0, 224, 12, '#f2efe6');
        O(g, 0, 224, 10, '#d8432f');
        Ln(g, 2.4, '#fff6e6', -5, 230, 5, 218);
        Ln(g, 2.4, '#fff6e6', 5, 230, -5, 218);
      }
      if (L.raio)
        Pt(g, '#f0921e', [
          'M',
          8,
          204,
          'L',
          -16,
          240,
          'L',
          -1,
          240,
          'L',
          -8,
          266,
          'L',
          20,
          228,
          'L',
          5,
          228,
          'L',
          14,
          204,
          'Z',
        ]);
    }
    const q = g.createLinearGradient(-W, 0, W, 0);
    q.addColorStop(0, '#1a10203c');
    q.addColorStop(0.3, '#1a102000');
    q.addColorStop(0.72, '#1a102000');
    q.addColorStop(1, '#1a10204d');
    g.fillStyle = q;
    g.fillRect(-120, 150, 240, 120);
    g.restore();
  }
  if (L.colar) {
    Pt(g, 0, ['M', -17, 166, 'Q', 0, 194, 17, 166], L.colar, 1.8);
    O(g, 0, 183, 3.2, L.colar);
    O(g, -0.8, 182, 1.1, '#fff6d8');
  }
  if (L.cra || o.badge) {
    Pt(g, 0, ['M', -26, 172, 'L', -2, 232, 'L', 26, 172], '#f6b93b', 4);
    R(g, -15, 230, 27, 34, 4, '#fff');
    R(g, -9, 237, 15, 12, 2, '#0f6b68');
  }
  if (L.paninho) {
    Pt(g, '#fff', ['M', 36, 172, 'Q', 60, 170, 74, 186, 'L', 78, 240, 'L', 42, 236, 'Z']);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) O(g, 48 + i * 11, 190 + j * 15, 2.4, (i + j) & 1 ? '#9ad1c9' : '#f6b93b');
  }
  g.restore();
  // cabeça
  g.save();
  g.translate(120 + Math.sin(t * 0.7) * 0.8 * sw + hdx, Hy);
  g.rotate(Math.sin(t * 0.6) * 0.012 * sw + (m < 0 ? 0.02 : 0) + hrot);
  // rosto cheio é mais largo; o de criança é menor e mais redondo, apoiado no mesmo pescoço
  if (L.gordo || guri) {
    g.translate(0, guri ? 20 : 0);
    g.scale(L.gordo ? 1.13 : 0.96, guri ? 0.875 : 1);
  }
  for (const d of [-1, 1]) {
    O(g, d * 39, 108, 7.5, sd, 11);
    O(g, d * 39.4, 108, 3.6, sdd, 6);
    if (L.argola) {
      g.strokeStyle = L.argola;
      g.lineWidth = 2.6;
      g.beginPath();
      g.ellipse(d * 42, 128, 5.6, 8.6, 0, 0, 7);
      g.stroke();
    }
    if (L.brinco) {
      O(g, d * 41, 124, 4, L.brinco);
      O(g, d * 42, 123, 1.3, '#ffffffaa');
    }
  }
  const jw = L.gordo
      ? 37
      : guri
        ? 33
        : L.bd == 'full' || k == 'marcos'
          ? 31
          : ['bia', 'dani', 'lu', 'sonia', 'nair', 'iara'].includes(k)
            ? 25
            : 28,
    rosto = [
      'M',
      -38,
      92,
      'C',
      -40,
      40,
      40,
      40,
      38,
      92,
      'C',
      38,
      118,
      jw + 5,
      136,
      jw - 6,
      148,
      'Q',
      14,
      160,
      0,
      160,
      'Q',
      -14,
      160,
      -jw + 6,
      148,
      'C',
      -jw - 5,
      136,
      -38,
      118,
      -38,
      92,
      'Z',
    ];
  if (L.gordo) {
    O(g, 0, 156, 33, sd, 15);
    O(g, 0, 153, 31, mix(sk, sd, 0.4), 13);
  }
  Pt(g, sk, rosto);
  g.save();
  g.clip();
  let q = g.createLinearGradient(-40, 0, 42, 0);
  q.addColorStop(0, cla(sk, 0.1) + '99');
  q.addColorStop(0.45, sk + '00');
  q.addColorStop(1, sd + 'ee');
  g.fillStyle = q;
  g.fillRect(-44, 40, 88, 126);
  q = g.createLinearGradient(0, 60, 0, 96);
  q.addColorStop(0, sdd + '66');
  q.addColorStop(1, sdd + '00');
  g.fillStyle = q;
  g.fillRect(-44, 56, 88, 40);
  for (const d of [-1, 1]) {
    const b = g.createRadialGradient(d * 22, 124, 1, d * 22, 124, 15);
    b.addColorStop(0, '#e0604e' + (L.bd == 'full' ? '22' : '3d'));
    b.addColorStop(1, '#e0604e00');
    g.fillStyle = b;
    g.fillRect(d * 22 - 16, 108, 32, 32);
  }
  g.restore();
  if (L.gordo)
    for (const d of [-1, 1]) {
      Pt(g, 0, ['M', d * 17, 131, 'Q', d * 25, 136, d * 24, 146], sd, 1.8);
      O(g, d * 25, 122, 8, cla(sk, 0.14) + '66', 5);
    }
  if (L.sarda)
    for (const [a, b] of [
      [-24, 119],
      [-18, 122],
      [-27, 124],
      [18, 119],
      [25, 122],
      [21, 126],
      [-5, 117],
      [6, 118],
    ])
      O(g, a, b, 1.2, '#b9683f88');
  if (L.velho)
    for (const d of [-1, 1]) {
      Pt(g, 0, ['M', d * 13, 128, 'Q', d * 21, 134, d * 20, 143], sdd + '99', 1.7);
      Pt(g, 0, ['M', d * 28, 104, 'L', d * 34, 101], sdd + '99', 1.4);
      Pt(g, 0, ['M', d * 28, 108, 'L', d * 34, 109], sdd + '99', 1.4);
      Pt(g, 0, ['M', d * 9, 116, 'Q', d * 17, 120, d * 24, 115], sdd + '88', 1.4);
    }
  if (L.velho && L.hs != 'boina')
    for (let i = 0; i < 2; i++) Pt(g, 0, ['M', -14, 78 + i * 6, 'Q', 0, 75 + i * 6, 14, 78 + i * 6], sdd + '66', 1.3);
  // olhos
  const ab = (t + k.length * 0.7) % 4.1 < psc ? 0.06 : (m < -0.2 ? 0.74 : m > 0.6 ? 0.86 : 1) * lid;
  for (const d of [-1, 1]) {
    const ex = d * 16.4,
      ey = 106;
    if (L.olheira) Pt(g, 0, ['M', ex - 8, ey + 9.5, 'Q', ex, ey + 13.5, ex + 8, ey + 9], sdd + 'aa', 2);
    g.save();
    g.translate(ex, ey);
    if (guri || L.fundo) g.scale(guri ? 1.14 : 1.24, guri ? 1.3 : 1.24);
    g.beginPath();
    g.moveTo(-9.4 * 1, 1);
    g.quadraticCurveTo(-1 * d * 1.5, -10.4 * ab - 0.4, 9.4, 0.4);
    g.quadraticCurveTo(0, 6.6 * Math.max(ab, 0.2), -9.4, 1);
    g.closePath();
    g.fillStyle = '#fffaf4';
    g.fill();
    g.save();
    g.clip();
    O(g, gx, -0.2 + gy, 5, L.olho || (L.hs == 'chanel' ? '#3d6f78' : '#4a2c1c'));
    O(g, gx, -0.2 + gy, 2.5, '#130d0b');
    O(g, gx + 1.7, -2.2 + gy, 1.5, '#fff');
    g.fillStyle = '#1a102026';
    g.fillRect(-10, -9, 20, 5.5);
    g.restore();
    Pt(
      g,
      0,
      ['M', -9.6, 1, 'Q', -1 * d * 1.5, -10.6 * ab - 0.4, 9.6, 0.4],
      '#1d1412',
      ['bia', 'dani', 'lu', 'sonia', 'nair', 'iara', 'cris', 'lurdes', 'cida', 'helo', 'day'].includes(k) ? 2.7 : 2,
    );
    if (['bia', 'dani', 'lu', 'sonia', 'nair', 'iara', 'cris', 'cida', 'helo', 'day'].includes(k))
      Ln(g, 1.8, '#1d1412', d * 9.2, 0.4, d * 12.2, -2.6);
    Pt(g, 0, ['M', -7.6, -7.2 * ab - 2.4, 'Q', 0, -10.8 * ab - 2.4, 7.6, -7.2 * ab - 2.4], sdd + '99', 1.2);
    g.restore();
    const sb = L.velho ? '#b3aca4' : L.hs == 'chanel' ? '#4a3428' : L.h == '#eadcae' ? '#8a6d3f' : esc2(h, 0.08),
      up = m < 0 ? -3.5 * m * 1.2 : 0,
      gr = L.bd == 'full' ? 6.4 : L.bd ? 5 : 3.6;
    Pt(g, sb, [
      'M',
      d * 6.4,
      95 - up,
      'Q',
      d * 14,
      88.4 - (m > 0.4 ? 1.6 : 0),
      d * 27,
      93.6 + up * 0.5,
      'Q',
      d * 15,
      92.4 + gr * 0.35 - (m > 0.4 ? 1.6 : 0),
      d * 6.6,
      95 - up + gr * 0.62,
      'Z',
    ]);
  }
  // nariz e boca
  const nw = ['lurdes', 'marcos', 'dani', 'iara', 'pedrinho', 'nair'].includes(k) ? 9.4 : 7.4;
  Pt(g, sd, ['M', 2, 104, 'Q', 5, 116, nw, 123, 'Q', 4, 128, -1, 127.4, 'Q', 3.4, 120, 2, 104, 'Z']);
  Pt(
    g,
    0,
    ['M', -nw, 123.4, 'Q', -nw + 1, 127.6, -3.4, 126.4, 'Q', 0, 129, 3.4, 126.4, 'Q', nw - 1, 127.6, nw, 123.4],
    sdd,
    1.9,
  );
  O(g, -1.5, 112, 1.8, '#ffffff2b', 7);
  if (L.bd == 'ralo' || L.bd == 'curta') {
    const cu2 = L.bd == 'curta',
      cb = L.bc || h;
    g.save();
    Pt(g, '#00000000', rosto);
    g.clip();
    // sombra que nasce na mandíbula e some na bochecha
    const sb2 = g.createLinearGradient(0, 122, 0, 158);
    sb2.addColorStop(0, cb + '00');
    sb2.addColorStop(1, cb + (cu2 ? '88' : '3c'));
    g.fillStyle = sb2;
    g.fillRect(-44, 116, 88, 50);
    for (let i = 0; i < (cu2 ? 560 : 300); i++) {
      const u = ((i * 0.6180339) % 1) * 2 - 1,
        v = (i * 0.7548776) % 1,
        x = u * 38,
        lim = 131 - Math.abs(u) ** 2.2 * 36,
        y = lim + v * (163 - lim);
      // sem fio em cima da boca nem na maçã do rosto
      if (Math.abs(x) < 13 && y > 134.5 && y < 147) continue;
      if (Math.abs(x) > 13 && Math.abs(x) < 26 && y < 134) continue;
      Ln(
        g,
        cu2 ? 1.1 : 0.9,
        (i % 3 ? cb : esc2(cb, 0.25)) + (cu2 ? 'dd' : '9a'),
        x,
        y,
        x + u * 1.4,
        y + (cu2 ? 3.4 : 2.2),
      );
    }
    g.restore();
  }
  if (L.bd == 'full') {
    Pt(g, L.bc || h, [
      'M',
      -39,
      96,
      'L',
      -34,
      96,
      'C',
      -32,
      116,
      -27,
      124,
      -19,
      130,
      'Q',
      -12,
      128,
      -9,
      130,
      'Q',
      0,
      126.6,
      9,
      130,
      'Q',
      12,
      128,
      19,
      130,
      'C',
      27,
      124,
      32,
      116,
      34,
      96,
      'L',
      39,
      96,
      'C',
      40,
      122,
      jw + 7,
      142,
      jw - 3,
      155,
      'Q',
      14,
      168,
      0,
      168,
      'Q',
      -14,
      168,
      -jw + 3,
      155,
      'C',
      -jw - 7,
      142,
      -40,
      122,
      -39,
      96,
      'Z',
    ]);
    if (L.bd == 'full') {
      g.save();
      g.globalAlpha = 0.55;
      for (let i = 0; i < 34; i++) {
        const a = ((i * 0.618) % 1) * 2 - 1,
          yy = 138 + ((i * 0.377) % 1) * 26,
          xx = a * (jw - 2) * (1 - (yy - 138) / 60);
        Ln(g, 1.1, hc, xx, yy, xx + a * 2.4, yy + 4.4);
      }
      g.restore();
      Pt(g, sk + 'dd', ['M', -4.4, 150.4, 'Q', 0, 148.6, 4.4, 150.4, 'Q', 0, 152.8, -4.4, 150.4, 'Z']);
    }
  }
  if (L.bd == 'cav') {
    Pt(g, h, [
      'M',
      -17,
      133,
      'Q',
      -9,
      127.6,
      0,
      130.4,
      'Q',
      9,
      127.6,
      17,
      133,
      'Q',
      20,
      146,
      14,
      157,
      'Q',
      0,
      166,
      -14,
      157,
      'Q',
      -20,
      146,
      -17,
      133,
      'Z',
    ]);
    Pt(g, sk, ['M', -10, 136, 'Q', 0, 132.6, 10, 136, 'Q', 12, 147, 0, 149, 'Q', -12, 147, -10, 136, 'Z']);
  }
  const by = 140,
    bo = fala * 6,
    cu = m * 4.6,
    la = L.bd == 'full' ? '#c77f70' : L.batom || mix(sk, '#b5403a', L.bd || !fem ? 0.3 : 0.45);
  if (L.sorriso && m > -0.2) {
    const a = 13 + bo * 0.8;
    Pt(g, '#4a1a1c', [
      'M',
      -17,
      by - 3,
      'Q',
      0,
      by + 1,
      17,
      by - 3,
      'Q',
      13,
      by + a,
      0,
      by + a,
      'Q',
      -13,
      by + a,
      -17,
      by - 3,
      'Z',
    ]);
    g.save();
    g.clip();
    Pt(g, '#fffaf0', ['M', -17, by - 4, 'L', 17, by - 4, 'L', 15, by + 3.6, 'Q', 0, by + 6.6, -15, by + 3.6, 'Z']);
    O(g, 0, by + a + 1, 8, '#c9605a', 5);
    g.restore();
    for (const d of [-1, 1])
      Pt(g, 0, ['M', d * 17.4, by - 5, 'Q', d * 20, by - 1.6, d * 17.4, by + 0.6], sdd + '99', 1.8);
  } else if (fala > 0.12) {
    Pt(g, '#4a1a1c', [
      'M',
      -10.6,
      by - cu * 0.3,
      'Q',
      0,
      by - 2.6,
      10.6,
      by - cu * 0.3,
      'Q',
      6,
      by + cu * 0.7 + bo + 2.4,
      0,
      by + cu * 0.7 + bo + 2.6,
      'Q',
      -6,
      by + cu * 0.7 + bo + 2.4,
      -10.6,
      by - cu * 0.3,
      'Z',
    ]);
    Pt(g, '#fff', [
      'M',
      -7.4,
      by - 0.6,
      'Q',
      0,
      by - 1.6,
      7.4,
      by - 0.6,
      'L',
      6.4,
      by + 1.6,
      'Q',
      0,
      by + 1,
      -6.4,
      by + 1.6,
      'Z',
    ]);
    Pt(g, 0, ['M', -10.6, by - cu * 0.3, 'Q', 0, by + cu * 0.7 + bo + 7, 10.6, by - cu * 0.3], la, 2.6);
  } else {
    Pt(g, la, [
      'M',
      -10,
      by - cu * 0.35,
      'Q',
      -4,
      by - 3,
      0,
      by - 1.8,
      'Q',
      4,
      by - 3,
      10,
      by - cu * 0.35,
      'Q',
      0,
      by + cu * 0.8 + 7,
      -10,
      by - cu * 0.35,
      'Z',
    ]);
    Pt(g, 0, ['M', -11.4, by - cu * 0.45, 'Q', 0, by + cu * 0.9, 11.4, by - cu * 0.45], esc2(la, 0.5), 1.9);
  }
  if (L.bd == 'full')
    Pt(g, h, [
      'M',
      -20,
      131.6,
      'Q',
      -12,
      126,
      0,
      129.6,
      'Q',
      12,
      126,
      20,
      131.6,
      'Q',
      12,
      137.8,
      0,
      134.4,
      'Q',
      -12,
      137.8,
      -20,
      131.6,
      'Z',
    ]);
  if (L.bd == 'bigode') {
    Pt(g, h, [
      'M',
      -26,
      138,
      'C',
      -24,
      127,
      -12,
      124.6,
      0,
      129.4,
      'C',
      12,
      124.6,
      24,
      127,
      26,
      138,
      'C',
      19,
      139.4,
      10,
      141.6,
      0,
      137.4,
      'C',
      -10,
      141.6,
      -19,
      139.4,
      -26,
      138,
      'Z',
    ]);
    for (let i = 0; i < 13; i++) {
      const x = -21 + i * 3.5;
      Ln(g, 1.1, cla(h, 0.24), x * 0.86, 128.6 + Math.abs(x) * 0.09, x, 135 + Math.abs(x) * 0.08);
    }
  }
  if (L.bd == 'big')
    Pt(g, h, [
      'M',
      -22,
      137,
      'Q',
      -14,
      126,
      0,
      130,
      'Q',
      14,
      126,
      22,
      137,
      'Q',
      12,
      141,
      0,
      136.4,
      'Q',
      -12,
      141,
      -22,
      137,
      'Z',
    ]);
  // cabelo na frente
  const H = L.hs;
  if (H == 'fade') {
    Pt(g, h + 'cc', ['M', -39, 100, 'C', -46, 66, -34, 44, -14, 42, 'L', -30, 74, 'Q', -34, 84, -34.5, 100, 'Z']);
    Pt(g, h + 'cc', ['M', 39, 100, 'C', 46, 66, 34, 44, 14, 42, 'L', 30, 74, 'Q', 34, 84, 34.5, 100, 'Z']);
    Pt(g, h, [
      'M',
      -33,
      79,
      'C',
      -46,
      34,
      -14,
      30,
      2,
      31,
      'C',
      26,
      31,
      46,
      42,
      33,
      79,
      'Q',
      32,
      66,
      25,
      60,
      'Q',
      17,
      64.5,
      2,
      62,
      'Q',
      -15,
      65,
      -25,
      60,
      'Q',
      -32,
      66,
      -33,
      79,
      'Z',
    ]);
    for (let i = 0; i < 11; i++) {
      const x = -24 + i * 4;
      Pt(g, 0, ['M', x, 58, 'Q', x + 2, 46, x + 7, 37], hc, 1.2);
    }
    Pt(g, cla(h, 0.2), ['M', -16, 38, 'Q', 2, 31, 20, 39, 'Q', 2, 36, -16, 38, 'Z']);
  } else if (H == 'curto') {
    const bl = L.h == '#eadcae';
    Pt(g, h, [
      'M',
      -40,
      98,
      'C',
      -50,
      40,
      -20,
      30,
      0,
      31,
      'C',
      22,
      29,
      50,
      42,
      40,
      98,
      'Q',
      36,
      86,
      34,
      72,
      'Q',
      20,
      62,
      0,
      65,
      'Q',
      -20,
      62,
      -34,
      72,
      'Q',
      -36,
      86,
      -40,
      98,
      'Z',
    ]);
    for (let i = 0; i < 7; i++)
      Pt(g, 0, ['M', -26 + i * 6.5, 62, 'Q', -24 + i * 6.5, 46, -17 + i * 6.5, 37], bl ? '#c9b47a' : hc, 1.4);
  } else if (H == 'cap') {
    Pt(g, h, ['M', -41, 104, 'Q', -46, 80, -37, 74, 'L', -33, 90, 'Q', -35, 98, -35, 106, 'Z']);
    Pt(g, h, ['M', 41, 104, 'Q', 46, 80, 37, 74, 'L', 33, 90, 'Q', 35, 98, 35, 106, 'Z']);
    for (const [a, b] of [
      [-39, 100],
      [-42, 92],
      [39, 100],
      [42, 92],
    ])
      O(g, a, b, 5, h);
    Pt(g, L.bone, ['M', -41, 82, 'C', -46, 24, 46, 24, 41, 82, 'Q', 0, 66, -41, 82, 'Z']);
    Pt(g, 0, ['M', -14, 70, 'Q', -14, 42, 0, 39.4, 'Q', 14, 42, 14, 70], esc2(L.bone, 0.24), 1.8);
    O(g, 0, 38.4, 3.6, esc2(L.bone, 0.24), 2.2);
    Pt(g, esc2(L.bone, 0.2), [
      'M',
      -42,
      81,
      'Q',
      0,
      60,
      42,
      81,
      'Q',
      46,
      90,
      34,
      88,
      'Q',
      0,
      76,
      -34,
      88,
      'Q',
      -46,
      90,
      -42,
      81,
      'Z',
    ]);
  } else if (H == 'boina') {
    Pt(g, h, ['M', -41, 104, 'Q', -45, 82, -37, 78, 'L', -34, 100, 'Z']);
    Pt(g, h, ['M', 41, 104, 'Q', 45, 82, 37, 78, 'L', 34, 100, 'Z']);
    Pt(g, '#6b5a44', ['M', -46, 78, 'C', -60, 38, 46, 22, 50, 76, 'Q', 0, 60, -46, 78, 'Z']);
    for (let i = 0; i < 6; i++)
      Pt(g, 0, ['M', -36 + i * 15, 72 - Math.abs(i - 2.5), 'Q', -34 + i * 14, 52, -24 + i * 12, 42], '#57482f', 1.4);
    Pt(g, '#57482f', [
      'M',
      -42,
      77,
      'Q',
      0,
      58,
      46,
      75,
      'Q',
      46,
      85,
      32,
      82,
      'Q',
      0,
      72,
      -32,
      84,
      'Q',
      -44,
      86,
      -42,
      77,
      'Z',
    ]);
  } else if (H == 'afro') {
    Pt(g, h, [
      'M',
      -40,
      94,
      'C',
      -54,
      40,
      54,
      40,
      40,
      94,
      'Q',
      38,
      76,
      28,
      68,
      'Q',
      0,
      58,
      -28,
      68,
      'Q',
      -38,
      76,
      -40,
      94,
      'Z',
    ]);
    for (let i = 0; i < 9; i++) O(g, -30 + i * 7.5, 65 - Math.sin((i / 8) * 3.14) * 5, 6.6, h);
    for (let i = 0; i < 14; i++) O(g, -44 + ((i * 37) % 88), 34 + ((i * 23) % 26), 3.4, hc);
    if (L.faixa) Pt(g, L.faixa, ['M', -43, 76, 'Q', 0, 42, 43, 76, 'L', 41, 86, 'Q', 0, 54, -41, 86, 'Z']);
  } else if (H == 'chanel') {
    Pt(g, h, [
      'M',
      -42,
      142,
      'C',
      -58,
      60,
      -34,
      32,
      0,
      32,
      'C',
      34,
      32,
      58,
      60,
      42,
      142,
      'Q',
      34,
      120,
      36,
      86,
      'Q',
      20,
      88,
      8,
      80,
      'Q',
      -14,
      92,
      -35,
      86,
      'Q',
      -34,
      120,
      -42,
      142,
      'Z',
    ]);
    Pt(g, hc, ['M', -30, 56, 'Q', -10, 38, 18, 44, 'Q', -8, 46, -26, 66, 'Z']);
  } else if (H == 'medio') {
    // repartido de lado, caindo até o ombro
    Pt(g, h, [
      'M',
      -44,
      170,
      'C',
      -62,
      62,
      -34,
      31,
      2,
      31,
      'C',
      36,
      31,
      62,
      62,
      44,
      170,
      'Q',
      35,
      132,
      37,
      88,
      'Q',
      31,
      64,
      11,
      54,
      'Q',
      -5,
      80,
      -35,
      88,
      'Q',
      -34,
      132,
      -44,
      170,
      'Z',
    ]);
    Pt(g, hc, ['M', -28, 56, 'Q', -8, 38, 16, 44, 'Q', -8, 47, -25, 66, 'Z']);
    if (L.tiara) {
      Pt(g, L.tiara, [
        'M',
        -46,
        80,
        'C',
        -50,
        20,
        50,
        20,
        46,
        80,
        'Q',
        43,
        78,
        40,
        76,
        'C',
        40,
        36,
        -40,
        36,
        -40,
        76,
        'Z',
      ]);
      Pt(g, 0, ['M', -43, 74, 'C', -44, 30, 44, 30, 43, 74], esc2(L.tiara, 0.14), 1.2);
      Pt(g, '#ffffff88', ['M', -26, 41, 'Q', -8, 29, 14, 34, 'Q', -8, 35, -23, 45, 'Z']);
    }
    // escova: as pontas viradas, com brilho
    for (const d of [-1, 1]) Pt(g, 0, ['M', d * 45, 110, 'Q', d * 50, 140, d * 44, 164], hc, 2.2);
  } else if (H == 'bun' || H == 'rabo' || H == 'tranca') {
    Pt(g, h, [
      'M',
      -40,
      100,
      'C',
      -50,
      38,
      -20,
      33,
      0,
      33,
      'C',
      20,
      33,
      50,
      38,
      40,
      100,
      'Q',
      36,
      76,
      H == 'bun' ? 6 : -14,
      58,
      'Q',
      -32,
      72,
      -40,
      100,
      'Z',
    ]);
    for (let i = 0; i < 5; i++) {
      Pt(g, 0, ['M', (H == 'bun' ? 4 : -12) - i * 3, 56, 'Q', -26 - i * 2, 60 + i * 2, -37, 82 + i * 3], hc, 1.4);
      Pt(g, 0, ['M', (H == 'bun' ? 6 : -8) + i * 4, 55, 'Q', 26 + i * 2, 58 + i * 2, 37, 80 + i * 3], hc, 1.4);
    }
    if (H == 'tranca')
      for (const d of [-1, 1])
        for (let i = 0; i < 2; i++) Ln(g, 8, i ? hc : h, d * (39 + i * 5), 88, d * (45 + i * 5), 190);
  } else if (H != 'meio') {
    Pt(g, h, [
      'M',
      -41,
      150,
      'C',
      -62,
      60,
      -32,
      32,
      0,
      32,
      'C',
      34,
      32,
      60,
      60,
      41,
      150,
      'Q',
      36,
      120,
      37,
      94,
      'Q',
      16,
      84,
      4,
      60,
      'Q',
      -8,
      86,
      -37,
      92,
      'Q',
      -36,
      120,
      -41,
      150,
      'Z',
    ]);
    for (let i = 0; i < 4; i++) {
      Pt(g, 0, ['M', 2 - i * 2, 56 - i * 3, 'Q', -14 - i * 3, 76 - i * 2, -37 - i, 86 - i * 4], hc, 1.4);
      Pt(g, 0, ['M', 6 + i * 2, 56 - i * 3, 'Q', 18 + i * 3, 76 - i * 2, 38 + i, 88 - i * 4], hc, 1.4);
    }
  }
  if (H == 'meio') {
    // curto, repartido no meio: laterais aparadas e as duas pontas da franja saindo por baixo do boné
    for (const d of [-1, 1]) {
      Pt(g, h, [
        'M',
        d * 40,
        104,
        'Q',
        d * 45,
        84,
        d * 38,
        70,
        'L',
        d * 30,
        74,
        'Q',
        d * 34,
        86,
        d * 34.6,
        104,
        'Q',
        d * 37,
        108,
        d * 40,
        104,
        'Z',
      ]);
      Pt(g, h, ['M', d * 1, 72, 'Q', d * 10, 91, d * 27, 92, 'Q', d * 36, 90, d * 37, 74, 'Z']);
      Pt(g, 0, ['M', d * 6, 78, 'Q', d * 14, 88, d * 26, 89], hc, 1.4);
    }
  }
  if (H == 'meio' && L.bone) {
    const bn = L.bone,
      bl = cla(bn, 0.12);
    Pt(g, bn, ['M', -42, 83, 'C', -47, 23, 47, 23, 42, 83, 'Q', 0, 66, -42, 83, 'Z']);
    Pt(g, 0, ['M', -14, 70, 'Q', -14, 42, 0, 39.4, 'Q', 14, 42, 14, 70], bl, 1.8);
    O(g, 0, 38.4, 3.6, bl, 2.2);
    Pt(g, bl, ['M', -43, 82, 'Q', 0, 60, 43, 82, 'Q', 47, 92, 35, 90, 'Q', 0, 77, -35, 90, 'Q', -47, 92, -43, 82, 'Z']);
  }
  if (L.touca) {
    Pt(g, '#ffffff', ['M', -40, 74, 'C', -58, 14, 58, 14, 40, 74, 'Q', 0, 50, -40, 74, 'Z']);
    for (let i = 0; i < 5; i++)
      Pt(g, 0, ['M', -26 + i * 13, 58 - Math.abs(i - 2) * -2, 'Q', -24 + i * 12, 40, -14 + i * 7, 30], '#00000014', 2);
    Pt(g, '#3c6fb0', ['M', -41, 76, 'Q', 0, 50, 41, 76, 'L', 40, 68, 'Q', 0, 42, -40, 68, 'Z']);
  }
  // óculos por cima de tudo
  if (L.g) {
    const G = L.g;
    for (const d of [-1, 1]) {
      const l = [
        'M',
        d * 4.6,
        99,
        'Q',
        d * 16,
        94.6,
        d * 30,
        98,
        'Q',
        d * 31.6,
        118,
        d * 18,
        119.4,
        'Q',
        d * 4.4,
        119,
        d * 4.6,
        99,
        'Z',
      ];
      Pt(g, L.gs || '#ffffff1c', l);
      g.save();
      g.clip();
      Pt(g, '#ffffff40', [
        'M',
        d * 16.4 - 6,
        121,
        'L',
        d * 16.4 + 4,
        92,
        'L',
        d * 16.4 + 8.4,
        92,
        'L',
        d * 16.4 - 1.4,
        121,
        'Z',
      ]);
      g.restore();
      if (L.fundo) {
        // círculos de vidro grosso e o reflexo na borda
        g.save();
        Pt(g, '#e8f6ff2e', l);
        g.clip();
        for (const [r, al] of [
          [15.4, '66'],
          [13, '44'],
          [10.6, '33'],
        ]) {
          g.strokeStyle = '#ffffff' + al;
          g.lineWidth = 1.5;
          g.beginPath();
          g.ellipse(d * 17.4, 108, r, r * 0.86, 0, 0, 7);
          g.stroke();
        }
        g.restore();
      }
      Pt(g, 0, l, G, L.fundo ? 5 : 3.8);
      Ln(g, 3.6, G, d * 30, 100.4, d * 39, 101.6);
      Pt(g, 0, ['M', d * 8, 97.2, 'Q', d * 17, 94.8, d * 27, 96.8], '#ffffff66', 1);
    }
    Pt(g, 0, ['M', -4.8, 103, 'Q', 0, 99.6, 4.8, 103], G, 3.6);
  }
  if (o.fone) {
    Pt(g, 0, ['M', -44, 104, 'C', -52, 24, 52, 24, 44, 104], '#2b2b31', 7);
    for (const d of [-1, 1])
      (R(g, d > 0 ? 37 : -49, 92, 12, 28, 5, '#2b2b31'), R(g, d > 0 ? 45 : -49, 97, 4, 18, 2, '#f0921e'));
  }
  g.restore();
  g.restore();
}
