/* 7단계 트랜스포머 (설명용) */
'use strict';
STAGES.push({
  short: '트랜스포머',
  render(root) {
    const SUB = new Set(window.SIM_SUBVOCAB);
    const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const split = w => { const out = []; let i = 0; while (i < w.length) { let hit = false; for (let j = w.length; j > i; j--) { const p = w.slice(i, j); if (SUB.has(p)) { out.push([p, true]); i = j; hit = true; break; } } if (!hit) { out.push([w[i], false]); i++; } } return out; };

    // 설명용 2차원 지도 (손으로 배치한 값)
    const P = { 가격: [120, 70], 요금: [148, 100], 값: [100, 104], 비싸다: [220, 62], 부담스럽다: [252, 104], 저렴하다: [196, 128], 감독: [420, 52], 야구: [462, 90], 축구: [494, 58], 월드컵: [548, 104], 경기: [450, 132], 이란: [110, 214], 트럼프: [164, 236], 터키: [76, 246], 신간: [350, 200], 여행: [414, 226], 공연: [466, 194] };
    const GC = { 가격: 3, 요금: 3, 값: 3, 비싸다: 3, 부담스럽다: 3, 저렴하다: 3, 감독: 5, 야구: 5, 축구: 5, 월드컵: 5, 경기: 5, 이란: 4, 트럼프: 4, 터키: 4, 신간: 2, 여행: 2, 공연: 2 };
    const PAL = ['#1D4ED8', '#0E7490', '#6D28D9', '#B45309', '#4B5563', '#047857'];

    // 설명용 어텐션 비율 (교사가 정한 값, 합 1). 단어 이름 기준으로 저장해 A/B 비교가 쉽게
    const W = [['놀이기구는', '좋고', '직원은', '불친절해요'], ['직원은', '좋고', '놀이기구는', '불친절해요']];
    const ON = [
      { 놀이기구는: { 놀이기구는: .55, 좋고: .25, 직원은: .10, 불친절해요: .10 }, 좋고: { 놀이기구는: .55, 좋고: .20, 직원은: .15, 불친절해요: .10 }, 직원은: { 놀이기구는: .10, 좋고: .10, 직원은: .40, 불친절해요: .40 }, 불친절해요: { 놀이기구는: .10, 좋고: .10, 직원은: .55, 불친절해요: .25 } },
      { 직원은: { 직원은: .55, 좋고: .25, 놀이기구는: .10, 불친절해요: .10 }, 좋고: { 직원은: .55, 좋고: .20, 놀이기구는: .15, 불친절해요: .10 }, 놀이기구는: { 직원은: .10, 좋고: .10, 놀이기구는: .40, 불친절해요: .40 }, 불친절해요: { 직원은: .10, 좋고: .10, 놀이기구는: .55, 불친절해요: .25 } },
    ];
    const OFF = { 놀이기구는: { 놀이기구는: .40, 좋고: .20, 직원은: .20, 불친절해요: .20 }, 직원은: { 놀이기구는: .20, 좋고: .20, 직원은: .40, 불친절해요: .20 }, 좋고: { 놀이기구는: .35, 좋고: .20, 직원은: .35, 불친절해요: .10 }, 불친절해요: { 놀이기구는: .30, 좋고: .10, 직원은: .30, 불친절해요: .30 } };
    const PT = { 놀이기구는: [70, 60], 직원은: [250, 60], 좋고: [70, 150], 불친절해요: [250, 150] };   // 섞기 전 숫자 표현(설명용 2차원)
    const ORDER = ['놀이기구는', '좋고', '직원은', '불친절해요'];
    let S = 0, posOn = true, sel = '불친절해요', guess = null;

    root.innerHTML = stageHead(7, '트랜스포머', '다른 요리법: 재료끼리 서로 맛을 섞기', '<b>트랜스포머</b>를 알아봐요. 트랜스포머는 ChatGPT·Gemini 같은 생성형 AI의 핵심이 되는 신경망 구조예요(ChatGPT의 GPT에서 <b>T가 Transformer</b>예요). 6단계에서 찾은 세 가지 문제 — <b>처음 보는 단어</b>, <b>뜻이 비슷한 다른 말</b>, <b>순서·관계</b> — 를 트랜스포머가 어떻게 다루는지 먼저 카드로 보고, 7-1~7-3에서 하나씩 자세히 봐요. 여기 나오는 숫자는 실제 모델을 돌린 값이 아니라 <b>설명용</b>이에요.')
      + card('한눈에', '트랜스포머는 6단계의 문제를 어떻게 다룰까?', `
        <div class="cnews" id="s7cn" aria-live="polite"></div>
        <div class="row cnav"><button class="btn" id="s7cnPrev">◀ 이전</button><span id="s7cnDots" class="cdots"></span><button class="btn on" id="s7cnNext">다음 ▶</button><button class="btn ghost" id="s7cnAgain">↺ 다시 보기</button></div>`, 2)
      + card('7-1', '작은 조각으로 나누기 (서브워드)', `
        <p class="muted">처음 보는 말은 사전에 칸이 없었어요. 아는 작은 조각으로 쪼개면 일부를 읽을 수 있어요. <span class="demo-tag">실제 AI 토크나이저가 아니에요</span></p>
        <div class="row" id="s7sb">${['고려항공', '대북제재에도', '초미세먼지', '압수수색', '카운터테너'].map(w => `<button class="btn" data-w="${w}">${w}</button>`).join('')}</div>
        <div id="s7split" style="margin:10px 0"></div>
        <p class="small">작은 조각을 다시 쓰는 생각을 보여 주는 사전 맞추기예요(학습 제목에서 나온 조각 사전, 긴 것부터 맞춤). 진짜 모델은 아주 많은 글로 조각 사전을 배우고, 조각이 뜻 단위와 다를 수 있어요.</p>
        ${more('직접 해 보기', inputZone('s7w', '예: 국민청원', '낱말을 입력해 보세요'))}`, 3)
      + card('7-2', '말을 숫자로 나타내기 (임베딩)', `
        <p class="muted">"가격이 비싸다"와 "요금이 부담스럽다"는 단어 개수 표에서 겹치는 칸이 없었어요. 말을 숫자 자리로 나타내면 쓰임이 비슷한 말끼리 가까이 놓일 수 있어요. ①→②→③ 순서로 눌러 보세요. <span class="demo-tag">설명용 지도 · 교사가 배치한 값</span></p>
        <div class="row" id="s7eb"><button class="btn on" data-e="0">① 개수 표로 보면</button><button class="btn" data-e="1">② 숫자 자리로 바꾸면</button><button class="btn" data-e="2">③ 지도에 찍으면</button></div>
        <div id="s7emb" style="margin-top:10px"></div>
        <div id="s7mapwrap" style="display:none">
          <svg id="s7map" viewBox="-30 0 670 300" width="100%" style="display:block;background:var(--soft);border-radius:12px"></svg>
          <div class="row" style="margin-top:8px" id="s7mb">${['요금', '부담스럽다', '월드컵'].map(w => `<button class="btn" data-m="${w}">${w}</button>`).join('')}</div>
          <div id="s7mout" class="small" style="margin-top:6px"></div>
        </div>
        <p class="small">실제 모델은 학습하면서 말의 쓰임과 관계를 아주 많은 숫자에 담아요. 이 지도는 그 생각을 사람이 두 숫자로 그린 예예요. 가깝다고 꼭 같은 뜻은 아니에요(쓰임이 비슷한 반대말도 가까울 수 있어요). 이 지도에서는 단어 자리가 고정이지만, 트랜스포머 안에서는 주변 말에 따라 표현이 달라져요.</p>`, 4)
      + card('7-3', '자리 표시를 달고 서로 섞기 (위치 정보 + 어텐션)', `
        <div class="ask">문장 A와 B에서 <b>불친절한 대상</b>은 각각 누구일까요? 단어 개수 표로는 두 문장이 똑같았어요.</div>
        <div class="row" id="s7guess"><button class="btn" data-g="A직원">A는 직원, B는 놀이기구</button><button class="btn" data-g="같음">둘 다 같다</button><button class="btn" data-g="모름">잘 모르겠다</button></div>
        <div class="row" id="s7ab" style="margin-top:12px">${['① 같은 단어, 같은 숫자', '② 자리 표시 달기', '③ 서로 섞기', '④ 같은 단어, 다른 숫자'].map((t, i) => `<button class="btn ${i === 0 ? 'on' : ''}" data-st="${i}">${t}</button>`).join('')}</div>
        <div id="s7ast" style="margin-top:10px"></div>
        <p class="small"><span class="demo-tag">설명용 · 교사가 정한 값 · 모델 실행 없음</span> 숫자 묶음은 이해를 돕는 두 숫자예요. 실제 모델은 아주 많은 숫자를 쓰고, 섞는 비율도 학습한 숫자로 계산해요.</p>
        ${more('더 해 보기: 섞는 비율 직접 보기', `<div class="row" style="margin-top:12px"><div class="seg" id="s7s"><button class="btn on" data-s="0">문장 A</button><button class="btn" data-s="1">문장 B</button></div>
          <button class="btn on" id="s7pos">자리 표시 켜짐</button><span class="demo-tag">교사가 정한 값 · 모델 실행 없음</span></div>
        <div id="s7sent" class="chips" style="margin:10px 0"></div>
        <p class="small">단어를 누르면(키보드 1~4) 그 단어가 다른 단어의 정보를 얼마나 섞어 오는지 보여요.</p>
        <div class="grid2"><div id="s7att"></div><div><svg id="s7mix" viewBox="0 0 320 210" width="100%" style="background:var(--soft);border-radius:12px"></svg><p class="small" id="s7mixcap"></p></div></div>
        <div id="s7msg" class="infobox"></div>
        <p class="small">"바라본다·섞는다"는 사람처럼 생각한다는 뜻이 아니라 숫자 정보를 섞는 계산이에요. 이 비율은 이번 문장의 관계를 보여 주려고 교사가 정한 값이고, 실제 모델은 학습한 숫자로 비율을 계산하며 멀리 있는 조각을 많이 참고할 수도 있어요. 선이 굵다고 그것이 모델의 판단 이유라고 확정할 수는 없어요.</p>`)}`, 5)
      + card('7-4', '정리', `
        <div class="grid3">
          <div class="stat"><div class="k">처음 보는 말</div><b>작은 조각으로 나누기</b><div class="small">도움이 되지만 조각으로 나눠도 뜻을 모를 수 있어요</div></div>
          <div class="stat"><div class="k">같은 뜻 다른 말</div><b>말을 숫자로 나타내기</b><div class="small">비슷한 말을 제대로 못 이을 때도 있어요</div></div>
          <div class="stat"><div class="k">관계·순서</div><b>자리 표시 + 섞기</b><div class="small">그래도 관계를 틀릴 수 있어요</div></div>
        </div>
        <div class="grid3" style="margin-top:10px">
          <div class="infobox"><b>표현 방법</b><br>BoW · TF-IDF · 임베딩</div>
          <div class="infobox"><b>분류 알고리즘</b><br>로지스틱 회귀</div>
          <div class="infobox"><b>신경망 구조</b><br>트랜스포머</div>
        </div>
        <p class="muted">세 가지는 같은 것이 차례로 업그레이드된 관계가 아니에요. 표현을 만드는 일과 답을 고르는 일을 한 모델 안에서 함께 할 수도 있어요. 트랜스포머도 틀릴 수 있고, 전통적인 방법도 목적에 따라 여전히 쓸모 있어요. 여러분이 쓸 Gemini·GPT 같은 생성형 AI도 트랜스포머 구조를 바탕으로 해요(공개된 기술 보고서 기준).</p>
        <div class="warnbox">학습 자료의 편향이 결과에 남을 수 있고, 그럴듯한 틀린 답도 만들 수 있어요. 원문과 근거를 확인해요.</div>`, 6)
      + say('트랜스포머는 말 조각의 숫자 표현에 순서와 다른 조각의 정보를 반영해, 문맥에 맞는 표현을 만드는 신경망 구조다.');

    // 한눈에: 카드뉴스 3장 (문제 → 해결 아이디어 → 작은 애니메이션)
    const CN = [
      { prob: '처음 보는 단어', ex: "'고려항공'은 공부 자료에 없어서 형태소로 잘라도 한 덩어리, 모르는 조각이었어요.", idea: '더 작은 조각으로 쪼개기 (서브워드)', how: '아는 조각이 나올 때까지 더 작게 쪼개면 일부를 읽을 수 있어요.', viz: 'split', more: '7-1' },
      { prob: '뜻이 비슷한 다른 말', ex: "'가격이 비싸다'와 '요금이 부담스럽다'는 개수 표에서 겹치는 칸이 하나도 없었어요.", idea: '말을 숫자 자리로 나타내기 (임베딩)', how: '쓰임이 비슷한 말끼리 가까운 자리에 놓이게 해요.', viz: 'map', more: '7-2' },
      { prob: '순서·관계', ex: "'놀이기구는 좋고 직원은 불친절해요'와 순서를 바꾼 문장이 개수 표에서 똑같았어요.", idea: '자리 표시를 달고 서로 섞기 (위치 정보 + 어텐션)', how: "단어마다 자리를 표시하고, 관련 있는 단어의 정보를 섞어 와요. 그래서 '불친절해요'가 A에서는 '직원은', B에서는 '놀이기구는'과 이어져요.", viz: 'att', more: '7-3' },
    ];
    let cn = 0;
    const cnTimers = [];
    const later = (fn, ms) => cnTimers.push(setTimeout(fn, RM ? 0 : ms));
    function vizHTML(v) {
      if (v === 'split') return '<div class="chips cviz" id="s7cv"><span class="chip unknown">고려항공</span></div>';
      if (v === 'map') return `<svg class="cviz" viewBox="0 0 320 130" width="100%"><text x="8" y="16" font-size="11" fill="#59616B">${RM ? '숫자 자리: 비슷한 말끼리 가까이' : '개수 표: 모두 따로따로'}${RM ? '' : '<set attributeName="opacity" to="0" begin="1.8s" fill="freeze"/>'}</text>${RM ? '' : '<text x="8" y="16" font-size="11" fill="#047857" font-weight="700" opacity="0">숫자 자리: 비슷한 말끼리 가까이<set attributeName="opacity" to="1" begin="1.8s" fill="freeze"/></text>'}
        ${[['가격', 40, 40, 120, 62], ['요금', 280, 40, 140, 78], ['비싸다', 40, 110, 205, 60], ['부담스럽다', 260, 112, 222, 82]].map(([w, x0, y0, x1, y1], i) => `<g><circle r="7" fill="${i < 2 ? '#B45309' : '#6D28D9'}" cx="${RM ? x1 : x0}" cy="${RM ? y1 : y0}">${RM ? '' : `<animate attributeName="cx" from="${x0}" to="${x1}" begin="0.6s" dur="1.2s" fill="freeze"/><animate attributeName="cy" from="${y0}" to="${y1}" begin="0.6s" dur="1.2s" fill="freeze"/>`}</circle><text font-size="13" fill="#1D2228" x="${(RM ? x1 : x0) + 10}" y="${(RM ? y1 : y0) + 5}">${w}${RM ? '' : `<animate attributeName="x" from="${x0 + 10}" to="${x1 + 10}" begin="0.6s" dur="1.2s" fill="freeze"/><animate attributeName="y" from="${y0 + 5}" to="${y1 + 5}" begin="0.6s" dur="1.2s" fill="freeze"/>`}</text></g>`).join('')}</svg>`;
      // att: 문장 A, B에서 '불친절해요'가 정보를 섞어 오는 대상이 달라짐
      const sent = (y, words, to) => {
        const xs = [10, 92, 150, 222];
        return words.map((w, i) => `<text x="${xs[i]}" y="${y}" font-size="13" fill="#1D2228" font-weight="${w === '불친절해요' || i === to ? 700 : 400}">${w}</text>`).join('')
          + `<path d="M ${xs[3] + 30} ${y - 14} Q ${(xs[3] + xs[to]) / 2 + 20} ${y - 44} ${xs[to] + 18} ${y - 14}" fill="none" stroke="#047857" stroke-width="2.5" marker-end="url(#s7ar)" class="${RM ? '' : 'cdraw'}"/>`;
      };
      return `<svg class="cviz" viewBox="0 0 320 130" width="100%"><defs><marker id="s7ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#047857"/></marker></defs>
        <text x="0" y="40" font-size="11" fill="#59616B">A</text>${sent(58, ['놀이기구는', '좋고', '직원은', '불친절해요'], 2)}
        <text x="0" y="108" font-size="11" fill="#59616B">B</text>${sent(126, ['직원은', '좋고', '놀이기구는', '불친절해요'], 2)}</svg>`;
    }
    function drawCN() {
      cnTimers.splice(0).forEach(clearTimeout);
      const c = CN[cn];
      $('#s7cn', root).innerHTML = `<div class="cslide">
        <div class="chead"><span class="cno">${cn + 1} / ${CN.length}</span> 문제: <b>${c.prob}</b></div>
        <div class="cprob"><span class="ctag">6단계에서</span> ${c.ex}</div>
        <div class="carrow">⬇</div>
        <div class="cidea"><span class="ctag">트랜스포머는</span> <b>${c.idea}</b><div>${c.how}</div>${vizHTML(c.viz)}</div>
        <div class="small" style="text-align:right">자세히 보기 → ${c.more}</div></div>`;
      $('#s7cnDots', root).innerHTML = CN.map((_, i) => `<i class="${i === cn ? 'on' : ''}"></i>`).join('');
      $('#s7cnPrev', root).disabled = cn === 0;
      $('#s7cnNext', root).textContent = cn === CN.length - 1 ? '처음으로 ↺' : '다음 ▶';
      if (c.viz === 'split') later(() => { const v = $('#s7cv', root); if (v) v.innerHTML = '<span class="chip known flash">고려</span><span class="arrow">+</span><span class="chip known flash">항공</span><span class="small" style="margin-left:6px">둘 다 아는 조각!</span>'; }, 900);
    }
    $('#s7cnNext', root).onclick = () => { cn = (cn + 1) % CN.length; drawCN(); };
    $('#s7cnPrev', root).onclick = () => { cn = Math.max(0, cn - 1); drawCN(); };
    $('#s7cnAgain', root).onclick = drawCN;
    onLeave(() => cnTimers.splice(0).forEach(clearTimeout));
    drawCN();

    // 7-1
    const doSplit = w => { $('#s7split', root).innerHTML = w ? `<div class="chips">${split(w.toLowerCase()).map(([p, ok], i) => `<span class="chip ${ok ? 'known' : 'unknown'}" style="--i:${i}">${esc(p)}</span>`).join('<span class="arrow">+</span>')}</div>` : ''; };
    $$('#s7sb .btn', root).forEach(b => b.onclick = () => { $$('#s7sb .btn', root).forEach(x => x.classList.toggle('on', x === b)); doSplit(b.dataset.w); });
    $('#s7w', root).addEventListener('input', e => doSplit(e.target.value.trim()));
    doSplit('대북제재에도');

    // 7-2
    const near = w => Object.keys(P).filter(x => x !== w).sort((a, b) => Math.hypot(P[w][0] - P[a][0], P[w][1] - P[a][1]) - Math.hypot(P[w][0] - P[b][0], P[w][1] - P[b][1])).slice(0, 3);
    const AXES = '<line x1="0" y1="280" x2="640" y2="280" stroke="#9AA0A6"/><line x1="0" y1="0" x2="0" y2="280" stroke="#9AA0A6"/><text x="600" y="296" font-size="13" fill="#59616B">숫자 1 →</text><text x="-26" y="14" font-size="13" fill="#59616B">숫자 2</text>';
    function drawMap(sel) {
      const nb = sel ? near(sel) : [];
      let s = AXES + (sel ? nb.map(w => `<line x1="${P[sel][0]}" y1="${P[sel][1]}" x2="${P[w][0]}" y2="${P[w][1]}" stroke="#047857" stroke-width="2" stroke-dasharray="4 4"/>`).join('') : '');
      s += Object.keys(P).map(w => { const [x, y] = P[w], hi = w === sel || nb.includes(w); return `<g opacity="${sel && !hi ? .35 : 1}"><circle cx="${x}" cy="${y}" r="${w === sel ? 10 : 7}" fill="${PAL[GC[w]]}">${RM ? '' : `<animate attributeName="r" from="0" to="${w === sel ? 10 : 7}" dur=".4s"/>`}</circle><text x="${x + 12}" y="${y + 5}" font-size="15" fill="#1D2228">${w}</text></g>`; }).join('');
      $('#s7map', root).innerHTML = s;
      $('#s7mout', root).innerHTML = sel ? `'<b>${sel}</b>'에 가까운 말: ${nb.join(', ')}` : '버튼을 눌러 가까운 말을 찾아보세요.';
    }
    $$('#s7mb .btn', root).forEach(b => b.onclick = () => { embTimers.splice(0).forEach(clearTimeout); $$('#s7mb .btn', root).forEach(x => x.classList.toggle('on', x === b)); drawMap(b.dataset.m); });

    // 7-2 개수 표 → 숫자 자리 → 지도 (지도 좌표를 두 숫자로: 숫자1 = x/100, 숫자2 = (280 - y)/100)
    const E3 = ['가격', '요금', '축구'];
    const num = w => [P[w][0] / 100, (280 - P[w][1]) / 100];
    const COLS = ['…', '가격', '…', '경기', '…', '요금', '…', '축구', '…'];
    const embTimers = [];
    function drawEmb(e) {
      embTimers.splice(0).forEach(clearTimeout);
      $$('#s7eb .btn', root).forEach(b => b.classList.toggle('on', Number(b.dataset.e) === e));
      const out = $('#s7emb', root), wrap = $('#s7mapwrap', root);
      wrap.style.display = e === 2 ? '' : 'none';
      if (e === 0) {
        out.innerHTML = `<p class="muted">3~6단계에서는 단어를 사전의 <b>자기 칸 하나만 1</b>이고 나머지는 모두 0인 숫자 줄로 나타냈어요(실제 사전은 칸이 ${MODEL.vocab.length.toLocaleString()}개). 사전에 가격·요금·축구 칸이 있다고 해 볼게요. <span class="demo-tag">설명용 예</span></p>
          <div class="tbl-wrap"><table class="tbl"><thead><tr><th>단어</th>${COLS.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>
          ${E3.map(w => `<tr><td><b>${w}</b></td>${COLS.map(c => c === '…' ? '<td class="z">0…</td>' : `<td class="${c === w ? 'on' : 'z'}">${c === w ? 1 : 0}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
          <div class="warnbox">세 단어 모두 1이 있는 칸이 달라서 <b>겹치는 칸이 하나도 없어요</b>. 그래서 컴퓨터가 보기에는 가격과 요금이 다른 정도나, 가격과 축구가 다른 정도가 <b>똑같아요</b>.</div>`;
      } else if (e === 1) {
        out.innerHTML = `<p class="muted">임베딩은 단어마다 <b>짧은 숫자 몇 개</b>를 줘요. 여기서는 숫자 2개만 써 볼게요.</p>
          <div class="tbl-wrap"><table class="tbl" style="max-width:360px"><thead><tr><th>단어</th><th>숫자 1</th><th>숫자 2</th></tr></thead><tbody>
          ${E3.map((w, i) => `<tr class="flash" style="animation-delay:${i * 250}ms"><td><b>${w}</b></td><td>${num(w)[0].toFixed(1)}</td><td>${num(w)[1].toFixed(1)}</td></tr>`).join('')}</tbody></table></div>
          <div class="infobox">이 숫자는 <b>공부하면서 정해져요</b>. "___이 비싸다"처럼 <b>비슷한 자리에서 쓰이는 말</b>(가격, 요금)은 비슷한 숫자가 되고, 다르게 쓰이는 말(축구)은 다른 숫자가 돼요. 실제 모델은 숫자 2개가 아니라 <b>수백~수천 개</b>를 써요.</div>
          <p class="small"><span class="demo-tag">설명용 · 교사가 정한 값</span> 숫자 2개는 지도의 가로·세로 자리로 그대로 찍을 수 있어요. → ③</p>`;
      } else {
        out.innerHTML = '<p class="muted">숫자 1을 가로, 숫자 2를 세로 자리로 삼아 점을 찍어요. 먼저 세 단어를 찍고, 다른 단어들도 찍어 볼게요.</p>';
        const svg = $('#s7map', root);
        svg.innerHTML = AXES + E3.map((w, i) => { const [x, y] = P[w], [a, b] = num(w); return `<g class="flash" style="animation-delay:${i * 400}ms"><line x1="${x}" y1="${y}" x2="${x}" y2="280" stroke="#9AA0A6" stroke-dasharray="3 3"/><line x1="0" y1="${y}" x2="${x}" y2="${y}" stroke="#9AA0A6" stroke-dasharray="3 3"/><circle cx="${x}" cy="${y}" r="8" fill="${PAL[GC[w]]}"/><text x="${x + 12}" y="${y + 5}" font-size="15" fill="#1D2228">${w} (${a.toFixed(1)}, ${b.toFixed(1)})</text></g>`; }).join('');
        $('#s7mout', root).textContent = '가격과 요금은 숫자가 비슷해서 가까이, 축구는 멀리 찍혀요.';
        embTimers.push(setTimeout(() => { if ($('#s7map', root)) { drawMap(null); $('#s7mout', root).innerHTML = '다른 단어들도 찍었어요. 버튼을 눌러 가까운 말을 찾아보세요.'; } }, RM ? 0 : 2600));
      }
    }
    $$('#s7eb .btn', root).forEach(b => b.onclick = () => drawEmb(Number(b.dataset.e)));
    onLeave(() => embTimers.splice(0).forEach(clearTimeout));
    drawEmb(0);

    // 7-3 네 단계: 숫자 묶음 = PT를 두 숫자로 (숫자1 = x/100, 숫자2 = (210 - y)/100)
    const numOf = ([x, y]) => [x / 100, (210 - y) / 100];
    const fmt2 = ([a, b]) => `(${a.toFixed(1)}, ${b.toFixed(1)})`;
    const mixed = k => { const row = ON[k]['불친절해요']; return [ORDER.reduce((s, w) => s + row[w] * PT[w][0], 0), ORDER.reduce((s, w) => s + row[w] * PT[w][1], 0)]; };
    const WCOL = { 놀이기구는: '#1D4ED8', 좋고: '#B45309', 직원은: '#6D28D9', 불친절해요: '#B91C1C' };
    let ast = 0;
    function sentRow(k, withNo) {
      return `<div class="arow"><b class="alab">${'AB'[k]}</b>${W[k].map((w, i) => `<span class="achip" style="border-color:${WCOL[w]}">${withNo ? `<i class="ano">${i + 1}</i>` : ''}<b>${w}</b><span class="small">${fmt2(numOf(PT[w]))}</span></span>`).join('')}</div>`;
    }
    function attSvg(k) {
      const xs = [62, 140, 204, 282], cy = [0, 22, 42], row = ON[k]['불친절해요'], to = W[k];   // 멀리 있는 단어일수록 화살표를 높게
      return `<svg viewBox="0 -6 330 102" width="100%" class="asvg"><defs><marker id="s7ar${k}" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#047857"/></marker></defs>
        <text x="2" y="84" font-size="12" font-weight="700" fill="#59616B">${'AB'[k]}</text>
        ${to.slice(0, 3).map((w, i) => { const v = row[w]; return `<path d="M ${xs[3]} 64 Q ${(xs[3] + xs[i]) / 2} ${cy[i]} ${xs[i]} 64" fill="none" stroke="#047857" stroke-opacity="${0.35 + v}" stroke-width="${1 + v * 10}" marker-end="url(#s7ar${k})" class="${RM ? '' : 'cdraw'}"/><text x="${(xs[3] + xs[i]) / 2}" y="${32 + cy[i] / 2 - 6}" font-size="12" text-anchor="middle" fill="#047857" font-weight="700">${Math.round(v * 100)}%</text>`; }).join('')}
        ${to.map((w, i) => `<text x="${xs[i]}" y="84" font-size="13" text-anchor="middle" fill="#1D2228" font-weight="${w === '불친절해요' || row[w] > 0.4 ? 700 : 400}">${w}</text>`).join('')}</svg>`;
    }
    function drawAst() {
      $$('#s7ab .btn', root).forEach(b => b.classList.toggle('on', Number(b.dataset.st) === ast));
      const el = $('#s7ast', root);
      if (ast === 0) {
        el.innerHTML = `<p class="muted">7-2처럼 단어마다 숫자 묶음을 줘요. 같은 단어는 어느 문장에 있든 같은 숫자 묶음이에요.</p>${sentRow(0, false)}${sentRow(1, false)}
          <div class="warnbox">A와 B에는 <b>똑같은 숫자 묶음 네 개</b>가 들어 있어요. 순서만 다를 뿐이라, 이대로 모아서 보면 두 문장을 구별할 수 없어요.</div>`;
      } else if (ast === 1) {
        el.innerHTML = `<p class="muted">단어마다 <b>번호표(자리 표시)</b>를 붙여요. 이걸 <b>위치 정보</b>라고 해요.</p>${sentRow(0, true)}${sentRow(1, true)}
          <div class="infobox">이제 모델은 단어의 <b>자리</b>를 알아요. '불친절해요'는 둘 다 4번째지만, 바로 앞 3번째 단어가 A는 <b>직원은</b>, B는 <b>놀이기구는</b>이에요.</div>`;
      } else if (ast === 2) {
        el.innerHTML = `<p class="muted">단어마다 문장 안의 다른 단어를 둘러보고, <b>관련 있는 단어의 정보를 많이</b> 섞어 와서 자기 숫자 묶음을 고쳐요. 이걸 <b>어텐션</b>이라고 해요. 화살표는 '불친절해요'라는 단어가 다른 단어에서 섞어 오는 비율이에요(굵을수록 많이). 자기 정보 25%는 화살표에서 뺐어요.</p>
          <div class="grid2">${attSvg(0)}${attSvg(1)}</div>
          <div class="infobox">A의 '불친절해요'는 <b>'직원은'</b>이라는 단어의 정보를, B의 '불친절해요'는 <b>'놀이기구는'</b>이라는 단어의 정보를 가장 많이(${Math.round(ON[0]['불친절해요']['직원은'] * 100)}%) 섞어 와요. 자리 표시가 있어서 이렇게 문장마다 비율이 달라질 수 있어요.</div>
          <p class="small">회의에서 관련 있는 사람의 말을 더 많이 듣고 내 생각을 고치는 것과 비슷해요. 사람처럼 생각한다는 뜻이 아니라 숫자를 섞는 계산이에요.</p>`;
      } else {
        const ma = mixed(0), mb = mixed(1), st = PT['불친절해요'];
        el.innerHTML = `<p class="muted">섞고 나면 '불친절해요'의 숫자 묶음이 바뀌어요.</p>
          <div class="grid2"><div><table class="tbl" style="max-width:360px"><thead><tr><th></th><th>'불친절해요'의 숫자 묶음</th></tr></thead><tbody>
            <tr><td>섞기 전 (A, B 같음)</td><td>${fmt2(numOf(st))}</td></tr>
            <tr class="pick"><td><b>A에서 섞은 뒤</b></td><td><b>${fmt2(numOf(ma))}</b> → 직원 쪽으로</td></tr>
            <tr class="mine"><td><b>B에서 섞은 뒤</b></td><td><b>${fmt2(numOf(mb))}</b> → 놀이기구 쪽으로</td></tr></tbody></table></div>
          <svg viewBox="0 0 320 210" width="100%" style="background:var(--soft);border-radius:12px">
            ${ORDER.map(w => `<circle cx="${PT[w][0]}" cy="${PT[w][1]}" r="7" fill="${WCOL[w]}" opacity=".55"/><text x="${PT[w][0] - 30}" y="${PT[w][1] + 24}" font-size="13" fill="#59616B">${w}</text>`).join('')}
            ${[[ma, '#B45309', 'A'], [mb, '#1D4ED8', 'B']].map(([m, c, l]) => `<line x1="${st[0]}" y1="${st[1]}" x2="${m[0]}" y2="${m[1]}" stroke="${c}" stroke-width="2" stroke-dasharray="5 4"/><circle r="9" fill="${c}" cx="${RM ? m[0] : st[0]}" cy="${RM ? m[1] : st[1]}">${RM ? '' : `<animate attributeName="cx" from="${st[0]}" to="${m[0]}" dur="1s" fill="freeze"/><animate attributeName="cy" from="${st[1]}" to="${m[1]}" dur="1s" fill="freeze"/>`}</circle><text x="${m[0] - 4}" y="${m[1] - 14}" font-size="13" font-weight="700" fill="${c}">${l}</text>`).join('')}
          </svg></div>
          <div class="infobox"><b>같은 단어 '불친절해요'가 문장에 따라 다른 숫자 묶음</b>이 됐어요. 이렇게 앞뒤 말(문맥)을 반영한 숫자로 바꾸는 것이 트랜스포머가 하는 일이에요. 그래도 관계를 틀릴 때가 있어요.</div>`;
      }
    }
    $$('#s7ab .btn', root).forEach(b => b.onclick = () => { ast = Number(b.dataset.st); drawAst(); });
    drawAst();

    // 7-3 더 해 보기 (섞는 비율 직접 보기)
    function drawAtt() {
      $$('#s7s .btn', root).forEach(b => b.classList.toggle('on', Number(b.dataset.s) === S));
      const pb = $('#s7pos', root); pb.classList.toggle('on', posOn); pb.textContent = posOn ? '자리 표시 켜짐' : '자리 표시 꺼짐';
      $('#s7sent', root).innerHTML = W[S].map((w, i) => `<span class="chip click ${w === sel ? 'sel' : ''}" data-w="${w}">${i + 1}. ${w}</span>`).join('');
      $$('#s7sent [data-w]', root).forEach(c => c.onclick = () => { sel = c.dataset.w; drawAtt(); });
      const row = posOn ? ON[S][sel] : OFF[sel];
      $('#s7att', root).innerHTML = `<div class="small">'<b>${sel}</b>'라는 단어가 섞어 오는 비율 (단어 이름 순으로 정렬)</div>`
        + barsHTML(ORDER.map(w => ({ label: w, value: row[w], text: Math.round(row[w] * 100) + '%', color: w === sel ? '#9AA0A6' : 'var(--accent)' })));
      growBars($('#s7att', root));
      // 섞인 뒤 숫자 표현 = 비율에 따라 다른 단어 자리를 섞은 위치 (설명용)
      const mx = ORDER.reduce((s, w) => s + row[w] * PT[w][0], 0), my = ORDER.reduce((s, w) => s + row[w] * PT[w][1], 0);
      const [sx, sy] = PT[sel];
      $('#s7mix', root).innerHTML = ORDER.map(w => `<circle cx="${PT[w][0]}" cy="${PT[w][1]}" r="7" fill="${w === sel ? '#9AA0A6' : '#B4B9BF'}"/><text x="${PT[w][0] - 30}" y="${PT[w][1] + 24}" font-size="13" fill="#59616B">${w}</text>`).join('')
        + `<line x1="${sx}" y1="${sy}" x2="${mx}" y2="${my}" stroke="#047857" stroke-width="2.5" stroke-dasharray="5 4"/>`
        + (RM ? `<circle cx="${mx}" cy="${my}" r="9" fill="#047857"/>` : `<circle cx="${sx}" cy="${sy}" r="9" fill="#047857"><animate attributeName="cx" from="${sx}" to="${mx}" dur=".9s" fill="freeze"/><animate attributeName="cy" from="${sy}" to="${my}" dur=".9s" fill="freeze"/></circle>`);
      $('#s7mixcap', root).textContent = `초록 점: 섞은 뒤 '${sel}'의 숫자 표현 (설명용 두 숫자). 비율이 큰 단어 쪽으로 움직여요.`;
      $('#s7msg', root).innerHTML = posOn
        ? `자리 표시가 켜져 있어서 문장 A와 B에서 '${sel}'라는 단어가 섞어 오는 비율이 달라요. 문장을 바꿔 눌러 보세요.`
        : '이 예시처럼 순서를 알려 주는 장치가 모두 없으면, 같은 조각들의 자리만 바꿔서는 관계를 구별하기 어려워요. 문장 A와 B의 막대가 같아요.';
    }
    $$('#s7s .btn', root).forEach(b => b.onclick = () => { S = Number(b.dataset.s); drawAtt(); });
    $('#s7pos', root).onclick = () => { posOn = !posOn; drawAtt(); };
    $$('#s7guess .btn', root).forEach(b => b.onclick = () => { guess = b.dataset.g; $$('#s7guess .btn', root).forEach(x => x.classList.toggle('on', x === b)); });
    const onKey = e => { if (/^[1-4]$/.test(e.key) && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { sel = W[S][Number(e.key) - 1]; drawAtt(); } };
    document.addEventListener('keydown', onKey);
    onLeave(() => document.removeEventListener('keydown', onKey));
    drawAtt();
  },
});
