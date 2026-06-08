/* ============================================
   AICE BASIC 강의자료 - 3일차 전용 위젯
   (공통 네비게이션 로직은 common.js 참조)
   ============================================ */

/* ============================================
   위젯 1) 혼동행렬 → 지표 자동 계산 (시험 핵심)
   ============================================ */
function initConfusion() {
  const root = document.getElementById('confusion-demo');
  if (!root) return;

  // 조절 가능한 4칸
  let m = { tp: 70, fn: 10, fp: 20, tn: 100 };

  function calc() {
    const { tp, fn, fp, tn } = m;
    const total = tp + fn + fp + tn;
    const acc = total ? (tp + tn) / total : 0;
    const prec = (tp + fp) ? tp / (tp + fp) : 0;
    const rec = (tp + fn) ? tp / (tp + fn) : 0;
    const f1 = (prec + rec) ? 2 * prec * rec / (prec + rec) : 0;
    return { acc, prec, rec, f1 };
  }
  function pct(x) { return (x * 100).toFixed(1) + '%'; }

  function render() {
    const { acc, prec, rec, f1 } = calc();
    root.querySelector('.cm-grid').innerHTML = `
      <div class="cm-corner"></div>
      <div class="cm-head">예측 양성</div>
      <div class="cm-head">예측 부정</div>
      <div class="cm-head side">실제 양성</div>
      <div class="cm-cell tp"><span class="cm-lbl">TP</span><input type="number" min="0" data-k="tp" value="${m.tp}"></div>
      <div class="cm-cell fn"><span class="cm-lbl">FN</span><input type="number" min="0" data-k="fn" value="${m.fn}"></div>
      <div class="cm-head side">실제 부정</div>
      <div class="cm-cell fp"><span class="cm-lbl">FP</span><input type="number" min="0" data-k="fp" value="${m.fp}"></div>
      <div class="cm-cell tn"><span class="cm-lbl">TN</span><input type="number" min="0" data-k="tn" value="${m.tn}"></div>
    `;
    root.querySelector('.cm-metrics').innerHTML = `
      <div class="cm-metric"><span>정확도 Accuracy</span><b>${pct(acc)}</b><small>(TP+TN)/전체</small></div>
      <div class="cm-metric"><span>정밀도 Precision</span><b>${pct(prec)}</b><small>TP/(TP+FP)</small></div>
      <div class="cm-metric"><span>재현율 Recall</span><b>${pct(rec)}</b><small>TP/(TP+FN)</small></div>
      <div class="cm-metric hl"><span>F1-Score</span><b>${pct(f1)}</b><small>정밀도·재현율 조화평균</small></div>
    `;
    root.querySelectorAll('.cm-cell input').forEach(inp => {
      inp.addEventListener('input', () => {
        const v = Math.max(0, parseInt(inp.value) || 0);
        m[inp.dataset.k] = v;
        render();
        // 포커스 유지
        const again = root.querySelector(`.cm-cell input[data-k="${inp.dataset.k}"]`);
        if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
      });
    });
  }
  render();
}

/* ============================================
   위젯 2) 분류 모델 선택 가이드
   ============================================ */
function initModelGuide() {
  const root = document.getElementById('model-guide');
  if (!root) return;
  const models = {
    'logistic': { name: '로지스틱 회귀', tag: '확률 기반 · 단순', pros: '구조 단순, 빠름, 확률로 해석 가능, 과적합 위험 낮음', cons: '비선형 관계엔 약함', when: '분류의 기본 모델, 결과 설명이 필요할 때' },
    'tree': { name: '의사결정나무', tag: '규칙 · 해석 쉬움', pros: '왜 그런 결과인지 설명 쉬움, 전처리 간단, 수치·범주 모두 처리', cons: '깊어지면 과적합, 데이터 변화에 민감', when: '빠르게 만들고 결과를 설명해야 할 때' },
    'knn': { name: 'KNN', tag: '거리 기반', pros: '직관적, 구현 단순', cons: '스케일링 필수, 데이터 많으면 느림', when: '데이터가 적고 패턴이 단순할 때' },
    'rf': { name: '랜덤 포레스트', tag: '앙상블 · 안정적', pros: '여러 트리 평균으로 안정적, 과적합 완화', cons: '해석 어려움, 느릴 수 있음', when: '안정적인 성능이 필요할 때' },
    'lgbm': { name: 'LGBM', tag: '부스팅 · 고성능', pros: '높은 성능, 빠른 학습, 대용량에 강함', cons: '구조 복잡, 하이퍼파라미터 민감', when: '더 높은 성능이 필요할 때' },
  };
  function show(key) {
    const d = models[key];
    root.querySelector('.mg-detail').innerHTML = `
      <div class="mg-name">${d.name} <span class="mg-tag">${d.tag}</span></div>
      <div class="mg-row"><span class="mg-k">👍 장점</span><span>${d.pros}</span></div>
      <div class="mg-row"><span class="mg-k">👎 단점</span><span>${d.cons}</span></div>
      <div class="mg-row when"><span class="mg-k">🎯 언제</span><span>${d.when}</span></div>`;
  }
  root.querySelectorAll('.mg-chip').forEach(c => c.addEventListener('click', () => {
    root.querySelectorAll('.mg-chip').forEach(x => x.classList.toggle('active', x === c));
    show(c.dataset.m);
  }));
  show('logistic');
}

/* ============================================
   위젯 3) 정밀도 vs 재현율 시나리오
   ============================================ */
function initPrecRecall() {
  const root = document.getElementById('pr-demo');
  if (!root) return;
  const scenarios = {
    spam: {
      title: '📧 스팸 메일 분류',
      focus: '정밀도(Precision)',
      reason: '정상 메일을 스팸으로 잘못 분류(FP)하면 중요한 메일을 놓칩니다. 그래서 "스팸이라 판단한 게 진짜 스팸인지"가 중요 → 정밀도 중시.',
      color: 'teal',
    },
    disease: {
      title: '🏥 질병 진단',
      focus: '재현율(Recall)',
      reason: '실제 환자를 정상으로 놓치면(FN) 치명적입니다. 그래서 "진짜 환자를 빠짐없이 잡는지"가 중요 → 재현율 중시.',
      color: 'coral',
    },
  };
  function show(key) {
    const s = scenarios[key];
    root.querySelector('.pr-out').innerHTML = `
      <div class="pr-title">${s.title}</div>
      <div class="pr-focus pr-${s.color}">중요 지표: <b>${s.focus}</b></div>
      <p class="pr-reason">${s.reason}</p>`;
  }
  root.querySelectorAll('.pr-tab').forEach(t => t.addEventListener('click', () => {
    root.querySelectorAll('.pr-tab').forEach(x => x.classList.toggle('active', x === t));
    show(t.dataset.s);
  }));
  show('spam');
}

document.addEventListener('DOMContentLoaded', () => {
  initConfusion();
  initModelGuide();
  initPrecRecall();
});
