/* Cyber Guardian - game.js
   Logika permainan tower defense. Semua posisi memakai koordinat stage 1920x1080. */
(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var img = function (n) { return 'assets/' + n + '.png'; };

  var gameEl = $('#game');
  var L = { pads: $('#layer-pads'), enemy: $('#layer-enemy'), buddy: $('#layer-buddy'), towers: $('#layer-towers'), bullet: $('#layer-bullet'), fx: $('#layer-fx') };
  var rangeEl = $('#range'), popup = $('#popup'), serverEl = $('#server_mc'), healthEl = $('#healthBar_mc');
  var leakEl = $('#leak-info');
  var vEnergy = $('#v-energy'), vWave = $('#v-wave'), vData = $('#v-data');
  var btnWave = $('#btn-wave'), waveLabel = $('#wave-label'), btnSpeed = $('#btn-speed');
  var modal = $('#modal-result'), pauseModal = $('#modal-pause'), btnPause = $('#btn-pause');

  function setSpeedImg(n) { var im = btnSpeed.querySelector('img'); im.src = 'assets/btn_speed_x' + n + '.png'; im.alt = 'Kecepatan x' + n; }

  var S = null, running = false, lastT = 0, raf = 0;

  /* ---------- jalur (Catmull-Rom dari titik kontrol) ---------- */
  var path = (function () {
    var c = CG.PATH, P = [c[0]].concat(c, [c[c.length - 1]]), pts = [], i, s;
    function cr(p0, p1, p2, p3, t) {
      var r = [];
      for (var k = 0; k < 2; k++) r[k] = 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t);
      return r;
    }
    for (i = 1; i < P.length - 2; i++) for (s = 0; s < 24; s++) pts.push(cr(P[i - 1], P[i], P[i + 1], P[i + 2], s / 24));
    pts.push(c[c.length - 1]);
    var cum = [0];
    for (i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts: pts, cum: cum, len: cum[cum.length - 1] };
  })();

  function posAt(d) {
    var cum = path.cum, pts = path.pts;
    if (d <= 0) return pts[0];
    if (d >= path.len) return pts[pts.length - 1];
    var lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (cum[mid] <= d) lo = mid; else hi = mid; }
    var t = (d - cum[lo]) / (cum[hi] - cum[lo] || 1);
    return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * t, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * t];
  }

  /* ---------- HUD ---------- */
  function setEnergy(v) { S.energy = Math.max(0, Math.round(v)); vEnergy.textContent = S.energy; refreshPopupAfford(); }
  function updateHud() {
    vEnergy.textContent = S.energy;
    vWave.textContent = S.wave + '/' + S.totalWaves;
    vData.textContent = S.buddySaved + '/' + S.totalWaves;
    var canStart = S.status === 'ready';
    btnWave.disabled = !canStart;
    btnWave.classList.toggle('off', !canStart);
    waveLabel.textContent = canStart ? 'Mulai Gelombang ' + (S.wave + 1) : (S.status === 'wave' ? 'Gelombang ' + S.wave : '');
    waveLabel.style.visibility = (S.status === 'ready' || S.status === 'wave') ? 'visible' : 'hidden';
  }
  function updateHealth() {
    var f = CG.HEALTH.frames[Math.max(0, Math.min(CG.HEALTH.max, S.hp))];
    healthEl.src = img(f.img);
    healthEl.style.left = (CG.HEALTH.x + f.tx) + 'px';
    healthEl.style.top = CG.HEALTH.y + 'px';
    healthEl.style.width = f.w + 'px';
    healthEl.style.height = f.h + 'px';
    var leaks = CG.HEALTH.max - S.hp, shown = Math.min(CG.HEALTH.maxLeak, leaks);
    leakEl.textContent = S.loseReason === 'boss' ? 'Horse Ware masuk! Server mati!' : 'Virus lolos: ' + shown + '/' + CG.HEALTH.maxLeak;
    leakEl.classList.toggle('danger', leaks >= CG.HEALTH.maxLeak || S.loseReason === 'boss');
  }
  function toast(msg) { if (CG.toast) CG.toast(msg); }

  function floatText(text, x, y, cls) {
    var f = el('div', 'float ' + (cls || ''), text);
    f.style.setProperty('--x', (x - 60) + 'px'); f.style.setProperty('--y', (y - 30) + 'px');
    L.fx.appendChild(f);
    f.addEventListener('animationend', function () { f.remove(); });
  }
  function burst(x, y, scale) {
    var b = el('img', 'hitfx'); b.src = img('tembakA3'); b.draggable = false;
    var w = 207 * scale, h = 178 * scale;
    b.style.width = w + 'px'; b.style.height = h + 'px';
    b.style.setProperty('--x', (x - w / 2) + 'px'); b.style.setProperty('--y', (y - h / 2) + 'px');
    L.fx.appendChild(b);
    b.addEventListener('animationend', function () { b.remove(); });
  }

  /* titik bidik: untuk Data Buddy diarahkan ke badannya (bukan ke kakinya di jalur) */
  function aim(t) { return t.isBuddy ? [t.x, t.y - 45] : [t.x, t.y]; }

  /* ---------- reset / mulai level ---------- */
  function clearDynamic() {
    [L.pads, L.enemy, L.buddy, L.bullet, L.fx].forEach(function (l) { l.innerHTML = ''; });
    Array.prototype.slice.call(L.towers.querySelectorAll('.tower[data-dyn]')).forEach(function (t) { t.remove(); });
    hidePopup();
  }

  function start(level) {
    var cfg = CG.LEVELS[level];
    clearDynamic();
    modal.classList.remove('open'); pauseModal.classList.remove('open'); gameEl.classList.remove('paused');
    CG.music.play(level >= 3 ? 'boss' : 'game'); CG.music.duck(1);
    S = { level: level, cfg: cfg, wave: 0, totalWaves: cfg.waves.length, status: 'ready', energy: cfg.energy, hp: CG.HEALTH.max,
          enemies: [], buddies: [], bullets: [], towers: [], spawns: [], waveT: 0, speed: 1, killed: 0, buddySaved: 0, buddyLost: 0,
          selected: null, bossT: 0, endT: 0, pads: [], loseReason: '', paused: false };
    setSpeedImg(1);
    hintShown = false; buddyWarned = false;
    CG.STARTERS.forEach(function (st) {
      var e = document.getElementById(st.id);
      e.dataset.frame = '0';
      var t = makeTower(st.type, st.cx, st.cy, e);
      t.starter = true;
    });
    CG.SLOTS.forEach(function (sl) { makePad(sl); });
    updateHud(); updateHealth();
    if (!running) { running = true; lastT = performance.now(); raf = requestAnimationFrame(loop); }
  }

  function stop() { running = false; cancelAnimationFrame(raf); hidePopup(); pauseModal.classList.remove('open'); gameEl.classList.remove('paused'); if (S) S.paused = false; }

  /* ---------- pad & tower ---------- */
  function makePad(sl) {
    var b = el('button', 'pad', '<img src="' + img('tempatTower') + '" alt="Tempat tower" draggable="false">');
    b.type = 'button';
    b.style.left = (sl.x - 107) + 'px'; b.style.top = (sl.y - 87) + 'px';
    b.addEventListener('click', function (ev) { ev.stopPropagation(); CG.audio.play('click'); openBuild(sl, b); });
    L.pads.appendChild(b);
    sl.el = b; sl.used = false;
    S.pads.push(sl);
  }

  function makeTower(type, cx, cy, existing) {
    var def = CG.TOWERS[type], e = existing;
    if (!e) {
      e = el('div', 'tower ' + def.cls);
      e.dataset.dyn = '1'; e.dataset.frame = '0'; e.dataset.type = type;
      var imgs = { A: ['towerA3', 'toweA2', 'towerA1'], B: ['TowerB1', 'TowerB2', 'TowerB3'] }[type];
      e.innerHTML = imgs.map(function (n, i) { return '<img class="f' + i + '" src="' + img(n) + '" alt="" draggable="false">'; }).join('');
      e.style.left = (cx - def.w / 2) + 'px';
      e.style.top = (cy + 52 - def.h) + 'px';
      L.towers.appendChild(e);
    }
    var badge = e.querySelector('.lvl');
    if (badge) badge.remove();
    var t = { type: type, def: def, lv: 0, cx: cx, cy: cy, cd: 0, firing: 0, el: e, invested: def.cost, starter: false };
    e.classList.remove('sel');
    e.onclick = function (ev) { ev.stopPropagation(); CG.audio.play('click'); openTower(t); };
    S.towers.push(t);
    return t;
  }

  function tStats(t) {
    var d = t.def, lv = t.lv;
    return { dmg: d.dmg * d.dmgMul[lv], rate: d.rate * d.rateMul[lv], range: d.range + d.rangeAdd[lv] };
  }

  /* ---------- popup (bangun / upgrade) ---------- */
  function placePopup(x, y) {
    popup.style.display = 'flex';
    var w = popup.offsetWidth, h = popup.offsetHeight;
    var left = Math.min(1920 - w - 12, Math.max(12, x - w / 2));
    var top = y - h - 140; if (top < 150) top = y + 70;
    popup.style.left = left + 'px'; popup.style.top = top + 'px';
  }
  function hidePopup() {
    popup.style.display = 'none'; popup.innerHTML = '';
    rangeEl.style.display = 'none';
    if (S) { S.selected = null; S.towers.forEach(function (t) { t.el.classList.remove('sel'); }); }
  }
  function showRange(x, y, r) {
    rangeEl.style.display = 'block';
    rangeEl.style.left = (x - r) + 'px'; rangeEl.style.top = (y - r) + 'px';
    rangeEl.style.width = (r * 2) + 'px'; rangeEl.style.height = (r * 2) + 'px';
  }
  function refreshPopupAfford() {
    Array.prototype.forEach.call(popup.querySelectorAll('[data-cost]'), function (b) {
      b.classList.toggle('poor', S && S.energy < parseInt(b.dataset.cost, 10));
    });
  }

  function openBuild(sl, padEl) {
    hidePopup();
    S.selected = { slot: sl };
    popup.innerHTML = '<div class="ptitle">Pasang Tower</div><div class="prow">' +
      ['A', 'B'].map(function (k) {
        var d = CG.TOWERS[k];
        return '<button type="button" class="pbtn" data-build="' + k + '" data-cost="' + d.cost + '"><img src="' + img(d.icon) + '" alt="" draggable="false"><strong>' + d.name + '</strong><small>' + d.desc + '</small><em>' + d.cost + '</em></button>';
      }).join('') + '</div>';
    Array.prototype.forEach.call(popup.querySelectorAll('[data-build]'), function (b) {
      b.addEventListener('mouseenter', function () { var d = CG.TOWERS[b.dataset.build]; showRange(sl.x, sl.y - 50, d.range); });
      b.addEventListener('click', function (ev) { ev.stopPropagation(); buildTower(sl, b.dataset.build); });
    });
    refreshPopupAfford();
    placePopup(sl.x, sl.y);
    showRange(sl.x, sl.y - 50, CG.TOWERS.A.range);
  }

  function buildTower(sl, type) {
    var d = CG.TOWERS[type];
    if (S.energy < d.cost) { toast('Energi tidak cukup'); return; }
    setEnergy(S.energy - d.cost);
    var t = makeTower(type, sl.x, sl.y - 50);
    t.slot = sl; sl.used = true; sl.el.style.display = 'none';
    CG.audio.play('build');
    burst(sl.x, sl.y - 30, 0.5);
    hidePopup();
  }

  function openTower(t) {
    hidePopup();
    S.selected = { tower: t };
    t.el.classList.add('sel');
    var st = tStats(t), maxed = t.lv >= 2;
    var up = maxed ? '<button type="button" class="pbtn poor" disabled><strong>Level Maks</strong><small>Sudah maksimal</small></button>' :
      '<button type="button" class="pbtn" data-up="1" data-cost="' + t.def.upCost[t.lv + 1] + '"><strong>Upgrade</strong><small>Lv ' + (t.lv + 1) + ' → Lv ' + (t.lv + 2) + '</small><em>' + t.def.upCost[t.lv + 1] + '</em></button>';
    var sell = t.starter ? '' : '<button type="button" class="pbtn sell" data-sell="1"><strong>Jual</strong><small>Kembalikan energi</small><em>+' + Math.floor(t.invested * 0.6) + '</em></button>';
    popup.innerHTML = '<div class="ptitle">' + t.def.name + ' · Lv ' + (t.lv + 1) + '</div><div class="pstat">Damage ' + Math.round(st.dmg) + ' · Jangkauan ' + Math.round(st.range) + (t.def.slow ? ' · Perlambat ' + Math.round(t.def.slow * 100) + '%' : '') + '</div><div class="prow">' + up + sell + '</div>';
    var ub = popup.querySelector('[data-up]');
    if (ub) ub.addEventListener('click', function (ev) { ev.stopPropagation(); upgradeTower(t); });
    var sb = popup.querySelector('[data-sell]');
    if (sb) sb.addEventListener('click', function (ev) { ev.stopPropagation(); sellTower(t); });
    refreshPopupAfford();
    placePopup(t.cx, t.cy - (t.def.h / 2) + 40);
    showRange(t.cx, t.cy, st.range);
  }

  function upgradeTower(t) {
    var cost = t.def.upCost[t.lv + 1];
    if (S.energy < cost) { toast('Energi tidak cukup'); return; }
    setEnergy(S.energy - cost);
    t.lv++; t.invested += cost;
    var b = t.el.querySelector('.lvl') || t.el.appendChild(el('span', 'lvl'));
    b.textContent = 'Lv ' + (t.lv + 1);
    CG.audio.play('build');
    burst(t.cx, t.cy, 0.55);
    openTower(t);
  }

  function sellTower(t) {
    setEnergy(S.energy + Math.floor(t.invested * 0.6));
    if (t.slot) { t.slot.used = false; t.slot.el.style.display = ''; }
    t.el.remove();
    S.towers.splice(S.towers.indexOf(t), 1);
    CG.audio.play('click');
    hidePopup();
  }

  gameEl.addEventListener('click', function (ev) {
    if (!S || popup.contains(ev.target)) return;
    hidePopup();
  });
  popup.addEventListener('click', function (ev) { ev.stopPropagation(); });

  /* ---------- gelombang ---------- */
  function startWave() {
    if (!S || S.status !== 'ready') return;
    hidePopup();
    var groups = S.cfg.waves[S.wave];
    S.wave++;
    S.spawns = [];
    groups.forEach(function (g) {
      for (var k = 0; k < g[1]; k++) S.spawns.push({ t: g[3] + k * g[2], type: g[0] });
    });
    var lastT = S.spawns.reduce(function (m, x) { return Math.max(m, x.t); }, 0);
    S.spawns.push({ t: S.cfg.buddyAt != null ? S.cfg.buddyAt : lastT + CG.BUDDY.sendAfter, type: 'buddy' });
    S.spawns.sort(function (a, b) { return a.t - b.t; });
    S.waveT = 0; S.status = 'wave';
    CG.audio.play('wave');
    if (!hintShown) { hintShown = true; toast('Klik virus untuk menembak dengan tower!'); }
    if (groups.some(function (g) { return g[0] === 'boss'; })) toast('Waspada! Horse Ware datang!');
    updateHud();
  }

  function spawnEnemy(type, dist) {
    var def = CG.ENEMIES[type];
    var e = el('div', 'enemy ' + type);
    e.style.width = def.w + 'px'; e.style.height = def.h + 'px';
    var im = el('img'); im.src = img(def.img); im.draggable = false;
    im.style.animationDelay = (-Math.random() * 0.6) + 's';
    e.appendChild(im);
    var bar = el('div', 'ebar', '<i></i>'); e.appendChild(bar);
    L.enemy.appendChild(e);
    var en = { type: type, def: def, hp: def.hp * S.cfg.hpMul, max: def.hp * S.cfg.hpMul, dist: dist || 0, slowT: 0, slowF: 1, el: e, bar: bar.firstChild, x: 0, y: 0, dead: false };
    e._en = en;
    S.enemies.push(en);
    placeEnemy(en);
    return en;
  }
  function placeEnemy(en) {
    var p = posAt(en.dist);
    en.x = p[0]; en.y = p[1] - 14;
    en.el.style.transform = 'translate(' + (en.x - en.def.w / 2) + 'px,' + (en.y - en.def.h / 2) + 'px)';
  }

  function spawnBuddy() {
    var B = CG.BUDDY;
    var e = el('div', 'buddy', '<img alt="" draggable="false"><div class="bbar"><i></i></div>');
    L.buddy.appendChild(e);
    var bd = { isBuddy: true, dead: false, dist: 0, hp: B.hp, max: B.hp, f: 0, ft: 0, shotT: 0, byPlayer: false, el: e, im: e.firstChild, bar: e.querySelector('i'), x: 0, y: 0 };
    e._bd = bd;
    S.buddies.push(bd);
    toast('Data Buddy lewat! Lindungi dia!');
  }

  /* ---------- kerusakan / kematian ---------- */
  function damageEnemy(en, d, slow, slowT) {
    if (en.dead) return;
    en.hp -= d;
    if (slow && !en.def.boss) { en.slowF = 1 - slow; en.slowT = slowT; en.el.classList.add('slow'); }
    if (en.hp <= 0) killEnemy(en);
    else en.bar.style.width = Math.max(0, en.hp / en.max * 100) + '%';
  }
  function killEnemy(en) {
    en.dead = true;
    setEnergy(S.energy + en.def.reward);
    floatText('+' + en.def.reward, en.x, en.y - 30, 'gold');
    burst(en.x, en.y, en.def.boss ? 1.3 : 0.6);
    CG.audio.play('kill');
    S.killed++;
    en.el.remove();
  }
  function leakEnemy(en) {
    en.dead = true; en.el.remove();
    var gx = CG.PATH[CG.PATH.length - 1][0], gy = CG.PATH[CG.PATH.length - 1][1];
    if (en.def.killsServer) {
      // Horse Ware masuk gerbang -> server langsung mati
      S.hp = 0; S.loseReason = 'boss';
      floatText('Horse Ware masuk!', gx, gy - 40, 'red');
    } else {
      S.hp = Math.max(0, S.hp - en.def.dmg);
      floatText('Lolos!', gx, gy - 40, 'red');
    }
    updateHealth();
    serverEl.classList.remove('hit'); void serverEl.offsetWidth; serverEl.classList.add('hit');
    CG.audio.play('leak');
    if (S.hp > 0 && CG.HEALTH.max - S.hp === CG.HEALTH.maxLeak) toast('Awas! Satu virus lagi yang lolos, kamu kalah!');
  }

  /* ---------- update ---------- */
  function update(dt) {
    var i, j, en, t, b;

    if (S.status === 'wave') {
      S.waveT += dt;
      while (S.spawns.length && S.spawns[0].t <= S.waveT) {
        var sp = S.spawns.shift();
        if (sp.type === 'buddy') spawnBuddy(); else spawnEnemy(sp.type);
      }
      // Horse Ware membuka pintu bagi virus lain
      var boss = CG.BOSS_OPENS_DOOR ? S.enemies.filter(function (e) { return e.def.boss && !e.dead; })[0] : null;
      if (boss && S.cfg.bossMinions !== false) {
        S.bossT += dt;
        if (S.bossT >= 3.2) {
          S.bossT = 0;
          spawnEnemy('spy', Math.max(0, boss.dist - 40));
          floatText('Pintu terbuka!', boss.x, boss.y - 90, 'red');
        }
      }
    }

    // musuh
    for (i = S.enemies.length - 1; i >= 0; i--) {
      en = S.enemies[i];
      if (en.dead) { S.enemies.splice(i, 1); continue; }
      if (en.slowT > 0) { en.slowT -= dt; if (en.slowT <= 0) { en.slowF = 1; en.el.classList.remove('slow'); } }
      en.dist += en.def.speed * en.slowF * dt;
      if (en.dist >= path.len) { leakEnemy(en); S.enemies.splice(i, 1); continue; }
      if (en.def.boss && !en.warned && en.dist > path.len * 0.7) { en.warned = true; toast('Horse Ware hampir masuk! Hentikan dia!'); }
      placeEnemy(en);
      en.bar.style.width = Math.max(0, en.hp / en.max * 100) + '%';
    }

    // Data Buddy
    var B = CG.BUDDY;
    for (i = S.buddies.length - 1; i >= 0; i--) {
      b = S.buddies[i];
      b.dist += B.speed * dt;
      b.ft += dt;
      if (b.ft > 0.125) { b.ft = 0; b.f = (b.f + 1) % 4; }
      var p = posAt(b.dist); b.x = p[0]; b.y = p[1];
      var hurt = 0;
      for (j = 0; j < S.enemies.length; j++) {
        en = S.enemies[j];
        if (!en.dead && Math.hypot(en.x - b.x, en.y - b.y) < 80) hurt++;
      }
      if (hurt) b.hp -= hurt * CG.BUDDY.damage * dt;
      b.el.classList.toggle('hurt', hurt > 0);
      if (b.shotT > 0) { b.shotT -= dt; if (b.shotT <= 0) b.el.classList.remove('shot'); }
      b.im.src = img(B.frames[b.f]);
      var bw = B.widths[b.f] * B.scale, bh = B.heights[b.f] * B.scale;
      b.im.style.width = bw + 'px'; b.im.style.height = bh + 'px';
      b.el.style.transform = 'translate(' + (b.x - 60) + 'px,' + (b.y - bh + 30) + 'px)';
      b.bar.style.width = Math.max(0, b.hp / b.max * 100) + '%';
      if (b.hp <= 0) {
        b.dead = true; b.el.remove(); S.buddies.splice(i, 1); S.buddyLost++;
        S.hp = Math.max(0, S.hp - 1); updateHealth();
        burst(b.x, b.y - 45, 0.7);
        floatText(b.byPlayer ? 'Data Buddy hancur!' : 'Data hilang!', b.x, b.y - 80, 'red'); CG.audio.play('leak');
      } else if (b.dist >= path.len) {
        b.dead = true; b.el.remove(); S.buddies.splice(i, 1); S.buddySaved++;
        setEnergy(S.energy + B.reward);
        floatText('Data selamat! +' + B.reward, b.x, b.y - 100, 'green'); CG.audio.play('buddy');
        updateHud();
      }
    }

    // tower: TIDAK menembak otomatis. Hanya mengatur animasi (idle / open / active) dan cooldown.
    for (i = 0; i < S.towers.length; i++) {
      t = S.towers[i];
      var st = tStats(t), alert = false;
      for (j = 0; j < S.enemies.length; j++) {
        en = S.enemies[j];
        if (!en.dead && Math.hypot(en.x - t.cx, en.y - t.cy) <= st.range) { alert = true; break; }
      }
      if (t.cd > 0) t.cd -= dt;
      if (t.firing > 0) t.firing -= dt;
      t.el.dataset.frame = t.firing > 0 ? '2' : (alert ? '1' : '0');
    }

    // peluru
    for (i = S.bullets.length - 1; i >= 0; i--) {
      b = S.bullets[i];
      var live = b.target && !b.target.dead, ap = live ? aim(b.target) : null;
      var tx = live ? ap[0] : b.lx, ty = live ? ap[1] : b.ly;
      b.lx = tx; b.ly = ty;
      var dx = tx - b.x, dy = ty - b.y, dist = Math.hypot(dx, dy), step = b.speed * dt;
      if (dist <= step + 14) {
        if (b.target && !b.target.dead) {
          if (b.target.isBuddy) damageBuddy(b.target, b.dmg);
          else damageEnemy(b.target, b.dmg, b.slow, b.slowT);
          burst(tx, ty, 0.32); CG.audio.play('hit');
        }
        b.el.remove(); S.bullets.splice(i, 1);
        continue;
      }
      b.x += dx / dist * step; b.y += dy / dist * step;
      b.el.style.transform = 'translate(' + (b.x - b.w / 2) + 'px,' + (b.y - b.h / 2) + 'px)' + (b.rot ? ' rotate(' + Math.atan2(dy, dx) + 'rad)' : '');
    }

    // selesai gelombang / level
    if (S.status === 'wave' && !S.spawns.length && !S.enemies.length) {
      if (S.wave >= S.totalWaves) { S.status = 'finishing'; S.endT = 0; }
      else {
        S.status = 'ready';
        setEnergy(S.energy + CG.WAVE_BONUS);
        toast('Gelombang ' + S.wave + ' selesai! +' + CG.WAVE_BONUS + ' energi');
        updateHud();
      }
    }
    if (S.status === 'finishing') {
      S.endT += dt;
      if (!S.buddies.length || S.endT > 25) finish(true);
    }
    if (S.hp <= 0 && S.status !== 'over') finish(false);
  }

  /* ---------- tembak manual: klik virus -> semua tower yang jangkauannya mencakup virus itu menembak ---------- */
  var hintShown = false;
  function fireAt(en) {
    if (!S || S.status === 'over' || S.paused || !en || en.dead) return 0;
    var fired = 0, inRange = 0, ap = aim(en);
    for (var i = 0; i < S.towers.length; i++) {
      var t = S.towers[i], st = tStats(t);
      if (Math.hypot(ap[0] - t.cx, ap[1] - t.cy) > st.range) continue;
      inRange++;
      if (t.cd > 0) continue;
      t.cd = 1 / st.rate; t.firing = 0.16;
      shoot(t, en, st);
      fired++;
    }
    if (en.isBuddy) {
      if (fired) warnBuddy(en);
    } else {
      en.el.classList.remove('targeted'); void en.el.offsetWidth; en.el.classList.add('targeted');
    }
    if (!inRange) floatText('Di luar jangkauan', ap[0], ap[1] - (en.isBuddy ? 60 : en.def.h / 2 + 10), 'red');
    return fired;
  }

  /* Data Buddy juga bisa ditembak. Tapi dia teman kita: kalau sampai hancur, nyawa server berkurang. */
  var buddyWarned = false;
  function warnBuddy(b) {
    floatText('Jangan tembak Data Buddy!', b.x, b.y - 110, 'red');
    if (!buddyWarned) { buddyWarned = true; toast('Awas! Data Buddy itu temanmu. Kalau hancur, datanya hilang!'); }
  }
  function damageBuddy(b, d) {
    if (b.dead) return;
    b.hp -= d / 10; b.byPlayer = true;
    b.shotT = 0.25; b.el.classList.add('shot');
    b.bar.style.width = Math.max(0, b.hp / b.max * 100) + '%';
  }

  L.buddy.addEventListener('pointerdown', function (ev) {
    var node = ev.target.closest ? ev.target.closest('.buddy') : null;
    if (!node || !node._bd) return;
    ev.preventDefault(); ev.stopPropagation();
    fireAt(node._bd);
  });

  L.enemy.addEventListener('pointerdown', function (ev) {
    var node = ev.target.closest ? ev.target.closest('.enemy') : null;
    if (!node || !node._en) return;
    ev.preventDefault(); ev.stopPropagation();
    fireAt(node._en);
  });

  function shoot(t, target, st) {
    var bd = t.def.bullet[t.lv];
    var e = el('img', 'bullet'); e.src = img(bd.img); e.draggable = false;
    e.style.width = bd.w + 'px'; e.style.height = bd.h + 'px';
    L.bullet.appendChild(e);
    var mx = t.cx, my = t.cy - t.def.h * 0.35;
    S.bullets.push({ x: mx, y: my, lx: target.x, ly: target.y, target: target, dmg: st.dmg, slow: t.def.slow, slowT: t.def.slowTime, speed: t.def.bulletSpeed, el: e, w: bd.w, h: bd.h, rot: bd.rot });
    CG.audio.play('shoot');
  }

  /* ---------- hasil ---------- */
  function finish(win) {
    S.status = 'over';
    hidePopup();
    var title = $('#res-title'), text = $('#res-text'), stats = $('#res-stats'), next = $('#res-next');
    title.src = win ? 'assets/ribbon_level_selesai.png' : 'assets/ribbon_game_over.png';
    title.alt = win ? 'Level Selesai!' : 'Game Over';
    text.textContent = win ? 'Server berhasil kamu amankan. Dunia digital selamat!' :
      (S.loseReason === 'boss' ? 'Horse Ware berhasil masuk dan mematikan server! Hentikan dia sebelum sampai gerbang.' : 'Sudah ada 4 virus yang lolos ke server. Coba atur tower lebih baik lagi!');
    stats.innerHTML = '<div><span>Virus dihentikan</span><b>' + S.killed + '</b></div>' +
      '<div><span>Data Buddy selamat</span><b>' + S.buddySaved + '/' + S.totalWaves + '</b></div>' +
      '<div><span>Virus yang lolos</span><b>' + Math.min(CG.HEALTH.maxLeak, CG.HEALTH.max - S.hp) + '/' + CG.HEALTH.maxLeak + '</b></div>';
    if (win && S.level >= 3) {
      text.textContent = 'Hebat! Horse Ware berhasil dihentikan. Yuk kerjakan kuis akhir!';
      CG.unlockQuiz();
    }
    next.style.display = win ? '' : 'none';
    if (win) CG.unlock(S.level + 1);
    CG.audio.play(win ? 'win' : 'lose');
    CG.music.duck(0.25);
    modal.classList.add('open');
    updateHud();
  }

  /* ---------- jeda ---------- */
  function setPause(v) {
    if (!S || !running || S.status === 'over') return;
    S.paused = v;
    pauseModal.classList.toggle('open', v);
    gameEl.classList.toggle('paused', v);
    if (v) hidePopup();
    CG.music.duck(v ? 0.3 : 1);
  }
  btnPause.addEventListener('click', function (ev) { ev.stopPropagation(); CG.audio.play('click'); setPause(true); });
  $('#pz-resume').addEventListener('click', function () { CG.audio.play('click'); setPause(false); });
  $('#pz-again').addEventListener('click', function () { CG.audio.play('click'); start(S.level); });
  $('#pz-home').addEventListener('click', function () { CG.audio.play('click'); stop(); CG.nav.goto('selectLevel'); });
  // otomatis jeda kalau pindah tab / aplikasi
  document.addEventListener('visibilitychange', function () { if (document.hidden) setPause(true); });

  /* ---------- tombol ---------- */
  btnWave.addEventListener('click', function () { CG.audio.play('click'); startWave(); });
  btnSpeed.addEventListener('click', function () {
    if (!S) return;
    S.speed = S.speed === 1 ? 2 : 1;
    setSpeedImg(S.speed);
    CG.audio.play('click');
  });
  $('#btn-game-home').addEventListener('click', function () { CG.audio.play('click'); stop(); CG.nav.goto('selectLevel'); });
  $('#res-again').addEventListener('click', function () { CG.audio.play('click'); start(S.level); });
  $('#res-next').addEventListener('click', function () {
    CG.audio.play('click');
    if (S.level >= 3) { modal.classList.remove('open'); stop(); CG.quiz.start(); CG.nav.goto('quiz'); }
    else start(S.level + 1);
  });
  $('#res-home').addEventListener('click', function () { CG.audio.play('click'); modal.classList.remove('open'); stop(); CG.nav.goto('home'); });
  document.addEventListener('keydown', function (ev) {
    if (!S || !running) return;
    if (ev.code === 'KeyP') { setPause(!S.paused); return; }
    if (ev.code === 'Escape') { if (S.paused) setPause(false); else if (popup.style.display === 'flex') hidePopup(); else setPause(true); return; }
    if (S.paused) return;
    if (ev.code === 'Space') { ev.preventDefault(); startWave(); }
  });

  /* ---------- loop ---------- */
  function loop(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (S && S.status !== 'over' && !S.paused) {
      var steps = S.speed, k;
      for (k = 0; k < steps; k++) update(dt);
    }
    raf = requestAnimationFrame(loop);
  }

  CG.game = { start: start, stop: stop, state: function () { return S; }, fireAt: fireAt, setPause: setPause, spawnEnemy: spawnEnemy, spawnBuddy: spawnBuddy, startWave: startWave, buildTower: buildTower, upgradeTower: upgradeTower, path: path };
})();
