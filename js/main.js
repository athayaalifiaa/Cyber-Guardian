/* Cyber Guardian - main.js
   Navigasi antar layar (sama seperti frame di file Animate), skala stage 1920x1080,
   level terkunci, pengaturan, dan notifikasi. */
(function () {
  'use strict';

  var STAGE_W = 1920, STAGE_H = 1080;
  var root = document.documentElement;
  var $ = function (s) { return document.querySelector(s); };

  /* ---------- Gambar UI beresolusi 2x: ditampilkan setengah dari ukuran pikselnya (biar tajam) ---------- */
  function sizeHd(im) { if (im.naturalWidth) { im.style.width = (im.naturalWidth / 2) + 'px'; im.style.height = (im.naturalHeight / 2) + 'px'; } }
  document.addEventListener('load', function (ev) { if (ev.target.classList && ev.target.classList.contains('hd')) sizeHd(ev.target); }, true);
  Array.prototype.forEach.call(document.querySelectorAll('img.hd'), function (im) { if (im.complete) sizeHd(im); });

  /* ---------- Skala stage (rasio tetap, seperti "Show all" di Flash) ---------- */
  function fit() {
    root.style.setProperty('--scale', Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H));
  }
  window.addEventListener('resize', fit);
  fit();

  /* ---------- Navigasi layar ---------- */
  var screens = {};
  Array.prototype.forEach.call(document.querySelectorAll('.screen'), function (el) { screens[el.dataset.screen] = el; });

  function gotoAndStop(name) {
    if (!screens[name]) return;
    if (name !== 'game') CG.game.stop();
    Object.keys(screens).forEach(function (k) { screens[k].classList.toggle('active', k === name); });
    root.classList.toggle('in-game', name === 'game');
    // musik: layar game memilih lagunya sendiri (lihat CG.game.start); layar lain memakai lagu menu
    if (name !== 'game') {
      CG.music.play('menu');
      CG.music.duck(name === 'quiz' || name === 'sim' ? 0.55 : 1);   // lebih pelan saat anak sedang berpikir
    }
  }
  CG.nav = { goto: gotoAndStop };

  Array.prototype.forEach.call(document.querySelectorAll('[data-goto]'), function (btn) {
    btn.addEventListener('click', function () { CG.audio.play('click'); gotoAndStop(btn.dataset.goto); });
  });

  /* ---------- Layar penuh ---------- */
  var fsBtn = $('#btn-fs');
  function isFS() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function canFS() { return !!(root.requestFullscreen || root.webkitRequestFullscreen); }
  function enterFS() {
    if (isFS() || !canFS()) return;
    try { var r = (root.requestFullscreen || root.webkitRequestFullscreen).call(root); if (r && r.catch) r.catch(function () {}); } catch (e) {}
  }
  function toggleFS() {
    if (isFS()) { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} }
    else enterFS();
  }
  function syncFS() { root.classList.toggle('is-fs', isFS()); fit(); }
  if (!canFS()) fsBtn.style.display = 'none';
  fsBtn.addEventListener('click', function () { CG.audio.play('click'); toggleFS(); });
  document.addEventListener('fullscreenchange', syncFS);
  document.addEventListener('webkitfullscreenchange', syncFS);
  document.addEventListener('keydown', function (ev) { if (ev.code === 'KeyF' && !ev.ctrlKey && !ev.metaKey) toggleFS(); });
  // tekan tombol PLAY pertama kali -> langsung masuk layar penuh
  $('.btn-play').addEventListener('click', enterFS);

  /* ---------- Progres level (disimpan di browser) ---------- */
  var KEY = 'cyberGuardian.unlocked';
  function loadProgress() { try { return Math.max(1, Math.min(3, parseInt(localStorage.getItem(KEY), 10) || 1)); } catch (e) { return 1; } }
  var unlocked = loadProgress();

  function saveProgress() { try { localStorage.setItem(KEY, unlocked); } catch (e) {} }
  CG.unlock = function (n) {
    n = Math.min(3, n);
    if (n > unlocked) { unlocked = n; saveProgress(); renderLevels(); }
  };

  /* Simulasi: tombolnya ada di halaman awal dan selalu terbuka (tidak perlu menamatkan game).
     Kuis akhir: terbuka setelah Level 3 selesai. */
  var QKEY = 'cyberGuardian.quiz';
  var quizBtn = $('#btn-quiz'), simBtn = $('#btn-sim');
  function flag(k) { try { return localStorage.getItem(k) === '1'; } catch (e) { return false; } }
  function setFlag(k) { try { localStorage.setItem(k, '1'); } catch (e) {} }
  function renderExtraBtns() { quizBtn.style.display = flag(QKEY) ? '' : 'none'; }
  CG.unlockQuiz = function () { setFlag(QKEY); renderExtraBtns(); };
  simBtn.addEventListener('click', function () { CG.audio.play('click'); CG.sim.start(); gotoAndStop('sim'); });
  quizBtn.addEventListener('click', function () { CG.audio.play('click'); CG.quiz.start(); gotoAndStop('quiz'); });
  renderExtraBtns();

  var levelBtns = Array.prototype.slice.call(document.querySelectorAll('[data-level]'));
  function renderLevels() {
    levelBtns.forEach(function (b) {
      var n = parseInt(b.dataset.level, 10), locked = n > unlocked;
      b.classList.toggle('locked', locked);
      b.querySelector('img').src = 'assets/Level' + n + (locked && n > 1 ? 'locked' : '') + '.png';
      b.setAttribute('aria-disabled', locked ? 'true' : 'false');
    });
  }
  renderLevels();

  levelBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var n = parseInt(b.dataset.level, 10);
      if (n > unlocked) {
        b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
        CG.toast('Selesaikan Level ' + (n - 1) + ' dulu');
        return;
      }
      CG.audio.play('click');
      CG.game.start(n);
      gotoAndStop('game');
    });
  });

  /* ---------- Notifikasi ---------- */
  var toastEl = $('#toast'), toastTimer = 0;
  CG.toast = function (msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  };

  /* ---------- Pengaturan ---------- */
  var setModal = $('#modal-settings'), soundBtn = $('#set-sound'), resetBtn = $('#set-reset');
  function setImg(btn, file, alt) { var im = btn.querySelector('img'); im.src = 'assets/' + file + '.png'; im.alt = alt; }
  function renderSound() { setImg(soundBtn, CG.audio.enabled ? 'btn_sound_on' : 'btn_sound_off', CG.audio.enabled ? 'Nyala' : 'Mati'); }
  renderSound();

  Array.prototype.forEach.call(document.querySelectorAll('[data-open="settings"]'), function (b) {
    b.addEventListener('click', function () { CG.audio.play('click'); setModal.classList.add('open'); });
  });
  $('#set-close').addEventListener('click', function () { CG.audio.play('click'); setModal.classList.remove('open'); });
  setModal.addEventListener('click', function (ev) { if (ev.target === setModal) setModal.classList.remove('open'); });
  soundBtn.addEventListener('click', function () { CG.audio.setEnabled(!CG.audio.enabled); renderSound(); CG.audio.play('click'); });

  var resetArmed = false;
  resetBtn.addEventListener('click', function () {
    if (!resetArmed) {
      resetArmed = true; setImg(resetBtn, 'btn_reset_yakin', 'Yakin?');
      setTimeout(function () { resetArmed = false; setImg(resetBtn, 'btn_reset', 'Reset'); }, 2500);
      return;
    }
    unlocked = 1; saveProgress(); renderLevels();
    try { localStorage.removeItem(QKEY); localStorage.removeItem('cyberGuardian.sim'); localStorage.removeItem('cyberGuardian.quizBest'); } catch (e) {}
    renderExtraBtns();
    resetArmed = false; setImg(resetBtn, 'btn_reset', 'Reset');
    CG.toast('Progres level direset');
  });
})();
