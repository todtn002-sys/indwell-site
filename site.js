// Indwell 웹사이트 움직임. 글은 index.html, 모양은 site.css.
// index.html의 <head>에서 defer로 불러온다 → 페이지 글이 다 읽힌 뒤 위에서부터 차례로 실행.
// 고치면 index.html의 site.js 주소 뒤 ?v= 날짜도 바꿀 것.

// ── 따라오는 메뉴 띠 ──
// 맨 위 메뉴를 띠에 복사하고, 맨 위 메뉴가 화면 밖으로 나가면 띠를 보여 준다.
// 이 부분은 아래 '사용법 창'보다 앞에 있어야 복사된 '사용법'도 창을 연다.
(function () {
  var bar = document.querySelector('.stickybar');
  var top = document.querySelector('.topbar');
  bar.firstElementChild.appendChild(top.querySelector('.nav-right').cloneNode(true));
  function setShown(on) {
    bar.classList.toggle('show', on);
    bar.setAttribute('aria-hidden', on ? 'false' : 'true');
    bar.querySelectorAll('a, button').forEach(function (a) { a.tabIndex = on ? 0 : -1; });
  }
  // 맨 위 메뉴가 띠 높이만큼 밑으로 들어가는 순간 띠가 이어받는다(완전히 사라질 때까지 기다리면 그 사이 빈 줄이 보였다 — 2026-10-23)
  new IntersectionObserver(function (es) { setShown(!es[0].isIntersecting); }, { rootMargin: '-' + bar.offsetHeight + 'px 0px 0px 0px' }).observe(top);
})();

// ── '앱 받기' 도착 자리 ──
// '앱 받기'(#get)는 마무리 구역의 문장·버튼으로 온다. 그 위 밤 사진 장면의 마지막 그림이 끝나는 경계가
// 따라오는 띠 바로 밑에 오도록 도착 지점을 올린다 → 갈색 그림은 안 보이고 문장 위로 남색만 남는다(2026-12-04 사용자 지시).
// 그림 크기가 화면 높이마다 달라서 숫자 하나로 못 정하고, 그 기기에서 '그림 끝 ~ 문장 칸' 거리를 잰다.
// ★ 마무리 구역(#download)의 그림 구성을 바꾸면 이 계산이 맞는지 같이 볼 것. 시간 막대 '23:00'(#download)은 여기와 무관.
(function () {
  var get = document.getElementById('get');
  var stick = document.querySelector('#download .seq-stick');
  var bar = document.querySelector('.stickybar');
  if (!get || !stick || !bar) return;
  function fit() {
    // 움직임을 끈 사람(.motion 없음)은 그림이 붙잡히지 않고 흘러가므로 잴 것이 없다 → 기본 도착(문장 바로 위)
    if (getComputedStyle(stick).position !== 'sticky') { get.style.scrollMarginTop = ''; return; }
    var frames = stick.querySelectorAll(':scope > .frame');
    var last = frames[frames.length - 1], plate = last && last.querySelector('.plate');
    if (!plate) return;
    // 그림 끝 ~ 문장 칸 = (붙잡힌 틀 안에서 그림 아래 남는 높이) + (사진 장면 끝 ~ 문장 칸, 제목 위 여백 포함)
    // 그림은 겹쳐 올 때 가운데를 축으로 살짝 커지므로(scale) 화면상 가운데 + 원래 높이의 반으로 그림 끝을 잡는다.
    // (offsetTop은 휴대폰·PC 배치마다 기준 상자가 달라 쓰지 않는다 — PC에서 76px 어긋났다)
    var pr = plate.getBoundingClientRect(), sr = stick.getBoundingClientRect();
    var plateBottom = (pr.top + pr.bottom) / 2 + plate.offsetHeight / 2 - sr.top;
    var gap = stick.clientHeight - plateBottom
            + (get.getBoundingClientRect().top - stick.parentNode.getBoundingClientRect().bottom);
    var pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;   // site.css html의 scroll-padding-top
    get.style.scrollMarginTop = Math.max(0, gap + bar.offsetHeight - pad) + 'px';
  }
  fit();
  addEventListener('resize', fit);
})();

// ── 링크 공유 ──
// 맨 위와 따라오는 띠의 공유 아이콘 둘 다. 공유 창이 있는 기기(휴대폰·맥 사파리)는 공유 창을 열고,
// 없으면 주소를 복사해 '링크를 복사했어요'를 잠깐 보여 준다. 공유하는 주소는 언제나 첫 화면 한 곳.
// 이 부분은 위 '따라오는 메뉴 띠'보다 뒤에 있어야 복사된 아이콘에도 붙는다.
(function () {
  var url = 'https://indwell.kr/';
  document.querySelectorAll('.share').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (navigator.share) { navigator.share({ title: 'Indwell', url: url }).catch(function () {}); return; }
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(url).then(function () {
        btn.classList.add('copied');
        setTimeout(function () { btn.classList.remove('copied'); }, 1800);
      });
    });
  });
})();

// ── 사용법 창 ──
// '사용법'을 누르면 설명서 창을 열고, ✕·바깥 누르기·Esc로 닫는다
(function () {
  var dlg = document.getElementById('guide');
  function open(e) { if (e) e.preventDefault(); if (!dlg.open) { dlg.showModal(); dlg.querySelector('.g-body').scrollTop = 0; } }
  document.querySelectorAll('.open-guide').forEach(function (a) { a.addEventListener('click', open); });
  dlg.querySelector('.g-close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  if (location.hash === '#guide') open();
})();

// ── 공용: 스크롤·창 크기 바뀜을 한 화면 그리기마다 한 번으로 모아 계산 ──
// 스크롤에 따라 바뀌는 일은 모두 onScroll(함수)로 등록한다(각자 scroll 이벤트를 따로 걸지 말 것).
var onScroll = (function () {
  var fns = [], queued = false;
  function run() { queued = false; fns.forEach(function (f) { f(); }); }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(run); } }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  return function (f) { fns.push(f); queue(); };
})();
function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
function ease(x) { x = clamp01(x); return x * x * (3 - 2 * x); }   // 처음·끝이 부드러운 0→1

// ── 그림 속 종이에 손으로 쓴 글(.ov)·붙인 사진(.pasted) ──
// 글 상자를 '종이 한 장'(가로 BOX, 세로는 그 종이의 실제 비율)으로 만들고, 그림에서 잰 종이의 네 모서리에 원근 변환으로 붙인다.
//   data-quad="x,y x,y x,y x,y"   가로 그림(1536×1024)에서 종이의 왼위·오위·오아래·왼아래 (그림 폭·높이의 %)
//   data-quad-p="…"               휴대폰 세로판(1024×1536)의 같은 종이. 세로판이 없는 그림은 생략
//   data-pad="위 오른쪽 아래 왼쪽"  종이 안 여백(%). 위·아래는 종이 높이, 좌우는 종이 폭 기준 (세로판만 다르면 data-pad-p)
//   data-fs="34"                  가장 큰 글자 크기(종이 폭 BOX 기준). 글이 여백 안에 다 들어갈 때까지 줄여 맞춘다
//   data-pen                      필기구(잉크 색은 site.css)
// .pasted(종이에 붙인 사진)도 같은 방식으로 종이에 붙는다 — 글자 맞추기만 하지 않는다. 기울기는 site.css에서 아주 조금만.
// 글자마다 아주 작은 기울기·높낮이를 줘 손으로 쓴 결을 낸다(같은 글은 늘 같은 모양 — 순번으로 정한 흔들림).
// 그림을 바꾸면 그 그림의 네 모서리를 다시 재서 data-quad를 고칠 것(눈대중 금지).
var PORTRAIT = matchMedia('(max-width: 700px) and (orientation: portrait)');   // site.css·index.html의 휴대폰 세로 조건과 같게
var inkReady = (function () {
  var BOX = 400, els = [].slice.call(document.querySelectorAll('[data-quad]')), texts = els.filter(function (el) { return el.classList.contains('ov'); });
  function solve(A, b) {   // 8×8 연립방정식(가우스 소거)
    for (var i = 0; i < 8; i++) {
      var m = i; for (var r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
      var t = A[i]; A[i] = A[m]; A[m] = t; t = b[i]; b[i] = b[m]; b[m] = t;
      for (r = i + 1; r < 8; r++) { var f = A[r][i] / A[i][i]; for (var c = i; c < 8; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; }
    }
    var x = []; for (i = 7; i >= 0; i--) { var sum = b[i]; for (c = i + 1; c < 8; c++) sum -= A[i][c] * x[c]; x[i] = sum / A[i][i]; } return x;
  }
  function homography(w, h, q) {   // 사각형(0,0,w,h) → 네 점 q 로 보내는 원근 변환
    var src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], b = [];
    for (var i = 0; i < 4; i++) {
      var x = src[i][0], y = src[i][1], u = q[i][0], v = q[i][1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    var k = solve(A, b);
    return 'matrix3d(' + [k[0], k[3], 0, k[6], k[1], k[4], 0, k[7], 0, 0, 1, 0, k[2], k[5], 0, 1].join(',') + ')';
  }
  function handwrite(el, n) {   // 글자를 .c로 감싸고(줄바꿈은 낱말 단위) 흔들림을 준다. 화면 읽기에는 원래 문장을 통째로
    var seed = n * 97 + 13, i = 0, full = el.textContent.replace(/\s+/g, ' ').trim();
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 - .5; }
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 1) { walk(c); return; }
        if (c.nodeType !== 3) return;
        var frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
          var word = document.createElement('span'); word.style.whiteSpace = 'nowrap';
          w.split('').forEach(function (ch) {
            var s = document.createElement('span'); s.className = 'c'; s.textContent = ch; s.style.setProperty('--i', i++);
            s.style.transform = 'translateY(' + (rnd() * .07).toFixed(3) + 'em) rotate(' + (rnd() * 2.4).toFixed(2) + 'deg)';
            word.appendChild(s);
          });
          frag.appendChild(word);
        });
        c.parentNode.replaceChild(frag, c);
      });
    })(el);
    if (el.getAttribute('aria-hidden') !== 'true') {
      var vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
      while (el.firstChild) vis.appendChild(el.firstChild);
      var sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = full;
      el.appendChild(sr); el.appendChild(vis);
    }
  }
  function quad(el) {
    var p = PORTRAIT.matches && el.dataset.quadP && el.closest('.has-p');
    return { key: p ? 'p' : 'l', iw: p ? 1024 : 1536, ih: p ? 1536 : 1024,
      pts: (p ? el.dataset.quadP : el.dataset.quad).trim().split(/\s+/).map(function (s) { return s.split(',').map(Number); }) };
  }
  function d(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  // 그림판 안에서 그림이 실제로 그려진 자리. 틀과 그림 비율이 다르면(휴대폰 장면 틀) 그림이 잘려 보이므로(object-fit: cover)
  // 그림의 % 좌표를 그림판 좌표로 옮길 때 잘린 만큼을 뺀다. 잘리는 중심은 그림의 object-position(index.html --focus)
  function drawn(plate, iw, ih, W, H) {
    var img = plate.querySelector(':scope > picture > img'), pos = [50, 50];
    if (img) pos = getComputedStyle(img).objectPosition.split(' ').map(function (v) { return v.indexOf('%') > 0 ? parseFloat(v) : 50; });
    var k = Math.max(W / iw, H / ih), dw = iw * k, dh = ih * k;
    return { x: (W - dw) * pos[0] / 100, y: (H - dh) * pos[1] / 100, w: dw, h: dh };
  }
  function layout(el) {
    var plate = el.closest('.plate'), W = plate.clientWidth, H = plate.clientHeight;
    if (!W || !H) return;
    var q = quad(el);
    if (el._key !== q.key) {   // 종이(가로판/세로판)가 바뀔 때만 상자 크기·글자 크기를 다시 맞춘다
      el._key = q.key;
      var P = q.pts.map(function (v) { return [v[0] / 100 * q.iw, v[1] / 100 * q.ih]; });
      var bh = Math.round(BOX * (d(P[0], P[3]) + d(P[1], P[2])) / (d(P[0], P[1]) + d(P[3], P[2])));
      var pad = ((q.key === 'p' && el.dataset.padP) || el.dataset.pad || '12 12 12 12').split(/\s+/).map(Number);
      el.style.width = BOX + 'px'; el.style.height = bh + 'px';
      el.style.padding = [pad[0] / 100 * bh, pad[1] / 100 * BOX, pad[2] / 100 * bh, pad[3] / 100 * BOX].map(function (v) { return v.toFixed(1) + 'px'; }).join(' ');
      if (!el.classList.contains('ov')) { el._key = q.key; } else {
      var fs = +(el.dataset.fs || 34); el.style.fontSize = fs + 'px';
      while ((el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) && fs > 10) { fs -= 1; el.style.fontSize = fs + 'px'; }
      }
    }
    var r = drawn(plate, q.iw, q.ih, W, H);
    el.style.transform = homography(BOX, parseFloat(el.style.height), q.pts.map(function (v) { return [r.x + v[0] / 100 * r.w, r.y + v[1] / 100 * r.h]; }));
  }
  // 휴대폰 장면 틀: 설명 글(.frame-note·.caption)을 그림 안 '주인공 아래 여백의 가운데'에 놓는다.
  // 자리 = figure의 data-note-y(그림 높이의 %, 휴대폰에 보이는 판 기준 — 세로판이 있으면 세로판). 그림이 잘려 보이는 만큼은 drawn()으로 보정
  var notes = [].slice.call(document.querySelectorAll('.seq .frame')).filter(function (f) { return f.querySelector(':scope > .frame-note, :scope > .caption'); });
  function placeNote(f) {
    var targets = f.querySelectorAll(':scope > .frame-note, :scope > .caption'), plate = f.querySelector('.plate');
    if (!PORTRAIT.matches || !document.documentElement.classList.contains('motion')) { targets.forEach(function (t) { t.style.top = ''; }); return; }
    var W = plate.clientWidth, H = plate.clientHeight, p = f.classList.contains('has-p');
    if (!W || !H) return;
    var r = drawn(plate, p ? 1024 : 1536, p ? 1536 : 1024, W, H);
    var y = Math.min(H * .96, r.y + (+(f.dataset.noteY || 92)) / 100 * r.h);
    targets.forEach(function (t) { t.style.top = y.toFixed(1) + 'px'; });
  }
  // ── 설명 글 색: 그 뒤 배경 밝기에 맞춰, 그 순간 읽히는 색으로(윤곽 없음) ──
  // 1) 장면 묶음마다 그림 한 장 한 장을 그림판 크기로 그려 픽셀을 한 번 받아 둔다(seq._px[i]).
  // 2) 설명 글(.frame-note)은 글자(.ch)마다, 시각 표시(.caption)는 통째로 한 덩어리로 뒤 밝기를 잰다(u._L[i]).
  // 3) 스크롤마다 겹친 비율(--in)대로 섞는다. 문장 전체 평균으로 먹색 쪽/아이보리 쪽을 한 번 정하고(한 문장 안에서 뒤집히지 않게),
  //    글자는 문장 평균에서 35%만 벗어나게 + 이웃 ±2와 평균 내 부드럽게. 그 쪽 안에서 가장 잘 읽히는 색을 고르고,
  //    대비 4.5:1이 남으면 중간 톤 쪽으로 차분하게 당긴다.
  //    figure에 data-note-band가 있으면 글 뒤에 옅은 오트밀 띠(site.css)를 깔고 계산에도 넣는다.
  var LIN = []; for (var li = 0; li < 256; li++) { var c = li / 255; LIN[li] = c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }
  function contrast(a, b) { return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }
  var INK = [59, 42, 32], IVORY = [246, 238, 228], STEPS = [];
  var BAND_A = .32, BAND_L = .2126 * LIN[239] + .7152 * LIN[227] + .0722 * LIN[214];   // 옅은 띠: site.css의 data-note-band 띠와 같은 값
  for (var si = 0; si <= 20; si++) {
    var col = INK.map(function (v, k) { return Math.round(v + (IVORY[k] - v) * si / 20); });
    STEPS.push({ css: 'rgb(' + col.join(',') + ')', L: .2126 * LIN[col[0]] + .7152 * LIN[col[1]] + .0722 * LIN[col[2]] });
  }
  function noteTargets(f) { return f.querySelectorAll(':scope > .frame-note, :scope > .caption'); }
  function phoneMotion() { return PORTRAIT.matches && document.documentElement.classList.contains('motion'); }
  function measureSeq(seq) {
    var frames = [].slice.call(seq.querySelectorAll(':scope > .seq-stick > .frame')), plate0 = frames[0] && frames[0].querySelector('.plate');
    if (!plate0) return;
    var W = plate0.clientWidth, H = plate0.clientHeight, S = .5;
    if (!W || !H) return;
    seq._px = frames.map(function (f) {
      var img = f.querySelector('.plate > picture > img');
      if (!img || !img.complete || !img.naturalWidth) {
        if (img) img.addEventListener('load', function () { measureSeq(seq); paintNotes(); }, { once: true });
        return null;
      }
      try {
        var cv = document.createElement('canvas'); cv.width = Math.ceil(W * S); cv.height = Math.ceil(H * S);
        var cx = cv.getContext('2d'), r = drawn(f.querySelector('.plate'), img.naturalWidth, img.naturalHeight, W, H);
        cx.scale(S, S); cx.drawImage(img, r.x, r.y, r.w, r.h);
        return { d: cx.getImageData(0, 0, cv.width, cv.height).data, w: cv.width, h: cv.height };
      } catch (e) { return null; }
    });
    var pr = plate0.getBoundingClientRect();
    seq._chars = [];
    frames.forEach(function (f) {
      noteTargets(f).forEach(function (t) {
        var keep = t.style.translate; t.style.translate = '0px 0px';   // 나타나기 움직임(조금 내려가 있음)을 빼고 제자리에서 잰다
        var list = t.classList.contains('caption') ? [t] : [].slice.call(t.querySelectorAll('.ch'));
        // 시각 표시(.caption)는 상자가 화면 폭 전체라, 상자로 재면 글자 없는 오른쪽 밝기까지 섞인다 → 글자가 실제 놓인 자리만 잰다
        // (2026-10-22 첫 화면 '07:00 · 책상'이 어두운 나무 위인데 먹색이 골라져 안 보였음)
        function box(el) { if (el !== t || !t.classList.contains('caption')) return el.getBoundingClientRect(); var rg = document.createRange(); rg.selectNodeContents(el); return rg.getBoundingClientRect(); }
        list.band = f.hasAttribute('data-note-band') ? BAND_A : 0;
        list.forEach(function (ch) {
          var b = box(ch), x0 = (b.left - pr.left) * S, y0 = (b.top - pr.top) * S, x1 = (b.right - pr.left) * S, y1 = (b.bottom - pr.top) * S;
          ch._L = seq._px.map(function (px) {
            if (!px) return null;
            var L = [];
            for (var y = Math.max(0, Math.floor(y0)); y < Math.min(px.h, Math.ceil(y1)); y++)
              for (var x = Math.max(0, Math.floor(x0)); x < Math.min(px.w, Math.ceil(x1)); x++) {
                var i = (y * px.w + x) * 4; L.push(.2126 * LIN[px.d[i]] + .7152 * LIN[px.d[i + 1]] + .0722 * LIN[px.d[i + 2]]);
              }
            if (!L.length) return null;
            L.sort(function (a, b2) { return a - b2; });
            return { lo: L[Math.floor(L.length * .1)], hi: L[Math.floor(L.length * .9)] };
          });
        });
        t.style.translate = keep;
        seq._chars.push(list);
      });
    });
  }
  function paintNotes() {
    if (!phoneMotion()) return;
    var vh = innerHeight;
    document.querySelectorAll('.seq').forEach(function (seq) {
      if (!seq._chars) return;
      var r = seq.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;   // 화면 밖 묶음은 칠하지 않음
      var ins = [].slice.call(seq.querySelectorAll(':scope > .seq-stick > .frame')).map(function (f, i) { return i === 0 ? 1 : +(f.style.getPropertyValue('--in') || 0); });
      seq._chars.forEach(function (list) {
        var bg = list.map(function (ch) {   // 겹친 그림을 아래부터 차례로 덮어 지금 이 글자 뒤 밝기를 만든다
          var lo = null, hi = null;
          (ch._L || []).forEach(function (m, i) { if (!m) return; if (lo === null) { lo = m.lo; hi = m.hi; } else { lo += (m.lo - lo) * ins[i]; hi += (m.hi - hi) * ins[i]; } });
          return lo === null ? null : [lo, hi];
        });
        var sumLo = 0, sumHi = 0, cnt = 0;
        bg.forEach(function (v) { if (v) { sumLo += v[0]; sumHi += v[1]; cnt++; } });
        if (!cnt) return;
        var aLo = sumLo / cnt, aHi = sumHi / cnt;
        function band(v) { return v + (BAND_L - v) * list.band; }
        var dark = contrast(STEPS[0].L, band(aLo)) >= contrast(STEPS[20].L, band(aHi));   // 문장 전체로 한 번 정한다
        var k0 = dark ? 0 : 10, k1 = dark ? 10 : 20;
        list.forEach(function (ch, i) {
          var lo = 0, hi = 0, n = 0;
          for (var j = Math.max(0, i - 2); j <= Math.min(list.length - 1, i + 2); j++) if (bg[j]) { lo += bg[j][0]; hi += bg[j][1]; n++; }
          if (!n) return;
          lo = band(aLo + (lo / n - aLo) * .35); hi = band(aHi + (hi / n - aHi) * .35);
          var best = k0, bestS = -1, score = [];
          for (var k = k0; k <= k1; k++) { score[k] = Math.min(contrast(STEPS[k].L, lo), contrast(STEPS[k].L, hi)); if (score[k] > bestS) { bestS = score[k]; best = k; } }
          var pick = best;   // 대비가 넉넉하면 같은 쪽에서 중간 톤에 가장 가까운 색으로(튀지 않게)
          if (bestS > 4.5) { var dir = best < 10 ? 1 : -1; for (var m = best; m !== 10 && score[m + dir] >= 4.5; m += dir) pick = m + dir; }
          var css = STEPS[pick].css;
          if (ch._c !== css) { ch._c = css; ch.style.color = css; }
        });
      });
    });
  }
  function clearNotes() {
    document.querySelectorAll('.seq .ch, .seq .caption').forEach(function (ch) { if (ch._c) { ch._c = null; ch.style.color = ''; } });
  }
  function layoutAll() {
    els.forEach(layout); notes.forEach(placeNote);
    if (phoneMotion()) { document.querySelectorAll('.seq').forEach(measureSeq); paintNotes(); } else clearNotes();
  }
  var fontsIn = document.fonts ? Promise.all([document.fonts.load('400 30px "Nanum Pen Script"', '가나다'), document.fonts.load('600 30px "Noto Serif KR"', '가나다')]) : Promise.resolve();
  var wait = new Promise(function (r) { setTimeout(r, 3000); });   // 서체를 못 받아도 3초 뒤에는 대체 서체로 그린다
  return Promise.race([fontsIn, wait]).catch(function () {}).then(function () {
    texts.forEach(handwrite);
    notes.forEach(function (f) { f.querySelectorAll(':scope > .frame-note').forEach(function (t) { if (!t._split) { t._split = true; splitChars(t); } }); });   // 설명 글만 글자별 색을 칠하려고 나눔(시각 표시는 통째로 한 색)
    layoutAll();
    document.documentElement.classList.add('ov-ready');
    onScroll(paintNotes);   // 장면 묶음이 --in을 바꾼 다음 차례에 돈다(등록 순서)
    var queued = false;
    function relayout() { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; layoutAll(); }); } }
    addEventListener('resize', relayout);
    if (PORTRAIT.addEventListener) PORTRAIT.addEventListener('change', relayout);
    if (document.fonts) document.fonts.addEventListener('loadingdone', function () { els.forEach(function (el) { el._key = null; }); relayout(); });
  });
})();

// ── 장면 그림 미리 받기 ──
// 장면 묶음(.seq)의 그림들은 한자리에 겹쳐 있다가 차례로 드러나므로, '보일 때 받기(lazy)'로 두면 빠르게 스크롤할 때
// 다음 그림이 늦게 떠 빈 화면이 비친다. 묶음이 화면 2장 거리 안으로 다가오면 그 안의 그림을 모두 미리 받는다.
(function () {
  var near = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll('img[loading="lazy"]').forEach(function (img) { img.loading = 'eager'; });
      near.unobserve(e.target);
    });
  }, { rootMargin: '200% 0px' });
  document.querySelectorAll('.seq').forEach(function (el) { near.observe(el); });
})();

// ── 하루 시간 단추 ──
// 첫 화면을 지나면 아래에 떠오르고, 화면 가운데를 지난 마지막 장면의 시각에 불이 들어온다. 맨 아래(footer)에서는 숨는다.
// 읽으며 아래로 내리는 동안에는 숨고 위로 올리면 다시 나온다 — 늘 떠 있으면 본문 아랫줄을 가렸다(2026-12-02).
// (움직임 줄이기 설정에서도 길잡이로 쓰인다)
(function () {
  var bar = document.querySelector('.timebar');
  var links = [].slice.call(bar.querySelectorAll('a'));
  var targets = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var hero = document.querySelector('.hero'), foot = document.querySelector('footer'), night = document.getElementById('s5'), dawn = document.querySelector('.quiet'), sticky = document.querySelector('.stickybar');
  var lastY = scrollY, goingDown = false;
  onScroll(function () {
    var vh = innerHeight, cur = -1;
    targets.forEach(function (t, i) { if (t.getBoundingClientRect().top <= vh * .5) cur = i; });
    links.forEach(function (a, i) { if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    // 8px 넘게 움직였을 때만 방향을 바꾼다(아이폰 끝에서 튕기는 작은 흔들림으로 깜빡이지 않게)
    if (Math.abs(scrollY - lastY) > 8) { goingDown = scrollY > lastY; lastY = scrollY; }
    bar.classList.toggle('show', !goingDown && hero.getBoundingClientRect().bottom < vh * .55 && foot.getBoundingClientRect().top > vh - 40);
    var dark = night.getBoundingClientRect().top < vh * .5 && dawn.getBoundingClientRect().top > vh * .5;   // 밤 장면~앱 받기 동안만: 시간 버튼·메뉴 띠가 함께 바뀐다
    bar.classList.toggle('dark', dark);
    sticky.classList.toggle('dark', dark);
  });
})();

// ════ 아래는 움직임. <head>의 짧은 스크립트가 '움직임 줄이기'가 아닐 때만 <html>에 .motion을 붙인다 ════
var MOTION = document.documentElement.classList.contains('motion');

// ── 글자 나누기: [data-reveal](제목이 흐림→선명) ──
// 화면 읽기 프로그램에는 원래 문장을 통째로 들려주고(.sr-only), 나눈 글자들은 숨긴다(aria-hidden).
// 줄바꿈·안쪽 꾸밈(<br>·<span>)은 그대로 두고 글자만 감싼다.
function splitChars(el) {
  var i = 0, full = el.textContent.replace(/\s+/g, ' ').trim();
  (function walk(node) {
    [].slice.call(node.childNodes).forEach(function (c) {
      if (c.nodeType === 3) {
        var frag = document.createDocumentFragment();
        c.textContent.split('').forEach(function (ch) {
          if (/\s/.test(ch)) { frag.appendChild(document.createTextNode(ch)); return; }
          var s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; s.style.setProperty('--i', i++); frag.appendChild(s);
        });
        c.parentNode.replaceChild(frag, c);
      } else if (c.nodeType === 1) walk(c);
    });
  })(el);
  var visible = document.createElement('span'); visible.setAttribute('aria-hidden', 'true');
  while (el.firstChild) visible.appendChild(el.firstChild);
  var sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = full;
  el.appendChild(sr); el.appendChild(visible);
}
if (MOTION) {
  document.querySelectorAll('[data-reveal]').forEach(splitChars);
  // 화면에 들어오면 한 번만 .in (다시 나가도 되돌리지 않음)
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } });
  }, { threshold: .18 });
  document.querySelectorAll('[data-reveal], [data-enter]').forEach(function (el) { seen.observe(el); });
  // 첫 화면 종이 위 문장은 손글씨가 종이에 붙은 뒤 한 글자씩 써 내려간다
  inkReady.then(function () { requestAnimationFrame(function () { document.querySelectorAll('[data-ink]').forEach(function (el) { el.classList.add('in'); }); }); });
}

// ── 장면 묶음(.seq): 화면에 붙잡힌 채 같은 자리에서 그림을 차례로 겹쳐 바꾼다 ──
// 묶음 안 그림이 n장이면 진행 t는 0 → n-1. 그림 i는 t가 i-0.75 → i-0.25일 때 덮여 오고(--in),
// 글은 다음 그림이 오기 전에 먼저 사라지고(i+0.15→0.4), 새 그림의 글은 그 뒤에 나타난다(i+0.55→0.85)(--a). 가장 또렷한 그림만 누를 수 있다(data-active).
if (MOTION) (function () {
  var seqs = [].slice.call(document.querySelectorAll('.seq')).map(function (el) {
    var frames = [].slice.call(el.querySelectorAll(':scope > .seq-stick > .frame'));
    el.style.setProperty('--n', frames.length);
    var hold = +(el.dataset.hold || 0); if (hold) el.style.setProperty('--hold', hold);
    return { el: el, frames: frames, hold: hold, last: [] };
  });
  function set(f, k, v, cache, idx) {   // 값이 바뀔 때만 써서 불필요한 다시 그리기를 줄인다
    var key = idx + k; v = Math.round(v * 1000) / 1000;
    if (cache[key] !== v) { cache[key] = v; f.style.setProperty(k, v); }
  }
  onScroll(function () {
    var vh = innerHeight;
    seqs.forEach(function (s) {
      var r = s.el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;   // 멀리 있는 묶음은 계산하지 않음
      var n = s.frames.length, p = clamp01(-r.top / Math.max(1, r.height - vh)), t = Math.min(n - 1, p * (n - 1 + s.hold)), best = 0, bestA = -1;   // 끝의 hold 구간은 마지막 그림 그대로
      s.frames.forEach(function (f, i) {
        var inn = i === 0 ? 1 : ease((t - (i - 1) - .25) / .5);
        var txtIn = i === 0 ? 1 : ease((t - (i - 1) - .55) / .3);   // 앞 글이 다 사라진 뒤에 나타나도록
        var out = i === n - 1 ? 0 : ease((t - i - .15) / .25);
        var a = txtIn * (1 - out);
        set(f, '--in', inn, s.last, i); set(f, '--a', a, s.last, i); set(f, '--p', p, s.last, i);
        if (a > bestA) { bestA = a; best = i; }
      });
      s.frames.forEach(function (f, i) { if (i === best) f.setAttribute('data-active', ''); else f.removeAttribute('data-active'); });
    });
  });
})();

// ── 밤이 내려앉는다: 장면 5(21:00)의 윗변이 화면 아래 85% → 25% 자리로 올라오는 동안 화면 전체가 남색으로 ──
// 맨 끝 조용한 구역(.quiet, 둘러보기·개인정보·질문)이 같은 식으로 올라오면 다시 오트밀로 걷힌다
if (MOTION) (function () {
  var root = document.documentElement, night = document.getElementById('s5'), dawn = document.querySelector('.quiet');
  onScroll(function () {
    var vh = innerHeight;
    // 걷힘은 조용한 구역 맨 위의 '남색→오트밀 여백'(site.css .quiet.shots, 화면 0.7장)이 화면을 지나가는 동안 함께 — 바탕(주소창 뒤 색)도 서서히 밝아진다
    var o = ease((vh * .85 - night.getBoundingClientRect().top) / (vh * .6)) * (1 - ease((vh * .7 - dawn.getBoundingClientRect().top) / (vh * 1.1)));
    root.style.setProperty('--night-o', Math.round(o * 1000) / 1000);   // 밤 막(.nightfall)과 바탕(body)이 함께 읽는다
  });
})();

// ── 부드러운 휠(레퍼런스의 Lenis와 같은 일을 하는 짧은 코드) ──
// 마우스 휠의 툭툭 끊기는 스크롤을 미끄러지듯 이어 준다. 손가락으로 미는 기기는 원래 부드러우므로 손대지 않는다.
// 사용법 창이 열려 있거나, 안쪽에서 따로 스크롤되는 상자 위에서는 브라우저에 맡긴다.
// 페이지 안 이동 링크(#…)도 같은 방식으로 미끄러지게 한다. 키보드·스크롤바로 움직이면 그 자리를 따라잡는다.
if (MOTION) (function () {
  var target = scrollY, cur = scrollY, running = false;
  function maxY() { return document.documentElement.scrollHeight - innerHeight; }
  function glide(y) {
    if (!running) { target = cur = scrollY; }
    target = Math.max(0, Math.min(maxY(), y));
    if (!running) { running = true; requestAnimationFrame(step); }
  }
  function step() {
    cur += (target - cur) * .11;
    if (Math.abs(target - cur) < .5) cur = target;
    window.scrollTo(0, cur);
    if (cur !== target) requestAnimationFrame(step); else running = false;
  }
  function scrollsInside(el, dy) {
    for (; el && el !== document.body; el = el.parentElement) {
      var s = getComputedStyle(el);
      if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1 &&
          (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight)) return true;
    }
    return false;
  }
  addEventListener('scroll', function () { if (!running) { target = cur = scrollY; } }, { passive: true });
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('wheel', function (e) {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || document.querySelector('dialog[open]') || scrollsInside(e.target, e.deltaY)) return;
      e.preventDefault();
      glide((running ? target : scrollY) + e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1));
    }, { passive: false });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('open-guide')) return;
    var id = a.getAttribute('href'), el = id === '#top' ? null : document.querySelector(id);
    if (id !== '#top' && !el) return;
    e.preventDefault();
    var pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (el) pad += parseFloat(getComputedStyle(el).scrollMarginTop) || 0;   // 브라우저 기본 이동처럼 도착칸의 scroll-margin도 따른다('앱 받기' #get이 씀)
    glide(el ? el.getBoundingClientRect().top + scrollY - pad : 0);
    history.replaceState(null, '', id);
  });
})();

// ── 휴대폰 글 종류 카드 줄(포스트잇·단상·책 / 일기·독후감): 천천히 오른쪽 끝까지 갔다가 왼쪽으로 돌아오기를 되풀이 ──
// 카드가 화면을 넘칠 때만, 줄이 화면에 보이는 동안만 움직인다. 두 줄이 각자 따로 움직인다.
// 손가락이 닿아 있는 동안은 잠깐 멈추고, 뗐을 때 카드가 옆으로 10px 넘게 밀려 있으면(직접 넘김) 그 줄은 영영 멈춘다.
//   위아래로 화면만 내린 거면 2초 뒤 다시 움직인다. ※'닿으면 바로 영영 멈춤'으로 되돌리지 말 것 — 폰에서 화면을 내리는
//   엄지가 카드 줄(화면 폭 전체)에 닿아 늘 멈춰 있었다(2026-12-02 사용자 폰에서 확인).
// 휠은 옆으로 굴릴 때만 멈춘다(위아래 휠은 화면 내리기).
// 움직이는 동안은 맞춰 멈춤(scroll-snap)을 꺼 둔다 — 켜 두면 조금씩 옮길 때마다 카드가 제자리로 튕겨 돌아간다. 영영 멈출 때 다시 켠다.
if (MOTION) document.querySelectorAll('.intro .pillars').forEach(function (row) {
  var SPEED = 35, REST = 2000, NUDGE = 10;   // 1초에 35px(처음 20px은 느리다고 해 올림, 12-02), 양 끝·손 뗀 뒤 2초 쉼, 10px 넘게 밀려 있으면 '직접 넘김'
  var x = 0, dir = 1, restUntil = 0, last = 0, visible = false, held = false, heldFrom = 0, stopped = false, raf = 0;
  function step(t) {
    raf = 0;
    if (stopped || !visible) return;
    var max = row.scrollWidth - row.clientWidth;
    if (max > 1 && !held) {   // 넓은 화면(가로 칸)에서는 넘치지 않아 움직일 것이 없다
      row.style.scrollSnapType = 'none';
      if (t >= restUntil) {
        x += dir * SPEED * Math.min(t - last, 50) / 1000;   // 50ms 넘게 걸린 프레임(탭 전환 등)은 50ms로 셈 — 돌아왔을 때 휙 건너뛰지 않게
        if (x >= max || x <= 0) { x = x >= max ? max : 0; dir = -dir; restUntil = t + REST; }
        row.scrollLeft = x;   // x는 소수까지 따로 쌓는다(scrollLeft는 정수로 깎일 수 있어 그걸로 쌓으면 제자리걸음)
      }
    }
    last = t;
    raf = requestAnimationFrame(step);
  }
  function stop() { stopped = true; row.style.scrollSnapType = ''; if (raf) cancelAnimationFrame(raf); raf = 0; }
  function release() {
    if (!held) return;
    held = false;
    if (Math.abs(row.scrollLeft - heldFrom) > NUDGE) stop();
    else { x = row.scrollLeft; restUntil = performance.now() + REST; }
  }
  row.addEventListener('touchstart', function () { held = true; heldFrom = row.scrollLeft; }, { passive: true });
  row.addEventListener('touchend', release, { passive: true });
  row.addEventListener('touchcancel', release, { passive: true });
  row.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) stop(); }, { passive: true });
  new IntersectionObserver(function (es) {
    visible = es[0].isIntersecting;
    // 보이기 시작하면 2초 쉬었다 출발(카드가 아래에서 떠오르는 연출이 끝나도록). 화면 밖으로 나갔다 오면 멈췄던 자리에서 이어 간다
    if (visible && !stopped && !raf) { x = row.scrollLeft; last = performance.now(); restUntil = last + REST; raf = requestAnimationFrame(step); }
  }, { threshold: .5 }).observe(row);
});

// ── 소개 영상(첫 화면 다음): 화면에 보이는 동안만 소리 없이 재생, 벗어나면 멈춤 ──
// preload="none"이라 처음 보일 때 받기 시작한다. '동작 줄이기'면 이 묶음이 돌지 않아 저절로 재생하지 않는다(재생 단추로 직접).
// 방문자가 재생 단추 줄로 직접 멈추면 그 뒤로는 저절로 다시 틀지 않는다(직접 다시 틀면 풀림).
// 저절로 멈출 때는 auto 표시를 먼저 세워, 뒤따라 오는 pause 알림을 '방문자가 멈춤'으로 오해하지 않게 한다.
if (MOTION) (function () {
  var v = document.querySelector('.promo-video');
  if (!v) return;
  var userPaused = false, auto = false;
  v.addEventListener('pause', function () { if (!auto) userPaused = true; auto = false; });
  v.addEventListener('play', function () { userPaused = false; });
  new IntersectionObserver(function (es) {
    if (es[0].isIntersecting) {
      if (!userPaused && v.paused) { var p = v.play(); if (p) p.catch(function () {}); }   // 저전력 모드 등으로 막히면 표지 그림과 재생 단추가 그대로 남는다
    } else if (!v.paused) { auto = true; v.pause(); }
  }, { threshold: .5 }).observe(v);
})();
