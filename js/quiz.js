/* Cyber Guardian - quiz.js
   Kuis akhir (post-test) setelah Level 3 selesai. Bahasa dibuat sederhana untuk anak SD.
   Mau ganti/menambah soal? Cukup edit daftar QUESTIONS di bawah:
   q = pertanyaan, o = pilihan jawaban, a = nomor jawaban benar (mulai dari 0), e = penjelasan singkat. */
(function () {
  'use strict';

  var QUESTIONS = [
    { q: 'Virus komputer itu apa?',
      o: ['Kuman yang bikin kita sakit flu', 'Program jahat yang bisa merusak komputer atau HP', 'Game yang seru dimainkan'], a: 1,
      e: 'Virus komputer adalah program jahat. Dia bisa merusak komputer atau HP kita.' },
    { q: 'Spyware itu seperti apa?',
      o: ['Mata-mata yang diam-diam mengintip data kita', 'Alat untuk membersihkan layar', 'Aplikasi untuk menggambar'], a: 0,
      e: 'Spyware itu seperti mata-mata. Dia mengintip data kita tanpa kita tahu.' },
    { q: 'Apa yang dilakukan Ransomware?',
      o: ['Membuat baterai jadi awet', 'Mengunci file kita lalu minta uang tebusan', 'Membuat internet jadi cepat'], a: 1,
      e: 'Ransomware mengunci file kita, lalu penjahatnya minta uang agar file dibuka.' },
    { q: 'Malware itu apa?',
      o: ['Program jahat yang merusak dan mencuri data', 'Nama toko online', 'Tombol di keyboard'], a: 0,
      e: 'Malware adalah nama untuk semua program jahat. Dia bisa merusak dan mencuri data.' },
    { q: 'Horse Ware menyamar sebagai apa?',
      o: ['Program biasa yang kelihatan aman', 'Kuda sungguhan', 'Virus yang selalu kelihatan menyeramkan'], a: 0,
      e: 'Horse Ware (Trojan Horse) menyamar jadi program biasa, lalu diam-diam membuka pintu untuk virus lain.' },
    { q: 'Ada orang tidak dikenal mengirim link "hadiah gratis". Apa yang harus kamu lakukan?',
      o: ['Klik saja biar dapat hadiah', 'Jangan klik, lalu ceritakan ke orang tua atau guru', 'Kirim ke semua teman'], a: 1,
      e: 'Link dari orang asing bisa berbahaya. Jangan diklik, dan ceritakan ke orang tua atau guru.' },
    { q: 'Mana password yang paling kuat?',
      o: ['123456', 'Nama dan tanggal lahirmu', 'Campuran huruf besar, huruf kecil, angka, dan simbol'], a: 2,
      e: 'Password kuat itu panjang dan campuran. Contohnya: huruf besar, huruf kecil, angka, dan simbol.' },
    { q: 'Bolehkah kamu memberi tahu password ke teman?',
      o: ['Boleh, asal teman dekat', 'Tidak boleh, password itu rahasia', 'Boleh, tulis saja di media sosial'], a: 1,
      e: 'Password itu rahasia. Hanya orang tua yang boleh tahu.' },
    { q: 'Apa gunanya antivirus dan firewall?',
      o: ['Untuk menambah virus', 'Untuk mengganti gambar layar', 'Untuk menjaga perangkat dan menahan virus agar tidak masuk'], a: 2,
      e: 'Antivirus dan firewall seperti penjaga. Mereka menahan virus supaya tidak masuk.' },
    { q: 'Di game ini, Data Buddy itu mewakili apa?',
      o: ['Virus jahat', 'Data penting yang harus kita jaga sampai selamat', 'Musuh yang harus ditembak'], a: 1,
      e: 'Data Buddy membawa data penting. Kita harus menjaganya sampai ke server dengan selamat.' }
  ];

  var $ = function (s) { return document.querySelector(s); };
  var box = $('#quiz-box');
  var LETTERS = ['A', 'B', 'C'];
  var BEST_KEY = 'cyberGuardian.quizBest';

  var order = [], idx = 0, score = 0, answered = false;

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function getBest() { try { return parseInt(localStorage.getItem(BEST_KEY), 10) || 0; } catch (e) { return 0; } }
  function setBest(v) { try { localStorage.setItem(BEST_KEY, v); } catch (e) {} }

  function start() {
    order = shuffle(QUESTIONS).map(function (q) {
      var opts = shuffle(q.o.map(function (t, i) { return { t: t, ok: i === q.a }; }));
      return { q: q.q, opts: opts, e: q.e };
    });
    idx = 0; score = 0;
    renderQuestion();
  }

  function renderQuestion() {
    answered = false;
    var q = order[idx];
    var dots = '';
    for (var i = 0; i < order.length; i++) dots += '<i class="' + (i < idx ? 'done' : (i === idx ? 'now' : '')) + '"></i>';
    box.innerHTML =
      '<div class="panel quiz-panel">' +
        '<img class="rib hd" src="assets/ribbon_kuis_akhir.png" alt="Kuis Akhir" draggable="false">' +
        '<div class="q-top"><span class="q-count">Soal ' + (idx + 1) + ' dari ' + order.length + '</span><div class="q-dots">' + dots + '</div></div>' +
        '<div class="q-text">' + esc(q.q) + '</div>' +
        '<div class="q-opts">' +
          q.opts.map(function (o, i) {
            return '<button type="button" class="q-opt" data-i="' + i + '"><b>' + LETTERS[i] + '</b><span>' + esc(o.t) + '</span></button>';
          }).join('') +
        '</div>' +
        '<div class="q-feedback" id="q-fb"></div>' +
        '<button class="btn q-next" id="q-next" type="button" aria-label="Lanjut"><img src="assets/Lanjut.png" alt="Lanjut" draggable="false"></button>' +
      '</div>';
    Array.prototype.forEach.call(box.querySelectorAll('.q-opt'), function (b) {
      b.addEventListener('click', function () { choose(parseInt(b.dataset.i, 10)); });
    });
    $('#q-next').addEventListener('click', next);
  }

  function choose(i) {
    if (answered) return;
    answered = true;
    var q = order[idx], ok = q.opts[i].ok;
    Array.prototype.forEach.call(box.querySelectorAll('.q-opt'), function (b, k) {
      b.disabled = true;
      if (q.opts[k].ok) b.classList.add('right');
      else if (k === i) b.classList.add('wrong');
      else b.classList.add('dim');
    });
    if (ok) score += 10;
    CG.audio.play(ok ? 'buddy' : 'hit');
    var fb = $('#q-fb');
    fb.className = 'q-feedback show ' + (ok ? 'good' : 'bad');
    fb.innerHTML = '<strong>' + (ok ? 'Benar! Hebat!' : 'Belum tepat, tidak apa-apa!') + '</strong><span>' + esc(q.e) + '</span>';
    $('#q-next').classList.add('show');
  }

  function next() {
    if (!answered) return;
    CG.audio.play('click');
    idx++;
    if (idx >= order.length) renderResult(); else renderQuestion();
  }

  function renderResult() {
    var best = getBest(), isBest = score > best;
    if (isBest) { setBest(score); best = score; }
    var stars = score >= 80 ? 3 : (score >= 60 ? 2 : 1);
    var title = score >= 80 ? 'Hebat sekali!' : (score >= 60 ? 'Bagus!' : 'Ayo semangat!');
    var ribbon = score >= 80 ? 'ribbon_hebat_sekali' : (score >= 60 ? 'ribbon_bagus' : 'ribbon_ayo_semangat');
    var msg = score >= 80 ? 'Kamu sudah jadi Penjaga Dunia Digital sejati!'
            : score >= 60 ? 'Sedikit lagi kamu jadi jagoan keamanan digital!'
            : 'Baca petunjuk lagi dan main lagi ya, nanti pasti bisa!';
    var starHtml = '';
    for (var i = 0; i < 3; i++) starHtml += '<img class="hd" src="assets/' + (i < stars ? 'ui_star_on' : 'ui_star_off') + '.png" alt="' + (i < stars ? 'bintang' : '') + '" draggable="false">';
    box.innerHTML =
      '<div class="panel quiz-panel result">' +
        '<img class="rib hd" src="assets/' + ribbon + '.png" alt="' + title + '" draggable="false">' +
        '<div class="q-stars">' + starHtml + '</div>' +
        '<div class="q-score"><small>Nilai kamu</small><b>' + score + '</b><small>dari 100</small></div>' +
        '<p>' + msg + '</p>' +
        '<div class="q-best">Nilai terbaik: ' + best + (isBest ? ' (baru!)' : '') + '</div>' +
        '<div class="res-btns">' +
          '<button class="btn res-again" id="q-again" type="button" aria-label="Ulangi kuis"><img src="assets/mulailagi.png" alt="Ulangi kuis" draggable="false"></button>' +
          '<button class="btn res-home" id="q-home" type="button" aria-label="Home"><img src="assets/Home.png" alt="Home" draggable="false"></button>' +
        '</div>' +
      '</div>';
    CG.audio.play(score >= 60 ? 'win' : 'wave');
    $('#q-again').addEventListener('click', function () { CG.audio.play('click'); start(); });
    $('#q-home').addEventListener('click', function () { CG.audio.play('click'); CG.nav.goto('home'); });
  }

  document.addEventListener('keydown', function (ev) {
    if (!$('#quiz').classList.contains('active')) return;
    var n = { Digit1: 0, Digit2: 1, Digit3: 2, KeyA: 0, KeyB: 1, KeyC: 2 }[ev.code];
    if (n !== undefined && !answered && order[idx] && order[idx].opts[n]) { choose(n); return; }
    if ((ev.code === 'Enter' || ev.code === 'Space') && answered) { ev.preventDefault(); next(); }
  });

  CG.quiz = { start: start, questions: QUESTIONS };
})();
