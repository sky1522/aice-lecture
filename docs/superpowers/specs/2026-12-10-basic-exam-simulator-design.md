# AICE BASIC 실전 모의고사 시뮬레이터 + 강의 작업공간 정리 — 설계

- 작성일: 2026-12-10
- 대상 출강: 경산 경북기계금속고 (12/15~17 1학년 112명·6개 반, 강사 6명 / 12/15~16 교사 연수 10명)
- 실제 시험: 12/17 11:30~12:30, 응시 예상 70명

---

## 1. 의도와 이유

학생들은 실제 시험(12/17) 전에 **"AIDU를 조작하면서 60분 안에 15문항을 푸는 경험"**을 여러 번 해봐야 한다.
지금 공개된 연습 수단(예: basic-mock.vercel.app)은 CSV를 내려받아 **실제 AIDU 데스크톱 앱에서** 분석하고 답만 웹에 적는 방식이라,
AIDU가 설치된 PC에서만 풀 수 있다. 학생들은 학교 PC뿐 아니라 **집·휴대폰에서도** 연습해야 한다.

그래서 **AIDU 화면과 동작을 웹 안에서 재현한 시뮬레이터 + 60분 타이머 + 답안지**를 하나의 HTML 사이트로 만들어
GitHub Pages에 올리고, 링크를 카톡으로 배포한다. 출강 기간이 끝나면 Pages를 내린다.

성공의 모습: 학생이 폰이나 집 PC에서 링크만 열고, AIDU와 같은 메뉴·옵션·함정을 그대로 겪으며 15문항을 60분 안에 풀고, 제출 즉시 점수·O/X·해설을 본다.
강사 6명이 같은 링크로 각자 반에서 쓸 수 있다.

## 2. 목표 / 비목표 / 안티목표

**목표**
- AIDU 메뉴 구조·용어·기본값·자동 전환 로직을 실제와 같게 재현 (아래 4장).
- 데이터 분석·가공은 **브라우저에서 실제 계산**. 같은 조작이면 실제 AIDU와 같은 숫자.
- ML/DL 학습 결과는 **Python(sklearn·LightGBM·Keras)으로 미리 계산**해 JSON으로 탑재.
- 60분 카운트다운, 객관식·숫자·글자 답안, 자동 저장, 시간 종료 시 자동 제출, 채점·해설.
- PC·태블릿·폰 모두 동작. 설치·로그인 없음.
- 12/15 첫 수업 전까지 **모의고사 2회분**(분류 1, 회귀 1). 시간이 남으면 회차 추가.

**비목표 (이번 범위 아님)**
- 텍스트/이미지 데이터 학습, 비지도학습(차원축소·군집), 워드클라우드 — 메뉴는 보이되 "시험 범위 외" 비활성.
- 서버·계정·성적 수집. (점수는 학생 브라우저에만 저장)
- 기존 BASIC 7일 사이트·slides 덱 개편 — 별도 작업으로 진행.

**안티목표 (기술적으로 돌아가도 실패인 것)**
- 정답 경로만 동작하고 다른 옵션을 누르면 아무 반응이 없는 "재생기".
- 실제 AIDU와 기본값·용어·함정이 달라서, 연습한 대로 했다가 실전에서 틀리게 만드는 것.
- 이패스 교재·타 강사 모의고사 문항을 그대로 옮기는 것 (저작권, 리포는 public).
- 폰에서 글씨가 깨지거나 조작이 불가능한 것.

## 3. 제약

- 오늘 12/10, 첫 수업 12/15 08:50, 시험 12/17 11:30. **실질 구현 기간 4일.**
- 정적 사이트(빌드 없음, 기존 저장소 컨벤션과 동일). 차트는 CDN의 plotly.js(실제 AIDU도 plotly 사용 → 모양이 비슷해짐).
- GitHub Pages는 public 리포만 무료 → 별도 public 리포. 입장코드는 정적 해시 비교라 **형식적 장치**일 뿐.
- 문항·데이터는 전부 자작. 데이터는 시드 고정 Python 스크립트로 생성(재현 가능).
- 학생 PC 사양·브라우저 미상 → 데이터 2,000~5,000행 이하, 계산은 즉시(<1초).

## 4. 실제 AIDU에서 관찰한 로직 (2026-12-10, 데스크톱 앱 직접 조작)

AIDU = Electron 데스크톱 앱 + Python 커널(sklearn, LightGBM, TensorFlow, imblearn, plotly 번들). 메뉴:

| 메뉴 | 관찰 내용 (재현 대상) |
|---|---|
| 홈 | 새 작업 만들기(테이블 데이터 학습만 활성), 기존 작업공간 카드 |
| 데이터 가져오기 | 로컬 CSV/XLSX/TSV/TXT, 인코딩(UTF-8/CP949/EUC-KR), 구분자 / 데이터셋 목록(크기·인코딩·구분자·시각) |
| 데이터 분석 › 기초정보분석 | 작업 데이터, 컬럼 체크(전체), **데이터 범위 슬라이더 기본 1000행**(최대=전체행). 결과: 전체(num_of_obs, num_of_var, missing_cell, missing_cell_ratio, duplicated_rows(_ratio)), 유형 개수(numeric/object/category/datetime/timedeltas/boolean), 컬럼별 기술통계(size, distinct, distinct(%), missing, missing(%), zeros, zeros(%), mean, median, sum, sd, skewness, minimum, maximum), 분위수(min, 5th_per, q1, median, q3, 95th_per, max), 최빈값 상위 5(값·빈도·비율), 히스토그램(범주형은 가로 바차트) |
| 데이터 분석 › 시각화분석 | 유형: 산점도 / 히트맵(피어슨 상관, 소수 3자리, RdBu) / 박스차트(Y 1개·X·Hue, 호버에 max·upper fence·q3·median·q1·lower fence·min) / 분포차트(X·Hue, 히스토그램) / 워드클라우드. 데이터 범위 기본 1000 |
| 데이터 분석 › 비지도학습 | 차원축소(PCA, t-SNE)·군집분석 — 범위 외 |
| 데이터 분석 › 데이터샘플보기 | 컬럼·범위·인덱스 표시 → 페이지 단위 표 |
| 데이터 가공 | 컬럼 1개 선택(컬럼별 삭제 버튼) → 우측 통계. 수치형: 결측값 대체(most_frequent/median/mean/constant → **`_IM`**), Scale 조정(Min-Max → **`_MS`**, Standard), 데이터 변환(quantile_transformer(uniform, n_quantiles) → **`_QT1`**, numeric_transformer, kbins_discretizer), 데이터 필터링(missing_filter=결측 행 제거·새 컬럼 없음, iqr_filter, percentile_filter). 범주형: 결측값 대체(most_frequent/constant), 데이터 변환(ordinal_encoder/onehot_encoder), 필터링, Regex 추출. 흐름: [보기] → 토스트("적용 시 X_IM 컬럼이 추가됩니다") + before/after 표 또는 전/후 히스토그램 → [적용] → [가공데이터 저장] → 새 데이터셋 `원본명_processed.csv` |
| AI 모델 학습 › 머신러닝 | Output 1개/Input/제외 컬럼(↑↓ 이동). **타깃이 int64면 데이터 유형 자동 Numeric → 모델 유형 Regression, 교차검증 kfold, 회귀 모델 목록**. Categorical로 바꾸면 Classification·stratifiedkfold·분류 모델(Logistic Regression, KNN, Decision Tree, Random Forest, LightGBM). 이상치 제외 여부(포함/제외), 학습 데이터 비율(10~95%, 기본 0.7), 교차검증 유형(stratifiedkfold/kfold/timeseries), fold 수(2~10, 기본 10), 타깃 불균형 처리(없음/RandomUnderSampler/RandomOverSampler/SMOTE), 모델 Parameter(sort: Accuracy/AUC/Recall/…, cross_validation: true). 결과: 표(Index, Model, Accuracy, AUC, Recall, Prec., F1, Kappa, MCC, TT(Sec)) ↔ [차트 보기] Model Comparison 막대, [모델 저장] 이름 입력 모달 |
| AI 모델 학습 › 딥러닝 | 컬럼 선택 시 컬럼별 설정. Output: 데이터 유형(Numerical/Category), 디코더(regressor/classifier), 활성함수(softmax/sigmoid/linear/relu/tanh), FC 레이어 수(0~10, 기본 0), FC 레이어 크기(기본 256), 드롭아웃(기본 0). **Category로 바꾸면 classifier+softmax 자동**. Input 범주형: 인코더 dense/sparse, 임베딩 크기 50, 드롭아웃 / 수치형: 인코더 passthrough/dense. 학습 파라미터: Epochs(기본 10), Batch Size(128), Early Stop(5), Optimizer(adam), Learning Rate(0.001), 교차검증 fold(1). 결과: 텍스트 지표(`===== 타깃 =====` accuracy, loss, overall_stats(macro/micro/weighted F1·precision·recall, kappa), per_class_stats …) ↔ [차트 보기] Learning Curve·Confusion Matrix·Entropy·F1 Frequency·Combined Learning Curve, [모델 저장]. 저장 안 하고 이동하면 경고 모달 |
| AI 모델 활용 | 작업 데이터, 모델 선택(삭제/다운로드), 활용: 모델 학습 결과(Model Comparison 차트)·시뮬레이션(입력값 폼 → 예측값 표)·예측하기(예측 데이터 선택 → 결과). 모델 정보: Input/Output Features 이름·타입 |

**시험 함정으로 직접 재현할 것**: 데이터 범위 기본 1000행 / 숫자 타깃의 회귀 자동 전환 / `_IM` 등 새 컬럼과 원본 컬럼 공존 / 가공 데이터 저장을 안 하면 다음 문항 데이터가 없음 / DL 출력 유형 Category 전환.

## 5. 접근 방식 (검토한 셋, 선택: C)

| | 방식 | 장단점 |
|---|---|---|
| A | 모든 기능(ML/DL 포함)을 JS로 실제 계산 | 무엇을 눌러도 동작 / ML·DL 수치가 AIDU와 달라지고 4일 안에 불가 |
| B | 정답 경로 결과 화면만 미리 만들어 재생 | 가장 빠름 / 다른 옵션이 무반응 → 안티목표 |
| **C (채택)** | **분석·가공은 JS 실시간 계산, ML/DL은 Python 사전계산 결과를 설정 조합 키로 조회** | 점수 대부분이 갈리는 분석·가공은 진짜 조작 / 학습 결과는 실제 라이브러리 값. 사전계산하지 않은 조합은 지원 불가 |

사용자(강사)가 C를 선택. HTML 사이트를 GitHub에 배포해 어디서나 접속하는 방식도 사용자가 결정.

## 6. 설계

### 6.1 저장소와 폴더

```
C:\dev\aice-basic-exam\          ← 새 public GitHub 리포 (Pages: main /root)
  index.html                     # 입장코드 → 회차 목록
  exam.html                      # 시험 화면 (?round=1)
  assets/
    exam.css                     # 색·폰트 토큰은 aice-lecture/assets/style.css 값 재사용
    sim/                         # AIDU 시뮬레이터 (화면별 모듈)
      store.js                   # 작업공간 상태: 데이터셋 목록, 컬럼 dtype, 가공 이력, 저장 모델
      stats.js                   # 기술통계·분위수·상관·히스토그램 계산 (pandas/plotly 규칙과 동일)
      pages/*.js                 # home, import, basic-info, viz, sample, process, ml, dl, use
    exam/                        # 타이머·답안지·채점·결과
  rounds/round1/
    data.csv                     # 문제 데이터
    questions.json               # 문항·보기·정답·허용오차·해설
    ml_results.json, dl_results.json   # 사전계산 학습 결과 (조합 키 → 결과)
  tools/                         # (Pages에 노출돼도 무방) Python 생성기
    make_data.py                 # 시드 고정 가상 데이터 생성
    precompute.py                # 가공 시나리오 재현 → ML/DL 학습 → JSON 출력
    answer_key.py                # 정답 자동 산출 (손계산 금지, 데이터와 정답 불일치 방지)
```

### 6.2 화면

- **PC(≥1024px)**: 상단 바(회차명, 남은 시간, 제출) / 좌측 AIDU 시뮬레이터(실제와 같은 사이드바 아이콘·펼침 메뉴·좌 설정/우 결과 2단) / 우측 답안지 패널(접기 가능, 문제 상황·데이터 설명·15문항).
- **폰(<768px)**: 상단 고정 타이머 + 하단 탭 [AIDU | 문항·답안]. AIDU 화면은 설정 → 결과를 세로로 쌓음. 표는 가로 스크롤.
- 시작 전 안내(60분·15문항·80점) → [시험 시작]부터 카운트다운. 새로고침해도 남은 시간·답안 유지(localStorage, 회차별 키).
- 제출 또는 0초 → 자동 채점 → 점수, 합격(≥80) 여부, 문항별 O/X·정답·해설, [다시 풀기].

### 6.3 시뮬레이터 동작 규칙

- 작업공간은 회차마다 1개. 시작 시 데이터셋 목록은 비어 있고, [데이터 가져오기]에서 회차 CSV를 "파일 선택"하는 동작으로 등록(실제 파일 선택 대화상자 대신 회차 데이터 1개를 고르는 목록).
- 통계 계산 규칙은 pandas 기본값과 맞춤: sd=표본표준편차(ddof=1), skewness=pandas skew, 분위수=선형 보간(numpy 기본). 박스차트 fence=Q1−1.5·IQR / Q3+1.5·IQR을 데이터 범위 안으로 클램프(plotly 규칙).
- 데이터 범위 슬라이더는 **앞에서부터 N행**을 사용(기본 1000).
- 가공: 각 처리는 [보기]로 미리보기 → [적용]으로 새 컬럼 추가(접미사는 4장 표). [가공데이터 저장] 시 현재 컬럼 상태로 `원본명_processed.csv` 데이터셋 생성. 이후 분석·학습 화면의 "작업 데이터 선택"에 나타남.
- ML/DL [학습 시작] → 현재 설정을 **정규화한 조합 키**(데이터셋의 가공 이력 서명 + 정렬된 Input 컬럼 + Output + 데이터 유형 + 비율 + 교차검증·fold + 불균형 + 이상치 + 선택 모델들 / DL은 컬럼별 설정 + 학습 파라미터)로 사전계산 JSON 조회.
  - 적중: AIDU와 같은 표·차트·텍스트 지표 표시. 1~2초 가짜 로딩.
  - 미적중: 원인을 알려주지 않는 AIDU식 일반 오류 모달("학습 중 오류가 발생했습니다. 설정을 확인한 후 다시 시도해 주세요.") — 실전과 같은 느낌 유지(사용자 결정). 사전계산 범위를 넓혀 미적중 자체를 줄인다.
- 사전계산 범위: 각 학습 문항의 **지시 설정** + **대표 실수**(① 데이터 유형 미전환 ② 원본 컬럼(결측 포함)을 Input에 남김 ③ 가공 전 데이터 선택 ④ 불균형/비율 기본값 그대로).
- AI 모델 활용: 저장 모델의 학습 결과 차트, 모델 정보 표. 시뮬레이션은 Logistic/Linear Regression만(계수 JSON으로 브라우저 계산), 나머지는 "모의환경 미지원".

### 6.4 문항

- 실제 시험 흐름을 따른 15문항: 과제 유형(분류/회귀) → 변수 구분 → 결측·기초통계 → 상관(히트맵) → 그룹별 비교(박스) → 결측 대체 후 가공 저장 → 가공 데이터로 분위수/IQR 이상치 기준 → 분포(구간) → ML 학습·지표 → DL 학습·지표 → 중요 변수/해석.
- 형식: 객관식 4지, 숫자(소수점 규칙 명시, 허용오차 ±0.005 / DL 근삿값 문항은 ±0.02), 글자(대소문자·공백 무시).
- 주제는 학생 맥락에 맞춰 제조 분야: **1회 "CNC 설비 고장 예측(분류)"**, **2회 "금속 부품 가공 시간 예측(회귀)"**.
- 정답은 `answer_key.py`가 데이터와 시뮬레이터와 같은 규칙으로 자동 산출하고, 시뮬레이터 화면에 보이는 값과 교차 검증한다.
- 각 문항에 해설(어느 메뉴에서 무엇을 눌러야 하는지 + 자주 하는 실수).

### 6.4.1 수치 일치 범위와 배점 (내 판단)

- **분석·가공 수치 = 실제 AIDU와 동일**(pandas/numpy/plotly 규칙 재현, 실제 앱과 대조 검증).
- **ML/DL 수치 = 시뮬레이터 내부 일관성만 보장.** 실제 AIDU 결과 화면은 PyCaret `compare_models`(ML)·Ludwig(DL) 출력 형식이라, 같은 숫자를 내려면 그 엔진·버전·시드 절차를 복제해야 함 → 4일 일정상 불가.
  사전계산은 sklearn·LightGBM(ML), Keras 또는 sklearn MLP(DL)로 하고 **화면 형식(표 컬럼·텍스트 지표·차트 이름)만 AIDU와 동일**하게 맞춘다. 학생은 우리 데이터의 값을 실제 AIDU 값과 비교할 일이 없으므로 학습 효과에 지장 없음. 정답은 같은 JSON에서 `answer_key.py`가 추출.
- **배점:** 실제 시험처럼 차등. 개념·통계·시각화 10문항 × 6점 = 60점, 가공 저장·ML·DL 등 조작형 5문항 × 8점 = 40점. 합계 100, 80점 이상 합격.
- **AIDU 재확인:** 구현 중 Claude가 이 PC의 AIDU를 computer use로 직접 조작해 8장의 미확인 항목을 확인한다(사용자 작업 불필요).

### 6.5 배포·운영

- 입장코드: SHA-256 해시 비교(정적). 코드는 강사가 카톡으로 공지.
- 리포 생성·푸시·Pages 활성화는 Claude가 `gh`로 수행(사용자 승인, 사용자가 `gh auth login` 후).
- 강사 사전 검수 없음(사용자 결정) → `answer_key.py` 자동 정답 산출 + 시뮬레이터 화면값 교차 검증 + 브라우저로 2회분 직접 완주 테스트를 배포 조건으로 삼는다. 수업 중 오류는 즉시 수정·재배포.
- 12/14 밤까지 배포 → 강사 6명에게 링크 공유 → 12/17 시험 후 Pages 비활성(필요 시 리포 private 전환).
- 루트에 `robots.txt` Disallow + `noindex` 메타.

### 6.6 이번 대화에서 정해진 것과 내 판단

- 사용자 결정: GitHub Pages HTML, 폰·집·학교 어디서나, AIDU 로직 재현, 60분 타이머·답안 체크, 접근방식 C.
- 사용자 결정(빌더 검토 후): Claude가 리포 생성·Pages 활성화 / 사전 검수 없이 배포 / 미적중 조합은 AIDU식 일반 오류.
- 내 판단: 별도 리포 `aice-basic-exam` / 2회분 우선 / 제조 주제 / ML·DL은 내부 일관성(6.4.1) / 배점 6점×10 + 8점×5 / 비지도·워드클라우드·텍스트·이미지 비활성 / 정적 입장코드.

## 7. 강의 작업공간 정리 (이 저장소)

현재 루트에 BASIC 원자료와 GENERATIVE 자료(`aice_gen`, 3.9GB, 영상 포함)가 섞여 있다. Associate 자료는 없음.

```
C:\dev\aice-lecture\                  ← git, public (BASIC 7일 사이트 — 주소 유지 위해 루트 구조 그대로)
  index.html, day*.html, assets/, slides/, downloads/, docs/
  _materials/                         ← .gitignore (원자료, 절대 커밋 금지)
    basic/   교재 스캔 PDF, books/(이패스), 채유정 PPT 3종, 일정 캡처
    gen/     aice_gen 전체 이동 (_work 상대경로 구조 유지)
    associate/  (빈 폴더, 추후)
C:\dev\aice-basic-exam\               ← 새 리포 (6장)
```

- 이동 후 CLAUDE.md·README의 `books/` 경로와 .gitignore 갱신. README의 "자격 유효 3년"을 "BASIC 영구"로 수정.
- `aice_gen/_work` 스크립트에 절대경로 없음을 확인(상대경로라 폴더째 이동 안전).

## 8. 빌더에게 맡기는 것

- JS 모듈 내부 구조, CSS 세부, 가짜 로딩 연출, 아이콘 그리기.
- 가상 데이터의 구체 분포·컬럼 수(10~15개, 결측 3~5%, 숫자형 범주 함정 1개 이상, 이상치 포함).
- 미세 확인이 필요한 AIDU 세부(Standard Scaler·인코더 접미사, kbins/numeric_transformer 파라미터, iqr/percentile 필터 파라미터, DL 중요 변수 표시 위치)는 실제 AIDU를 다시 조작해 확인 후 반영.
