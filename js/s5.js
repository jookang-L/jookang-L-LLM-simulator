/* 5단계 분류: 단서 더하기 */
'use strict';
STAGES.push({
  short: '분류하기',
  render(root) {
    const S = CORE.stats;
    const correct = PRED_A.filter((p, i) => p === TEST[i].topic).length;
    const answers = store.get('quiz', {});
    const topCues = (k, n = 8) => MODEL.coef[k].map((c, j) => [c, j]).sort((a, b) => b[0] - a[0]).slice(0, n).map(([, j]) => MODEL.vocab[j]);
    const cueCard = k => `<div class="stat"><div style="margin-bottom:6px">${topicTag(k)}</div><div class="chips">${topCues(k).map((w, i) => `<span class="chip" style="--i:${i};border-color:${TOPIC_COLOR[k]}">${esc(w)}</span>`).join('')}</div></div>`;
    const reveal = new Set(store.get('quizReveal', []));
    const DEMO_T = TITLES[265];   // 월드컵 고개 숙인 손흥민과 이승우 (공부용, 스포츠)

    root.innerHTML = stageHead(5, '분류하기', '레시피를 공부한 요리사가 처음 맛보는 요리 맞히기', '컴퓨터가 공부용 제목과 정답을 보고 <b>"이 조각은 어느 주제의 단서인가"</b>를 배워요. 처음 보는 제목은 조각들의 단서를 주제마다 더해서 가장 높은 주제를 골라요.')
      + card('5-1', '공부용과 시험용 나누기', `
        <div class="grid2">
          <div class="stat"><div class="k">공부용 (학습)</div><div class="bignum">1,120개</div><div class="small">주제마다 160개 · 사전·무게·단서를 여기서만 만들어요</div></div>
          <div class="stat" style="background:#FFF6D6"><div class="k">🔒 시험용 (평가)</div><div class="bignum">280개</div><div class="small">주제마다 40개 · 채점할 때 처음 봐요</div></div>
        </div>
        ${barsHTML([{ label: '공부용', value: 1120, text: '80%' }, { label: '시험용', value: 280, text: '20%', color: 'var(--input-line)' }], { max: 1120 })}`, 2)
      + card('5-2', '컴퓨터는 어떻게 공부할까? (제목 하나 따라가기)', `
        <p class="muted">공부용 제목 <b>${esc(DEMO_T.title)}</b> ${topicTag(DEMO_T.topic)} 하나가 바퀴마다 겪는 일을 한 단계씩 봐요. 다른 1,119개 제목도 같은 일을 동시에 겪어요. 숫자는 이 화면에서 실제로 계산한 값이에요.</p>
        <div class="row"><button class="btn" id="s5dPrev">◀ 이전</button><button class="btn big on" id="s5dNext">시작 ▶</button><button class="btn ghost" id="s5dAuto">▶ 자동 재생</button><span class="small" id="s5dPos"></span></div>
        <div class="dmsg" id="s5dMsg">시작 ▶을 누르면 1바퀴부터 따라가요.</div>
        <div id="s5dBox"></div>`, 3)
      + card('5-3', '60바퀴 한꺼번에 공부하기', `
        <p class="muted">공부용 제목 1,120개를 4단계 점수(TF-IDF) 줄로 바꾸고, 정답 주제와 함께 보면서 <b>단서</b>를 조금씩 고쳐요. <b>한 바퀴</b> = 1,120개를 모두 한 번 보고 단서를 고치는 것이에요.</p>
        <p class="muted"><b>단서</b> = 단어와 주제마다 하나씩 있는 숫자예요(약 4만 개). 예를 들어 '감독 → 스포츠' 단서는 제목에 '감독'이 나오면 스포츠 점수를 얼마나 올릴지 정해요.</p>
        <div class="infobox">① 처음엔 단서가 모두 0이라 어떤 제목이든 7개 주제 점수가 같고, 확률도 똑같아요(100% ÷ 7 ≈ 14%). ② 제목마다 주제별 점수(TF-IDF × 단서를 더한 값 + 주제별 기본값)를 ${term('소프트맥스')}를 거쳐 확률로 바꾸고, <b>정답과 비교</b>해요. ③ 1,120개를 다 본 뒤, 정답 주제 확률은 올라가고 잘못 높게 준 주제는 내려가는 쪽으로 단서를 고쳐요. ④ 다음 바퀴는 고친 단서로 다시 ②~③을 해요.</div>
        <div class="row"><button class="btn big on" id="s5go">공부 시작 ▶</button><button class="btn ghost" id="s5reset">처음부터 ↺</button><span class="bignum" id="s5ep" style="font-size:1.4rem"></span><span class="muted" id="s5acc"></span></div>
        <div class="grid2" style="margin-top:12px">
          <div class="stat"><div class="k">단서 4만 개 중 3개가 바뀌는 모습</div><div id="s5cues"></div><p class="small">세로 선 = 수업 노트북에서 끝까지 공부한 값(5-4부터 쓰는 값)</p></div>
          <div class="stat"><div class="k">공부용 제목 하나의 주제 확률</div><div class="small" style="margin:4px 0">${esc(DEMO_T.title)} ${topicTag(DEMO_T.topic)}</div><div id="s5prob"></div></div>
        </div>
        <div id="s5done"></div>
        <p class="small"><span class="demo-tag">설명용</span> 이 화면에서 공부를 직접 다시 해요(경사 하강법). 60바퀴까지 하면 노트북 모델과 거의 같은 단서가 돼요. 5-4부터는 노트북과 똑같은 모델을 써요.</p>`, 4)
      + card('5-4', '컴퓨터가 배운 단서', `
        <p class="muted">공부용 제목과 <b>정답 주제</b>를 함께 보고 배운 주제별 단서 조각이에요(단서가 센 순서 8개). 4단계의 점수(TF-IDF)가 큰 조각이 아니라, 그 주제를 가려내는 데 도움이 된다고 배운 조각이에요. 뚜렷한 주제와 흐린 주제를 비교해 보세요.</p>
        <div class="grid2">${cueCard(5)}${cueCard(2)}</div>
        <div class="ask">스포츠 단서와 사회 단서 중 어느 쪽이 주제를 더 잘 알려 줄 것 같나요?</div>
        <p class="muted">단서 조각은 이 모델이 그 주제의 점수를 높이는 쪽으로 배운 조각이에요. 그 주제 제목에 많이 나왔다는 뜻과 꼭 같지는 않고, 원인이라는 뜻도 아니에요.</p>
        ${more('7개 주제 전체 보기', `<div class="grid3">${TOPICS.map((_, k) => cueCard(k)).join('')}</div><p class="small">'sk'는 스포츠 단서, 'skt'는 IT과학 단서예요. 왜 그럴까요?</p>`)}`, 5)
      + card('5-5', '시험 보기', `
        <p class="muted">공부를 마친 모델(${term('로지스틱 회귀')})이 제목을 맞혀요. ① 제목을 4단계 점수(TF-IDF)로 바꾸고, 긴 제목과 짧은 제목을 공평하게 비교하려고 점수 줄의 크기를 똑같이 맞춰요 ② 조각마다 <b>점수 × 그 주제의 단서</b>를 주제별로 더하고, 주제마다 정해진 기본값도 더해요 ③ 확률로 바꿔서 가장 높은 주제를 골라요.</p>
        ${inputZone('s5in', '예: 류현진 시즌 첫 승리', '제목을 입력해 보세요')}
        <div id="s5out"></div>
        <p class="small">막대의 퍼센트는 모델이 계산한 주제별 확률이에요. 맞을 가능성을 보장하지는 않아요.</p>
        <div class="card-h" style="margin-top:16px"><h3 style="font-size:1.05rem">1단계 퀴즈를 컴퓨터도 풀어 봐요</h3><span class="hint">내 답을 먼저 정한 뒤 컴퓨터의 답을 열어요</span></div>
        <div id="s5quiz"></div>`, 6)
      + card('5-6', '채점하기', `
        <p class="muted">공부하지 않은 시험용 280개로만 채점해요.</p>
        ${barsHTML([
          { label: '가장 많은 주제만 답하기', value: S.baseline, text: pct(S.baseline), color: '#9AA0A6' },
          { label: '우리 모델', value: correct / TEST.length, text: pct(correct / TEST.length), best: true },
        ])}
        <p class="small">280개 중 <b>${correct}개</b> 맞힘</p>
        <div class="warnbox">공부용 1,120개를 다시 풀게 하면 <b>${pct(S.trainAcc)}</b>를 맞혀요. 공부한 문제에서는 거의 다 맞혔지만 처음 보는 문제는 다르죠. 그래서 시험 문제를 따로 빼 둬요.</div>
        ${more('더 보기: 다른 방법과 비교', `<p>3단계 개수 표(BoW)로 같은 모델을 만들면 ${pct(S.accBow)}예요. 280개를 한 번 나눠 본 결과라 몇 %p 차이는 우연일 수도 있어요.</p>`)}`, 7)
      + card('5-7', '다음 질문', `<div class="ask">틀린 제목에서 모델은 어떤 조각에 끌렸을까요? 사람이 본 정보 중 무엇을 놓쳤을까요? → 6단계</div>`, 8)
      + say('컴퓨터는 공부용 제목에서 조각마다 주제별 단서를 배우고, 처음 보는 제목은 조각의 점수 × 단서를 주제마다 더해 가장 높은 주제를 고른다. 점수는 처음 보는 제목으로 매긴다.');

    // 5-2 학습 보여 주기: 공부용 1,120개로 로지스틱 회귀를 경사 하강법으로 다시 공부 (L2, C=1이라 노트북 값으로 수렴)
    const TRX = TRAIN.map(t => ({ x: vectorize(tokenize(t.title)), y: t.topic }));
    const DEMO_X = vectorize(tokenize(DEMO_T.title));
    const CUES = [['감독', 5], ['대통령', 6], ['신간', 3]].map(([w, k]) => ({ w, k, j: VOCAB.get(w), final: MODEL.coef[k][VOCAB.get(w)] }));
    const EPOCHS = 60, LR = 0.05, NV = MODEL.vocab.length;
    let W, B, ep, timer = null;
    const probOf = x => { const z = Array.from(B); x.forEach(([j, v]) => { for (let k = 0; k < 7; k++) z[k] += v * W[k][j]; }); const m = Math.max(...z), e = z.map(a => Math.exp(a - m)), sum = e.reduce((a, c) => a + c, 0); return e.map(a => a / sum); };
    const argmax = a => a.indexOf(Math.max(...a));
    function initTrain() {
      W = Array.from({ length: 7 }, () => new Float64Array(NV)); B = new Float64Array(7); ep = 0;
      $('#s5cues', root).innerHTML = CUES.map(c => `<div class="tbar"><span class="tl">${esc(c.w)} <span class="small">→ ${TOPICS[c.k]}</span></span><span class="tt"><i style="background:${TOPIC_COLOR[c.k]}"></i><u style="left:${c.final / 3.5 * 100}%"></u></span><span class="tv">0.00</span></div>`).join('');
      $('#s5prob', root).innerHTML = TOPICS.map((n, k) => `<div class="tbar"><span class="tl">${n}</span><span class="tt"><i style="background:${TOPIC_COLOR[k]}"></i></span><span class="tv"></span></div>`).join('');
      $('#s5done', root).innerHTML = '';
      drawTrain();
    }
    function step() {
      const gW = Array.from({ length: 7 }, () => new Float64Array(NV)), gB = new Float64Array(7);
      TRX.forEach(t => { const p = probOf(t.x); for (let k = 0; k < 7; k++) { const d = (k === t.y ? 1 : 0) - p[k]; gB[k] += d; t.x.forEach(([j, v]) => { gW[k][j] += d * v; }); } });
      for (let k = 0; k < 7; k++) { B[k] += gB[k] / TRX.length; for (let j = 0; j < NV; j++) W[k][j] += LR * (gW[k][j] - W[k][j]); }
      ep++;
    }
    function drawTrain() {
      const acc = ep ? TRX.filter(t => argmax(probOf(t.x)) === t.y).length / TRX.length : null;
      $('#s5ep', root).textContent = `${ep} / ${EPOCHS}바퀴`;
      $('#s5acc', root).innerHTML = acc === null ? '공부 전: 공부용 정답률 약 14% (모든 주제 확률이 같아서 한 주제만 찍음)' : `공부용 정답률 <b>${pct(acc)}</b>`;
      $$('#s5cues .tbar', root).forEach((el, i) => { const v = W[CUES[i].k][CUES[i].j]; $('i', el).style.width = Math.max(0, v / 3.5 * 100) + '%'; $('.tv', el).textContent = v.toFixed(2); });
      const p = probOf(DEMO_X);
      $$('#s5prob .tbar', root).forEach((el, k) => { $('i', el).style.width = (p[k] * 100) + '%'; $('.tv', el).textContent = pct(p[k], 0); el.classList.toggle('best', ep > 0 && k === argmax(p)); });
      if (ep >= EPOCHS) $('#s5done', root).innerHTML = '<div class="infobox">공부 끝! 단서가 노트북 모델의 값(세로 선)과 거의 같아졌어요. 이렇게 배운 단서가 5-4예요.</div><div class="warnbox">한 바퀴만 공부해도 공부용 정답률이 거의 99%였어요. 공부에 사용한 제목으로 잰 정답률이라 높게 나올 수 있어요. 처음 보는 제목도 잘 맞히는지는 따로 확인해야 해서, 5-6에서는 <b>처음 보는 시험용</b>으로 채점해요.</div>';
    }
    const stopTrain = () => { clearInterval(timer); timer = null; $('#s5go', root).textContent = ep >= EPOCHS ? '공부 끝 ✓' : (ep ? '이어서 공부 ▶' : '공부 시작 ▶'); };
    $('#s5go', root).onclick = () => {
      if (timer) { stopTrain(); return; }
      if (ep >= EPOCHS) return;
      $('#s5go', root).textContent = '⏸ 잠깐 멈추기';
      timer = setInterval(() => { step(); drawTrain(); if (ep >= EPOCHS) stopTrain(); }, 160);
    };
    $('#s5reset', root).onclick = () => { clearInterval(timer); timer = null; initTrain(); stopTrain(); };
    onLeave(() => clearInterval(timer));
    initTrain();

    // 5-2 제목 하나 따라가기: 같은 방법으로 공부하면서 0·1·2·60바퀴의 값을 기록
    const DTOK = [...new Set(tokenize(DEMO_T.title))].filter(w => VOCAB.has(w));
    const DJ = DTOK.map(w => VOCAB.get(w)), DY = DEMO_T.topic, HL = 0;   // HL: 고치는 양을 풀어서 보여 줄 조각(첫 조각 = 월드컵)
    const probWith = (Wm, Bv, x) => { const z = Array.from(Bv); x.forEach(([j, v]) => { for (let k = 0; k < 7; k++) z[k] += v * Wm[k][j]; }); const m = Math.max(...z), e = z.map(a => Math.exp(a - m)), sum = e.reduce((a, c) => a + c, 0); return { z, p: e.map(a => a / sum) }; };
    let SNAP = null;
    function buildSnaps() {
      const Wm = Array.from({ length: 7 }, () => new Float64Array(NV)), Bv = new Float64Array(7);
      const xs = new Map(DEMO_X), hj = DJ[HL];
      const snaps = {}, series = [];
      for (let e = 0; e <= EPOCHS; e++) {
        const { z, p } = probWith(Wm, Bv, DEMO_X);
        series.push(p[DY]);
        if ([0, 1, 2, EPOCHS].includes(e)) snaps[e] = { w: DJ.map(j => Wm.map(row => row[j])), b: Array.from(Bv), z, p, d: p.map((q, k) => (k === DY ? 1 : 0) - q) };
        if (e === EPOCHS) break;
        const gW = Array.from({ length: 7 }, () => new Float64Array(NV)), gB = new Float64Array(7);
        let own = 0, others = 0, nOthers = 0;
        TRX.forEach(t => {
          const q = probWith(Wm, Bv, t.x).p;
          for (let k = 0; k < 7; k++) { const d = (k === t.y ? 1 : 0) - q[k]; gB[k] += d; t.x.forEach(([j, v]) => { gW[k][j] += d * v; }); }
          const hv = t.x.find(([j]) => j === hj);
          if (hv) { const c = ((DY === t.y ? 1 : 0) - q[DY]) * hv[1]; if (t.x === TRX_DEMO.x) own = c; else { others += c; nOthers++; } }
        });
        if (snaps[e]) snaps[e].hl = { own, others, nOthers, brake: Wm[DY][hj], before: Wm[DY][hj], after: Wm[DY][hj] + LR * (gW[DY][hj] - Wm[DY][hj]) };
        for (let k = 0; k < 7; k++) { Bv[k] += gB[k] / TRX.length; for (let j = 0; j < NV; j++) Wm[k][j] += LR * (gW[k][j] - Wm[k][j]); }
      }
      return { snaps, series, xs };
    }
    const TRX_DEMO = TRX[TRAIN.indexOf(DEMO_T)];
    const PARTS = ['x', 'w', 'z', 'p', 'd', 'u'];
    const DSTEPS = [
      { e: 0, part: 'x', msg: () => '<b>1바퀴 ①</b> 제목을 4단계 점수(TF-IDF)로 바꿔요. 조각마다 숫자 하나가 생겨요(길이를 맞춘 값).' },
      { e: 0, part: 'w', msg: () => '<b>1바퀴 ②</b> 조각마다 7개 주제의 <b>단서</b>를 찾아요. 공부 전이라 단서가 <b>모두 0</b>이에요.' },
      { e: 0, part: 'z', msg: () => '<b>1바퀴 ③</b> 주제마다 <b>점수</b>를 계산해요. 점수 = (조각의 TF-IDF × 그 주제 단서)를 모두 더한 값 + 주제별 기본값. 지금은 모두 0점이에요.' },
      { e: 0, part: 'p', msg: () => `<b>1바퀴 ④</b> ${term('소프트맥스')}로 점수 7개를 확률로 바꿔요. 점수가 모두 같아서 확률도 모두 <b>14%</b>예요. 아직은 스포츠가 1등이 아니에요.` },
      { e: 0, part: 'd', msg: S => `<b>1바퀴 ⑤</b> 정답(스포츠)과 비교해요. 정답은 100%, 나머지는 0%여야 하니까 스포츠는 <b>${pct(S.d[DY], 0)} 모자라고</b>, 다른 주제는 14%씩 <b>넘쳐요</b>.` },
      { e: 0, part: 'u', msg: () => '<b>1바퀴 ⑥</b> 1,120개 제목을 모두 이렇게 본 뒤 <b>단서를 한 번에 고쳐요</b>. 이 제목의 조각들은 모자란 스포츠 쪽 단서가 올라가고, 넘친 주제 쪽 단서는 내려가요.' },
      { e: 1, part: 'z', msg: () => '<b>2바퀴 ③</b> 고친 단서로 점수를 다시 계산해요. 이제 스포츠 점수가 다른 주제보다 커요.' },
      { e: 1, part: 'p', msg: S => `<b>2바퀴 ④</b> 확률로 바꾸면 스포츠 <b>${pct(S.p[DY])}</b>. 처음으로 1등이 됐어요.` },
      { e: 1, part: 'd', msg: S => `<b>2바퀴 ⑤</b> 1등이지만 100%는 아니라서 아직 <b>${pct(S.d[DY], 0)}</b> 모자라요. 그래서 계속 고쳐요.` },
      { e: 1, part: 'u', msg: () => '<b>2바퀴 ⑥</b> 또 1,120개를 다 보고 단서를 고쳐요. 모자란 양이 조금 줄어서 고치는 양도 조금 줄어요.' },
      { e: 'jump', part: 'jump', msg: () => `<b>3바퀴부터 60바퀴까지</b> 같은 일을 반복해요. 스포츠 확률이 오를수록 모자란 양이 줄어 고치는 양도 줄고, 단서가 끝없이 커지지 않게 막는 <b>브레이크(규제)</b>가 있어서 약 ${pct(SNAP.snaps[EPOCHS].p[DY], 0)}에서 멈춰요. 100%까지 가면 공부한 제목만 지나치게 믿게 돼요.` },
    ];
    let dpos = -1, dtimer = null, building = false, buildTimer = null;
    const f2 = v => (Math.abs(v) < 0.005 ? '0.00' : v.toFixed(2));
    const sign = v => (v > 0 ? '+' : '') + f2(v);
    function drawDetail() {
      $('#s5dPrev', root).disabled = dpos <= 0;
      $('#s5dNext', root).textContent = dpos < 0 ? '시작 ▶' : (dpos >= DSTEPS.length - 1 ? '처음부터 ↺' : '다음 ▶');
      $('#s5dPos', root).textContent = dpos < 0 ? '' : `${dpos + 1} / ${DSTEPS.length}`;
      if (dpos < 0) { $('#s5dBox', root).innerHTML = ''; return; }
      const st = DSTEPS[dpos];
      if (st.part === 'jump') { drawJump(st); return; }
      const S = SNAP.snaps[st.e], N = st.part === 'u' ? SNAP.snaps[st.e + 1] : null;
      const at = PARTS.indexOf(st.part);
      const cls = part => (PARTS.indexOf(part) > at ? 'dpart dim' : (part === st.part ? 'dpart now' : 'dpart'));
      $('#s5dMsg', root).innerHTML = st.msg(S);
      const head = `<tr><th>조각${st.part === 'u' ? '<div class="small">(단서는 고친 뒤)</div>' : ''}</th><th>TF-IDF</th>${TOPICS.map((n, k) => `<th class="${k === DY ? 'ans' : ''}">${n}</th>`).join('')}</tr>`;
      const rows = DTOK.map((w, i) => {
        const x = SNAP.xs.get(DJ[i]);
        return `<tr><td><b>${esc(w)}</b></td><td class="${cls('x')}">${x.toFixed(2)}</td>${TOPICS.map((n, k) => {
          const v = (N || S).w[i][k], dv = N ? N.w[i][k] - S.w[i][k] : 0;
          const c = N ? (dv >= 0.005 ? 'up' : dv <= -0.005 ? 'down' : '') : '';   // 0.01보다 작게 바뀐 칸은 화살표 없이
          return `<td class="${cls('w')} ${c} ${k === DY ? 'ans' : ''}">${f2(v)}${N && c ? `<span class="dd">${c === 'up' ? '▲' : '▼'}</span>` : ''}</td>`;
        }).join('')}</tr>`;
      }).join('');
      const brow = `<tr><td colspan="2" class="small">주제별 기본값</td>${TOPICS.map((n, k) => `<td class="${cls('w')} ${k === DY ? 'ans' : ''}">${f2((N || S).b[k])}</td>`).join('')}</tr>`;
      const before = st.part === 'u' ? '<div class="small">(고치기 전)</div>' : '';   // ⑥에서는 단서만 고친 뒤 값이고 ③~⑤는 고치기 전 계산
      const zrow = `<tr class="sum"><td colspan="2"><b>③ 점수</b>${before}</td>${S.z.map((v, k) => `<td class="${cls('z')} ${k === DY ? 'ans' : ''}">${f2(v)}</td>`).join('')}</tr>`;
      const prow = `<tr><td colspan="2"><b>④ 확률</b>${before}</td>${S.p.map((q, k) => `<td class="${cls('p')} ${k === DY ? 'ans' : ''}"><div class="pbar"><i style="height:${Math.round(q * 100)}%;background:${TOPIC_COLOR[k]}"></i></div>${pct(q, 0)}</td>`).join('')}</tr>`;
      const drow = `<tr><td colspan="2"><b>⑤ 정답과 차이</b>${before}</td>${S.d.map((v, k) => `<td class="${cls('d')} ${v > 0 ? 'up' : 'down'} ${k === DY ? 'ans' : ''}">${v > 0 ? '모자람<br>' : '넘침<br>'}${pct(Math.abs(v), 0)}</td>`).join('')}</tr>`;
      const h = S.hl, hw = esc(DTOK[HL]);
      const upd = st.part === 'u' ? `<div class="infobox dpart now"><b>예: '${hw} → 스포츠' 단서는 이렇게 바뀌어요</b><br>
        ${f2(h.before)} → <b>${f2(h.after)}</b> = ${f2(h.before)} + 0.05 × ( 이 제목이 보낸 양 <b>${sign(h.own)}</b> + '${hw}' 조각이 든 다른 공부용 제목 ${h.nOthers}개가 보낸 양 <b>${sign(h.others)}</b> − 브레이크 <b>${f2(h.brake)}</b> )
        <div class="small">보낸 양 = 정답과 차이 × 그 제목에서 '${hw}'의 TF-IDF. 같은 조각이 든 제목들의 의견을 모두 합쳐서 한 번에 고쳐요. 표의 ▲▼는 이번에 오르고 내린 단서예요.</div></div>` : '';
      $('#s5dBox', root).innerHTML = `<div class="tbl-wrap"><table class="tbl dtbl">${head}${rows}${brow}${zrow}${prow}${drow}</table></div>${upd}
        <p class="small">${st.part === 'u' ? `표의 단서는 ${st.e + 1}바퀴를 마친 뒤의 값이에요.` : `표의 단서는 ${st.e === 0 ? '공부 전' : st.e + '바퀴를 마친 뒤'}의 값이에요.`} 스포츠 칸은 정답이라 테두리를 쳤어요.</p>`;
    }
    function drawJump(st) {
      $('#s5dMsg', root).innerHTML = st.msg();
      const S = SNAP.snaps[EPOCHS], sr = SNAP.series, W0 = 560, H0 = 160;
      const pts = sr.map((q, e) => `${(e / EPOCHS * W0).toFixed(1)},${(H0 - q * H0 / 0.6).toFixed(1)}`).join(' ');
      const mark = [0, 1, 2, 10, 30, 60].map(e => `<g><circle cx="${e / EPOCHS * W0}" cy="${H0 - sr[e] * H0 / 0.6}" r="4" fill="${TOPIC_COLOR[DY]}"/>${[1, 2].includes(e) ? '' : `<text x="${e / EPOCHS * W0}" y="${H0 - sr[e] * H0 / 0.6 - 9}" font-size="12" text-anchor="${e === 60 ? 'end' : e === 0 ? 'start' : 'middle'}">${pct(sr[e], 0)}</text>`}</g>`).join('');
      $('#s5dBox', root).innerHTML = `<div class="stat"><div class="k">바퀴마다 이 제목의 스포츠 확률</div>
        <svg viewBox="-10 -20 590 205" width="100%" role="img" aria-label="바퀴마다 스포츠 확률 그래프"><line x1="0" y1="${H0}" x2="${W0}" y2="${H0}" stroke="#ccc"/><polyline points="${pts}" fill="none" stroke="${TOPIC_COLOR[DY]}" stroke-width="3"/>${mark}
        <text x="0" y="${H0 + 18}" font-size="12">공부 전</text><text x="${W0}" y="${H0 + 18}" font-size="12" text-anchor="end">60바퀴</text></svg></div>
        <div class="tbl-wrap" style="margin-top:10px"><table class="tbl dtbl"><tr><th>조각</th>${TOPICS.map((n, k) => `<th class="${k === DY ? 'ans' : ''}">${n}</th>`).join('')}</tr>
        ${DTOK.map((w, i) => `<tr><td><b>${esc(w)}</b></td>${S.w[i].map((v, k) => `<td class="${k === DY ? 'ans' : ''} ${v > 0.005 ? 'up' : v < -0.005 ? 'down' : ''}">${f2(v)}</td>`).join('')}</tr>`).join('')}</table></div>
        <p class="small">60바퀴 뒤 단서. 여러 스포츠 제목에 나온 '${esc(DTOK[0])}'의 스포츠 단서가 가장 커요. 한 제목에만 나온 조각은 작아요. 4단계 TF-IDF 무게와는 반대예요. 이렇게 60바퀴를 한꺼번에 돌리는 모습은 5-3에서 봐요.</p>`;
    }
    const goDetail = n => {
      const go = () => { dpos = Math.max(0, Math.min(DSTEPS.length - 1, n)); drawDetail(); };
      if (SNAP) { go(); return; }
      if (building) return;
      building = true;
      $('#s5dMsg', root).textContent = '공부 과정을 계산하는 중이에요…';   // 처음 한 번 60바퀴를 계산(1~2초)
      buildTimer = setTimeout(() => { SNAP = buildSnaps(); go(); }, 30);
    };
    const stopAuto = () => { clearInterval(dtimer); dtimer = null; $('#s5dAuto', root).textContent = '▶ 자동 재생'; };
    $('#s5dNext', root).onclick = () => { stopAuto(); goDetail(dpos >= DSTEPS.length - 1 ? 0 : dpos + 1); };
    $('#s5dPrev', root).onclick = () => { stopAuto(); goDetail(dpos - 1); };
    $('#s5dAuto', root).onclick = () => {
      if (dtimer) { stopAuto(); return; }
      if (dpos >= DSTEPS.length - 1) dpos = -1;
      goDetail(dpos + 1);
      $('#s5dAuto', root).textContent = '⏸ 자동 재생 멈추기';
      dtimer = setInterval(() => { if (dpos >= DSTEPS.length - 1) { stopAuto(); return; } goDetail(dpos + 1); }, 4500);
    };
    onLeave(() => { clearInterval(dtimer); clearTimeout(buildTimer); });
    drawDetail();

    function result(text) {
      const ts = tokenize(text);
      const r = scores(ts);
      const known = ts.filter(w => VOCAB.has(w));
      const contrib = j => r.v.find(([jj]) => jj === j);
      // 같은 조각이 두 번 나와도 칩은 하나 (조각별로 합친 값을 한 번만 보여 줌)
      const chipsHtml = [...new Set(ts)].map((w, i) => {
        const n = ts.filter(x => x === w).length, times = n > 1 ? ` ×${n}` : '';
        const j = VOCAB.get(w);
        if (j === undefined) return `<span class="chip unknown" style="--i:${i}">${esc(w)}${times}</span>`;
        const x = contrib(j)[1], c = x * MODEL.coef[r.best][j];
        return `<span class="chip known" style="--i:${i}">${esc(w)}${times}<span class="t">${c >= 0 ? '+' : ''}${c.toFixed(2)}</span></span>`;
      }).join('');
      return `<div class="chips">${chipsHtml}</div><p class="small">아는 조각 ${known.length}개 / 전체 ${ts.length}개 · 조각 옆 숫자는 모델의 답 주제에 더해진 값</p>`
        + barsHTML(r.p.map((p, k) => ({ label: TOPICS[k], value: p, text: pct(p, 0), color: TOPIC_COLOR[k], best: k === r.best })), { max: Math.max(...r.p) })
        + `<p style="margin-top:8px">모델의 답: ${topicTag(r.best)}</p>`
        + (known.length === 0 ? '<div class="warnbox">근거가 되는 조각이 하나도 없어요. 그래도 모델은 하나를 골라요. (이 모델은 아는 조각이 없으면 \'사회\'를 골라요.) 7개 주제 밖의 문장도 억지로 7개 중 하나로 분류해요.</div>' : '');
    }
    $('#s5in', root).addEventListener('input', e => {
      const out = $('#s5out', root);
      out.innerHTML = e.target.value.trim() ? result(e.target.value) : '';
      growBars(out);
    });

    function drawQuiz() {
      $('#s5quiz', root).innerHTML = QUIZ.map((idx, q) => {
        const t = TITLES[idx], a = answers[idx], m = predictTitle(t.title);
        const open = reveal.has(idx);
        return `<div class="infobox"><div style="font-weight:500">${q + 1}. ${esc(t.title)}</div>
          <div class="row small" style="margin-top:4px">내 답: ${a !== undefined ? topicTag(a) : '<span>1단계에서 아직 안 풂</span>'}
          ${a === undefined ? TOPICS.map((n, k) => `<button class="btn" data-q="${idx}" data-k="${k}">${n}</button>`).join('') : ''}
          ${open ? ` · 컴퓨터: ${topicTag(m)} · 데이터의 주제: ${topicTag(t.topic)}` : (a !== undefined ? `<button class="btn" data-open="${idx}">컴퓨터 답 열기</button>` : '')}</div></div>`;
      }).join('') + (() => {
        const done = QUIZ.filter(i => reveal.has(i) && answers[i] !== undefined);
        if (!done.length) return '';
        const me = done.filter(i => answers[i] === TITLES[i].topic).length, ai = done.filter(i => predictTitle(TITLES[i].title) === TITLES[i].topic).length;
        return `<p><b>나 ${me} / ${done.length}</b> · <b>컴퓨터 ${ai} / ${done.length}</b> <span class="small">(5문제는 재미로 비교해요. 실력 비교가 아니에요)</span></p>`;
      })();
      $$('#s5quiz [data-q]', root).forEach(b => b.onclick = () => { answers[b.dataset.q] = Number(b.dataset.k); store.set('quiz', answers); drawQuiz(); });
      $$('#s5quiz [data-open]', root).forEach(b => b.onclick = () => { reveal.add(Number(b.dataset.open)); store.set('quizReveal', [...reveal]); drawQuiz(); });
    }
    drawQuiz();
  },
});
