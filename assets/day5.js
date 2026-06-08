/* ============================================
   AICE BASIC 강의자료 - 5일차 전용 위젯
   (공통 네비게이션 로직은 common.js 참조)
   ============================================ */

/* ============================================
   위젯 1) 시험 시간 배분 시뮬레이터 (15문제 / 60분)
   ============================================ */
function initPaceSim() {
  const root = document.getElementById('pace-sim');
  if (!root) return;
  const TOTAL_MIN = 60, TOTAL_Q = 15;
  let solved = 0;       // 푼 문제
  let usedMin = 0;      // 사용 시간

  const slider = root.querySelector('.pace-slider');
  function render() {
    solved = parseInt(slider.value);
    // 이상적 페이스: 문제당 4분
    const idealMin = solved * (TOTAL_MIN / TOTAL_Q);
    const remainQ = TOTAL_Q - solved;
    const remainMin = TOTAL_MIN - idealMin;
    const perRemain = remainQ ? (remainMin / remainQ) : 0;

    root.querySelector('.pace-q').textContent = solved;
    root.querySelector('.pace-time').textContent = idealMin.toFixed(0);
    root.querySelector('.pace-remain').innerHTML = remainQ > 0
      ? `남은 <b>${remainQ}문제</b>를 <b>${remainMin.toFixed(0)}분</b> 안에 → 문제당 <b class="${perRemain < 3.5 ? 'pace-warn' : ''}">${perRemain.toFixed(1)}분</b>`
      : `<b class="pace-ok">완주!</b> 검토 시간 확보`;

    // 진행 바
    const fill = root.querySelector('.pace-fill');
    fill.style.width = (solved / TOTAL_Q * 100) + '%';

    // 문제 그리드
    const grid = root.querySelector('.pace-grid');
    grid.innerHTML = Array.from({ length: TOTAL_Q }, (_, i) =>
      `<div class="pace-cell ${i < solved ? 'done' : ''}">${i + 1}</div>`).join('');
  }
  slider.addEventListener('input', render);
  render();
}

/* ============================================
   위젯 2) 지문 키워드 → 행동 판단 퀴즈
   ============================================ */
function initKeywordQuiz() {
  const root = document.getElementById('keyword-quiz');
  if (!root) return;
  const items = [
    { q: '"고객 유형별 구매금액의 이상치 중 가장 작은 값"', a: '박스차트', why: '유형별 + 이상치 → 집단별 분포·이상치를 보는 박스차트' },
    { q: '"여러 수치형 변수 간 상관관계가 가장 강한 쌍"', a: '히트맵', why: '변수 간 상관관계 → 히트맵' },
    { q: '"변환하기 전의 변수는 제외 컬럼으로 지정"', a: '원본 제외', why: '"변환 전" 키워드 → 원본은 제외, 전처리 생성 변수만 사용' },
    { q: '"전체 데이터에서 결측치가 가장 많은 변수"', a: '범위 전체', why: '"전체" → 데이터 범위를 최대로 설정 후 기초정보분석' },
    { q: '"한 변수의 분포가 한쪽으로 치우쳤는지"', a: '히스토그램', why: '한 변수의 분포 형태 → 히스토그램' },
    { q: '"필터로 이상치를 제거한 뒤 데이터 개수"', a: '저장 먼저', why: '필터는 즉시 적용 → 가공 데이터 저장을 먼저!' },
  ];
  let idx = 0, score = 0, done = false;
  const OPTS = ['박스차트', '히트맵', '히스토그램', '원본 제외', '범위 전체', '저장 먼저'];

  function render() {
    const it = items[idx];
    root.querySelector('.kq-progress').textContent = `${idx + 1} / ${items.length}`;
    root.querySelector('.kq-question').textContent = it.q;
    root.querySelector('.kq-feedback').innerHTML = '';
    root.querySelectorAll('.kq-opt').forEach(b => { b.disabled = false; b.style.opacity = '1'; b.classList.remove('correct', 'wrong'); });
    root.querySelector('.kq-next').style.display = 'none';
    done = false;
  }
  function answer(choice, btn) {
    if (done) return; done = true;
    const it = items[idx]; const ok = choice === it.a; if (ok) score++;
    root.querySelectorAll('.kq-opt').forEach(b => {
      b.disabled = true;
      if (b.dataset.v === it.a) b.classList.add('correct');
      else if (b === btn) b.classList.add('wrong');
      else b.style.opacity = '.5';
    });
    root.querySelector('.kq-feedback').innerHTML = `<span class="${ok ? 'fb-ok' : 'fb-no'}">${ok ? '✓' : '✗'}</span> ${it.why}`;
    const nx = root.querySelector('.kq-next'); nx.style.display = 'inline-block';
    nx.textContent = idx < items.length - 1 ? '다음 →' : '결과 →';
  }
  root.querySelector('.kq-opts').innerHTML = OPTS.map(o => `<button class="kq-opt" data-v="${o}">${o}</button>`).join('');
  root.querySelectorAll('.kq-opt').forEach(b => b.addEventListener('click', () => answer(b.dataset.v, b)));
  root.querySelector('.kq-next').addEventListener('click', () => {
    if (idx < items.length - 1) { idx++; render(); }
    else {
      root.querySelector('.kq-body').innerHTML =
        `<div class="tq-result"><div class="tq-score">${score} / ${items.length}</div>
        <p>${score >= 5 ? '지문만 보고 행동이 즉시 떠오르네요 — 시간 관리 준비 완료!' : '키워드(유형별·이상치·변환 전·전체)를 보면 행동이 바로 나오도록 반복하세요.'}</p>
        <button class="btn btn-ghost" onclick="location.reload()">다시 풀기</button></div>`;
    }
  });
  render();
}

/* ============================================
   위젯 3) 모의고사 1회 유형별 풀이 가이드 (아코디언)
   ============================================ */
function initSolveGuide() {
  const root = document.getElementById('solve-guide');
  if (!root) return;
  root.querySelectorAll('.sg-item').forEach(item => {
    const head = item.querySelector('.sg-head');
    head.addEventListener('click', () => {
      const open = item.classList.contains('open');
      root.querySelectorAll('.sg-item').forEach(i => i.classList.remove('open'));
      if (!open) item.classList.add('open');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initPaceSim();
  initKeywordQuiz();
  initSolveGuide();
});
