/* ============================================
   AICE BASIC 강의자료 - 6일차 전용 위젯
   (공통 네비게이션 로직은 common.js 참조)
   ============================================ */

/* ============================================
   위젯 1) 반복 오답 패턴 체크 (자가진단)
   ============================================ */
function initErrorCheck() {
  const root = document.getElementById('error-check');
  if (!root) return;
  const items = [
    { id: 'e1', txt: '"변환 전 변수 제외"를 놓치고 원본을 입력 컬럼에 둔 적 있다', tip: '조건어(변환 전·신규 생성)를 지문에서 먼저 표시하고 시작하세요.' },
    { id: 'e2', txt: '필터·전처리 후 가공 데이터 저장을 빠뜨려 다음 문제가 꼬인 적 있다', tip: '전처리/필터 적용 → 무조건 "가공 데이터 저장"을 손에 붙이세요.' },
    { id: 'e3', txt: '기초정보분석에서 데이터 범위를 전체로 안 했다', tip: '기초분석·시각화 진입하면 범위 최대 설정부터.' },
    { id: 'e4', txt: 'IQR = Q3 − Q1 계산이나 이상치 위치를 헷갈린 적 있다', tip: '박스 위 경계=Q3, 아래=Q1. 이상치는 상자 밖 점. (Day 2 위젯 복습)' },
    { id: 'e5', txt: 'One-Hot 후 컬럼 수 계산(원본 삭제 포함)을 틀린 적 있다', tip: '총 = 기존 − 1(원본) + 범주 수. (Day 2 인코더 복습)' },
    { id: 'e6', txt: '분류/회귀를 Output 유형(Categorical/Numeric)과 연결 못한 적 있다', tip: '목표가 범주=분류=Categorical / 수치=회귀=Numeric.' },
  ];
  root.querySelector('.ec-list').innerHTML = items.map(it => `
    <label class="ec-item" data-id="${it.id}">
      <input type="checkbox">
      <span class="ec-txt">${it.txt}</span>
      <span class="ec-tip">💡 ${it.tip}</span>
    </label>`).join('');

  function update() {
    const checked = root.querySelectorAll('.ec-item input:checked').length;
    const bar = root.querySelector('.ec-fill');
    bar.style.width = (checked / items.length * 100) + '%';
    const msg = root.querySelector('.ec-msg');
    if (checked === 0) msg.textContent = '해당하는 항목을 체크하면 내 약점이 보입니다.';
    else msg.innerHTML = `<b>${checked}개</b> 패턴 확인 — 체크한 항목의 💡 팁을 시험 직전 다시 보세요.`;
  }
  root.querySelectorAll('.ec-item').forEach(lbl => {
    lbl.addEventListener('change', () => { lbl.classList.toggle('on', lbl.querySelector('input').checked); update(); });
  });
  update();
}

/* ============================================
   위젯 2) 3회(분류) vs 4회(회귀) 비교
   ============================================ */
function initCompare() {
  const root = document.getElementById('compare-demo');
  if (!root) return;
  const data = {
    '3': { type: '분류 (Classification)', target: 'failure (설비 고장 여부)', out: 'Categorical', metric: '정확도 · F1 · AUC', cv: 'stratified k-fold', color: 'teal' },
    '4': { type: '회귀 (Regression)', target: 'monthly_rent_10k (월 임대료)', out: 'Numeric', metric: 'MAE · RMSE · R²', cv: 'k-fold', color: 'amber' },
  };
  function show(key) {
    const d = data[key];
    root.querySelector('.cmp-out').innerHTML = `
      <div class="cmp-card cmp-${d.color}">
        <div class="cmp-row"><span class="cmp-k">학습 유형</span><b>${d.type}</b></div>
        <div class="cmp-row"><span class="cmp-k">목표 변수</span><span>${d.target}</span></div>
        <div class="cmp-row"><span class="cmp-k">Output 유형</span><b>${d.out}</b></div>
        <div class="cmp-row"><span class="cmp-k">평가지표</span><span>${d.metric}</span></div>
        <div class="cmp-row"><span class="cmp-k">교차검증</span><span>${d.cv}</span></div>
      </div>`;
  }
  root.querySelectorAll('.cmp-tab').forEach(t => t.addEventListener('click', () => {
    root.querySelectorAll('.cmp-tab').forEach(x => x.classList.toggle('active', x === t));
    show(t.dataset.r);
  }));
  show('3');
}

/* ============================================
   위젯 3) 유형별 풀이 가이드 아코디언 (3·4회)
   ============================================ */
function initSolveGuide6() {
  ['solve-guide6', 'solve-guide6b'].forEach(id => {
    const root = document.getElementById(id);
    if (!root) return;
    root.querySelectorAll('.sg-item').forEach(item => {
      item.querySelector('.sg-head').addEventListener('click', () => {
        const open = item.classList.contains('open');
        root.querySelectorAll('.sg-item').forEach(i => i.classList.remove('open'));
        if (!open) item.classList.add('open');
      });
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initErrorCheck();
  initCompare();
  initSolveGuide6();
});
