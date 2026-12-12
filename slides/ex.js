/* 예시 칩 <span class="ex" data-ex="키">에 마우스를 올리면 미니 데모 툴팁이 뜨고 자동 재생된다.
   마우스를 떼거나 장을 넘기면 닫히고 멈춤. 터치 화면은 탭으로 열고 닫기.
   새 데모: buildXxx(box, chip, T) 를 만들고 DEMOS에 [태그, 제목, 함수] 등록.
   T.after / T.loop / T.anim 으로 건 타이머는 툴팁이 닫힐 때 자동 정지.
   용어 풀이(.term)도 같은 툴팁을 쓴다 — 아래 TERMS 사전 참고. */
(function () {
  'use strict';
  /* ========== 용어 풀이: 장마다 처음 나온 어려운 용어에 점선 밑줄 → 마우스를 올리면 쉬운 설명 ==========
     TERMS[이름] = [영문·별칭, 설명, 예시(선택)]. ALIAS는 다른 표기 → TERMS 이름.
     자동 표시에서 빠지는 곳: 표지·차시 구분 장, 장 제목(h2·h3)에 이미 나온 용어, 퀴즈(.flip·.opts), 예시 데모 칩.
     한 장에 최대 12개. 자동으로 잘못 잡히는 곳은 HTML에 <span class="term" data-term="이름">글자</span>로 직접 적으면 그걸 씀. */
  var VIS_ENC = '<table class="tm-t"><tr><th>글자</th><th></th><th>urban</th><th>suburban</th><th>rural</th></tr>' +
    '<tr><td>urban</td><td>→</td><td><b>1</b></td><td>0</td><td>0</td></tr>' +
    '<tr><td>suburban</td><td>→</td><td>0</td><td><b>1</b></td><td>0</td></tr>' +
    '<tr><td>rural</td><td>→</td><td>0</td><td>0</td><td><b>1</b></td></tr></table>';
  var VIS_SCALE = '<table class="tm-t"><tr><th></th><th>원래 값</th><th></th><th>0~1로 맞춤</th></tr>' +
    '<tr><td>나이</td><td>22 · 41 · 60</td><td>→</td><td><b>0 · 0.5 · 1</b></td></tr>' +
    '<tr><td>소득</td><td>22,499 · 65,072 · 107,645</td><td>→</td><td><b>0 · 0.5 · 1</b></td></tr></table>';
  var TERMS = {
    '인코딩': ['Encoding', '글자로 된 값을 컴퓨터가 계산할 수 있는 <b>숫자로 바꾸는</b> 것. 모델은 숫자만 계산할 수 있어서, 범주형 값은 학습 전에 숫자로 바꿔야 합니다.', VIS_ENC + '<p class="tm-ex">AIDU 딥러닝에서는 인코더 <b>sparse</b>를 고르면 이렇게 바뀝니다.</p>'],
    '원-핫 인코딩': ['One-hot Encoding', '범주마다 칸을 하나씩 만들고 <b>해당하는 칸에만 1</b>, 나머지는 0을 넣는 방식. 번호 크기에 엉뚱한 의미가 생기지 않습니다.', VIS_ENC + '<p class="tm-ex">AIDU 딥러닝의 인코더 <b>sparse</b>가 이 방식입니다.</p>'],
    '레이블 인코딩': ['Label Encoding', '범주마다 0, 1, 2… <b>번호표</b>를 붙이는 방식. 간단하지만 "2가 1보다 크다"는 엉뚱한 의미가 생길 수 있습니다.', '예) urban = 0, suburban = 1, rural = 2'],
    '스케일링': ['Scaling', '단위·범위가 제각각인 숫자들을 <b>비슷한 범위로 맞추는</b> 것. 소득(수만)처럼 큰 숫자가 나이(수십)보다 중요해 보이는 착시를 막습니다.', VIS_SCALE + '<p class="tm-ex">시험 지문은 대부분 "스케일링 불필요" — 지시가 있을 때만 합니다.</p>'],
    'sparse': ['AIDU 인코더 설정', 'AIDU 딥러닝에서 범주형 Input에 고르는 <b>데이터 인코더</b> 값. 범주형 값을 <b>원-핫 인코딩</b>(해당 칸만 1)으로 바꿔 줍니다.', '지문 "범주형 변수는 sparse로" → 그대로 선택'],
    '디코더': ['Decoder', 'AIDU 딥러닝의 <b>출력(Output) 설정</b>. 모델이 낸 숫자를 결과 형태로 바꾸는 부분으로, 분류면 <b>classifier</b>를 고릅니다.'],
    'classifier': ['분류기', '결과를 <b>그룹(클래스) 중 하나로</b> 내는 모델. AIDU 딥러닝 출력 설정에서는 디코더 값으로 classifier를 고릅니다.'],
    'category': ['AIDU 데이터 유형', 'Output 데이터 유형을 <b>범주형</b>으로 정하는 값. 이걸 골라야 <b>분류</b>로 학습됩니다. (회귀면 numeric)'],
    'numeric': ['AIDU 데이터 유형', 'Output 데이터 유형을 <b>수치형</b>으로 정하는 값. <b>회귀</b> 문제에서 고릅니다. (분류면 category)'],
    '결측치': ['Missing Value', '<b>비어 있는 값(빈칸)</b>. 설문에 답을 안 했거나 기록이 빠진 경우입니다. 대부분의 모델은 빈칸을 계산하지 못해 학습 전에 채우거나 지웁니다.', '예) 소득 칸이 빈 직원 → AIDU에서는 <b>Missing</b> 개수로 표시'],
    '이상치': ['Outlier', '다른 값들과 <b>동떨어지게 튀는 값</b>. 입력 실수일 수도, 진짜 특별한 사건일 수도 있습니다.', '예) 용돈 3·4·5·5만 원 사이의 <b>100만 원</b>'],
    '종속변수': ['Target · Output · Y', 'AI가 <b>맞히려는 값</b>(정답 열). AIDU에서는 <b>Output</b>으로 지정합니다.', '예) 1회의 burnout_risk (번아웃 위험 1 / 정상 0)'],
    '독립변수': ['Input · X', '예측에 쓰는 <b>재료</b>가 되는 열들. AIDU에서는 <b>Input</b>.', '예) 나이·수면시간·근무시간으로 번아웃 위험을 예측'],
    '관측치': ['Observation', '표의 <b>한 줄(행)</b>에 담긴 대상 하나.', '예) 직원 1명, 하루치 기록 1일'],
    '레이블': ['Label', '데이터마다 붙어 있는 <b>정답 이름표</b>. 지도학습은 레이블이 있는 데이터로 배웁니다.', '예) 사진 → "사과", 메일 → "스팸"'],
    '범주형': ['Categorical', '정해진 <b>그룹 중 하나</b>를 나타내는 값. 숫자로 적혀 있어도 이름표 역할이면 범주형입니다.', '예) 지역(urban·rural), 등급 1·2·3, 위험 0/1'],
    '수치형': ['Numeric', '크기를 비교하고 <b>평균을 낼 수 있는</b> 숫자 값.', '예) 나이, 소득, 온도, 스트레스 점수 0~10'],
    '불리언': ['Boolean', '<b>참 / 거짓</b> 두 가지 값만 있는 것. 보통 1 / 0으로 바꿔 씁니다.', '예) VIP 여부, 구매 여부'],
    '표준편차': ['Standard Deviation · std', '값들이 평균에서 <b>얼마나 퍼져 있는지</b> 나타낸 숫자. 작으면 평균 근처에 모여 있고, 크면 넓게 흩어져 있습니다.', '예) 점수가 70·70·70이면 0, 40·70·100이면 훨씬 큼'],
    '중앙값': ['Median · 50%', '값을 크기순으로 줄 세웠을 때 <b>한가운데</b> 값. 튀는 값(이상치)에 잘 흔들리지 않습니다.', '예) 3·4·5·5·100 → 중앙값 5 (평균은 23.4)'],
    '최빈값': ['Mode · top', '가장 <b>많이 나온</b> 값. 범주형 결측치를 채울 때 씁니다(AIDU: most_frequent).', '예) urban · urban · rural → urban'],
    '사분위수': ['Quartile · Q1 · Q3', '값을 크기순으로 줄 세워 <b>네 덩어리로 나누는 경계</b>. Q1은 아래에서 25%, Q2는 중앙값(50%), Q3는 75% 지점.', '예) 100명을 키 순서로 세우면 25번째쯤 = Q1, 75번째쯤 = Q3'],
    'IQR': ['사분위 범위', '<b>Q3 − Q1</b>. 가운데 50% 데이터가 퍼진 폭으로, 이상치 기준(Q1 − 1.5×IQR, Q3 + 1.5×IQR)을 정할 때 씁니다.', '예) Q1 = 10, Q3 = 30 → IQR = 20'],
    '기술통계': ['Descriptive Statistics', '데이터를 <b>몇 개의 숫자로 요약</b>한 것 — 개수, 평균, 최솟값, 최댓값, 중앙값 등. AIDU의 기초정보분석 표가 이것입니다.'],
    '상관관계': ['Correlation', '두 변수가 <b>함께 움직이는 정도</b>. 상관계수로 −1 ~ +1 사이 숫자로 나타냅니다.', '+1에 가까우면 같이 커짐 · 0이면 관계 없음 · −1에 가까우면 반대로 움직임'],
    '음의 상관': ['Negative Correlation', '한쪽이 커질수록 <b>다른 쪽은 작아지는</b> 관계. 상관계수가 0보다 작고, "가장 강한 음의 상관" = 가장 작은 음수입니다.', '예) 기온 ↑ → 난방 전력 ↓'],
    '양의 상관': ['Positive Correlation', '한쪽이 커질수록 <b>다른 쪽도 커지는</b> 관계. 상관계수가 0보다 큽니다.', '예) 공부 시간 ↑ → 점수 ↑'],
    '분포': ['Distribution', '값들이 <b>어느 구간에 얼마나 몰려 있는지</b>의 모양.', '예) 하루 스마트폰 사용이 2~3시간에 가장 많이 몰림'],
    '히스토그램': ['Histogram', '값을 구간으로 나눠 <b>구간마다 개수</b>를 막대 높이로 그린 그래프. AIDU에서는 <b>분포차트</b>.'],
    '분포차트': ['AIDU 차트 · 히스토그램', '값을 구간으로 나눠 <b>구간마다 개수(빈도)</b>를 막대로 보여 주는 차트.', '지문 "가장 많은 구간", "빈도가 가장 높은" → 분포차트'],
    '히트맵': ['Heatmap', '여러 변수 사이의 <b>상관계수를 색</b>으로 칠한 표. 색이 진할수록 관계가 강합니다.', '지문 "상관관계", "양의/음의 상관" → 히트맵'],
    '박스차트': ['Box Plot', '중앙값·Q1·Q3·이상치를 <b>상자 모양</b>으로 보여 주는 그래프. 그룹끼리 비교하기 좋습니다.', '지문 "중앙값", "Q3", "이상치", "~별 비교" → 박스차트'],
    '산점도': ['Scatter Plot', '두 수치형 변수를 가로·세로축에 놓고 <b>점</b>으로 찍은 그래프. 점이 기울어진 방향으로 관계를 봅니다.'],
    'EDA': ['탐색적 데이터 분석', '모델을 만들기 전에 <b>표·그래프로 데이터를 먼저 살펴보는</b> 단계.', '예) 빈칸은 몇 개? 튀는 값은? 어떤 변수끼리 관계가 있나?'],
    '전처리': ['Preprocessing', '학습 전에 <b>데이터를 다듬는</b> 일 — 빈칸 채우기, 튀는 값 처리, 숫자 범위 맞추기, 글자를 숫자로 바꾸기.'],
    '머신러닝': ['Machine Learning', '사람이 규칙을 일일이 쓰는 대신, <b>데이터를 보고 컴퓨터가 스스로 규칙을 찾는</b> 방법.'],
    '딥러닝': ['Deep Learning', '머신러닝 중에서 <b>인공신경망을 여러 층 깊게</b> 쌓아 학습하는 방식. 사진·음성처럼 복잡한 데이터에 강합니다.'],
    '인공신경망': ['Neural Network', '뇌의 신경세포 연결을 흉내 낸 계산 구조. <b>노드(동그라미)</b>들이 층층이 연결되어 숫자를 주고받습니다.'],
    '지도학습': ['Supervised Learning', '<b>정답(레이블)이 있는</b> 데이터로 배우는 방법. 분류와 회귀가 여기에 속합니다.'],
    '비지도학습': ['Unsupervised Learning', '<b>정답 없이</b> 데이터끼리 비슷한 것을 묶거나 구조를 찾는 방법.', '예) 취향 비슷한 고객끼리 그룹 만들기'],
    '강화학습': ['Reinforcement Learning', '<b>시행착오</b>를 하며 보상을 많이 받는 행동을 스스로 익히는 방법.', '예) 알파고, 게임 AI'],
    '군집': ['Clustering', '정답 없이 <b>비슷한 것끼리 묶는</b> 것(비지도학습). AICE BASIC 실습에는 나오지 않습니다.'],
    '시계열': ['Time Series', '<b>시간 순서</b>대로 쌓인 데이터로 다음 값을 예측하는 문제. AICE BASIC 실습에는 나오지 않습니다.', '예) 날짜별 매출로 다음 주 매출 예측'],
    '분류': ['Classification', '정해진 <b>그룹 중 하나</b>를 맞히는 문제.', '예) 합격/불합격, 번아웃 위험/정상'],
    '회귀': ['Regression', '<b>연속된 숫자 값</b>(얼마일까?)을 맞히는 문제.', '예) 집값, 기온, 전력 사용량'],
    '알고리즘': ['Algorithm', '문제를 푸는 <b>방법·절차</b>. 여기서는 모델을 만드는 방식(의사결정나무, KNN 등)을 말합니다.'],
    '가중치': ['Weight', '입력마다 <b>얼마나 중요하게 볼지</b> 곱해 주는 숫자. 학습은 이 숫자를 조금씩 고쳐 가는 과정입니다.'],
    '편향': ['Bias', '계산 결과에 더해 주는 <b>기본값</b>. 가중치와 함께 학습 중에 고쳐집니다.'],
    '은닉층': ['Hidden Layer', '입력층과 출력층 <b>사이</b>의 층. 패턴을 찾는 계산이 여기서 일어납니다. AIDU의 FC 레이어 수 = 은닉층 개수.'],
    '노드': ['Node · 뉴런', '신경망 그림의 <b>동그라미 하나</b>. 숫자를 받아 계산한 뒤 다음 층으로 넘깁니다.'],
    '하이퍼파라미터': ['Hyperparameter', '학습 <b>전에 사람이 정해 주는</b> 설정값.', '예) 반복 횟수(Epochs), 묶음 크기(Batch Size), 드롭아웃'],
    'Epochs': ['에폭', '<b>전체 데이터를 몇 바퀴</b> 반복해서 학습할지. 지문에서는 "전체 데이터의 학습 횟수".', '예) Epochs 20 = 데이터 전체를 20번 봄'],
    'Batch Size': ['배치 크기', '가중치를 한 번 고칠 때 <b>데이터를 몇 개씩 묶어서</b> 볼지. 지문에서는 "가중치 업데이트에 사용되는 데이터 묶음".', '예) 데이터 1,000개 · Batch 100 → 한 바퀴에 10번 고침'],
    'Learning Rate': ['학습률', '가중치를 한 번에 <b>얼마나 크게 고칠지</b>(보폭). 너무 크면 정답을 지나치고, 너무 작으면 느립니다.'],
    '드롭아웃': ['Dropout', '과적합을 막으려고 학습 중 노드 일부를 <b>무작위로 끄는</b> 비율.', '예) 0.2 = 20%를 끔'],
    'Early Stop': ['조기 종료', '검증 성능이 더 좋아지지 않으면 <b>학습을 일찍 멈추는</b> 장치. 과적합을 막습니다.'],
    'FC 레이어': ['Fully Connected Layer', '앞 층의 모든 노드와 <b>빠짐없이 연결된</b> 층. AIDU에서 FC 레이어 <b>수</b> = 은닉층 개수, <b>크기</b> = 층마다 노드 수.'],
    'Optimizer': ['옵티마이저', '오차를 줄이도록 <b>가중치를 고치는 방법</b>. 보통 Adam을 씁니다.'],
    '활성함수': ['Activation Function', '노드가 계산한 값을 <b>다음으로 넘기기 전에 모양을 바꾸는</b> 함수. 출력층에서는 결과 형태(확률, 숫자)를 정합니다.', '지문이 정해 줌 — 분류 softmax, 회귀 relu'],
    'Softmax': ['소프트맥스', '여러 클래스의 점수를 <b>합이 1인 확률</b>로 바꿔 줍니다. 분류 출력에 씁니다.', '예) 정상 0.8 · 위험 0.2 → "정상"'],
    'Sigmoid': ['시그모이드', '어떤 값이든 <b>0~1 사이</b>로 바꿔 확률처럼 만들어 줍니다. 0.5를 기준으로 둘 중 하나를 고르는 분류에 씁니다.'],
    'ReLU': ['렐루', '음수는 <b>0</b>으로, 양수는 <b>그대로</b> 내보내는 함수. 회귀 문제에서 지문이 자주 지정합니다.'],
    '과대적합': ['Overfitting · 과적합', '훈련 데이터를 <b>통째로 외워서</b>, 처음 보는 데이터에서는 오히려 못 맞히는 상태.', '예) 문제집 답만 외운 학생'],
    '과소적합': ['Underfitting', '모델이 너무 단순해서 <b>패턴조차 못 배운</b> 상태. 훈련 데이터에서도 성적이 낮습니다.'],
    '일반화': ['Generalization', '<b>처음 보는 데이터</b>에서도 잘 맞히는 능력 = 진짜 실력.'],
    '교차검증': ['Cross Validation', '데이터를 여러 조각(fold)으로 나눠 <b>돌아가며 검증</b>하고 성능을 평균 내는 방법. 운 좋은 한 번의 점수에 속지 않게 합니다.'],
    'fold': ['폴드', '교차검증에서 데이터를 나눈 <b>조각</b>.', '예) fold 수 5 = 5조각으로 나눠 5번 검증'],
    'stratifiedkfold': ['Stratified K-Fold', '조각마다 <b>정답 비율</b>(예: 위험 26%)이 똑같도록 나누는 교차검증. 분류 문제에 씁니다.'],
    '혼동행렬': ['Confusion Matrix', '실제 정답과 모델의 예측을 <b>표로 맞대어</b>, 맞힌 것과 틀린 것의 개수를 칸마다 센 표. 대각선이 맞힌 개수입니다.'],
    '정확도': ['Accuracy', '전체 중 <b>맞힌 비율</b>. 클수록 좋습니다.', '예) 600명 중 522명 맞힘 → 0.87'],
    '정밀도': ['Precision', '"위험"이라고 <b>예측한 것 중</b> 진짜 위험인 비율. 헛짚지 않는 능력.'],
    '재현율': ['Recall', '<b>실제 위험군 중</b> 모델이 찾아낸 비율. 놓치지 않는 능력.'],
    'F1 Score': ['F1 점수', '정밀도와 재현율을 <b>함께 본</b> 점수(조화평균). 둘 중 하나라도 낮으면 F1도 낮아집니다.'],
    'MAE': ['평균 절대 오차', '오차 크기(부호 없이)의 <b>평균</b>. 작을수록 좋습니다.', '예) 오차 +2, −1, +3 → (2+1+3) ÷ 3 = 2'],
    'MSE': ['평균 제곱 오차', '오차를 <b>제곱해서 평균</b>. 큰 오차를 더 크게 벌줍니다. 작을수록 좋습니다.', '예) 오차 +2, −1, +3 → (4+1+9) ÷ 3 ≈ 4.67'],
    'RMSE': ['평균 제곱근 오차', 'MSE에 <b>제곱근</b>을 씌운 값. 원래 단위로 돌아와 읽기 쉽습니다. 작을수록 좋습니다.'],
    'R²': ['결정계수 · R-squared', '모델이 값의 변화를 <b>얼마나 설명하는지</b>. 1에 가까울수록 좋습니다.'],
    '오차': ['Error', '<b>실제값 − 예측값</b>. 0에 가까울수록 잘 맞힌 것.'],
    '손실': ['Loss', '모델이 <b>얼마나 틀렸는지</b>를 나타낸 숫자. 학습은 이 값을 줄여 가는 과정입니다.'],
    '변수 영향도': ['Feature Importance', '예측할 때 <b>어떤 변수가 크게 작용했는지</b> 순위로 보여 주는 결과.'],
    '시뮬레이션': ['Simulation', '가상의 값을 직접 넣어 보고 모델이 <b>뭐라고 예측하는지</b> 확인하는 기능.'],
    'AutoML': ['자동 머신러닝', '모델 고르기·설정 조정처럼 어려운 과정을 <b>자동으로</b> 해 주는 머신러닝.'],
    '노코드': ['No-code', '코딩 없이 <b>마우스 클릭</b>만으로 기능을 쓰는 방식.'],
    'GPU': ['그래픽 처리 장치', '그래픽카드의 계산 칩. 단순한 계산을 <b>동시에 아주 많이</b> 해서 딥러닝을 빠르게 돌립니다.'],
    '클라우드': ['Cloud', '내 컴퓨터 대신 인터넷 너머 <b>회사의 컴퓨터를 빌려</b> 쓰는 것.'],
    '빅데이터': ['Big Data', '스마트폰·센서·SNS 등에서 쏟아지는 <b>아주 많은 양</b>의 데이터.'],
    '튜링 테스트': ['Turing Test', '대화 상대가 <b>기계인지 사람인지 구분하지 못하면</b> 기계가 "생각한다"고 보자는 시험. 1950년 앨런 튜링이 제안했습니다.'],
    '전문가 시스템': ['Expert System', '전문가의 지식을 <b>"만약 ~이면 ~" 규칙</b>으로 사람이 직접 입력해 둔 AI.'],
    '생성형 AI': ['Generative AI', '글·그림·영상 등을 <b>새로 만들어 내는</b> AI.', '예) ChatGPT, 이미지 생성 AI'],
    '블랙박스': ['Black Box', '속이 안 보이는 상자처럼 <b>왜 그런 답을 냈는지 설명하기 어려운</b> 것.'],
    '에이전트': ['Agent', '강화학습에서 <b>행동하는 주체</b>. 환경 속에서 행동하고 보상을 받으며 배웁니다.', '예) 게임 캐릭터, 로봇'],
    'CSV': ['Comma-Separated Values', '<b>쉼표(,)로 칸을 나눈</b> 표 파일. 엑셀로도 열립니다.'],
    'UTF-8': ['문자 인코딩', '글자를 파일에 저장하는 <b>약속(규칙)</b> 중 하나. 파일과 규칙이 안 맞으면 한글이 깨지는데, 그때는 한글용 규칙인 CP949를 고릅니다.'],
    '구분자': ['Delimiter', '표 파일에서 <b>칸과 칸을 나누는 기호</b>. CSV는 쉼표(,).'],
    'Z-Score': ['표준점수', '평균에서 <b>표준편차 몇 개만큼</b> 떨어져 있는지 나타낸 점수. 보통 ±3을 넘으면 이상치로 봅니다.'],
    '조화평균': ['Harmonic Mean', '비율을 평균 낼 때 쓰는 방식. <b>작은 값 쪽으로 끌려가서</b>, 하나라도 낮으면 결과가 낮아집니다.'],
    'kWh': ['킬로와트시', '전력량 단위. <b>1kW짜리 전기를 1시간</b> 쓴 양.']
  };
  var ALIAS = {
    '데이터 인코더': 'sparse', '인코더': 'sparse', '신경망': '인공신경망', '뉴런': '노드',
    '상관계수': '상관관계', 'most_frequent': '최빈값', '과적합': '과대적합', '일반화 성능': '일반화',
    '교차 검증': '교차검증', 'Epoch': 'Epochs', 'Batch': 'Batch Size', '학습률': 'Learning Rate',
    'Dropout': '드롭아웃', '조기 종료': 'Early Stop', 'Adam': 'Optimizer', '활성 함수': '활성함수',
    'Accuracy': '정확도', 'Precision': '정밀도', 'Recall': '재현율', 'F1': 'F1 Score',
    '노코딩': '노코드', 'CP949': 'UTF-8', '제1사분위수': '사분위수', '제3사분위수': '사분위수'
  };
  function markTerms() {
    var lower = {}, keys = [];
    function add(k, canon) { lower[k.toLowerCase()] = canon; keys.push(k); }
    Object.keys(TERMS).forEach(function (k) { add(k, k); });
    Object.keys(ALIAS).forEach(function (k) { add(k, ALIAS[k]); });
    keys.sort(function (a, b) { return b.length - a.length; });
    var re = new RegExp(keys.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'gi');
    var isW = function (ch) { return !!ch && /[A-Za-z0-9_.\/-]/.test(ch); };   // 파일 이름 속 .csv 등은 제외
    var MAX = 12;   // 한 장에 밑줄 최대 개수 (정리 장이 밑줄로 뒤덮이지 않게)
    var SKIP = 'svg, script, style, h1, h2, .kicker, .tag, .ex, .term, .flip, .opts, aside.note, .ex-tip, button';
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll('.stage > .slide:not(.cover):not(.chapter)'), function (slide) {
      var used = {}, cnt = 0;
      // 제목(h2·h3)에 나온 용어 = 이 장이 바로 그 용어를 설명하는 장 → 밑줄 생략
      Array.prototype.forEach.call(slide.querySelectorAll('h2, h3'), function (h) {
        (h.textContent.match(re) || []).forEach(function (m) { used[lower[m.toLowerCase()]] = 1; });
      });
      Array.prototype.forEach.call(slide.querySelectorAll('.term[data-term]'), function (t) { used[t.dataset.term] = 1; out.push(t); });
      var walker = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT, null), nodes = [], n;
      while ((n = walker.nextNode())) if (n.nodeValue.trim() && !n.parentNode.closest(SKIP)) nodes.push(n);
      nodes.forEach(function (node) {
        var text = node.nodeValue, frag = null, last = 0, m;
        re.lastIndex = 0;
        while ((m = re.exec(text))) {
          var w = m[0], canon = lower[w.toLowerCase()], s = m.index, e = s + w.length;
          if (used[canon] || cnt >= MAX) continue;
          if (/^[A-Za-z0-9]/.test(w) && isW(text[s - 1])) continue;   // 영문 용어는 단어 경계에서만
          if (/[A-Za-z0-9]$/.test(w) && isW(text[e])) continue;
          used[canon] = 1; cnt++;
          if (!frag) frag = document.createDocumentFragment();
          frag.appendChild(document.createTextNode(text.slice(last, s)));
          var sp = document.createElement('span');
          sp.className = 'term'; sp.dataset.term = canon; sp.textContent = w;
          frag.appendChild(sp); out.push(sp);
          last = e;
        }
        if (frag) { frag.appendChild(document.createTextNode(text.slice(last))); node.parentNode.replaceChild(frag, node); }
      });
    });
    return out;
  }
  function fillTerm(chip) {
    var name = chip.dataset.term, t = TERMS[name];
    if (!t) return false;
    tip.className = 'ex-tip term-tip';
    tip.innerHTML = '<div class="ex-h"><span class="tag2">용어</span><b>' + name + '</b><span class="tm-en">' + t[0] + '</span></div>' +
      '<div class="ex-body"><p class="tm-d">' + t[1] + '</p>' +
      (t[2] ? (t[2].charAt(0) === '<' ? t[2] : '<p class="tm-ex">' + t[2] + '</p>') : '') + '</div>';
    return true;
  }

  var chips = Array.prototype.slice.call(document.querySelectorAll('.ex[data-ex]')).concat(markTerms());
  if (!chips.length) return;
  var NS = 'http://www.w3.org/2000/svg';
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  /* ---------- 지도학습 · 분류: 스팸 메일 ---------- */
  function buildSpam(box) {
    var rows = [[5, 'O', '모르는 사람', '스팸'], [0, 'X', '친구', '정상'], [8, 'O', '모르는 사람', '스팸'], [1, 'X', '학교', '정상']];
    box.innerHTML =
      '<table><tr><th class="in">링크 수</th><th class="in">"무료" 포함</th><th class="in">보낸 사람</th><th class="y">정답</th></tr>' +
      rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td class="y">' + r[3] + '</td></tr>'; }).join('') +
      '<tr class="new"><td>6</td><td>O</td><td>모르는 사람</td><td class="y">?</td></tr></table>' +
      '<div class="ex-cap"><b style="color:var(--blue)">파란 칸 = 입력</b>, <b style="color:#a8650a">주황 칸 = 정답</b>. 정답이 붙은 메일로 배운 뒤, 맨 아래 <b>새 메일</b>의 정답을 맞힙니다. ' +
      '나중에 입력은 <b>독립변수</b>, 정답은 <b>종속변수</b>라고 부릅니다.</div>';
    var cell = box.querySelector('tr.new td.y'), t;
    (function loop() {
      cell.textContent = '?'; cell.classList.remove('done');
      t = setTimeout(function () { cell.textContent = '스팸! (예측)'; cell.classList.add('done'); t = setTimeout(loop, 2600); }, 1300);
    })();
    return function () { clearTimeout(t); };
  }

  /* ---------- 지도학습 · 회귀: 집값 ---------- */
  function buildHouse(box) {
    var W = 484, H = 230, r = rng(7);
    var X = function (v) { return 52 + (v - 10) / 40 * 410; }, Y = function (p) { return 196 - (p - 1) / 9 * 178; };
    var price = function (x) { return 0.17 * x + 0.9; };
    var svg = S('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H });
    S('line', { x1: 52, y1: 196, x2: 466, y2: 196, stroke: '#c7ccd4' }, svg);
    S('line', { x1: 52, y1: 14, x2: 52, y2: 196, stroke: '#c7ccd4' }, svg);
    [10, 20, 30, 40, 50].forEach(function (v) { var t = S('text', { x: X(v), y: 214, 'text-anchor': 'middle', 'font-size': 12, fill: '#8f959e' }, svg); t.textContent = v + '평'; });
    [2, 4, 6, 8, 10].forEach(function (p) { var t = S('text', { x: 44, y: Y(p) + 4, 'text-anchor': 'end', 'font-size': 12, fill: '#8f959e' }, svg); t.textContent = p + '억'; });
    for (var i = 0; i < 14; i++) {
      var x = 12 + i * 2.7 + r() * 2, p = price(x) + (r() - 0.5) * 1.3;
      S('circle', { cx: X(x), cy: Y(p), r: 5, fill: '#0a6cff', opacity: .75 }, svg);
    }
    S('line', { x1: X(10), y1: Y(price(10)), x2: X(50), y2: Y(price(50)), stroke: '#f5a524', 'stroke-width': 3 }, svg);
    var vx = S('line', { stroke: '#f04646', 'stroke-dasharray': '4 4', 'stroke-width': 1.5 }, svg);
    var hy = S('line', { stroke: '#f04646', 'stroke-dasharray': '4 4', 'stroke-width': 1.5 }, svg);
    var dot = S('circle', { r: 8, fill: '#f04646', stroke: '#fff', 'stroke-width': 2 }, svg);
    var lab = S('text', { 'font-size': 15, 'font-weight': 800, fill: '#f04646' }, svg);
    box.appendChild(svg);
    box.insertAdjacentHTML('beforeend', '<div class="ex-cap">정답이 <b>숫자(가격)</b>라서 회귀. 점들의 흐름(주황 선)을 배워 두면, 새 집의 <b>평수만 넣어도 가격을 예측</b>합니다.</div>');
    var raf, t0 = performance.now();
    (function frame(now) {
      var x = 30 + 14 * Math.sin((now - t0) / 1300), p = price(x);
      var px = X(x), py = Y(p);
      vx.setAttribute('x1', px); vx.setAttribute('x2', px); vx.setAttribute('y1', 196); vx.setAttribute('y2', py);
      hy.setAttribute('x1', 52); hy.setAttribute('x2', px); hy.setAttribute('y1', py); hy.setAttribute('y2', py);
      dot.setAttribute('cx', px); dot.setAttribute('cy', py);
      lab.setAttribute('x', Math.min(px + 12, 330)); lab.setAttribute('y', py - 12);
      lab.textContent = Math.round(x) + '평 → 약 ' + p.toFixed(1) + '억';
      raf = requestAnimationFrame(frame);
    })(t0);
    return function () { cancelAnimationFrame(raf); };
  }

  /* ---------- 비지도학습 · 군집 ---------- */
  function buildCluster(box) {
    var W = 484, H = 236, r = rng(11), COLORS = ['#0a6cff', '#18b26b', '#f5a524'];
    var X = function (v) { return 40 + v / 100 * 430; }, Y = function (v) { return 206 - v / 100 * 190; };
    var centers = [[22, 72], [74, 78], [58, 22]], pts = [];
    centers.forEach(function (c) {
      for (var i = 0; i < 13; i++) pts.push({ x: c[0] + (r() + r() - 1) * 16, y: c[1] + (r() + r() - 1) * 16 });
    });
    var svg = S('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H });
    S('line', { x1: 40, y1: 206, x2: 472, y2: 206, stroke: '#c7ccd4' }, svg);
    S('line', { x1: 40, y1: 10, x2: 40, y2: 206, stroke: '#c7ccd4' }, svg);
    var tx = S('text', { x: 470, y: 224, 'text-anchor': 'end', 'font-size': 12, fill: '#8f959e' }, svg); tx.textContent = '월 구매 횟수 →';
    var ty = S('text', { x: 46, y: 20, 'font-size': 12, fill: '#8f959e' }, svg); ty.textContent = '↑ 1회 구매 금액';
    pts.forEach(function (p) { p.el = S('circle', { cx: X(p.x), cy: Y(p.y), r: 6, fill: '#b9bec6', style: 'transition: fill .35s' }, svg); });
    var cs = [], cg = [];
    for (var k = 0; k < 3; k++) {
      var g = S('g', { style: 'transition: transform .7s ease' }, svg);
      S('path', { d: 'M-9,-9 L9,9 M9,-9 L-9,9', stroke: '#1d2129', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      S('path', { d: 'M-9,-9 L9,9 M9,-9 L-9,9', stroke: COLORS[k], 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
      cg.push(g);
    }
    var step = S('text', { x: 470, y: 22, 'text-anchor': 'end', 'font-size': 14, 'font-weight': 800, fill: '#5f6670' }, svg);
    box.appendChild(svg);
    box.insertAdjacentHTML('beforeend', '<div class="ex-cap">정답(그룹 이름) 없이 <b>가까운 것끼리</b> 묶습니다. ✕ = 각 그룹의 중심 — 자리를 옮기며 묶음이 정리됩니다. 그룹 이름(예: 알뜰파 · 큰손파)은 사람이 나중에 붙입니다.</div>');
    function place() { cg.forEach(function (g, k) { g.style.transform = 'translate(' + X(cs[k][0]) + 'px,' + Y(cs[k][1]) + 'px)'; }); }
    var t, it;
    function reset() {
      cs = [[12, 30], [45, 50], [88, 45]]; it = 0;
      pts.forEach(function (p) { p.k = -1; p.el.setAttribute('fill', '#b9bec6'); });
      place(); step.textContent = '시작: 중심 3개를 아무 데나';
      t = setTimeout(assign, 1300);
    }
    function assign() {
      var changed = false; it++;
      pts.forEach(function (p) {
        var best = 0, bd = 1e9;
        cs.forEach(function (c, k) { var d = (p.x - c[0]) * (p.x - c[0]) + (p.y - c[1]) * (p.y - c[1]); if (d < bd) { bd = d; best = k; } });
        if (best !== p.k) { changed = true; p.k = best; p.el.setAttribute('fill', COLORS[best]); }
      });
      if (!changed) { step.textContent = '완성! 3개 그룹'; t = setTimeout(reset, 2800); return; }
      step.textContent = it + '단계: 가까운 중심 색으로 칠하기';
      t = setTimeout(move, 1000);
    }
    function move() {
      cs = cs.map(function (c, k) {
        var m = pts.filter(function (p) { return p.k === k; });
        if (!m.length) return c;
        return [m.reduce(function (s, p) { return s + p.x; }, 0) / m.length, m.reduce(function (s, p) { return s + p.y; }, 0) / m.length];
      });
      place(); step.textContent = it + '단계: 중심을 무리 한가운데로';
      t = setTimeout(assign, 1000);
    }
    reset();
    return function () { clearTimeout(t); };
  }

  /* ---------- 강화학습: 벽돌 깨기 ---------- */
  function buildRL(box) {
    var W = 300, H = 200, DPR = 2;
    box.innerHTML =
      '<div class="rl"><canvas width="' + W * DPR + '" height="' + H * DPR + '" style="width:' + W + 'px;height:' + H + 'px"></canvas>' +
      '<div class="rl-side"><span class="ep"></span><span class="msg"></span>' +
      '<div style="margin-top:auto;font-size:12.5px;color:var(--ink-faint);font-weight:700">보상(깬 벽돌 수)</div>' +
      '<svg class="bars" width="170" height="96" viewBox="0 0 170 96"></svg></div></div>' +
      '<div class="ex-cap">정답을 가르쳐 주지 않고 <b>벽돌을 깨면 점수(보상)</b>만 줍니다. 수없이 해 보며 공을 받아내는 요령을 <b>스스로</b> 터득 — 알파고도 같은 원리입니다.</div>' +
      '<a class="ex-link" href="https://www.youtube.com/watch?v=TmPfTpjtdgg" target="_blank" rel="noopener">▶ 원본 영상: 딥마인드 DQN 벽돌 깨기 (YouTube)</a>';
    var cv = box.querySelector('canvas'), ctx = cv.getContext('2d');
    ctx.scale(DPR, DPR);
    var elEp = box.querySelector('.ep'), elMsg = box.querySelector('.msg'), bars = box.querySelector('svg.bars');
    // 단계마다 난수 씨앗을 고정 → 매번 같은 장면(1회째: 바로 놓침, 100회째: 몇 개 깨고 놓침, 1000회째: 끝까지 받아냄)
    var STAGES = [{ name: '학습 1회째', skill: 0, limit: 420, seed: 6 }, { name: '학습 100회째', skill: 1, limit: 600, seed: 8 }, { name: '학습 1000회째', skill: 2, limit: 900, seed: 5 }];
    var scores = [0, 0, 0], st, ball, pad, bricks, frame, wanderT, wanderX, endT, raf, msgT = 0, r;
    function drawBars() {
      bars.innerHTML = '';
      STAGES.forEach(function (s, i) {
        var h = Math.min(70, scores[i] / 21 * 70), x = 8 + i * 56;
        S('rect', { x: x, y: 76 - h, width: 40, height: Math.max(h, 1), rx: 3, fill: i === st ? '#0a6cff' : '#86b6ff' }, bars);
        var v = S('text', { x: x + 20, y: 72 - h, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#1d2129' }, bars); v.textContent = scores[i];
        var l = S('text', { x: x + 20, y: 92, 'text-anchor': 'middle', 'font-size': 11, fill: '#5f6670' }, bars); l.textContent = ['1회', '100회', '1000회'][i];
      });
    }
    function startStage(i) {
      st = i; frame = 0; endT = 0; r = rng(STAGES[i].seed);
      pad = { x: W / 2 - 27, w: 54 };
      ball = { x: W / 2, y: 150, vx: (r() < .5 ? -1 : 1) * (1.4 + r() * 1.2), vy: -2.7 };
      bricks = [];
      for (var row = 0; row < 3; row++) for (var c = 0; c < 7; c++) bricks.push({ x: 8 + c * 41, y: 22 + row * 14, w: 38, h: 10, row: row });
      wanderX = W / 2; wanderT = 0;
      elEp.textContent = STAGES[i].name; elMsg.textContent = ''; drawBars();
    }
    function landingX() {
      var t = (184 - ball.y) / ball.vy, x = ball.x + ball.vx * t, lo = 4, hi = W - 4, span = hi - lo;
      x = (x - lo) % (2 * span); if (x < 0) x += 2 * span;
      return lo + (x > span ? 2 * span - x : x);
    }
    function control() {
      var s = STAGES[st].skill, c = pad.x + pad.w / 2, target, speed;
      if (s === 0) { if (--wanderT <= 0) { wanderX = 30 + r() * (W - 60); wanderT = 40 + r() * 40; } target = wanderX; speed = 1.4; }
      else if (s === 1) { target = ball.vy > 0 && ball.y > 80 ? ball.x : c; speed = 2.6; }
      else { target = ball.vy > 0 ? landingX() + (ball.vx > 0 ? -18 : 18) : ball.x; speed = 5; }
      var d = target - c; pad.x += Math.max(-speed, Math.min(speed, d));
      pad.x = Math.max(0, Math.min(W - pad.w, pad.x));
    }
    function step() {
      frame++;
      if (endT) { if (--endT === 0) { if (st < 2) startStage(st + 1); else { scores = [0, 0, 0]; startStage(0); } } return; }
      control();
      ball.x += ball.vx; ball.y += ball.vy;
      if (ball.x < 4) { ball.x = 4; ball.vx *= -1; }
      if (ball.x > W - 4) { ball.x = W - 4; ball.vx *= -1; }
      if (ball.y < 4) { ball.y = 4; ball.vy *= -1; }
      if (ball.vy > 0 && ball.y >= 180 && ball.y <= 190 && ball.x >= pad.x - 3 && ball.x <= pad.x + pad.w + 3) {
        ball.vy = -Math.abs(ball.vy);
        ball.vx = ((ball.x - (pad.x + pad.w / 2)) / (pad.w / 2)) * 2.8;
        if (Math.abs(ball.vx) < 0.9) ball.vx = ball.vx < 0 ? -0.9 : 0.9;
      }
      for (var i = 0; i < bricks.length; i++) {
        var b = bricks[i];
        if (ball.x > b.x - 3 && ball.x < b.x + b.w + 3 && ball.y > b.y - 3 && ball.y < b.y + b.h + 3) {
          bricks.splice(i, 1); ball.vy *= -1; scores[st]++; drawBars();
          elMsg.textContent = '+1 보상!'; elMsg.style.color = '#18b26b'; msgT = 30; break;
        }
      }
      if (msgT && --msgT === 0) elMsg.textContent = '';
      if (ball.y > H + 6) { elMsg.textContent = '놓쳤다! 😵'; elMsg.style.color = '#f04646'; msgT = 0; endT = 90; }
      else if (!bricks.length) { elMsg.textContent = '전부 깼다! 🎉'; elMsg.style.color = '#18b26b'; msgT = 0; endT = 90; }
      else if (frame > STAGES[st].limit) { elMsg.textContent = '시간 끝'; elMsg.style.color = '#5f6670'; msgT = 0; endT = 120; }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var rc = ['#f04646', '#f5a524', '#18b26b'];
      bricks.forEach(function (b) { ctx.fillStyle = rc[b.row]; ctx.fillRect(b.x, b.y, b.w, b.h); });
      ctx.fillStyle = '#e3e6eb'; ctx.fillRect(pad.x, 184, pad.w, 7);
      ctx.beginPath(); ctx.arc(ball.x, ball.y, 4, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    }
    startStage(0);
    var acc = 0;
    (function loop() { acc += 1.5; while (acc >= 1) { step(); acc--; } draw(); raf = requestAnimationFrame(loop); })(); // 1.5배속
    return function () { cancelAnimationFrame(raf); };
  }

  /* ---------- 공통 도우미 ---------- */
  var C = { blue: '#0a6cff', blued: '#0a4fbf', bluel: '#86b6ff', amber: '#f5a524', red: '#f04646', green: '#18b26b', axis: '#c7ccd4', ink: '#1d2129', soft: '#5f6670', faint: '#8f959e' };
  function tx(p, x, y, s, a) {
    var o = { x: x, y: y, 'font-size': 12, fill: C.faint };
    for (var k in a) o[k] = a[k];
    var t = S('text', o, p); t.textContent = s; return t;
  }
  function svgBox(box, w, h) { var s = S('svg', { width: w, height: h, viewBox: '0 0 ' + w + ' ' + h }); box.appendChild(s); return s; }
  function cap(box, html) { box.insertAdjacentHTML('beforeend', '<div class="ex-cap">' + html + '</div>'); }
  function stLine(box) { box.insertAdjacentHTML('beforeend', '<div class="ex-st"></div>'); return box.querySelector('.ex-st'); }
  function axes(svg, x0, y0, x1, y1) {
    S('line', { x1: x0, y1: y1, x2: x1, y2: y1, stroke: C.axis }, svg);
    S('line', { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.axis }, svg);
  }
  function gauss(r) { var u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function mix(a, b, t) {
    var h = function (c, i) { return parseInt(c.substr(i, 2), 16); };
    return 'rgb(' + [1, 3, 5].map(function (i) { return Math.round(h(a, i) + (h(b, i) - h(a, i)) * t); }).join(',') + ')';
  }
  function heatColor(c) { return c >= 0 ? mix('#ffffff', '#0a4fbf', c) : mix('#ffffff', '#f04646', -c); }
  function signed(v, d) { return (v < -0.004 ? '−' : v > 0.004 ? '+' : '') + Math.abs(v).toFixed(d); }
  function mkTimers() {
    var ts = [], rs = [], on = true;
    return {
      after: function (ms, fn) { ts.push(setTimeout(function () { if (on) fn(); }, ms)); },
      loop: function (fn) {
        var o = {}; rs.push(o);
        (function f(now) { if (!on) return; fn(now); o.id = requestAnimationFrame(f); })(performance.now());
      },
      anim: function (ms, fn, done) {
        var o = {}, t0 = performance.now(); rs.push(o);
        (function f(now) {
          if (!on) return;
          var p = Math.max(0, Math.min(1, (now - t0) / ms)); fn(p);
          if (p < 1) o.id = requestAnimationFrame(f); else if (done) done();
        })(t0);
      },
      stop: function () { on = false; ts.forEach(clearTimeout); rs.forEach(function (o) { cancelAnimationFrame(o.id); }); }
    };
  }
  function ease(p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }

  /* ========== 1일차 11번: 기계·금속 현장의 AI ========== */
  function buildDefect(box, chip, T) {
    var W = 484, H = 176, svg = svgBox(box, W, H), CAM = 242;
    var light = S('polygon', { points: '230,46 254,46 292,124 192,124', fill: 'rgba(10,108,255,.10)', style: 'transition: fill .2s' }, svg);
    S('rect', { x: 216, y: 12, width: 52, height: 34, rx: 6, fill: '#2b3038' }, svg);
    S('circle', { cx: 242, cy: 29, r: 9, fill: '#11151c', stroke: C.bluel, 'stroke-width': 3 }, svg);
    tx(svg, 276, 33, 'AI 카메라', { 'font-size': 13, 'font-weight': 700, fill: C.soft });
    S('rect', { x: 0, y: 146, width: W, height: 22, fill: '#3a3f47' }, svg);
    var belt = S('line', { x1: 0, y1: 157, x2: W, y2: 157, stroke: '#5d636d', 'stroke-width': 3, 'stroke-dasharray': '14 12' }, svg);
    var cnt = tx(svg, W - 6, 24, '', { 'text-anchor': 'end', 'font-size': 14, 'font-weight': 800, fill: C.ink });
    var hex = []; for (var a = 0; a < 6; a++) hex.push((21 * Math.cos(a * Math.PI / 3 + Math.PI / 6)).toFixed(1) + ',' + (21 * Math.sin(a * Math.PI / 3 + Math.PI / 6)).toFixed(1));
    var SEQ = [0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0], si = 0, ok = 0, bad = 0, parts = [];
    function setBad(p, b) { p.bad = b; p.crack.style.display = b ? '' : 'none'; p.judged = false; p.lab.textContent = ''; p.body.setAttribute('stroke', '#7c828c'); }
    function judge(p, count) {
      p.judged = true;
      p.lab.textContent = p.bad ? '불량 ✗' : '정상 ✓';
      p.lab.setAttribute('fill', p.bad ? C.red : C.green);
      p.body.setAttribute('stroke', p.bad ? C.red : C.green);
      if (!count) return;
      if (p.bad) bad++; else ok++;
      cnt.textContent = '정상 ' + ok + ' · 불량 ' + bad;
      light.setAttribute('fill', p.bad ? 'rgba(240,70,70,.25)' : 'rgba(24,178,107,.22)');
      T.after(350, function () { light.setAttribute('fill', 'rgba(10,108,255,.10)'); });
    }
    for (var i = 0; i < 6; i++) {
      var g = S('g', {}, svg), p = { x: -80 + i * 100, g: g };
      p.body = S('polygon', { points: hex.join(' '), fill: '#d5d9df', stroke: '#7c828c', 'stroke-width': 3 }, g);
      S('circle', { r: 7, fill: '#3a3f47' }, g);
      p.crack = S('path', { d: 'M-15,-9 L-6,-2 L-10,5 L0,10 L3,19', stroke: '#2b3038', 'stroke-width': 2.5, fill: 'none' }, g);
      p.lab = tx(g, 0, -30, '', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800 });
      setBad(p, SEQ[si++ % SEQ.length]);
      if (p.x > CAM) judge(p, false);
      parts.push(p);
    }
    cnt.textContent = '정상 0 · 불량 0';
    var last = performance.now(), off = 0;
    T.loop(function (now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      off -= 70 * dt; belt.setAttribute('stroke-dashoffset', off.toFixed(1));
      parts.forEach(function (p) {
        p.x += 70 * dt;
        if (p.x > 530) { p.x -= 600; setBad(p, SEQ[si++ % SEQ.length]); }
        if (!p.judged && p.x >= CAM) judge(p, true);
        p.g.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ',124)');
      });
    });
    cap(box, '카메라 사진(입력)을 보고 <b>정상 / 불량</b>(범주) 중 하나로 판별 = <b>분류</b>. 사람 눈으로 하루 수천 개 보던 검사를 AI가 쉬지 않고 합니다.');
  }

  function buildFailure(box, chip, T) {
    var W = 484, H = 196, svg = svgBox(box, W, H), r = rng(3);
    var L = 6, R = 384, MID = 100;
    S('rect', { x: L, y: 22, width: R - L, height: 156, rx: 6, fill: '#f7f8fa' }, svg);
    S('line', { x1: L, y1: MID, x2: R, y2: MID, stroke: C.axis }, svg);
    [-1, 1].forEach(function (s) { S('line', { x1: L, y1: MID + s * 52, x2: R, y2: MID + s * 52, stroke: C.red, 'stroke-dasharray': '5 4', opacity: .6 }, svg); });
    tx(svg, R - 6, MID - 57, '경고 기준', { 'text-anchor': 'end', fill: C.red, 'font-size': 11.5 });
    tx(svg, L, 194, '진동 센서 (실시간) →', { 'font-size': 12 });
    var line = S('polyline', { fill: 'none', stroke: C.blue, 'stroke-width': 2 }, svg);
    S('rect', { x: 414, y: 34, width: 36, height: 130, rx: 6, fill: '#eef0f3' }, svg);
    var bar = S('rect', { x: 414, width: 36, rx: 6, fill: C.green }, svg);
    tx(svg, 432, 24, '고장 위험', { 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: C.soft });
    var pct = tx(svg, 432, 186, '', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: C.ink });
    var status = tx(svg, L, 14, '', { 'font-size': 15, 'font-weight': 800 });
    var N = 150, buf = [], ph = 0, t0 = performance.now(), last = t0;
    for (var i = 0; i < N; i++) buf.push(0);
    T.loop(function (now) {
      var t = ((now - t0) / 1000) % 10, dt = Math.min(.05, (now - last) / 1000); last = now;
      var amp = t < 3.5 ? 9 : t < 7 ? 9 + (t - 3.5) / 3.5 * 55 : 64;
      if (t >= 8.4) amp = 9;
      ph += dt * 24;
      buf.shift(); buf.push(Math.sin(ph) * amp * (.75 + r() * .25) + (r() - .5) * 6);
      line.setAttribute('points', buf.map(function (v, k) { return (L + k * (R - L) / (N - 1)).toFixed(1) + ',' + (MID - Math.max(-72, Math.min(72, v))).toFixed(1); }).join(' '));
      var risk = Math.max(0, Math.min(1, (amp - 9) / 55)), h = 8 + risk * 122;
      bar.setAttribute('y', 164 - h); bar.setAttribute('height', h);
      bar.setAttribute('fill', risk > .7 ? C.red : risk > .35 ? C.amber : C.green);
      pct.textContent = Math.round(risk * 100) + '%';
      var s, c, op = 1;
      if (t >= 8.4) { s = '🔧 고장 전에 정비 완료 → 다시 정상'; c = C.green; }
      else if (risk > .7) { s = '⚠ 고장 예측! 지금 점검하세요'; c = C.red; op = (Math.floor(now / 300) % 2) ? 1 : .35; }
      else if (risk > .08) { s = '진동이 점점 커지는 중…'; c = '#c27c0e'; }
      else { s = '정상 가동'; c = C.green; }
      status.textContent = s; status.setAttribute('fill', c); status.style.opacity = op;
    });
    cap(box, '진동·온도 센서의 숫자(입력)로 <b>"곧 고장 / 정상"</b>(범주)을 판별 = <b>분류</b>. 고장 나기 <b>전에</b> 알려 주니 생산 라인이 멈추지 않습니다.');
  }

  function buildPower(box, chip, T) {
    var W = 484, H = 222, svg = svgBox(box, W, H), r = rng(21);
    var X = function (t) { return 52 + (t + 10) / 45 * 410; }, Y = function (k) { return 194 - (k - 10) / 60 * 176; };
    var kwh = function (t) { return 22 + 0.055 * (t - 15) * (t - 15); };
    axes(svg, 52, 14, 466, 194);
    [-10, 0, 10, 20, 30].forEach(function (v) { tx(svg, X(v), 212, v + '°C', { 'text-anchor': 'middle' }); });
    [20, 40, 60].forEach(function (k) { tx(svg, 44, Y(k) + 4, k, { 'text-anchor': 'end' }); });
    tx(svg, 58, 22, '↑ 하루 전력 사용량(kWh)', {});
    for (var i = 0; i < 22; i++) { var t = -9 + i * 2 + r() * 1.5, k = kwh(t) + (r() - .5) * 9; S('circle', { cx: X(t), cy: Y(k), r: 5, fill: C.blue, opacity: .75 }, svg); }
    var d = ''; for (var t2 = -10; t2 <= 35; t2++) d += (d ? 'L' : 'M') + X(t2).toFixed(1) + ',' + Y(kwh(t2)).toFixed(1);
    S('path', { d: d, fill: 'none', stroke: C.amber, 'stroke-width': 3 }, svg);
    var vx = S('line', { stroke: C.red, 'stroke-dasharray': '4 4', 'stroke-width': 1.5 }, svg);
    var dot = S('circle', { r: 8, fill: C.red, stroke: '#fff', 'stroke-width': 2 }, svg);
    var lab = S('text', { 'font-size': 15, 'font-weight': 800, fill: C.red }, svg);
    var t0 = performance.now();
    T.loop(function (now) {
      var t = 12 + 20 * Math.sin((now - t0) / 1500), k = kwh(t), px = X(t), py = Y(k);
      vx.setAttribute('x1', px); vx.setAttribute('x2', px); vx.setAttribute('y1', 194); vx.setAttribute('y2', py);
      dot.setAttribute('cx', px); dot.setAttribute('cy', py);
      var left = px > 300;
      lab.setAttribute('text-anchor', left ? 'end' : 'start');
      lab.setAttribute('x', left ? px - 14 : px + 14); lab.setAttribute('y', py - 12);
      lab.textContent = Math.round(t) + '°C → 약 ' + Math.round(k) + ' kWh';
    });
    cap(box, '덥거나 추우면 냉·난방 때문에 전력이 늘어 <b>U자 모양</b>. 정답이 <b>숫자(kWh)</b>라서 <b>회귀</b> — 실전 모의고사 2회가 바로 이 주제입니다.');
  }

  /* ========== 1일차 17번: 인공신경망 ========== */
  function buildNN(box, chip, T) {
    var W = 484, H = 226, svg = svgBox(box, W, H), r = rng(17);
    var COLS = [116, 210, 304, 396], ROWS = [[56, 112, 168], [34, 84, 134, 184], [34, 84, 134, 184], [76, 146]];
    var INL = ['수면 5h', '스트레스 8', '근무 55h'], ROUNDS = ['학습 1회째', '학습 10회째', '학습 100회째'], P = [0.42, 0.68, 0.93];
    var title = tx(svg, 4, 16, '', { 'font-size': 15, 'font-weight': 800, fill: C.blued });
    var edges = [];
    for (var l = 0; l < 3; l++) ROWS[l].forEach(function (ya) {
      ROWS[l + 1].forEach(function (yb) {
        var e = S('line', { x1: COLS[l], y1: ya, x2: COLS[l + 1], y2: yb, 'stroke-opacity': .5, style: 'transition: stroke-width .8s, stroke .8s' }, svg);
        e.w = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]; e.l = l; e.a = [COLS[l], ya]; e.b = [COLS[l + 1], yb];
        edges.push(e);
      });
    });
    function setW(k) { edges.forEach(function (e) { var w = e.w[k]; e.style.strokeWidth = (0.6 + Math.abs(w) * 3.4).toFixed(2); e.style.stroke = w >= 0 ? C.blue : C.red; }); }
    var nodes = ROWS.map(function (ys, l) {
      return ys.map(function (y) { return S('circle', { cx: COLS[l], cy: y, r: l === 3 ? 16 : 12, fill: l === 0 ? '#cfe2ff' : '#fff', stroke: l === 3 ? C.amber : C.blue, 'stroke-width': 3, style: 'transition: fill .25s' }, svg); });
    });
    INL.forEach(function (s, i) { tx(svg, COLS[0] - 18, ROWS[0][i] + 4, s, { 'text-anchor': 'end', 'font-size': 12.5, 'font-weight': 700, fill: C.ink }); });
    var outL = ROWS[3].map(function (y) { return tx(svg, COLS[3] + 22, y + 5, '', { 'font-size': 13.5, 'font-weight': 800, fill: C.ink }); });
    [['입력층', COLS[0]], ['은닉층', (COLS[1] + COLS[2]) / 2], ['출력층', COLS[3]]].forEach(function (a) { tx(svg, a[1], 220, a[0], { 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: C.soft }); });
    var dotsG = S('g', {}, svg), st = stLine(box);
    setW(0);
    function pulse(l, done) {
      var es = edges.filter(function (e) { return e.l === l; });
      var ds = es.map(function () { return S('circle', { r: 3.5, fill: C.amber }, dotsG); });
      T.anim(500, function (p) {
        es.forEach(function (e, i) { ds[i].setAttribute('cx', e.a[0] + (e.b[0] - e.a[0]) * p); ds[i].setAttribute('cy', e.a[1] + (e.b[1] - e.a[1]) * p); });
      }, function () { ds.forEach(function (d) { d.remove(); }); done(); });
    }
    function light(l, on) { nodes[l].forEach(function (n) { n.setAttribute('fill', on ? '#cfe2ff' : '#fff'); }); }
    function round(k) {
      title.textContent = ROUNDS[k];
      light(1, false); light(2, false); nodes[3].forEach(function (n) { n.setAttribute('fill', '#fff'); });
      outL.forEach(function (o) { o.textContent = ''; });
      st.innerHTML = '직원 한 명의 데이터를 넣고 층을 따라 계산 중…';
      pulse(0, function () {
        light(1, true);
        pulse(1, function () {
          light(2, true);
          pulse(2, function () {
            var pc = Math.round(P[k] * 100);
            outL[0].textContent = '위험 ' + pc + '%'; outL[1].textContent = '정상 ' + (100 - pc) + '%';
            nodes[3][0].setAttribute('fill', 'rgba(245,165,36,' + P[k] + ')');
            nodes[3][1].setAttribute('fill', 'rgba(245,165,36,' + (1 - P[k]) * .6 + ')');
            if (k < 2) {
              st.innerHTML = '정답은 <b style="color:#f04646">위험</b>인데 ' + pc + '%뿐 → 틀린 만큼 <b>가중치(선의 굵기·색)를 고칩니다</b>';
              T.after(1700, function () { setW(k + 1); T.after(1100, function () { round(k + 1); }); });
            } else {
              st.innerHTML = '위험 ' + pc + '% — <b style="color:#18b26b">정답에 가까워졌다! 🎯</b> 이 반복이 곧 <b>학습</b>';
              T.after(3200, function () { setW(0); T.after(900, function () { round(0); }); });
            }
          });
        });
      });
    }
    round(0);
    cap(box, '데이터가 층을 지나며 계산돼 예측이 나옵니다. 정답과 다르면 <b>가중치</b>(선)와 <b>편향</b>을 조금씩 고치고 다시 — 이 반복이 학습. <b style="color:#0a6cff">파랑</b>은 더하는 쪽, <b style="color:#f04646">빨강</b>은 빼는 쪽 가중치입니다.');
  }

  /* ========== 1일차 45번: 차트 4종 (가상 데이터: 우리 반) ========== */
  function buildScatterC(box, chip, T) {
    var W = 484, H = 216, svg = svgBox(box, W, H), r = rng(31);
    var X = function (v) { return 52 + v / 10 * 410; }, Y = function (v) { return 190 - (v - 30) / 70 * 172; };
    axes(svg, 52, 12, 466, 190);
    [0, 2, 4, 6, 8, 10].forEach(function (v) { tx(svg, X(v), 207, v + '시간', { 'text-anchor': 'middle' }); });
    [40, 60, 80, 100].forEach(function (v) { tx(svg, 44, Y(v) + 4, v, { 'text-anchor': 'end' }); });
    tx(svg, 58, 18, '↑ 시험 점수', {});
    tx(svg, 466, 180, '가로: 하루 공부 시간 →', { 'text-anchor': 'end' });
    var pts = [];
    for (var i = 0; i < 30; i++) {
      var v = .3 + r() * 9.4, s = Math.max(33, Math.min(99, 38 + 5.6 * v + gauss(r) * 7));
      pts.push(S('circle', { cx: X(v), cy: Y(s), r: 5.5, fill: C.blue, opacity: 0, style: 'transition: opacity .2s' }, svg));
    }
    var tl = S('line', { x1: X(0), y1: Y(38), x2: X(10), y2: Y(94), stroke: C.amber, 'stroke-width': 3, 'stroke-dasharray': 460, 'stroke-dashoffset': 460 }, svg);
    var msg = tx(svg, 70, 44, '공부할수록 점수 ↑ — 양의 관계', { 'font-size': 15, 'font-weight': 800, fill: C.blued, opacity: 0 });
    function run() {
      pts.forEach(function (p) { p.setAttribute('opacity', 0); });
      tl.setAttribute('stroke-dashoffset', 460); msg.setAttribute('opacity', 0);
      pts.forEach(function (p, i) { T.after(250 + i * 70, function () { p.setAttribute('opacity', .8); }); });
      T.after(250 + 30 * 70 + 200, function () {
        T.anim(700, function (q) { tl.setAttribute('stroke-dashoffset', 460 * (1 - q)); }, function () { msg.setAttribute('opacity', 1); T.after(3000, run); });
      });
    }
    run();
    cap(box, '두 <b>수치형</b> 변수의 관계를 점으로. 지문에 <b>"~할수록", "두 변수의 관계"</b>가 보이면 산점도.');
  }

  function buildHeatC(box, chip, T) {
    var V = ['공부', '수면', '게임', '점수'], M = [[1, .1, -.6, .8], [.1, 1, -.4, .3], [-.6, -.4, 1, -.5], [.8, .3, -.5, 1]];
    var W = 484, H = 206, svg = svgBox(box, W, H), X0 = 52, Y0 = 26, CS = 44;
    V.forEach(function (v, i) {
      tx(svg, X0 + i * CS + CS / 2, Y0 - 8, v, { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: C.soft });
      tx(svg, X0 - 8, Y0 + i * CS + CS / 2 + 5, v, { 'text-anchor': 'end', 'font-size': 13, 'font-weight': 700, fill: C.soft });
    });
    var cells = [];
    M.forEach(function (row, i) {
      row.forEach(function (c, j) {
        var g = S('g', { opacity: 0, style: 'transition: opacity .3s' }, svg);
        S('rect', { x: X0 + j * CS, y: Y0 + i * CS, width: CS, height: CS, fill: heatColor(c), stroke: '#fff', 'stroke-width': 2 }, g);
        tx(g, X0 + j * CS + CS / 2, Y0 + i * CS + CS / 2 + 5, c === 1 ? '1' : signed(c, 1).replace('+', ''), { 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 700, fill: Math.abs(c) > .55 ? '#fff' : C.ink });
        cells.push(g);
      });
    });
    var HL = [0, 1].map(function () { return S('rect', { width: CS, height: CS, fill: 'none', stroke: C.ink, 'stroke-width': 3.5, rx: 3, opacity: 0 }, svg); });
    var DG = S('path', { d: [0, 1, 2, 3].map(function (i) { return 'M' + (X0 + i * CS) + ',' + (Y0 + i * CS) + 'h' + CS + 'v' + CS + 'h-' + CS + 'z'; }).join(''), fill: 'none', stroke: C.ink, 'stroke-width': 3, 'stroke-dasharray': '5 4', opacity: 0 }, svg);
    var t1 = tx(svg, 262, 84, '', { 'font-size': 17, 'font-weight': 800 }), t2 = tx(svg, 262, 112, '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    var t3 = tx(svg, 262, 136, '', { 'font-size': 13, fill: C.soft });
    var STEPS = [
      { i: 0, j: 3, a: '가장 큰 양의 상관', b: '공부 ↔ 점수  0.8', c: '진한 파랑 = 함께 커짐', col: C.blued },
      { i: 0, j: 2, a: '가장 강한 음의 상관', b: '공부 ↔ 게임  −0.6', c: '진한 빨강 = 반대로 움직임', col: C.red },
      { d: 1, a: '대각선은 전부 1', b: '자기 자신과의 상관', c: '→ 답 찾을 때 무시!', col: C.soft }
    ];
    function show(k) {
      var s = STEPS[k];
      HL.forEach(function (h) { h.setAttribute('opacity', 0); }); DG.setAttribute('opacity', 0);
      if (s.d) DG.setAttribute('opacity', 1);
      else [[s.i, s.j], [s.j, s.i]].forEach(function (ij, n) { HL[n].setAttribute('x', X0 + ij[1] * CS); HL[n].setAttribute('y', Y0 + ij[0] * CS); HL[n].setAttribute('opacity', 1); });
      t1.textContent = s.a; t1.setAttribute('fill', s.col); t2.textContent = s.b; t3.textContent = s.c;
      T.after(2300, function () { if (k < 2) show(k + 1); else run(); });
    }
    function run() {
      cells.forEach(function (g) { g.setAttribute('opacity', 0); });
      HL.forEach(function (h) { h.setAttribute('opacity', 0); }); DG.setAttribute('opacity', 0);
      t1.textContent = t2.textContent = t3.textContent = '';
      cells.forEach(function (g, n) { T.after(200 + n * 55, function () { g.setAttribute('opacity', 1); }); });
      T.after(200 + 16 * 55 + 400, function () { show(0); });
    }
    run();
    cap(box, '여러 변수 사이의 <b>상관계수</b>를 색으로 한눈에. 지문에 <b>"상관관계", "양의/음의 상관"</b>이 보이면 히트맵.');
  }

  function buildBoxC(box, chip, T) {
    var W = 484, H = 222, svg = svgBox(box, W, H);
    var Y = function (v) { return 198 - (v - 10) / 90 * 182; };
    axes(svg, 44, 10, 470, 198);
    [20, 40, 60, 80, 100].forEach(function (v) { tx(svg, 36, Y(v) + 4, v, { 'text-anchor': 'end' }); });
    tx(svg, 50, 18, '↑ 수학 점수', {});
    var B = [{ n: '1반', lo: 45, q1: 60, md: 70, q3: 78, hi: 92 }, { n: '2반', lo: 52, q1: 65, md: 74, q3: 82, hi: 96 }, { n: '3반', lo: 40, q1: 55, md: 63, q3: 72, hi: 88, out: 16 }];
    B.forEach(function (b, i) {
      var cx = 96 + i * 88, hot = i === 2;
      S('line', { x1: cx, y1: Y(b.hi), x2: cx, y2: Y(b.lo), stroke: C.soft, 'stroke-width': 2 }, svg);
      [b.hi, b.lo].forEach(function (v) { S('line', { x1: cx - 13, y1: Y(v), x2: cx + 13, y2: Y(v), stroke: C.soft, 'stroke-width': 2 }, svg); });
      S('rect', { x: cx - 28, y: Y(b.q3), width: 56, height: Y(b.q1) - Y(b.q3), fill: hot ? '#cfe2ff' : '#eaf3ff', stroke: C.blue, 'stroke-width': 2 }, svg);
      S('line', { x1: cx - 28, y1: Y(b.md), x2: cx + 28, y2: Y(b.md), stroke: C.blued, 'stroke-width': 3 }, svg);
      if (b.out) S('circle', { cx: cx, cy: Y(b.out), r: 5, fill: '#fff', stroke: C.red, 'stroke-width': 2.5 }, svg);
      tx(svg, cx, 215, b.n, { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: C.soft });
    });
    var g = S('g', { style: 'transition: transform .45s ease' }, svg);
    S('path', { d: 'M0,0 l12,-7 v14 z', fill: C.ink }, g);
    var lab = tx(g, 18, 6, '', { 'font-size': 15, 'font-weight': 800, fill: C.ink });
    var STEPS = [[88, '위쪽 끝(경계 안 최댓값) 88'], [72, 'Q3 (위 25% 지점) = 72'], [63, '중앙값 (한가운데) = 63'], [55, 'Q1 (아래 25% 지점) = 55'], [16, '이상치 16 — 경계 밖 튀는 값', C.red]];
    var iq = tx(svg, 322, 30, '', { 'font-size': 13, fill: C.soft });
    var k = 0;
    (function nxt() {
      var s = STEPS[k];
      g.style.transform = 'translate(' + (96 + 2 * 88 + 32) + 'px,' + Y(s[0]) + 'px)';
      lab.textContent = s[1]; lab.setAttribute('fill', s[2] || C.ink);
      iq.textContent = k === 3 ? 'IQR = Q3 − Q1 = 72 − 55 = 17' : '';
      k = (k + 1) % STEPS.length;
      T.after(k === 0 ? 2400 : 1500, nxt);
    })();
    cap(box, '그룹별 분포를 상자로 비교. 지문에 <b>"중앙값", "Q1·Q3", "IQR", "이상치", "~별 비교"</b>가 보이면 박스차트.');
  }

  function buildHistC(box, chip, T) {
    var CN = [2, 4, 7, 11, 8, 5, 2, 1], W = 484, H = 222, svg = svgBox(box, W, H);
    var Y = function (n) { return 190 - n / 12 * 160; }, BW = 46, X0 = 56;
    axes(svg, X0 - 6, 14, 470, 190);
    [0, 4, 8, 12].forEach(function (n) { tx(svg, X0 - 12, Y(n) + 4, n, { 'text-anchor': 'end' }); });
    tx(svg, 56, 20, '↑ 학생 수', {});
    tx(svg, 470, 220, '가로: 하루 스마트폰 사용 시간 →', { 'text-anchor': 'end' });
    var bars = CN.map(function (n, i) {
      var x = X0 + i * (BW + 5);
      tx(svg, x + BW / 2, 206, i + '~' + (i + 1), { 'text-anchor': 'middle', 'font-size': 11.5 });
      return { r: S('rect', { x: x, y: 190, width: BW, height: 0, rx: 3, fill: C.bluel }, svg), v: tx(svg, x + BW / 2, 186, '', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: C.ink }), n: n };
    });
    var msg = tx(svg, 470, 40, '', { 'text-anchor': 'end', 'font-size': 15, 'font-weight': 800, fill: '#c27c0e' });
    function run() {
      msg.textContent = '';
      bars.forEach(function (b) { b.r.setAttribute('fill', C.bluel); b.v.textContent = ''; });
      T.anim(1400, function (p) {
        bars.forEach(function (b, i) {
          var q = ease(Math.max(0, Math.min(1, p * 1.8 - i * .1))), h = (190 - Y(b.n)) * q;
          b.r.setAttribute('y', 190 - h); b.r.setAttribute('height', h);
          b.v.setAttribute('y', 186 - h); b.v.textContent = q > .95 ? b.n : '';
        });
      }, function () {
        bars[3].r.setAttribute('fill', C.amber);
        msg.textContent = '가장 많은 구간: 3~4시간 (11명)';
        T.after(3200, run);
      });
    }
    run();
    cap(box, '값이 <b>어느 구간에 몇 개</b> 있는지 막대 높이로. 지문에 <b>"가장 많은 구간", "빈도가 가장 높은"</b>이 보이면 분포차트.');
  }

  /* ========== 1일차 49번: 상관계수 ↔ 점의 모양 ========== */
  function buildCorr(box, chip, T) {
    var R = [0.9, 0.5, 0, -0.5, -0.9];
    var LB = ['공부 시간 ↔ 시험 점수', '수면 시간 ↔ 컨디션', '키 ↔ 수학 점수', '게임 시간 ↔ 수면 시간', '결석 일수 ↔ 시험 점수'];
    var W = 484, H = 226, svg = svgBox(box, W, H), r = rng(41), N = 50, xs = [], zs = [];
    for (var i = 0; i < N; i++) { xs.push(gauss(r)); zs.push(gauss(r)); }
    function stdz(a) {
      var m = a.reduce(function (s, v) { return s + v; }, 0) / a.length;
      a = a.map(function (v) { return v - m; });
      var sd = Math.sqrt(a.reduce(function (s, v) { return s + v * v; }, 0) / a.length);
      return a.map(function (v) { return v / sd; });
    }
    xs = stdz(xs); zs = stdz(zs);
    var dp = xs.reduce(function (s, v, k) { return s + v * zs[k]; }, 0) / N;
    zs = stdz(zs.map(function (z, k) { return z - dp * xs[k]; }));   // x와 완전히 무관하게 → 표본 상관이 정확히 r
    var X = function (v) { return 146 + v * 44; }, Y = function (v) { return 112 - v * 38; };
    S('rect', { x: 10, y: 6, width: 272, height: 212, rx: 8, fill: '#f7f8fa' }, svg);
    S('line', { x1: 20, y1: 112, x2: 272, y2: 112, stroke: C.axis }, svg);
    S('line', { x1: 146, y1: 14, x2: 146, y2: 210, stroke: C.axis }, svg);
    var cs = xs.map(function () { return S('circle', { r: 5, fill: C.blue, opacity: .75 }, svg); });
    var cell = S('rect', { x: 318, y: 22, width: 120, height: 120, rx: 6, stroke: C.axis }, svg);
    var val = tx(svg, 378, 92, '', { 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 800 });
    tx(svg, 378, 16, '히트맵 칸', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: C.soft });
    var desc = tx(svg, 378, 170, '', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800 });
    var pair = tx(svg, 378, 196, '', { 'text-anchor': 'middle', 'font-size': 13, fill: C.soft, style: 'transition: opacity .3s' });
    function draw(rr) {
      var s = Math.sqrt(Math.max(0, 1 - rr * rr));
      cs.forEach(function (c, k) { var y = rr * xs[k] + s * zs[k]; c.setAttribute('cx', X(xs[k]).toFixed(1)); c.setAttribute('cy', Y(y).toFixed(1)); });
      cell.setAttribute('fill', heatColor(rr));
      val.textContent = signed(rr, 2); val.setAttribute('fill', Math.abs(rr) > .55 ? '#fff' : C.ink);
      if (rr > .2) { desc.textContent = '함께 커짐 ↗'; desc.setAttribute('fill', C.blued); }
      else if (rr < -.2) { desc.textContent = '반대로 움직임 ↘'; desc.setAttribute('fill', C.red); }
      else { desc.textContent = '관계 없음'; desc.setAttribute('fill', C.soft); }
    }
    var want = parseFloat(chip.dataset.r || '0.9'), cur = 0;
    R.forEach(function (v, k) { if (Math.abs(v - want) < Math.abs(R[cur] - want)) cur = k; });
    function hold() {
      draw(R[cur]); pair.textContent = '예: ' + LB[cur]; pair.style.opacity = 1;
      T.after(2300, function () {
        var a = R[cur], nx = (cur + 1) % R.length, b = R[nx];
        pair.style.opacity = 0;
        T.anim(b > a ? 1600 : 900, function (p) { draw(a + (b - a) * ease(p)); }, function () { cur = nx; hold(); });
      });
    }
    hold();
    cap(box, '점이 <b>오른쪽 위로 모일수록 +1</b>, 흩어질수록 <b>0</b>, <b>오른쪽 아래로 모일수록 −1</b>. 히트맵 칸의 숫자·색은 바로 이 모양을 요약한 값입니다.');
  }

  /* ========== 2일차 21번: 하이퍼파라미터 ========== */
  function buildEpochs(box, chip, T) {
    var W = 484, H = 228, svg = svgBox(box, W, H), NB = 12, EP = 10;
    tx(svg, 6, 18, '전체 데이터 (12개)', { 'font-size': 13, 'font-weight': 700, fill: C.soft });
    var blocks = [];
    for (var i = 0; i < NB; i++) blocks.push(S('rect', { x: 6 + i * 26, y: 28, width: 21, height: 24, rx: 4, fill: '#e5eefc', stroke: C.bluel }, svg));
    var epT = tx(svg, 478, 46, '', { 'text-anchor': 'end', 'font-size': 18, 'font-weight': 800, fill: C.blued });
    var CX = function (e) { return 52 + (e - 1) / (EP - 1) * 404; }, CY = function (l) { return 208 - l * 112; };
    axes(svg, 52, 72, 462, 208);
    tx(svg, 58, 84, '↑ 오차(loss)', {});
    tx(svg, 462, 224, 'Epoch →', { 'text-anchor': 'end' });
    var poly = S('polyline', { fill: 'none', stroke: C.amber, 'stroke-width': 3 }, svg), dots = S('g', {}, svg);
    var loss = [], pts;
    for (var e = 1; e <= EP; e++) loss.push(.85 * Math.exp(-.38 * (e - 1)) + .1);
    function epoch(e) {
      if (e > EP) { epT.textContent = 'Epochs = ' + EP + ' 완료'; T.after(2800, start); return; }
      epT.textContent = 'Epoch ' + e + ' / ' + EP;
      var sp = e <= 2 ? 110 : 40;
      blocks.forEach(function (b, i) { T.after(i * sp, function () { b.setAttribute('fill', C.blue); if (i) blocks[i - 1].setAttribute('fill', C.bluel); }); });
      T.after(NB * sp + 80, function () {
        blocks.forEach(function (b) { b.setAttribute('fill', '#e5eefc'); });
        pts.push(CX(e).toFixed(1) + ',' + CY(loss[e - 1]).toFixed(1)); poly.setAttribute('points', pts.join(' '));
        S('circle', { cx: CX(e), cy: CY(loss[e - 1]), r: 4.5, fill: C.amber }, dots);
        T.after(e <= 2 ? 400 : 160, function () { epoch(e + 1); });
      });
    }
    function start() { pts = []; poly.setAttribute('points', ''); dots.innerHTML = ''; epoch(1); }
    start();
    cap(box, '<b>Epoch 1 = 전체 데이터를 한 바퀴</b> 다 보고 배우기. 바퀴가 늘수록 오차가 줄어듭니다 — 너무 많이 돌리면 문제를 외워 버리는 과대적합.');
  }

  function buildBatch(box, chip, T) {
    var W = 484, H = 176, svg = svgBox(box, W, H), NB = 12, SIZES = [4, 2, 6];
    var title = tx(svg, 6, 22, '', { 'font-size': 18, 'font-weight': 800, fill: C.blued });
    var blocks = [];
    for (var i = 0; i < NB; i++) blocks.push(S('rect', { x: 6 + i * 28, y: 48, width: 22, height: 28, rx: 4, fill: '#eef0f3', stroke: C.axis, style: 'transition: fill .2s' }, svg));
    var brk = S('g', {}, svg);
    S('path', { d: 'M346,62 h26 m-8,-6 l8,6 l-8,6', stroke: C.soft, 'stroke-width': 2.5, fill: 'none' }, svg);
    var model = S('rect', { x: 380, y: 38, width: 98, height: 48, rx: 8, fill: '#fff', stroke: C.blue, 'stroke-width': 2.5, style: 'transition: fill .2s' }, svg);
    tx(svg, 429, 68, '모델 🧠', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: C.ink });
    var cnt = tx(svg, 6, 126, '', { 'font-size': 17, 'font-weight': 800, fill: C.ink });
    var sum = tx(svg, 6, 156, '', { 'font-size': 15, 'font-weight': 700, fill: '#c27c0e' });
    var LIGHT = ['#cfe2ff', '#fde3b0'], DARK = [C.blue, C.amber];
    function run(k) {
      var s = SIZES[k], n = NB / s, done = 0;
      title.textContent = 'Batch Size = ' + s; sum.textContent = ''; cnt.textContent = '가중치 업데이트: 0회';
      brk.innerHTML = '';
      blocks.forEach(function (b, i) { b.setAttribute('fill', LIGHT[Math.floor(i / s) % 2]); });
      for (var g = 0; g < n; g++) S('path', { d: 'M' + (7 + g * s * 28) + ',84 v6 h' + (s * 28 - 8) + ' v-6', stroke: C.soft, 'stroke-width': 1.5, fill: 'none' }, brk);
      (function nextBatch(g) {
        T.after(g === 0 ? 700 : 650, function () {
          if (g > 0) for (var i = (g - 1) * s; i < g * s; i++) blocks[i].setAttribute('fill', '#eef0f3');
          if (g === n) {
            sum.textContent = '데이터 12개 ÷ ' + s + '개씩 = 1 Epoch에 업데이트 ' + n + '회';
            T.after(2400, function () { run((k + 1) % SIZES.length); });
            return;
          }
          for (var j = g * s; j < (g + 1) * s; j++) blocks[j].setAttribute('fill', DARK[g % 2]);
          model.setAttribute('fill', '#fff4e0');
          T.after(260, function () { model.setAttribute('fill', '#fff'); });
          done++; cnt.textContent = '가중치 업데이트: ' + done + '회';
          nextBatch(g + 1);
        });
      })(0);
    }
    run(0);
    cap(box, '데이터를 <b>몇 개씩 묶어</b> 보고 가중치를 한 번 고칠지 = Batch Size. 묶음이 작으면 자주(조금씩) 고치고, 크면 드물게 고칩니다.');
  }

  function buildLR(box, chip, T) {
    var W = 484, H = 214, svg = svgBox(box, W, H);
    var X = function (w) { return 250 + w / 3.4 * 216; }, Y = function (l) { return 200 - l / 11.6 * 148; };
    var d = ''; for (var w = -3.4; w <= 3.401; w += .1) d += (d ? 'L' : 'M') + X(w).toFixed(1) + ',' + Y(w * w).toFixed(1);
    S('path', { d: d, fill: 'none', stroke: C.axis, 'stroke-width': 3 }, svg);
    S('circle', { cx: X(0), cy: Y(0), r: 4, fill: C.green }, svg);
    tx(svg, X(0), 214, '오차 최소 🎯', { 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: C.green });
    tx(svg, 478, 120, '← 가중치 →', { 'text-anchor': 'end' });
    var title = tx(svg, 6, 20, '', { 'font-size': 17, 'font-weight': 800 }), sub = tx(svg, 6, 42, '', { 'font-size': 14, 'font-weight': 700, fill: C.ink });
    var trail = S('g', {}, svg), ball = S('circle', { r: 9, fill: C.blue, stroke: '#fff', 'stroke-width': 2.5 }, svg);
    var SC = [
      { lr: 0.05, n: 10, t: '너무 작음', c: '#c27c0e', m: '한 걸음이 너무 작아 한참 걸림 🐢' },
      { lr: 0.35, n: 5, t: '적당함', c: C.green, m: '몇 걸음 만에 골짜기 바닥 도착 ✅' },
      { lr: 1.05, n: 6, t: '너무 큼', c: C.red, m: '바닥을 지나쳐 점점 튕겨 나감 💥' }
    ];
    function put(w, lift) { ball.setAttribute('cx', X(w)); ball.setAttribute('cy', Y(w * w) - 10 - (lift || 0)); }
    function run(k) {
      var s = SC[k], w = -2.6, i = 0;
      title.textContent = 'Learning Rate ' + s.lr + ' — ' + s.t; title.setAttribute('fill', s.c); sub.textContent = '';
      trail.innerHTML = ''; put(w);
      function step() {
        if (i >= s.n || Math.abs(w) > 3.3) { sub.textContent = s.m; T.after(2300, function () { run((k + 1) % SC.length); }); return; }
        var nw = w - s.lr * 2 * w, a = w, out = Math.abs(nw) > 3.4, b = out ? (nw > 0 ? 3.4 : -3.4) : nw;
        i++;
        S('circle', { cx: X(w), cy: Y(w * w), r: 3.5, fill: s.c, opacity: .75 }, trail);
        T.anim(Math.min(560, 220 + Math.abs(b - a) * 60), function (p) {
          put(a + (b - a) * p, Math.sin(Math.PI * p) * Math.min(42, Math.abs(b - a) * 12));
        }, function () { w = out ? b * 1.01 : nw; T.after(170, step); });
      }
      T.after(700, step);
    }
    run(0);
    cap(box, '가중치를 고칠 때의 <b>보폭</b>. 작으면 느리고, 너무 크면 골짜기 바닥(오차 최소)을 지나쳐 튕겨 나갑니다.');
  }

  function buildDropout(box, chip, T) {
    var W = 484, H = 234, svg = svgBox(box, W, H), r = rng(9);
    var COLS = [70, 190, 310, 420], ROWS = [[80, 130, 180], [42, 88, 134, 180, 218], [42, 88, 134, 180, 218], [102, 162]];
    var title = tx(svg, 6, 18, '', { 'font-size': 16, 'font-weight': 800, fill: C.blued });
    var edges = [];
    for (var l = 0; l < 3; l++) ROWS[l].forEach(function (ya, a) {
      ROWS[l + 1].forEach(function (yb, b) {
        edges.push({ el: S('line', { x1: COLS[l], y1: ya, x2: COLS[l + 1], y2: yb, stroke: C.blue, 'stroke-width': 1.6, 'stroke-opacity': .45, style: 'transition: stroke-opacity .3s' }, svg), ka: l + '-' + a, kb: (l + 1) + '-' + b });
      });
    });
    var nodes = ROWS.map(function (ys, l) {
      return ys.map(function (y) {
        var c = S('circle', { cx: COLS[l], cy: y, r: 13, fill: l === 3 ? '#fde3b0' : '#cfe2ff', stroke: l === 3 ? C.amber : C.blue, 'stroke-width': 3, style: 'transition: all .3s' }, svg);
        var x = tx(svg, COLS[l], y + 5, '✕', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: C.red, opacity: 0 });
        return { c: c, x: x, l: l };
      });
    });
    var round = 0;
    function apply(off) {
      nodes.forEach(function (layer, l) {
        layer.forEach(function (n, i) {
          var o = off[l + '-' + i];
          n.c.setAttribute('fill', o ? '#eef0f3' : (l === 3 ? '#fde3b0' : '#cfe2ff'));
          n.c.setAttribute('stroke', o ? '#c7ccd4' : (l === 3 ? C.amber : C.blue));
          n.x.setAttribute('opacity', o ? 1 : 0);
        });
      });
      edges.forEach(function (e) { e.el.setAttribute('stroke-opacity', off[e.ka] || off[e.kb] ? .06 : .45); });
    }
    (function tick() {
      round++;
      if (round > 6) {
        round = 0; apply({});
        title.textContent = '예측할 때는 → 노드를 전부 켭니다'; title.setAttribute('fill', C.green);
        T.after(2200, tick); return;
      }
      var off = {};
      [1, 2].forEach(function (l) {
        var pick = [0, 1, 2, 3, 4].sort(function () { return r() - .5; }).slice(0, 2);
        pick.forEach(function (i) { off[l + '-' + i] = true; });
      });
      apply(off);
      title.textContent = 'Dropout 0.4 — 학습 ' + round + '회째: 은닉 노드 40%를 무작위로 끔'; title.setAttribute('fill', C.blued);
      T.after(1100, tick);
    })();
    cap(box, '학습할 때마다 노드 일부를 <b>무작위로 꺼서</b> 몇몇 노드에만 기대지 못하게 → <b>과대적합 방지</b>. (시험 지문에선 0.2 = 20%가 흔함)');
  }

  /* ========== 2일차 22번: 대표 알고리즘 ========== */
  function buildTree(box, chip, T) {
    var W = 484, H = 214, svg = svgBox(box, W, H), E = {}, N = {};
    function edge(id, x1, y1, x2, y2, s) {
      E[id] = S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.axis, 'stroke-width': 3, style: 'transition: stroke .25s' }, svg);
      tx(svg, (x1 + x2) / 2 + (x2 > x1 ? 8 : -8), (y1 + y2) / 2 + 2, s, { 'text-anchor': x2 > x1 ? 'start' : 'end', 'font-size': 12.5, 'font-weight': 700, fill: C.soft });
    }
    function node(id, x, y, w, s, leaf) {
      N[id] = S('rect', { x: x - w / 2, y: y - 17, width: w, height: 34, rx: leaf ? 17 : 7, fill: '#fff', stroke: C.axis, 'stroke-width': 2.5, style: 'transition: fill .25s, stroke .25s' }, svg);
      N[id].leaf = leaf;
      tx(svg, x, y + 5, s, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: C.ink });
    }
    edge('L', 210, 50, 130, 96, '아니오'); edge('R', 300, 50, 360, 96, '예');
    edge('RL', 345, 130, 310, 176, '예'); edge('RR', 400, 130, 425, 176, '아니오');
    node('root', 252, 34, 194, '주 근무 50시간 초과?'); node('L', 118, 112, 110, '정상 🙂', 1);
    node('R', 370, 112, 168, '수면 6시간 미만?'); node('RL', 300, 192, 100, '위험 🔥', 1); node('RR', 428, 192, 96, '정상 🙂', 1);
    S('rect', { x: 4, y: 4, width: 146, height: 52, rx: 8, fill: '#f7f8fa', stroke: C.axis }, svg);
    var pn = tx(svg, 14, 24, '', { 'font-size': 14, 'font-weight': 800, fill: C.blued }), pv = tx(svg, 14, 45, '', { 'font-size': 13, fill: C.ink });
    var PS = [
      { n: '직원 A', v: '근무 55h · 수면 5h', p: ['root', 'R', 'RL'], e: ['R', 'RL'] },
      { n: '직원 B', v: '근무 38h · 수면 7h', p: ['root', 'L'], e: ['L'] },
      { n: '직원 C', v: '근무 52h · 수면 7.5h', p: ['root', 'R', 'RR'], e: ['R', 'RR'] }
    ];
    var k = 0;
    (function nextPerson() {
      var ps = PS[k]; k = (k + 1) % PS.length;
      Object.keys(N).forEach(function (id) { N[id].setAttribute('fill', '#fff'); N[id].setAttribute('stroke', C.axis); });
      Object.keys(E).forEach(function (id) { E[id].setAttribute('stroke', C.axis); });
      pn.textContent = ps.n; pv.textContent = ps.v;
      ps.p.forEach(function (id, i) {
        T.after(600 + i * 900, function () {
          if (i) E[ps.e[i - 1]].setAttribute('stroke', C.amber);
          var last = i === ps.p.length - 1, bad = id === 'RL';
          N[id].setAttribute('stroke', last ? (bad ? C.red : C.green) : C.amber);
          N[id].setAttribute('fill', last ? (bad ? '#ffeded' : '#e6f7ee') : '#fff4e0');
        });
      });
      T.after(600 + ps.p.length * 900 + 1600, nextPerson);
    })();
    cap(box, '<b>예/아니오 질문</b>을 이어 가며 판단 — 스무고개와 같습니다. 어떤 질문을 어떤 순서로 할지는 데이터에서 스스로 찾습니다. (예시)');
  }

  function buildForest(box, chip, T) {
    var W = 484, H = 204, svg = svgBox(box, W, H);
    var who = tx(svg, 242, 20, '', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: C.blued });
    var trees = [];
    for (var k = 0; k < 5; k++) {
      var cx = 58 + k * 92, g = S('g', { style: 'transition: opacity .25s' }, svg);
      [[0, 44, -18, 70], [0, 44, 18, 70], [-18, 70, -27, 96], [-18, 70, -9, 96], [18, 70, 9, 96], [18, 70, 27, 96]].forEach(function (s) {
        S('line', { x1: cx + s[0], y1: s[1], x2: cx + s[2], y2: s[3], stroke: '#7bc49a', 'stroke-width': 2 }, g);
      });
      [[0, 44, 7], [-18, 70, 6], [18, 70, 6], [-27, 96, 5], [-9, 96, 5], [9, 96, 5], [27, 96, 5]].forEach(function (c) {
        S('circle', { cx: cx + c[0], cy: c[1], r: c[2], fill: C.green }, g);
      });
      tx(g, cx, 118, '나무 ' + (k + 1), { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: C.soft });
      var v = S('g', { opacity: 0, style: 'transition: opacity .25s' }, svg);
      var vr = S('rect', { x: cx - 30, y: 128, width: 60, height: 26, rx: 13 }, v);
      var vt = tx(v, cx, 146, '', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800 });
      trees.push({ g: g, v: v, vr: vr, vt: vt });
    }
    var tally = tx(svg, 242, 192, '', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800 });
    var PS = [{ t: '직원 A · 근무 55h · 수면 6.5h', v: [1, 1, 0, 1, 0] }, { t: '직원 B · 근무 42h · 수면 7h', v: [0, 0, 1, 0, 0] }];
    var p = 0;
    (function nextPerson() {
      var ps = PS[p]; p = (p + 1) % PS.length;
      who.textContent = ps.t + ' → 위험? 정상?'; tally.textContent = '';
      trees.forEach(function (t) { t.v.setAttribute('opacity', 0); t.g.setAttribute('opacity', .45); });
      ps.v.forEach(function (bad, k) {
        T.after(500 + k * 520, function () {
          var t = trees[k];
          t.g.setAttribute('opacity', 1);
          t.vr.setAttribute('fill', bad ? '#ffeded' : '#e6f7ee'); t.vt.setAttribute('fill', bad ? C.red : C.green);
          t.vt.textContent = bad ? '위험' : '정상'; t.v.setAttribute('opacity', 1);
        });
      });
      T.after(500 + 5 * 520 + 400, function () {
        var nb = ps.v.reduce(function (s, x) { return s + x; }, 0), win = nb >= 3;
        tally.textContent = '위험 ' + nb + ' : 정상 ' + (5 - nb) + '  →  최종 ' + (win ? '위험' : '정상') + ' (다수결)';
        tally.setAttribute('fill', win ? C.red : C.green);
        T.after(2600, nextPerson);
      });
    })();
    cap(box, '데이터를 조금씩 다르게 뽑아 <b>나무 여러 그루</b>를 만들고 <b>다수결</b>. 한 그루가 틀려도 전체 답은 안정적입니다. (예시)');
  }

  function buildKNN(box, chip, T) {
    var W = 484, H = 214, svg = svgBox(box, W, H), r = rng(13), K = 3;
    var X = function (v) { return 46 + v / 100 * 420; }, Y = function (v) { return 190 - v / 100 * 174; };
    axes(svg, 46, 12, 470, 190);
    tx(svg, 52, 20, '↑ 스트레스', {}); tx(svg, 470, 206, '근무시간 →', { 'text-anchor': 'end' });
    S('circle', { cx: 360, cy: 18, r: 6, fill: C.blue }, svg); tx(svg, 370, 22, '정상', { 'font-size': 13, 'font-weight': 700, fill: C.ink });
    S('circle', { cx: 416, cy: 18, r: 6, fill: C.red }, svg); tx(svg, 426, 22, '위험', { 'font-size': 13, 'font-weight': 700, fill: C.ink });
    var pts = [];
    [[30, 34, 0], [68, 66, 1]].forEach(function (c) {
      for (var i = 0; i < 14; i++) {
        var p = { x: Math.max(4, Math.min(96, c[0] + gauss(r) * 13)), y: Math.max(6, Math.min(94, c[1] + gauss(r) * 13)), k: c[2] };
        p.el = S('circle', { cx: X(p.x), cy: Y(p.y), r: 6, fill: p.k ? C.red : C.blue, stroke: '#fff', 'stroke-width': 1.5, style: 'transition: stroke .2s' }, svg);
        pts.push(p);
      }
    });
    var lines = S('g', {}, svg);
    var ring = S('circle', { fill: 'rgba(245,165,36,.10)', stroke: C.amber, 'stroke-width': 2, 'stroke-dasharray': '5 4', r: 0 }, svg);
    var q = S('circle', { r: 10, fill: '#8f959e', stroke: C.ink, 'stroke-width': 2.5, opacity: 0 }, svg);
    var qt = tx(svg, 0, 0, '?', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#fff', opacity: 0 });
    var st = stLine(box), NEW = [[50, 50], [36, 62], [70, 42]], n = 0;
    (function nextQ() {
      var nq = NEW[n]; n = (n + 1) % NEW.length;
      var qx = X(nq[0]), qy = Y(nq[1]);
      lines.innerHTML = ''; ring.setAttribute('r', 0);
      pts.forEach(function (p) { p.el.setAttribute('stroke', '#fff'); p.el.setAttribute('stroke-width', 1.5); });
      q.setAttribute('cx', qx); q.setAttribute('cy', qy); q.setAttribute('fill', '#8f959e'); q.setAttribute('opacity', 1);
      qt.setAttribute('x', qx); qt.setAttribute('y', qy + 5); qt.setAttribute('opacity', 1);
      st.innerHTML = '새 직원 <b>?</b> — 위험일까, 정상일까?';
      var near = pts.map(function (p) { var dx = X(p.x) - qx, dy = Y(p.y) - qy; return { p: p, d: Math.sqrt(dx * dx + dy * dy) }; })
        .sort(function (a, b) { return a.d - b.d; }).slice(0, K);
      near.forEach(function (o, i) {
        T.after(900 + i * 450, function () {
          S('line', { x1: qx, y1: qy, x2: X(o.p.x), y2: Y(o.p.y), stroke: C.ink, 'stroke-width': 2 }, lines);
          o.p.el.setAttribute('stroke', C.ink); o.p.el.setAttribute('stroke-width', 3);
        });
      });
      T.after(900 + K * 450, function () {
        T.anim(400, function (p) { ring.setAttribute('cx', qx); ring.setAttribute('cy', qy); ring.setAttribute('r', (near[K - 1].d + 9) * p); });
        var nb = near.filter(function (o) { return o.p.k; }).length, bad = nb * 2 > K;
        q.setAttribute('fill', bad ? C.red : C.blue);
        st.innerHTML = '가까운 3명: <b style="color:#f04646">위험 ' + nb + '</b> : <b style="color:#0a6cff">정상 ' + (K - nb) + '</b> → <b>' + (bad ? '위험' : '정상') + '</b>으로 예측 (다수결)';
        T.after(2600, nextQ);
      });
    })();
    cap(box, '새 데이터와 <b>가장 가까운 K개</b>(여기선 3개)를 보고 다수결. K는 사람이 미리 정하는 하이퍼파라미터입니다. (예시)');
  }

  var DEMOS = {
    spam: ['지도학습 · 분류', '스팸 메일 판별', buildSpam],
    house: ['지도학습 · 회귀', '집값 예측', buildHouse],
    cluster: ['비지도학습 · 군집', '취향 비슷한 고객 묶기', buildCluster],
    rl: ['강화학습', '벽돌 깨기 게임 AI', buildRL],
    defect: ['분류 · 카메라', '불량품 검사', buildDefect],
    failure: ['분류 · 센서', '설비 고장 예측', buildFailure],
    power: ['회귀', '전력 사용량 예측', buildPower],
    nn: ['딥러닝', '신경망이 배우는 모습', buildNN],
    scatter: ['산점도', '두 변수의 관계', buildScatterC],
    heatmap: ['히트맵', '상관계수 지도', buildHeatC],
    boxplot: ['박스차트', '그룹별 분포 비교', buildBoxC],
    hist: ['분포차트', '값이 몰린 구간', buildHistC],
    corr: ['상관계수', '점의 모양 ↔ 숫자', buildCorr],
    epochs: ['하이퍼파라미터', 'Epochs — 몇 바퀴 반복?', buildEpochs],
    batch: ['하이퍼파라미터', 'Batch Size — 몇 개씩 묶어서?', buildBatch],
    lr: ['하이퍼파라미터', 'Learning Rate — 보폭', buildLR],
    dropout: ['하이퍼파라미터', 'Dropout — 노드 무작위 끄기', buildDropout],
    tree: ['알고리즘', 'Decision Tree — 스무고개', buildTree],
    forest: ['알고리즘', 'Random Forest — 다수결', buildForest],
    knn: ['알고리즘', 'KNN — 가장 가까운 이웃', buildKNN]
  };

  /* ---------- 툴팁 열기·닫기·위치 ---------- */
  var tip = null, curChip = null, stopFn = null, closeT = null, openT = null;
  function close() {
    clearTimeout(closeT);
    if (stopFn) { stopFn(); stopFn = null; }
    if (tip) tip.classList.remove('on');
    if (curChip) curChip.classList.remove('open');
    curChip = null;
  }
  function open(chip) {
    clearTimeout(closeT);
    if (curChip === chip) return;
    close();
    var slide = chip.closest('.slide'), d = chip.dataset.term ? null : DEMOS[chip.dataset.ex];
    if (!d && !TERMS[chip.dataset.term]) return;
    if (!tip || tip.parentNode !== slide) {
      tip = document.createElement('div'); tip.className = 'ex-tip';
      tip.addEventListener('mouseenter', function () { clearTimeout(closeT); });
      tip.addEventListener('mouseleave', later);
      slide.appendChild(tip);
    }
    if (d) {
      tip.className = 'ex-tip';
      tip.innerHTML = '<div class="ex-h"><span class="tag2">' + d[0] + '</span><b>' + d[1] + '</b></div><div class="ex-body"></div>';
      var T = mkTimers(), ret = d[2](tip.querySelector('.ex-body'), chip, T);
      stopFn = function () { T.stop(); if (typeof ret === 'function') ret(); };
    } else fillTerm(chip);
    curChip = chip; chip.classList.add('open');
    // 위치: 슬라이드(1280×720) 좌표로 계산 — 칩 위쪽, 공간이 없으면 아래쪽
    var sr = slide.getBoundingClientRect(), cr = chip.getBoundingClientRect(), k = sr.width / 1280;
    var cx = (cr.left + cr.right) / 2 / k - sr.left / k, top = (cr.top - sr.top) / k, bottom = (cr.bottom - sr.top) / k;
    var tw = tip.offsetWidth, th = tip.offsetHeight;
    var y = top - th - 12 >= 8 ? top - th - 12 : Math.min(720 - th - 8, bottom + 12);
    tip.style.left = Math.max(16, Math.min(1280 - tw - 16, cx - tw / 2)) + 'px';
    tip.style.top = y + 'px';
    tip.classList.add('on');
  }
  function later() { clearTimeout(closeT); closeT = setTimeout(close, 220); }
  chips.forEach(function (c) {
    c.addEventListener('mouseenter', function () {
      clearTimeout(openT);
      if (c.dataset.term) openT = setTimeout(function () { open(c); }, 120);   // 글을 읽다 스치기만 해도 뜨지 않게
      else open(c);
    });
    c.addEventListener('mouseleave', function () { clearTimeout(openT); later(); });
    c.addEventListener('click', function (e) { e.stopPropagation(); if (curChip === c) close(); else open(c); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  window.addEventListener('hashchange', close);
  // 다른 장으로 넘어가면(덱 엔진이 .active를 뺌) 닫고 애니메이션 정지
  var mo = new MutationObserver(function () { if (curChip && !curChip.closest('.slide').classList.contains('active')) close(); });
  chips.forEach(function (c) { mo.observe(c.closest('.slide'), { attributes: true, attributeFilter: ['class'] }); });
  document.addEventListener('pointerdown', function (e) { if (curChip && !e.target.closest('.ex-tip, .ex, .term')) close(); });
})();
