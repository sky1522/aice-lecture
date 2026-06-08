/* ============================================
   AICE BASIC 강의자료 - 7일차 전용 위젯
   (공통 네비게이션 로직은 common.js 참조)
   ============================================ */

/* ============================================
   위젯 1) 5회분 빈출 유형 맵 (출제 빈도 시각화)
   ============================================ */
function initFreqMap() {
  const root = document.getElementById('freq-map');
  if (!root) return;
  // 1~5회 통합 출제 빈도 (체감 기준)
  const data = [
    { name: '기초정보분석 (결측·표준편차·최빈값)', freq: 5, tool: '기초정보분석', note: '매 회차 2~3문제. 범위 전체 설정 필수' },
    { name: '박스차트 (중앙값·IQR·이상치)', freq: 5, tool: '박스차트', note: 'IQR=Q3−Q1, 이상치=상자 밖 점' },
    { name: '조건부 통계 (특정 집단만)', freq: 5, tool: '필터+통계', note: '조건 먼저 거른 뒤 통계 — 최다 함정' },
    { name: '결측치 대치 (median/mean/constant)', freq: 5, tool: '데이터 가공', note: '대치 후 새 컬럼 통계 / 저장 필수' },
    { name: '상관관계 (히트맵·산점도)', freq: 4, tool: '히트맵/산점도', note: '히트맵=수치형, 산점도=방향 판단' },
    { name: '문제 유형 판단 (분류/회귀)', freq: 5, tool: '개념', note: '목표 변수 성격으로 즉시 판단' },
    { name: '인코딩 후 컬럼 수', freq: 3, tool: '데이터 변환', note: 'One-Hot: 기존−1+범주 수' },
    { name: '모델 학습·비교', freq: 5, tool: 'ML/DL 학습', note: '분류=정확도, 회귀=R²·RMSE' },
  ];
  data.sort((a, b) => b.freq - a.freq);
  root.innerHTML = data.map(d => `
    <div class="fm-row">
      <div class="fm-info">
        <span class="fm-name">${d.name}</span>
        <span class="fm-note">${d.note}</span>
      </div>
      <div class="fm-bar-wrap">
        <div class="fm-bar" style="width:${d.freq / 5 * 100}%"></div>
        <span class="fm-freq">${d.freq}/5회</span>
      </div>
    </div>`).join('');
}

/* ============================================
   위젯 2) 시험 직전 체크리스트 (진행률)
   ============================================ */
function initFinalCheck() {
  const root = document.getElementById('final-check');
  if (!root) return;
  const groups = [
    {
      title: '🖥 환경 점검', items: [
        '응시 환경(인터넷·브라우저) 사전 테스트 완료',
        'AIDU 로그인·화면 구성 익숙',
      ]
    },
    {
      title: '📊 EDA·시각화', items: [
        '기초정보분석에서 데이터 범위 전체 설정',
        '박스차트로 중앙값·Q1·Q3·IQR·이상치 읽기',
        '히트맵(수치형)·산점도(방향) 상관 판단',
      ]
    },
    {
      title: '🔧 전처리', items: [
        '결측치: 범주형=최빈값, 수치형=median/mean',
        '전처리·필터 후 가공 데이터 저장',
        'One-Hot 후 컬럼 수 = 기존−1+범주 수',
      ]
    },
    {
      title: '🤖 모델', items: [
        '분류=Categorical / 회귀=Numeric Output',
        '분류 비교=정확도, 회귀 비교=R²·RMSE',
        'ID·원본 변수는 제외 컬럼으로',
      ]
    },
    {
      title: '⏱ 시험 운영', items: [
        '문제당 4분, 막히면 넘기고 돌아오기',
        '조건어(변환 전·특정 집단만) 먼저 표시',
      ]
    },
  ];
  let html = '';
  let total = 0;
  groups.forEach((g, gi) => {
    html += `<div class="fc-group"><h4 class="fc-gtitle">${g.title}</h4>`;
    g.items.forEach((it, ii) => {
      html += `<label class="fc-item"><input type="checkbox" data-g="${gi}-${ii}"><span>${it}</span></label>`;
      total++;
    });
    html += `</div>`;
  });
  root.querySelector('.fc-groups').innerHTML = html;

  function update() {
    const done = root.querySelectorAll('.fc-item input:checked').length;
    root.querySelector('.fc-fill').style.width = (done / total * 100) + '%';
    root.querySelector('.fc-count').innerHTML = `<b>${done}</b> / ${total} 완료`;
    const lbls = root.querySelectorAll('.fc-item');
    lbls.forEach(l => l.classList.toggle('on', l.querySelector('input').checked));
  }
  root.querySelectorAll('.fc-item input').forEach(c => c.addEventListener('change', update));
  update();
}

/* ============================================
   위젯 3) 6주 자가복습 플랜 (강의 종료 → 시험)
   ============================================ */
function initReviewPlan() {
  const root = document.getElementById('review-plan');
  if (!root) return;
  const weeks = [
    { w: '1주차', d: '7/14~7/20', focus: '전 과정 1회 복습', detail: 'Day 1~4 강의 자료 빠르게 재독 + AIDU 기능 한 번씩 직접 실행', tag: '복습' },
    { w: '2주차', d: '7/21~7/27', focus: '모의고사 1·2회 재풀이', detail: '강의 때 틀린 유형 위주. 60분 타이머 유지', tag: '실전' },
    { w: '3주차', d: '7/28~8/3', focus: '모의고사 3·4회 재풀이', detail: '조건부 통계·분류vs회귀 설정 집중 점검', tag: '실전' },
    { w: '4주차', d: '8/4~8/10', focus: '모의고사 5회 + 약점 보강', detail: '반복 오답 패턴(Day 6) 다시 체크 → 약한 기능만 집중', tag: '보강' },
    { w: '5주차', d: '8/11~8/17', focus: '전 회차 빠른 순환', detail: '1~5회를 하루 1회씩. 푸는 속도와 정확도 동시 관리', tag: '순환' },
    { w: '6주차', d: '8/18~8/27', focus: '최종 점검 + 컨디션', detail: '시험 직전 체크리스트 / 환경 점검 / 무리한 신규 학습 금지', tag: '점검' },
  ];
  root.innerHTML = weeks.map((w, i) => `
    <div class="rp-week">
      <div class="rp-marker"><span class="rp-dot"></span>${i < weeks.length - 1 ? '<span class="rp-line"></span>' : ''}</div>
      <div class="rp-card">
        <div class="rp-head"><span class="rp-w">${w.w}</span><span class="rp-date">${w.d}</span><span class="rp-tag rp-${w.tag}">${w.tag}</span></div>
        <div class="rp-focus">${w.focus}</div>
        <div class="rp-detail">${w.detail}</div>
      </div>
    </div>`).join('');
}

/* ============================================
   위젯 0) 5회 풀이 가이드 아코디언
   ============================================ */
function initSolveGuide7() {
  const root = document.getElementById('solve-guide7');
  if (!root) return;
  root.querySelectorAll('.sg-item').forEach(item => {
    item.querySelector('.sg-head').addEventListener('click', () => {
      const open = item.classList.contains('open');
      root.querySelectorAll('.sg-item').forEach(i => i.classList.remove('open'));
      if (!open) item.classList.add('open');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initSolveGuide7();
  initFreqMap();
  initFinalCheck();
  initReviewPlan();
});
