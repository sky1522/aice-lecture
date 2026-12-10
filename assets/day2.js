/* ============================================
   AICE BASIC 강의자료 - 2일차 전용 위젯
   (공통 네비게이션 로직은 common.js 참조)
   ============================================ */

/* ============================================
   위젯 1) 박스차트 값 읽기 (시험 6~12번 단골)
   ============================================ */
function initBoxplotReader() {
  const root = document.getElementById('boxplot-reader');
  if (!root) return;

  // 집단별 데이터 (Q1, 중앙값, Q3, 최소, 최대, 이상치)
  const groups = {
    '개인': { min: 2, q1: 4, med: 5, q3: 9, max: 14, outliers: [22, 25] },
    '기업': { min: 1, q1: 3, med: 6, q3: 11, max: 18, outliers: [28] },
    '공공기관': { min: 3, q1: 7, med: 9, q3: 13, max: 20, outliers: [] },
  };
  let cur = '개인';

  const W = 460, H = 240, padL = 60, padR = 30, padT = 30, padB = 40;
  const maxVal = 30;
  function y(v) { return padT + (H - padT - padB) * (1 - v / maxVal); }

  function draw() {
    const g = groups[cur];
    const cx = padL + (W - padL - padR) / 2;
    const bw = 90;
    const gap = 16; // 라벨 글자(11px)끼리 겹치지 않을 최소 간격
    const medY = y(g.med);
    const labels = [
      { t: `Q3 ${g.q3}`, v: g.q3, ly: Math.min(y(g.q3), medY - gap), c: '#0a4fbf' },
      { t: `중앙값 ${g.med}`, v: g.med, ly: medY, c: '#f04646' },
      { t: `Q1 ${g.q1}`, v: g.q1, ly: Math.max(y(g.q1), medY + gap), c: '#0a4fbf' },
    ];
    const svg = `
    <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:480px">
      <!-- y축 눈금 -->
      ${[0, 5, 10, 15, 20, 25, 30].map(v => `
        <line x1="${padL}" y1="${y(v)}" x2="${W - padR}" y2="${y(v)}" stroke="#eceef1" stroke-width="1"/>
        <text x="${padL - 10}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#8f959e" font-family="inherit">${v}</text>
      `).join('')}
      <!-- 수염 -->
      <line x1="${cx}" y1="${y(g.max)}" x2="${cx}" y2="${y(g.q3)}" stroke="#0a6cff" stroke-width="2"/>
      <line x1="${cx}" y1="${y(g.q1)}" x2="${cx}" y2="${y(g.min)}" stroke="#0a6cff" stroke-width="2"/>
      <line x1="${cx - 22}" y1="${y(g.max)}" x2="${cx + 22}" y2="${y(g.max)}" stroke="#0a6cff" stroke-width="2"/>
      <line x1="${cx - 22}" y1="${y(g.min)}" x2="${cx + 22}" y2="${y(g.min)}" stroke="#0a6cff" stroke-width="2"/>
      <!-- 박스 -->
      <rect x="${cx - bw / 2}" y="${y(g.q3)}" width="${bw}" height="${y(g.q1) - y(g.q3)}" fill="#eaf3ff" stroke="#0a6cff" stroke-width="2" rx="3"/>
      <!-- 중앙값 -->
      <line x1="${cx - bw / 2}" y1="${y(g.med)}" x2="${cx + bw / 2}" y2="${y(g.med)}" stroke="#f04646" stroke-width="3"/>
      <!-- 이상치 -->
      ${g.outliers.map(o => `<circle cx="${cx}" cy="${y(o)}" r="4" fill="#f5a524" stroke="#fff" stroke-width="1"/>`).join('')}
      <!-- 라벨 (값이 가까우면 중앙값 기준으로 위·아래로 벌리고 짧은 선으로 연결) -->
      ${labels.map(l => `
        <line x1="${cx + bw / 2 + 3}" y1="${y(l.v)}" x2="${cx + bw / 2 + 12}" y2="${l.ly}" stroke="${l.c}" stroke-width="1" opacity=".6"/>
        <text x="${cx + bw / 2 + 16}" y="${l.ly + 4}" font-size="11" fill="${l.c}" font-family="inherit">${l.t}</text>
      `).join('')}
      <text x="${cx}" y="${H - 12}" text-anchor="middle" font-size="13" fill="#1d2129" font-weight="600">${cur}</text>
    </svg>`;
    root.querySelector('.bp-chart').innerHTML = svg;
    root.querySelector('.bp-readout').innerHTML =
      `<div class="bp-stat"><span>중앙값</span><b>${g.med}</b></div>
       <div class="bp-stat"><span>Q1</span><b>${g.q1}</b></div>
       <div class="bp-stat"><span>Q3</span><b>${g.q3}</b></div>
       <div class="bp-stat hl"><span>IQR (Q3−Q1)</span><b>${g.q3 - g.q1}</b></div>
       <div class="bp-stat"><span>이상치 개수</span><b>${g.outliers.length}</b></div>`;
  }
  root.querySelectorAll('.bp-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      cur = btn.dataset.g;
      root.querySelectorAll('.bp-tab').forEach(b => b.classList.toggle('active', b === btn));
      draw();
    });
  });
  draw();
}

/* ============================================
   위젯 2) 결측치 처리 방식 매칭 퀴즈
   ============================================ */
function initMissingQuiz() {
  const root = document.getElementById('missing-quiz');
  if (!root) return;
  const items = [
    { q: '범주형 변수 "지역"에 결측치가 있다', a: 'most_frequent', why: '범주형 → 최빈값(most_frequent)으로 대치' },
    { q: '수치형 "소득"인데 이상치가 많다', a: 'median', why: '이상치 영향 적은 중앙값(median)이 안전' },
    { q: '수치형 "키"가 좌우 대칭 분포다', a: 'mean', why: '대칭 분포 → 평균(mean)이 적절' },
    { q: '범주형 "등급"의 빈 값', a: 'most_frequent', why: '범주형은 항상 최빈값' },
    { q: '수치형 "나이", 이상치 거의 없고 대칭', a: 'mean', why: '대칭·이상치 없음 → 평균' },
  ];
  let idx = 0, score = 0, done = false;
  function render() {
    const it = items[idx];
    root.querySelector('.mq-progress').textContent = `${idx + 1} / ${items.length}`;
    root.querySelector('.mq-question').textContent = it.q;
    root.querySelector('.mq-feedback').innerHTML = '';
    root.querySelectorAll('.mq-opt').forEach(b => { b.disabled = false; b.style.opacity = '1'; b.classList.remove('correct', 'wrong'); });
    root.querySelector('.mq-next').style.display = 'none';
    done = false;
  }
  function answer(choice, btn) {
    if (done) return; done = true;
    const it = items[idx]; const ok = choice === it.a; if (ok) score++;
    root.querySelectorAll('.mq-opt').forEach(b => {
      b.disabled = true;
      if (b.dataset.v === it.a) b.classList.add('correct');
      else if (b === btn) b.classList.add('wrong');
      else b.style.opacity = '.5';
    });
    root.querySelector('.mq-feedback').innerHTML = `<span class="${ok ? 'fb-ok' : 'fb-no'}">${ok ? '✓ 정답' : '✗'}</span> ${it.why}`;
    const nx = root.querySelector('.mq-next'); nx.style.display = 'inline-block';
    nx.textContent = idx < items.length - 1 ? '다음 →' : '결과 →';
  }
  root.querySelector('.mq-next').addEventListener('click', () => {
    if (idx < items.length - 1) { idx++; render(); }
    else {
      root.querySelector('.mq-body').innerHTML =
        `<div class="tq-result"><div class="tq-score">${score} / ${items.length}</div>
        <p>${score === items.length ? '결측치 처리 방식 선택, 완벽합니다!' : '범주형=최빈값 / 수치형은 이상치 유무로 median·mean을 가른다는 점 기억!'}</p>
        <button class="btn btn-ghost" onclick="location.reload()">다시 풀기</button></div>`;
    }
  });
  root.querySelectorAll('.mq-opt').forEach(b => b.addEventListener('click', () => answer(b.dataset.v, b)));
  render();
}

/* ============================================
   위젯 3) One-Hot 인코딩 시각 변환
   ============================================ */
function initEncoder() {
  const root = document.getElementById('encoder-demo');
  if (!root) return;
  const original = ['서울', '부산', '서울', '대구', '부산'];
  const cats = ['서울', '부산', '대구'];
  let mode = 'label';

  function draw() {
    let html = '';
    if (mode === 'label') {
      html = `<table class="enc-tbl">
        <tr><th>원본 (지역)</th><th>Label 인코딩</th></tr>
        ${original.map(v => `<tr><td>${v}</td><td class="enc-num">${cats.indexOf(v)}</td></tr>`).join('')}
      </table>
      <p class="enc-note">서울=0, 부산=1, 대구=2 — 하나의 숫자 컬럼으로 변환. <b>순서·서열형</b>에 적합.</p>`;
    } else {
      html = `<table class="enc-tbl">
        <tr><th>원본</th>${cats.map(c => `<th>지역_${c}</th>`).join('')}</tr>
        ${original.map(v => `<tr><td>${v}</td>${cats.map(c => `<td class="enc-num">${v === c ? 1 : 0}</td>`).join('')}</tr>`).join('')}
      </table>
      <p class="enc-note">범주 수만큼 컬럼 생성(3개). <b>명목형</b>에 적합하나 범주가 많으면 <b class="kw-amber">차원의 저주</b> 주의.</p>`;
    }
    root.querySelector('.enc-out').innerHTML = html;
  }
  root.querySelectorAll('.enc-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.m;
      root.querySelectorAll('.enc-tab').forEach(b => b.classList.toggle('active', b === btn));
      draw();
    });
  });
  draw();
}

/* ---- 초기화 (단일 DOMContentLoaded, 각 위젯은 root 없으면 early-return) ---- */
document.addEventListener('DOMContentLoaded', () => {
  initBoxplotReader();
  initMissingQuiz();
  initEncoder();
});
