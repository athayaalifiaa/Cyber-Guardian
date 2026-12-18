/* Cyber Guardian - sim.js
   SIMULASI keamanan digital. Anak-anak menghadapi 7 situasi nyata di layar komputer/HP tiruan
   dan harus memilih tindakan yang benar supaya tidak kena virus. Bahasa dibuat sederhana untuk SD.
   Mau ganti atau menambah situasi? Edit daftar SCENARIOS di bawah.
   Tiap situasi: virus = jenis virus yang muncul kalau salah pilih, ok = nomor pilihan yang benar (mulai 0),
   fb = penjelasan untuk tiap pilihan, habit = ringkasan kebiasaan baik untuk rekap di akhir. */
(function () {
  'use strict';

  var VIRUS = {
    spy:  { name: 'Spyware',    img: 'Spyware' },
    mal:  { name: 'Malware',    img: 'malware' },
    ran:  { name: 'Ransomware', img: 'ransomware' },
    boss: { name: 'Horse Ware', img: 'HorsewareBoss' }
  };

  function cards(head, items) {
    return '<div class="cards-wrap">' + head + '<div class="cards">' +
      items.map(function (t, i) { return '<button type="button" class="sim-opt card-opt" data-i="' + i + '">' + t + '</button>'; }).join('') +
      '</div></div>';
  }

  var SCENARIOS = [
    { title: 'Internet', virus: 'spy', ok: 2,
      story: 'Kamu sedang main di internet. Tiba-tiba muncul pop-up besar di layar!',
      task: 'Apa yang kamu klik?',
      screen: '<div class="web"><div class="lines"></div><div class="lines l2"></div>' +
        '<div class="popup"><button type="button" class="sim-opt pop-x" data-i="2" aria-label="Tutup pop-up">X</button>' +
        '<div class="pop-title">SELAMAT!!!</div><div class="pop-text">Kamu pemenang <b>HP GRATIS</b>!<br>Klik sekarang sebelum hangus!</div>' +
        '<button type="button" class="sim-opt pop-big" data-i="0">AMBIL HADIAH SEKARANG</button>' +
        '<button type="button" class="sim-opt pop-small" data-i="1">Isi nama dan alamat rumah, lalu kirim</button></div></div>',
      fb: ['Kamu menekan tombol hadiah. Itu jebakan! Spyware masuk dan mulai mengintip datamu.',
           'Kamu memberi nama dan alamat rumah. Spyware mencurinya, dan orang jahat jadi tahu tempat tinggalmu.',
           'Hebat! Kamu menutup pop-up dengan tombol X. Hadiah gratis dari internet hampir selalu jebakan.'],
      habit: 'Tutup pop-up hadiah gratis, jangan isi data pribadi' },

    { title: 'Pesan Masuk', virus: 'mal', ok: 2,
      story: 'Ada pesan dari nomor yang tidak kamu kenal. Isinya menawarkan hadiah.',
      task: 'Apa yang kamu lakukan?',
      screen: '<div class="chat"><div class="chat-head"><div class="avatar">?</div><div><b>Nomor tidak dikenal</b><small>+62 8xx-xxxx-xxxx</small></div></div>' +
        '<div class="chat-body"><div class="bubble">Hai adik! Mau 1000 diamond GRATIS? Klik link ini ya:<br>' +
        '<button type="button" class="sim-opt link" data-i="0">http://diamond-gratis.xyz</button></div></div>' +
        '<div class="chat-actions"><button type="button" class="sim-opt act" data-i="1">Balas: "Kamu siapa?"</button>' +
        '<button type="button" class="sim-opt act" data-i="2">Hapus pesan, lalu ceritakan ke orang tua atau guru</button></div></div>',
      fb: ['Kamu klik link-nya. Malware langsung terunduh ke perangkatmu!',
           'Kalau dibalas, orang asing tahu nomormu aktif dan akan terus mengirim link jahat.',
           'Pintar! Pesan dihapus dan kamu memberi tahu orang dewasa.'],
      habit: 'Jangan klik link dari orang yang tidak dikenal' },

    { title: 'Mau Main Game', virus: 'boss', ok: 1,
      story: 'Kamu ingin main game baru. Ada situs yang menawarkan game gratis.',
      task: 'Dari mana kamu mengunduh game itu?',
      screen: '<div class="web"><div class="urlbar">game-seru-gratis.biz</div><div class="site-title">GAME SERU 100% GRATIS!</div>' +
        '<button type="button" class="sim-opt dl" data-i="0">DOWNLOAD GAME_SERU.exe</button>' +
        '<div class="choices"><button type="button" class="sim-opt act" data-i="1">Cari di toko aplikasi resmi (Play Store / App Store) bersama orang tua</button>' +
        '<button type="button" class="sim-opt act" data-i="2">Minta teman mengirim file game lewat chat</button></div></div>',
      fb: ['File itu menyamar jadi game, padahal Horse Ware! Diam-diam dia membuka pintu untuk virus lain.',
           'Tepat! Toko aplikasi resmi memeriksa aplikasinya dulu, dan orang tua bisa membantu.',
           'File dari teman bisa saja sudah terkena virus, dan kamu tidak tahu aslinya.'],
      habit: 'Unduh game hanya dari toko resmi, izin dulu ke orang tua' },

    { title: 'Di Sekolah', virus: 'mal', ok: 1,
      story: 'Di kelas kamu menemukan flashdisk yang tidak ada pemiliknya.',
      task: 'Apa yang kamu lakukan dengan flashdisk itu?',
      screen: cards('<div class="usb-wrap"><div class="usb"><i></i></div><div class="usb-text">Flashdisk tidak dikenal<br><small>ditemukan di lantai kelas</small></div></div>',
        ['Colokkan ke komputer sekolah untuk melihat isinya', 'Serahkan ke guru', 'Bawa pulang dan colok ke laptop di rumah']),
      fb: ['Flashdisk asing bisa menyimpan Malware yang langsung menyebar ke komputer sekolah.',
           'Benar! Guru tahu cara memeriksanya dengan aman dan bisa mencari pemiliknya.',
           'Di rumah pun virusnya tetap menyebar, ke laptop keluargamu.'],
      habit: 'Jangan colok flashdisk yang tidak dikenal' },

    { title: 'Akun Game', virus: 'spy', ok: 2,
      story: 'Kamu membuat akun game baru. Sekarang kamu harus memilih password.',
      task: 'Password mana yang paling kuat?',
      screen: cards('<div class="pw-head">Buat password untuk akun game kamu</div>', ['123456', 'Budi2015', 'Kc!7_bintang#92']),
      fb: ['Password "123456" sangat mudah ditebak. Spyware dan orang jahat bisa membukanya dalam sekejap.',
           'Nama dan tahun lahir gampang ditebak orang lain.',
           'Keren! Panjang dan campuran huruf besar, huruf kecil, angka, dan simbol. Jangan beri tahu siapa pun ya!'],
      habit: 'Pakai password yang kuat dan rahasia' },

    { title: 'Komputer Terkunci', virus: 'ran', ok: 1,
      story: 'Tiba-tiba layar komputer berubah merah dan semua file terkunci!',
      task: 'Apa yang harus kamu lakukan?',
      screen: cards('<div class="lock-head"><div class="lock-title">SEMUA FILE KAMU TERKUNCI!</div><div class="lock-text">Kirim uang Rp 500.000 agar file dibuka.<br>Waktu tersisa: 23:59:59</div></div>',
        ['Bayar uangnya supaya file terbuka', 'Matikan internet, lalu lapor ke orang dewasa', 'Tekan semua tombol sampai tulisannya hilang']),
      fb: ['Jangan bayar! Uangmu diambil penjahat dan file belum tentu dibuka.',
           'Tepat! Internet dimatikan supaya virus tidak menyebar, lalu orang dewasa membantumu.',
           'Menekan tombol sembarangan bisa membuat virus makin menyebar.'],
      habit: 'Kalau file terkunci, jangan bayar. Lapor orang dewasa' },

    { title: 'Pemberitahuan', virus: 'mal', ok: 1,
      story: 'Muncul pemberitahuan: ada pembaruan keamanan untuk perangkatmu.',
      task: 'Apa yang kamu lakukan?',
      screen: cards('<div class="upd-head"><div class="upd-icon">!</div><div>Ada pembaruan keamanan<br><small>Perangkatmu perlu diperbarui</small></div></div>',
        ['Abaikan saja, tidak usah diperbarui', 'Pasang update resmi lewat Pengaturan, bersama orang tua', 'Unduh "update" dari link di pesan']),
      fb: ['Kalau update diabaikan terus, celah keamanan terbuka dan virus gampang masuk.',
           'Bagus! Update resmi menutup celah keamanan. Antivirus juga harus selalu menyala.',
           'Update palsu dari link pesan itu Malware yang menyamar!'],
      habit: 'Pasang update dan antivirus yang resmi' }
  ];

  var $ = function (s) { return document.querySelector(s); };
  var box = $('#sim-box');
  var idx = 0, answered = false, results = [];

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function mistakes() { return results.filter(function (r) { return r === false; }).length; }
  function safety() { return Math.round((SCENARIOS.length - mistakes()) / SCENARIOS.length * 100); }

  function start() { idx = 0; results = []; renderScene(); }

  function renderScene() {
    answered = false;
    var sc = SCENARIOS[idx], dots = '';
    for (var i = 0; i < SCENARIOS.length; i++) dots += '<i class="' + (i < idx ? 'done' : (i === idx ? 'now' : '')) + '"></i>';
    box.innerHTML =
      '<div class="panel sim-panel">' +
        '<img class="rib hd" src="assets/ribbon_simulasi.png" alt="Simulasi Keamanan" draggable="false">' +
        '<div class="q-top"><span class="q-count">Situasi ' + (idx + 1) + ' dari ' + SCENARIOS.length + '</span><div class="q-dots">' + dots + '</div></div>' +
        '<div class="sim-grid">' +
          '<div class="sim-device"><div class="dev-bar"><i></i><i></i><i></i><span>' + esc(sc.title) + '</span></div><div class="dev-screen" id="dev-screen">' + sc.screen + '</div></div>' +
          '<div class="sim-side">' +
            '<div class="guide"><img src="assets/DataBuddy1.png" alt="Data Buddy" draggable="false"><div class="speech">' + esc(sc.story) + '</div></div>' +
            '<div class="sim-task">' + esc(sc.task) + '</div>' +
            '<div class="sim-meter-wrap"><span>Keamanan komputer</span><div class="sim-meter"><i id="sim-meter-fill" style="width:' + safety() + '%"></i></div><b id="sim-meter-val">' + safety() + '%</b></div>' +
            '<div class="sim-fb" id="sim-fb"></div>' +
            '<button class="btn q-next" id="sim-next" type="button" aria-label="Lanjut"><img src="assets/Lanjut.png" alt="Lanjut" draggable="false"></button>' +
          '</div>' +
        '</div>' +
      '</div>';
    Array.prototype.forEach.call(box.querySelectorAll('.sim-opt'), function (b) {
      b.addEventListener('click', function () { choose(parseInt(b.dataset.i, 10)); });
    });
    $('#sim-next').addEventListener('click', next);
  }

  function choose(i) {
    if (answered) return;
    answered = true;
    var sc = SCENARIOS[idx], ok = (i === sc.ok);
    results[idx] = ok;
    Array.prototype.forEach.call(box.querySelectorAll('.sim-opt'), function (b) {
      var n = parseInt(b.dataset.i, 10);
      b.disabled = true;
      if (n === i) b.classList.add(ok ? 'right' : 'wrong');
      else if (n === sc.ok) b.classList.add('hint');
      else b.classList.add('dim');
    });
    var screen = $('#dev-screen');
    if (ok) {
      var sh = document.createElement('div'); sh.className = 'sim-shield'; sh.textContent = 'AMAN';
      screen.appendChild(sh); sh.addEventListener('animationend', function () { sh.remove(); });
      CG.audio.play('buddy');
    } else {
      var v = VIRUS[sc.virus], im = document.createElement('img');
      im.className = 'sim-virus'; im.src = 'assets/' + v.img + '.png'; im.alt = v.name; im.draggable = false;
      screen.appendChild(im); im.addEventListener('animationend', function () { im.remove(); });
      screen.classList.add('glitch'); setTimeout(function () { screen.classList.remove('glitch'); }, 700);
      CG.audio.play('leak');
    }
    var fb = $('#sim-fb');
    fb.className = 'sim-fb show ' + (ok ? 'good' : 'bad');
    fb.innerHTML = '<strong>' + (ok ? 'Benar! Hebat!' : 'Oh tidak! ' + esc(VIRUS[sc.virus].name) + ' masuk!') + '</strong><span>' + esc(sc.fb[i]) + '</span>' +
      (ok ? '' : '<span class="right-ans">Yang benar: ' + esc(sc.fb[sc.ok].replace(/^(Benar|Tepat|Hebat|Pintar|Bagus|Keren)[!.]\s*/, '')) + '</span>');
    var pct = safety();
    $('#sim-meter-fill').style.width = pct + '%';
    $('#sim-meter-fill').className = pct < 60 ? 'low' : (pct < 85 ? 'mid' : '');
    $('#sim-meter-val').textContent = pct + '%';
    $('#sim-next').classList.add('show');
  }

  function next() {
    if (!answered) return;
    CG.audio.play('click');
    idx++;
    if (idx >= SCENARIOS.length) renderResult(); else renderScene();
  }

  function renderResult() {
    var wrong = mistakes(), stars = wrong <= 1 ? 3 : (wrong <= 3 ? 2 : 1);
    var title = wrong <= 1 ? 'Hebat sekali!' : (wrong <= 3 ? 'Bagus!' : 'Ayo semangat!');
    var ribbon = wrong <= 1 ? 'ribbon_hebat_sekali' : (wrong <= 3 ? 'ribbon_bagus' : 'ribbon_ayo_semangat');
    var msg = wrong <= 1 ? 'Kamu tahu cara menjaga komputer dari virus!'
            : wrong <= 3 ? 'Sedikit lagi! Baca kebiasaan yang bertanda silang di bawah ya.'
            : 'Tidak apa-apa. Baca kebiasaan di bawah, lalu coba simulasinya lagi!';
    var starHtml = '';
    for (var i = 0; i < 3; i++) starHtml += '<img src="assets/' + (i < stars ? 'ui_star_on' : 'ui_star_off') + '.png" alt="" draggable="false">';
    var habits = SCENARIOS.map(function (s, k) {
      return '<li class="' + (results[k] ? 'ok' : 'no') + '"><b>' + (results[k] ? '✓' : '✗') + '</b><span>' + esc(s.habit) + '</span></li>';
    }).join('');
    box.innerHTML =
      '<div class="panel sim-panel sim-result">' +
        '<img class="rib hd" src="assets/' + ribbon + '.png" alt="' + title + '" draggable="false">' +
        '<div class="sim-res-top"><div class="q-stars">' + starHtml + '</div><div class="sim-res-text"><strong>' + msg + '</strong>' +
        '<span>Keamanan komputermu: ' + safety() + '%</span></div></div>' +
        '<div class="habit-title">7 Kebiasaan Aman Supaya Tidak Kena Virus</div>' +
        '<ul class="habits">' + habits + '</ul>' +
        '<div class="res-btns">' +
          '<button class="btn res-again" id="sim-again" type="button" aria-label="Ulangi simulasi"><img src="assets/mulailagi.png" alt="Ulangi simulasi" draggable="false"></button>' +
          '<button class="btn res-home" id="sim-home" type="button" aria-label="Home"><img src="assets/Home.png" alt="Home" draggable="false"></button>' +
        '</div>' +
      '</div>';
    CG.audio.play(wrong <= 3 ? 'win' : 'wave');
    $('#sim-again').addEventListener('click', function () { CG.audio.play('click'); start(); });
    $('#sim-home').addEventListener('click', function () { CG.audio.play('click'); CG.nav.goto('home'); });
  }

  document.addEventListener('keydown', function (ev) {
    var sec = $('#sim');
    if (!sec || !sec.classList.contains('active')) return;
    var n = { Digit1: 0, Digit2: 1, Digit3: 2 }[ev.code];
    if (n !== undefined && !answered) { var b = box.querySelector('.sim-opt[data-i="' + n + '"]'); if (b) b.click(); return; }
    if ((ev.code === 'Enter' || ev.code === 'Space') && answered && $('#sim-next')) { ev.preventDefault(); next(); }
  });

  CG.sim = { start: start, scenarios: SCENARIOS };
})();
