# AICE BASIC 실전 모의고사 시뮬레이터 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 폰·집·학교 PC 어디서나 열리는 정적 사이트에서, AIDU를 재현한 화면을 조작하며 60분·15문항 모의고사를 풀고 즉시 채점받게 한다.

**Architecture:** 정적 HTML + ES 모듈(빌드 없음). 분석·가공은 브라우저 JS가 실제 계산(pandas 규칙과 동일, Python이 만든 기대값 픽스처로 교차 검증). ML/DL 결과는 Python이 설정 조합 키별로 사전계산한 JSON을 조회. 시험 상태는 localStorage.

**Tech Stack:** HTML/CSS/ES modules, plotly.js 2.x cartesian(CDN), Node 24 `node --test`(JS 단위 테스트), Python 3.11 + pandas 3 / numpy 2 / scikit-learn 1.9 / lightgbm 4.6 / imbalanced-learn / pytest 9.

**Spec:** `C:\dev\aice-lecture\docs\superpowers\specs\2026-12-10-basic-exam-simulator-design.md`

## Global Constraints

- 새 리포 경로 `C:\dev\aice-basic-exam`, GitHub `sky1522/aice-basic-exam`(public), Pages: main /(root). 빌드 단계 없음.
- 사용자 노출 텍스트는 전부 한국어. AIDU 용어·영문 옵션명(most_frequent, Min-Max Scaler, stratifiedkfold 등)은 실제 표기 그대로.
- 회차당 15문항·60분·100점, 80점 이상 합격. 배점: 6점 10문항 + 8점 5문항.
- 데이터 범위 슬라이더 기본 1000, 앞에서부터 N행 사용.
- 새 컬럼 접미사: 결측 대체 `_IM`, Min-Max `_MS`, Standard `_SS`, quantile_transformer `_QT1`. 가공 저장 데이터셋명 `원본명_processed.csv`.
- 미사전계산 학습 조합 → 원인 미표기 일반 오류 모달 "학습 중 오류가 발생했습니다. 설정을 확인한 후 다시 시도해 주세요."
- 범위 외(비지도·워드클라우드·텍스트/이미지 학습): 메뉴는 보이되 비활성 + "시험 범위 외".
- 이패스·타 사이트 문항/데이터 복제 금지. 데이터는 시드 고정 생성.
- 원자료(`_materials/`, `books/`, PDF·PPT·영상)는 어떤 리포에도 커밋 금지.
- 폭 <768px 폰 레이아웃 필수. `robots.txt` Disallow + `<meta name="robots" content="noindex">`.

## Review Focus

1. 시험 중 새로고침·탭 닫기 후 재접속 → 남은 시간은 시작 시각 기준으로 계속 흐르고 답안 유지, 이미 0초를 지났으면 재접속 즉시 자동 제출. (Task 9 테스트)
2. 숫자 답안 표기 차이(`12.3`/`12.30`/` 12.30 `/`1,234.5`/전각 숫자) → 같은 값으로 채점. (Task 9 테스트)
3. 같은 컬럼에 같은 처리를 두 번 적용 → 컬럼 중복 없이 기존 `_IM` 덮어쓰기. (Task 4 테스트)
4. 데이터 범위 슬라이더 > 전체 행 수, 또는 결측만 있는 컬럼 → 오류 없이 표시(max는 행 수로 고정, 통계 NaN은 "-"). (Task 4 테스트)
5. 가공 저장 전에 학습 화면 진입 → 작업 데이터 목록에 processed 없음, 원본으로 학습 시도 시 키 미적중이면 일반 오류 모달(멈춤 없음). (Task 8 테스트)

---

## File Structure

```
C:\dev\aice-basic-exam\
  index.html               입장코드 + 회차 목록
  exam.html                시험 화면 셸 (?round=N)
  robots.txt  .nojekyll  package.json({"type":"module"})
  assets/css/exam.css      전체 스타일 (토큰: --teal #0f766e 등 aice-lecture/assets/style.css 값)
  assets/js/core/stats.js      순수 통계 함수
  assets/js/core/ops.js        순수 가공 연산(impute/scale/transform/encode/filter)
  assets/js/core/csv.js        CSV 파싱·dtype 추론
  assets/js/core/keys.js       학습 조합 키 직렬화
  assets/js/core/grade.js      답안 정규화·채점
  assets/js/sim/store.js       작업공간 상태(데이터셋·저장 모델)
  assets/js/sim/shell.js       AIDU 외곽(상단바·사이드바·라우팅)
  assets/js/sim/ui.js          공통 위젯(컬럼 리스트, 드롭다운, 슬라이더, 표, 토스트, 모달)
  assets/js/sim/pages/{home,import,basicinfo,viz,sample,unsup,process,ml,dl,use}.js
  assets/js/exam/{entry,timer,sheet,result,app}.js
  rounds/round{1,2}/{data.csv,meta.json,questions.json,ml.json,dl.json}
  tools/gen_data.py  tools/pyops.py  tools/precompute.py  tools/answer_key.py  tools/export_fixtures.py
  tests/js/*.test.js   tests/py/test_*.py   tests/fixtures/*.json
```

---

### Task 1: 강의 작업공간 정리 (aice-lecture)

**Files:**
- Create: `C:\dev\aice-lecture\_materials\{basic,gen,associate}\`
- Move: 루트 `AICE BASIC 교재 스캔.pdf`, `채유정-*.pptx`(3), `KakaoTalk_*.png`, `books\` → `_materials\basic\`; `aice_gen\` → `_materials\gen\`
- Modify: `.gitignore`, `CLAUDE.md`, `README.md`

- [ ] **Step 1:** `.gitignore`에 `_materials/` 추가(기존 `books/`·`/*.pdf` 줄 유지).
- [ ] **Step 2:** `mv`로 이동(같은 드라이브 → 이름 변경). `aice_gen`은 폴더째 `_materials/gen/aice_gen`.
- [ ] **Step 3:** CLAUDE.md "교재 원본 PDF(`books/`)" 문구를 `_materials/basic/books/`로, 작업공간 구조 절(원자료 폴더 규칙, `aice-basic-exam` 리포 존재) 추가. README "자격 유효 3년" → "영구(BASIC)".
- [ ] **Step 4:** 확인 `git status --short` → 추적 대상에 `_materials`·PDF·PPT·mp4가 없어야 함. 출력에 `docs/superpowers/` 신규 2개 + 수정 3개만.
- [ ] **Step 5:** Commit `chore: 원자료를 _materials로 분리하고 모의고사 설계·계획 추가` (design·plan 문서 포함).

### Task 2: 리포 골격 + 가상 데이터 생성기

**Files:**
- Create: `package.json`, `.nojekyll`, `robots.txt`, `tools/gen_data.py`, `tests/py/test_gen_data.py`, `rounds/round{1,2}/data.csv`, `rounds/round{1,2}/meta.json`

**Interfaces:**
- Produces: `rounds/roundN/data.csv`(UTF-8, 헤더 1줄), `meta.json` = `{"round":N,"title":str,"task":"classification"|"regression","target":str,"file":"cnc_failure.csv"|"part_machining.csv","rows":int,"columns":[{"name","desc"}],"scenario":str}`

- [ ] **Step 1: 실패 테스트** `test_round1_shape`: 4000행, 타깃 `failure`(0/1, 양성 비율 0.12±0.03), 컬럼 13~15개, 결측 컬럼 ≥3개(각 2~5%), 숫자처럼 보이는 범주형 1개(`line_no` 1/2/3, int), object 범주형 ≥2개. `test_round2_shape`: 4000행, 타깃 `machining_min`(float, >0), 같은 결측/범주 조건. `test_deterministic`: 두 번 생성 결과 동일.
- [ ] **Step 2:** `pytest tests/py/test_gen_data.py -v` → FAIL(모듈 없음).
- [ ] **Step 3:** `gen_round1(seed=20261215) -> pd.DataFrame`, `gen_round2(seed=20261216) -> pd.DataFrame`, `main()`이 csv·meta.json 저장. 1회 컬럼 예: `machine_type`(A/B/C), `line_no`, `shift`(day/night), `spindle_rpm`, `torque_nm`, `tool_wear_min`, `air_temp_c`, `process_temp_c`, `vibration_mm_s`, `coolant_level`, `operating_hours`, `maintenance_days`, `failure`. 2회: `material`(steel/aluminum/brass/titanium), `machine_type`, `line_no`, `part_length_mm`, `diameter_mm`, `hole_count`, `tolerance_um`, `spindle_rpm`, `feed_rate`, `operator_years`, `tool_wear_min`, `machining_min`. 타깃은 몇 개 변수의 비선형 결합+노이즈(분류는 로지스틱, 상관 질문이 의미 있게 양/음 상관 변수 존재). 이상치 1% 주입.
- [ ] **Step 4:** pytest PASS. `python -I tools/gen_data.py` 실행 후 두 csv 생성 확인.
- [ ] **Step 5:** `git init`, Commit `feat: 리포 골격과 회차 데이터 생성기`.

### Task 3: Python 가공·통계 기준 구현 + JS 테스트 픽스처

**Files:**
- Create: `tools/pyops.py`, `tools/export_fixtures.py`, `tests/py/test_pyops.py`, `tests/fixtures/round1_stats.json`, `tests/fixtures/round1_ops.json`

**Interfaces:**
- Produces (Python, Task 5·10이 사용):
  - `col_stats(s: pd.Series) -> dict` 키: size, distinct, distinct_pct, missing, missing_pct, zeros, zeros_pct, mean, median, sum, sd, skewness, minimum, maximum, min, p5, q1, q3, p95, max, top5:[[value,count,ratio]] (수치형). 범주형은 size~missing_pct + top5.
  - `corr_matrix(df, cols) -> dict[str, dict[str, float]]`(피어슨, 반올림 안 함)
  - `box_stats(s) -> {q1,median,q3,lowerfence,upperfence,min,max}` (fence = 데이터 안쪽으로 클램프)
  - `apply_op(df, op: dict) -> pd.DataFrame` op 형식 `{"type":"impute","col":c,"strategy":"mean|median|most_frequent|constant","fill":v?}` → `c_IM`; `{"type":"scale","col":c,"method":"minmax|standard"}` → `_MS|_SS`; `{"type":"quantile","col":c,"n_quantiles":int}` → `_QT1`; `{"type":"encode","col":c,"method":"ordinal|onehot"}`; `{"type":"filter","col":c,"method":"missing|iqr"}`(행 제거)
  - `ops_signature(ops: list[dict]) -> str` = 각 op를 `type:col:param` 문자열로 만들어 **적용 순서대로** `|` 연결, 빈 목록은 `"raw"`.
- 규칙: sd ddof=1, skewness=`Series.skew()`, 분위수 `quantile(q, interpolation="linear")`, mean 대체는 전체 행 평균, most_frequent 동률은 정렬 후 첫 값.

- [ ] **Step 1: 실패 테스트** `test_impute_mean_creates_IM`(원본 유지, `_IM` 결측 0, 값=원본 평균), `test_reapply_overwrites`(같은 op 2회 → 컬럼 수 동일), `test_box_fence_clamped`, `test_signature_order`(`ops_signature([])=="raw"`).
- [ ] **Step 2:** pytest FAIL → **Step 3:** 구현 → **Step 4:** PASS.
- [ ] **Step 5:** `export_fixtures.py`: round1 data로 전체 컬럼 `col_stats`(전체 행·앞 1000행 둘 다), corr, box(그룹별), op 5종 결과 컬럼 앞 20개 값 → `tests/fixtures/*.json`. 실행해 파일 생성.
- [ ] **Step 6:** Commit `feat: Python 기준 가공·통계와 JS 검증 픽스처`.

### Task 4: JS 순수 계산 모듈 (csv·stats·ops·keys)

**Files:**
- Create: `assets/js/core/{csv,stats,ops,keys}.js`, `tests/js/{stats,ops,keys}.test.js`

**Interfaces:**
- Produces:
  - `parseCSV(text: string) -> {columns: string[], rows: object[]}`; `inferDtype(values) -> "int64"|"float64"|"object"` (빈 문자열=결측; 결측 있는 정수열은 float64 — pandas와 동일)
  - `colStats(values, dtype) -> object` (Python `col_stats`와 같은 키, camel 아님: 동일 키 이름)
  - `corrMatrix(table, cols)`, `boxStats(values)`, `histogram(values, nbins?)`
  - `applyOp(dataset, op) -> dataset` (불변, op 형식은 Task 3과 동일), `opsSignature(ops) -> string`
  - `mlKey(cfg) -> string`, `dlKey(cfg) -> string` (Task 5와 바이트 단위 동일)
- 키 직렬화 규칙(양 언어 공통): 고정 필드 순서의 배열을 `JSON.stringify` / `json.dumps(separators=(",",":"), ensure_ascii=False)`.
  - ML: `["ml", sig, out, dtype, sortedInputs, ratio(소수 2자리 문자열), cv, folds, imbalance, outlier]` (모델 목록은 키에서 제외 — 결과 JSON이 5개 모델 행을 모두 가짐)
  - DL: `["dl", sig, out, outType, sortedInputs, [activation, fcLayers, fcSize, dropout], sortedInputEncoders([[col,encoder],...]), epochs, batch, earlyStop, optimizer, lr]`
- [ ] **Step 1: 실패 테스트** `stats.test.js`: 픽스처의 모든 컬럼에 대해 `colStats` 값이 Python과 1e-9 상대오차 이내, 앞 1000행 버전도. `ops.test.js`: op 5종 결과 앞 20개 값 일치, 재적용 덮어쓰기, 범위>행수·전부 결측 컬럼에서 throw 없음(값 `NaN`). `keys.test.js`: `tests/fixtures/keys.json`(Task 5가 생성; 이 Task에선 수기 2건으로 시작)과 일치.
- [ ] **Step 2:** `node --test tests/js/` FAIL → **Step 3:** 구현 → **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: JS 통계·가공·키 계산 모듈`.

### Task 5: ML/DL 사전계산

**Files:**
- Create: `tools/precompute.py`, `tests/py/test_precompute.py`, `rounds/roundN/ml.json`, `rounds/roundN/dl.json`, `tests/fixtures/keys.json`
- 사전 설치: `python -m pip install imbalanced-learn`

**Interfaces:**
- Consumes: `pyops.apply_op`, `ops_signature`, Task 4 키 규칙(`ml_key(cfg)`, `dl_key(cfg)`를 여기서 Python으로 구현)
- Produces: `ml.json` = `{key: {"type":"classification"|"regression","rows":[{index,model,metrics:{...},tt}...5개]}}`
  - 분류 지표: Accuracy, AUC, Recall(macro), Prec.(weighted), F1(weighted), Kappa, MCC — 학습 분할(stratified, `random_state=123`) 후 학습셋 k-fold CV 평균, 소수 4자리. index 약어: lr, knn, dt, rf, lightgbm. `lr` 행에는 전체 학습셋으로 다시 적합한 `coef`({컬럼: 값}, 원-핫 포함)·`intercept`·`classes` 필드 추가(활용 > 시뮬레이션용). 회귀: MAE, MSE, RMSE, R2, RMSLE, MAPE(lr, knn, dt, rf, lightgbm).
  - 이상치 "제외" = 학습셋 수치형 Input IQR 바깥 행 제거. 불균형: imblearn RandomUnderSampler/RandomOverSampler/SMOTE(random_state=123).
  - `dl.json` = `{key: {"text": "===== target =====\naccuracy: …" (AIDU 텍스트 형식), "curves": {"loss":{train,validation,test},"accuracy":{…}}, "confusion": [[..]], "labels": [...], "importance": [[col, score]...] }`. 모델: sklearn MLP(은닉층 = fcLayers개 × fcSize, fcLayers=0이면 은닉층 (16,)), `partial_fit` epoch 루프로 곡선 기록, batch_size·learning_rate_init 반영, 범주형 Input은 원-핫(인코더 sparse/dense는 `random_state` 오프셋 0/1로 구분), importance = permutation importance(상위부터).
- 조합 생성 `scenarios(question_cfg) -> list[cfg]`: 지시 설정 + 실수 변형 ① dtype Numeric(분류 문항) ② Input에 원본(결측 포함) 컬럼 포함 → 이 경우는 결과를 만들지 않음(실제 AIDU처럼 오류) ③ 가공 전 원본 데이터셋 ④ 비율 0.7/fold 10/불균형 없음 기본값 ⑤ 이상치 포함/제외 둘 다. 모델 5개 전부.
- [ ] **Step 1: 실패 테스트** `test_key_parity`(Python 키 == fixtures에 기록된 JS 키, Task 4 수기 2건), `test_ml_rows_complete`(키마다 5행, 지표 키 정확), `test_deterministic`(2회 실행 결과 동일).
- [ ] **Step 2:** FAIL → **Step 3:** 구현(질문 cfg는 Task 10 전까지 `tools/precompute.py`의 임시 cfg 사용, Task 10에서 questions.json에서 읽도록 교체) → **Step 4:** PASS, `keys.json`에 20건 이상 기록 후 `node --test tests/js/keys.test.js` PASS.
- [ ] **Step 5:** Commit `feat: ML/DL 결과 사전계산`.

### Task 6: AIDU 셸 + 데이터 가져오기·기초정보·샘플 화면

**Files:**
- Create: `exam.html`, `assets/css/exam.css`, `assets/js/sim/{store,shell,ui}.js`, `assets/js/sim/pages/{home,import,basicinfo,sample,unsup}.js`

**Interfaces:**
- Consumes: Task 4 `parseCSV, colStats, histogram`
- Produces: `store` API — `store.init(roundMeta, csvText)`, `store.datasets() -> [{name, sig, rows, columns:[{name,dtype}], data}]`, `store.addDataset(ds)`, `store.saveModel({name, kind, key, result})`, `store.models()`, `store.onChange(fn)`; `shell.mount(rootEl)`, `shell.go(pageId)`; `ui.columnPicker(opts)`, `ui.select`, `ui.slider`, `ui.table`, `ui.toast(msg)`, `ui.modal({title, body, buttons})`.
- 화면 규칙: 사이드바 아이콘 7개(홈·가져오기·분석·가공·학습·활용·설정), 호버 시 라벨 펼침, 분석 하위(기초정보분석·시각화분석·비지도학습분석·데이터샘플보기), 학습 하위(머신러닝·딥러닝). 상단바 "현재 작업공간: Mock_Round{N}". 가져오기: 회차 파일 1개 목록에서 선택 + 인코딩/구분자 라디오(UTF-8·Comma 고정 선택) → 데이터셋 목록 카드(크기KB·UTF-8·쉼표·시각). 기초정보: 4장 표 형식 그대로, 범위 기본 1000. 비지도: 비활성 안내.
- [ ] **Step 1:** 로컬 서버 `python -m http.server 8765` 로 `exam.html?round=1&sim=1`(답안지 없이 시뮬레이터만) 열기.
- [ ] **Step 2:** 구현.
- [ ] **Step 3: 확인(브라우저):** 가져오기 → 기초정보 분석하기 → age류 컬럼 mean이 `tests/fixtures/round1_stats.json`의 앞 1000행 값과 같음; 범위를 4000으로 바꾸면 전체 값과 같음; 폰 폭(375px)에서 가로 넘침 없이 표 가로 스크롤.
- [ ] **Step 4:** Commit `feat: AIDU 셸과 가져오기·기초정보·샘플 화면`.

### Task 7: 시각화 + 데이터 가공 화면

**Files:**
- Create: `assets/js/sim/pages/{viz,process}.js`

**Interfaces:**
- Consumes: `corrMatrix, boxStats, histogram, applyOp, opsSignature, store`
- 시각화: 산점도(X·Y 컬럼 선택), 히트맵(소수 3자리 주석, RdBu, -1~1), 박스차트(Y 1개 필수, X·Hue 선택; plotly box에 `q1/median/q3/lowerfence/upperfence`를 직접 넣어 호버가 우리 계산값을 표시), 분포차트(X, Hue; plotly histogram), 워드클라우드 비활성. 범위 기본 1000.
- 가공: 컬럼 1개 선택 → 우측 통계(전체 행), 수치형 섹션(결측값 대체·Scale 조정·데이터 변환(quantile_transformer만 활성, numeric_transformer·kbins는 비활성)·데이터 필터링 missing/iqr), 범주형 섹션(결측값 대체 most_frequent/constant, ordinal/onehot, missing 필터). [보기] → 토스트 "{col} 컬럼 결측치 처리가 완료되었습니다. 적용 시 {col}_IM 컬럼이 추가됩니다." + before/after 표(결측 행만, 10행/페이지) 또는 전·후 히스토그램 → [적용] → 작업 사본에 반영 → [가공데이터 저장] → `store.addDataset({name: base+"_processed.csv", sig: opsSignature(appliedOps)})`, 같은 이름 있으면 덮어쓰기.
- [ ] **Step 1:** 구현.
- [ ] **Step 2: 확인:** 결측 컬럼 mean 대체·적용·저장 → 기초정보에서 processed 선택 시 `_IM` 컬럼 missing 0, 값이 `round1_ops.json`과 일치. 박스차트 호버 q3가 `box_stats` 픽스처와 일치. 같은 처리 재적용 시 컬럼 중복 없음.
- [ ] **Step 3:** Commit `feat: 시각화와 데이터 가공 화면`.

### Task 8: 머신러닝·딥러닝·모델 활용 화면

**Files:**
- Create: `assets/js/sim/pages/{ml,dl,use}.js`, `tests/js/mlui.test.js`

**Interfaces:**
- Consumes: `mlKey, dlKey, store`, `rounds/roundN/{ml,dl}.json`
- ML: Output↑/Input↓/제외 이동, dtype 자동(int64·float64→Numeric, object→Categorical) 및 수동 변경, 모델 유형·교차검증·모델 목록 자동 전환(4장), 슬라이더·드롭다운 기본값(비율 0.7, fold 10, 불균형 없음, 이상치 포함, sort Accuracy, cross_validation true), 선택 모델이 0개면 [학습 시작] 비활성. 학습: 1.5초 로딩 → 적중 시 선택 모델 행만 sort 지표 내림차순 표 + [차트 보기] Model Comparison 묶음 막대, 미적중 시 일반 오류 모달. [모델 저장] 모달(기본명 `{dataset}_ml_{yyyymmddHHMM}`). 저장 안 하고 메뉴 이동 시 경고 모달.
- DL: 컬럼 클릭 → 가운데 컬럼 설정(Output: 데이터 유형·디코더·활성함수·FC 수·FC 크기·드롭아웃, Category 선택 시 classifier+softmax 자동 / Input 범주형: 인코더 dense|sparse·임베딩 50·드롭아웃, 수치형: passthrough|dense), 학습 파라미터 기본(10/128/5/adam/0.001/fold 1). 결과 텍스트 ↔ [차트 보기] 5탭(Learning Curve, Confusion Matrix, Entropy·F1 Frequency는 confusion·labels로 계산, Combined Learning Curve).
- 활용: 모델 선택, 모델 학습 결과(ML: Model Comparison / DL: 변수 중요도 가로 막대 — importance), 시뮬레이션(LR/Linear만: 계수는 ml.json 행의 `coef`/`intercept` 필드 — Task 5에 추가), 예측하기는 "모의환경 미지원".
- [ ] **Step 1: 실패 테스트** `mlui.test.js`: 순수 함수 `mlDefaults(outDtype) -> {modelType, cv, models}` — int64→Regression·kfold·회귀 5종, Categorical→Classification·stratifiedkfold·분류 5종; `buildMlCfg(state)`가 `mlKey`에 넣을 배열을 정확히 생성(Input 정렬, ratio "0.70").
- [ ] **Step 2:** FAIL → **Step 3:** 구현 → **Step 4:** PASS.
- [ ] **Step 5: 확인(브라우저):** 지시 설정으로 학습 → 표 수치가 ml.json과 같음; 데이터 유형을 안 바꾸면 회귀 화면; 가공 저장 전(원본) 학습 → 키 적중 시 결과, 미적중 시 오류 모달.
- [ ] **Step 6:** Commit `feat: 머신러닝·딥러닝·모델 활용 화면`.

### Task 9: 입장·타이머·답안지·채점

**Files:**
- Create: `index.html`, `assets/js/core/grade.js`, `assets/js/exam/{entry,timer,sheet,result,app}.js`, `tests/js/{grade,timer}.test.js`

**Interfaces:**
- Produces: `normalizeNumber(s) -> number|null`(공백·쉼표·전각 숫자 제거), `gradeAnswer(q, answer) -> boolean`(choice: 번호 일치 / number: `|x - answer| <= q.tol` / text: 소문자·공백 제거 후 일치), `score(questions, answers) -> {total, pass, items:[{id, ok, points}]}`; `timeLeft(startedAt, now, limitSec=3600) -> sec(≥0)`
- questions.json 스키마: `{"round":N,"questions":[{"id":1,"type":"choice"|"number"|"text","points":6|8,"text":str,"bullets":[str],"choices":[str]?,"answer":number|string,"tol":number?,"explain":str}]}`
- 입장코드: index.html에서 SHA-256(입력) == 상수 해시 → sessionStorage `aicebasic.entry=1`, 없으면 exam.html이 index로 돌려보냄. 코드 값은 사용자에게 받아 상수만 저장(평문 미저장).
- 레이아웃: PC는 좌 시뮬레이터 / 우 답안지(폭 420px, 접기), 폰(<768px)은 하단 탭 [AIDU | 문항·답안], 상단 타이머 고정. 저장 키 `aicebasic.r{N}.{startedAt|answers|submitted}`.
- [ ] **Step 1: 실패 테스트** `grade.test.js`: `normalizeNumber(" 1,234.50 ")===1234.5`, 전각 `"１２.３"`→12.3, `gradeAnswer({type:"number",answer:12.34,tol:0.005},"12.34")` true / `"12.35"` false, text `"High_Protein "`==`"high_protein"`, `score` 합계 100 만점·80점 경계 pass. `timer.test.js`: `timeLeft(t0, t0+3599_000)===1`, 경과 초과 시 0.
- [ ] **Step 2:** FAIL → **Step 3:** 구현 → **Step 4:** PASS.
- [ ] **Step 5: 확인(브라우저):** 시작 → 답 입력 → 새로고침 후 시간·답 유지; startedAt을 61분 전으로 조작 후 새로고침 → 즉시 자동 제출 결과 화면; 375px 폭 탭 전환.
- [ ] **Step 6:** Commit `feat: 입장·타이머·답안지·채점`.

### Task 10: 문항 2회분 + 정답 자동 산출

**Files:**
- Create: `rounds/round{1,2}/questions.json`, `tools/answer_key.py`, `tests/py/test_answer_key.py`
- Modify: `tools/precompute.py`(질문 cfg를 questions.json의 `train` 필드에서 읽기)

**Interfaces:**
- questions.json 각 문항에 산출 지시 필드 `calc`(예: `{"kind":"stat","dataset":"processed","col":"x_IM","stat":"q3","group":{"col":"machine_type","value":"B"},"range":"all"}`, `{"kind":"ml","train":cfg,"metric":"Accuracy","model":"lr"}`, `{"kind":"dl","train":cfg,"metric":"accuracy"}`), `answer`는 `answer_key.py`가 채움.
- 문항 흐름(회차마다): 1 과제 유형(choice) · 2 범주형 아닌 것/숫자형 범주 함정(choice) · 3 입력 변수 개수(number) · 4 결측 있는 컬럼 수 또는 결측 비율(number) · 5 상관 최대 변수(choice, 히트맵) · 6 그룹 중앙값(number) · 7 그룹 비교 최대 범주(text) · 8 결측 대체+가공 저장 후 범주 최빈 비율(number, 8점) · 9 가공 데이터 그룹 Q3(number) · 10 분포 최빈 구간(choice) · 11 IQR 상한 기준값(number) · 12 ML 지시 학습 최고 모델(choice, 8점) · 13 ML 지표 값(number, 8점) · 14 DL 지표(number, tol 0.02, 8점) · 15 DL 중요 변수 상위 5 아닌 것(choice, 8점). 1회 분류 / 2회 회귀(12~14 지표는 R2·MAE). 배점 합 100 검증.
- 해설: "메뉴 경로 → 설정 → 확인 위치 + 흔한 실수" 2~4줄.
- [ ] **Step 1: 실패 테스트** `test_answers_filled`(모든 문항 answer 존재), `test_points_sum_100`, `test_choice_unique`(choice 정답 1개, 보기 4개 중복 없음), `test_answer_matches_js`(stat 문항은 `export_fixtures` 경로의 JS 계산 결과와 일치 — node 스크립트 호출).
- [ ] **Step 2:** FAIL → **Step 3:** 문항 작성 + `answer_key.py` + precompute 재실행 → **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: 모의고사 1·2회 문항과 자동 정답`.

### Task 11: 완주 검증 · AIDU 대조 · 배포

**Files:**
- Modify: 발견된 결함 파일, `index.html`(회차 카드), 루트 `README.md`(강사용 사용법 5줄)

- [ ] **Step 1:** AIDU 앱(computer use)에서 미확인 항목 확인: Standard Scaler 접미사, ordinal/onehot 접미사·결과 형식, iqr_filter 파라미터, 가공데이터 저장 이름 규칙. 다르면 Global Constraints와 코드 수정.
- [ ] **Step 2:** 1회·2회를 브라우저(PC 폭, 375px 폭)에서 처음부터 끝까지 시뮬레이터 조작만으로 풀어 15/15 정답 확인. 콘솔 오류 0.
- [ ] **Step 3:** `node --test tests/js/` 와 `pytest tests/py -q` 전부 PASS.
- [ ] **Step 4:** (사용자 `gh auth login` 완료 확인 후) `gh repo create sky1522/aice-basic-exam --public --source . --push`, `gh api -X POST repos/sky1522/aice-basic-exam/pages -f source[branch]=main -f source[path]=/`. 배포 URL에서 입장 → 1회 시작 → 데이터 가져오기까지 확인.
- [ ] **Step 5:** Commit·push `chore: 배포 점검 반영`.
