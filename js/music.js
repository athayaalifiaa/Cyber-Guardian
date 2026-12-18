/* Cyber Guardian - music.js
   Musik latar (loop). Ada 3 lagu di assets/music/ :
     menu = halaman awal, pilih level, petunjuk, simulasi, kuis
     game = Level 1 & 2
     boss = Level 3 (melawan Horse Ware)
   Mau ganti lagu? Cukup timpa file menu / game / boss (.mp3 dan .ogg) dengan lagumu sendiri
   (nama file harus sama). Pengaturan > Suara mematikan/menyalakan musik sekaligus efek suara. */
(function () {
  'use strict';

  var FOLDER = 'assets/music/';
  var BASE = 0.28;                       // volume musik (0 - 1)
  var els = {}, cur = null, want = 'menu', unlocked = false, duckF = 1, hiddenPaused = false;

  var probe = document.createElement('audio');
  var EXT = (probe.canPlayType && probe.canPlayType('audio/ogg; codecs="vorbis"')) ? '.ogg' : '.mp3';

  function get(name) {
    if (!els[name]) {
      var a = new Audio(FOLDER + name + EXT);
      a.loop = true; a.preload = 'auto'; a.volume = 0; a._target = 0;
      els[name] = a;
    }
    return els[name];
  }

  /* pelan-pelan menuju volume tujuan (fade in / fade out) */
  setInterval(function () {
    Object.keys(els).forEach(function (k) {
      var a = els[k], d = a._target - a.volume;
      if (Math.abs(d) < 0.004) {
        a.volume = Math.max(0, Math.min(1, a._target));
        if (a._target === 0 && !a.paused) a.pause();
      } else {
        a.volume = Math.max(0, Math.min(1, a.volume + d * 0.14));
      }
    });
  }, 40);

  function enabled() { return !CG.audio || CG.audio.enabled; }

  function play(name) {
    want = name;
    if (!unlocked || !enabled()) return;
    if (cur && cur !== name) { els[cur]._target = 0; }
    var a = get(name);
    a._target = BASE * duckF;
    if (a.paused) {
      var p = a.play();
      if (p && p.catch) p.catch(function () { unlocked = false; });   // belum diizinkan browser: coba lagi saat klik berikutnya
    }
    cur = name;
  }

  function duck(f) {
    duckF = f;
    if (cur && els[cur] && enabled()) els[cur]._target = BASE * duckF;
  }

  function refresh() {          // dipanggil saat tombol Suara diganti
    if (!enabled()) { Object.keys(els).forEach(function (k) { els[k]._target = 0; }); }
    else { var w = want; cur = null; play(w); }
  }

  /* Browser melarang suara otomatis sebelum pemain menyentuh layar, jadi musik mulai pada klik/tekan pertama. */
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    play(want);
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, unlock, { passive: true }); });

  /* pindah tab / aplikasi -> musik berhenti sementara */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (cur && els[cur] && !els[cur].paused) { els[cur].pause(); hiddenPaused = true; }
    } else if (hiddenPaused) {
      hiddenPaused = false;
      if (cur && els[cur] && enabled()) { var p = els[cur].play(); if (p && p.catch) p.catch(function () {}); }
    }
  });

  CG.music = { play: play, duck: duck, refresh: refresh,
    status: function () { var a = cur && els[cur]; return a ? { track: cur, paused: a.paused, volume: +a.volume.toFixed(3), time: +a.currentTime.toFixed(2), src: a.src.split('/').pop() } : { track: null }; }, current: function () { return cur; }, want: function () { return want; } };
  get('menu');                  // mulai memuat lagu menu lebih awal
})();
