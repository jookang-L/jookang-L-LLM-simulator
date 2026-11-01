/* 8단계 정리·프롬프트 연결 */
'use strict';
STAGES.push({
  short: '정리',
  render(root) {
    const FLOW = [
      ['데이터 확인', '컴퓨터에게 뉴스 제목 1,400개와 제목마다 정답 주제를 준다.', ''],
      ['손질·쪼개기', '글을 정리하고 조각으로 자른다. 띄어쓰기로도, 형태소라는 작은 말 단위로도 자를 수 있다.', ''],
      ['개수 세기', '제목 한 줄은 칸마다 몇 번 나왔는지 적은 숫자 줄이다.', '표현 방법'],
      ['무게 달기', '점수는 개수 × 무게이고, 무게는 주제를 모른다.', '표현 방법'],
      ['분류하기', '공부용 제목에서 단서를 배우고, 처음 보는 제목으로 채점한다.', '분류 알고리즘'],
      ['틀린 것 읽기', '틀린 이유는 가설로 쓰고 실험으로 확인한다.', ''],
      ['트랜스포머', '순서와 다른 조각의 정보를 반영해 문맥에 맞는 표현을 만드는 신경망 구조다.', '신경망 구조'],
    ];
    // example(뉴스 제목) 완성형 프롬프트: 1~6단계 전체. 각 줄에 "빼면 생기는 문제"를 붙였다.
    const LINES = [
      ['나는 파이썬 기초만 아는 고등학생이야. Google Colab에서 pandas, scikit-learn, plotly만 사용해서(모두 Colab에 기본으로 있어) 코드를 짜 줘. 단계마다 셀을 나누고, 줄마다 쉬운 한국어 주석을 달아 줘.', '코드가 어려워지거나, Colab에 없는 도구를 쓰라고 할 수 있어요.'],
      ['데이터는 Colab 왼쪽 파일 탭에 올린 example.csv야. pd.read_csv("example.csv")로 읽어 줘. 열은 title(뉴스 제목), topic_idx(주제 번호), topic(주제 이름)이고, 주제는 7개야. 처음 5줄과 주제별 개수를 먼저 보여 줘.', '파일 이름이나 열 이름을 AI가 마음대로 지어내서 코드가 실행되지 않을 수 있어요.'],
      ['입력은 df["title"], 정답은 df["topic"]이야. topic_idx는 정답을 번호로 바꾼 것이니까 입력에서 빼 줘.', '정답 번호가 입력에 들어가면 정답을 미리 알려 준 시험이 돼요.'],
      ['제목을 정리하고 쪼개는 tokenize 함수를 만들어 줘. 규칙: ① 영어는 소문자로 ② 한글·영어·숫자가 아닌 글자는 공백으로(re.sub(r"[^가-힣a-z0-9]+", " ", text)) ③ 띄어쓰기로 자르기(split()). 예시 제목 3개를 넣은 결과도 보여 줘.', '수업과 다른 규칙으로 잘라서 결과를 시뮬레이터와 비교할 수 없어요.'],
      ['원문 제목을 먼저 학습용 80%, 평가용 20%로 나눠 줘(train_test_split, 주제 비율 유지 stratify, random_state=42). 두 묶음의 개수와 주제별 개수를 출력해 줘.', '시험용 제목이 없어서 처음 보는 제목으로 채점할 수 없어요.'],
      ['학습용에서만 사전과 무게(IDF)를 만들고(TfidfVectorizer(analyzer=tokenize)로 fit_transform), 평가용은 같은 도구로 transform만 해 줘. 사전의 조각 수도 출력해 줘.', '시험 문제를 미리 보고 공부한 셈이 되어 점수가 실제보다 좋아 보일 수 있어요.'],
      ['LogisticRegression(max_iter=1000, random_state=42)으로 학습해 줘.', '수업과 다른 방법을 쓰면 결과를 서로 비교하기 어려워요.'],
      ['평가용으로만 정확도를 계산하고, "학습용에서 가장 많은 주제만 답하기"의 정확도와 나란히 보여 줘. 혼동행렬은 labels=model.classes_로 계산해서 plotly 히트맵으로 그려 줘(행=정답, 열=예측, 양쪽 축에 같은 순서의 주제 이름, 칸마다 숫자 표시 text_auto=True).', '결과를 눈으로 확인할 수 없어서 코드가 맞게 됐는지 알 수 없어요.'],
      ['주제마다 모델이 배운 단서(계수가 큰 조각) 8개를 plotly 가로 막대그래프로 보여 줘. 그래프 제목과 축 이름은 한국어로 써 줘.', '컴퓨터가 무엇을 보고 주제를 정했는지 알 수 없어요.'],
      ['틀린 평가 제목을 최대 10개까지 제목·정답·예측 표로 보여 줘. 각 제목을 tokenize한 뒤 vectorizer.vocabulary_에 없는 조각을 별도 열에 목록으로 표시해 줘. 틀린 이유는 가설 2개로 쓰고 단정하지 마.', '오답을 읽고 원인을 생각해 볼 재료가 없어요.'],
    ];
    const MORE_OPT = [
      ['쪼개는 방법을 형태소로 바꾸기', 'kiwipiepy로 정리한 글을 형태소로 나누고, 품사가 NNG·NNP·VV·VA·XR·SL·SN·MAG·XPN인 조각만 남기는 tokenize_kiwi를 따로 만들어 줘(태그 끝의 -R, -I는 떼기). 기본 tokenize는 그대로 두고, 같은 학습·평가 행과 같은 LR 설정으로, 방법마다 벡터라이저를 따로 학습용에만 fit해서 정확도를 나란히 비교해 줘. (kiwipiepy만 예외로 설치: 첫 셀에 !pip install kiwipiepy)'],
      ['개수 표(BoW)와 비교하기', '비교를 위해 CountVectorizer(analyzer=tokenize)로도 같은 조건으로 학습해 정확도를 나란히 보여 줘.'],
    ];
    // seoul(관광지 리뷰) 주제 5개: 결과가 그래프·표로 확실히 보이는 것만
    const SEOUL_HEAD = [
      '나는 파이썬 기초만 아는 고등학생이야. Google Colab에서 pandas, scikit-learn, plotly만 사용해서(모두 Colab에 기본으로 있어) 코드를 짜 줘. 단계마다 셀을 나누고, 줄마다 쉬운 한국어 주석을 달아 줘.',
      '데이터는 Colab 왼쪽 파일 탭에 올린 seoul.csv야. pd.read_csv("seoul.csv")로 읽고, 리뷰 안의 줄바꿈·쉼표로 직접 나누지 마. 열은 num(번호), place(장소: 남산서울타워 또는 롯데월드), score(별점: 1 또는 5), review(리뷰 글)이고, 리뷰는 800개야. 처음 5줄과 장소별·별점별 개수를 먼저 보여 줘.',
      'review를 정리하고 쪼개는 tokenize 함수를 만들어 줘. 규칙: ① 영어는 소문자로 ② 한글·영어·숫자가 아닌 글자는 공백으로(re.sub(r"[^가-힣a-z0-9]+", " ", text)) ③ 띄어쓰기로 자르기(split()). 리뷰 3개를 넣은 결과도 보여 줘.',
    ];
    const SEOUL_TAIL = [
      '그래프는 한글이 깨지지 않게 plotly로 그리고, 제목과 축 이름은 한국어로 써 줘.',
      '결과는 이 리뷰 800개 안에서 나온 것이라고 쓰고, 관광지 전체에 대해 단정하지 마. 마지막에 결과를 해석하는 데 도움이 되는 질문 2개를 써 줘.',
    ];
    const TOPICS_S = [
      { name: '별점별 단어 비교', level: '기본', q: '1점 리뷰와 5점 리뷰는 어떤 단어가 다를까?', see: '1점·5점 단어 막대그래프 두 개', lines: [
        '조각마다 (그 조각이 들어간 리뷰 수 ÷ 그 별점 리뷰 수 × 100)으로 1점 비율과 5점 비율을 계산해 줘(한 리뷰에 여러 번 나와도 1번으로 세기).',
        '"1점 비율 − 5점 비율"이 큰 조각 15개(1점 쪽 단어)와 작은 조각 15개(5점 쪽 단어)를 골라, 차이(%p)를 plotly 가로 막대그래프 두 개로 나란히 보여 줘.',
        '맨 위에 stopwords 리스트를 만들고, tokenize가 돌려주는 조각에서 이 단어들을 빼 줘. 목록을 바꾸면 tokenize 셀부터 그래프 셀까지 순서대로 다시 실행하라고 안내해 줘.',
        '1점 쪽 상위 3개 조각마다 그 조각이 들어간 리뷰 원문 2개씩 보여 줘.',
      ] },
      { name: '장소 맞히기', level: '기본', q: '리뷰만 보고 남산서울타워인지 롯데월드인지 맞힐 수 있을까?', see: '정확도, 혼동행렬 히트맵, 장소별 단서 막대그래프', lines: [
        '입력은 review, 정답은 place야. 학습용 80%, 평가용 20%로 나눠 줘(장소 비율 유지 stratify, random_state=42).',
        '학습용에서만 TfidfVectorizer(analyzer=tokenize)로 사전을 만들고(fit_transform), 평가용은 transform만 해 줘. LogisticRegression(max_iter=1000, random_state=42)으로 학습해 줘.',
        '평가용 정확도와 혼동행렬을 보여 줘. 혼동행렬은 labels=model.classes_로 계산해 plotly 히트맵으로(행=정답, 열=예측, 양쪽 축에 같은 순서의 장소 이름, text_auto=True).',
        '장소마다 모델이 배운 단서 10개를 plotly 가로 막대그래프로 보여 줘. 이진 분류라 coef_는 한 줄이야. coef_[0]이 큰 양수인 조각은 model.classes_[1]의 단서, 큰 음수인 조각은 model.classes_[0]의 단서로 골라 줘(클래스마다 coef_[i]를 읽지 마).',
        '틀린 평가 리뷰를 최대 5개까지 원문·정답·예측 표로 보여 줘(틀린 것이 없으면 없다고 안내).',
      ] },
      { name: '별점 맞히기', level: '기본', q: '리뷰 글만 보고 1점인지 5점인지 맞힐 수 있을까?', see: '정확도, 별점별 단서 막대그래프, 내 문장의 별점 확률', lines: [
        '입력은 review, 정답은 score야. 학습용 80%, 평가용 20%로 나눠 줘(별점 비율 유지 stratify, random_state=42).',
        '학습용에서만 TfidfVectorizer(analyzer=tokenize)로 사전을 만들고(fit_transform), 평가용은 transform만 해 줘. LogisticRegression(max_iter=1000, random_state=42)으로 학습해 줘.',
        '평가용 정확도와 혼동행렬 plotly 히트맵(labels=model.classes_, 행=정답, 열=예측, text_auto=True), 1점·5점 쪽 단서 10개씩 plotly 가로 막대그래프를 보여 줘. 이진 분류라 coef_는 한 줄이야. coef_[0]이 큰 양수인 조각은 model.classes_[1]의 단서, 큰 음수인 조각은 model.classes_[0]의 단서로 골라 줘(클래스마다 coef_[i]를 읽지 마).',
        '내가 쓴 문장을 넣으면 1점·5점 확률을 막대그래프로 보여 주는 predict_score(text) 함수를 만들고(막대 이름은 model.classes_ 순서에 맞추기), "직원이 친절해요", "줄이 너무 길어요", "안 좋아요" 세 문장으로 시험해 줘.',
      ] },
      { name: '장소별 불만 키워드', level: '중간', q: '1점 리뷰의 불만은 남산과 롯데월드가 어떻게 다를까?', see: '장소별 불만 단어 막대그래프 두 개와 원문', lines: [
        '별점이 1점인 리뷰만 골라 줘. 두 장소의 1점 리뷰를 합쳐 TfidfVectorizer(analyzer=tokenize) 하나로 fit_transform하고, 장소별 행을 골라 조각(열)마다 평균 TF-IDF 점수를 계산해 줘(그 조각이 없는 리뷰의 0도 평균에 포함).',
        '장소마다 평균 점수가 큰 조각 15개를 plotly 가로 막대그래프 두 개로 나란히 보여 줘.',
        '맨 위에 stopwords 리스트를 만들고, tokenize가 돌려주는 조각에서 이 단어들을 빼 줘. 목록을 바꾸면 tokenize 셀부터 그래프 셀까지 순서대로 다시 실행하라고 안내해 줘.',
        '장소마다 상위 3개 조각이 들어간 1점 리뷰 원문을 2개씩 보여 줘.',
      ] },
      { name: '비슷한 리뷰 찾기 (검색엔진)', level: '도전', q: '내가 쓴 문장과 가장 비슷한 리뷰는 무엇일까?', see: '비슷한 리뷰 순위표와 유사도 막대그래프', lines: [
        '리뷰 전체로 TfidfVectorizer(analyzer=tokenize)를 만들어 줘.',
        '문장을 넣으면 리뷰 전체로 fit한 같은 벡터라이저로 transform만 하고, cosine_similarity로 가장 비슷한 리뷰 5개를 내림차순으로 찾아 순위·유사도·장소·별점·리뷰 앞 80자를 표로 보여 주고, 유사도를 plotly 막대그래프로 그리는 search(query) 함수를 만들어 줘. 검색어 조각이 사전에 하나도 없으면 "사전에 있는 조각이 없어요"라고 안내해 줘.',
        '"야경이 정말 예뻐요", "줄이 너무 길어요", "가격이 비싸요" 세 문장으로 시험해 줘.',
        '"가격이 비싸요"와 "요금이 부담돼요"의 결과를 나란히 비교하고, 같은 뜻인데 결과가 다른 이유를 가설로 써 줘.',
      ] },
    ];
    const KIWI_LINE = 'kiwipiepy로 정리한 글을 형태소로 나누고, 품사가 NNG·NNP·VV·VA·XR·SL·SN·MAG·XPN인 조각만 남기는 tokenize_kiwi를 따로 만들어 줘(태그 끝의 -R, -I는 떼기). 기본 tokenize는 그대로 두고 두 방법의 결과를 나란히 비교해 줘. 분류를 한다면 같은 학습·평가 행과 같은 LR 설정으로, 방법마다 벡터라이저를 따로 학습용에만 fit해 줘. (kiwipiepy만 예외로 설치: 첫 셀에 !pip install kiwipiepy)';
    const removed = new Set();
    const extra = new Set();
    let ts = 0, kiwiS = false;
    const CHECK = [
      ['입력과 정답이 맞나?', '입력=title, 정답=topic이라는 안내와 원문 표'],
      ['공부용과 시험용을 나눴나?', '1,120 / 280 개수와 주제별 160 / 40 출력'],
      ['사전도 공부용으로만 만들었나?', '선생님이 표시해 주는 fit_transform(X_train) 한 줄'],
      ['예상과 결과를 설명할 수 있나?', '조각, 작은 숫자 표, 틀린 제목 원문 중 하나 (순서만 바꾼 문장은 뜻이 달라도 숫자 줄이 같아야 해요)'],
      ['비교 조건이 같나?', '같은 평가 제목, 같은 기준 번호(42), 바꾼 조건 한 가지'],
    ];
    const promptBox = (id, label) => `<div class="infobox pbox"><div class="row" style="justify-content:space-between"><span class="small">${label}</span><button class="btn on" data-copy="${id}">📋 복사하기</button></div><textarea id="${id}" aria-label="${label}" readonly rows="12"></textarea></div>`;

    root.innerHTML = stageHead(8, '정리 · AI에게 시킬 순서', '오늘 만든 요리를 말로 설명하고, 같은 순서로 남에게 시키기', '오늘 한 일을 내 말로 정리하고, 같은 순서를 <b>AI에게 시킬 말(프롬프트)</b>로 바꿔 봐요. 프롬프트에 원리가 들어 있으면 코드를 다 읽지 않아도 일부 잘못을 찾아낼 수 있어요.')
      + card('8-1', '오늘의 지도', `
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>단계</th><th class="wrap">한 문장</th><th>종류</th></tr></thead><tbody>
        ${FLOW.map((f, i) => `<tr><td><b>${i + 1}. ${f[0]}</b></td><td class="wrap">${f[1]}</td><td>${f[2] ? `<span class="${f[2] === '분류 알고리즘' ? 'demo-tag' : 'real-tag'}">${f[2]}</span>` : ''}</td></tr>`).join('')}</tbody></table></div>
        <div class="ask">개수 세기·무게 달기(표현 방법)와 분류하기(분류 알고리즘)는 무엇이 다를까요?</div>`, 2)
      + card('8-2', '내 말로 완성하기', `
        <p>1. 평가용 제목을 사전·무게 계산에서 뺀 이유는 ____.</p>
        ${inputZone('s8a', '내 말로 써 보세요', '내 답을 입력해 보세요', store.get('s8a', ''))}
        ${more('예시 보기', '<p>처음 보는 제목으로 공정하게 채점하려고. 시험 문제를 미리 보고 공부하면 점수가 높아 보이지만 실력을 알 수 없다.</p>')}
        <p>2. AI가 짠 코드에서 내가 직접 확인한 결과는 ____. <span class="small">(2부에서 실행한 뒤 채워요)</span></p>
        ${inputZone('s8b', '예: 학습용 1,120개 / 평가용 280개가 나왔다', '내 답을 입력해 보세요', store.get('s8b', ''))}`, 3)
      + card('8-3', '프롬프트에서 원리 찾기 (example 뉴스 제목)', `
        <p class="muted">2부에서 함께 할 <b>example(뉴스 제목) 실습</b>을 AI에게 시키는 완성형 프롬프트예요. 1~6단계가 한 줄씩 들어 있어요. <b>줄을 눌러 빼 보세요.</b> 그 줄이 없으면 어떤 문제가 생기는지 나와요.</p>
        <div id="s8lines"></div>
        ${more('추가 실험 (옵션 켜기)', `<div class="row" id="s8opt">${MORE_OPT.map((o, i) => `<button class="btn" data-o="${i}">${o[0]}</button>`).join('')}</div>`)}
        ${promptBox('s8out', 'AI에게 보낼 프롬프트 (example)')}
        <p class="small">파일 이름과 변수 이름은 실제 수업 파일에 맞춰 고쳐요. 오류가 나면 오류 전문, 실행한 셀, 현재 변수 이름을 넣고 "이 부분만 고쳐 줘"라고 해요.</p>`, 4)
      + card('8-4', '내 주제 고르기 (seoul 관광지 리뷰)', `
        <p class="muted">seoul.csv는 남산서울타워·롯데월드 리뷰 800개예요(별점 1점 또는 5점). 주제를 하나 골라 보세요. 고른 주제에 맞는 프롬프트가 아래에 만들어져요.</p>
        <div class="tpick" id="s8tp">${TOPICS_S.map((t, i) => `<button class="tcard ${i === 0 ? 'on' : ''}" data-t="${i}"><span class="tlv">${t.level}</span><b>${i + 1}. ${t.name}</b><span>${t.q}</span><span class="small">보게 될 결과: ${t.see}</span></button>`).join('')}</div>
        <div class="row" style="margin-top:10px"><button class="btn" id="s8kiwi">+ 형태소(Kiwi)로 자르기 비교 추가</button><span class="small">어려우면 켜지 않아도 돼요</span></div>
        ${promptBox('s8sout', 'AI에게 보낼 프롬프트 (seoul)')}
        <p class="small">별점은 감정의 정답이 아니라 리뷰를 쓴 사람이 고른 점수예요. 이 리뷰 800개로 관광지 전체의 만족도를 말할 수는 없어요.</p>`, 5)
      + card('8-5', 'AI가 짠 코드 점검표', `
        <p class="muted">코드를 다 읽지 않아도, 아래 위치를 보면 확인할 수 있어요. 2부에서 실행한 뒤 체크해요. (example 기준이에요. seoul은 숫자를 내 데이터에 맞게 바꿔 봐요.)</p>
        <div class="tbl-wrap"><table class="tbl" id="s8chk"><thead><tr><th>확인</th><th class="wrap">질문</th><th class="wrap">볼 곳</th></tr></thead><tbody>
        ${CHECK.map((c, i) => `<tr><td><input type="checkbox" data-c="${i}" aria-label="${esc(c[0])}" style="width:20px;height:20px"></td><td class="wrap"><b>${c[0]}</b></td><td class="wrap">${c[1]}</td></tr>`).join('')}</tbody></table></div>
        <p class="small">출력 숫자만으로 잘못이 없다고 증명할 수는 없어요. 선생님과 함께 코드 한 줄을 확인해요. 라이브러리 버전이 다르면 숫자가 조금 달라질 수 있어요.</p>`, 6)
      + card('8-6', '2부로 가져갈 카드', `
        <p>이제 이 순서를 AI에게 부탁해 봐요. example에서는 함께 확인하고, seoul에서는 내 질문에 맞게 조건을 바꿔요. 실행 뒤에는 내가 예상한 것과 실제 출력을 비교해요.</p>
        <div class="grid3">
          ${inputZone('s8r', '무엇을 시킬까?', '① 요청', store.get('s8r', ''))}
          ${inputZone('s8e', '어떤 결과가 나올까?', '② 예상', store.get('s8e', ''))}
          ${inputZone('s8o', '실제로 무엇이 나왔나?', '③ 출력 근거', store.get('s8o', ''))}
        </div>
        <div class="warnbox">데이터와 정답에는 편향이 있고 AI 설명도 틀릴 수 있어요. 설명용 숫자는 실제 계산값과 구분해요.</div>`, 7)
      + say('프롬프트에 원리를 쓰고 출력과 대조하면, 코드의 일부 오류를 찾아낼 수 있다.');

    const numbered = list => list.map((l, i) => `${i + 1}. ${l}`).join('\n');
    function drawLines() {
      $('#s8lines', root).innerHTML = LINES.map((l, i) => `<div class="infobox click" data-l="${i}" style="cursor:pointer;${removed.has(i) ? 'opacity:.55;text-decoration:line-through' : ''}">${esc(l[0])}</div>${removed.has(i) ? `<div class="warnbox" style="margin-top:-4px">빼면: ${esc(l[1])}</div>` : ''}`).join('');
      $$('[data-l]', root).forEach(d => d.onclick = () => { const i = Number(d.dataset.l); removed.has(i) ? removed.delete(i) : removed.add(i); drawLines(); });
      $('#s8out', root).value = numbered(LINES.filter((_, i) => !removed.has(i)).map(l => l[0]).concat([...extra].map(i => MORE_OPT[i][1])));
    }
    function drawSeoul() {
      $$('#s8tp .tcard', root).forEach((b, i) => b.classList.toggle('on', i === ts));
      $('#s8kiwi', root).classList.toggle('on', kiwiS);
      const t = TOPICS_S[ts];
      $('#s8sout', root).value = `[주제] ${t.name}: ${t.q}\n` + numbered(SEOUL_HEAD.concat(t.lines, kiwiS ? [KIWI_LINE] : [], SEOUL_TAIL));
    }
    // 복사: 안전한 주소(https, localhost)에서는 클립보드 API, 아니면 선택 후 복사
    const copyFrom = (id, btn) => {
      const ta = $('#' + id, root), text = ta.value;
      const done = ok => { btn.textContent = ok ? '복사했어요 ✓' : '직접 선택해서 복사해 주세요'; setTimeout(() => { btn.textContent = '📋 복사하기'; }, 1600); };
      const fallback = () => { ta.focus(); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } done(ok); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => done(true), fallback); else fallback();
    };
    $$('[data-copy]', root).forEach(b => b.onclick = () => copyFrom(b.dataset.copy, b));
    $$('#s8opt .btn', root).forEach(b => b.onclick = () => { const i = Number(b.dataset.o); extra.has(i) ? extra.delete(i) : extra.add(i); b.classList.toggle('on', extra.has(i)); drawLines(); });
    $$('#s8tp .tcard', root).forEach(b => b.onclick = () => { ts = Number(b.dataset.t); drawSeoul(); });
    $('#s8kiwi', root).onclick = () => { kiwiS = !kiwiS; drawSeoul(); };
    ['s8a', 's8b', 's8r', 's8e', 's8o'].forEach(id => $('#' + id, root).addEventListener('input', e => store.set(id, e.target.value)));
    const ck = store.get('check', []);
    $$('#s8chk input', root).forEach(c => { c.checked = ck.includes(Number(c.dataset.c)); c.onchange = () => store.set('check', $$('#s8chk input', root).filter(x => x.checked).map(x => Number(x.dataset.c))); });
    drawLines(); drawSeoul();
  },
});
