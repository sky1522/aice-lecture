/* ============================================
   AICE BASIC 강의자료 - 1일차 전용 위젯
   (진행바/목차/reveal 등 공통 로직은 assets/common.js 참조)
   위젯: initTypeQuiz / initDataSorter / initThreshold
   ============================================ */

/* ============================================
   위젯 1) 분류 vs 회귀 판단 퀴즈
   ============================================ */
function initTypeQuiz() {
  const root = document.getElementById('type-quiz');
  if (!root) return;
  const items = [
    { q: '고객이 서비스를 해지할지 / 유지할지 예측', a: '분류', why: '결과가 "해지/유지" 두 범주 중 하나 → 분류' },
    { q: '내일의 기온(℃)을 예측', a: '회귀', why: '결과가 연속적인 숫자값 → 회귀' },
    { q: '이메일이 스팸인지 아닌지 판별', a: '분류', why: '"스팸/정상" 범주 구분 → 분류' },
    { q: '아파트의 매매 가격을 예측', a: '회귀', why: '가격은 연속 수치 → 회귀' },
    { q: '사진 속 동물이 개/고양이/새 중 무엇인지', a: '분류', why: '여러 범주 중 하나(다중 분류) → 분류' },
    { q: '한 달 뒤 예상 전력 사용량(kWh)', a: '회귀', why: '사용량은 연속 수치 → 회귀' },
  ];
  let idx = 0, score = 0, answered = false;

  function render() {
    const it = items[idx];
    root.querySelector('.tq-progress').textContent = `${idx + 1} / ${items.length}`;
    root.querySelector('.tq-question').textContent = it.q;
    root.querySelector('.tq-feedback').innerHTML = '';
    root.querySelectorAll('.tq-opt').forEach(b => { b.disabled = false; b.style.opacity = '1'; b.classList.remove('correct', 'wrong'); });
    root.querySelector('.tq-next').style.display = 'none';
    answered = false;
  }
  function answer(choice, btn) {
    if (answered) return;
    answered = true;
    const it = items[idx];
    const ok = choice === it.a;
    if (ok) score++;
    btn.classList.add(ok ? 'correct' : 'wrong');
    root.querySelectorAll('.tq-opt').forEach(b => {
      b.disabled = true;
      if (b.dataset.v === it.a) b.classList.add('correct');
      if (b !== btn && b.dataset.v !== it.a) b.style.opacity = '.5';
    });
    root.querySelector('.tq-feedback').innerHTML =
      `<span class="${ok ? 'fb-ok' : 'fb-no'}">${ok ? '✓ 정답' : '✗ 다시 생각해보기'}</span> &nbsp;${it.why}`;
    root.querySelector('.tq-next').style.display = 'inline-block';
    root.querySelector('.tq-next').textContent = idx < items.length - 1 ? '다음 문제 →' : '결과 보기 →';
  }
  function next() {
    if (idx < items.length - 1) { idx++; render(); }
    else {
      root.querySelector('.tq-body').innerHTML =
        `<div class="tq-result"><div class="tq-score">${score} / ${items.length}</div>
        <p>${score === items.length ? '완벽해요! 분류와 회귀를 정확히 구분하고 있어요.' : score >= 4 ? '좋아요! 목표 변수의 형태만 한 번 더 체크하면 완벽해요.' : '목표 변수가 "값"인지 "구분"인지부터 다시 짚어봐요.'}</p>
        <button class="btn btn-ghost" onclick="location.reload()">다시 풀기</button></div>`;
    }
  }
  root.querySelectorAll('.tq-opt').forEach(b => b.addEventListener('click', () => answer(b.dataset.v, b)));
  root.querySelector('.tq-next').addEventListener('click', next);
  render();
}

/* ============================================
   위젯 2) 데이터 유형 분류기 (클릭 분류)
   ============================================ */
function initDataSorter() {
  const root = document.getElementById('data-sorter');
  if (!root) return;
  const data = [
    { label: '나이 (28세)', type: '수치형', detail: '연속/이산—나이는 이산형 수치' },
    { label: '성별 (남/여)', type: '범주형', detail: '명목형—순서 없음' },
    { label: '월 매출 (₩)', type: '수치형', detail: '연속형 수치' },
    { label: '회원 등급 (1·2·3)', type: '범주형', detail: '숫자처럼 보이지만 등급=범주형 (함정!)' },
    { label: '구매 횟수', type: '수치형', detail: '이산형 수치' },
    { label: '지역 (서울/부산)', type: '범주형', detail: '명목형' },
    { label: '키 (172.5cm)', type: '수치형', detail: '연속형 수치' },
    { label: '상품 종류', type: '범주형', detail: '명목형' },
  ];
  let idx = 0, correct = 0;
  function render() {
    if (idx >= data.length) {
      root.querySelector('.ds-body').innerHTML =
        `<div class="tq-result"><div class="tq-score">${correct} / ${data.length}</div>
        <p>${correct >= 7 ? '회원 등급 함정까지 잡았다면 시험 준비 완료!' : '회원 등급(1·2·3)은 숫자여도 범주형이라는 점, 꼭 기억!'}</p>
        <button class="btn btn-ghost" onclick="location.reload()">다시 하기</button></div>`;
      return;
    }
    const it = data[idx];
    root.querySelector('.ds-progress').textContent = `${idx + 1} / ${data.length}`;
    root.querySelector('.ds-item').textContent = it.label;
    root.querySelector('.ds-feedback').innerHTML = '';
    root.querySelectorAll('.ds-btn').forEach(b => { b.disabled = false; b.style.opacity = '1'; b.classList.remove('correct', 'wrong'); });
    root.querySelector('.ds-next').style.display = 'none';
  }
  function pick(choice, btn) {
    const it = data[idx];
    if (btn.disabled) return;
    const ok = choice === it.type;
    if (ok) correct++;
    root.querySelectorAll('.ds-btn').forEach(b => {
      b.disabled = true;
      if (b.dataset.v === it.type) b.classList.add('correct');
      else if (b === btn) b.classList.add('wrong');
      else b.style.opacity = '.5';
    });
    root.querySelector('.ds-feedback').innerHTML =
      `<span class="${ok ? 'fb-ok' : 'fb-no'}">${ok ? '✓' : '✗'}</span> ${it.detail}`;
    root.querySelector('.ds-next').style.display = 'inline-block';
    root.querySelector('.ds-next').textContent = idx < data.length - 1 ? '다음 →' : '결과 →';
  }
  root.querySelectorAll('.ds-btn').forEach(b => b.addEventListener('click', () => pick(b.dataset.v, b)));
  root.querySelector('.ds-next').addEventListener('click', () => { idx++; render(); });
  render();
}

/* ============================================
   위젯 3) 임계값(Threshold) 슬라이더
   ============================================ */
function initThreshold() {
  const root = document.getElementById('threshold-demo');
  if (!root) return;
  // 가상 고객 8명의 해지 확률
  const customers = [
    { id: 'A', p: 0.12 }, { id: 'B', p: 0.28 }, { id: 'C', p: 0.45 },
    { id: 'D', p: 0.52 }, { id: 'E', p: 0.61 }, { id: 'F', p: 0.74 },
    { id: 'G', p: 0.88 }, { id: 'H', p: 0.93 },
  ];
  const slider = root.querySelector('.th-slider');
  const valEl = root.querySelector('.th-val');
  const grid = root.querySelector('.th-grid');
  const stat = root.querySelector('.th-stat');

  function draw() {
    const t = parseFloat(slider.value);
    valEl.textContent = t.toFixed(2);
    let pos = 0;
    grid.innerHTML = customers.map(c => {
      const flagged = c.p >= t;
      if (flagged) pos++;
      return `<div class="th-cust ${flagged ? 'pos' : 'neg'}">
        <span class="th-cid">${c.id}</span>
        <span class="th-cp">${(c.p * 100).toFixed(0)}%</span>
        <span class="th-cl">${flagged ? '해지 예측' : '유지 예측'}</span>
      </div>`;
    }).join('');
    stat.innerHTML = `임계값 <b>${t.toFixed(2)}</b> 기준 → <b class="kw-amber">${pos}명</b>을 '해지'로 분류 / ${8 - pos}명 '유지'`;
  }
  slider.addEventListener('input', draw);
  draw();
}

/* ---- 초기화 ---- */
document.addEventListener('DOMContentLoaded', () => {
  initTypeQuiz();
  initDataSorter();
  initThreshold();
});
