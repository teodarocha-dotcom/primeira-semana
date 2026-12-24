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

/* ───── lado da TV: recebe os comandos e roda o jogo ───── */
const rx = {
  ini: 0,
  visto: 0,
  seg: {},
  chave: null,
  rele: null,
  tOi: 0,
  sujo: 0,
  ult: 0,
  som: 0,
  on: 0,
  n: 0,
  dc: null,
};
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
  // a chave vem depois do # do endereço: essa parte nunca é enviada a servidor nenhum
  const k = location.hash.slice(1);
  try {
    parent.postMessage('rockpsi-ok', '*');
  } catch {}
  if (k && temCifra)
    try {
      rx.chave = await chaveDe(k);
    } catch {}
  rx.rele = Rele(RELES[+RXQ.get('b') || 0], `rockpsi/${RXC}/tv`, `rockpsi/${RXC}/cel`, rxMsg, (on) => (rx.on = on));
  setInterval(rxVigia, 400);
}
function rxMsg(m, direto) {
  const t = performance.now();
  rx.visto = t;
  // comando repetido (veio também pelo outro caminho) ou atrasado: ignora
  if (m.n) {
    if (m.n <= rx.n) return;
    rx.n = m.n;
  }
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
  } else if (m.t == 'p') {
    const r = {
      t: 'q',
      i: m.i,
      m: mode,
      a: $('pad').hidden || $('A').disabled ? '' : $('A').textContent,
      d: direto ? 1 : 0,
    };
    if (direto && rx.dc && rx.dc.readyState == 'open') rx.dc.send(JSON.stringify(r));
    else rx.rele.manda(r);
  } else if (m.t == 'rtc') rxRtc(m);
  else if (m.t == 'ini') rxComeca(m);
  else if (m.t == 'pede') rxEnvia();
  else if (m.t == 'fim') {
    for (const k in rx.seg) if (rx.seg[k]) ctl(k, (rx.seg[k] = 0));
    rxAviso('Jogo encerrado no celular.', 1);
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
      dc.onopen = () => (rx.dc = dc);
      dc.onclose = () => rx.dc == dc && (rx.dc = null);
      dc.onmessage = (ev) => {
        try {
          rxMsg(JSON.parse(ev.data), 1);
        } catch {}
      };
    };
    await pc.setRemoteDescription({ type: 'offer', sdp: await decifra(rx.chave, m.x) });
    await pc.setLocalDescription(await pc.createAnswer());
    await new Promise((ok) => {
      setTimeout(ok, 1500);
      pc.onicecandidate = (e) => e.candidate || ok();
    });
    rx.rele.manda({ t: 'rtc2', x: await cifra(rx.chave, pc.localDescription.sdp) });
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
  if (!rx.ini || mode == 'title' || !rx.rele.on) return;
  rx.sujo = 0;
  rx.ult = performance.now();
  if (rx.chave) cifra(rx.chave, S).then((x) => rx.rele.manda({ t: 's', x }));
  else rx.rele.manda({ t: 's', d: S });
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
    if (rx.on && t - rx.tOi > 1400) {
      rx.tOi = t;
      rx.rele.manda({ t: 'oi', x: rx.chave ? 1 : 0 });
    }
    // demorou: diz na TV em que ponto parou, para dar para entender de fora
    if (t > 12000)
      rxAviso(
        rx.on ? 'Esperando o celular responder…' : 'A TV não alcançou o serviço de mensagens. Tentando de novo…',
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
const tx = {
  ses: null,
  rele: null,
  cod: '',
  chv: '',
  chave: null,
  b: -1,
  oi: 0,
  eco: 0,
  seg: {},
  tv: '',
  lat: 0,
  n: 0,
};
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
      if (e.sessionState == cast.framework.SessionState.SESSION_ENDED && TX) txFim('A transmissão para a TV terminou.');
    });
  }
  let nome = '';
  try {
    nome = ses.getCastDevice().friendlyName;
  } catch {}
  txAbre(
    {
      manda: (o) => ses.sendMessage(DASHNS, o),
      ouve: (f) => ses.addMessageListener(DASHNS, f),
      fim: () => ses.endSession(true),
    },
    nome,
  );
}
// procura um corretor que responda; devolve o índice dele
function txRele() {
  return new Promise((ok) => {
    let i = -1;
    const tenta = () => {
      if (tx.rele) tx.rele.fecha();
      if (++i >= RELES.length) return ok(-1);
      const t = setTimeout(tenta, 4500);
      tx.rele = Rele(RELES[i], `rockpsi/${tx.cod}/cel`, `rockpsi/${tx.cod}/tv`, txMsg, (on) => {
        tx.on = on;
        if (on) {
          clearTimeout(t);
          ok(i);
        }
      });
    };
    tenta();
  });
}
async function txAbre(ses, nome) {
  Object.assign(tx, {
    ses,
    tv: nome || 'TV',
    cod: hexa(10),
    chv: hexa(16),
    chave: null,
    oi: 0,
    eco: 0,
    seg: {},
    lat: 0,
    n: 0,
    jogo: 0,
    pc: null,
    dc: null,
  });
  if (temCifra)
    try {
      tx.chave = await chaveDe(tx.chv);
    } catch {}
  TX = tx;
  tvTentou = 0;
  $('ctr').hidden = false;
  $('cab').textContent = 'Agir';
  txEstado('Abrindo o jogo na TV…');
  try {
    Som.play('');
  } catch {}
  tx.b = await txRele();
  if (TX != tx || tx.ses != ses) return;
  if (tx.b < 0) return txFim('Não consegui ligar o celular à TV pela internet. Tente de novo em instantes.');
  const url = new URL('tv.html', location.href);
  url.search = `?tv=${tx.cod}&b=${tx.b}`;
  url.hash = tx.chv;
  tx.url = url.href;
  try {
    ses.ouve(() => (tx.eco = 1));
  } catch {}
  clearInterval(tx.tic);
  tx.tic = setInterval(txTic, 500);
  tx.t0 = performance.now();
  // o receptor demora um instante para aceitar endereços: repete até ele confirmar ou a TV responder
  for (let i = 0; i < 5 && !tx.eco && !tx.oi && TX == tx && tx.ses == ses; i++) {
    try {
      await ses.manda({ url: tx.url, force: false, reload: false, reload_time: 0 });
    } catch {}
    await espera(i ? 4500 : 3500);
  }
}
async function txMsg(m) {
  if (TX != tx) return;
  tx.visto = performance.now();
  if (m.t == 'oi') {
    tx.oi = 1;
    const d = { s: carrega(), n: pega() };
    tx.rele.manda(m.x && tx.chave ? { t: 'ini', x: await cifra(tx.chave, d) } : { t: 'ini', d });
  } else if (m.t == 'q') {
    if (!tx.jogo) txRtc();
    tx.jogo = 1;
    if (m.d) tx.dcVisto = performance.now();
    tx.lat = Math.round(performance.now() - m.i);
    tx.dir = m.d;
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
// comandos vão pelos dois caminhos ao mesmo tempo, numerados: a TV usa o que chegar primeiro.
// Se o canal direto cair, o da internet continua entregando sem buraco.
function txManda(o) {
  o.n = ++tx.n;
  if (tx.dc && tx.dc.readyState == 'open')
    try {
      tx.dc.send(JSON.stringify(o));
    } catch {}
  if (tx.rele && tx.on) tx.rele.manda(o);
}
async function txRtc() {
  if (!window.RTCPeerConnection || !tx.chave || tx.pc) return;
  try {
    const pc = new RTCPeerConnection(),
      dc = pc.createDataChannel('c');
    tx.pc = pc;
    dc.onopen = () => {
      tx.dc = dc;
      tx.dcVisto = performance.now();
    };
    dc.onclose = () => tx.dc == dc && (tx.dc = null);
    dc.onmessage = (e) => {
      try {
        txMsg(JSON.parse(e.data));
      } catch {}
    };
    await pc.setLocalDescription(await pc.createOffer());
    await new Promise((ok) => {
      setTimeout(ok, 1500);
      pc.onicecandidate = (e) => e.candidate || ok();
    });
    if (TX == tx && tx.pc == pc) tx.rele.manda({ t: 'rtc', x: await cifra(tx.chave, pc.localDescription.sdp) });
  } catch {}
}
function txTic() {
  if (TX != tx) return clearInterval(tx.tic);
  const t = performance.now();
  if (tx.oi) {
    if (tx.on) tx.rele.manda({ t: 'p', i: t });
    if (tx.dc && tx.dc.readyState == 'open')
      try {
        tx.dc.send(JSON.stringify({ t: 'p', i: t }));
      } catch {}
  }
  // canal direto mudo: deixa de contar com ele
  if (tx.dc && t - tx.dcVisto > 4000) tx.dc = null;
  const seg = Object.keys(tx.seg)
    .filter((k) => tx.seg[k])
    .join('');
  if (seg) txManda({ t: 'h', k: seg });
  if (!tx.on) txEstado('Sem internet no celular. Reconectando…', 1);
  else if (!tx.oi)
    txEstado(
      t - tx.t0 > 30000 ? 'A TV não respondeu. Pare e conecte de novo.' : 'Abrindo o jogo na TV…',
      t - tx.t0 > 30000,
    );
  else if (!tx.jogo) txEstado('Carregando na TV…');
  else if (t - tx.visto > 5000) txEstado('Sem resposta da TV…', 1);
  else txEstado(`Jogando em ${tx.tv}`);
}
// comando do controle: segue para a TV
function txCtl(k, on) {
  if (!!tx.seg[k] == !!on) return;
  tx.seg[k] = on ? 1 : 0;
  if (on && k == 'a') vib(8);
  txManda({ t: 'c', k, o: on ? 1 : 0 });
}
function txFim(aviso) {
  if (TX != tx) return;
  TX = null;
  clearInterval(tx.tic);
  if (tx.rele) {
    tx.rele.manda({ t: 'fim' });
    const r = tx.rele;
    setTimeout(() => r.fecha(), 300);
  }
  tx.rele = null;
  try {
    tx.pc && tx.pc.close();
  } catch {}
  tx.pc = tx.dc = null;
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
  txEstado('Guardando o progresso…');
  const antes = tx.salvou || 0;
  if (tx.rele && tx.on && tx.jogo) {
    tx.rele.manda({ t: 'pede' });
    for (let i = 0; i < 12 && (tx.salvou || 0) == antes; i++) await espera(120);
  }
  const ses = tx.ses;
  txFim('Jogo na TV encerrado. O progresso está salvo neste celular.');
  try {
    ses && ses.fim();
  } catch {}
}
$('cpara').onclick = txPara;

if (RXC) rxInicia();
