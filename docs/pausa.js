// Pausa e saída: um botão sempre à mão no alto da tela, na rua, na estrada, na conversa ou no meio de um minijogo.
// O botão de voltar do celular abre a mesma tela, em vez de fechar o jogo sem avisar.
'use strict';
const pz = document.createElement('button'),
  paz = document.createElement('div');
pz.id = 'pz';
pz.hidden = true;
pz.dataset.direto = 1;
pz.setAttribute('aria-label', 'Pausar ou sair');
pz.innerHTML =
  '<svg viewBox="0 0 24 24"><path d="M8 5.5v13M16 5.5v13" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/></svg>';
paz.id = 'paz';
paz.hidden = true;
paz.setAttribute('role', 'dialog');
paz.setAttribute('aria-label', 'Jogo pausado');
$('game').append(pz, paz);

// no meio de quê ele está: o recado sobre o que acontece se sair agora e o botão para parar só aquilo
const noMeio = () => {
    if (D) return ['O sonho recomeça na próxima vez que ele dormir.'];
    if (E) return ['Se você sair agora, a trilha recomeça depois.', 'Voltar da trilha'];
    if (!$('ov').hidden) {
      if ($('box').classList.contains('cel')) return [];
      if ($('mg')) return ['Se você sair agora, a atividade recomeça depois.', 'Parar a atividade'];
      if ($('box').classList.contains('conv'))
        return ['Se você sair agora, a conversa recomeça depois.', 'Parar a conversa'];
      return ['O que está aberto aqui fica para depois.', 'Parar por aqui'];
    }
    if (V)
      return [mode == 'road' ? 'Se você sair agora, a viagem recomeça na saída da cidade.' : '', 'Encerrar a viagem'];
    return [];
  },
  // na troca de cena, por uma fração de segundo, e no balanço final das duas semanas, não há o que pausar
  podePausar = () =>
    S &&
    !S.fim &&
    mode != 'title' &&
    $('title').hidden &&
    $('intro').hidden &&
    !RXC &&
    !TX &&
    !(D && D.over) &&
    !(mode == 'ui' && $('ov').hidden);
function pausa2() {
  if (PARADO || !podePausar()) return;
  save();
  PARADO = performance.now();
  keys = {};
  Som.moto(0);
  const [aviso2, parar] = noMeio();
  paz.innerHTML = `<div class="pzc"><h2>Pausa</h2><p>O jogo está salvo neste celular. ${
    aviso2 || ''
  }</p><button class="op go" data-p="volta">Continuar jogando</button>${
    parar ? `<button class="op" data-p="larga">${parar}</button>` : ''
  }${podeCasa() && mode == 'walk' ? '<button class="op" data-p="casa">Voltar para casa</button>' : ''}<button class="op sai" data-p="sai">Sair do jogo<small>vai para a tela inicial</small></button></div>`;
  paz.querySelectorAll('[data-p]').forEach(
    (b) =>
      (b.onclick = () => {
        click();
        ({ volta: volta2, larga, casa: () => (volta2(), voltaCasa()), sai: sairDoJogo })[b.dataset.p]();
      }),
  );
  paz.hidden = false;
  pz.hidden = true;
  if (TV) focoPadrao();
}
function volta2() {
  if (!PARADO) return;
  // o relógio dos minijogos de ritmo desconta o tempo parado
  ATRASO += performance.now() - PARADO;
  PARADO = 0;
  paz.hidden = true;
  voltaArma();
}
// parar no meio: vale como fechar e abrir o jogo ali mesmo; nada do que estava pela metade continua sozinho
function larga() {
  EPOCA++;
  volta2();
  fechaMenu();
  // a viagem termina onde a estrada encontra a cidade, com a moto do lado
  if (V && $('ov').hidden) {
    V = null;
    S.via = null;
    S.sc = 'street';
    S.x = RUA.estrada - 2;
    S.moto.x = vagaMoto(S.x);
  }
  fecha();
  start();
}
function sairDoJogo() {
  EPOCA++;
  volta2();
  fechaMenu();
  D = null;
  E = null;
  P.ato = null;
  paraTitulo();
}
pz.onclick = () => {
  click();
  pausa2();
};
paz.onclick = (e) => e.target == paz && volta2();
addEventListener('keydown', (e) => {
  if (e.target.tagName == 'INPUT' || e.repeat) return;
  const k = e.key.toLowerCase();
  if (k == 'p' || (k == 'escape' && (PARADO || $('ov').hidden))) PARADO ? volta2() : pausa2();
});

/* botão de voltar do aparelho: a primeira vez pausa; com a pausa aberta, sai para a tela inicial.
   Na tela inicial ele funciona como em qualquer página. */
let armado = false;
function voltaArma() {
  if (armado || mode == 'title') return;
  try {
    history.pushState({ rockpsi: 1 }, '');
    armado = true;
  } catch {}
}
addEventListener('popstate', () => {
  if (!armado) return;
  armado = false;
  if (mode == 'title') return;
  if (PARADO) return sairDoJogo();
  pausa2();
  voltaArma();
});
setInterval(() => {
  const v = !PARADO && podePausar();
  if (pz.hidden == v) pz.hidden = !v;
  if (v) voltaArma();
}, 160);
