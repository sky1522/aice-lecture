# Day 1 자기주도 학습 전환 (파일럿) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `day1.html`을 강사 주도형에서 수강생이 혼자 읽고 학습하는 자기주도 학습 페이지로 보강한다(중간 강도).

**Architecture:** 기존 섹션·위젯·디자인은 보존하고, 각 섹션에 (1) '왜/어떻게' 설명 문단 + 숫자 예시, (2) 학습자 말투 전환, (3) AIDU 실습 화면 서술, (4) 접이식 자가점검을 얹는다. 신규 UI는 JS 없이 네이티브 `<details>`로 구현하고, `style.css`에 3종 스타일만 추가한다.

**Tech Stack:** 순수 HTML/CSS (빌드·의존성·JS 프레임워크 없음). 네이티브 `<details>/<summary>`. 검증은 `grep` 구조 점검 + 브라우저 육안 확인.

## Global Constraints

- 사용자 노출 텍스트는 **한국어**. 기존 톤 유지(개념 압축→예시→시험 연결).
- 신규 CSS는 반드시 `:root` 커스텀 속성 참조(색·`--radius`·그림자·폰트 하드코딩 금지).
- `assets/common.js`, `assets/day1.js`, 위젯 로직(`initThreshold`/`initDataSorter`/`initTypeQuiz`), 이미지(webp/svg), `footer-nav`, 진행바/TOC/`data-reveal`는 **수정 금지**.
- 신규 인터랙션은 **JS 추가 없이** 네이티브 `<details>`로만 구현.
- 기존 섹션 `id`는 변경 금지(TOC 링크 `href="#id"`와 일치해야 함).
- 커밋 메시지 한국어. 각 커밋 끝에 트레일러: `Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>`
- push 하지 않음(요청 시에만).

---

### Task 1: 신규 재사용 컴포넌트 CSS 추가

**Files:**
- Modify: `assets/style.css` (파일 맨 끝에 추가, 현재 마지막 규칙은 `code.inline` @ 218–221)

**Interfaces:**
- Produces: CSS 클래스 `.self-check`(+`.sc-answer`), `.more`(+`.more-body`), `.screen-walk`. 이후 모든 콘텐츠 태스크가 이 클래스를 사용.

- [ ] **Step 1: `style.css` 맨 끝에 아래 블록을 그대로 추가**

```css

/* ---- 자가 점검 (self-check, 네이티브 details) ---- */
.self-check {
  margin: 20px 0; border: 1px solid var(--line); border-left: 3px solid var(--teal);
  border-radius: 10px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden;
}
.self-check > summary {
  cursor: pointer; list-style: none; padding: 14px 18px;
  font-size: 14.5px; font-weight: 600; color: var(--teal-deep);
  display: flex; gap: 8px; align-items: flex-start;
}
.self-check > summary::-webkit-details-marker { display: none; }
.self-check > summary::after {
  content: '펼치기 ▾'; margin-left: auto; font-family: var(--mono);
  font-size: 11px; color: var(--ink-faint); font-weight: 400; white-space: nowrap;
}
.self-check[open] > summary::after { content: '접기 ▴'; }
.self-check .sc-answer {
  padding: 14px 18px 16px; font-size: 14px; color: var(--ink-soft); line-height: 1.75;
  border-top: 1px dashed var(--line);
}
.self-check .sc-answer b { color: var(--teal-deep); }

/* ---- 더 알아보기 (more, 심화 접이식) ---- */
.more {
  margin: 18px 0; border: 1px solid var(--line); border-left: 3px solid var(--amber);
  border-radius: 10px; background: var(--surface-2);
}
.more > summary {
  cursor: pointer; list-style: none; padding: 12px 18px;
  font-size: 14px; font-weight: 600; color: var(--amber);
  display: flex; gap: 8px; align-items: center;
}
.more > summary::-webkit-details-marker { display: none; }
.more > summary::after { content: '▾'; margin-left: auto; color: var(--amber); }
.more[open] > summary::after { content: '▴'; }
.more .more-body {
  padding: 0 18px 16px; font-size: 14px; color: var(--ink-soft); line-height: 1.8;
}
.more .more-body b { color: var(--amber); }

/* ---- 실습 화면 서술 (screen-walk, .practice 내부) ---- */
.screen-walk {
  margin: 14px 0 0; padding: 14px 16px; font-size: 14px; color: var(--ink-soft);
  background: var(--surface); border-radius: 8px; border-left: 3px solid var(--teal);
  line-height: 1.75;
}
.screen-walk b { color: var(--teal-deep); }
```

- [ ] **Step 2: 구조 검증**

Run: `grep -cE '^\.(self-check|more|screen-walk) \{' assets/style.css`
Expected: `3`

- [ ] **Step 3: 커밋**

```bash
git add assets/style.css
git commit -m "$(printf 'Day1 파일럿: 자가점검/더알아보기/화면서술 컴포넌트 CSS 추가\n\nCo-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>')"
```

---

### Task 2: 히어로 날짜 제거 + TOC 라벨 + 0.오리엔테이션 보강

**Files:**
- Modify: `day1.html` (hero eyebrow @47, toc @28, section `#intro` @61–84)

**Interfaces:**
- Consumes: `.self-check` (Task 1)

- [ ] **Step 1: 히어로 eyebrow에서 날짜 제거**

찾기: `<div class="eyebrow">DAY 1 — 2026.07.06</div>`
교체: `<div class="eyebrow">DAY 1</div>`

- [ ] **Step 2: TOC 제목을 상시 학습용 문구로**

찾기: `    <h4>오늘의 흐름</h4>`
교체: `    <h4>학습 흐름</h4>`

- [ ] **Step 3: `#intro` block-intro 뒤에 학습법 안내 문단 추가**

찾기 (블록 인트로 닫는 줄):
```html
      "버튼을 정확한 순서로 누르고, 결과 화면에서 값을 찾아내는" 능력을 평가합니다.</p>
```
그 줄 **바로 뒤에** 추가:
```html
      <p>그래서 이 자료는 "읽고 외우는" 방식이 아니라 <span class="kw">개념 → 왜 그런지 → 직접 확인</span>의 순서로 짜여 있습니다.
      시험이 묻는 것은 지식의 양이 아니라, AIDU 화면에서 정해진 순서를 실행하고 결과 값을 정확히 읽어내는 <b>손의 감각</b>입니다.
      각 섹션을 눈으로만 넘기지 말고, 중간의 위젯을 직접 만져보고 마지막 <b>스스로 점검</b>에 답해보세요.</p>
```

- [ ] **Step 4: `#intro`의 tip 콜아웃을 학습자 말투로 교체**

찾기:
```html
      <div class="callout tip"><span class="ic">💡</span>
        <div class="ctxt"><b>오늘의 약속.</b> 모든 개념은 "시험에서 어떻게 나오는가"로 연결합니다. 외우는 게 아니라 손에 익힙니다.</div>
      </div>
```
교체:
```html
      <div class="callout tip"><span class="ic">💡</span>
        <div class="ctxt"><b>이 자료의 원칙.</b> 모든 개념을 "시험에서 어떻게 나오는가"와 연결해 설명합니다. 외워서 넘기지 말고, 각 섹션 끝의 <b>스스로 점검</b>으로 이해를 확인하며 진행하세요.</div>
      </div>
```

- [ ] **Step 5: `#intro` 끝(닫는 `</section>` 직전)에 자가점검 추가**

`#intro` 섹션의 tip 콜아웃 `</div>` 다음, `    </section>` 바로 앞에 추가:
```html

      <details class="self-check">
        <summary>✅ 스스로 점검 — "이 고객의 예상 구매액은 얼마인가?"를 맞히는 문제는 세 유형 중 무엇에 가까울까?</summary>
        <div class="sc-answer"><b>문제 유형 판단형</b>에 가깝습니다. 예측 대상(구매액)이 "값"이라 회귀 문제이고, 이렇게 <b>분류인지 회귀인지 판단</b>하는 것이 세 번째 유형입니다. 단계 선택형은 "정해진 순서 실행", 결과 해석형은 "화면 값 읽기"라는 점과 구분하세요.</div>
      </details>
```

- [ ] **Step 6: 검증**

Run: `grep -c '2026.07.06' day1.html`
Expected: `0`
Run: `grep -c 'class="self-check"' day1.html`
Expected: `1`

- [ ] **Step 7: 커밋**

```bash
git add day1.html
git commit -m "$(printf 'Day1 파일럿: 히어로 날짜 제거 + OT 학습법 안내/자가점검\n\nCo-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>')"
```

---

### Task 3: 1.인공지능이란 + 2.AI 판단(임계값) 보강

**Files:**
- Modify: `day1.html` (`#ai-basic` @87–108, `#ai-judge` @111–138)

**Interfaces:**
- Consumes: `.self-check`, `.more` (Task 1)

- [ ] **Step 1: `#ai-basic` 규칙기반 표(`.tbl-wrap`) 뒤에 예시 문단 + 자가점검 추가**

찾기 (규칙기반 표를 닫는 부분):
```html
        </table>
      </div>
    </section>
```
(주의: `#ai-basic` 섹션 안의 것. 바로 위에 "규칙 기반 vs 머신러닝" 표가 있음)
교체:
```html
        </table>
      </div>

      <p>규칙 기반의 한계를 예로 보면 분명합니다. 스팸 메일을 규칙으로 거른다고 할 때 "제목에 '무료'가 있으면 스팸" 같은 규칙을 하나씩 늘리다 보면,
      "무료 나눔"처럼 정상인데 걸리는 예외마다 규칙이 붙어 금세 수백 개로 불어납니다.
      <span class="kw-amber">머신러닝은 이 규칙을 사람이 쓰지 않고, 수만 통의 과거 메일에서 스스로 패턴을 찾아냅니다.</span>
      대신 학습에 쓰는 데이터가 나쁘면 잘못된 패턴을 배운다는 약점이 생깁니다 — 그래서 Day 2의 전처리가 중요해집니다.</p>

      <details class="self-check">
        <summary>✅ 스스로 점검 — "번역 앱"과 "사람처럼 스스로 목표를 세우는 AI"는 각각 약한 AI일까 강한 AI일까?</summary>
        <div class="sc-answer">번역 앱은 <b>약한 AI</b>(특정 작업 특화 · AICE 범위), 스스로 목표를 세우는 범용 지능은 <b>강한 AI</b>(아직 가설 단계 · 시험 범위 아님)입니다. AICE에서 다루는 모든 AI는 약한 AI라는 점을 기억하세요.</div>
      </details>
    </section>
```

- [ ] **Step 2: `#ai-judge` block-intro 뒤에 "왜 확률로 답하나" 문단 추가**

찾기:
```html
      그 확률을 <span class="kw">임계값(Threshold)</span>으로 잘라 최종 분류를 정합니다. 기본값은 0.5.</p>
```
그 줄 **바로 뒤에** 추가:
```html
      <p>왜 딱 잘라 "해지/유지"라 하지 않고 굳이 확률을 거칠까요? 모델은 각 고객이 얼마나 <span class="kw">확신을 갖고</span> 그 결과에 가까운지를 0~1 숫자로 내놓습니다.
      0.9는 "거의 확실히 해지", 0.51은 "아슬아슬하게 해지 쪽"이라는 뜻입니다. 이 <b>확신의 정도</b>를 그대로 두면 결정을 내릴 수 없으니, 어느 선부터 '해지'로 볼지 자르는 기준이 필요합니다. 그 선이 임계값입니다.</p>
```

- [ ] **Step 3: `#ai-judge`의 0.55 예시 문단 뒤에 비교 표 + 예측 유도 문단 추가**

찾기:
```html
      <span class="kw-amber">같은 모델, 같은 확률이어도 임계값에 따라 결과가 바뀝니다.</span></p>
```
그 줄 **바로 뒤에** 추가:
```html

      <div class="tbl-wrap">
        <table class="data">
          <tr><th>고객</th><th>해지 확률</th><th>임계값 0.5 → 분류</th><th>임계값 0.6 → 분류</th></tr>
          <tr><td class="hl">A</td><td>0.55</td><td>해지</td><td>유지</td></tr>
          <tr><td class="hl">B</td><td>0.72</td><td>해지</td><td>해지</td></tr>
          <tr><td class="hl">C</td><td>0.34</td><td>유지</td><td>유지</td></tr>
        </table>
      </div>
      <p>모델도 확률도 그대로인데 <span class="kw-amber">임계값만 0.5에서 0.6으로 올렸더니 고객 A의 결과가 '해지'에서 '유지'로 바뀌었습니다.</span>
      아래 슬라이더로 직접 확인해보세요 — 움직이기 전에 "임계값을 높이면 해지로 걸리는 사람은 늘까, 줄까?"를 먼저 예측해보면 좋습니다.</p>
```

- [ ] **Step 4: `#ai-judge` 끝(exam 콜아웃 뒤, `</section>` 앞)에 자가점검 + 더알아보기 추가**

찾기 (`#ai-judge`의 exam 콜아웃 닫힘):
```html
        오탐이 비싼 문제는 임계값을 높입니다. 이 감각이 뒤에 배울 정밀도·재현율로 이어집니다.</div>
      </div>
    </section>
```
교체:
```html
        오탐이 비싼 문제는 임계값을 높입니다. 이 감각이 뒤에 배울 정밀도·재현율로 이어집니다.</div>
      </div>

      <details class="self-check">
        <summary>✅ 스스로 점검 — 임계값을 0.5에서 0.7로 올리면 '해지'로 분류되는 고객 수는?</summary>
        <div class="sc-answer"><b>줄어듭니다.</b> 임계값이 높아질수록 더 확신이 강한(확률이 큰) 고객만 '해지'로 걸러지기 때문입니다. 반대로 임계값을 낮추면 조금만 의심스러워도 '해지'로 잡아, 놓치는 사람은 줄지만 오탐은 늘어납니다.</div>
      </details>

      <details class="more">
        <summary>💡 더 알아보기 — 임계값을 왜 굳이 바꿀까 (정밀도·재현율 예고)</summary>
        <div class="more-body">임계값을 낮추면 "놓치면 안 되는 것"을 더 많이 잡습니다(예: 암 진단 — 놓치는 게 치명적). 대신 정상인데 환자로 오판하는 경우가 늘죠. 반대로 높이면 확실한 것만 골라 오탐은 줄지만 진짜를 놓칠 수 있습니다. 이 "많이 잡기 vs 정확히 잡기"의 맞바꿈이 <b>Day 4에서 배울 재현율·정밀도</b>입니다. 지금은 "임계값이 결과를 바꾼다"는 감각만 챙기면 충분합니다.</div>
      </details>
    </section>
```

- [ ] **Step 5: 검증**

Run: `grep -c 'class="self-check"' day1.html`
Expected: `3`
Run: `grep -c 'class="more"' day1.html`
Expected: `1`

- [ ] **Step 6: 커밋**

```bash
git add day1.html
git commit -m "$(printf 'Day1 파일럿: 인공지능/임계값 섹션 설명·예시·자가점검 보강\n\nCo-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>')"
```

---

### Task 4: 3.틀리는 이유 + 4.문제해결 6단계 보강

**Files:**
- Modify: `day1.html` (`#ai-wrong` @141–154, `#process` @157–179)

**Interfaces:**
- Consumes: `.self-check` (Task 1)
- Note: `#ai-wrong`의 5개 mini-card 설명은 이미 "한 줄 사례" 역할을 하므로 카드 본문은 수정하지 않고(DRY) 자가점검만 추가한다.

- [ ] **Step 1: `#ai-wrong` 끝(tip 콜아웃 뒤, `</section>` 앞)에 자가점검 추가**

찾기:
```html
        <div class="ctxt"><b>4번 과적합</b>은 오늘만 가볍게 짚고, Day 4에서 해결법(드롭아웃·교차검증)까지 깊게 다룹니다.</div>
      </div>
    </section>
```
교체:
```html
        <div class="ctxt"><b>4번 과적합</b>은 오늘만 가볍게 짚고, Day 4에서 해결법(드롭아웃·교차검증)까지 깊게 다룹니다.</div>
      </div>

      <details class="self-check">
        <summary>✅ 스스로 점검 — 작년 데이터로 학습한 추천 모델이 올해 갑자기 잘 안 맞는다면, 5가지 중 어느 이유에 가장 가까울까?</summary>
        <div class="sc-answer"><b>⑤ 환경 변화</b>입니다. 유행·소비 행동이 바뀌면 과거에 찾은 패턴이 더 이상 통하지 않아, 새 데이터로 <b>다시 학습(재학습)</b>해줘야 합니다. 참고로 "학습 데이터엔 잘 맞는데 새 데이터에만 약한" 경우라면 ④ 과적합입니다.</div>
      </details>
    </section>
```

- [ ] **Step 2: `#process` 표(`.tbl-wrap`) 뒤에 "왜 이 순서인가" 문단 + 자가점검 추가**

찾기 (`#process` 섹션 끝의 표 닫힘):
```html
          <tr><td class="hl">⑥ 성능 평가</td><td>정확도·MAE 등 지표 확인</td><td>Day 4</td></tr>
        </table>
      </div>
    </section>
```
교체:
```html
          <tr><td class="hl">⑥ 성능 평가</td><td>정확도·MAE 등 지표 확인</td><td>Day 4</td></tr>
        </table>
      </div>

      <p>이 순서가 중요한 이유는 <span class="kw">앞 단계가 뒤 단계의 재료</span>이기 때문입니다.
      문제를 분류로 볼지 회귀로 볼지(①)가 정해져야 어떤 데이터를 모을지(②)가 정해지고, 데이터가 깨끗해야(③) 분석(④)과 학습(⑤)이 의미를 갖습니다.
      전처리를 건너뛰고 모델부터 돌리면 "쓰레기를 넣어 쓰레기가 나오는" 상황이 됩니다. 그래서 실제 시험도 대부분 이 흐름의 한 단계를 콕 집어 묻습니다.</p>

      <details class="self-check">
        <summary>✅ 스스로 점검 — 결측치를 채우고 범주형을 숫자로 바꾸는 작업은 6단계 중 몇 번일까?</summary>
        <div class="sc-answer"><b>③ 전처리</b>입니다(Day 2). "인코딩·결측치·스케일링"은 모두 전처리에 속하며, 분석(④)이나 학습(⑤)보다 앞에 옵니다.</div>
      </details>
    </section>
```

- [ ] **Step 3: 검증**

Run: `grep -c 'class="self-check"' day1.html`
Expected: `5`

- [ ] **Step 4: 커밋**

```bash
git add day1.html
git commit -m "$(printf 'Day1 파일럿: 틀리는이유/6단계 섹션 설명·자가점검 보강\n\nCo-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>')"
```

---

### Task 5: 5.데이터 이해 + 6.데이터 유형 보강

**Files:**
- Modify: `day1.html` (`#data` @182–200, `#data-type` @203–239)

**Interfaces:**
- Consumes: `.self-check` (Task 1)

- [ ] **Step 1: `#data`의 "양보다 질" 문단 뒤에 숫자 예시 추가**

찾기:
```html
      그 범위 밖에서는 예측이 빗나갑니다. 반대로 양이 적어도 균형 잡힌 데이터면 안정적입니다.</p>
```
그 줄 **바로 뒤에** 추가:
```html
      <p>예를 들어 20대 고객 데이터만 100만 건 모아 전 연령 대상 추천 모델을 만들면, 정작 50대 고객에게는 엉뚱한 추천을 합니다.
      데이터는 <span class="kw-amber">"얼마나 많은가"보다 "우리가 풀 문제를 골고루 대표하는가"</span>가 핵심입니다. 아래 네 가지는 그 대표성을 점검하는 체크리스트입니다.</p>
```

- [ ] **Step 2: `#data` 끝(tip 콜아웃 뒤, `</section>` 앞)에 자가점검 추가**

찾기:
```html
        <div class="ctxt">"좋은 데이터의 기준을 맞추는 작업"이 바로 <b>Day 2의 전처리</b>입니다. 오늘 이 개념이 내일로 이어집니다.</div>
      </div>
    </section>
```
교체:
```html
        <div class="ctxt">"좋은 데이터의 기준을 맞추는 작업"이 바로 <b>Day 2의 전처리</b>입니다. 오늘 이 개념이 내일로 이어집니다.</div>
      </div>

      <details class="self-check">
        <summary>✅ 스스로 점검 — "나이" 열에 -5, 999 같은 값이 섞여 있다면 네 기준 중 무엇이 깨진 걸까?</summary>
        <div class="sc-answer"><b>신뢰성</b>입니다. 음수 나이나 비현실적인 값은 입력 오류로, 그대로 학습하면 모델이 잘못된 패턴을 배웁니다. 이런 값을 찾아 고치는 일이 바로 Day 2의 전처리입니다.</div>
      </details>
    </section>
```

- [ ] **Step 3: `#data-type`의 warn 콜아웃 뒤(위젯 앞)에 "왜 범주형인가" 문단 추가**

찾기:
```html
        <b>범주형</b>입니다. 시험에 자주 등장하니 반드시 기억하세요.</div>
      </div>
```
그 줄 **바로 뒤에** 추가:
```html

      <p>왜 숫자인데 범주형일까요? 판단 기준은 <span class="kw">"그 숫자로 계산(더하기·평균)을 했을 때 의미가 있는가"</span>입니다.
      회원 등급 1·2·3은 "1+2=3등급"도 "평균 등급 1.7"도 말이 되지 않습니다 — 단지 세 종류를 구분하는 이름표일 뿐이죠.
      반대로 구매 횟수 1·2·3은 더하고 평균 내는 게 의미 있으니 수치형입니다. 우편번호·지역 코드 숫자도 같은 이유로 범주형입니다.</p>
```

- [ ] **Step 4: `#data-type` 끝(위젯 `</div>` 뒤, `</section>` 앞)에 자가점검 추가**

찾기 (`#data-type`의 위젯 컨테이너 끝 → 섹션 끝):
```html
            <button class="ds-next">다음 →</button>
          </div>
        </div>
      </div>
    </section>
```
교체:
```html
            <button class="ds-next">다음 →</button>
          </div>
        </div>
      </div>

      <details class="self-check">
        <summary>✅ 스스로 점검 — "설문 만족도: 1(불만) ~ 5(만족)"은 수치형일까 범주형일까?</summary>
        <div class="sc-answer">보통 <b>범주형(순서형)</b>으로 봅니다. 1~5는 순서(만족의 정도)는 있지만 "만족도 4는 2의 두 배"라고 말할 수 없어 계산에 온전한 의미가 없기 때문입니다. 순서가 있다는 점에서 성별 같은 명목형과는 구분됩니다.</div>
      </details>
    </section>
```

- [ ] **Step 5: 검증**

Run: `grep -c 'class="self-check"' day1.html`
Expected: `7`

- [ ] **Step 6: 커밋**

```bash
git add day1.html
git commit -m "$(printf 'Day1 파일럿: 데이터이해/데이터유형 섹션 설명·자가점검 보강\n\nCo-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>')"
```

---

### Task 6: 7.AIDU 실습 화면 서술 + 자가점검

**Files:**
- Modify: `day1.html` (`#aidu` @242–273)

**Interfaces:**
- Consumes: `.screen-walk`, `.self-check` (Task 1)

- [ ] **Step 1: `.practice` 안의 `<ol>` 뒤, `.goal` 앞에 `.screen-walk` 추가**

찾기 (실습 순서 목록의 끝과 goal 사이):
```html
          <li>데이터 구조 확인 (행·열, 컬럼명)</li>
        </ol>
        <div class="goal">🎯 <b>오늘의 도달점:</b>
```
교체:
```html
          <li>데이터 구조 확인 (행·열, 컬럼명)</li>
        </ol>
        <div class="screen-walk"><b>🖥 화면에서는</b> — 파일을 올리면 우측 조회 영역에 <b>표</b>가 뜹니다. 맨 윗줄이 컬럼명(변수 이름), 각 행이 승객 1명입니다.
        별도 요약에서 <b>행 수·열 수</b>와 각 열의 <b>타입(숫자/문자)</b>, 비어 있는 칸(결측치) 개수를 보여줍니다.
        여기서 먼저 할 일은 딱 하나 — <b>목표 변수(Survived, 생존 여부)가 어느 열인지</b> 눈으로 찾아두는 것입니다.
        인코딩(UTF-8/Cp949/EUC-KR)은 한글이 깨져 보이면 바꿔가며 맞추고, 구분자(Comma 등)는 표의 열이 제대로 나뉘도록 고르는 설정일 뿐이니 겁낼 것 없습니다.</div>
        <div class="goal">🎯 <b>오늘의 도달점:</b>
```

- [ ] **Step 2: `#aidu` 끝(화면구성 tip 콜아웃 뒤, `</section>` 앞)에 자가점검 추가**

찾기:
```html
        <div class="ctxt"><b>화면 구성.</b> 좌측은 <b>설정 영역</b>, 우측은 <b>조회/결과 영역</b>. 이 좌-우 구조는 EDA·전처리·모델링 내내 동일합니다.</div>
      </div>
    </section>
```
교체:
```html
        <div class="ctxt"><b>화면 구성.</b> 좌측은 <b>설정 영역</b>, 우측은 <b>조회/결과 영역</b>. 이 좌-우 구조는 EDA·전처리·모델링 내내 동일합니다.</div>
      </div>

      <details class="self-check">
        <summary>✅ 스스로 점검 — 데이터를 올렸더니 한글 컬럼명이 "�±�"처럼 깨져 보인다면 어디를 바꿔야 할까?</summary>
        <div class="sc-answer"><b>인코딩</b> 설정입니다. UTF-8 ↔ Cp949(=EUC-KR)를 바꿔가며 한글이 제대로 보이는 것을 고르면 됩니다. 열이 통째로 한 칸에 몰려 나온다면 그건 인코딩이 아니라 <b>구분자</b> 문제입니다.</div>
      </details>
    </section>
```

- [ ] **Step 3: 검증**

Run: `grep -c 'class="screen-walk"' day1.html`
Expected: `1`
Run: `grep -c 'class="self-check"' day1.html`
Expected: `8`

- [ ] **Step 4: 커밋**

```bash
git add day1.html
git commit -m "$(printf 'Day1 파일럿: AIDU 실습 화면 서술 + 자가점검 추가\n\nCo-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>')"
```

---

### Task 7: 8.분류 vs 회귀 + 9.EDA 입문 보강

**Files:**
- Modify: `day1.html` (`#qtype` @276–310, `#eda` @313–347)

**Interfaces:**
- Consumes: `.self-check` (Task 1)

- [ ] **Step 1: `#qtype`의 exam 콜아웃 뒤(위젯 앞)에 경계 사례 문단 추가**

찾기:
```html
        <b>"얼마 / 몇 개 / 몇 도"</b> → 회귀.</div>
      </div>
```
그 줄 **바로 뒤에** 추가:
```html

      <p>헷갈리는 경계 사례 두 개를 미리 짚어둡니다. <b>①"내일 비가 올까?"</b> → 답이 "온다/안 온다" 두 종류이므로 <span class="kw">분류</span>,
      <b>②"내일 강수량은 몇 mm일까?"</b> → 답이 연속된 수치이므로 <span class="kw">회귀</span>입니다.
      같은 날씨를 묻더라도 <span class="kw-amber">"무엇을 예측하라고 하는가"(목표 변수의 형태)</span>에 따라 유형이 갈립니다. 문장 끝을 보세요 — "~일까/여부"면 분류, "얼마/몇"이면 회귀입니다.</p>
```

- [ ] **Step 2: `#qtype` 끝(위젯 `</div>` 뒤, `</section>` 앞)에 자가점검 추가**

찾기 (`#qtype`의 위젯 컨테이너 끝 → 섹션 끝):
```html
            <button class="tq-next">다음 문제 →</button>
          </div>
        </div>
      </div>
    </section>
```
교체:
```html
            <button class="tq-next">다음 문제 →</button>
          </div>
        </div>
      </div>

      <details class="self-check">
        <summary>✅ 스스로 점검 — "이 사진 속 동물이 개·고양이·새 중 무엇인가?"는 분류일까 회귀일까?</summary>
        <div class="sc-answer"><b>분류</b>입니다. 답이 정해진 몇 개의 종류(개/고양이/새) 중 하나를 고르는 것이기 때문입니다. 종류가 2개든 3개든 "어느 종류인가"를 맞히면 모두 분류이며, 값(수치)을 맞히는 회귀와 구분하세요.</div>
      </details>
    </section>
```

- [ ] **Step 3: `#eda`의 상관관계 표(`.tbl-wrap`) 뒤, warn 콜아웃 앞에 인과≠상관 예시 문단 추가**

찾기 (상관계수 표 닫힘과 warn 콜아웃 사이):
```html
          <tr><td class="hl">−1에 가까움</td><td>강한 음의 관계 (반대로 움직임)</td></tr>
        </table>
      </div>
      <div class="callout warn"><span class="ic">⚠️</span>
```
교체:
```html
          <tr><td class="hl">−1에 가까움</td><td>강한 음의 관계 (반대로 움직임)</td></tr>
        </table>
      </div>
      <p>주의할 것은 <span class="kw-amber">상관이 높다고 원인–결과는 아니라는 점</span>입니다.
      예를 들어 "아이스크림 판매량"과 "익사 사고 수"는 함께 늘어 상관이 높지만, 아이스크림이 사고를 일으키는 건 아닙니다 — 둘 다 "여름(기온)"이라는 숨은 원인 때문이죠.
      상관계수는 "함께 움직이는 정도"일 뿐, 이유를 설명해주지는 않습니다.</p>
      <div class="callout warn"><span class="ic">⚠️</span>
```

- [ ] **Step 4: `#eda` 끝(exam 콜아웃 뒤, `</section>` 앞)에 자가점검 추가**

찾기:
```html
        <b>데이터 범위를 최대값(전체)으로</b> 설정하세요. 일부만 분석하면 정답이 달라집니다.</div>
      </div>
    </section>
```
교체:
```html
        <b>데이터 범위를 최대값(전체)으로</b> 설정하세요. 일부만 분석하면 정답이 달라집니다.</div>
      </div>

      <details class="self-check">
        <summary>✅ 스스로 점검 — 기초통계에서 "나이" 열의 최댓값이 999로 나왔다. 무엇을 의심해야 할까?</summary>
        <div class="sc-answer"><b>입력 오류(이상치)</b>를 의심합니다. 사람 나이 999는 현실적으로 불가능하므로, 결측치를 999로 채웠거나 잘못 입력됐을 가능성이 큽니다. EDA의 목적이 바로 이런 "이상한 값"을 모델 학습 전에 미리 찾아내는 것입니다.</div>
      </details>
    </section>
```

- [ ] **Step 5: 검증**

Run: `grep -c 'class="self-check"' day1.html`
Expected: `10`

- [ ] **Step 6: 커밋**

```bash
git add day1.html
git commit -m "$(printf 'Day1 파일럿: 분류회귀/EDA 섹션 경계사례·설명·자가점검 보강\n\nCo-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>')"
```

---

### Task 8: 정리 섹션 말투 전환 + 전체 검증

**Files:**
- Modify: `day1.html` (`#wrapup` @350–367)

**Interfaces:**
- Consumes: 없음 (마무리)

- [ ] **Step 1: `#wrapup`의 마지막 tip 콜아웃을 학습자 말투로 교체**

찾기:
```html
        <div class="ctxt"><b>다음 시간(Day 2)</b>은 오늘 개념만 잡은 EDA를 <b>직접 그래프로 그려 값을 읽고</b>,
        전처리 전 과정을 손으로 돌립니다. 시험 점수가 가장 많이 갈리는 핵심 구간입니다.</div>
```
교체:
```html
        <div class="ctxt"><b>다음 장 — Day 2</b>에서는 오늘 개념만 잡은 EDA를 <b>직접 그래프로 그려 값을 읽고</b>,
        전처리 전 과정을 손으로 돌립니다. 시험 점수가 가장 많이 갈리는 핵심 구간이니, 오늘 정리가 확실해졌다면 이어서 진행하세요.</div>
```

- [ ] **Step 2: 구조 최종 검증 (금지 항목 미변경 + 신규 요소 개수)**

Run: `grep -c 'class="self-check"' day1.html`
Expected: `10`
Run: `grep -c 'class="screen-walk"' day1.html`
Expected: `1`
Run: `grep -c 'class="more"' day1.html`
Expected: `1`
Run: `grep -c '2026.07.06\|오늘의 약속\|다음 시간(Day 2)' day1.html`
Expected: `0`
Run: `grep -c 'assets/common.js\|assets/day1.js\|id="threshold-demo"\|id="data-sorter"\|id="type-quiz"' day1.html`
Expected: `5` (위젯 스캐폴드·스크립트 로드 미변경 확인)

- [ ] **Step 3: 브라우저 육안 검증**

`day1.html`을 브라우저로 연다(예: Playwright MCP로 `file:///c:/dev/aice-lecture/day1.html` 로드, 또는 수동).
확인 항목:
1. 자가점검 10개 `<details>`가 클릭 시 펼침/접힘, "펼치기 ▾"↔"접기 ▴" 토글
2. "더 알아보기" 1개, 실습 "🖥 화면에서는" 블록 정상 표시
3. 위젯 3종 동작: 임계값 슬라이더 재분류 / 데이터 분류기 채점 / 분류·회귀 퀴즈 채점
4. TOC 하이라이트·상단 진행바·스크롤 reveal 정상
5. 브라우저 폭을 <860px로 줄였을 때 세로 1단으로 자연스럽게 쌓임, 히어로 이미지 좌측/모바일 상단
6. 히어로 eyebrow에 날짜 없음("DAY 1"만)

- [ ] **Step 4: 커밋**

```bash
git add day1.html
git commit -m "$(printf 'Day1 파일럿: 정리 섹션 말투 전환 + 전체 검증 완료\n\nCo-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>')"
```

---

## Self-Review (계획 작성자 점검 완료)

- **스펙 커버리지:** 스펙 §3 전환 패턴 4종 → Task 2~8 전 섹션 반영. §4 신규 컴포넌트 3종 → Task 1. §5 섹션별 계획 11행 → Task 2(intro/hero)·3(ai-basic/ai-judge)·4(ai-wrong/process)·5(data/data-type)·6(aidu)·7(qtype/eda)·8(wrapup) 전부 매핑. §2 날짜 제거 → Task 2. AIDU 화면 서술 → Task 6. 자가점검 10개(wrapup 제외) 일치.
- **플레이스홀더:** 없음(모든 스텝에 실제 삽입 HTML·정확한 앵커·검증 명령 포함).
- **타입/명명 일관성:** CSS 클래스명(`self-check`/`sc-answer`/`more`/`more-body`/`screen-walk`)이 Task 1 정의와 Task 2~8 사용에서 동일. 자가점검 누적 개수(1→3→5→7→8→10)가 순차 일관.
- **금지 항목:** 위젯 로직·common.js·day1.js·이미지·footer-nav·진행바/TOC/reveal·`:root` 토큰 미변경(Task 8 Step 2에서 grep 검증).
