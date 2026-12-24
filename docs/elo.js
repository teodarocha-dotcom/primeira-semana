// Elo entre o celular e a TV. O botão de transmitir abre o jogo no Chromecast (por um receptor
// público de páginas, o DashCast) e o celular vira o controle. Os comandos passam por um corretor
// público de mensagens (MQTT sobre WebSocket); o progresso viaja cifrado e fica salvo no celular.
'use strict';
const RELES = window.__reles || [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://mqtt.eclipseprojects.io/mqtt',
    'wss://broker.hivemq.com:8884/mqtt',
    'wss://test.mosquitto.org:8081/mqtt',
  ],
  DASH = '84912283',
  DASHNS = 'urn:x-cast:es.offd.dashcast',
  utf8 = new TextEncoder(),
  dutf8 = new TextDecoder(),
  espera = (ms) => new Promise((r) => setTimeout(r, ms)),
  hexa = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('');

/* corretor de mensagens: o mínimo de MQTT 3.1.1 (entrar, assinar, publicar, manter vivo) */
function mqPac(tipo, ...partes) {
  let n = partes.reduce((s, p) => s + p.length, 0);
  const cab = [tipo];
  do {
    let d = n % 128;
    n = Math.floor(n / 128);
    if (n) d |= 128;
    cab.push(d);
  } while (n);
  const p = new Uint8Array(cab.length + partes.reduce((s, q) => s + q.length, 0));
  p.set(cab);
  let o = cab.length;
  for (const q of partes) {
    p.set(q, o);
    o += q.length;
  }
  return p;
}
const mqTxt = (s) => {
  const b = utf8.encode(s),
    p = new Uint8Array(b.length + 2);
  p[0] = b.length >> 8;
  p[1] = b.length & 255;
  p.set(b, 2);
  return p;
};
function Rele(url, meu, outro, aoMsg, aoEstado) {
  let ws = null,
    vivo = true,
    pronto = false,
    buf = new Uint8Array(0),
    tVivo = 0,
    tVolta = 0,
    vez = 0;
  const volta = () => {
      clearTimeout(tVolta);
      if (vivo) tVolta = setTimeout(liga, Math.min(5000, 500 + 700 * vez++));
    },
    cai = () => {
      clearInterval(tVivo);
      if (pronto) {
        pronto = false;
        aoEstado(0);
      }
      volta();
    },
    trata = (h, c) => {
      const t = h >> 4;
      if (t == 2) {
        // aceito: assina o próprio canal
        if (c[1]) return ws.close();
        ws.send(mqPac(0x82, [0, 1], mqTxt(meu), [0]));
      } else if (t == 9) {
        pronto = true;
        vez = 0;
        clearInterval(tVivo);
        tVivo = setInterval(() => ws && ws.readyState == 1 && ws.send(new Uint8Array([0xc0, 0])), 15000);
        aoEstado(1);
      } else if (t == 3) {
        let o = 2 + ((c[0] << 8) | c[1]);
        if ((h >> 1) & 3) o += 2;
        let m;
        try {
          m = JSON.parse(dutf8.decode(c.subarray(o)));
        } catch {
          return;
        }
        aoMsg(m);
      }
    },
    junta = (d) => {
      const n = new Uint8Array(buf.length + d.length);
      n.set(buf);
      n.set(d, buf.length);
      buf = n;
      for (;;) {
        if (buf.length < 2) return;
        let i = 1,
          len = 0,
          m = 1,
          b;
        do {
          if (i >= buf.length) return;
          b = buf[i++];
          len += (b & 127) * m;
          m *= 128;
        } while (b & 128 && i < 5);
        if (buf.length < i + len) return;
        const h = buf[0],
          c = buf.slice(i, i + len);
        buf = buf.slice(i + len);
        trata(h, c);
      }
    };
  function liga() {
    if (!vivo) return;
    let w;
    try {
      w = new WebSocket(url, 'mqtt');
    } catch {
      return volta();
    }
    ws = w;
    buf = new Uint8Array(0);
    w.binaryType = 'arraybuffer';
    w.onopen = () => w.send(mqPac(0x10, mqTxt('MQTT'), [4, 2, 0, 40], mqTxt('rk' + hexa(7))));
    w.onmessage = (e) => w == ws && junta(new Uint8Array(e.data));
    w.onclose = w.onerror = () => {
      if (w != ws) return;
      ws = null;
      cai();
    };
  }
  liga();
  return {
    get on() {
      return pronto;
    },
    manda(o) {
      if (!pronto || !ws || ws.readyState != 1) return false;
      ws.send(mqPac(0x30, mqTxt(outro), utf8.encode(JSON.stringify(o))));
      return true;
    },
    fecha() {
      vivo = false;
      clearInterval(tVivo);
      clearTimeout(tVolta);
      try {
        ws && ws.close();
      } catch {}
    },
  };
}

/* cifra do progresso: a chave vai para a TV pela rede de casa, nunca pelo corretor */
const temCifra = !!(window.crypto && crypto.subtle),
  b64 = (u) => {
    let s = '';
    for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
    return btoa(s);
  },
  ub64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)),
  chaveDe = (hx) =>
    crypto.subtle.importKey(
      'raw',
      Uint8Array.from(hx.match(/../g), (h) => parseInt(h, 16)),
      'AES-GCM',
      false,
      ['encrypt', 'decrypt'],
    );
async function cifra(chave, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12)),
    c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chave, utf8.encode(JSON.stringify(obj)));
  return b64(iv) + '.' + b64(new Uint8Array(c));
}
async function decifra(chave, s) {
  const [a, b] = s.split('.');
  return JSON.parse(dutf8.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ub64(a) }, chave, ub64(b))));
}

/* feixe: a mesma mensagem segue por todos os corretores que responderem (e pelo canal direto, se houver).
   Cada uma leva um número; quem recebe fica com a primeira cópia e descarta as outras. Assim a ligação
   não depende de um serviço só, e o caminho mais rápido é o que vale. */
function Feixe(meu, outro, aoMsg, aoEstado) {
  const vistos = new Set(),
    visto = {},
    epoca = hexa(4);
  let conta = 0,
    ordem = 0,
    melhor = -1,
    dc = null,
    epocaDele = '';
  const recebe = (m, via) => {
      visto[via] = performance.now();
      // o outro lado recomeçou a contagem (reabriu a ligação): esquece os números antigos
      if (m.e && m.e != epocaDele) {
        epocaDele = m.e;
        vistos.clear();
        ordem = 0;
      }
      if (m._ != null) {
        if (vistos.has(m._)) return;
        vistos.add(m._);
        if (vistos.size > 600) vistos.clear();
        // comandos do controle valem na ordem em que saíram: um atrasado não desfaz o mais novo
        if (m.t == 'c' || m.t == 'h') {
          if (m._ < ordem) return;
          ordem = m._;
        }
      }
      if (via != 'dc') melhor = via;
      aoMsg(m, via);
    },
    rs = RELES.map((u, i) =>
      Rele(
        u,
        meu,
        outro,
        (m) => recebe(m, i),
        () => aoEstado(rs.filter((r) => r.on).length),
      ),
    );
  return {
    recebe,
    visto,
    get ligados() {
      return rs.filter((r) => r.on).length;
    },
    get dc() {
      return dc;
    },
    set dc(c) {
      dc = c;
    },
    // grande: vai por um caminho só (o último por onde chegou notícia do outro lado)
    manda(o, grande) {
      o._ = ++conta;
      o.e = epoca;
      if (grande) {
        const r = rs[melhor] && rs[melhor].on ? rs[melhor] : rs.find((q) => q.on);
        return !!r && r.manda(o);
      }
      if (dc && dc.readyState == 'open')
        try {
          dc.send(JSON.stringify(o));
        } catch {}
      let ok = false;
      for (const r of rs) ok = r.manda(o) || ok;
      return ok;
    },
    fecha() {
      rs.forEach((r) => r.fecha());
    },
  };
}

/* ───── lado da TV: recebe os comandos e roda o jogo ───── */
const rx = { ini: 0, visto: 0, seg: {}, chave: null, f: null, tOi: 0, sujo: 0, ult: 0, som: 0, t0: 0 };
function rxAviso(t, grande) {
  const e = $('rxs');
  e.textContent = t;
  e.className = grande ? 'g' : '';
}
async function rxInicia() {
  document.body.classList.add('tv', 'rx');
  TV = true;
  navOn = true;
  $('title').hidden = true;
  rxAviso('Conectando ao celular…', 1);
  try {
    parent.postMessage('rockpsi-ok', '*');
  } catch {}
  // a chave vem depois do # do endereço: essa parte nunca é enviada a servidor nenhum
  const k = location.hash.slice(1);
  if (k && temCifra)
    try {
      rx.chave = await chaveDe(k);
    } catch {}
  rx.t0 = performance.now();
  rx.f = Feixe(`rockpsi/${RXC}/tv`, `rockpsi/${RXC}/cel`, rxMsg, () => {});
  setInterval(rxVigia, 400);
}
function rxMsg(m, via) {
  const t = performance.now();
  rx.visto = t;
  if (m.t == 'c') {
    if (!rx.ini || !'lrudab'.includes(m.k)) return;
    if (!rx.som) {
      rx.som = 1;
      try {
        Som.ctx();
      } catch {}
    }
    rx.seg[m.k] = m.o ? t : 0;
    ctl(m.k, m.o ? 1 : 0);
  } else if (m.t == 'h') {
    for (const k of String(m.k)) if (rx.seg[k]) rx.seg[k] = t;
  } else if (m.t == 'p')
    rx.f.manda({
      t: 'q',
      i: m.i,
      m: mode,
      a: $('pad').hidden || $('A').disabled ? '' : $('A').textContent,
      d: via == 'dc' ? 1 : 0,
    });
  else if (m.t == 'rtc') rxRtc(m);
  else if (m.t == 'ini') rxComeca(m);
  else if (m.t == 'pede') rxEnvia();
  else if (m.t == 'fim') {
    for (const k in rx.seg) if (rx.seg[k]) ctl(k, (rx.seg[k] = 0));
    rxAviso('Jogo encerrado no celular.', 1);
    try {
      parent.postMessage('rockpsi-fim', '*');
    } catch {}
  }
}
// canal direto pela rede de casa (WebRTC), quando o aparelho permite: os comandos chegam sem passar pela internet
async function rxRtc(m) {
  if (!window.RTCPeerConnection || !rx.chave || !m.x) return;
  try {
    const pc = new RTCPeerConnection();
    if (rx.pc) rx.pc.close();
    rx.pc = pc;
    pc.ondatachannel = (e) => {
      const dc = e.channel;
      dc.onopen = () => (rx.f.dc = dc);
      dc.onclose = () => rx.f.dc == dc && (rx.f.dc = null);
      dc.onmessage = (ev) => {
        try {
          rx.f.recebe(JSON.parse(ev.data), 'dc');
        } catch {}
      };
    };
    await pc.setRemoteDescription({ type: 'offer', sdp: await decifra(rx.chave, m.x) });
    await pc.setLocalDescription(await pc.createAnswer());
    await new Promise((ok) => {
      setTimeout(ok, 1500);
      pc.onicecandidate = (e) => e.candidate || ok();
    });
    rx.f.manda({ t: 'rtc2', x: await cifra(rx.chave, pc.localDescription.sdp) }, 1);
  } catch {}
}
async function rxComeca(m) {
  if (rx.ini) return;
  rx.ini = 1;
  let d = m.d;
  if (m.x)
    try {
      d = await decifra(rx.chave, m.x);
    } catch {
      rx.ini = 0;
      return;
    }
  rxAviso('');
  $('nome').value = (d && d.n) || 'Téo';
  const s = d && d.s && migra(d.s);
  if (s) {
    S = s;
    old = null;
    start();
  } else comeca(0);
}
function rxEnvia() {
  if (!rx.ini || mode == 'title' || !rx.f.ligados) return;
  rx.sujo = 0;
  rx.ult = performance.now();
  if (rx.chave) cifra(rx.chave, S).then((x) => rx.f.manda({ t: 's', x }, 1));
  else rx.f.manda({ t: 's', d: S }, 1);
}
// o jogo chama a cada vez que salva: o progresso segue para o celular, sem inundar o canal
function rxSalva() {
  rx.sujo = 1;
}
function rxVigia() {
  const t = performance.now();
  // direção que ficou presa sem notícia do celular: solta
  for (const k in rx.seg)
    if (rx.seg[k] && t - rx.seg[k] > 2600) {
      rx.seg[k] = 0;
      ctl(k, 0);
    }
  if (!rx.ini) {
    if (rx.f.ligados && t - rx.tOi > 1400) {
      rx.tOi = t;
      rx.f.manda({ t: 'oi', x: rx.chave ? 1 : 0 });
    }
    // demorou: diz na TV em que ponto parou, para dar para entender de fora
    if (t - rx.t0 > 12000)
      rxAviso(
        rx.f.ligados ? 'Esperando o celular responder…' : 'A TV não alcançou o serviço de mensagens. Tentando de novo…',
        1,
      );
    return;
  }
  if (rx.sujo && t - rx.ult > 6000) rxEnvia();
  const mudo = t - rx.visto > 8000;
  if (mudo != rx.mudo) {
    rx.mudo = mudo;
    rxAviso(mudo ? 'Controle desconectado. Abra o jogo no celular para voltar.' : '');
  }
}

/* ───── lado do celular: abre o jogo na TV e vira o controle ───── */
const tx = { ses: null, f: null, cod: '', chv: '', chave: null, seg: {}, tv: '' };
let sdkP = null;
function castSDK() {
  if (sdkP) return sdkP;
  sdkP = new Promise((ok) => {
    if (window.cast && cast.framework) return ok(true);
    const t = setTimeout(() => ok(false), 9000);
    window.__onGCastApiAvailable = (tem) => {
      clearTimeout(t);
      ok(!!tem && !!(window.cast && cast.framework));
    };
    const s = document.createElement('script');
    s.src = 'https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
    s.onerror = () => {
      clearTimeout(t);
      ok(false);
    };
    document.head.append(s);
  });
  sdkP.then((v) => v || (sdkP = null));
  return sdkP;
}
function txEstado(t, ruim) {
  $('cst').textContent = t;
  $('cst').className = ruim ? 'ruim' : '';
}
// passo a passo da ligação, na tela do celular: se parar, dá para ver em que ponto
function txPassos() {
  if (TX != tx) return;
  const e = $('cpas'),
    seg = Math.round((performance.now() - tx.t0) / 1000),
    chegou = tx.eco || tx.oi,
    L = [
      ['TV', 1, 'receptor aberto' + (tx.stTV ? ` (${tx.stTV})` : '')],
      [
        'Canal do receptor',
        tx.listado ? 1 : tx.fase == 'religar' || tx.envErro ? -1 : 0,
        tx.listado
          ? 'aberto' + (tx.religou ? `, depois de religar ${tx.religou}×` : '')
          : `o Chrome não enxerga${tx.religou ? `, mesmo religando ${tx.religou}×` : ''} (vê: ${tx.canais || 'nenhum'})`,
      ],
      [
        'Endereço do jogo',
        chegou ? 1 : tx.envErro ? -1 : 0,
        chegou
          ? 'recebido pela TV'
          : tx.envErro
            ? `não foi entregue (${tx.envErro})`
            : tx.envios
              ? `enviado ${tx.envios}×${tx.forca ? ', agora de outro jeito' : ''}, sem confirmação ainda`
              : 'esperando o receptor ficar pronto',
      ],
      [
        'Serviço de mensagens',
        tx.ligados ? 1 : seg > 8 ? -1 : 0,
        tx.ligados ? `${tx.ligados} de ${RELES.length} ligados` : 'nenhum ligado ainda',
      ],
      [
        'Jogo na TV',
        tx.jogo ? 1 : 0,
        tx.jogo ? 'jogando' : tx.oi ? 'respondeu, carregando' : `esperando resposta (${seg} s)`,
      ],
    ];
  e.hidden = !!tx.jogo && !tx.detalhe;
  e.innerHTML = L.map(
    (q) => `<li class="${q[1] > 0 ? 'ok' : q[1] < 0 ? 'nao' : ''}"><b>${q[0]}:</b> ${esc(q[2])}</li>`,
  ).join('');
  $('crel').hidden = tx.fase != 'religar';
}
// o que o jogo precisa de uma transmissão do Chrome
const txSessao = (ses) => ({
  manda: (o) => ses.sendMessage(DASHNS, o),
  ouve: (f) => ses.addMessageListener(DASHNS, f),
  estado: () => ses.getApplicationStatus() || '',
  // canais que o Chrome diz que o aplicativo da TV abriu
  canais: () =>
    (((ses.getSessionObj && ses.getSessionObj()) || {}).namespaces || []).map((n) => String((n && n.name) || n)),
  // mexe um nada no volume e devolve: a mudança faz o celular reler os dados do aplicativo da TV
  cutuca: async () => {
    const v = ses.getVolume();
    if (v == null) return ses.setMute(!!ses.isMute());
    await ses.setVolume(v >= 0.5 ? v - 0.02 : v + 0.02);
    await espera(600);
    await ses.setVolume(v);
  },
  sai: () => ses.endSession(false),
  fim: () => ses.endSession(true),
});
async function txConecta() {
  if (!(await castSDK()))
    return toast('Este navegador não tem o botão de transmitir. Abra o jogo no Chrome do Android.', 6000, 'alerta');
  const ctx = cast.framework.CastContext.getInstance();
  ctx.setOptions({ receiverApplicationId: DASH, autoJoinPolicy: chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED });
  // já existe uma transmissão deste jogo (a página foi recarregada, por exemplo): aproveita
  if (!ctx.getCurrentSession())
    try {
      await ctx.requestSession();
    } catch {}
  const ses = ctx.getCurrentSession();
  if (!ses) return toast('Nenhuma TV escolhida.', 3000);
  if (!tx.ouve) {
    tx.ouve = 1;
    ctx.addEventListener(cast.framework.CastContextEventType.SESSION_STATE_CHANGED, (e) => {
      // aberto "de outro jeito", o jogo toma o lugar do receptor: a transmissão some para o Chrome, mas a TV segue.
      // Na troca de ligação, a primeira termina de propósito.
      if (e.sessionState == cast.framework.SessionState.SESSION_ENDED && TX && !tx.forca && !tx.trocando)
        txFim('A transmissão para a TV terminou.');
    });
  }
  let nome = '';
  try {
    nome = ses.getCastDevice().friendlyName;
  } catch {}
  // segunda ligação: larga a primeira sem fechar o aplicativo da TV e entra de novo, agora com ele já aberto
  tx.nova = async () => {
    try {
      await ctx.requestSession();
    } catch {}
    const s2 = ctx.getCurrentSession();
    return s2 ? txSessao(s2) : null;
  };
  txAbre(txSessao(ses), nome);
}
// manda o endereço do jogo ao receptor. Não espera a resposta do envio: em alguns aparelhos ela nunca vem
function txEnvia(forca) {
  if (TX != tx) return;
  tx.envios++;
  tx.ultEnvio = performance.now();
  tx.envErro = '';
  if (forca) tx.forca = 1;
  const ses = tx.ses;
  try {
    Promise.resolve(ses.manda({ url: tx.url, force: !!forca, reload: false, reload_time: 0 })).then(
      () => ses == tx.ses && (tx.envOk = 1),
      (e) => ses == tx.ses && (tx.envErro = String((e && (e.code || e.description)) || e || 'falhou')),
    );
  } catch (e) {
    tx.envErro = String(e && e.message);
  }
}
// liga o jogo a uma transmissão: do começo, ou trocando a transmissão no meio (segunda ligação)
function txLiga(ses) {
  Object.assign(tx, {
    ses,
    eco: 0,
    envios: 0,
    envErro: '',
    envOk: 0,
    stTV: '',
    canais: '',
    listado: 0,
    cutucou: 0,
    fase: 'pronto',
    tFase: performance.now(),
  });
  try {
    ses.ouve(() => (tx.eco = 1));
  } catch {}
}
async function txAbre(ses, nome) {
  Object.assign(tx, {
    tv: nome || 'TV',
    cod: hexa(10),
    chv: hexa(16),
    chave: null,
    oi: 0,
    seg: {},
    lat: 0,
    jogo: 0,
    pc: null,
    forca: 0,
    ligados: 0,
    detalhe: 0,
    visto: 0,
    religou: 0,
    trocando: 0,
    t0: performance.now(),
  });
  txLiga(ses);
  TX = tx;
  tvTentou = 0;
  $('ctr').hidden = false;
  $('cab').textContent = 'Agir';
  txEstado('Abrindo o jogo na TV…');
  try {
    Som.play('');
  } catch {}
  if (temCifra)
    try {
      tx.chave = await chaveDe(tx.chv);
    } catch {}
  const url = new URL('tv.html', location.href);
  url.search = `?tv=${tx.cod}`;
  url.hash = tx.chv;
  tx.url = url.href;
  if (tx.f) tx.f.fecha();
  tx.f = Feixe(`rockpsi/${tx.cod}/cel`, `rockpsi/${tx.cod}/tv`, txMsg, (n) => (tx.ligados = n));
  clearInterval(tx.tic);
  tx.tic = setInterval(txTic, 500);
  txPassos();
}
// O Chrome do Android só entrega mensagens num canal que ele enxerga na lista do aplicativo da TV, e essa lista
// costuma ficar com a foto do instante da abertura, quando o receptor ainda não tinha aberto canal nenhum.
// Entrando de novo com o receptor já aberto, a lista vem completa. Por isso a segunda ligação.
async function txReliga() {
  if (TX != tx || tx.fase != 'religar' || !tx.nova) return;
  tx.trocando = 1;
  tx.fase = 'trocando';
  txEstado('Escolha a mesma TV de novo…');
  try {
    tx.ses.sai();
  } catch {}
  await espera(700);
  const ses = await tx.nova();
  if (TX != tx) return;
  if (!ses) {
    tx.fase = 'religar';
    tx.trocando = 0;
    return txEstado('Nenhuma TV escolhida. Toque no botão amarelo de novo.', 1);
  }
  txLiga(ses);
  tx.religou++;
  tx.t0 = performance.now();
  setTimeout(() => (tx.trocando = 0), 1500);
}
// etapas até a TV receber o endereço do jogo
function txPorta(t) {
  const ses = tx.ses,
    d = t - tx.tFase,
    fase = (f) => {
      tx.fase = f;
      tx.tFase = t;
    };
  try {
    tx.stTV = ses.estado();
    const cs = ses.canais();
    tx.listado = cs.includes(DASHNS) ? 1 : 0;
    tx.canais = cs.map((c) => c.replace(/^urn:x-cast:/, '')).join(', ');
  } catch {}
  if (tx.fase == 'pronto') {
    // o receptor leva um instante para aceitar endereços: espera ele dizer que está pronto (ou alguns segundos)
    if ((d > 1500 && /ready/i.test(tx.stTV)) || d > 7000) fase('canal');
  } else if (tx.fase == 'canal') {
    if (tx.listado || d > 4500) {
      txEnvia();
      fase('enviado');
    } else if (d > 1200 && !tx.cutucou) {
      tx.cutucou = 1;
      try {
        Promise.resolve(ses.cutuca()).catch(() => {});
      } catch {}
    }
  } else if (tx.fase == 'enviado') {
    if (tx.envErro && !tx.listado && tx.religou < 3 && tx.nova) fase('religar');
    else if (tx.envErro && tx.envios < 4 && t - tx.ultEnvio > 5000) txEnvia();
    else if (!tx.envErro && !tx.eco && !tx.envOk && tx.envios < 3 && t - tx.ultEnvio > 9000) txEnvia();
    else if (!tx.forca && (tx.eco || tx.envOk) && t - tx.ultEnvio > 40000) txEnvia(1);
  }
}
async function txMsg(m, via) {
  if (TX != tx) return;
  tx.visto = performance.now();
  if (m.t == 'oi') {
    tx.oi = 1;
    const d = { s: carrega(), n: pega() };
    tx.f.manda(m.x && tx.chave ? { t: 'ini', x: await cifra(tx.chave, d) } : { t: 'ini', d }, 1);
  } else if (m.t == 'q') {
    if (!tx.jogo) txRtc();
    tx.jogo = 1;
    tx.lat = Math.round(performance.now() - m.i);
    tx.dir = via == 'dc';
    $('cab').textContent = m.a || (m.m == 'ui' || m.m == 'title' ? 'Confirmar' : 'Agir');
  } else if (m.t == 'rtc2') {
    try {
      if (tx.pc && m.x) await tx.pc.setRemoteDescription({ type: 'answer', sdp: await decifra(tx.chave, m.x) });
    } catch {}
  } else if (m.t == 's') {
    let s = m.d;
    if (m.x)
      try {
        s = await decifra(tx.chave, m.x);
      } catch {
        return;
      }
    if (s && typeof s == 'object' && s.t != null)
      try {
        localStorage.setItem(CHAVE, JSON.stringify(s));
        tx.salvou = performance.now();
      } catch {}
  }
}
async function txRtc() {
  if (!window.RTCPeerConnection || !tx.chave || tx.pc) return;
  try {
    const pc = new RTCPeerConnection(),
      dc = pc.createDataChannel('c'),
      f = tx.f;
    tx.pc = pc;
    dc.onopen = () => {
      f.dc = dc;
      f.visto.dc = performance.now();
    };
    dc.onclose = () => f.dc == dc && (f.dc = null);
    dc.onmessage = (e) => {
      try {
        f.recebe(JSON.parse(e.data), 'dc');
      } catch {}
    };
    await pc.setLocalDescription(await pc.createOffer());
    await new Promise((ok) => {
      setTimeout(ok, 1500);
      pc.onicecandidate = (e) => e.candidate || ok();
    });
    if (TX == tx && tx.pc == pc) f.manda({ t: 'rtc', x: await cifra(tx.chave, pc.localDescription.sdp) }, 1);
  } catch {}
}
function txTic() {
  if (TX != tx) return clearInterval(tx.tic);
  const t = performance.now(),
    seg = (t - tx.t0) / 1000,
    f = tx.f;
  if (tx.oi) f.manda({ t: 'p', i: t });
  // canal direto mudo: deixa de contar com ele
  if (f.dc && t - (f.visto.dc || 0) > 4000) f.dc = null;
  const held = Object.keys(tx.seg)
    .filter((k) => tx.seg[k])
    .join('');
  if (held) f.manda({ t: 'h', k: held });
  if (!tx.oi) txPorta(t);
  if (tx.fase == 'religar') txEstado('Falta um toque: use o botão amarelo.', 1);
  else if (tx.fase == 'trocando') txEstado('Escolha a mesma TV de novo…');
  else if (!tx.oi)
    txEstado(seg > 75 ? 'A TV não respondeu. Veja abaixo onde parou.' : 'Abrindo o jogo na TV…', seg > 75);
  else if (!tx.jogo) txEstado('Carregando na TV…');
  else if (!tx.ligados && !(f.dc && f.dc.readyState == 'open')) txEstado('Sem internet no celular. Reconectando…', 1);
  else if (t - tx.visto > 5000) txEstado('Sem resposta da TV…', 1);
  else txEstado(`Jogando em ${tx.tv}`);
  txPassos();
}
// comando do controle: segue para a TV
function txCtl(k, on) {
  if (!!tx.seg[k] == !!on) return;
  tx.seg[k] = on ? 1 : 0;
  if (on && k == 'a') vib(8);
  tx.f.manda({ t: 'c', k, o: on ? 1 : 0 });
}
function txFim(aviso) {
  if (TX != tx) return;
  TX = null;
  clearInterval(tx.tic);
  if (tx.f) {
    tx.f.manda({ t: 'fim' });
    const f = tx.f;
    setTimeout(() => f.fecha(), 400);
  }
  tx.f = null;
  try {
    tx.pc && tx.pc.close();
  } catch {}
  tx.pc = null;
  $('ctr').hidden = true;
  dedo = null;
  stk.className = '';
  // o progresso que a TV mandou vira o jogo salvo do celular
  old = carrega();
  if (!(old && !old.fim && (old.day || old.t > 425))) old = null;
  botoes();
  focoPadrao();
  if (aviso) toast(aviso, 5200);
}
async function txPara() {
  if (TX != tx) return;
  const antes = tx.salvou || 0;
  if (tx.jogo && tx.f.ligados) {
    txEstado('Guardando o progresso…');
    tx.f.manda({ t: 'pede' });
    for (let i = 0; i < 12 && (tx.salvou || 0) == antes; i++) await espera(120);
  }
  const ses = tx.ses,
    jogou = tx.jogo;
  txFim(jogou ? 'Jogo na TV encerrado. O progresso está salvo neste celular.' : 'Transmissão para a TV encerrada.');
  try {
    ses && ses.fim();
  } catch {}
}
$('cpara').onclick = txPara;
$('crel').onclick = txReliga;
$('cdet').onclick = () => {
  tx.detalhe = !tx.detalhe;
  txPassos();
};

if (RXC) rxInicia();
