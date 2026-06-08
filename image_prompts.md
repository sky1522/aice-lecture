# AICE BASIC 강의자료 이미지 생성 프롬프트 (임팩트 강화판)

ChatGPT(또는 다른 이미지 생성 도구)에 하나씩 붙여넣는 프롬프트 모음입니다.
기존 대비 **구체적 장면·시점·질감**을 지정하고, **hex 코드 대신 무드 단어**를 써서 결과의 임팩트를 끌어올렸습니다.

---

## 사용법

1. 먼저 아래 **[공통 아트 디렉션]** 을 한 번 읽고 톤을 맞추세요.
2. 각 이미지 프롬프트는 **[공통 아트 디렉션] + 개별 장면 묘사**가 합쳐진 완성형입니다. 그대로 복붙하면 됩니다.
3. 비율은 **3:2 가로형** 권장 (도입 히어로는 16:9도 가능).
4. 한 Day 안에서도 구도가 겹치지 않게 설계했으니, 순서대로 생성하면 24장이 서로 달라 보입니다.

### 왜 이렇게 바꿨나 (핵심 원칙)
- **추상화는 줄이고 장면은 구체적으로** — "geometric brain" 같은 모호한 지시는 모델이 가장 뻔한 그림으로 도망갑니다. 대신 "무엇이 어디서 어디로 흐르는지"를 구도로 지정.
- **hex 코드(#0e7c86)는 이미지 모델이 무시** — "deep teal, warm amber on cream" 같은 무드 단어가 실제로 먹힙니다.
- **시점·질감·재질을 명시** — isometric, top-down, soft paper-cut, layered depth 등으로 평범함을 탈출.
- **텍스트 금지는 유지** — 이미지 생성기는 글자를 거의 항상 깨뜨리므로, 의미는 형태로 전달.

---

## [공통 아트 디렉션] — 모든 프롬프트에 이미 포함됨

```text
Editorial illustration for a premium Korean AI-certification lecture site. Warm cream off-white background, generous negative space. Restrained palette: deep teal as the dominant color, warm amber for highlights, a single coral accent used sparingly for the one thing that matters. Soft layered paper-cut depth with gentle shadows, crisp clean vector shapes, calm and confident mood — not techy, not childish, not cluttered. Cohesive flat-design system, balanced composition.

Strictly no readable text, letters, numbers, labels, UI copy, logos, watermarks, or brand names anywhere in the image.
```

---

# Day 1 — AI와 데이터 기초 + EDA 입문

### 1-1. AI는 데이터로 배운다
**파일:** `assets/images/day1-01-ai-learning-flow.webp`
**위치:** Day 1 도입 / "인공지능이란 무엇인가"

```text
Editorial illustration for a premium Korean AI-certification lecture site. Warm cream off-white background, generous negative space. Deep teal dominant, warm amber highlights, a single coral accent used sparingly. Soft layered paper-cut depth, crisp vector shapes, calm confident mood, cohesive flat design.

Scene: a clear left-to-right learning flow shown side-on. On the left, a loose stack of small data cards and tiny table fragments funnels through a sleek tapered shape in the center (the model) — suggest learning as compression, not a literal brain. On the right, the flow fans out into two or three distinct outcome chips that branch cleanly apart. The single coral accent marks the final chosen outcome. Emphasize directional motion and a satisfying funnel-to-fan rhythm.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 1-2. 확률과 임계값
**파일:** `assets/images/day1-02-threshold-classification.webp`
**위치:** "AI는 어떻게 판단할까 — 확률과 임계값"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, one sparing coral accent, soft paper-cut depth, crisp vector shapes, calm confident lecture mood.

Scene: a long horizontal probability track, low on the left and rising to the right, with a bold vertical threshold gate placed off-center. Small round customer tokens are distributed along the track: calm teal tokens settled to the left of the gate, amber alert tokens to the right. Two or three tokens sit right at the gate, half-lit, clearly borderline — render these with the coral accent to show the decision tension. Slight glow on the gate line. The whole image should read as one decisive cut through a spectrum.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 1-3. 수치형 vs 범주형 데이터
**파일:** `assets/images/day1-03-numeric-categorical-data.webp`
**위치:** "데이터 유형 — 수치형 vs 범주형"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, sparing coral accent, soft paper-cut depth, crisp vector shapes, balanced and calm.

Scene: a clean vertical split composition, top-down flat-lay style. Left half = numeric data: a precise ruler, a smooth ascending line, evenly spaced measured dots, a slim gradient bar — everything continuous and measurable. Right half = categorical data: a cluster of distinct rounded tags in different solid colors, grouped into small bins, discrete and countable. A thin elegant divider runs down the middle. The contrast between "continuous/measured" and "grouped/labeled" should be instantly legible without any text.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 1-4. AIDU 첫 실행 흐름
**파일:** `assets/images/day1-04-aidu-workflow.webp`
**위치:** "AIDU 시작하기 — 첫 실행"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, sparing coral accent, soft paper-cut depth, crisp clean shapes, professional.

Scene: an isometric no-code AI workspace shown as four connected floating panels arranged along a gentle diagonal, linked by smooth connector lines. Panel 1: a dataset tray with stacked rows. Panel 2: a small exploration board with abstract chart shapes. Panel 3: a model-training panel with connected nodes. Panel 4: a results dashboard with simple gauges. Brand-neutral, no UI text, no buttons with copy. The coral accent highlights the final results panel. Convey "click-through, step-by-step, no coding" through clean modular blocks.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

---

# Day 2 — EDA 실습 + 데이터 전처리

### 2-1. EDA 대시보드
**파일:** `assets/images/day2-01-eda-dashboard.webp`
**위치:** Day 2 도입 / "왜 시각화인가"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, sparing coral accent, soft paper-cut depth, crisp vector shapes, premium lecture style.

Scene: a slightly overhead three-quarter view of an analyst's bright desk where several abstract chart panels float just above the surface at varying heights — a histogram block, a scatter panel, a heatmap grid, a box-plot card. A large soft magnifying lens hovers over one panel, gently enlarging its shapes to suggest "exploration / looking closer." A small tidy data table anchors the corner. Layered shadows give depth. Coral accent on the panel under the lens.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 2-2. 차트 선택 감각
**파일:** `assets/images/day2-02-chart-choice.webp`
**위치:** 히스토그램/산점도/히트맵 설명 앞

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, sparing coral accent, soft paper-cut depth, clean shapes, calm classroom mood.

Scene: a pair of stylized hands fanning out three distinct chart cards like playing cards being chosen. Card 1: a distribution shape (stepped bars). Card 2: a relationship shape (scattered dots with a trend). Card 3: a correlation shape (a small colored grid). The three cards are visually very different so the "choosing the right tool" idea is obvious. One card lifts slightly forward with a coral edge to show the pick. Soft depth between cards.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 2-3. 박스차트 해부 (시험 최다 출제)
**파일:** `assets/images/day2-03-boxplot-anatomy.webp`
**위치:** "박스차트 — 시험 최다 출제"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, coral used only for outliers, soft paper-cut depth, crisp precise vector shapes, instructional clarity.

Scene: one large, beautifully clean box-and-whisker plot as the hero of the image, oriented vertically, with clearly distinct parts: a solid teal box, a bright amber median line across the middle, thin whiskers extending up and down with end caps, and two or three coral outlier dots floating beyond the whiskers. To the side, a faint trail of scattered raw data points visually compresses and slides into the box shape, showing how raw data becomes this summary. Precise, calm, textbook-grade — the parts must be visually separable even without labels.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 2-4. 전처리 파이프라인
**파일:** `assets/images/day2-04-preprocessing-pipeline.webp`
**위치:** "데이터 전처리란" / "결측치 처리"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, sparing coral accent, soft paper-cut depth, clean infographic style.

Scene: a clear left-to-right conveyor-belt pipeline. Left: a messy raw data table with a few empty/missing cells (shown as faint gaps), mismatched category chips, and a couple of stray coral outlier dots — slightly chaotic. Middle: the data passes through a row of clean processing stations represented by simple abstract icon-gates (a filter funnel, a cleaning brush, an encoding swap, a scaling slider). Right: a crisp, perfectly aligned clean table flows into a small confident model node. The transformation from messy to clean should be the whole story. Coral marks the outliers being removed mid-pipeline.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

---

# Day 3 — 머신러닝 분류 실습

### 3-1. 지도학습 흐름
**파일:** `assets/images/day3-01-supervised-learning.webp`
**위치:** "지도학습이란"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, sparing coral accent, soft paper-cut depth, crisp shapes, calm and professional.

Scene: a left-to-right teaching loop. On the left, example data cards each carry a small colored answer-marker (the label) — emphasize that inputs come WITH answers. They flow into a central model block that visibly "checks" against the markers (show a subtle compare/feedback arc curving back). On the right, the trained model outputs neatly sorted prediction groups. The feedback arc is the key idea — render it in coral so "learning from correct answers" stands out.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 3-2. 분류 모델 5종의 감각
**파일:** `assets/images/day3-02-classification-models.webp`
**위치:** "분류 모델 5종"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, sparing coral accent, soft paper-cut depth, clean gallery layout.

Scene: five small framed concept cards arranged in a tidy gallery grid, each a distinct visual metaphor: (1) a branching decision tree, (2) a few colored point-clusters with a highlighted nearest neighbor, (3) a clean straight boundary line separating two groups, (4) a small forest of several little trees side by side, (5) a chain of connected probability nodes lighting up in sequence. Each card visually unique so the variety of models reads instantly. One card carries a coral accent. Consistent framing and spacing.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 3-3. 정밀도와 재현율의 균형
**파일:** `assets/images/day3-03-precision-recall-balance.webp`
**위치:** "정밀도 vs 재현율"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, coral accent for the trade-off tension, soft paper-cut depth, clean and conceptual.

Scene: a balance scale as the centerpiece. Left pan: a tight, careful selection circle catching only a few sure-thing dots (precision — fewer false alarms), shown neat and conservative. Right pan: a wide sweeping selection circle catching many dots including some wrong ones (recall — catch everything), shown generous but messier. The beam tilts subtly to imply you can't max both. Use teal for correctly caught dots, coral for the mistakes each side makes. The "trade-off" must be the emotional center of the image.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

---

# Day 4 — 회귀 · 딥러닝 · 모델 평가

### 4-1. 회귀 예측선
**파일:** `assets/images/day4-01-regression-line.webp`
**위치:** "회귀 실습 — 연속값 예측"

```text
Editorial illustration, warm cream background, deep teal data points, warm amber prediction line, small coral error marks, soft paper-cut depth, premium lecture visual.

Scene: a clean scatter of teal data points with a single smooth, confident amber line of best fit sweeping through them. Extend the line gently to the right where one glowing projected point lands on it — the "future prediction." A few short coral residual ticks connect select points to the line to hint at error. No axes labels, no numbers. Elegant, spacious, and clearly about "fitting a trend and predicting forward."

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 4-2. 예측값과 실제값의 차이
**파일:** `assets/images/day4-02-error-metrics.webp`
**위치:** "회귀 평가지표 — MAE · MSE · RMSE"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, coral for the largest error, soft paper-cut depth, clean data-education style.

Scene: pairs of points — an actual point and a predicted point — connected by short vertical residual lines of varying length, marching across the frame. Below them, a row of simple bars echoes each gap's size. One pair has a dramatically longer residual than the rest, rendered in coral so the "one big error dominates" idea (why MSE/RMSE punish large errors) is visible at a glance. Keep it precise and uncluttered.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 4-3. 과소적합 · 적정 · 과적합
**파일:** `assets/images/day4-03-fitting-comparison.webp`
**위치:** "과적합 vs 과소적합"

```text
Editorial illustration, warm cream background, deep teal points, amber curves, subtle coral warning on the overfit panel, soft paper-cut depth, clean triptych layout.

Scene: three equal side-by-side panels, each showing the SAME scattered teal data points but a different amber curve. Panel 1 (underfit): a flat, too-simple straight line that clearly misses the pattern. Panel 2 (good fit): a smooth balanced curve that follows the trend gracefully — make this one feel "just right." Panel 3 (overfit): a frantic wiggly curve that touches every single point, with a faint coral warning glow to signal trouble. The three-way comparison must be instantly readable.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 4-4. 딥러닝 신경망 구조
**파일:** `assets/images/day4-04-deep-learning-network.webp`
**위치:** "딥러닝 핵심"

```text
Editorial illustration, warm cream background, deep teal nodes, amber connection highlights, sparing coral accent on the output, soft paper-cut depth, refined and clean — not sci-fi.

Scene: a tidy left-to-right neural network. A column of input nodes on the left, two or three columns of hidden-layer nodes in the middle, and a small output column on the right, all linked by gentle glowing connection lines. Suggest forward flow with a subtle directional light sweeping left to right. The output node carries a coral accent. Keep node sizes consistent and the layout airy — elegant, not a dense tangle.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

---

# Day 5 — 시험 전략 + 모의고사 1·2회

### 5-1. 60분 시간 배분
**파일:** `assets/images/day5-01-exam-time-management.webp`
**위치:** "시간 관리 — 문제당 4분"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, small coral warning accent, soft paper-cut depth, focused but calm mood.

Scene: a clean minimal analog clock as the anchor on one side (no numerals), its hand sweeping. Beside it, a row or 3x5 grid of small uniform question cards with a smooth progress path threading steadily through them — several already passed (filled teal), the rest waiting. One card near the end glows coral to imply "don't get stuck / watch the clock." Convey steady pacing and control, not panic.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 5-2. 지문 키워드 → 행동 판단
**파일:** `assets/images/day5-02-keyword-to-action.webp`
**위치:** "지문 키워드 → 행동 즉시 판단"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, sparing coral accent, soft paper-cut depth, clean and decisive.

Scene: an abstract exam-question sheet on the left with a few highlighted marker blocks (the keywords) glowing amber. From those highlights, clean arrows shoot rightward to a small set of action icons: a chart-analysis shape, a data-cleaning shape, a model-training shape, an evaluation-gauge shape. The arrows make "read keyword → instantly pick the action" feel fast and obvious. The chosen action icon carries the coral accent.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 5-3. 모의고사 풀이 루틴
**파일:** `assets/images/day5-03-mock-exam-routine.webp`
**위치:** "모의고사 1회 — 유형별 풀이 가이드"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, sparing coral accent, soft paper-cut depth, calm study mood.

Scene: a clean circular loop of four stages connected by curved arrows, icons only: a pencil (solve), a checkmark (check), a refresh/redo loop (re-practice), a small review note (review). Place the loop above a tidy study desk with a slim laptop and a notebook seen from a gentle three-quarter angle. The loop is the hero; the desk grounds it. Coral accent on the "re-practice" stage to stress that fixing mistakes is the point.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

---

# Day 6 — 모의고사 3·4회

### 6-1. 반복 오답 패턴
**파일:** `assets/images/day6-01-error-pattern-loop.webp`
**위치:** "반복 오답 패턴 — 내 약점 진단"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, coral for the mistakes being resolved, soft paper-cut depth, constructive (not negative) tone.

Scene: a left-to-right transformation. On the left, scattered wrong-answer cards (marked with small coral X-shapes) drift together and cluster into a few clear groups — showing that mistakes form patterns. An arrow leads right, where those clusters convert into a focused improvement panel: a short checklist of resolved checkmarks and a small rising progress bar. The mood is encouraging — "spot the pattern, fix it" — never shaming.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 6-2. 분류 vs 회귀 시나리오 비교
**파일:** `assets/images/day6-02-classification-regression-comparison.webp`
**위치:** "3회 vs 4회 — 한눈에 비교"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, sparing coral accent, soft paper-cut depth, balanced split composition.

Scene: a clean vertical split. Left half (classification): a simplified factory line where product items pass a sensor and get sorted into two distinct bins — discrete groups. Right half (regression): a tidy city skyline of apartment blocks with a smooth amber price-prediction line rising across them — a continuous value. A subtle central seam links the two as a deliberate comparison. Keep both halves equally weighted and equally polished; one shared coral accent bridges them.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 6-3. 약점 진단 대시보드
**파일:** `assets/images/day6-03-weakness-dashboard.webp`
**위치:** "내 약점 진단" / Day 6 정리

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, sparing coral accent, soft paper-cut depth, clean analytics feel.

Scene: a calm self-assessment dashboard floating above a notebook. Include a radar/spider chart with an uneven shape (some strong axes, one weaker axis pulled inward), a couple of checklist cards, and a few small progress bars at different fill levels. The weak axis of the radar is highlighted in coral to show "this is what to work on." Organized, confident, diagnostic — like a personal review panel.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

---

# Day 7 — 모의고사 5회 + 총정리 클리닉

### 7-1. 빈출 유형 통합 맵
**파일:** `assets/images/day7-01-frequent-type-map.webp`
**위치:** "1~5회 빈출 유형 통합"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, sparing coral accent, soft paper-cut depth, polished concept-map style.

Scene: a central hub node with clean connector lines radiating to six surrounding topic clusters, each a distinct small icon-group: data preprocessing (funnel), visualization (mini charts), classification (sorting bins), regression (trend line), evaluation (gauge), exam strategy (clock). The most-connected / most-important cluster carries the coral accent. Balanced radial layout, airy spacing — feels like a confident final-review mind map.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 7-2. 시험 직전 체크리스트
**파일:** `assets/images/day7-02-final-checklist.webp`
**위치:** "시험 직전 체크리스트"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, sparing coral accent, soft paper-cut depth, reassuring and organized mood.

Scene: a tidy, calming exam-eve desk seen from a gentle top-down three-quarter angle: a slim closed laptop, a checklist sheet with a column of clean checkmarks (mostly ticked), a simple ID card shape, a pen laid neatly, and a minimal clock. Everything in its place — the composition itself should feel "ready and calm." A single coral accent on the final unticked checkbox, the last thing to confirm.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

### 7-3. 6주 자가복습 플랜
**파일:** `assets/images/day7-03-six-week-review-plan.webp`
**위치:** "6주 자가복습 플랜"

```text
Editorial illustration, warm cream background, deep teal dominant, amber highlights, coral on the final goal, soft paper-cut depth, motivating but not flashy.

Scene: a clean horizontal timeline of six connected blocks stepping gently upward left to right, like a staircase of weeks. Each block carries a small distinct study icon (review, practice, reinforce, cycle, check) and a little progress marker. The path ends at a clear goal marker — a flag or summit shape — rendered in coral to mark the exam goal. Convey steady, achievable momentum toward a finish line.

Strictly no readable text, letters, numbers, labels, logos, watermarks, or brand names anywhere in the image.
```

---

## 생성 후 적용 (Claude Code에 맡기면 되는 부분)

이미지를 받아 `assets/images/`에 위 파일명으로 저장한 뒤, 각 day 페이지의 추천 위치에 아래 형식으로 삽입하면 됩니다.

```html
<figure class="lesson-figure">
  <img src="assets/images/day2-03-boxplot-anatomy.webp"
       alt="박스차트의 중앙값, 1사분위수, 3사분위수, 수염, 이상치 구조를 보여주는 그림"
       loading="lazy">
  <figcaption>박스차트는 중앙값·Q1·Q3·IQR·이상치를 한눈에 보여준다.</figcaption>
</figure>
```

> `alt`는 접근성·SEO용으로 한글 설명을 넣고, `loading="lazy"`로 페이지 로딩 부담을 줄입니다.

스타일은 `assets/style.css`에 한 번만 추가:

```css
.lesson-figure { margin: 28px 0; }
.lesson-figure img {
  display: block; width: 100%;
  border-radius: var(--radius);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
}
.lesson-figure figcaption {
  margin-top: 10px; font-size: 13.5px;
  color: var(--ink-faint); text-align: center;
}
```

---

## 생성 팁 (임팩트를 더 높이려면)

- **한 장이 밍밍하게 나오면** 프롬프트 끝에 `dramatic soft lighting, strong focal point, more negative space` 를 덧붙여 다시 생성.
- **너무 복잡하게 나오면** `simpler, fewer elements, one clear focal idea` 를 추가.
- **색이 안 맞으면** `strictly limited palette: teal, amber, coral on cream — no other colors` 로 강제.
- **24장 톤을 통일**하려면 첫 1~2장에서 마음에 드는 결과가 나온 뒤, 그 이미지를 참조로 첨부하고 "match this style" 로 이어가면 일관성이 크게 올라갑니다.
- **webp 변환**: 생성물이 png면 squoosh.app 같은 무료 도구로 webp 변환하면 용량이 크게 줄어 GitHub Pages 로딩이 빨라집니다.