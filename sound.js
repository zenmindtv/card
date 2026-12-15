/* 写信 · Letter —— 打字声（Web Audio 现场合成，不需要音频文件） */
'use strict';
(function () {
  let ctx = null, master = null, noise = null, vol = .5, kind = 'typewriter';
  function init() {
    if (ctx) return ctx.state === 'suspended' ? ctx.resume() : null;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = vol;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);
    const len = Math.floor(ctx.sampleRate * .6);
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);

  function burst(t, { f = 3000, q = 1.2, dur = .03, gain = .6, type = 'bandpass', attack = .0015 }) {
    const src = ctx.createBufferSource(); src.buffer = noise;
    const flt = ctx.createBiquadFilter(); flt.type = type; flt.frequency.value = f; flt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    src.connect(flt); flt.connect(g); g.connect(master);
    src.start(t, Math.random() * .4); src.stop(t + dur + .02);
  }
  function thump(t, { f = 140, dur = .06, gain = .5, type = 'triangle', drop = .6 }) {
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * drop, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .002); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
  }
  function bell(t, gain = .32) {
    [[2093, 1], [3136, .45], [5274, .18]].forEach(([f, k]) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain * k, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + 1.4);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.5);
    });
  }
  function ratchet(t, n = 9, step = .028) {
    for (let i = 0; i < n; i++) burst(t + i * step * rnd(.85, 1.1), { f: rnd(1800, 2600), q: 3, dur: .018, gain: .28 });
    burst(t, { f: 700, q: .7, dur: n * step + .05, gain: .12, attack: .03 });
    thump(t + n * step + .01, { f: 110, dur: .09, gain: .5 });
  }

  // 五声音阶（C D E G A，第五八度）
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
  function note(t, f, gain = .25, dur = .55) {
    [[1, 1], [4, .18], [10, .05]].forEach(([h, k]) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * h;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain * k, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + dur / h ** .3);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
    });
  }
  function ping(t, f, gain, dur) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .002); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
  }
  function sweep(t, f0, f1, dur, gain) {
    const src = ctx.createBufferSource(); src.buffer = noise;
    const flt = ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.Q.value = 2;
    flt.frequency.setValueAtTime(f0, t); flt.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .05); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    src.connect(flt); flt.connect(g); g.connect(master); src.start(t, Math.random() * .1); src.stop(t + dur + .02);
  }

  const PROFILES = {
    typewriter: { n: '打字机',
      key(t) { burst(t, { f: rnd(2600, 3600), q: 1.4, dur: .035, gain: rnd(.5, .7) }); thump(t, { f: rnd(130, 170), dur: .05, gain: .45 }); burst(t + rnd(.011, .016), { f: rnd(4200, 5200), q: 2, dur: .02, gain: .25 }); },
      space(t) { burst(t, { f: 900, q: .9, dur: .05, gain: .55 }); thump(t, { f: 95, dur: .08, gain: .6 }); },
      back(t) { burst(t, { f: 1700, q: 1.5, dur: .03, gain: .4 }); thump(t, { f: 120, dur: .04, gain: .3 }); },
      enter(t) { bell(t); ratchet(t + .09); },
      bell(t) { bell(t, .22); },
    },
    vintage: { n: '老式打字机',
      key(t) { burst(t, { f: rnd(1700, 2400), q: 1, dur: .05, gain: rnd(.6, .8) }); thump(t, { f: rnd(95, 125), dur: .08, gain: .6, type: 'sine' }); burst(t + rnd(.018, .026), { f: rnd(3000, 3800), q: 2.5, dur: .03, gain: .35 }); burst(t + .045, { f: 5200, q: 4, dur: .015, gain: .12 }); },
      space(t) { burst(t, { f: 600, q: .8, dur: .07, gain: .6 }); thump(t, { f: 80, dur: .1, gain: .7, type: 'sine' }); },
      back(t) { burst(t, { f: 1300, q: 1.2, dur: .045, gain: .45 }); },
      enter(t) { bell(t, .38); ratchet(t + .12, 12, .032); },
      bell(t) { bell(t, .28); },
    },
    keyboard: { n: '机械键盘',
      key(t) { burst(t, { f: rnd(3800, 4600), q: 2.2, dur: .018, gain: .45 }); thump(t + .006, { f: rnd(260, 320), dur: .035, gain: .3, type: 'sine', drop: .8 }); },
      space(t) { burst(t, { f: 2200, q: 1.4, dur: .025, gain: .45 }); thump(t + .006, { f: 180, dur: .05, gain: .4, type: 'sine', drop: .8 }); },
      back(t) { burst(t, { f: 3300, q: 2, dur: .018, gain: .38 }); },
      enter(t) { burst(t, { f: 2600, q: 1.4, dur: .03, gain: .55 }); thump(t + .006, { f: 200, dur: .06, gain: .45, type: 'sine', drop: .8 }); },
      bell() {},
    },
    electric: { n: '电动打字机',
      key(t) { burst(t, { f: rnd(4200, 5400), q: 2.6, dur: .018, gain: rnd(.45, .6) }); thump(t, { f: rnd(210, 250), dur: .03, gain: .35, type: 'square', drop: .5 }); ping(t + .004, rnd(2900, 3400), .05, .06); },
      space(t) { burst(t, { f: 2400, q: 1.6, dur: .03, gain: .45 }); thump(t, { f: 150, dur: .05, gain: .45, type: 'square', drop: .5 }); },
      back(t) { burst(t, { f: 3600, q: 2, dur: .02, gain: .35 }); },
      enter(t) { sweep(t, 300, 1400, .32, .16); bell(t + .3, .16); thump(t + .34, { f: 120, dur: .08, gain: .4 }); },
      bell(t) { bell(t, .14); },
    },
    marimba: { n: '木琴',
      key(t) { note(t, PENTA[Math.floor(Math.random() * PENTA.length)], .28); },
      space(t) { note(t, PENTA[0] / 2, .3); },
      back(t) { note(t, PENTA[2] / 2, .18, .2); },
      enter(t) { [0, 2, 4].forEach((k, i) => note(t + i * .09, PENTA[k] * 2, .26)); },
      bell(t) { note(t, PENTA[4] * 2, .2); },
    },
  };

  /* 禅定模式的环境声：雨声 / 海浪 / 篝火（全部现场合成） */
  let amb = null;
  function noiseBuf(sec, color) {
    const len = ctx.sampleRate * sec, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch); let b0 = 0, b1 = 0, b2 = 0, last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (color === 'brown') { last = (last + .02 * w) / 1.02; d[i] = last * 3.2; }
        else { b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965; b2 = .57 * b2 + w * 1.0526; d[i] = (b0 + b1 + b2 + w * .1848) * .11; }
      }
      // 首尾交叉淡化，循环时没有接缝
      const fade = Math.floor(ctx.sampleRate * .05);
      for (let i = 0; i < fade; i++) { const k = i / fade; d[i] = d[i] * k + d[len - fade + i] * (1 - k); }
    }
    return buf;
  }
  function stopAmb() {
    if (!amb) return;
    const a = amb; amb = null;
    a.g.gain.setTargetAtTime(0, ctx.currentTime, .6);
    setTimeout(() => { a.nodes.forEach(n => { try { n.stop(); } catch {} }); clearInterval(a.t); }, 2500);
  }
  const AMBIENTS = {
    rain: { n: '雨声', start(g) {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf(4, 'pink'); src.loop = true;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 180;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1600;
      src.connect(hp); hp.connect(lp); lp.connect(g); src.start();
      const drop = () => { const t = ctx.currentTime, o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sine'; const f = 900 + Math.random() * 1600; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + .08); og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(.025 + Math.random() * .03, t + .004); og.gain.exponentialRampToValueAtTime(.0005, t + .12); o.connect(og); og.connect(g); o.start(t); o.stop(t + .15); };
      return { nodes: [src], t: setInterval(() => { if (Math.random() < .55) drop(); }, 260), level: .22 };
    } },
    waves: { n: '海浪', start(g) {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf(6, 'pink'); src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = .4;
      const swell = ctx.createGain(); swell.gain.value = .35;
      // 慢慢涨落的浪：约 9 秒一次，浪头时声音更亮
      const lfo = ctx.createOscillator(); lfo.frequency.value = 1 / 9;
      const lg = ctx.createGain(); lg.gain.value = .32; lfo.connect(lg); lg.connect(swell.gain);
      const lfo2 = ctx.createOscillator(); lfo2.frequency.value = 1 / 9;
      const lg2 = ctx.createGain(); lg2.gain.value = 500; lfo2.connect(lg2); lg2.connect(lp.frequency);
      const deep = ctx.createBufferSource(); deep.buffer = noiseBuf(5, 'brown'); deep.loop = true;
      const dl = ctx.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 220;
      const dg = ctx.createGain(); dg.gain.value = .5;
      src.connect(lp); lp.connect(swell); swell.connect(g); deep.connect(dl); dl.connect(dg); dg.connect(g);
      src.start(); deep.start(); lfo.start(); lfo2.start();
      return { nodes: [src, deep, lfo, lfo2], t: 0, level: .3 };
    } },
    fire: { n: '篝火', start(g) {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf(5, 'brown'); src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
      const bg = ctx.createGain(); bg.gain.value = .55;
      src.connect(lp); lp.connect(bg); bg.connect(g); src.start();
      const crack = () => {
        const t = ctx.currentTime, n = 1 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
          const s = ctx.createBufferSource(); s.buffer = noise;
          const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500 + Math.random() * 3500; f.Q.value = 1.5;
          const cg = ctx.createGain(), tt = t + i * (.01 + Math.random() * .04), amp = .08 + Math.random() * .22;
          cg.gain.setValueAtTime(0, tt); cg.gain.linearRampToValueAtTime(amp, tt + .001); cg.gain.exponentialRampToValueAtTime(.0005, tt + .015 + Math.random() * .03);
          s.connect(f); f.connect(cg); cg.connect(g); s.start(tt, Math.random() * .4); s.stop(tt + .06);
        }
      };
      return { nodes: [src], t: setInterval(() => { if (Math.random() < .42) crack(); }, 140), level: .32 };
    } },
  };
  function ambient(kind) {
    init(); if (!ctx) return;
    if (kind === true) kind = 'rain';
    stopAmb();
    if (!kind || !AMBIENTS[kind]) return;
    const g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination);
    const r = AMBIENTS[kind].start(g);
    g.gain.setTargetAtTime(r.level, ctx.currentTime, 1.5);
    amb = { g, nodes: r.nodes, t: r.t, kind };
  }
  function play(what) {
    if (kind === 'off' || vol <= 0) return;
    init(); if (!ctx) return;
    const P = PROFILES[kind] || PROFILES.typewriter;
    (P[what] || P.key)(ctx.currentTime + .003);
  }
  function setKind(k) { kind = k; }
  function setVolume(v) { vol = v; if (master) master.gain.value = v; }
  window.LetterSound = { PROFILES, AMBIENTS, play, setKind, setVolume, init, ambient, get kind() { return kind; } };
})();
