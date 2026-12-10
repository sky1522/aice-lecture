/* ============================================
   AICE BASIC 강의자료 - 4일차 전용 위젯
   (공통 네비게이션 로직은 common.js 참조)
   ============================================ */

/* ============================================
   위젯 1) 회귀 평가지표 계산기 (MAE / MSE / RMSE)
   ============================================ */
function initRegMetrics() {
  const root = document.getElementById('reg-metrics');
  if (!root) return;

  // 실제값 고정, 예측값 5개를 슬라이더로 (오차 크기 조절)
  const actual = [100, 200, 150, 300, 250];
  let errLevel = 1; // 0=정확, 1=보통, 2=큰오차(이상치)

  const presets = {
    0: { pred: [98, 203, 148, 302, 252], label: '예측 정확' },
    1: { pred: [110, 185, 160, 280, 270], label: '보통 오차' },
    2: { pred: [105, 195, 155, 295, 120], labelOutlier: true, label: '한 점에 큰 오차 (이상치)' },
  };

  function calc(pred) {
    const n = actual.length;
    let sumAbs = 0, sumSq = 0;
    const errs = [];
    for (let i = 0; i < n; i++) {
      const e = actual[i] - pred[i];
      errs.push(e);
      sumAbs += Math.abs(e);
      sumSq += e * e;
    }
    const mae = sumAbs / n;
    const mse = sumSq / n;
    const rmse = Math.sqrt(mse);
    return { mae, mse, rmse, errs };
  }

  function render() {
    const p = presets[errLevel];
    const { mae, mse, rmse, errs } = calc(p.pred);
    // 데이터 테이블
    let rows = actual.map((a, i) =>
      `<tr><td>${a}</td><td>${p.pred[i]}</td><td class="${Math.abs(errs[i]) > 50 ? 'reg-big' : ''}">${errs[i] > 0 ? '+' : ''}${errs[i]}</td></tr>`
    ).join('');
    root.querySelector('.reg-table').innerHTML =
      `<table class="reg-tbl"><tr><th>실제값</th><th>예측값</th><th>오차</th></tr>${rows}</table>`;
    root.querySelector('.reg-out').innerHTML = `
      <div class="reg-metric"><span>MAE</span><b>${mae.toFixed(1)}</b><small>절댓값 평균</small></div>
      <div class="reg-metric"><span>MSE</span><b>${mse.toFixed(0)}</b><small>제곱 평균</small></div>
      <div class="reg-metric hl"><span>RMSE</span><b>${rmse.toFixed(1)}</b><small>√MSE</small></div>`;
    root.querySelector('.reg-note').innerHTML = errLevel === 2
      ? '⚠️ 한 점의 큰 오차 때문에 <b>MSE·RMSE가 크게 치솟는</b> 걸 보세요. 제곱이 큰 오차를 강하게 반영합니다.'
      : 'MAE는 오차를 동일하게, MSE·RMSE는 <b>큰 오차에 더 민감</b>합니다.';
  }
  root.querySelectorAll('.reg-tab').forEach(t => t.addEventListener('click', () => {
    errLevel = parseInt(t.dataset.lv);
    root.querySelectorAll('.reg-tab').forEach(x => x.classList.toggle('active', x === t));
    render();
  }));
  render();
}

/* ============================================
   위젯 2) 과적합 vs 적합 vs 과소적합 시각화
   ============================================ */
function initFitDemo() {
  const root = document.getElementById('fit-demo');
  if (!root) return;
  let cur = 'good';

  // 공통 데이터 점
  const pts = [[40, 170], [70, 150], [100, 155], [130, 120], [160, 130],
  [190, 100], [220, 110], [250, 80], [280, 95], [310, 65], [340, 75], [370, 50]];
  const W = 440, H = 220;

  const lines = {
    under: { d: `M30 160 L410 90`, desc: '너무 단순한 직선 — 패턴을 못 따라감', train: '낮음', test: '낮음' },
    good: { d: `M30 165 Q150 120 250 95 T410 55`, desc: '균형 잡힌 곡선 — 전반적 패턴을 잘 따름', train: '좋음', test: '좋음' },
    over: { d: `M30 165 L70 145 L100 158 L130 118 L160 132 L190 98 L220 112 L250 78 L280 97 L310 63 L340 77 L370 48`, desc: '모든 점을 통과 — 잡음까지 외움', train: '매우 높음', test: '낮음' },
  };

  function render() {
    const ln = lines[cur];
    const dots = pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#0a6cff" opacity=".7"/>`).join('');
    root.querySelector('.fit-chart').innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:460px">
        <rect x="0" y="0" width="${W}" height="${H}" fill="#f1f2f4" rx="8"/>
        ${dots}
        <path d="${ln.d}" fill="none" stroke="${cur === 'over' ? '#f04646' : cur === 'under' ? '#f5a524' : '#0a4fbf'}" stroke-width="3" stroke-linecap="round"/>
      </svg>`;
    root.querySelector('.fit-desc').textContent = ln.desc;
    root.querySelector('.fit-stat').innerHTML =
      `<div class="fit-s"><span>학습 데이터</span><b>${ln.train}</b></div>
       <div class="fit-s"><span>테스트 데이터</span><b>${ln.test}</b></div>`;
  }
  root.querySelectorAll('.fit-tab').forEach(t => t.addEventListener('click', () => {
    cur = t.dataset.f;
    root.querySelectorAll('.fit-tab').forEach(x => x.classList.toggle('active', x === t));
    render();
  }));
  render();
}

/* ============================================
   위젯 3) 활성화 함수 + 손실함수 매칭
   ============================================ */
function initDLMatch() {
  const root = document.getElementById('dl-match');
  if (!root) return;
  const cases = {
    binary: { name: '이진 분류', act: 'Sigmoid', loss: 'BCE', actDesc: '출력 0~1 확률', lossDesc: 'Binary Cross Entropy' },
    multi: { name: '다중 분류', act: 'Softmax', loss: 'CCE', actDesc: '클래스별 확률 합=1', lossDesc: 'Categorical Cross Entropy' },
    reg: { name: '회귀', act: 'ReLU / 선형', loss: 'MAE / MSE', actDesc: '연속 수치 출력', lossDesc: '오차 기반 손실' },
  };
  function show(key) {
    const c = cases[key];
    root.querySelector('.dlm-out').innerHTML = `
      <div class="dlm-card">
        <div class="dlm-stage"><span class="dlm-lbl">출력층 활성화 함수</span><b>${c.act}</b><small>${c.actDesc}</small></div>
        <div class="dlm-arrow">→</div>
        <div class="dlm-stage"><span class="dlm-lbl">손실 함수</span><b>${c.loss}</b><small>${c.lossDesc}</small></div>
      </div>`;
  }
  root.querySelectorAll('.dlm-tab').forEach(t => t.addEventListener('click', () => {
    root.querySelectorAll('.dlm-tab').forEach(x => x.classList.toggle('active', x === t));
    show(t.dataset.c);
  }));
  show('binary');
}

document.addEventListener('DOMContentLoaded', () => {
  initRegMetrics();
  initFitDemo();
  initDLMatch();
});
