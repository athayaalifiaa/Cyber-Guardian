/* Cyber Guardian - config.js
   Semua angka gameplay ada di sini supaya gampang kamu atur sendiri. */
window.CG = window.CG || {};

/* Titik-titik jalur (koordinat stage 1920x1080) mengikuti gambar Jalan.png.
   Musuh berjalan dari titik pertama (di luar layar kiri) sampai server. */
CG.PATH = [
  [-60, 818], [0, 818], [396, 811], [481, 719], [567, 666], [686, 655], [778, 692],
  [807, 778], [824, 884], [877, 943], [963, 952], [1055, 930], [1121, 857], [1187, 807],
  [1273, 807], [1332, 857], [1358, 910], [1418, 949], [1516, 947], [1563, 877], [1563, 712]
];

/* Tempat memasang tower (gambar tempatTower.png). x,y = titik tengah pad. */
CG.SLOTS = [
  { x: 659,  y: 520 },
  { x: 963,  y: 775 },
  { x: 1240, y: 640 },
  { x: 1735, y: 860 },
  { x: 250,  y: 985 },
  { x: 1090, y: 520 }
];

/* Tower awal (sudah ada di file Animate: tower1_mc dan tower2_mc). cx,cy = pusat jangkauan. */
CG.STARTERS = [
  { id: 'tower1_mc', type: 'A', cx: 447, cy: 960 },
  { id: 'tower2_mc', type: 'B', cx: 271, cy: 600 }
];

/* Tower. Tipe A = Firewall (damage besar), tipe B = Antivirus (memperlambat virus). */
CG.TOWERS = {
  A: { name: 'Firewall', desc: 'Damage besar', cost: 100, range: 380, rate: 1.7, dmg: 28, bulletSpeed: 950, slow: 0, slowTime: 0,
       dmgMul: [1, 1.7, 2.6], rateMul: [1, 1.15, 1.3], rangeAdd: [0, 30, 60], upCost: [0, 80, 120],
       w: 183, h: 244, cls: 'tA', icon: 'towerA3',
       bullet: [ { img: 'tembakA1png', w: 69, h: 66, rot: false }, { img: 'tembakA2', w: 81, h: 60, rot: true }, { img: 'tembakA2', w: 97, h: 72, rot: true } ] },
  B: { name: 'Antivirus', desc: 'Memperlambat virus', cost: 130, range: 340, rate: 1.4, dmg: 14, bulletSpeed: 720, slow: 0.45, slowTime: 1.6,
       dmgMul: [1, 1.7, 2.6], rateMul: [1, 1.15, 1.3], rangeAdd: [0, 30, 60], upCost: [0, 90, 130],
       w: 170, h: 286, cls: 'tB', icon: 'TowerB1',
       bullet: [ { img: 'Bullet2', w: 43, h: 48, rot: false }, { img: 'Bullet2', w: 52, h: 58, rot: false }, { img: 'Bullet2', w: 62, h: 69, rot: false } ] }
};

/* Musuh. w,h = ukuran gambar di stage (ukuran simbol Flash x 0.8). */
CG.ENEMIES = {
  spy:  { name: 'Spyware',    img: 'Spyware',        w: 143, h: 112, hp: 40,   speed: 110, reward: 8,   dmg: 1 },
  mal:  { name: 'Malware',    img: 'malware',        w: 148, h: 139, hp: 90,   speed: 80,  reward: 12,  dmg: 1 },
  ran:  { name: 'Ransomware', img: 'ransomware',     w: 135, h: 130, hp: 210,  speed: 62,  reward: 20,  dmg: 1 },
  boss: { name: 'Horse Ware', img: 'HorsewareBoss',  w: 226, h: 237, hp: 1000, speed: 48,  reward: 100, dmg: 0, boss: true, killsServer: true }
};

/* Data Buddy (frame animasi DataBuddy1..4). h = tinggi gambar asli. */
CG.BUDDY = { speed: 75, hp: 8, damage: 0.6, sendAfter: 1.5, reward: 25, scale: 0.42, frames: ['DataBuddy1', 'DataBuddy2', 'DataBuddy3', 'DataBuddy4'], heights: [313, 294, 286, 319], widths: [267, 242, 249, 242], };

/* Aturan gerbang server: virus kecil boleh lolos maksimal 3 kali (yang ke-4 bikin kalah).
   Horse Ware (bos) kalau sampai masuk = server langsung mati.
   Health bar server: HP 4 -> 0 memakai gambar darah..darah5 (posisi/skala dari HealthBar.xml). */
CG.HEALTH = {
  x: 914.5, y: 34, max: 4, maxLeak: 3,
  frames: [
    { img: 'darah5', tx: -50, w: 486.2, h: 116.8 },  // health0
    { img: 'darah4', tx: -27, w: 456.0, h: 100.8 },  // health1
    { img: 'darah3', tx: -20, w: 455.3, h: 95.9 },   // health2
    { img: 'darah2', tx: -32, w: 451.6, h: 93.9 },   // health3
    { img: 'darah',  tx: -47, w: 496.08, h: 97.2 }   // health4
  ]
};

/* Level. Tiap gelombang = daftar grup [tipe, jumlah, jeda antar musuh (detik), mulai setelah (detik)]. */
CG.WAVE_BONUS = 40;
/* Horse Ware (bos) membuka pintu dan melepas virus kecil selama masih hidup.
   Di level 3 yang isinya bos saja, ini dimatikan (false). Ganti ke true kalau mau dinyalakan lagi. */
CG.BOSS_OPENS_DOOR = false;

/* Level 1 & 2: virus sedikit saja supaya ringan dimainkan anak-anak.
   Level 3: HANYA bos Horse Ware (tanpa virus kecil). bossMinions:false = bos tidak melepas virus tambahan.
   buddyAt = kapan Data Buddy dikirim di tiap gelombang (detik); 0 = langsung, jadi dia jalan duluan di depan bos. */
CG.LEVELS = {
  1: { energy: 260, hpMul: 0.9, waves: [
    [['spy', 4, 2, 0]],
    [['spy', 4, 1.6, 0], ['mal', 2, 2.5, 6]],
    [['mal', 4, 2, 0], ['spy', 4, 1.4, 3]]
  ] },
  2: { energy: 280, hpMul: 1.05, waves: [
    [['mal', 4, 2, 0], ['spy', 4, 1.4, 2]],
    [['ran', 2, 3.5, 0], ['spy', 5, 1.3, 2]],
    [['ran', 3, 3, 0], ['mal', 5, 1.8, 2], ['spy', 4, 1.2, 6]]
  ] },
  3: { energy: 340, hpMul: 1, bossMinions: false, buddyAt: 0, waves: [
    [['boss', 1, 0, 6]],
    [['boss', 1, 0, 6]],
    [['boss', 2, 10, 6]]
  ] }
};
