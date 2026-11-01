/* 0단계 자연어처리란? */
'use strict';
STAGES.push({
  short: '자연어처리란?',
  render(root) {
    const USES = [
      { name: '텍스트 분류', input: '서울 아파트 전셋값 1년 넘게 상승세…', output: '주제: 경제 뉴스', note: '글을 정해진 주제로 나눠요. 오늘 우리가 직접 해 볼 일이에요.' },
      { name: '내용 필터링', input: '야, 이 바보야! 그것도 못 해?', output: '야, 이 ○○야! 그것도 못 해?', note: '거친 말이나 해로운 표현을 찾아 가려요.' },
      { name: '감성 분석', input: '3시간이 어떻게 지나갔는지 모를 정도로 집중되고 재밌어요', output: '긍정 😊', note: '글에 담긴 느낌이 좋은지 나쁜지 판단해요.' },
      { name: '언어 모델링', input: '오늘 점심 급식 메뉴는', output: '다음 말 예측 → "뭐야?" "카레래" "맛있대"', note: '다음에 올 말을 예측해요. 생성형 AI가 글을 쓰는 바탕이에요.' },
      { name: '번역', input: '우리 학교는 내일 인도네시아로 갑니다', output: 'Our school is going to Indonesia tomorrow.', note: '한 언어를 다른 언어로 옮겨요.' },
      { name: '요약', input: '우리 학교 학생들이 축제에서 인공지능 부스를 운영했다. 방문객은 직접 챗봇과 대화하고 그림 인식 체험을 했다. 학생들은 행사를 위해 두 달 동안 준비했다.', output: '학생들이 두 달 준비한 인공지능 체험 부스를 축제에서 운영했다.', note: '긴 글의 핵심만 짧게 줄여요.' },
    ];
    const STEPS = [
      ['문제 정의', '어떤 문제를 해결할지 주제를 정해요.', '오늘의 문제: 뉴스 제목의 주제 맞히기', 0],
      ['데이터 수집', '문제 해결에 필요한 데이터를 모아요. 공공 데이터, 크롤링, 인터넷 검색, 유료 데이터 등.', '뉴스 제목 1,400개 살펴보기', 1],
      ['데이터 전처리', '용도에 맞게 데이터를 손봐요. 정제(특수문자·오타 정리), 정규화(대소문자 등 표현 통일), 토큰화(조각으로 자르기).', '정리하기·쪼개기', 2],
      ['품사 태깅', '조각마다 이름·동작·조사 같은 품사를 붙여요.', '이름표 붙이기', 2],
      ['데이터 후처리', '불용어를 지우고 필요한 조각만 남겨요.', '남길 것 고르기', 2],
      ['텍스트 벡터화', '글을 숫자로 바꿔요. BoW는 개수로, TF-IDF는 무게를 곱해서.', '개수 세기·무게 달기', 3],
      ['모델 구현', '문제를 풀 알고리즘을 적용해요.', '분류하기', 5],
      ['평가', '만든 모델을 평가하고 고쳐요.', '채점하기·틀린 것 읽기', 6],
    ];
    const SITES = [
      ['공공데이터포털', 'https://www.data.go.kr/'], ['국가통계포털(KOSIS)', 'https://kosis.kr/'], ['AI-Hub', 'https://aihub.or.kr/'], ['카카오 데이터트렌드', 'https://datatrend.kakao.com/'],
      ['Kaggle', 'https://www.kaggle.com/datasets'], ['DataHub', 'https://datahub.io/'], ['Google Dataset Search', 'https://datasetsearch.research.google.com/'], ['World Bank Open Data', 'https://data.worldbank.org/'],
    ];
    const VIDEO_ID = 'Bcx6cQN2jsY', VIDEO_URL = `https://www.youtube.com/watch?v=${VIDEO_ID}`;
    let u = 0, timer = null, typer = null, delay = null, playing = false;
    const REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    root.innerHTML = stageHead(0, '자연어처리란?', '오늘 만들 요리와 요리 순서 알아보기', '오늘 수업에서 무엇을 하는지 큰 그림을 봐요. <b>자연어</b>가 무엇인지, 자연어 처리가 어디에 쓰이는지, 어떤 순서로 진행되는지 알아봐요.')
      // 파일로 직접 열면(file://) 유튜브가 주소 정보를 못 받아 '오류 153'을 내므로, 그때는 썸네일을 눌러 유튜브에서 열게 한다
      + (location.protocol === 'file:'
        ? `<a class="s0video s0thumb reveal" style="--i:1" href="${VIDEO_URL}" target="_blank" rel="noopener noreferrer"><img src="https://img.youtube.com/vi/${VIDEO_ID}/maxresdefault.jpg" alt="자연어 처리 소개 영상"><span class="s0play">▶ 눌러서 유튜브에서 보기</span></a>`
        : `<div class="s0video reveal" style="--i:1"><iframe src="https://www.youtube.com/embed/${VIDEO_ID}?rel=0" title="자연어 처리 소개 영상" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`)
      + `<p class="small s0vlink">영상이 안 보이면 <a href="${VIDEO_URL}" target="_blank" rel="noopener noreferrer">유튜브에서 보기</a></p>`
      + card('0-1', '자연어 처리란?', `
        <div class="grid2">
          <div class="stat"><div class="k">자연어</div><div style="font-size:1.1rem">사람들이 생활 속에서 자연스럽게 쓰고 발전시켜 온 말이에요. 한국어, 영어처럼 우리가 의사소통에 쓰는 말이 <b>자연어</b>예요.</div></div>
          <div class="stat"><div class="k">자연어 처리 (Natural Language Processing)</div><div style="font-size:1.1rem">사람의 말을 컴퓨터가 <b>이해하고, 만들고, 다룰 수 있게</b> 하는 인공지능의 한 분야예요.</div></div>
        </div>`, 2)
      + card('0-2', '자연어 처리는 어디에 쓰일까?', `
        <div class="row" id="s0tabs">${USES.map((x, i) => `<button class="btn" data-u="${i}">${x.name}</button>`).join('')}</div>
        <div class="s0show" id="s0show"></div>
        <div class="row"><button class="btn" id="s0auto"></button><span class="small">설명을 위해 만든 예시 문장이에요. 자동 넘김이 켜져 있으면 차례로 넘어가요.</span></div>
        <label class="input-zone idle"><span class="tag">내 주변에서 본 자연어 처리 예를 써 보세요</span><input id="s0mine" type="text" autocomplete="off" placeholder="예: 유튜브 자동 자막, 휴대폰 키보드 다음 단어 추천"></label>`, 3)
      + card('0-3', '자연어 처리 과정', `
        <p class="muted">이번 뉴스 분류 실습은 이런 순서로 진행해요(일마다 순서나 단계가 달라질 수 있어요). 오른쪽은 이 시뮬레이터에서 해 볼 단계예요.</p>
        <button class="btn big on" id="s0play">과정 따라가기 ▶</button>
        <div id="s0steps" style="margin-top:12px"></div>`, 4)
      + card('0-4', '데이터는 어디서 구할까?', `
        <div class="grid2" id="s0sites">${SITES.map(s => `<a class="site" href="${s[1]}" target="_blank" rel="noopener noreferrer"><b>${esc(s[0])}</b><span class="small">${esc(s[1].replace(/^https:\/\//, ''))}</span></a>`).join('')}</div>
        <p class="small">오늘 쓰는 데이터: 뉴스 제목 1,400개(example)와 서울 관광지 리뷰 800개(seoul). 데이터를 쓸 때는 이용 조건을 꼭 확인해요.</p>`, 5)
      + say('자연어 처리는 사람의 말을 컴퓨터가 이해하고 다룰 수 있게 하는 인공지능 분야이고, 이번 실습은 문제 정의 → 데이터 수집 → 전처리 → 숫자로 바꾸기 → 모델 → 평가 순서로 진행한다.');

    function showUse(i) {
      u = i;
      $$('#s0tabs .btn', root).forEach((b, k) => b.classList.toggle('on', k === i));
      const x = USES[i];
      $('#s0show', root).innerHTML = `<div class="s0in">${esc(x.input)}</div><div class="s0arrow">컴퓨터 ➜</div><div class="s0out" id="s0out"></div><p class="muted" style="grid-column:1/-1;margin:4px 0 0">${esc(x.note)}</p>`;
      clearTimeout(delay); clearInterval(typer);
      const el = $('#s0out', root); let k = 0;
      if (REDUCE) { el.textContent = x.output; return; }
      delay = setTimeout(() => { typer = setInterval(() => { el.textContent = x.output.slice(0, ++k); if (k >= x.output.length) clearInterval(typer); }, 45); }, 650);
    }
    const setAuto = onOff => {
      playing = onOff; clearInterval(timer);
      if (playing) timer = setInterval(() => showUse((u + 1) % USES.length), 6500);
      $('#s0auto', root).textContent = playing ? '⏸ 자동 넘김 멈추기' : '▶ 자동 넘김 켜기';
      $('#s0auto', root).setAttribute('aria-pressed', String(playing));
    };
    $$('#s0tabs .btn', root).forEach(b => b.onclick = () => { showUse(Number(b.dataset.u)); setAuto(false); });
    $('#s0auto', root).onclick = () => setAuto(!playing);
    showUse(0); setAuto(!REDUCE);
    onLeave(() => { clearInterval(timer); clearInterval(typer); clearTimeout(delay); });
    $('#s0mine', root).value = store.get('s0mine', '');
    $('#s0mine', root).addEventListener('input', e => store.set('s0mine', e.target.value));

    function drawSteps(upto) {
      $('#s0steps', root).innerHTML = STEPS.map((s, i) => `<div class="s0step ${i < upto ? 'on' : ''}" style="--i:${i}"><span class="s0n">${i + 1}</span><div><b>${s[0]}</b><div class="muted">${s[1]}</div></div><span class="s0go">${i < upto ? `시뮬레이터 <b>${s[3]}단계</b> · ${s[2]}` : ''}</span></div>`).join('');
    }
    drawSteps(STEPS.length);
    let playTimer = null;
    $('#s0play', root).onclick = () => {
      clearInterval(playTimer); let n = 0; drawSteps(0);
      playTimer = setInterval(() => { drawSteps(++n); if (n >= STEPS.length) clearInterval(playTimer); }, 550);
    };
    onLeave(() => clearInterval(playTimer));
  },
});
