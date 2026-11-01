/* 3단계 BoW: 단어 세기 */
'use strict';
STAGES.push({
  short: '개수 세기',
  render(root) {
    const toy = [694, 161, 761].map(i => TITLES[i]);
    const docs = toy.map(t => tokenize(t.title));
    const vocab = [...new Set(docs.flat())].sort();
    const vec = ts => vocab.map(w => ts.filter(x => x === w).length);
    const answer = docs.map(vec);
    let mine = null, built = false;

    // 실제 학습 표의 크기 (방법 A)
    const nz = TRAIN.map(t => new Set(tokenize(t.title)).size);
    const avgNZ = nz.reduce((a, b) => a + b, 0) / nz.length;
    const totalCells = TRAIN.length * MODEL.vocab.length;
    const nzCells = nz.reduce((a, b) => a + b, 0);
    const rep = TRAIN.filter(t => { const ts = tokenize(t.title); return new Set(ts).size < ts.length; }).length;
    const info = w => { const j = VOCAB.get(w); return { df: MODEL.df[j], topics: MODEL.topicCounts[j].filter(c => c > 0).length }; };

    root.innerHTML = stageHead(3, '숫자로 바꾸기 ① · 개수 세기 (BoW)', '재료 목록표에 칸을 만들고 요리마다 재료가 몇 번 들어갔는지 적기', '전처리가 끝난 조각을 <b>숫자</b>로 바꿔요. 이것을 <b>텍스트 벡터화</b>라고 해요. 모델은 숫자로 계산하기 때문이에요. 첫 번째 방법은 단어 목록표(<b>칸</b>)를 만들고, 제목마다 그 칸이 <b>몇 번 나왔는지</b> 적는 거예요. 이렇게 만든 숫자 표를 BoW(Bag of Words, 단어 가방)라고 불러요.')
      + card('3-1', '칸 이름 만들기 (사전)', `
        <p class="muted">2단계 방법 A로 자른 학습용 제목 3개예요. 조각을 모아 같은 것은 한 번만 적으면 칸 이름이 돼요.</p>
        <div id="s3docs"></div>
        <button class="btn big on" id="s3build">칸 만들기 ▶</button>
        <div id="s3vocab" style="margin-top:10px"></div>
        <p class="small">칸 순서는 한 번 정하면 모든 제목에서 똑같이 써요. 진짜 사전은 학습용 제목만으로 만들어요.</p>`, 2)
      + card('3-2', '제목마다 개수 적기', `
        <p class="muted">표의 <b>줄 하나 = 제목 하나</b>, <b>칸 하나 = 사전의 조각 하나</b>예요. 제목 1은 예시로 채워 두었어요. 제목 2, 3의 칸에 그 조각이 <b>몇 번 나왔는지</b> 숫자를 써 보세요. 안 나오면 0이에요.</p>
        <div class="tbl-wrap" style="margin-top:10px"><table class="tbl" id="s3tbl"></table></div>
        <div class="row" style="margin-top:8px"><span id="s3score" class="small"></span><button class="btn" id="s3show">정답 보기</button><button class="btn ghost" id="s3reset">다시 하기</button></div>`, 3)
      + card('3-3', '내 문장 넣어 보기', `
        ${inputZone('s3in', '예: 발언하는 노회찬 발언하는', '내 문장을 입력해 보세요')}
        <div class="row"><button class="btn" data-ex="발언하는 노회찬 발언하는">같은 조각 두 번</button><button class="btn" data-ex="위원장 발언하는 박준식">순서만 바꾸기</button><button class="btn" data-ex="노회찬 위원장 인공지능">사전에 없는 말 섞기</button></div>
        <div id="s3msg" style="margin-top:8px"></div>
        <div class="tbl-wrap" style="margin-top:8px"><table class="tbl" id="s3mine"></table></div>`, 4)
      + card('3-4', '진짜 표는 얼마나 클까?', `
        <div class="infobox">데이터 1,400개 중 <b>1,120개(80%)는 공부용</b>, <b>280개(20%)는 시험용</b>으로 미리 떼어 둬요. 사전과 표는 공부용으로만 만들고, 시험용은 5단계에서 채점할 때만 써요. 1단계 '맞혀 보기' 5문제도 시험용에서 골랐어요.</div>
        <div class="grid3">
          <div class="stat"><div class="k">공부용 제목 × 칸</div><div class="bignum">1,120 × ${MODEL.vocab.length.toLocaleString()}</div></div>
          <div class="stat"><div class="k">한 줄에서 0이 아닌 칸</div><div class="bignum">평균 ${avgNZ.toFixed(1)}개</div></div>
          <div class="stat"><div class="k">이 학습 표에서 0인 칸</div><div class="bignum">약 ${(100 - nzCells / totalCells * 100).toFixed(1)}%</div></div>
        </div>
        <p class="small">같은 조각이 한 제목에 두 번 나오는 학습 제목은 ${rep}개뿐이에요. 뉴스 제목은 짧기 때문이에요.</p>
        <div class="ask">이 학습 자료에서 '첫'은 제목 ${info('첫').df}개(${info('첫').topics}개 주제)에, '신간'은 제목 ${info('신간').df}개(${info('신간').topics}개 주제)에 나와요. 여러 제목에 두루 나오는 조각과 드문 조각을 똑같이 세어도 될까요? → 4단계</div>`, 5)
      + say('제목 한 줄은 사전의 칸마다 몇 번 나왔는지 적은 숫자 줄이고, 단어의 순서는 남지 않는다.');

    $('#s3docs', root).innerHTML = toy.map((t, i) => `<div style="margin:6px 0"><b>제목 ${i + 1}</b> ${esc(t.title)} ${topicTag(t.topic)}${chips(docs[i])}</div>`).join('');

    function drawVocab() {
      $('#s3vocab', root).innerHTML = built ? `<div class="small">사전 ${vocab.length}칸</div><div class="chips">${vocab.map((w, i) => `<span class="chip known" style="--i:${i * 2}">${esc(w)}</span>`).join('')}</div>` : '';
    }
    const head = () => `<thead><tr><th></th>${vocab.map(w => `<th>${esc(w)}</th>`).join('')}</tr></thead>`;

    // 3-2 학생이 직접 채우는 표 (제목 1은 예시)
    function drawTable() {
      if (!built) { $('#s3tbl', root).innerHTML = '<tbody><tr><td class="small">3-1에서 칸을 먼저 만들어 보세요.</td></tr></tbody>'; $('#s3score', root).textContent = ''; return; }
      $('#s3tbl', root).innerHTML = head() + '<tbody>'
        + answer.map((v, i) => `<tr><td><b>제목 ${i + 1}</b>${i === 0 ? '<div class="small">예시</div>' : ''}</td>${v.map((c, j) => i === 0
          ? `<td class="${c ? 'on' : 'z'}">${c}</td>`
          : `<td><input class="cell" data-r="${i}" data-c="${j}" inputmode="numeric" maxlength="1" autocomplete="off" aria-label="제목 ${i + 1}, ${esc(vocab[j])} 칸"></td>`).join('')}</tr>`).join('') + '</tbody>';
      $$('#s3tbl .cell', root).forEach(el => el.addEventListener('input', () => { el.value = el.value.replace(/[^0-9]/g, ''); mark(el); score(); }));
      score();
    }
    function mark(el) {
      const ok = el.value !== '' && Number(el.value) === answer[el.dataset.r][el.dataset.c];
      el.classList.toggle('ok', el.value !== '' && ok);
      el.classList.toggle('bad', el.value !== '' && !ok);
    }
    function score() {
      const cells = $('#s3tbl .cell', root);
      if (!cells.length) { $('#s3score', root).textContent = ''; return; }
      const done = cells.filter(el => el.value !== ''), ok = cells.filter(el => el.classList.contains('ok'));
      $('#s3score', root).innerHTML = ok.length === cells.length ? `<b>${cells.length}칸 모두 맞았어요!</b> 줄마다 0이 훨씬 많다는 것도 보이나요?`
        : `${cells.length}칸 중 <b>${ok.length}칸</b> 맞았어요${done.length > ok.length ? ` · 빨간 칸 ${done.length - ok.length}개를 다시 세어 보세요` : ''}`;
    }

    // 3-3 내 문장: 같은 칸으로 숫자 줄 만들기
    function drawMine() {
      $('#s3mine', root).innerHTML = mine ? head() + '<tbody>'
        + answer.map((v, i) => `<tr><td>제목 ${i + 1}</td>${v.map(c => `<td class="${c ? 'on' : 'z'}">${c}</td>`).join('')}</tr>`).join('')
        + `<tr class="mine"><td><b>내 문장</b></td>${vec(mine).map((c, j) => `<td class="${c ? 'on flash' : 'z'}" style="animation-delay:${j * 35}ms">${c}</td>`).join('')}</tr></tbody>` : '';
    }
    function run(s) {
      const ts = tokenize(s);
      mine = ts.length ? ts : null;
      const out = $('#s3msg', root);
      if (!mine) { out.innerHTML = ''; } else {
        const unk = ts.filter(w => !vocab.includes(w));
        const same = docs.findIndex(d => vec(d).join() === vec(ts).join());
        out.innerHTML = `<div class="chips">${ts.map((w, i) => `<span class="chip ${vocab.includes(w) ? 'known' : 'unknown'}" style="--i:${i}">${esc(w)}</span>`).join('')}</div>`
          + (unk.length ? '<div class="warnbox">빨간 조각은 이번에 고정한 사전에 칸이 없어서 개수를 적지 못해요.</div>' : '')
          + (vec(ts).some(c => c >= 2) ? `<div class="infobox">같은 조각이 여러 번 나오면 그 칸에 나온 횟수(<b>${Math.max(...vec(ts))}</b>)가 적혀요.</div>` : '')
          + (same >= 0 && !unk.length && ts.join(' ') !== docs[same].join(' ') && ts.slice().sort().join(' ') === docs[same].slice().sort().join(' ') ? `<div class="infobox">순서가 달라도 <b>제목 ${same + 1}</b>과 숫자 줄이 똑같아요. 단어의 순서는 숫자에 남지 않아요.</div>` : '')
          + (same >= 0 && unk.length ? `<div class="infobox">사전에 없는 조각은 세지 않기 때문에 <b>제목 ${same + 1}</b>과 숫자 줄이 같아졌어요.</div>` : '');
      }
      if (!built) { built = true; drawVocab(); drawTable(); }
      drawMine();
    }

    $('#s3build', root).onclick = () => { if (!built) { built = true; drawVocab(); drawTable(); } };
    $('#s3show', root).onclick = () => {
      if (!built) { built = true; drawVocab(); drawTable(); }
      $$('#s3tbl .cell', root).forEach(el => { el.value = answer[el.dataset.r][el.dataset.c]; mark(el); });
      score();
    };
    $('#s3reset', root).onclick = () => { $$('#s3tbl .cell', root).forEach(el => { el.value = ''; mark(el); }); score(); };
    $('#s3in', root).addEventListener('input', e => run(e.target.value));
    $$('[data-ex]', root).forEach(b => b.onclick = () => { $('#s3in', root).value = b.dataset.ex; run(b.dataset.ex); });
    drawVocab(); drawTable();
  },
});
