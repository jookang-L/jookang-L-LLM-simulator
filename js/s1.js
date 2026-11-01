/* 1단계 데이터 확인 */
'use strict';
STAGES.push({
  short: '데이터 확인',
  render(root) {
    // 주제별 학습용 예시 2개씩 (누가 봐도 그 주제인 짧은 제목, 맞혀 보기 5문제와 겹치지 않는 공부용 데이터에서 고름)
    const samples = [325, 424, 937, 1326, 1099, 1347, 803, 1314, 1385, 147, 265, 1233, 8, 904].map(i => TITLES[i]);
    const answers = store.get('quiz', {});
    const kinds = [
      { key: 'num', label: '숫자', re: /[0-9]/g },
      { key: 'eng', label: '영어', re: /[A-Za-z]/g },
      { key: 'han', label: '한자', re: /[一-鿿]/g },
      { key: 'sym', label: '기호 (한자 제외)', re: /[^0-9A-Za-z가-힣\s一-鿿]/g },
    ];
    const lens = TITLES.map(t => t.title.length);
    const avgLen = lens.reduce((a, b) => a + b, 0) / lens.length;

    root.innerHTML = stageHead(1, '데이터 확인', '재료 확인', '컴퓨터에게 줄 재료가 어떻게 생겼는지 눈으로 확인해요. 재료는 <b>뉴스 제목 1,400개</b>와, 제목마다 붙은 <b>정답 주제</b>예요.')
      + card('1-1', '주제별 예시 보기', `
        <p class="muted">데이터 한 줄은 <b>문제(제목)</b>와 <b>정답(주제)</b>이 짝지어 있어요. 주제 7개마다 제목 2개씩 골랐어요. 줄을 눌러 보세요.</p>
        <div class="tbl-wrap"><table class="tbl" id="s1tbl"><thead><tr><th>제목 <span class="real-tag">문제(입력)</span></th><th>주제 <span class="real-tag">정답</span></th></tr></thead>
        <tbody>${samples.map((t, r) => `<tr class="click" data-r="${r}"><td class="wrap">${esc(t.title)}</td><td>${topicTag(t.topic)}</td></tr>`).join('')}</tbody></table></div>
        <div class="infobox" id="s1row">줄을 누르면 문제와 정답이 나뉘어 보여요.</div>
        <p style="margin:16px 0 6px;font-weight:700">전체 1,400개는 주제별로 몇 개일까요?</p>
        ${barsHTML(TOPICS.map((n, k) => ({ label: n, value: TITLES.filter(t => t.topic === k).length, text: TITLES.filter(t => t.topic === k).length + '개', color: TOPIC_COLOR[k] })), { max: 220 })}
        <div class="ask">주제마다 200개씩이에요. 실제 뉴스도 주제마다 똑같이 나올까요?</div>
        ${more('생각해 보기 답', '<p>아니에요. 수업용으로 주제마다 200개씩 맞춘 데이터예요. 이 숫자만으로는 실제 뉴스의 주제 비율을 알 수 없어요.</p>')}
        ${more('더 보기: 데이터 파일의 topic_idx 칸', '<p>데이터 파일에는 <b>topic_idx</b>라는 칸도 있어요. 정답 주제를 번호로 바꾼 것이에요(0 IT과학 … 6 정치). 입력에 넣으면 정답을 미리 알려 준 시험이 되니까 입력에서 빼요. 2부에서 코드로 파일을 열 때 다시 만나요.</p>')}`, 2)
      + card('1-2', '먼저 내가 맞혀 보기', `
        <div class="infobox">방금 예시로 <b>공부</b>했으니 이제 <b>시험</b>이에요. 컴퓨터도 똑같이 정답이 붙은 제목으로 공부한 뒤, 처음 보는 제목으로 시험을 봐요.</div>
        <p class="muted">주제를 가린 제목 5개예요. 내 생각에 맞는 주제를 눌러 보세요. 5단계에서 컴퓨터도 같은 5문제를 풀어요.</p>
        <div id="s1quiz"></div>
        <div class="infobox" id="s1score"></div>
        <p class="small">이 5문제는 컴퓨터가 공부하지 않은 시험용 제목 280개 중에서 골랐어요. 1문제가 20점이라 재미로 비교해요.</p>`, 3)
      + card('1-3', '여러 종류의 글자 찾기', `
        <div class="infobox"><b>왜 찾아볼까요?</b> 뉴스 제목에는 한글만 있는 게 아니라 숫자, 영어, 한자(北, 美), 기호(…, %)가 섞여 있어요. 어떤 글자가 얼마나 섞였는지 알아야 2단계에서 <b>무엇을 지우고 무엇을 남길지</b> 정할 수 있어요. 예를 들어 한자 北을 지우면 '북한'이라는 단서가 사라질 수도 있어요.</div>
        <p class="muted">버튼을 누르면 그런 글자가 들어 있는 제목 수와 예시가 나와요.</p>
        <div class="row" id="s1kinds">${kinds.map(k => `<button class="btn" data-k="${k.key}">${k.label}</button>`).join('')}</div>
        <div id="s1kindout" style="margin-top:10px"></div>
        ${inputZone('s1q', '예: 北, 대통령, 월드컵', '제목에서 찾을 글자를 입력해 보세요')}
        <div id="s1qout"></div>
        <div class="ask">北, 美 같은 한자를 지워도 될까요? 2단계에서 직접 해 봐요.</div>
        ${more('더 보기: 빠진 칸과 길이', `<p>빈 제목 0개, 겹치는 제목 0개. 제목 길이는 평균 ${avgLen.toFixed(1)}자(가장 짧은 ${Math.min(...lens)}자, 가장 긴 ${Math.max(...lens)}자)예요.</p>`)}`, 4)
      + say('컴퓨터에게 뉴스 제목 1,400개와, 제목마다 정답 주제를 준다.');

    // 1-1 줄 누르기
    $$('#s1tbl tr.click', root).forEach(tr => tr.onclick = () => {
      $$('#s1tbl tr', root).forEach(x => x.classList.remove('pick'));
      tr.classList.add('pick');
      const t = samples[Number(tr.dataset.r)];
      $('#s1row', root).innerHTML = `<b>문제</b> ${esc(t.title)} <span class="arrow">→</span> <b>정답</b> ${topicTag(t.topic)}`;
    });

    // 1-2 퀴즈
    function drawQuiz() {
      $('#s1quiz', root).innerHTML = QUIZ.map((idx, q) => {
        const t = TITLES[idx], a = answers[idx];
        return `<div style="margin:10px 0 14px"><div style="font-size:1.08rem;font-weight:500">${q + 1}. ${esc(t.title)}</div>
          <div class="row" style="margin-top:6px">${TOPICS.map((n, k) => `<button class="btn ${a === k ? 'on' : ''}" data-q="${idx}" data-k="${k}">${n}</button>`).join('')}</div>
          ${a !== undefined ? `<div class="small" style="margin-top:4px">데이터에 붙은 주제: ${topicTag(t.topic)} ${a === t.topic ? '✔ 같아요' : '✘ 달라요'}</div>` : ''}</div>`;
      }).join('');
      $$('#s1quiz .btn', root).forEach(b => b.onclick = () => { answers[b.dataset.q] = Number(b.dataset.k); store.set('quiz', answers); drawQuiz(); });
      const done = QUIZ.filter(i => answers[i] !== undefined);
      const ok = done.filter(i => answers[i] === TITLES[i].topic).length;
      $('#s1score', root).innerHTML = done.length ? `내 점수: <b>${ok} / ${done.length}</b> (5문제 중 ${done.length}문제 풂)` : '아직 풀지 않았어요.';
    }
    drawQuiz();

    // 1-3 글자 종류
    const hl = (title, re) => highlight(title, re, 'mark-sym');
    $$('#s1kinds .btn', root).forEach(b => b.onclick = () => {
      $$('#s1kinds .btn', root).forEach(x => x.classList.toggle('on', x === b));
      const k = kinds.find(x => x.key === b.dataset.k);
      const hit = TITLES.filter(t => new RegExp(k.re.source).test(t.title));
      $('#s1kindout', root).innerHTML = `<div class="row"><span class="bignum">${hit.length}개</span><span class="muted">/ 1,400개 제목 (${pct(hit.length / 1400)})</span></div>
        <ul style="margin:6px 0 0;padding-left:20px">${hit.slice(0, 5).map(t => `<li>${hl(t.title, new RegExp(k.re.source, 'g'))}</li>`).join('')}</ul>`;
    });
    // 1-3 검색 (키보드)
    $('#s1q', root).addEventListener('input', e => {
      const q = e.target.value.trim(), out = $('#s1qout', root);
      if (!q) { out.innerHTML = ''; return; }
      const hit = TITLES.filter(t => t.title.toLowerCase().includes(q.toLowerCase()));
      const by = TOPICS.map((_, k) => hit.filter(t => t.topic === k).length);
      const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      out.innerHTML = `<p><b>"${esc(q)}"</b>이(가) 들어 있는 제목 <b>${hit.length}개</b></p>`
        + (hit.length ? barsHTML(TOPICS.map((n, k) => ({ label: n, value: by[k], text: by[k] + '개', color: TOPIC_COLOR[k] })), { max: Math.max(...by) })
          + `<ul style="margin:8px 0 0;padding-left:20px">${hit.slice(0, 6).map(t => `<li>${highlight(t.title, re, 'mark-hit')} ${topicTag(t.topic)}</li>`).join('')}</ul>` : '');
      growBars(out);
    });
  },
});
