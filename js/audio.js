/* Cyber Guardian - audio.js
   Efek suara sederhana dibuat langsung dengan Web Audio (tanpa file suara tambahan). */
(function () {
  'use strict';
  var ctx = null, lastShoot = 0;
  var A = CG.audio = { enabled: true };

  try { if (localStorage.getItem('cyberGuardian.sound') === 'off') A.enabled = false; } catch (e) {}

  A.setEnabled = function (v) {
    A.enabled = !!v;
    try { localStorage.setItem('cyberGuardian.sound', v ? 'on' : 'off'); } catch (e) {}
    if (CG.music) CG.music.refresh();
  };

  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, freq2, dur, type, vol, delay) {
    var c = ensure(); if (!c) return;
    var t = c.currentTime + (delay || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (freq2) o.frequency.exponentialRampToValueAtTime(freq2, t + dur);
    g.gain.setValueAtTime(vol || 0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }

  A.play = function (name) {
    if (!A.enabled) return;
    try {
      switch (name) {
        case 'click': tone(520, 780, 0.08, 'triangle', 0.05); break;
        case 'shoot':
          var n = performance.now(); if (n - lastShoot < 70) return; lastShoot = n;
          tone(700, 240, 0.07, 'square', 0.018); break;
        case 'hit': tone(240, 90, 0.08, 'triangle', 0.04); break;
        case 'kill': tone(660, 1100, 0.1, 'sine', 0.05); break;
        case 'build': tone(420, 640, 0.1, 'triangle', 0.06); tone(640, 960, 0.12, 'triangle', 0.06, 0.09); break;
        case 'leak': tone(180, 50, 0.35, 'sawtooth', 0.07); break;
        case 'buddy': tone(760, 1250, 0.14, 'sine', 0.06); tone(1250, 1500, 0.14, 'sine', 0.05, 0.12); break;
        case 'wave': tone(330, 330, 0.12, 'square', 0.04); tone(495, 495, 0.18, 'square', 0.04, 0.13); break;
        case 'win': [523, 659, 784, 1047].forEach(function (f, i) { tone(f, f, 0.2, 'triangle', 0.07, i * 0.14); }); break;
        case 'lose': [392, 330, 262, 196].forEach(function (f, i) { tone(f, f * 0.97, 0.26, 'sawtooth', 0.05, i * 0.2); }); break;
      }
    } catch (e) {}
  };
})();
