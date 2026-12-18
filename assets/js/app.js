/* NID RUN CLUB × 2027 ZEPRO RUN 高雄場 團報頁
 * 所有可調整的內容都在 config.js，這個檔案只放畫面與匯款回報的邏輯。 */
(function () {
  'use strict';

  var C = window.RACE_CONFIG;
  var catByKey = {};
  C.categories.forEach(function (c) { catByKey[c.key] = c; });
  var MEMBER_LABEL = { student: '當期學員', child: '當期學員的小孩', guest: '非當期學員' };
  var RECEIVE_LAST5 = String(C.bank.account).replace(/\D/g, '').slice(-5);
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var WEEK = ['日', '一', '二', '三', '四', '五', '六'];
  var state = { submitting: false, tried: false, touched: {}, lastFocus: null };

  /* ---------- helpers */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function money(n) { return 'NT$' + Number(n || 0).toLocaleString('en-US'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function val(id) { var el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; }
  function radioVal(name) { var el = $('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function cleanPhone(s) { return String(s || '').replace(/[\s\-()]/g, ''); }

  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }

  /* ---------- 時間（一律用台灣時間顯示） */
  var OPEN_AT = C.openAt ? new Date(C.openAt) : null;
  var TEST_MODE = /(^|[#&])test(&|$)/.test(location.hash);
  // 補填連結（網址加 #late）：截止時間改用 lateDeadline；只收試算表「ZEPRO補填名單」上的人（收件程式檢查）
  var LATE_MODE = !!C.lateDeadline && /(^|[#&])late(&|$)/.test(location.hash);
  var CLOSE_AT = LATE_MODE ? new Date(C.lateDeadline) : C.deadline ? new Date(C.deadline) : null;
  window.addEventListener('hashchange', function () {
    var t = /(^|[#&])test(&|$)/.test(location.hash), l = !!C.lateDeadline && /(^|[#&])late(&|$)/.test(location.hash);
    // 在已經打開的頁面後面加 #test／#late，瀏覽器不會重新載入；這裡自動重新整理，讓模式生效
    if ((t && !TEST_MODE) || (l && !LATE_MODE)) { location.reload(); return; }
    // 測試／補填模式下點了頁面裡的連結（#fees 這種），網址會掉 #test／#late：放回去，重新整理也還是同一個模式
    if ((TEST_MODE && !t) || (LATE_MODE && !l)) {
      var flags = [LATE_MODE ? 'late' : '', TEST_MODE ? 'test' : ''].filter(Boolean).join('&');
      try { history.replaceState(null, '', location.pathname + location.search + '#' + flags); } catch (e) { /* 舊瀏覽器 */ }
    }
  });
  function twDate(d) { return new Date(d.getTime() + 8 * 3600 * 1000); }
  function twParts(d) {
    var t = twDate(d);
    return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: WEEK[t.getUTCDay()], hh: pad(t.getUTCHours()), mi: pad(t.getUTCMinutes()) };
  }
  function fmtTW(d) { var p = twParts(d); return p.m + '/' + p.d + '（' + p.w + '）' + p.hh + ':' + p.mi; }
  function fmtMD(d) { var p = twParts(d); return p.m + '/' + p.d; }
  function isoDay(d) { var p = twParts(d); return p.y + '-' + pad(p.m) + '-' + pad(p.d); }
  function dayLabel(iso) {
    var a = iso.split('-').map(Number);
    var d = new Date(Date.UTC(a[0], a[1] - 1, a[2]));
    return a[1] + '/' + a[2] + '（' + WEEK[d.getUTCDay()] + '）';
  }

  function linkReady() { return !!C.teamLink; }
  function phaseNow() {
    if (CLOSE_AT && Date.now() > CLOSE_AT.getTime()) return 'closed';
    if (TEST_MODE) return 'open';
    if (OPEN_AT && Date.now() < OPEN_AT.getTime()) return 'before';
    if (!linkReady()) return 'waiting';
    return 'open';
  }

  /* ---------- 設定檔的文字 */
  function applyConfigText() {
    var early = C.earlyBird && C.earlyBird.until ? dayLabel(C.earlyBird.until) : '';
    var text = {
      '.js-period': (OPEN_AT ? fmtTW(OPEN_AT) + ' – ' : '即日起 – ') + (CLOSE_AT ? fmtTW(CLOSE_AT) : '待公告'),
      '.js-deadline': CLOSE_AT ? fmtTW(CLOSE_AT) : '待公告',
      '.js-deadline-short': CLOSE_AT ? fmtMD(CLOSE_AT) : '',
      '.js-late-deadline': C.lateDeadline ? fmtTW(new Date(C.lateDeadline)) : '',
      '.js-early': early,
      '.js-chip': money(C.chipDeposit),
      '.js-ship': money(C.shipping.student) + '／' + money(C.shipping.guest),
      '.js-ship-student': String(C.shipping.student),
      '.js-ship-child': String(C.shipping.child != null ? C.shipping.child : C.shipping.student),
      '.js-ship-guest': String(C.shipping.guest),
      '.js-contact': C.contact
    };
    Object.keys(text).forEach(function (sel) { $$(sel).forEach(function (el) { el.textContent = text[sel]; }); });
    $$('[data-bank]').forEach(function (el) {
      var k = el.getAttribute('data-bank');
      if (C.bank[k] != null) el.textContent = C.bank[k];
    });
    $$('.js-line').forEach(function (a) { a.href = (C.line && C.line.url) || '#'; });
    $$('.js-official').forEach(function (a) { a.href = C.officialUrl; });
    // 大會圖片：直接連大會網站；載入失敗就藏起來，不留破圖
    $$('[data-img-src]').forEach(function (img) {
      var src = C.images && C.images[img.getAttribute('data-img-src')];
      if (!src) { img.hidden = true; return; }
      img.addEventListener('error', function () {
        img.hidden = true;
        var box = img.closest('[data-img-box]');
        if (box) box.classList.add('no-img');
      });
      img.src = src;
    });
    $$('[data-img]').forEach(function (a) {
      var src = C.images && C.images[a.getAttribute('data-img')];
      if (src) a.href = src; else a.removeAttribute('href');
    });
    $$('[data-img-srcset]').forEach(function (el) {
      var src = C.images && C.images[el.getAttribute('data-img-srcset')];
      if (src) el.setAttribute('srcset', src); else el.remove();
    });
    $$('.js-team-name').forEach(function (el) { el.textContent = C.teamName || 'NID RUN CLUB'; });
    $$('.js-route-url').forEach(function (a) { a.href = C.routeUrl || C.officialUrl; });
    // 團體紀念衣：長海報只露出商品照那一段（容器 4:3）
    var tee = $('.perk__img img');
    if (tee && C.teamTeeH) tee.style.objectPosition = '50% ' + cropY(C.teamTeeH, 4 / 3) + '%';
  }

  /* 大會的商品圖是寬 900 的長海報：上面 195px 是標題，接著是商品照。
     依容器比例算出 object-position，讓商品照剛好填滿 */
  var CROP_TOP = 195;
  function cropY(h, ratio) {
    var visible = 900 / ratio;
    return h > visible ? Math.max(0, Math.min(100, CROP_TOP / (h - visible) * 100)) : 50;
  }

  /* ---------- 報名物資、完賽禮圖庫 */
  function galleryCard(it, tag) {
    var pos = it.square ? '50% 42%' : '50% ' + cropY(it.h, 3 / 2) + '%';
    var tagClass = tag === '豪華組' ? 'gtag gtag--deluxe' : 'gtag';
    return '<li class="gcard">' +
      '<a class="gcard__img" href="' + esc(it.img) + '" target="_blank" rel="noopener" aria-label="看大圖：' + esc(it.name) + '">' +
      '<img src="' + esc(it.img) + '" alt="' + esc(it.name) + '（大會圖片）" loading="lazy" decoding="async" style="object-position:' + pos + '"></a>' +
      '<div class="gcard__body">' + (tag ? '<span class="' + tagClass + '">' + esc(tag) + '</span>' : '') +
      '<h4>' + esc(it.name) + '</h4>' + (it.note ? '<p>' + esc(it.note) + '</p>' : '') + '</div></li>';
  }
  function renderGalleries() {
    var kit = $('#kitGallery'), fin = $('#finishGallery');
    if (kit) kit.innerHTML = '<ul>' + (C.kit || []).map(function (it) { return galleryCard(it, it.tag); }).join('') + '</ul>';
    if (fin) fin.innerHTML = '<ul>' + (C.finish || []).map(function (it) { return galleryCard(it, '完賽禮'); }).join('') + '</ul>';
    $$('.gcard img').forEach(function (img) {
      img.addEventListener('error', function () { var c = img.closest('.gcard'); if (c) c.classList.add('no-img'); });
    });
  }

  /* ---------- 比賽路線（分頁） */
  function renderRoutes() {
    var tabs = $('#routeTabs'), panel = $('#routePanel');
    if (!tabs || !panel || !C.routes) return;
    tabs.innerHTML = C.routes.map(function (r, i) {
      return '<button type="button" role="tab" id="rt-' + r.dist + '" aria-selected="' + (i === 0) + '" aria-controls="routePanel" tabindex="' + (i === 0 ? 0 : -1) + '">' + esc(r.dist) + '</button>';
    }).join('');
    function show(i) {
      var r = C.routes[i], d = C.distances[r.dist] || {};
      $$('#routeTabs [role="tab"]').forEach(function (b, k) { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
      panel.setAttribute('aria-labelledby', 'rt-' + r.dist);
      panel.innerHTML =
        '<a class="route__map" href="' + esc(r.img) + '" target="_blank" rel="noopener" aria-label="看大圖：' + esc(r.dist) + ' 路線圖">' +
        '<img src="' + esc(r.img) + '" alt="' + esc(r.dist) + ' 路線圖（大會圖片）" loading="lazy" decoding="async" width="1600" height="1600"></a>' +
        '<div class="route__info">' +
        '<p class="route__dist">' + esc(r.dist) + '</p>' +
        '<ul class="route__facts"><li><span>起跑</span><b>' + esc(d.start || '') + '</b></li><li><span>限時</span><b>' + esc(d.limit || '') + '</b></li><li><span>資格</span><b>' + esc(d.rule || '') + '</b></li></ul>' +
        (r.cutoff ? '<p class="route__cutoff">關門：' + esc(r.cutoff) + '</p>' : '') +
        '<p class="route__label">沿途路段</p>' +
        '<ol class="route__path">' + r.path.map(function (x) { return '<li><span>' + esc(x) + '</span></li>'; }).join('') + '</ol>' +
        '</div>';
    }
    $$('#routeTabs [role="tab"]').forEach(function (b, i) {
      b.addEventListener('click', function () { show(i); });
      b.addEventListener('keydown', function (e) {
        var dlt = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!dlt) return;
        e.preventDefault();
        var n = (i + dlt + C.routes.length) % C.routes.length;
        show(n);
        $$('#routeTabs [role="tab"]')[n].focus();
      });
    });
    show(0);
  }

  /* ---------- 團報福利：捲到畫面時鎖頭打開（不顯示人數） */
  function wireUnlock() {
    var levels = $$('.level');
    if (!levels.length) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof IntersectionObserver !== 'function') { levels.forEach(function (l) { l.classList.add('is-on'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = levels.indexOf(e.target);
        setTimeout(function () { e.target.classList.add('is-on'); }, 250 + i * 450);
        io.unobserve(e.target);
      });
    }, { threshold: 0.45 });
    levels.forEach(function (l) { io.observe(l); });
  }

  /* ---------- 收單狀態、倒數、團報連結按鈕 */
  var currentPhase = null;
  function renderPhase() {
    var ph = phaseNow();
    var pill = $('#phaseText');
    pill.setAttribute('data-phase', ph);
    pill.textContent = ph === 'closed' ? '已截止' : ph === 'open' ? (TEST_MODE ? '測試模式' : LATE_MODE ? '補填中' : '收單中') : '即將開放';
    $('#testBar').hidden = !TEST_MODE;
    if ($('#lateBar')) $('#lateBar').hidden = !LATE_MODE;
    if ($('#lateNote')) $('#lateNote').hidden = !LATE_MODE;
    renderCountdown();
    if (ph === currentPhase) return;
    currentPhase = ph;

    $$('.js-team-link').forEach(function (a) {
      if (!a.hasAttribute('data-label')) a.setAttribute('data-label', a.textContent);
      var ok = linkReady() && ph === 'open';
      if (ok) {
        a.href = C.teamLink;
        a.removeAttribute('aria-disabled');
        a.removeAttribute('tabindex');
        a.textContent = a.getAttribute('data-label');
      } else {
        a.removeAttribute('href');
        a.setAttribute('aria-disabled', 'true');
        a.setAttribute('tabindex', '-1');
        a.textContent = ph === 'closed' ? 'NID 團報已截止' : ph === 'before' ? fmtTW(OPEN_AT) + ' 開放' : '團報連結即將開放';
      }
    });

    var gate = $('#gate'), form = $('#reportForm');
    if (ph === 'open') {
      gate.hidden = true;
      if ($('#doneArea').hidden) form.hidden = false;
      return;
    }
    if (ph === 'closed') {
      $('#gateTitle').textContent = LATE_MODE ? 'NID 團報補填已截止' : 'NID 團報已截止';
      $('#gateText').textContent = (LATE_MODE ? '補填連結已在 ' + fmtTW(CLOSE_AT) + ' 截止' : '本次團報已在 ' + fmtTW(CLOSE_AT) + ' 收單') + '，謝謝大家！如有問題請洽' + C.contact + '。';
      closeModal($('#reviewModal'));
    } else if (ph === 'before') {
      $('#gateTitle').textContent = '匯款回報 ' + fmtTW(OPEN_AT) + ' 開放';
      $('#gateText').textContent = '開放後就能填寫。先看看好禮、團報福利和費用吧！';
    } else {
      $('#gateTitle').textContent = '團報連結即將開放';
      $('#gateText').textContent = 'NID 團報連結開放後，就能在官網填資料、匯款並填寫匯款回報。';
    }
    gate.hidden = false;
    if ($('#doneArea').hidden) form.hidden = true;
  }

  function renderCountdown() {
    var box = $('#countdown');
    var ph = phaseNow();
    var target = ph === 'open' && CLOSE_AT ? CLOSE_AT.getTime() : ph === 'before' && OPEN_AT ? OPEN_AT.getTime() : 0;
    if (!target) { box.hidden = true; return; }
    var sec = Math.max(0, Math.floor((target - Date.now()) / 1000));
    $('#cdLabel').textContent = ph === 'before' ? '距離開放' : '距離截止';
    $('#cdD').textContent = Math.floor(sec / 86400);
    $('#cdH').textContent = pad(Math.floor((sec % 86400) / 3600));
    $('#cdM').textContent = pad(Math.floor((sec % 3600) / 60));
    $('#cdS').textContent = pad(sec % 60);
    box.hidden = false;
    if (sec === 0) setTimeout(renderPhase, 1200);
  }

  /* ---------- 費用表、表單選項 */
  function renderFeeTable() {
    var rows = ['21K', '10K', '4K'].map(function (dist) {
      var info = C.distances[dist] || {};
      var v = C.categories.filter(function (c) { return c.dist === dist && c.plan === '超值組'; })[0];
      var d = C.categories.filter(function (c) { return c.dist === dist && c.plan === '豪華組'; })[0];
      var cell = function (c) { return '<td><span class="price"><small>NT$</small>' + (c ? Number(c.price).toLocaleString('en-US') : '—') + '</span></td>'; };
      return '<tr><th scope="row"><span class="dist">' + dist + '</span><span class="dist-info">' +
        esc(info.start + ' 起跑・限時 ' + info.limit + '・' + info.rule) + '</span></th>' + cell(v) + cell(d) + '</tr>';
    });
    $('#feeBody').innerHTML = rows.join('');
  }

  function classOptions(placeholder) {
    return '<option value="">' + esc(placeholder) + '</option>' + C.classes.map(function (g) {
      return '<optgroup label="' + esc(g.group) + '">' + g.items.map(function (n) {
        return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
      }).join('') + '</optgroup>';
    }).join('');
  }

  function renderFormOptions() {
    $('#f-class').innerHTML = classOptions('請選擇班級');
    $('#f-ref-class').innerHTML = classOptions('請選擇班級');
    $('#catChoices').innerHTML = C.categories.map(function (c) {
      return '<label class="choice"><input type="radio" name="categoryKey" value="' + esc(c.key) + '">' +
        '<span><b>' + esc(c.label) + '</b><span class="cat__price"><small>NT$</small>' + Number(c.price).toLocaleString('en-US') + '</span></span></label>';
    }).join('');
    renderPayDates();
    renderAddonItems();
  }

  /* 官網加購品項：勾選＋數量 */
  var ADDONS = C.addons || [];
  function renderAddonItems() {
    var box = $('#addonItems');
    if (!box) return;
    var max = C.addonQtyMax || 5, qty = '';
    for (var q = 1; q <= max; q++) qty += '<option value="' + q + '">' + q + ' 個</option>';
    box.innerHTML = ADDONS.map(function (a) {
      return '<div class="addon">' +
        '<label class="choice choice--check"><input type="checkbox" name="addonItem" value="' + esc(a.id) + '">' +
        '<span><b>' + esc(a.name) + '</b><span class="addon__price"><small>NT$</small>' + Number(a.price).toLocaleString('en-US') + '</span></span></label>' +
        '<select class="addon__qty" data-qty="' + esc(a.id) + '" aria-label="' + esc(a.name) + ' 數量" disabled>' + qty + '</select>' +
        '</div>';
    }).join('');
  }
  function selectedAddons() {
    var out = [];
    ADDONS.forEach(function (a) {
      var cb = $('#addonItems input[value="' + a.id + '"]');
      if (!cb || !cb.checked) return;
      var sel = $('#addonItems select[data-qty="' + a.id + '"]');
      var n = Math.max(1, Math.min(C.addonQtyMax || 5, parseInt(sel && sel.value, 10) || 1));
      out.push({ id: a.id, name: a.name, short: a.short || a.name, price: a.price, qty: n });
    });
    return out;
  }
  function addonText(items) {
    return items.map(function (i) { return i.short + '×' + i.qty; }).join('、');
  }

  /* 匯款日期：今天往前，最早到 NID 開放收單那天（config.payFrom）；每天自動多一天 */
  var PAY_FROM = C.payFrom || (OPEN_AT ? isoDay(OPEN_AT) : '2026-12-15');
  var payDay = '';
  function renderPayDates() {
    var sel = $('#f-paydate');
    var keep = sel.value;
    var today = isoDay(new Date());
    var opts = ['<option value="">請選擇</option>'];
    var t = new Date(today + 'T12:00:00+08:00');
    payDay = today;
    for (var i = 0; i < 15; i++) {
      var d = new Date(t.getTime() - i * 86400000);
      var iso = isoDay(d);
      if (iso < PAY_FROM) break;
      opts.push('<option value="' + iso + '">' + dayLabel(iso) + (i === 0 ? ' 今天' : i === 1 ? ' 昨天' : '') + '</option>');
    }
    sel.innerHTML = opts.join('');
    if (keep) sel.value = keep;
  }

  /* ---------- 顯示／隱藏欄位 */
  function updateConditionals() {
    var m = radioVal('member');
    $('#rowClass').hidden = m !== 'student';
    $('#rowRef').hidden = !(m === 'child' || m === 'guest');
    if (m === 'child') {
      $('#refNameLabel').innerHTML = '爸爸或媽媽的姓名 <i>必填</i>';
      $('#refClassLabel').innerHTML = '爸爸或媽媽的班級 <i>必填</i>';
    } else {
      $('#refNameLabel').innerHTML = '當期學員朋友的姓名 <i>必填</i>';
      $('#refClassLabel').innerHTML = '朋友的班級 <i>必填</i>';
    }
    $('#rowAddon').hidden = radioVal('addon') !== 'yes';
    $$('#addonItems .addon').forEach(function (row) {
      var cb = row.querySelector('input'), sel = row.querySelector('select');
      sel.disabled = !cb.checked;
      if (!cb.checked) sel.value = '1';
    });
  }

  /* ---------- 費用 */
  function shipFor(m) {
    if (m === 'student') return C.shipping.student;
    if (m === 'child') return C.shipping.child != null ? C.shipping.child : C.shipping.student;
    if (m === 'guest') return C.shipping.guest;
    return 0;
  }
  function calcFee() {
    var cat = catByKey[radioVal('categoryKey')];
    var member = radioVal('member');
    var addonSel = radioVal('addon');
    var items = addonSel === 'yes' ? selectedAddons() : [];
    var addon = items.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
    var entry = cat ? cat.price : 0;
    var chip = cat ? C.chipDeposit : 0;
    var ship = shipFor(member);
    var lines = [];
    lines.push(cat ? { k: '報名費・' + cat.label, v: entry } : { k: '報名費（請選組別）', v: null });
    lines.push({ k: '晶片押金', v: C.chipDeposit, muted: !cat });
    lines.push(member ? { k: '運費・' + MEMBER_LABEL[member], v: ship } : { k: '運費（請選身分）', v: null });
    if (addonSel === 'yes') lines.push(items.length ? { k: '官網加價購・' + addonText(items), v: addon } : { k: '官網加價購（請勾品項）', v: null });
    var ready = !!cat && !!member && !!addonSel && (addonSel === 'no' || addon > 0);
    return { lines: lines, entry: entry, chip: chip, ship: ship, addon: addon, items: items, total: entry + chip + ship + addon, ready: ready };
  }
  function renderFee() {
    var f = calcFee();
    $('#sumLines').innerHTML = f.lines.map(function (l) {
      return '<li' + (l.muted || l.v === null ? ' class="muted"' : '') + '><span>' + esc(l.k) + '</span><span>' + (l.v === null ? '—' : money(l.v)) + '</span></li>';
    }).join('');
    $('#sumTotal').textContent = f.ready ? money(f.total) : '—';
    return f;
  }

  /* ---------- 檢查 */
  function collect() {
    return {
      member: radioVal('member'),
      className: val('f-class'),
      refName: val('f-ref-name'),
      refClass: val('f-ref-class'),
      name: val('f-name'),
      phone: cleanPhone(val('f-phone')),
      email: val('f-email'),
      categoryKey: radioVal('categoryKey'),
      addon: radioVal('addon'),
      addonItems: radioVal('addon') === 'yes' ? selectedAddons() : [],
      payDate: val('f-paydate'),
      last5: val('f-last5'),
      note: val('f-note'),
      confirmLink: $('#f-confirm').checked
    };
  }

  function validate(v) {
    var e = {};
    if (!v.member) e.member = '請選擇報名身分';
    if (v.member === 'student' && !v.className) e.className = '請選擇你的班級';
    if (v.member === 'child' || v.member === 'guest') {
      if (!v.refName) e.refName = v.member === 'child' ? '請填爸爸或媽媽的姓名' : '請填當期學員朋友的姓名';
      else if (v.refName === v.name) e.refName = v.member === 'child' ? '這裡填爸爸或媽媽的姓名，不是小孩的' : '這裡填當期學員朋友的姓名，不是自己的';
      if (!v.refClass) e.refClass = '請選擇班級';
    }
    if (!v.name) e.name = '請填姓名';
    else if (v.name.length < 2) e.name = '姓名至少 2 個字';
    if (!v.phone) e.phone = '請填手機';
    else if (!/^09\d{8}$/.test(v.phone)) e.phone = '手機要是 09 開頭的 10 碼';
    if (!v.email) e.email = '請填 Email';
    else if (!EMAIL_RE.test(v.email)) e.email = 'Email 格式不對，請再確認';
    if (!catByKey[v.categoryKey]) e.categoryKey = '請選擇組別';
    if (!v.addon) e.addon = '請選擇有沒有在官網加價購';
    else if (v.addon === 'yes' && !v.addonItems.length) e.addonItems = '請勾選你在官網加購的品項';
    if (!v.payDate) e.payDate = '請選擇匯款日期';
    if (!v.last5) e.last5 = '請填匯款帳號後五碼';
    else if (!/^\d{5}$/.test(v.last5)) e.last5 = '後五碼是 5 個數字';
    else if (v.last5 === RECEIVE_LAST5) e.last5 = '這是 NID 收款帳號的後五碼，請填你自己匯款帳號的後五碼';
    if (!v.confirmLink) e.confirmLink = '請先用 NID 團報連結在官網填好資料，再勾這一格';
    return e;
  }

  var ORDER = ['member', 'className', 'refName', 'refClass', 'name', 'phone', 'email', 'categoryKey', 'addon', 'addonItems', 'payDate', 'last5', 'confirmLink'];
  function showErrors(errors, all) {
    ORDER.forEach(function (k) {
      var box = $('[data-err="' + k + '"]');
      if (!box) return;
      var msg = (all || state.touched[k]) ? (errors[k] || '') : '';
      box.textContent = msg;
      var field = box.closest('.field');
      if (field) field.classList.toggle('has-error', !!msg);
    });
  }
  function refresh() {
    updateConditionals();
    renderFee();
    showErrors(validate(collect()), state.tried);
  }

  /* ---------- 視窗 */
  function openModal(m) {
    state.lastFocus = document.activeElement;
    m.hidden = false;
    document.body.style.overflow = 'hidden';
    var b = m.querySelector('#btnConfirm') || m.querySelector('button');
    if (b) b.focus();
  }
  function closeModal(m) {
    if (!m || m.hidden) return;
    m.hidden = true;
    document.body.style.overflow = '';
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
  }

  /* ---------- 送出 */
  function onSubmit(ev) {
    ev.preventDefault();
    state.tried = true;
    $('#formError').hidden = true;
    var v = collect();
    var errors = validate(v);
    showErrors(errors, true);
    var first = ORDER.filter(function (k) { return errors[k]; })[0];
    if (first) {
      var box = $('[data-err="' + first + '"]');
      var field = box && box.closest('.field');
      if (field) {
        field.scrollIntoView({ behavior: 'smooth', block: 'center' });
        var input = field.querySelector('input:not([type="hidden"]), select, textarea');
        if (input) setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); } }, 350);
      }
      toast('還有 ' + ORDER.filter(function (k) { return errors[k]; }).length + ' 個地方要填');
      return;
    }
    if (phaseNow() !== 'open') { renderPhase(); return; }
    var f = calcFee();
    var cat = catByKey[v.categoryKey];
    $('#reviewList').innerHTML =
      '<dt>姓名</dt><dd>' + esc(v.name) + '</dd>' +
      '<dt>身分</dt><dd>' + esc(whoText(v)) + '</dd>' +
      '<dt>組別</dt><dd>' + esc(cat.label) + '</dd>' +
      (v.addon === 'yes' ? '<dt>官網加購</dt><dd>' + esc(addonText(f.items)) + '・' + money(f.addon) + '</dd>' : '') +
      '<dt>應匯金額</dt><dd class="total">' + money(f.total) + '</dd>' +
      '<dt>匯款</dt><dd>' + esc(dayLabel(v.payDate)) + '・後五碼 ' + esc(v.last5) + '</dd>';
    $('#reviewEmail').textContent = v.email;
    openModal($('#reviewModal'));
  }

  function whoText(v) {
    if (v.member === 'student') return '當期學員・' + v.className;
    if (v.member === 'child') return '當期學員的小孩・家長 ' + v.refName + '（' + v.refClass + '）';
    return '非當期學員・朋友 ' + v.refName + '（' + v.refClass + '）';
  }

  function payload(v, f) {
    var data = JSON.parse(JSON.stringify(v));
    data.addonAmount = v.addon === 'yes' ? f.addon : 0;
    data.addonItems = (f.items || []).map(function (i) { return { id: i.id, qty: i.qty }; });
    data.addonText = addonText(f.items || []);
    // 品項先寫進備註（試算表「備註」欄看得到）
    if (v.addon === 'yes' && data.addonText) data.note = '加購：' + data.addonText + (v.note ? '；' + v.note : '');
    data.memberLabel = MEMBER_LABEL[v.member] || '';
    data.fee = { entry: f.entry, chip: f.chip, shipping: f.ship, addon: f.addon, total: f.total };
    data.submittedAt = new Date().toISOString();
    data.website = val('f-website');
    data.test = TEST_MODE;
    data.late = LATE_MODE;
    data.ua = navigator.userAgent.slice(0, 180);
    return data;
  }

  function confirmSubmit() {
    if (state.submitting) return;
    var v = collect(), f = calcFee();
    if (Object.keys(validate(v)).length) { closeModal($('#reviewModal')); return; }
    if (phaseNow() !== 'open') { closeModal($('#reviewModal')); renderPhase(); return; }
    var btn = $('#btnConfirm');
    state.submitting = true;
    btn.disabled = true;
    btn.textContent = '送出中…';
    var body = payload(v, f);

    var done = function (res) {
      state.submitting = false;
      btn.disabled = false;
      btn.textContent = '確認送出';
      closeModal($('#reviewModal'));
      if (res && res.ok) { showDone(v, f, res); return; }
      var box = $('#formError');
      box.textContent = (res && res.message) || '送出失敗，請稍後再試一次。';
      box.hidden = false;
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    if (!C.endpoint) {
      setTimeout(function () { done({ ok: true, id: 'PREVIEW', preview: true }); }, 400);
      return;
    }
    /* 很多人同時送出時：收件程式一次寫一筆，排不到會回 BUSY；Google 同時執行太多會回錯誤頁（不是 JSON）。
       這兩種都是「還沒寫進去」，自動等 2–5 秒再送，最多再試 2 次。同一個人重送會被擋下，不會重複。 */
    var MAX_TRY = 3, attempt = 0;
    var hint = setTimeout(function () { btn.textContent = '排隊送出中，請不要關閉頁面…'; }, 6000);
    var finish = function (res) { clearTimeout(hint); done(res); };
    var send = function () {
      attempt++;
      var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      var timedOut = false;
      var timer = setTimeout(function () { timedOut = true; if (ctrl) ctrl.abort(); }, 60000);
      var retry = function () {
        clearTimeout(timer);
        if (attempt >= MAX_TRY) return false;
        clearTimeout(hint);
        btn.textContent = '排隊中，自動重新送出（第 ' + (attempt + 1) + ' 次）…';
        setTimeout(send, 2000 + Math.random() * 3000);
        return true;
      };
      fetch(C.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        return r.text().then(function (t) {
          try { return JSON.parse(t); } catch (e) { return { ok: false, code: 'NOT_JSON' }; }
        });
      }).then(function (res) {
        clearTimeout(timer);
        if (!res.ok && (res.code === 'BUSY' || res.code === 'NOT_JSON') && retry()) return;
        if (!res.ok && res.code === 'NOT_JSON') res.message = '目前同時送出的人比較多，資料沒有送出。請等 10 秒再按一次「確認送出」。';
        if (!res.ok && res.code === 'DUPLICATE') {
          res.message = attempt > 1
            ? '你的匯款回報已經送出了（剛剛排隊時已經送進去），不用再送一次。對帳完成後會寄信給你。'
            : '這位（同姓名、同手機）已經回報過了，不用再送一次。要修改資料請洽' + C.contact + '。';
        }
        if (!res.ok && res.code === 'CLOSED') res.message = (LATE_MODE ? 'NID 團報補填已在 ' : 'NID 團報已在 ') + (CLOSE_AT ? fmtTW(CLOSE_AT) : '截止時間') + (LATE_MODE ? ' 截止' : ' 收單') + '，這筆資料沒有送出。';
        if (!res.ok && res.code === 'NOT_LISTED' && !res.message) res.message = '這個補填連結只收全統已報名、還沒填匯款回報的團員（姓名、手機要跟全統一樣），資料沒有送出。有問題請洽' + C.contact + '。';
        if (!res.ok && res.code === 'NOT_OPEN') res.message = '匯款回報還沒開放，' + (OPEN_AT ? fmtTW(OPEN_AT) : '開放時間') + ' 開始收件。';
        finish(res);
      }).catch(function () {
        clearTimeout(timer);
        if (timedOut) {
          finish({ ok: false, message: '等太久沒有回應，資料可能已經送到。請再按一次「確認送出」（重複送出會被擋下，不會送兩筆）。' });
          return;
        }
        if (retry()) return;
        finish({ ok: false, message: '網路連線失敗，資料沒有送出。請確認網路後再按一次；一直失敗的話請洽' + C.contact + '。' });
      });
    };
    send();
  }

  function showDone(v, f, res) {
    var cat = catByKey[v.categoryKey];
    var area = $('#doneArea');
    var linkBtn = linkReady() ? '<a class="btn btn--ghost-dark" href="' + esc(C.teamLink) + '" target="_blank" rel="noopener">打開 NID 團報連結</a>' : '';
    area.innerHTML = '<div class="card done">' +
      '<span class="done__badge">匯款回報已送出</span>' +
      '<h3>' + esc(v.name) + '，謝謝你參加 NID 團報！</h3>' +
      '<p class="done__id">' + esc(res.id || '—') + '</p>' +
      '<dl><dt>組別</dt><dd>' + esc(cat.label) + '</dd>' +
      '<dt>應匯金額</dt><dd>' + money(f.total) + '</dd>' +
      '<dt>匯款</dt><dd>' + esc(dayLabel(v.payDate)) + '・後五碼 ' + esc(v.last5) + '</dd>' +
      '<dt>Email</dt><dd>' + esc(v.email) + '</dd></dl>' +
      '<div class="done__next"><p><b>接下來：</b>會計對帳完成後，系統會自動寄「對帳完成」信到你的 Email，<b>不用截圖給小編</b>。</p>' +
      '<p>沒收到信的話，看一下垃圾郵件匣，或洽' + esc(C.contact) + '。</p></div>' +
      (res.preview ? '<p class="preview-flag">預覽模式：還沒設定收件網址，這筆資料沒有送出。</p>' : '') +
      '<div class="done__actions"><button class="btn btn--yellow" type="button" id="btnAnother">再幫家人回報一筆</button>' + linkBtn + '</div>' +
      '</div>';
    $('#reportForm').hidden = true;
    area.hidden = false;
    area.scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#btnAnother').addEventListener('click', resetForAnother);
  }

  function resetForAnother() {
    $('#reportForm').reset();
    renderPayDates();
    state.tried = false;
    state.touched = {};
    $('#formError').hidden = true;
    $('#doneArea').hidden = true;
    $('#doneArea').innerHTML = '';
    if (phaseNow() === 'open') $('#reportForm').hidden = false;
    refresh();
    $('#reportForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- 複製匯款資料 */
  function copyText(text) {
    var ok = function () { toast('已複製：' + text); };
    var fallback = function () {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var done = false;
      try { done = document.execCommand('copy'); } catch (err) { done = false; }
      document.body.removeChild(ta);
      if (done) ok(); else toast('請長按手動複製：' + text);
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(ok, fallback); return; }
    } catch (err) { /* fall through */ }
    fallback();
  }

  /* ---------- 開始 */
  function init() {
    applyConfigText();
    renderGalleries();
    renderRoutes();
    wireUnlock();
    renderFeeTable();
    renderFormOptions();

    var form = $('#reportForm');
    form.addEventListener('submit', onSubmit);
    form.addEventListener('input', function (e) {
      var t = e.target;
      if (t.id === 'f-last5') t.value = digits(t.value).slice(0, 5);
      if (t.id === 'f-phone') t.value = t.value.replace(/[^\d\-\s()]/g, '').slice(0, 12);
      refresh();
    });
    form.addEventListener('change', function (e) {
      var t = e.target;
      var holder = t.closest('[data-field]');
      // 文字欄位離開時才會觸發 change：交給下面的 focusout 晚一點顯示錯誤，免得按下一個東西時畫面跳動按不到
      var texty = t.tagName === 'TEXTAREA' || /^(text|tel|email|number)$/.test(t.type);
      if (texty) return;
      if (holder) state.touched[holder.getAttribute('data-field')] = true;
      refresh();
    });
    form.addEventListener('focusout', function (e) {
      var holder = e.target.closest && e.target.closest('[data-field]');
      if (holder && String(e.target.value || '').trim()) {
        state.touched[holder.getAttribute('data-field')] = true;
        // 晚一點才顯示錯誤：離開欄位時直接點下一個東西，畫面不會在按下去的瞬間跳動
        setTimeout(refresh, 250);
      }
    });

    var modal = $('#reviewModal');
    $('#btnConfirm').addEventListener('click', confirmSubmit);
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.hasAttribute('data-close')) closeModal(modal);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !state.submitting) closeModal(modal); });

    document.addEventListener('click', function (e) {
      var b = e.target.closest('.js-copy');
      if (b) {
        var from = b.getAttribute('data-copy-from');
        copyText(from === 'accountDigits' ? digits(C.bank.account) : from === 'bankCode' ? C.bank.bankCode : '');
        return;
      }
      var a = e.target.closest('.js-team-link');
      if (a && a.getAttribute('aria-disabled') === 'true') {
        e.preventDefault();
        var ph = phaseNow();
        toast(ph === 'closed' ? 'NID 團報已截止' : ph === 'before' ? 'NID 團報 ' + fmtTW(OPEN_AT) + ' 開放，請稍後再來' : '團報連結即將開放，請稍後再來');
      }
    });

    refresh();
    renderPhase();
    setInterval(function () { renderPhase(); if (isoDay(new Date()) !== payDay) renderPayDates(); }, 30000);
    setInterval(renderCountdown, 1000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
