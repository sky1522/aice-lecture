/* ============================================
   AICE BASIC 슬라이드 덱 엔진
   - 1280×720 스테이지 자동 맞춤
   - → / Space / PageDown : 다음 (숨은 .frag 가 있으면 하나씩 먼저 등장)
   - ← / PageUp           : 이전
   - Home / End           : 처음 / 끝
   - T : 목차 패널   N : 강사 메모   F : 전체화면
   - URL 해시(#12)로 현재 장 유지 → 새로고침해도 같은 장
   - 하단 장 축: 장마다 한 칸(PART별 색). 클릭·드래그로 이동, 마우스를 올리면 장 번호·제목·축소 미리보기
   - .flip 클릭 → 정답 토글 / .opts li 클릭 → 정오 표시 / .timer → 카운트다운
   ============================================ */
(function () {
  'use strict';
  var stage = document.querySelector('.stage');
  if (!stage) return;
  var slides = Array.prototype.slice.call(stage.querySelectorAll('.slide'));
  if (!slides.length) return;
  var deckTitle = document.body.getAttribute('data-deck') || '';
  var cur = 0;

  /* ---- 본문 세로 중앙 정렬: 제목(h2) 아래 내용을 .sbody로 감싼다 ----
     제목 위치는 장마다 같게 두고, 남는 세로 공간은 본문 위아래로 똑같이 나눈다 */
  slides.forEach(function (s) {
    if (s.classList.contains('cover') || s.classList.contains('chapter')) return;
    var h = null;
    for (var c = s.firstElementChild; c; c = c.nextElementSibling) if (c.tagName === 'H2') { h = c; break; }
    if (!h) return;
    var body = document.createElement('div');
    body.className = 'sbody';
    var n = h.nextElementSibling;
    while (n) {
      var next = n.nextElementSibling;
      if (!(n.tagName === 'ASIDE' && n.classList.contains('note'))) body.appendChild(n);
      n = next;
    }
    h.after(body);
  });

  /* ---- 차시 라벨·쪽번호 부여 ---- */
  var chap = '';
  slides.forEach(function (s, i) {
    if (s.dataset.chapter) chap = s.dataset.chapter;
    s.dataset.ch = chap ? deckTitle + ' · ' + chap : deckTitle;
    s.dataset.n = (i + 1) + ' / ' + slides.length;
  });

  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function titleOf(s) {
    if (s.dataset.title) return esc(s.dataset.title);
    var h = s.querySelector('h1, h2, .bigq');
    return esc(h ? h.textContent.replace(/\s+/g, ' ').trim() : '(제목 없음)');
  }

  /* ---- 하단 바: 위 줄 = 장 축(장마다 한 칸, PART별 색), 아래 줄 = 조작 버튼 ---- */
  var PART_COLORS = ['#0a6cff', '#18b26b', '#f5a524', '#a855f7', '#f04646', '#14b8c4', '#ec4899', '#84cc16'];
  var partIdx = -1;
  var segInfo = slides.map(function (s) {
    if (s.dataset.chapter) partIdx++;
    return { part: partIdx, start: !!s.dataset.chapter, color: partIdx < 0 ? '#8f959e' : PART_COLORS[partIdx % PART_COLORS.length] };
  });

  var bar = document.createElement('div');
  bar.className = 'deck-bar';
  bar.innerHTML =
    '<div class="scrub"><div class="segs">' +
      slides.map(function (s, i) {
        return '<span data-i="' + i + '"' + (segInfo[i].start && i > 0 ? ' class="pstart"' : '') + ' style="--c:' + segInfo[i].color + '"></span>';
      }).join('') +
    '</div><div class="tip"></div></div>' +
    '<div class="row">' +
    '<a href="index.html" title="3일 일정으로">⌂ 일정</a>' +
    '<span class="ch"><i class="dot"></i><span></span></span>' +
    '<span class="grow"></span>' +
    '<span class="frag-dot"></span>' +
    '<button type="button" data-act="prev" title="이전 (←)">◀</button>' +
    '<span class="cnt"></span>' +
    '<button type="button" data-act="next" title="다음 (→)">▶</button>' +
    '<button type="button" data-act="toc" title="목차 (T)">☰ 목차</button>' +
    '<button type="button" data-act="note" title="강사 메모 (N)">메모</button>' +
    '<button type="button" data-act="fs" title="전체화면 (F)">⛶</button>' +
    '</div>';
  document.body.appendChild(bar);
  var elCh = bar.querySelector('.ch > span'), elChDot = bar.querySelector('.ch .dot'),
      elCnt = bar.querySelector('.cnt'), elFrag = bar.querySelector('.frag-dot');
  var scrub = bar.querySelector('.scrub'), segs = Array.prototype.slice.call(scrub.querySelectorAll('.segs span')),
      tip = scrub.querySelector('.tip');

  function paintSegs() {
    segs.forEach(function (sp, i) {
      sp.classList.toggle('done', i < cur);
      sp.classList.toggle('cur', i === cur);
    });
  }

  /* 툴팁: 장 번호 · PART · 제목 + 실제 장을 축소한 미리보기 */
  var thumbs = {};
  function thumbOf(i) {
    if (thumbs[i]) return thumbs[i];
    var box = document.createElement('div');
    box.className = 'thumb';
    var inner = document.createElement('div');
    inner.className = 'thumb-in';
    var c = slides[i].cloneNode(true);
    c.classList.add('active');
    c.removeAttribute('id');
    Array.prototype.forEach.call(c.querySelectorAll('aside.note, script'), function (x) { x.remove(); });
    Array.prototype.forEach.call(c.querySelectorAll('.frag'), function (x) { x.classList.remove('on'); }); // → 키로 나오는 답도 숨김 = 처음 들어왔을 때 모습
    Array.prototype.forEach.call(c.querySelectorAll('.flip.shown'), function (x) { x.classList.remove('shown'); }); // 정답은 숨긴 채로
    Array.prototype.forEach.call(c.querySelectorAll('[id]'), function (x) { x.removeAttribute('id'); });
    inner.appendChild(c);
    box.appendChild(inner);
    return (thumbs[i] = box);
  }
  function partLabel(i) {
    var s = slides[i];
    return s.dataset.ch && s.dataset.ch !== deckTitle ? s.dataset.ch.replace(deckTitle + ' · ', '') : '시작';
  }
  function tipTitle(i) {
    var s = slides[i], h = s.querySelector('h2');
    if (s.classList.contains('chapter') && h) return esc(h.textContent.replace(/\s+/g, ' ').trim());
    return titleOf(s);
  }
  var tipShown = -1;
  function idxAt(x) {
    var best = 0, bd = Infinity;
    for (var i = 0; i < segs.length; i++) {
      var r = segs[i].getBoundingClientRect();
      if (x >= r.left && x <= r.right) return i;
      var d = Math.min(Math.abs(x - r.left), Math.abs(x - r.right));
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  function showTip(x) {
    var i = idxAt(x);
    segs.forEach(function (sp, k) { sp.classList.toggle('hov', k === i); });
    if (tipShown !== i) {
      tip.innerHTML =
        '<div class="t-top"><span class="t-n" style="background:' + segInfo[i].color + '">' + (i + 1) + ' / ' + slides.length + '</span>' +
        '<span class="t-ch">' + esc(partLabel(i)) + '</span></div>' +
        '<div class="t-title">' + tipTitle(i) + '</div>';
      tip.appendChild(thumbOf(i));
      tipShown = i;
    }
    scrub.classList.add('hovering');
    var r = segs[i].getBoundingClientRect(), sr = scrub.getBoundingClientRect(), tw = tip.offsetWidth;
    var left = Math.max(8, Math.min(window.innerWidth - tw - 8, (r.left + r.right) / 2 - tw / 2));
    tip.style.left = (left - sr.left) + 'px';
  }
  function hideTip() {
    scrub.classList.remove('hovering');
    segs.forEach(function (sp) { sp.classList.remove('hov'); });
  }
  var dragging = false;
  scrub.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    dragging = true; scrub.setPointerCapture(e.pointerId);
    go(idxAt(e.clientX), 'none'); showTip(e.clientX);
  });
  scrub.addEventListener('pointermove', function (e) {
    showTip(e.clientX);
    if (dragging) { var i = idxAt(e.clientX); if (i !== cur) go(i, 'none'); }
  });
  scrub.addEventListener('pointerup', function () { dragging = false; });
  scrub.addEventListener('pointercancel', function () { dragging = false; hideTip(); });
  scrub.addEventListener('lostpointercapture', function () { dragging = false; });
  scrub.addEventListener('pointerleave', function () { if (!dragging) hideTip(); });

  /* ---- 목차 패널 ---- */
  var toc = document.createElement('nav');
  toc.className = 'toc-panel';
  var html = '<div class="help"><b>단축키</b> → 다음 · ← 이전 · T 목차 · N 메모 · F 전체화면 · Home/End</div>';
  var lastCh = null;
  slides.forEach(function (s, i) {
    var c = s.dataset.chapter || null;
    if (i === 0 || (c && c !== lastCh)) {
      html += '<h4>' + esc(c || '시작') + '</h4>';
      if (c) lastCh = c;
    }
    html += '<a href="#' + (i + 1) + '" data-i="' + i + '"><span>' + (i + 1) + '</span>' + titleOf(s) + '</a>';
  });
  toc.innerHTML = html;
  document.body.appendChild(toc);
  var tocLinks = toc.querySelectorAll('a[data-i]');

  /* ---- 메모 패널 ---- */
  var notePanel = document.createElement('div');
  notePanel.className = 'note-panel';
  document.body.appendChild(notePanel);

  /* ---- 스케일 ---- */
  function fit() {
    var barH = bar.offsetHeight || 46;
    var vw = window.innerWidth, vh = window.innerHeight - barH;
    var s = Math.min(vw / 1280, vh / 720);
    stage.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
  }

  function frags(s) { return Array.prototype.slice.call(s.querySelectorAll('.frag')); }

  function update() {
    var s = slides[cur];
    elCh.textContent = s.dataset.ch || deckTitle;
    elChDot.style.background = segInfo[cur].color;
    paintSegs();
    elCnt.textContent = (cur + 1) + ' / ' + slides.length;
    var hidden = frags(s).filter(function (f) { return !f.classList.contains('on'); }).length;
    elFrag.textContent = hidden ? '●'.repeat(Math.min(hidden, 6)) : '';
    elFrag.title = hidden ? '이 장에 아직 ' + hidden + '개 항목이 남았습니다 (→)' : '';
    Array.prototype.forEach.call(tocLinks, function (a) { a.classList.toggle('cur', +a.dataset.i === cur); });
    var n = s.querySelector('aside.note');
    notePanel.innerHTML = '<h4>강사 메모 · ' + (cur + 1) + '</h4>' + (n ? n.innerHTML : '<span style="opacity:.6">이 장에는 메모가 없습니다.</span>');
  }

  function go(i, fragMode) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    slides[cur].classList.remove('active');
    cur = i;
    var s = slides[cur];
    frags(s).forEach(function (f) { f.classList.toggle('on', fragMode === 'all'); });
    s.classList.add('active');
    if (location.hash !== '#' + (cur + 1)) history.replaceState(null, '', '#' + (cur + 1));
    update();
  }
  function next() {
    var h = frags(slides[cur]).filter(function (f) { return !f.classList.contains('on'); })[0];
    if (h) { h.classList.add('on'); update(); return; }
    if (cur < slides.length - 1) go(cur + 1, 'none');
  }
  function prev() {
    var on = frags(slides[cur]).filter(function (f) { return f.classList.contains('on'); });
    if (on.length) { on[on.length - 1].classList.remove('on'); update(); return; }
    if (cur > 0) go(cur - 1, 'all');
  }
  function toggleFs() {
    if (!document.fullscreenElement) { (document.documentElement.requestFullscreen || function () {}).call(document.documentElement); }
    else if (document.exitFullscreen) document.exitFullscreen();
  }

  /* ---- 입력 ---- */
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target.tagName;
    if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return;
    var k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Enter') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); prev(); }
    else if (k === 'Home') { go(0, 'none'); }
    else if (k === 'End') { go(slides.length - 1, 'all'); }
    else if (k === 't' || k === 'T' || k === 'ㅅ') { toc.classList.toggle('open'); }
    else if (k === 'n' || k === 'N' || k === 'ㅜ') { notePanel.classList.toggle('open'); }
    else if (k === 'f' || k === 'F' || k === 'ㄹ') { toggleFs(); }
    else if (k === 'Escape') { toc.classList.remove('open'); notePanel.classList.remove('open'); }
  });

  bar.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var a = b.dataset.act;
    if (a === 'prev') prev();
    else if (a === 'next') next();
    else if (a === 'toc') toc.classList.toggle('open');
    else if (a === 'note') notePanel.classList.toggle('open');
    else if (a === 'fs') toggleFs();
    b.blur();
  });

  toc.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-i]');
    if (!a) return;
    e.preventDefault();
    go(+a.dataset.i, 'none');
    toc.classList.remove('open');
  });

  /* 터치 스와이프 */
  var tx = null, ty = null;
  document.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { dx < 0 ? next() : prev(); }
    tx = ty = null;
  });

  /* ---- 슬라이드 안 인터랙션 ---- */
  stage.addEventListener('click', function (e) {
    var opt = e.target.closest('.opts li');
    if (opt) { opt.classList.add(opt.hasAttribute('data-ok') ? 'ok' : 'no'); return; }
    var fl = e.target.closest('.flip');
    if (fl) { fl.classList.toggle('shown'); }
  });

  /* 타이머: <div class="timer" data-min="40"> */
  Array.prototype.forEach.call(stage.querySelectorAll('.timer'), function (el) {
    var total = Math.round(parseFloat(el.dataset.min || '10') * 60), left = total, h = null;
    el.innerHTML = '<div class="disp"></div><div class="btns">' +
      '<button type="button" class="btn" data-t="go">시작</button>' +
      '<button type="button" class="btn ghost" data-t="reset">리셋</button></div>';
    var disp = el.querySelector('.disp'), goBtn = el.querySelector('[data-t="go"]');
    function draw() {
      var a = Math.abs(left), m = Math.floor(a / 60), s = a % 60;
      disp.textContent = (left < 0 ? '+' : '') + m + ':' + (s < 10 ? '0' : '') + s;
      el.classList.toggle('warn', left <= 300 && left > 0);
      el.classList.toggle('over', left <= 0);
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]');
      if (!b) return;
      e.stopPropagation();
      if (b.dataset.t === 'go') {
        if (h) { clearInterval(h); h = null; goBtn.textContent = '계속'; }
        else { h = setInterval(function () { left--; draw(); }, 1000); goBtn.textContent = '일시정지'; }
      } else { clearInterval(h); h = null; left = total; goBtn.textContent = '시작'; draw(); }
      b.blur();
    });
    draw();
  });

  window.addEventListener('resize', fit);
  window.addEventListener('hashchange', function () {
    var n = parseInt(location.hash.slice(1), 10);
    if (n && n - 1 !== cur) go(n - 1, 'none');
  });

  var start = parseInt(location.hash.slice(1), 10);
  go(start ? start - 1 : 0, 'none');
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
