/* 4단계 TF-IDF: 무게 달기 */
'use strict';
STAGES.push({
  short: '무게 달기',
  render(root) {
    const toy = [694, 161, 761].map(i => TITLES[i]);
    const docs = toy.map(t => tokenize(t.title));
    const vocab = [...new Set(docs.flat())].sort();
    const dfT = vocab.map(w => docs.filter(d => d.includes(w)).length);
    const idfT = dfT.map(d => Math.log((1 + docs.length) / (1 + d)) + 1);
    const cnt = ts => vocab.map(w => ts.filter(x => x === w).length);
    let weighed = false, mine = null;

    // 학습 제목 안에서 점수가 가장 큰 조각이 모두 "다른 학습 제목에 없던 조각"인 제목 수
    // 4-5: 제목 1의 조각별 점수 (학습 제목 1,120개 기준 무게)
    const rareT = toy[0];
    const rareRows = [...new Set(tokenize(rareT.title))].map(w => { const j = VOCAB.get(w); return { w, j, s: tokenize(rareT.title).filter(x => x === w).length * MODEL.idf[j] }; });
    let topRare = 0;
    TRAIN.forEach(t => {
      const v = vectorize(tokenize(t.title));
      const mx = Math.max(...v.map(([, x]) => x));
      if (v.filter(([, x]) => Math.abs(x - mx) < 1e-12).every(([j]) => MODEL.df[j] === 1)) topRare++;
    });

    root.innerHTML = stageHead(4, '숫자로 바꾸기 ② · 무게 달기 (TF-IDF)', '어디에나 들어가는 소금은 가볍게, 몇 요리에만 든 재료는 무겁게 치기', '3단계에서 센 개수를 그대로 쓰지 않고, 조각마다 <b>무게</b>를 붙여서 <b>개수 × 무게</b>를 점수로 적어요.<div class="tfidf-def"><div><b>TF</b> <span class="small">Term Frequency · 단어 빈도</span><div>한 제목 안에 그 단어가 몇 번 나왔나 (3단계의 개수)</div></div><div><b>IDF</b> <span class="small">Inverse Document Frequency · 역문서 빈도</span><div>그 단어가 여러 제목에 흔할수록 작아지는 무게</div></div><div><b>TF-IDF</b> <span class="small">= TF × IDF</span><div>개수 × 무게 = 점수</div></div></div><div class="tfidf-key">여러 제목에 두루 나오는 단어는 무게가 <b>작고</b>, 몇 제목에만 나오는 단어는 무게가 <b>커요.</b></div><span class="small">큰 무게가 좋은 주제 단서라는 뜻은 아니에요(4-4, 4-5에서 확인).</span>')
      + card('한눈에', 'TF-IDF 계산해 보기', `
        <p class="muted">3단계 제목 3개 중 <b>제목 2</b>로 계산해 봐요: '${esc(toy[1].title)}'</p>
        <div class="formula">TF-IDF = <b>TF</b>(이 제목에 나온 횟수) × <b>IDF</b>(무게)<br>IDF = ln( (1 + 전체 제목 수) ÷ (1 + 그 단어가 든 제목 수) ) + 1</div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>단어</th><th>TF</th><th>든 제목 수</th><th>IDF (무게)</th><th>TF-IDF (점수)</th></tr></thead><tbody>${['발언하는', '노회찬'].map(w => { const j = vocab.indexOf(w), tf = cnt(docs[1])[j]; return `<tr><td><b>${esc(w)}</b></td><td>${tf}</td><td>${dfT[j]}개</td><td>ln(${1 + docs.length} ÷ ${1 + dfT[j]}) + 1 = <b>${idfT[j].toFixed(2)}</b></td><td class="on">${tf} × ${idfT[j].toFixed(2)} = <b>${(tf * idfT[j]).toFixed(2)}</b></td></tr>`; }).join('')}</tbody></table></div>
        <p class="small">ln은 계산기(파이썬)가 해 줘요. 기억할 것은 하나예요. <b>그 단어가 든 제목 수가 많을수록 나누는 수가 커져서 IDF(무게)가 작아져요.</b> 두 제목에 나온 '발언하는'이 한 제목에만 나온 '노회찬'보다 가벼운 이유예요.</p>`, 2)
      + card('4-1', '무게 재기', `
        <div class="ask">두 제목에 나온 '발언하는'과 한 제목에만 나온 '신간' 중 어느 쪽이 더 무거울까요?</div>
        <button class="btn big on" id="s4w">무게 달기 ▶</button>
        <div class="tbl-wrap" style="margin-top:10px"><table class="tbl" id="s4t1"></table></div>`, 3)
      + card('4-2', '곱하기: 점수 = 개수 × 무게', `
        <p class="muted">같은 "1"인데 칸마다 점수가 달라져요.</p>
        <div class="tbl-wrap"><table class="tbl" id="s4t2"></table></div>
        ${inputZone('s4in', '예: 발언하는 노회찬 발언하는', '내 문장을 입력해 보세요')}
        <div id="s4msg"></div>
`, 4)
      + card('4-3', '어디에 쓰일까? 검색엔진', `
        <p class="muted">포털에서 검색하면 어떤 기사가 맨 위에 나올까요? 이 실습에서는 기사마다 <b>검색어 단어의 개수 × 무게</b>를 더한 점수가 큰 순서로 보여 줘요.</p>
        ${inputZone('s4sq', '예: 갤럭시 노트 신제품', '검색어를 입력해 보세요', '갤럭시 노트 신제품')}
        <div class="row"><button class="btn big on" id="s4search">검색하기 ▶</button><button class="btn" data-sq="갤럭시 노트 신제품">갤럭시 노트 신제품</button><button class="btn" data-sq="갤럭시">갤럭시</button><button class="btn" data-sq="삼성전자">삼성전자</button></div>
        <div id="s4qw" style="margin-top:10px"></div>
        <ol class="serp" id="s4serp"></ol>
        <p class="small">설명을 위해 만든 기사 제목 5개예요. 실제 검색엔진은 글 길이 같은 다른 정보도 함께 봐요. 예를 들어 '갤럭시 노트 신제품'으로 찾을 때 글 길이까지 맞추면, 짧으면서 검색어가 모두 든 A가 1등이 돼요.</p>`, 5)
      + card('4-4', '조각 조회기', `
        <p class="muted"><span class="real-tag">학습 제목 1,120개 기준</span> 먼저 두 조각을 비교해 보세요.</p>
        <div class="grid2" id="s4pair"></div>
        <div class="ask">두 조각은 무게가 똑같아요. 그러면 주제를 알려 주는 힘도 같을까요?</div>
        <button class="btn" id="s4show">주제 분포 보기</button>
        ${inputZone('s4q', '예: 타이탄, 신간, 첫, 대통령', '찾아볼 조각을 입력해 보세요')}
        <div id="s4qout"></div>`, 6)
      + card('4-5', '가장 무거운 조각이 가장 좋은 단서일까?', `
        <p class="muted"><span class="real-tag">학습 제목 1,120개 기준</span> 제목 1 <b>'${esc(rareT.title)}'</b> ${topicTag(rareT.topic)}의 조각별 점수(개수 × 무게)예요.</p>
        ${barsHTML(rareRows.map(x => ({ label: x.w, value: x.s, text: x.s.toFixed(2), color: '#9AA0A6' })), { max: 8 })}
        <div class="ask">이 제목이 <b>생활문화</b>라는 걸 가장 잘 알려 주는 조각은 무엇일까요? 그 조각의 점수는 몇 등인가요?</div>
        <button class="btn" id="s4rare">답 보기</button>
        <div id="s4rareout"></div>
        <div class="infobox">4단계는 제목을 숫자로 바꿨어요. 5단계에서는 여러 학습 제목과 주제를 함께 보고, 어떤 조각이 어느 주제의 단서가 되는지 배워요.</div>`, 7)
      + say('점수는 개수 × 무게(TF-IDF)이고, 여러 제목에 흔한 단어일수록 무게가 작다. 이런 점수는 검색 결과의 순위를 매기는 데에도 쓰인다. 무게는 주제를 모른다.');

    function draw() {
      $('#s4t1', root).innerHTML = `<thead><tr><th></th>${vocab.map(w => `<th>${esc(w)}</th>`).join('')}</tr></thead><tbody>
        <tr><td>몇 개 제목에 들었나</td>${dfT.map(d => `<td>${d}</td>`).join('')}</tr>
        <tr><td><b>무게</b></td>${idfT.map((v, j) => weighed ? `<td class="${dfT[j] > 1 ? '' : 'on'} flash" style="animation-delay:${j * 60}ms"><b>${v.toFixed(2)}</b></td>` : '<td class="z">?</td>').join('')}</tr></tbody>`;
      const rows = docs.map((d, i) => ({ n: '제목 ' + (i + 1), c: cnt(d) }));
      if (mine) rows.push({ n: '내 문장', c: cnt(mine) });
      $('#s4t2', root).innerHTML = `<thead><tr><th></th>${vocab.map(w => `<th>${esc(w)}</th>`).join('')}</tr></thead><tbody>`
        + rows.map(r => `<tr class="${r.n === '내 문장' ? 'mine' : ''}"><td>${r.n} 개수</td>${r.c.map(c => `<td class="${c ? '' : 'z'}">${c}</td>`).join('')}</tr><tr class="${r.n === '내 문장' ? 'mine' : 'pick'}"><td><b>${r.n} 점수</b></td>${r.c.map((c, j) => `<td class="${c ? 'on' : 'z'}">${c ? (c * idfT[j]).toFixed(2) : 0}</td>`).join('')}</tr>`).join('') + '</tbody>';
    }
    $('#s4w', root).onclick = () => { weighed = true; draw(); };
    $('#s4in', root).addEventListener('input', e => {
      const ts = tokenize(e.target.value); mine = ts.length ? ts : null; draw();
      $('#s4msg', root).innerHTML = mine ? `<div class="chips">${ts.map((w, i) => `<span class="chip ${vocab.includes(w) ? 'known' : 'unknown'}" style="--i:${i}">${esc(w)}</span>`).join('')}</div>${cnt(ts).some(c => c >= 2) ? '<div class="infobox">두 번 나온 조각은 <b>2 × 무게</b>가 돼요.</div>' : ''}` : '';
    });

    // 4-3 검색엔진: 기사 5개 안에서 무게를 재고, 검색어 단어의 개수 × 무게를 더해 순위 매기기
    const ARTICLES = [
      ['A', '갤럭시 노트 신제품 출시'],
      ['B', '갤럭시 노트 신제품 출시 새로운 노트 만나보세요'],
      ['C', '갤럭시 노트 과연 기존 시리즈와 차별화될까'],
      ['D', '갤럭시 전용 케이스 얇아진 두께에 따라 더욱 도드라져 보이는 디자인'],
      ['E', '삼성전자 역대 최고 실적 기록 반도체의 힘'],
    ].map(([id, t]) => ({ id, t, ts: tokenize(t) }));
    const aDf = w => ARTICLES.filter(a => a.ts.includes(w)).length;
    const aIdf = w => Math.log((1 + ARTICLES.length) / (1 + aDf(w))) + 1;
    let searched = false;
    function search(animate) {
      const q = [...new Set(tokenize($('#s4sq', root).value))];
      const known = q.filter(w => aDf(w) > 0);
      $('#s4qw', root).innerHTML = !q.length ? '' : `<div class="small">검색어 단어의 무게 (기사 5개 기준)</div><div class="chips">${q.map(w => aDf(w)
        ? `<span class="chip known">${esc(w)}<span class="t">기사 ${aDf(w)}개 · 무게 ${aIdf(w).toFixed(2)}</span></span>`
        : `<span class="chip unknown">${esc(w)}</span>`).join('')}</div>`
        + q.filter(w => !aDf(w)).map(w => { const x = ARTICLES.flatMap(a => a.ts).find(t => t.includes(w)); return x ? `<p class="small">'${esc(w)}'는 '${esc(x)}' 안에 붙어 있어서 방법 A(띄어쓰기로 자르기)로는 찾지 못해요.</p>` : ''; }).join('');
      const rows = ARTICLES.map(a => {
        const parts = known.map(w => [w, a.ts.filter(x => x === w).length]).filter(([, c]) => c);
        return { a, parts, score: parts.reduce((s, [w, c]) => s + c * aIdf(w), 0) };
      });
      if (searched && known.length) rows.sort((x, y) => y.score - x.score || x.a.id.localeCompare(y.a.id));
      const re = known.length ? new RegExp(known.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g') : null;
      const el = $('#s4serp', root);
      const before = new Map($$('li', el).map(li => [li.dataset.id, li.getBoundingClientRect().top]));
      el.innerHTML = rows.map((r, k) => `<li data-id="${r.a.id}" class="${searched && known.length && k === 0 && r.score > 0 ? 'top' : ''}">
        <span class="rank">${searched && known.length ? (r.score > 0 ? rows.filter(x => x.score > r.score + 1e-9).length + 1 + '등' : '—') : ''}</span>
        <div><div><b>${r.a.id}</b> ${re ? highlight(r.a.t, re, 'mark-hit') : esc(r.a.t)}</div>
        ${searched && known.length ? `<div class="small">${r.parts.length ? r.parts.map(([w, c]) => `${esc(w)} ${c}×${aIdf(w).toFixed(2)}`).join(' + ') + ` = <b>${r.score.toFixed(2)}</b>` : '검색어 단어가 없어서 0점'}</div>` : ''}</div></li>`).join('');
      if (animate) $$('li', el).forEach(li => {   // 자리가 바뀐 기사가 미끄러지듯 움직이기
        const old = before.get(li.dataset.id); if (old === undefined) return;
        const dy = old - li.getBoundingClientRect().top; if (!dy) return;
        li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 600, easing: 'ease' });
      });
      if (q.length && !known.length) $('#s4qw', root).insertAdjacentHTML('beforeend', '<p class="small">검색어 단어가 조각으로 들어 있는 기사가 없어서 모든 기사가 0점이에요.</p>');
    }
    $('#s4search', root).onclick = () => { searched = true; search(true); };
    $('#s4sq', root).addEventListener('input', () => { searched = true; search(true); });
    $$('[data-sq]', root).forEach(b => b.onclick = () => { $('#s4sq', root).value = b.dataset.sq; searched = true; search(true); });
    search(false);

    $('#s4rare', root).onclick = () => {
      const j = VOCAB.get('신간'), tc = MODEL.topicCounts[j];
      $('#s4rareout', root).innerHTML = `<div class="infobox"><b>'신간'</b>이에요. 학습 제목 ${MODEL.df[j]}개에 나왔고 그중 ${tc[rareT.topic]}개가 생활문화예요. 그런데 여러 제목에 나와서 무게가 작고, 점수는 <b>꼴찌</b>예요.<br>타이탄·밀양을·듣다는 학습 제목 1개에만 나와서 무게가 가장 커요. 하지만 딱 한 번 본 단어라서 다음 제목에서도 생활문화를 알려 줄지는 알 수 없어요.</div>
        <div class="warnbox">무게는 주제를 보지 않고 <b>몇 개 제목에 들었나</b>만 세기 때문이에요. 학습 제목 1,120개 중 <b>${topRare.toLocaleString()}개</b>에서 점수 1등 조각이 그 제목에만 있던 조각이었어요.</div>`;
    };

    // 조회기
    let showTopics = false;
    const lookCard = (w, big) => {
      const j = VOCAB.get(w);
      if (j === undefined) return `<div class="infobox"><span class="chip unknown">${esc(w)}</span> 학습 자료에 없는 조각이라 무게가 없어요.</div>`;
      const tc = MODEL.topicCounts[j], kinds = tc.filter(c => c > 0).length;
      return `<div class="stat"><div class="row"><span class="chip known">${esc(w)}</span><span class="muted">든 학습 제목 <b>${MODEL.df[j]}개</b></span></div>
        <div class="row" style="margin-top:6px"><span class="k">무게</span><span class="bignum" style="font-size:1.6rem">${MODEL.idf[j].toFixed(2)}</span><span class="small">(가장 가벼움 4.50 ~ 가장 무거움 7.33)</span></div>
        ${showTopics ? `<div class="small" style="margin-top:8px">이 조각이 든 제목의 주제 · ${kinds}개 주제 <span class="demo-tag">이 분포는 무게 계산에 쓰지 않았어요</span></div>
          <div style="display:flex;height:16px;border-radius:8px;overflow:hidden;margin:4px 0">${tc.map((c, k) => c ? `<span style="width:${c / MODEL.df[j] * 100}%;background:${TOPIC_COLOR[k]}" title="${TOPICS[k]} ${c}"></span>` : '').join('')}</div>
          <div class="row">${tc.map((c, k) => c ? `<span class="small">${topicTag(k)} ${c}</span>` : '').join('')}</div>
          ${MODEL.df[j] === 1 ? '<p class="small">학습 제목 1개에서만 본 조각이에요. "한 주제에서만 관찰됨"은 이 자료의 사실일 뿐, 앞으로도 그렇다는 보장은 아니에요.</p>' : ''}` : ''}</div>`;
    };
    const drawPair = () => { $('#s4pair', root).innerHTML = lookCard('감독') + lookCard('한국'); };
    $('#s4show', root).onclick = e => { showTopics = !showTopics; e.target.classList.toggle('on', showTopics); e.target.textContent = showTopics ? '주제 분포 숨기기' : '주제 분포 보기'; drawPair(); $('#s4q', root).dispatchEvent(new Event('input')); };
    $('#s4q', root).addEventListener('input', e => { const w = e.target.value.trim().toLowerCase(); $('#s4qout', root).innerHTML = w ? lookCard(w) : ''; });
    drawPair(); draw();
  },
});
