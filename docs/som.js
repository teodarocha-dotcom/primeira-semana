// Trilha original, toda de rock, tocada nota a nota com Web Audio.
'use strict';
const Som = (() => {
  let x,
    mg,
    mf,
    fq = 20000,
    fg,
    ds,
    cr,
    nz,
    rv,
    cur = '',
    nx = 0,
    st = 0,
    vol = 0.7,
    prox = 1,
    fxOn = true,
    mot,
    mg2,
    af,
    ag,
    ak = '',
    av = 0;
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  // mesa: seco + reverb + guitarra (distorção, caixa e duas pistas abertas no estéreo)
  function mesa(X) {
    x = X;
    mg = x.createGain();
    mg.gain.value = vol;
    const cp = x.createDynamicsCompressor();
    cp.threshold.value = -16;
    cp.ratio.value = 3.5;
    cp.attack.value = 0.006;
    cp.release.value = 0.18;
    // filtro da porta: do lado de fora do Queens, a banda chega abafada
    mf = x.createBiquadFilter();
    mf.type = 'lowpass';
    mf.Q.value = 0.5;
    mf.frequency.value = Math.min(fq, x.sampleRate / 2.1);
    mg.connect(mf).connect(cp).connect(x.destination);
    const n = (x.sampleRate * 1.7) | 0,
      ir = x.createBuffer(2, n, x.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const e = (1 - i / n) ** 3.2;
        lp += (Math.random() * 2 - 1 - lp) * (0.55 - (0.4 * i) / n);
        d[i] = lp * e;
      }
    }
    const cv = x.createConvolver();
    cv.buffer = ir;
    rv = x.createGain();
    rv.gain.value = 0.55;
    rv.connect(cv).connect(mg);
    const wc = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) {
      const a = i / 1024 - 1;
      wc[i] = Math.tanh(a * 7 + 0.12) - Math.tanh(0.12);
    }
    ds = [-1, 1].map((l) => {
      const w = x.createWaveShaper();
      w.curve = wc;
      w.oversample = '2x';
      const hp = x.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 85;
      const md = x.createBiquadFilter();
      md.type = 'peaking';
      md.frequency.value = l < 0 ? 700 : 950;
      md.gain.value = 4;
      md.Q.value = 0.8;
      const lp = x.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = l < 0 ? 3300 : 3900;
      lp.Q.value = 0.6;
      const g = x.createGain();
      g.gain.value = 0.15;
      const p = pan(l * 0.65);
      w.connect(hp).connect(md).connect(lp).connect(g).connect(p);
      p.connect(mg);
      const sd = x.createGain();
      sd.gain.value = 0.16;
      p.connect(sd).connect(rv);
      return w;
    });
    // segunda guitarra: quase limpa, só com uma mordida de válvula, para dedilhados e batidas
    const wl = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) wl[i] = Math.tanh((i / 1024 - 1) * 2.6);
    cr = [-1, 1].map((l) => {
      const w = x.createWaveShaper();
      w.curve = wl;
      w.oversample = '2x';
      const hp = x.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 110;
      const md = x.createBiquadFilter();
      md.type = 'peaking';
      md.frequency.value = l < 0 ? 1800 : 2400;
      md.gain.value = 3;
      md.Q.value = 0.9;
      const lp = x.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 5200;
      lp.Q.value = 0.5;
      const g = x.createGain();
      g.gain.value = 0.17;
      const p = pan(l * 0.5);
      w.connect(hp).connect(md).connect(lp).connect(g).connect(p);
      p.connect(mg);
      const sd = x.createGain();
      sd.gain.value = 0.3;
      p.connect(sd).connect(rv);
      return w;
    });
    nz = x.createBuffer(1, x.sampleRate * 0.5, x.sampleRate);
    const d = nz.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function pan(v) {
    if (!x.createStereoPanner) return x.createGain();
    const p = x.createStereoPanner();
    p.pan.value = v;
    return p;
  }
  function ctx() {
    if (!x) {
      mesa(new (window.AudioContext || webkitAudioContext)());
      fg = x.createGain();
      fg.gain.value = fxOn ? 1 : 0;
      fg.connect(x.destination);
      mot = x.createOscillator();
      mot.type = 'triangle';
      mg2 = x.createGain();
      mg2.gain.value = 0;
      mot.connect(mg2).connect(fg);
      mot.start();
      // som de ambiente: ruído filtrado que vira mar, vento ou o chiado do fogão
      const nb = x.createBuffer(1, x.sampleRate * 3, x.sampleRate),
        nd = nb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      const as = x.createBufferSource();
      as.buffer = nb;
      as.loop = true;
      af = x.createBiquadFilter();
      af.type = 'lowpass';
      af.frequency.value = 600;
      ag = x.createGain();
      ag.gain.value = 0;
      as.connect(af).connect(ag).connect(fg);
      as.start();
      setInterval(tick, 50);
      // os tambores ficam prontos aos poucos, antes de alguém precisar deles
      ['k', 's', 'h', 'c', 'o'].forEach((k, i) =>
        [0, 1, 2].forEach((n) => {
          if (k != 'c' || n < 2) setTimeout(() => amostra(k + '#' + n, ...TAMBOR[k]), 400 + (i * 3 + n) * 160);
        }),
      );
    }
    if (x.state != 'running') x.resume();
    return x;
  }
  function env(t, d, v, out, send = 0, at = 0.008) {
    const g = x.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + at);
    g.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(d, at + 0.02));
    g.connect(out || mg);
    if (send) {
      const q = x.createGain();
      q.gain.value = send;
      g.connect(q).connect(rv);
    }
    return g;
  }
  function osc(ty, f, t, d, g, f2, det = 0) {
    const o = x.createOscillator();
    o.type = ty;
    o.frequency.setValueAtTime(f, t);
    o.detune.value = det;
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    o.connect(g);
    o.start(t);
    o.stop(t + d + 0.03);
    return o;
  }
  function rui(t, d, v, ty, fq, q = 0.7, send = 0, out = 0) {
    const s = x.createBufferSource(),
      f = x.createBiquadFilter();
    s.buffer = nz;
    f.type = ty;
    f.frequency.value = fq;
    f.Q.value = q;
    s.connect(f).connect(env(t, d, v, out, send, 0.002));
    s.start(t, Math.random() * 0.2);
    s.stop(t + d + 0.02);
  }
  /* ---------- corda e tambor calculados ----------
     Cada nota de corda é a física de uma corda solta no computador: um puxão que vai e volta perdendo o agudo antes
     do grave. Cada tambor é a pele, a madeira e o ar somados. Calcula uma vez, guarda e toca como se fosse gravação. */
  const AMO = new Map();
  function amostra(id, sr, seg, faz) {
    let b = AMO.get(id);
    if (!b) {
      b = x.createBuffer(1, (sr * seg) | 0, sr);
      const a = b.getChannelData(0);
      faz(a, sr);
      let p = 1e-6;
      for (let i = 0; i < a.length; i++) p = Math.max(p, Math.abs(a[i]));
      for (let i = 0; i < a.length; i++) a[i] /= p;
      // o fim da gravação morre em silêncio, sem estalo
      const n = Math.min(a.length, (sr * 0.03) | 0);
      for (let i = 0; i < n; i++) a[a.length - 1 - i] *= i / n;
      if (AMO.size > 260) AMO.delete(AMO.keys().next().value);
      AMO.set(id, b);
    }
    return b;
  }
  // t: quanto soa (s); s: abafamento; b: brilho do puxão; p: onde a palheta pega; c: onde o captador ouve; seg: duração
  const CORDA = {
      gt: { t: 7, s: 0.16, b: 0.75, p: 0.12, c: 0.1, seg: 2.6 },
      pm: { t: 0.34, s: 0.42, b: 0.6, p: 0.1, c: 0.1, seg: 0.5 },
      cg: { t: 4.6, s: 0.22, b: 0.8, p: 0.19, c: 0.22, seg: 2.6 },
      ac: { t: 3, s: 0.26, b: 0.9, p: 0.21, c: 0, seg: 2.4, caixa: 1 },
      bs: { t: 5, s: 0.42, b: 0.5, p: 0.14, c: 0.13, seg: 2.2 },
    },
    SR = 22050;
  const corda = (tp, m, v = 0) =>
    amostra(`${tp}${m}|${v}`, SR, CORDA[tp].seg, (a, sr) => {
      const q = CORDA[tp],
        f = hz(m),
        P = sr / f,
        // corda fina morre mais depressa que corda grossa
        t60 = q.t * Math.min(1.25, Math.sqrt(110 / f)),
        g = 10 ** (-3 / (f * t60)),
        L = P - q.s, // o filtro do abafamento já atrasa um tanto
        N0 = Math.ceil(P),
        e = new Float32Array(N0 * 2 + 4);
      let lp = 0,
        md = 0;
      for (let i = 0; i < N0; i++) {
        lp += (Math.random() * 2 - 1 - lp) * q.b;
        e[i] = lp;
        md += lp / N0;
      }
      const pp = Math.max(1, Math.round(P * q.p));
      for (let i = N0 - 1; i >= 0; i--) e[i] -= md;
      for (let i = N0 + pp - 1; i >= pp; i--) e[i] -= e[i - pp];
      let ant = 0;
      for (let i = 0; i < a.length; i++) {
        let r = i < e.length ? e[i] : 0;
        const z = i - L;
        if (z >= 1) {
          // lê entre duas amostras, para a nota sair afinada
          const k = z | 0,
            u = z - k,
            y0 = a[k - 1] || 0,
            y1 = a[k],
            y2 = a[k + 1],
            y3 = a[k + 2],
            v0 =
              (-u * (u - 1) * (u - 2) * y0) / 6 +
              ((u + 1) * (u - 1) * (u - 2) * y1) / 2 -
              ((u + 1) * u * (u - 2) * y2) / 2 +
              ((u + 1) * u * (u - 1) * y3) / 6,
            w = v0 * (1 - q.s) + ant * q.s;
          ant = v0;
          r += g * w;
        }
        a[i] = r;
      }
      if (q.c) {
        const c = Math.max(1, Math.round(P * q.c));
        for (let i = a.length - 1; i >= c; i--) a[i] -= a[i - c] * 0.85;
      }
      if (q.caixa) {
        // o corpo do violão: três ressonâncias da madeira
        const o = a.slice();
        for (const [fr, qq, vv] of [
          [104, 9, 0.5],
          [212, 12, 0.42],
          [405, 14, 0.24],
        ]) {
          const w = (2 * Math.PI * fr) / sr,
            r0 = 1 - w / qq / 2,
            c1 = 2 * r0 * Math.cos(w),
            c2 = -r0 * r0,
            k = (1 - r0) * 2 * vv;
          let y1 = 0,
            y2 = 0;
          for (let i = 0; i < a.length; i++) {
            const y = k * o[i] + c1 * y1 + c2 * y2;
            y2 = y1;
            y1 = y;
            a[i] += y * 6;
          }
        }
      }
    });
  // toca uma corda: d é quanto a mão deixa soar; vib, o vibrato do dedo; sobe, a nota chega de baixo
  function dedo(tp, m, t, d, v, out, { det = 0, send = 0, vr = 0, vib = 0, sobe = 0, solta = 0.05 } = {}) {
    const s = x.createBufferSource(),
      g = x.createGain(),
      r = 2 ** (det / 1200),
      fim = t + Math.max(0.03, d);
    s.buffer = corda(tp, m, vr);
    s.playbackRate.setValueAtTime(sobe ? r * 2 ** (-sobe / 12) : r, t);
    if (sobe) s.playbackRate.linearRampToValueAtTime(r, t + 0.07);
    g.gain.setValueAtTime(v, t);
    g.gain.setValueAtTime(v, fim);
    g.gain.setTargetAtTime(0, fim, solta / 3);
    s.connect(g).connect(out || mg);
    if (send) {
      const q = x.createGain();
      q.gain.value = send;
      g.connect(q).connect(rv);
    }
    if (vib) {
      const l = x.createOscillator(),
        lg = x.createGain();
      l.frequency.value = 5.4 + Math.random() * 0.5;
      lg.gain.setValueAtTime(0, t);
      lg.gain.setValueAtTime(0, t + Math.min(0.16, d * 0.3));
      lg.gain.linearRampToValueAtTime(vib * r, t + Math.min(0.55, d * 0.8));
      l.connect(lg).connect(s.playbackRate);
      l.start(t);
      l.stop(fim + solta * 2);
    }
    s.start(t);
    s.stop(fim + solta * 2.4);
    return g;
  }
  // corta o grave de uma amostra, duas passadas
  const seco = (a, sr, fc, n = 2) => {
    const k = Math.exp((-2 * Math.PI * fc) / sr);
    for (let j = 0; j < n; j++) {
      let y = 0,
        p = 0;
      for (let i = 0; i < a.length; i++) {
        y = k * (y + a[i] - p);
        p = a[i];
        a[i] = y;
      }
    }
  };
  const TAMBOR = {
    k: [
      44100,
      0.42,
      (a, sr) => {
        let f = 0,
          lp = 0;
        for (let i = 0; i < a.length; i++) {
          const t = i / sr;
          f += (57 + 80 * Math.exp(-t * 32) + 460 * Math.exp(-t * 210)) / sr;
          lp += (Math.random() * 2 - 1 - lp) * 0.4;
          a[i] = Math.tanh(1.7 * Math.sin(2 * Math.PI * f) * Math.exp(-t * 14)) + lp * Math.exp(-t * 200) * 1.1;
        }
      },
    ],
    s: [
      44100,
      0.36,
      (a, sr) => {
        const r = new Float32Array(a.length);
        for (let i = 0; i < a.length; i++) r[i] = Math.random() * 2 - 1;
        seco(r, sr, 1300, 2);
        let lp = 0;
        for (let i = 0; i < a.length; i++) {
          const t = i / sr;
          lp += (r[i] - lp) * 0.7;
          const pele =
            Math.sin(2 * Math.PI * (186 * t + 1.1 * (1 - Math.exp(-t * 60)))) * Math.exp(-t * 21) * 0.75 +
            Math.sin(2 * Math.PI * 333 * t) * Math.exp(-t * 31) * 0.4 +
            Math.sin(2 * Math.PI * 487 * t) * Math.exp(-t * 44) * 0.18;
          a[i] = Math.tanh(1.5 * (pele + lp * (0.85 * Math.exp(-t * 17) + 0.9 * Math.exp(-t * 120))));
        }
      },
    ],
    h: [44100, 0.12, (a, sr) => metal(a, sr, 58, 7000)],
    o: [44100, 0.6, (a, sr) => metal(a, sr, 7.5, 6000)],
    // prato de ataque: dezenas de vozes desencontradas, com o agudo morrendo antes
    c: [
      44100,
      2.4,
      (a, sr) => {
        for (let j = 0; j < 40; j++) {
          const f = 420 * 2 ** (Math.random() * 4.6),
            k = 2 * Math.cos((2 * Math.PI * f) / sr),
            dc = Math.exp(-(1.1 + f / 3400) / sr),
            v = 0.5 + Math.random() * 0.5;
          let y1 = Math.sin(Math.random() * 6) * v,
            y2 = Math.sin(Math.random() * 6) * v;
          for (let i = 0; i < a.length; i++) {
            const y = (k * y1 - y2 * dc) * dc;
            y2 = y1;
            y1 = y;
            a[i] += y * 0.05;
          }
        }
        const r = new Float32Array(a.length);
        for (let i = 0; i < r.length; i++) r[i] = Math.random() * 2 - 1;
        seco(r, sr, 3800, 2);
        for (let i = 0; i < a.length; i++) {
          const t = i / sr;
          a[i] = a[i] * Math.min(1, t * 90) + r[i] * (0.8 * Math.exp(-t * 26) + 0.42 * Math.exp(-t * 2.6));
        }
        seco(a, sr, 500, 1);
      },
    ],
  };
  function metal(a, sr, cai, fc) {
    for (const f of [205.3, 304.4, 369.6, 522.7, 540, 800])
      for (let i = 0; i < a.length; i++) a[i] += ((i * f * 2.13) / sr) % 1 < 0.5 ? 0.3 : -0.3;
    for (let i = 0; i < a.length; i++) a[i] += (Math.random() * 2 - 1) * 0.9;
    seco(a, sr, fc, 3);
    for (let i = 0; i < a.length; i++) a[i] *= Math.exp((-i / sr) * cai);
  }
  // uma pancada: nunca duas iguais, porque muda a gravação, a força e um fio da afinação
  function pancada(k, t, v, { send = 0, lado = 0, lp = 0 } = {}) {
    const n = k == 'c' ? 2 : 3,
      s = x.createBufferSource(),
      g = x.createGain();
    s.buffer = amostra(k + '#' + ((Math.random() * n) | 0), ...TAMBOR[k]);
    s.playbackRate.value = 0.985 + Math.random() * 0.03;
    g.gain.value = v;
    let o = s;
    if (lp) {
      const f = x.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = lp;
      o = s.connect(f);
    }
    o.connect(g);
    if (lado) {
      const p = pan(lado);
      g.connect(p).connect(mg);
    } else g.connect(mg);
    if (send) {
      const q = x.createGain();
      q.gain.value = send;
      g.connect(q).connect(rv);
    }
    s.start(t);
  }
  const hu = () => 0.86 + Math.random() * 0.28;
  const V = {
    // piano elétrico: fundamental, sino curto e leve trêmulo
    ep(m, t, d, v) {
      v *= hu();
      const p = pan((((m * 7) % 9) - 4) / 12);
      p.connect(mg);
      const g = env(t, d, v * 0.15, p, 0.35);
      osc('sine', hz(m), t, d, g);
      osc('sine', hz(m), t, d, g, 0, 5);
      const h = env(t, Math.min(0.5, d * 0.4), v * 0.035, p, 0.3);
      osc('sine', hz(m) * 4, t, 0.5, h);
      osc('triangle', hz(m + 12), t, 0.5, h);
    },
    // violão: corda dedilhada, com a caixa de madeira por trás
    ac(m, t, d, v) {
      v *= hu();
      const p = pan((((m * 5) % 9) - 4) / 11);
      p.connect(mg);
      dedo('ac', m, t, d, v * 0.2, p, { send: 0.28, vr: (Math.random() * 2) | 0, solta: 0.12 });
    },
    // guitarra limpa: nota palhetada
    cg(m, t, d, v) {
      v *= hu();
      dedo('cg', m, t, d, v * 0.72, cr[m % 2], { vr: (Math.random() * 2) | 0, solta: 0.09 });
    },
    // abafada com a mão: tônica e quinta, curtinha e grave
    pm(m, t, d, v) {
      ds.forEach((w, i) => {
        const a = t + Math.random() * 0.006;
        for (const k of [0, 7])
          dedo('pm', m + k, a + k * 0.0004, d * 1.15, v * 0.62 * hu(), w, { det: i ? 4 : -4, vr: i, solta: 0.03 });
      });
    },
    // duas cordas do blues: tônica com a quinta, a sexta ou a sétima
    bg(m, iv, t, d, v) {
      cr.forEach((w, i) => {
        for (const k of [0, iv])
          dedo('gt', m + k, t + Math.random() * 0.006, d, v * 0.6 * hu(), w, { det: i ? 4 : -4, vr: i });
      });
    },
    // guitarra base: quinta e oitava, gravada duas vezes, uma de cada lado
    gt(m, t, d, v) {
      ds.forEach((w, i) => {
        const a = t + (i ? 0.004 + 0.009 * Math.random() : 0),
          q = v * 0.44 * hu();
        [0, 7, 12].forEach((k, j) =>
          dedo('gt', m + k, a + j * 0.0045, d, q, w, { det: (i ? 5 : -4) + Math.random() * 3, vr: i, solta: 0.07 }),
        );
      });
    },
    // solo: a nota chega de baixo, sustenta e ganha vibrato
    ld(m, t, d, v) {
      d *= 1.25;
      const sobe = Math.random() < 0.3 ? 1 : 0.12;
      dedo('gt', m, t, d, v * 0.86, ds[1], { vib: 0.0085, sobe, vr: 1, solta: 0.09, send: 0.02 });
      dedo('gt', m, t + 0.012, d, v * 0.46, ds[0], { vib: 0.007, sobe, vr: 0, solta: 0.09 });
    },
    pd(m, t, d, v) {
      const g = x.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v * 0.04, t + d * 0.4);
      g.gain.linearRampToValueAtTime(0.0001, t + d);
      g.connect(mg);
      g.connect(rv);
      osc('triangle', hz(m), t, d, g, 0, -6);
      osc('triangle', hz(m), t, d, g, 0, 7);
    },
    // baixo: corda grossa tocada com o dedo, com um tanto de fundamental para o peito
    bs(m, t, d, v) {
      v *= 0.94 + Math.random() * 0.12;
      const f = x.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 1900;
      f.connect(mg);
      dedo('bs', m, t + Math.random() * 0.004, d, v * 0.23, f, { vr: (Math.random() * 2) | 0, solta: 0.06 });
      osc('sine', hz(m), t, d, env(t, d, v * 0.035));
    },
  };
  // riff: uma corda só, grave e distorcida
  V.rf = (m, t, d, v) => {
    ds.forEach((w, i) => {
      const a = t + Math.random() * 0.005;
      for (const k of [0, 12])
        dedo('gt', m + k, a, d, v * (k ? 0.36 : 0.62) * hu(), w, { det: i ? 5 : -5, vr: i, solta: 0.05 });
    });
  };
  // coro da plateia: várias vozes desafinadas em “ô”, no fundo da mistura
  V.co = (m, t, d, v) => {
    const s = x.createGain(),
      g = env(t, d + 0.12, v * 0.5, 0, 0.5, 0.06);
    for (const [f, q, a] of [
      [480, 4, 1],
      [840, 6, 0.55],
      [2400, 7, 0.09],
    ]) {
      const b = x.createBiquadFilter(),
        k = x.createGain();
      b.type = 'bandpass';
      b.frequency.value = f;
      b.Q.value = q;
      k.gain.value = a;
      s.connect(b).connect(k).connect(g);
    }
    for (const [o, dt, a] of [
      [0, -14, 0.2],
      [0, 3, 0.22],
      [0, 17, 0.2],
      [12, -9, 0.1],
      [12, 11, 0.1],
    ]) {
      const k = x.createGain();
      k.gain.value = a;
      k.connect(s);
      osc('sawtooth', hz(m + o), t + Math.random() * 0.035, d + 0.1, k, 0, dt + Math.random() * 8 - 4);
    }
  };
  const D = {
    // palma da plateia no contratempo: muita mão junta, nenhuma no mesmo instante
    p(t, v) {
      for (let i = 0; i < 7; i++)
        rui(t + Math.random() * 0.028, 0.03, 0.07 * v, 'bandpass', 1100 + Math.random() * 900, 1.1, 0.25);
    },
    // baqueta contra baqueta, na contagem
    b(t, v) {
      rui(t, 0.03, 0.22 * v, 'bandpass', 2100, 3, 0.3);
      osc('triangle', 1250, t, 0.04, env(t, 0.04, 0.08 * v, 0, 0.2, 0.001));
    },
    k: (t, v) => pancada('k', t, 0.46 * v, { send: 0.03 }),
    s(t, v) {
      // de leve, a caixa também soa mais escura
      v *= hu();
      pancada('s', t, 0.4 * v, { send: 0.2, lp: v < 0.6 ? 5200 : 0 });
    },
    h: (t, v) => pancada('h', t, 0.24 * v * hu(), { lado: 0.28 }),
    // chimbal aberto
    o: (t, v) => pancada('o', t, 0.16 * v, { lado: 0.28, send: 0.12 }),
    // prato de ataque, na entrada de cada parte
    c: (t, v) => pancada('c', t, 0.28 * v, { lado: -0.3, send: 0.16 }),
  };
  const PM = [0, 3, 5, 7, 10, 12, 15, 17],
    PJ = [0, 2, 4, 7, 9, 12, 14, 16];
  // b: andamento, c: acordes por compasso, i/s: instrumento e desenho, ba: baixo, dr: bateria, l: melodia
  const TR = {
    // Os lugares: cada um com seu jeito de rock. A é a estrofe, B é o refrão, e `f` dá a ordem das partes.
    casa: {
      n: 'Fim de tarde',
      b: 76,
      f: 'ABAB',
      c: [
        [57, 60, 64, 69],
        [53, 57, 60, 65],
        [48, 55, 60, 64],
        [55, 59, 62, 67],
      ],
      A: {
        g: [['cg', '0.1.2.3.2.1.2.1.']],
        ba: 'x.........x.....',
        dr: { k: 'x.........x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.42,
      },
      B: {
        g: [
          ['cg', '0.1.2.3.2.1.2.1.'],
          ['gt', 'x.........x.....', 0.55],
        ],
        ba: 'x.x.x.x.x.x.x.x.',
        dr: { k: 'x.....x.x.......', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.6,
        l: 1,
        cr: 1,
        vira: 1,
      },
      l: { i: 'ld', r: 69, p: PM, v: 0.5, s: '....3...2...1...................4...3.1...0.....................' },
    },
    rua: {
      n: 'Calçada',
      b: 112,
      f: 'ABAB',
      c: [
        [50, 54, 57, 62],
        [55, 59, 62, 67],
        [59, 62, 66, 71],
        [57, 61, 64, 69],
      ],
      A: {
        g: [['pm', 'x.x.x.x.x.x.X.x.']],
        ba: 'x.x.x.x.x.x.x.x.',
        dr: { k: 'x.....x.x.......', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.62,
        vira: 1,
      },
      B: {
        g: [['gt', 'x..x..x...x.x...', 0.75]],
        ba: 'x..x..x.x..x..x.',
        dr: { k: 'x..x....x..x....', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.7,
        l: 1,
        cr: 1,
        vira: 1,
      },
      l: { i: 'ld', r: 74, p: PJ, v: 0.55, s: '4..3..2.........1..2..4.........5..4..2.....1...0...............' },
    },
    caps: {
      n: 'Portas abertas',
      b: 100,
      f: 'ABAB',
      c: [
        [48, 55, 60, 64],
        [57, 60, 64, 69],
        [53, 57, 60, 65],
        [55, 59, 62, 67],
      ],
      A: {
        g: [['sm', 'd...d.u...u.d.u.']],
        ba: 'x.....x.x.....x.',
        dr: { k: 'x......xx.......', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.5,
      },
      B: {
        g: [
          ['sm', 'd.d.d.u.d.u.d.u.'],
          ['gt', 'x...............', 0.45],
        ],
        ba: 'x.x.x.x.x.x.x.x.',
        dr: { k: 'x......xx.x.....', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.58,
        l: 1,
        cr: 1,
        vira: 1,
      },
      l: { i: 'lc', r: 72, p: PJ, v: 0.7, s: '2...3...4...3...........1.2.....3...2...1.......0...............' },
    },
    cafe: {
      n: 'Xícara verde',
      b: 92,
      sh: 1,
      f: 'ABAB',
      c: [
        [52, 56, 59, 62],
        [57, 61, 64, 67],
        [52, 56, 59, 62],
        [59, 63, 66, 69],
      ],
      A: {
        g: [['bg', '5.5.6.6.5.5.6.6.']],
        ba: '0...2...3...2...',
        dr: { k: 'x.......x.......', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.45,
      },
      B: {
        g: [['bg', '5.5.6.6.7.7.6.6.']],
        ba: '0...1...2...3...',
        dr: { k: 'x.......x.x.....', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.5,
        l: 1,
        vira: 1,
      },
      l: { i: 'lc', r: 64, p: PM, v: 0.75, s: '..4...3.2...1.......0...2.......3...4...5...4.......2...1.......' },
    },
    padaria: {
      n: 'Pão das sete',
      b: 132,
      f: 'ABAB',
      c: [
        [55, 59, 62, 67],
        [52, 55, 59, 64],
        [48, 55, 60, 64],
        [50, 57, 62, 66],
      ],
      A: {
        g: [['cg', '0.2.1.2.0.3.1.2.']],
        ba: '0...2...0...2...',
        dr: { k: 'x.......x.......', s: '....X.......X...', h: 'x.xxx.xxx.xxx.xx' },
        dv: 0.42,
      },
      B: {
        g: [
          ['cg', '0.2.1.2.0.3.1.2.'],
          ['gt', '....x.......x...', 0.5],
        ],
        ba: '0...1...2...3...',
        dr: { k: 'x...x...x...x...', s: '....X.......X..x', h: 'x.xxx.xxx.xxx.xx' },
        dv: 0.5,
        l: 1,
        vira: 1,
      },
      l: {
        i: 'lc',
        r: 79,
        p: [-5, -2, 0, 2, 4, 5, 7, 9],
        v: 0.7,
        s: '..2.4.5.6.5.4.3...1.4.3.2.......2.3.4.6.7.6.4.2.3.1.0.2.........',
      },
    },
    parque: {
      n: 'Beira do lago',
      b: 84,
      f: 'ABAB',
      c: [
        [55, 59, 62, 67],
        [50, 54, 57, 62],
        [52, 55, 59, 64],
        [48, 52, 55, 60],
      ],
      A: {
        g: [['sa', 'd.....d.u...d.u.']],
        ba: 'x.......x.......',
        dr: { k: 'x.........x.....', s: '........x.......', h: '..x...x...x...x.' },
        dv: 0.36,
      },
      B: {
        g: [
          ['sa', 'd...d.u.d...d.u.'],
          ['cg', '0...2...3...2...', 0.8],
        ],
        ba: 'x.....x.x.....x.',
        dr: { k: 'x.........x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
        dv: 0.42,
        l: 1,
      },
      l: { i: 'lc', r: 79, p: PJ, v: 0.7, s: '2.......1...0...........1.......2.......4...3.......2...........' },
    },
    sonho: {
      n: 'Sonho',
      b: 66,
      f: 'ABAB',
      c: [
        [50, 57, 62, 65],
        [46, 53, 58, 62],
        [53, 57, 60, 65],
        [48, 55, 60, 64],
      ],
      A: {
        g: [
          ['cg', '0.1.2.3.2.1.3.2.', 0.8],
          ['pd', 'x...............'],
        ],
        ba: 'x...............',
        dr: { k: 'x...............', h: '....x.......x...' },
        dv: 0.3,
      },
      B: {
        g: [
          ['cg', '0.1.2.3.2.1.3.2.', 0.8],
          ['pd', 'x...............'],
          ['gt', 'x...............', 0.35],
        ],
        ba: 'x.......x.......',
        dr: { k: 'x.........x.....', s: '........x.......', h: '....x.......x...' },
        dv: 0.36,
        l: 1,
      },
      l: { i: 'ld', r: 74, p: PM, v: 0.42, s: '....0.......3...........2.......4.......3.......1...............' },
    },
    r1: {
      n: 'Motor quieto',
      b: 138,
      rk: 1,
      c: [[40], [43], [45], [43]],
      i: 'gt',
      s: '0..00.0...0.0...',
      ba: 'x.x.x.x.x.x.x.x.',
      dr: { k: 'x..x..x.x..x....', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.' },
      dv: 1,
      l: { i: 'ld', r: 64, p: PM, s: '................................4...3.2.1.......3.2.1.0.........' },
    },
    r2: {
      n: 'Porão 77',
      b: 172,
      rk: 1,
      c: [[45], [50], [52], [50]],
      i: 'gt',
      s: '0.0.0.0.0.0.0.0.',
      ba: 'x.x.x.x.x.x.x.x.',
      dr: { k: 'x.....x.x.....x.', s: '....x.......x...', h: 'x...x...x...x...' },
      dv: 1,
      l: { i: 'ld', r: 69, p: PM, s: '................5..4..3.4.......................3..2..1.0.......' },
    },
    r3: {
      n: 'Estrada azul',
      b: 112,
      rk: 1,
      c: [[45], [45], [50], [43]],
      i: 'gt',
      s: '0..0....0.0..0..',
      ba: 'x..x..x.x..x..x.',
      dr: { k: 'x.....x...x.....', s: '....x.......x...', h: 'x..xx..xx..xx..x' },
      dv: 1,
      l: { i: 'ld', r: 69, p: PM, s: '0...1.2.3.......4...3...2.......5.....4.3.......2...1...0.......' },
    },
    r4: {
      n: 'Trovão de garagem',
      b: 96,
      rk: 1,
      c: [[40], [40], [46], [45]],
      i: 'gt',
      s: '0.....0.0...0...',
      ba: 'x.....x.x...x...',
      dr: { k: 'x.....x.x.......', s: '........x.......', h: 'x...x...x...x...' },
      dv: 1.1,
      l: { i: 'ld', r: 64, p: PM, s: '........3...4...........3.......5...4...3.......1...0...........' },
    },
  };
  // faixas em partes (estrofe e refrão): guitarras em camadas, baixo que anda e bateria com viradas
  function parte(t) {
    const s16 = 60 / t.b / 4,
      s = st % 16,
      c = t.c[(st >> 4) % t.c.length],
      p = t[t.f[(st >> 6) % t.f.length]],
      // no shuffle, a segunda colcheia de cada tempo atrasa
      at = nx + (t.sh ? (s % 4 == 2 ? s16 * 0.66 : s % 2 ? s16 * 0.33 : 0) : 0),
      raiz = 40 + ((c[0] - 40) % 12),
      menor = c[1] - c[0] == 3;
    for (const k in p.dr) {
      const h = p.dr[k][s];
      if (h == 'x' || h == 'X')
        D[k](at + Math.random() * 0.004, p.dv * (h == 'X' ? 1.25 : k == 'h' && s % 4 ? 0.7 : 1));
    }
    if (p.vira && (st >> 4) % 4 == 3 && s > 11) D.s(at, p.dv * (0.5 + s * 0.03));
    if (p.cr && st % 64 == 0) D.c(at, 0.85);
    const b = p.ba[s];
    if (b && b != '.')
      V.bs(
        36 + ((c[0] - 36) % 12) + (b == 'x' ? 0 : (menor ? [0, 3, 7, 10, 12] : [0, 4, 7, 9, 10])[b]),
        at,
        s16 * 3,
        0.7,
      );
    for (const [i, ds2, v = 1] of p.g) {
      const h = ds2[s];
      if (!h || h == '.') continue;
      let n = 1;
      while (n < 16 && ds2[(s + n) % 16] == '.') n++;
      if (i == 'cg' || i == 'ac') V[i](c[h], at, s16 * 6, v * (s ? 0.8 : 1));
      else if (i == 'sm' || i == 'sa')
        (h == 'u' ? [...c].reverse() : c).forEach((m, j) =>
          V[i == 'sm' ? 'cg' : 'ac'](m, at + j * 0.013, s16 * 5, v * (h == 'u' ? 0.5 : 0.72)),
        );
      else if (i == 'pm') V.pm(raiz, at, s16 * 0.95, v * (h == 'X' ? 1.25 : 0.9));
      else if (i == 'gt') V.gt(raiz, at, s16 * n * 0.95, v);
      else if (i == 'bg') V.bg(raiz, { 5: 7, 6: 9, 7: 10 }[h], at, s16 * 1.8, v);
      else if (i == 'pd') for (const m of c) V.pd(m, at, s16 * 17, v);
    }
    const l = t.l.s[st % 64];
    if (p.l && l != '.') {
      const m = t.l.r + t.l.p[l];
      t.l.i == 'ld' ? V.ld(m, at, s16 * 4, t.l.v) : V.cg(m, at, s16 * 7, t.l.v * 1.5);
    }
    st++;
    nx += s16;
  }
  function passo(t) {
    if (t.f) return parte(t);
    const s16 = 60 / t.b / 4,
      s = st % 16,
      bar = (st >> 4) % t.c.length,
      c = t.c[bar],
      sw = t.rk || s % 2 == 0 ? 0 : s16 * 0.14,
      at = nx + sw,
      sec = (st >> 6) % 4,
      solo = !t.rk || sec % 2 == 1,
      vira = t.rk && (st >> 4) % 4 == 3;
    for (const k in t.dr) if (t.dr[k][s] == 'x') D[k](at + Math.random() * 0.004, t.dv * (k == 'h' && s % 4 ? 0.7 : 1));
    if (vira && s > 11 && t.dv) D.s(at, t.dv * (0.5 + s * 0.03));
    if (t.rk && s == 0 && st % 64 == 0) D.c(at, 1);
    if (t.ba[s] == 'x') V.bs((t.rk ? c[0] : c[0] - 12) + (s == 14 && !t.rk ? 7 : 0), at, s16 * 3, t.rk ? 0.68 : 0.8);
    const q = t.s[s];
    if (q != '.' && c[q] != null)
      V[t.i](c[q], at, t.rk ? s16 * (t.s[(s + 1) % 16] == '.' ? 3.4 : 1.7) : s16 * 8, s ? 0.8 : 1);
    if (t.pad && !s) for (const m of c) V.pd(m, at, s16 * 17, 1);
    const l = t.l.s[st % 64];
    if (solo && l != '.' && (t.rk || sec != 2)) V[t.l.i](t.l.r + t.l.p[l], at, s16 * (t.rk ? 4 : 7), 0.75);
    st++;
    nx += s16;
  }
  /* ---------- show ao vivo ----------
     Uma banda toca o repertório inteiro, na ordem, com contagem, começo, meio, fim e palmas. O palco do Queens
     lê o que está soando agora (bumbo, caixa, nota, parte da música) e mexe a banda junto. */
  const AV = {};
  let alvo = '', // o conjunto que está no palco
    fila = [], // o que já foi marcado para soar e ainda não chegou a hora
    PAL = { k: -9, s: -9, h: -9, b: -9, o: -9, n: -9, c: -9, l: -9, no: 0, f: 0, fase: 'palmas', mu: null, t: 0 },
    mudo = 0;
  const estado = (k) => (AV[k] = AV[k] || { i: 0, fase: 'conta', s: 0, p: 0, pede: 0 }),
    SEMI = '0123456789abc',
    SOLTA = { y: -2, z: -1 },
    TERCA = { m: 3, M: 4, 7: 4 };
  // um compasso cifrado: [raiz da guitarra, tipo]
  const cifra = (a) => [parseInt(a.slice(0, -1)), a.slice(-1)];
  const acorde = ([r, q]) => {
    const l = [r, r + 7, r + 12, r + 12 + TERCA[q], r + 19, r + 24];
    if (q == '7') l[1] = r + 10;
    return l;
  };
  // quantas semicolcheias a nota dura: ela mesma mais os traços que vêm depois
  const dura = (s, i) => {
    let n = 1;
    while (n < 32 && s[(i + n) % s.length] == '-') n++;
    return n;
  };
  function toca(t, e, at0, s16) {
    const p = t[t.ord[e.p]],
      nc = p.c.length,
      i = e.s,
      s = i % 16,
      [r, q] = cifra(p.c[(i >> 4) % nc]),
      // no shuffle, a segunda colcheia de cada tempo atrasa
      at = at0 + (t.sh ? (s % 4 == 2 ? s16 * 0.66 : s % 2 ? s16 * 0.33 : 0) : 0),
      marca = (k, no) => fila.push([at, k, no]),
      voz = !mudo;
    for (const k in p.dr) {
      const h = p.dr[k][i % p.dr[k].length];
      if (h != 'x' && h != 'X') continue;
      marca(k == 'p' ? 'c' : k);
      if (!voz) continue;
      const v = h == 'X' ? 1.15 : k == 'h' && s % 4 ? 0.7 : 1;
      if (h == 'X' && k == 'h') D.o(at, 0.8);
      else D[k](at + Math.random() * 0.005, v);
    }
    // virada na caixa antes de mudar de parte, e prato na entrada
    const ult = i >= (nc - 1) * 16;
    if (ult && s > 10 && 'AS'.includes(t.ord[e.p])) {
      marca('s');
      if (voz) D.s(at, 0.45 + s * 0.035);
    }
    if (!i && t.ord[e.p] != 'I') {
      marca('o');
      if (voz) D.c(at, 1);
    }
    const b = p.ba && p.ba[i % p.ba.length];
    if (voz && b && b != '.' && b != '-')
      V.bs(36 + ((r - 36) % 12) + (b == 'x' ? 0 : SEMI.indexOf(b)), at, s16 * dura(p.ba, i % p.ba.length) * 1.25, 0.78);
    if (p.rf) {
      const d = p.rf[0],
        h = d[i % d.length];
      if (h != '.' && h != '-') {
        const m = 40 + (SOLTA[h] ?? SEMI.indexOf(h)),
          n = dura(d, i % d.length);
        marca('n', m);
        if (voz) {
          V.rf(m, at, s16 * n * 0.95, p.rf[1]);
          V.bs(m, at, s16 * n, 0.85);
        }
      }
    }
    for (const [i2, d, v = 1] of p.g || []) {
      const j = i % d.length,
        h = d[j];
      if (h == '.' || h == '-') continue;
      marca('n', r);
      if (!voz) continue;
      const n = dura(d, j);
      if (i2 == 'gt') V.gt(r, at, s16 * n * 0.96, v);
      else if (i2 == 'pm') V.pm(r, at, s16 * 0.95, v * (h == 'X' ? 1.25 : 0.88));
      else if (i2 == 'bg') V.bg(r, { 5: 7, 6: 9, 7: 10 }[h], at, s16 * 1.8, v);
      else if (i2 == 'cg') V.cg(acorde([r, q])[h], at, s16 * 6, v * (s ? 0.82 : 1));
      else if (i2 == 'sm') {
        const c = acorde([r, q]).slice(1);
        (h == 'u' ? c.reverse() : c).forEach((m, k) => V.cg(m, at + k * 0.012, s16 * 2.2, v * (h == 'u' ? 0.42 : 0.6)));
      }
    }
    for (const [l, k] of [
      [p.l, 'l'],
      [p.co, 'c'],
    ]) {
      if (!l) continue;
      const j = i % l.s.length,
        h = l.s[j];
      if (h == '.' || h == '-') continue;
      const m = l.r + l.p[SEMI.indexOf(h)],
        n = dura(l.s, j);
      marca(k, m);
      if (!voz) continue;
      if (k == 'c') V.co(m, at, s16 * n, 0.85);
      else if (l.i == 'ld') V.ld(m, at, s16 * n * 0.86, l.v);
      else V.cg(m, at, s16 * Math.max(n, 3) * 1.5, l.v * 1.45);
    }
  }
  // um grito, um assobio ou um punhado de palmas da plateia
  function plateia(at, v) {
    const r = Math.random();
    for (let i = 0; i < 6; i++)
      rui(
        at + Math.random() * 0.12,
        0.022,
        (0.05 + Math.random() * 0.05) * v,
        'bandpass',
        900 + Math.random() * 1500,
        1.2,
        0.2,
      );
    if (r < 0.16) {
      const f = 380 + Math.random() * 260;
      osc('sawtooth', f, at, 0.42, env(at, 0.42, 0.018 * v, 0, 0.5, 0.05), f * 1.55);
    } else if (r < 0.24) osc('sine', 1700, at, 0.34, env(at, 0.34, 0.03 * v, 0, 0.4, 0.02), 2700);
  }
  function passoVivo() {
    const e = estado(alvo),
      S = Som.SET[alvo],
      t = Som.MUS[S.m[e.i % S.m.length]],
      s16 = 60 / t.b / 4;
    if (e.fase == 'conta') {
      // quatro baquetadas e a banda entra
      if (e.s % 4 == 0) {
        fila.push([nx, 'b']);
        if (!mudo) D.b(nx, 1);
      }
      fila.push([nx, 'fase', { fase: 'conta', mu: t, f: 0.3 }]);
      nx += s16;
      if (++e.s >= 16) Object.assign(e, { fase: 'toca', s: 0, p: 0 });
    } else if (e.fase == 'toca') {
      const p = t[t.ord[e.p]];
      if (!e.s) fila.push([nx, 'fase', { fase: 'toca', mu: t, f: p.f, parte: t.ord[e.p] }]);
      toca(t, e, nx, s16);
      nx += s16;
      if (++e.s >= p.c.length * 16) {
        e.s = 0;
        if (++e.p >= t.ord.length) Object.assign(e, { fase: 'palmas', p: 0 });
      }
    } else {
      // palmas, assobios e alguém afinando a guitarra; depois, a próxima (ou a que pediram)
      const d = 0.125,
        n = 46;
      if (!e.s) fila.push([nx, 'fase', { fase: 'palmas', mu: t, f: 0.7 }]);
      if (!mudo) {
        plateia(nx, Math.max(0, 1 - e.s / 40) ** 1.3 * 1.25);
        if (e.s == 26 || e.s == 31 || e.s == 37) V.cg([40, 45, 52][(e.s - 26) >> 2] || 52, nx, 1.1, 0.4);
      }
      nx += d;
      if (++e.s >= n) {
        const k = e.pede ? S.m.indexOf(e.pede) : -1;
        Object.assign(e, { fase: 'conta', s: 0, p: 0, i: k >= 0 ? k : (e.i + 1) % S.m.length, pede: 0 });
      }
    }
  }
  const relogio = () => (mudo ? performance.now() / 1000 : x.currentTime);
  // com o som desligado (ou antes do primeiro toque na tela), a banda segue tocando calada, para o palco não parar
  function andaVivo() {
    const quieto = !x || x.state != 'running' || cur != 'vivo';
    if (+quieto != mudo) {
      mudo = +quieto;
      nx = 0;
      fila = [];
    }
    const t = relogio();
    if (nx < t || nx > t + 5) nx = t + 0.05;
    while (nx < t + 0.2) passoVivo();
  }
  // ambiente do lugar, atualizado vinte vezes por segundo
  function clima() {
    const t = x.currentTime,
      r = Math.random();
    let g = 0,
      f = 600;
    if (ak == 'mar') {
      const w = 0.5 + 0.5 * Math.sin(t * 0.55);
      g = (0.014 + 0.034 * w * w) * av;
      f = 500 + 700 * w;
    } else if (ak == 'vento') {
      g = 0.004 + 0.03 * av * av;
      f = 300 + 900 * av + 120 * Math.sin(t * 1.7);
    } else if (ak == 'tunel') {
      // dentro do túnel o vento vira um ronco grave
      g = 0.012 + 0.03 * av;
      f = 200 + 240 * av;
    } else if (ak == 'fogo') {
      g = 0.01 * av;
      f = 260;
      if (r < 0.3) rui(t + r * 0.1, 0.01 + r * 0.05, (0.03 + r * 0.16) * av, 'bandpass', 1500 + r * 9000, 2, 0, fg);
    } else if (ak == 'mata') {
      g = 0.006 * av;
      f = 900;
      if (r < 0.022) {
        const b = 2300 + r * 60000;
        for (let i = 0; i < 2 + (((r * 1e4) % 3) | 0); i++)
          osc('sine', b, t + i * 0.11, 0.07, env(t + i * 0.11, 0.07, 0.022 * av, fg), b * (1.15 + (i % 2) * 0.2));
      }
    }
    ag.gain.setTargetAtTime(g, t, 0.25);
    af.frequency.setTargetAtTime(f, t, 0.2);
  }
  function tick() {
    if (x && x.state == 'running' && !document.hidden && (ak || ag.gain.value > 0.0005)) clima();
    if (!x || x.state != 'running' || !cur || document.hidden) return;
    if (cur == 'vivo') return andaVivo();
    if (nx < x.currentTime) nx = x.currentTime + 0.05;
    while (nx < x.currentTime + 0.2) passo(TR[cur]);
  }
  async function prova(n, seg = 16) {
    const g = [x, mg, ds, cr, nz, rv, nx, st],
      o = new OfflineAudioContext(2, 44100 * seg, 44100);
    mesa(o);
    nx = 0.05;
    st = TR[n].rk ? 32 : 0;
    while (nx < seg) passo(TR[n]);
    const b = await o.startRendering();
    [x, mg, ds, cr, nz, rv, nx, st] = g;
    return b;
  }
  // a mesma prova, para uma música do repertório ao vivo
  async function provaVivo(k, seg = 16, pula = 0) {
    const g = [x, mg, ds, cr, nz, rv, nx, st, mf, fila, mudo],
      o = new OfflineAudioContext(2, 44100 * seg, 44100),
      t = Som.MUS[k],
      e = { p: pula, s: 0 },
      s16 = 60 / t.b / 4;
    mudo = 0;
    mesa(o);
    let at = 0.05;
    while (at < seg && e.p < t.ord.length) {
      toca(t, e, at, s16);
      at += s16;
      if (++e.s >= t[t.ord[e.p]].c.length * 16) {
        e.s = 0;
        e.p++;
      }
    }
    const b = await o.startRendering();
    [x, mg, ds, cr, nz, rv, nx, st, mf, fila, mudo] = g;
    return b;
  }
  return {
    TR,
    ctx,
    prova,
    provaVivo,
    // põe uma banda no palco; devolve o que está soando agora, em segundos desde cada batida
    banda(k) {
      if (k != alvo) {
        alvo = k;
        fila = [];
        nx = 0;
      }
      andaVivo();
      const t = relogio();
      while (fila.length && fila[0][0] <= t) {
        const [a, q, v] = fila.shift();
        if (q == 'fase') Object.assign(PAL, v, { t0: v.fase != PAL.fase || v.mu != PAL.mu ? a : PAL.t0 });
        else {
          PAL[q] = a;
          if (q == 'n' || q == 'l') PAL.no = v;
        }
      }
      return PAL;
    },
    // há quanto tempo soou k ('k' bumbo, 's' caixa, 'h' chimbal, 'n' guitarra, 'l' solo, 'c' coro ou palmas, 'b' baqueta)
    faz: (k) => (alvo ? cl(relogio() - PAL[k], 0, 9) : 9),
    // em quanto tempo vem o próximo k (o que já está na fila; 9 quando não há nada marcado)
    vem(k) {
      const t = relogio();
      for (const q of fila) if (q[1] == k && q[0] > t) return q[0] - t;
      return 9;
    },
    // há quanto tempo começou esta fase: contagem, música ou palmas
    desde: () => (PAL.t0 ? relogio() - PAL.t0 : 9),
    // em que tempo da música ela está (1 = um tempo do compasso)
    tempo: () => (PAL.mu ? ((relogio() - PAL.t0) * PAL.mu.b) / 60 : 0),
    // pedir uma música: entra logo depois da que está tocando
    pede(k) {
      if (alvo) estado(alvo).pede = k;
    },
    // do lado de fora, só passa o grave; f em Hz
    abafa(f) {
      if (Math.abs(f - fq) < fq * 0.04) return;
      fq = f;
      if (x && mf) mf.frequency.setTargetAtTime(Math.min(f, x.sampleRate / 2.1), x.currentTime, 0.25);
    },
    play(n) {
      if (n == cur) return;
      cur = n;
      st = 0;
      nx = 0;
      fila = [];
      if (x && mg) {
        const t = x.currentTime;
        mg.gain.cancelScheduledValues(t);
        mg.gain.setValueAtTime(0.0001, t);
        mg.gain.linearRampToValueAtTime(vol * prox, t + 1);
      }
    },
    moto(v) {
      if (!mg2) return;
      mg2.gain.setTargetAtTime(v > 0.03 ? 0.012 + 0.014 * v : 0, x.currentTime, 0.08);
      mot.frequency.setTargetAtTime(90 + v * 260, x.currentTime, 0.1);
    },
    // ambiente: 'mar', 'vento', 'fogo', 'mata' ou vazio; v vai de 0 a 1
    amb(k, v = 1) {
      ak = k;
      av = v;
    },
    gt(m, d = 0.3) {
      ctx();
      V.gt(m, x.currentTime, d, 1.2);
    },
    dr(k) {
      ctx();
      D[k](x.currentTime, 1);
    },
    fx(f, d = 0.12, ty = 'sine', v = 0.12, f2) {
      try {
        ctx();
        if (!fxOn) return;
        const t = x.currentTime,
          g = env(t, d, v, fg);
        osc(ty, f, t, d, g, f2);
      } catch {}
    },
    // quão perto da fonte do som ele está (0.4 a 1): banda ao vivo soa mais alto na beira do palco
    perto(k) {
      k = Math.round(k * 25) / 25;
      if (k == prox) return;
      prox = k;
      if (x && mg) mg.gain.setTargetAtTime(vol * prox, x.currentTime, 0.35);
    },
    // volume da música (0.35 a 1) e efeitos ligados ou não
    cfg(m, f) {
      vol = 0.7 * m;
      fxOn = f;
      if (x) {
        mg.gain.setTargetAtTime(vol * prox, x.currentTime, 0.1);
        fg.gain.setTargetAtTime(f ? 1 : 0, x.currentTime, 0.05);
      }
    },
    // para o som quando o jogo sai da tela e retoma quando volta
    pausa(p) {
      if (x)
        try {
          p ? x.suspend() : x.resume();
        } catch {}
    },
  };
})();
const snd = Som.fx,
  good = () => {
    snd(523);
    setTimeout(() => snd(784, 0.2), 90);
  },
  click = () => snd(330, 0.06, 'triangle', 0.08);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) Som.moto(0);
  Som.pausa(document.hidden);
});
