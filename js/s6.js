/* 6단계 틀린 것 읽기·한계 실험 */
'use strict';
STAGES.push({
  short: '틀린 것 읽기',
  render(root) {
    const S = CORE.stats;
    const cm = TOPICS.map(() => TOPICS.map(() => []));
    TEST.forEach((t, i) => cm[t.topic][PRED_A[i]].push(t));
    const accA = PRED_A.filter((p, i) => p === TEST[i].topic).length;
    const accB = PRED_B.filter((p, i) => p === TEST[i].topic).length;
    const fixed = TEST.filter((t, i) => PRED_A[i] !== t.topic && PRED_B[i] === t.topic).map(t => [t, PRED_A[TEST.indexOf(t)], PRED_B[TEST.indexOf(t)]]);
    const broke = TEST.filter((t, i) => PRED_A[i] === t.topic && PRED_B[i] !== t.topic).map(t => [t, PRED_A[TEST.indexOf(t)], PRED_B[TEST.indexOf(t)]]);
    const knownA = TEST.map(t => tokenize(t.title).filter(w => VOCAB.has(w)).length);
    const zeroA = knownA.filter(k => k === 0).length;
    const bins = [[0, 0, '0개'], [1, 1, '1개'], [2, 2, '2개'], [3, 3, '3개'], [4, 4, '4개'], [5, 5, '5개'], [6, 99, '6개 이상']].map(([a, b, l]) => {
      const idx = TEST.map((_, i) => i).filter(i => knownA[i] >= a && knownA[i] <= b);
      return { l, n: idx.length, ok: idx.filter(i => PRED_A[i] === TEST[i].topic).length };
    });
    const EXS = ['경계를 넘나드는 목소리…카운터테너 2人 첫 내한', '초미세먼지 경보 발령된 수원', '허츠렌터카 최대 25% 할인 이벤트', 'KIST 뇌과학연구소장에 오우택 교수'].map(s => TITLES.find(t => t.title === s));
    const KEX = ['버려진 튜브로 만든 설치미술', '초미세먼지 경보 발령된 수원', '한국카본 505억원 규모 공급계약 체결', '경기북부·강원영서 많은 비…낮 최고 35도 무더위 계속'].map(x => TITLES.find(t => t.title === x));   // 6-3 예시: 아는 조각 0·1·3·6개 이상
    // 6-6 정리표: [해 본 것, 발견한 한계, 7단계에서는]
    const LIMITS = [
      ['6-3 아는 조각 세기', "처음 보는 단어는 숫자 줄에 칸이 없어서 <b>없는 말처럼</b> 취급돼요. (예: '초미세먼지 경보 발령된 수원' → 모델은 '수원'만 봄)", '형태소로도 못 쪼개는 새 단어도 아는 작은 조각(서브워드)으로 쪼개서 일부를 읽을 수 있어요. (예: 고려항공 → 고려 + 항공)'],
      ['6-4 형태소로 자르기', `'삼성전자'와 '삼성전자가'처럼 끝이 달라지면 서로 다른 조각으로 처리돼요. 형태소로 자르면 일부 해결돼요(정답률 ${pct(accA / 280, 0)} → ${pct(accB / 280, 0)}). 하지만 사전에 없는 새 단어는 그대로 남아요(예: '고려항공'은 형태소로 잘라도 한 덩어리).`, '위 줄과 같은 서브워드로 이어져요. 형태소보다 더 작게, 아는 조각이 나올 때까지 쪼개요.'],
      ['6-5 두 문장 비교', '순서·관계가 달라도 숫자 줄이 같고, 뜻이 비슷한 다른 말(비싸다 / 부담스럽다)은 전혀 다르게 봐요.', '단어끼리 서로 보면서 관계를 담고, 쓰임이 비슷한 말을 가까이 나타낼 수 있어요. 그래도 완벽하지는 않아요.'],
    ];
    const H_MAIN =['아는 말이 적다', '다른 말에 끌렸다', '주제가 애매하다', '기타·아직 모르겠다'];
    const H_MORE = ['같은 말이 끝만 달라서 못 알아봤다', '순서·관계를 못 봤다', '데이터의 주제 표시가 이상하다'];
    let selRow = 3, selCol = null, ex = 0, mode = 'A', off = new Set();   // off: 6-2에서 뺀 조각
    let notes = store.get('hyp', {});
    if (!notes || typeof notes !== 'object' || Array.isArray(notes)) notes = {};

    root.innerHTML = stageHead(6, '틀린 것 읽기 · 한계 실험', '실패한 요리를 맛보고 원인 추리하기', '틀린 제목을 읽고 왜 틀렸는지 <b>가설</b>(아직 확인하지 않은 이유)을 세우고, 쪼개는 방법을 바꿔 다시 해 보고, 이 방법이 원래 못 보는 것을 확인해요.')
      + card('6-1', '어디로 샜나', `
        <p class="muted"><span class="real-tag">시험용 280개 (주제마다 40개)</span> 줄은 데이터에 붙은 주제, 칸은 모델의 답이에요. 대각선은 맞힌 것이에요. 칸을 누르면 제목이 나와요.</p>
        <div class="tbl-wrap"><table class="tbl cm" id="s6cm"></table></div>
        <div id="s6cell" class="infobox"></div>`, 2)
      + card('6-2', '틀린 제목 하나 읽고 가설 세우기', `
        <div class="row" id="s6exb">${EXS.map((t, i) => `<button class="btn" data-ex="${i}">${i < 2 ? '틀린 제목 ' + (i + 1) : '토론용 ' + (i - 1)}</button>`).join('')}</div>
        <div id="s6ex" style="margin-top:10px"></div>
        <div class="ask">모델은 어떤 조각에 끌렸을까요? 사람이 본 정보 중 무엇을 놓쳤을까요?</div>
        <div class="row" id="s6hyp"></div>
        ${more('가설 더 고르기', `<div class="row" id="s6hyp2"></div>`)}
        <label class="input-zone idle"><span class="tag">근거를 한 줄로 써 보세요 (관찰한 것 + 확인할 방법)</span><input id="s6why" type="text" autocomplete="off" placeholder="예: '첫'이 스포츠 쪽으로 끌었다. '첫'을 지우고 다시 넣어 보면 확인할 수 있다."></label>`, 3)
      + card('6-3', '아는 조각이 많을수록 잘 맞힐까?', `
        <p class="muted"><b>아는 조각</b> = 시험용 제목을 똑같이 띄어쓰기로 잘랐을 때, 공부용 1,120개로 만든 <b>사전에 있는</b> 조각이에요. 사전에 없는 조각은 점수를 못 보태요.</p>
        <p class="small">시험용 제목을 골라 <b>세어 보기 ▶</b>를 누르면, 조각을 하나씩 사전에서 찾아보고 아래 그래프의 어느 묶음에 들어가는지 보여 줘요.</p>
        <div class="row" id="s6kex">${KEX.map((t, i) => `<button class="btn ${i === 1 ? 'on' : ''}" data-kx="${i}">${esc(t.title.length > 16 ? t.title.slice(0, 15) + '…' : t.title)}</button>`).join('')}</div>
        ${inputZone('s6k', '예: 인공지능 삼성전자가 대세로 기울어', '또는 내 문장을 입력해 보세요', KEX[1].title)}
        <div class="row"><button class="btn big on" id="s6kgo">세어 보기 ▶</button><span class="dict-badge" id="s6dict">📖 사전 · 공부용 제목에서 모은 조각 ${MODEL.vocab.length.toLocaleString()}개</span></div>
        <div class="kcount" id="s6kout"></div>
        <p style="margin:14px 0 6px;font-weight:700">시험용 280개를 아는 조각 수로 묶어서 정답률을 봤어요</p>
        <div class="wideval">${barsHTML(bins.map(b => ({ label: b.l, value: b.n ? b.ok / b.n : 0, text: b.n ? `${pct(b.ok / b.n, 0)} <span class="small">(${b.n}제목)</span>` : '-', color: b.l === '0개' ? '#9AA0A6' : undefined })))}</div>
        <div class="infobox">모델은 <b>공부 때 본 조각만</b> 쓸 수 있어요. 처음 보는 조각은 숫자 줄에 칸이 없어서 <b>없는 말처럼</b> 취급되고, 아는 조각이 적으면 찍기에 가까워져요(아는 조각 1개 → ${pct(bins[1].ok / bins[1].n, 0)}, 6개 이상 → ${pct(bins[6].ok / bins[6].n, 0)}).</div>
        <p class="small">회색 0개 묶음(${bins[0].n}제목)은 아는 조각이 없어서 모델이 모두 '사회'로 찍었는데, 그중 ${bins[0].ok}개가 마침 사회라서 맞은 거예요.</p>
        <div class="ask">지금은 공백으로 잘라서 '삼성전자가'처럼 아는 말에 조사만 붙어도 모르는 조각이 돼요. 형태소로 자르면 모르는 조각이 줄어들까요? 정확도는 어떻게 될까요? → 6-4</div>`, 4)
      + card('6-4', '쪼개는 방법을 바꿔 보기', `
        <div class="seg" id="s6mode"><button class="btn on" data-m="A">방법 A 띄어쓰기</button><button class="btn" data-m="B">방법 B 형태소(Kiwi)</button></div>
        <div id="s6ab" style="margin-top:12px"></div>
`, 5)
      + card('6-5', '숫자 줄이 못 보는 것', `
        <p class="muted">두 문장을 넣으면 노트북과 같은 규칙으로 자른 뒤, 두 문장만으로 사전을 만들어 비교해요.</p>
        <div class="row"><button class="btn" data-p="0">같은 말, 다른 관계</button><button class="btn" data-p="1">다른 말, 비슷한 뜻</button></div>
        ${inputZone('s6a', '문장 1', '문장 1을 입력해 보세요')}
        ${inputZone('s6b', '문장 2', '문장 2를 입력해 보세요')}
        <div id="s6pair"></div>
        ${more('더 해 보기: 반대 뜻과 끝만 다른 말', '<div class="row"><button class="btn" data-p="2">맛있다 / 맛없다</button><button class="btn" data-p="3">맛있다 / 맛있어요</button></div><p class="small">Kiwi로 잘라도(실제 결과): 관계 쌍은 그대로 똑같고, 비슷한 뜻 쌍과 맛있다/맛없다는 그대로 겹침 없음. 맛있다/맛있어요만 \'맛있\'으로 같아져요. 형태 변화는 일부 통일할 수 있지만 관계와 뜻의 비슷함은 단어 단위 표현만으로 담지 못해요.</p>')}`, 6)
      + card('6-6', '정리: 6단계에서 발견한 한계 3가지', `
        <p class="muted">6단계에서 직접 해 본 것을 모았어요. 줄을 누르면 하나씩 열려요.</p>
        <div class="tbl-wrap"><table class="tbl lim" id="s6lim"><thead><tr><th>해 본 것</th><th>발견한 한계</th><th>7단계에서는</th></tr></thead><tbody>
          ${LIMITS.map((l, i) => `<tr class="click" data-lim="${i}" aria-expanded="false"><td><b>${l[0]}</b></td><td class="hid">${l[1]}</td><td class="hid">${l[2]}</td></tr>`).join('')}
        </tbody></table></div>
        <label class="input-zone"><span class="tag">세 가지 중 가장 큰 문제는 무엇이라고 생각하나요? 한 줄로 써 보세요</span><input id="s6ref" type="text" autocomplete="off" placeholder="예: 처음 보는 단어를 없는 말처럼 다루는 것. 핵심 단어를 놓치기 때문이다."></label>
        <div class="ask">이 한계들을 다루는 다른 방법, <b>트랜스포머</b>를 7단계에서 봐요 →</div>`, 7)
      + say('틀린 이유는 먼저 가설로 쓰고 실험으로 확인한다. 지금의 단어 단위 표현은 단어의 관계와 같은 뜻 다른 말을 직접 담지 못한다.');

    // 6-3 아는 조각 세기 애니메이션: 조각마다 사전을 찾고, 다 세면 그래프의 묶음을 켬
    let ktimer = null;
    function countKnown(text) {
      clearInterval(ktimer);
      $$('.wideval .bar', root).forEach(b => b.classList.remove('hit'));
      const ts = tokenize(text), out = $('#s6kout', root);
      if (!ts.length) { out.innerHTML = ''; return; }
      const ex = TEST.find(t => t.title === text.trim());
      out.innerHTML = `<div class="small">① 띄어쓰기로 자르기 (2단계 방법 A)</div><div class="chips">${ts.map((w, i) => `<span class="chip" data-k="${i}">${esc(w)}<span class="t">?</span></span>`).join('')}</div>
        <div class="small" style="margin-top:8px">② 조각마다 사전에 있는지 찾기</div><div class="kbig">아는 조각 <b id="s6kn">0</b>개 / 조각 ${ts.length}개</div><div id="s6kend"></div>`;
      let i = 0, k = 0;
      const step = () => {
        if (i >= ts.length) {
          clearInterval(ktimer);
          const bi = Math.min(k, 6), bar = $$('.wideval .bar', root)[bi];
          if (bar) bar.classList.add('hit');
          let res = '';
          if (ex) {
            const m = PRED_A[TEST.indexOf(ex)];
            res = ` 이 제목은 시험용이고, 모델의 답은 ${topicTag(m)} (데이터의 주제 ${topicTag(ex.topic)}) ${m === ex.topic ? '✔ 맞힘' : '✘ 틀림'}${k === 0 ? " · 아는 조각이 없어서 '사회'로 찍었어요" : ''}.`;
          }
          $('#s6kend', root).innerHTML = `<div class="infobox">③ 아는 조각 <b>${k}개</b> → 아래 그래프의 <b>'${bins[bi].l}'</b> 묶음에 들어가요.${res}</div>`;
          return;
        }
        const el = $(`#s6kout [data-k="${i}"]`, root), has = VOCAB.has(ts[i]);
        el.classList.add(has ? 'known' : 'unknown', 'flash');
        $('.t', el).textContent = has ? '사전에 있음' : '';   // 빨간 칩은 CSS가 '사전에 없음'을 붙임
        const d = $('#s6dict', root); d.classList.remove('look'); void d.offsetWidth; d.classList.add('look');
        if (has) $('#s6kn', root).textContent = ++k;
        i++;
      };
      ktimer = setInterval(step, 700); step();
    }
    onLeave(() => clearInterval(ktimer));


    // 6-1 혼동행렬
    function drawCM() {
      const max = Math.max(...cm.flat().map(a => a.length));
      $('#s6cm', root).innerHTML = `<thead><tr><th>데이터의 주제 ↓ · 모델의 답 →</th>${TOPICS.map(n => `<th>${n}</th>`).join('')}<th>맞힌 비율</th></tr></thead><tbody>`
        + cm.map((row, r) => `<tr><th style="text-align:left;${r === selRow ? 'color:var(--ink)' : ''}">${topicTag(r)}</th>${row.map((a, c) => {
          const v = a.length, on = r === c, alpha = Math.min(.85, v / max);
          return `<td data-r="${r}" data-c="${c}" class="${r === selRow && c === selCol ? 'selcell' : ''}" style="background:rgba(${on ? '4,120,87' : '185,28,28'},${(r === selRow ? 1 : .45) * alpha});color:${alpha > .45 && r === selRow ? '#fff' : 'var(--ink)'}">${v}</td>`;
        }).join('')}<td><b>${pct(row[r].length / 40, 0)}</b></td></tr>`).join('') + '</tbody>';
      $$('#s6cm td[data-r]', root).forEach(td => td.onclick = () => { selRow = Number(td.dataset.r); selCol = Number(td.dataset.c); drawCM(); drawCell(); });
    }
    function drawCell() {
      const el = $('#s6cell', root);
      if (selCol === null) { const row = cm[selRow]; el.innerHTML = `${topicTag(selRow)} 제목 40개 중 <b>${row[selRow].length}개</b>를 맞혔어요. 틀린 ${40 - row[selRow].length}개가 어디로 갔는지 칸을 눌러 보세요.`; return; }
      const a = cm[selRow][selCol];
      el.innerHTML = `데이터의 주제 ${topicTag(selRow)} → 모델의 답 ${topicTag(selCol)} · <b>${a.length}개</b><ul style="margin:6px 0 0;padding-left:20px">${a.slice(0, 12).map(t => `<li>${esc(t.title)}</li>`).join('')}</ul>${a.length > 12 ? `<p class="small">… 외 ${a.length - 12}개</p>` : ''}`;
    }

    // 6-2 오답 읽기
    function drawEx() {
      $$('#s6exb .btn', root).forEach((b, i) => b.classList.toggle('on', i === ex));
      const t = EXS[ex], ts = tokenize(t.title), r = scores(ts);
      const r2 = off.size ? scores(ts.filter(w => !off.has(w))) : null;
      const chipsHtml = ts.map((w, i) => {
        const j = VOCAB.get(w);
        if (j === undefined) return `<span class="chip unknown" style="--i:${i}">${esc(w)}</span>`;
        if (off.has(w)) return `<span class="chip click off" data-w="${esc(w)}" style="--i:${i}">${esc(w)}<span class="t">뺐어요 · 눌러서 되돌리기</span></span>`;
        const x = r.v.find(([jj]) => jj === j)[1];
        const toP = x * MODEL.coef[r.best][j], toT = x * MODEL.coef[t.topic][j];
        return `<span class="chip known click" data-w="${esc(w)}" style="--i:${i}">${esc(w)}<span class="t">답 쪽 ${toP >= 0 ? '+' : ''}${toP.toFixed(2)} · 정답 쪽 ${toT >= 0 ? '+' : ''}${toT.toFixed(2)}</span></span>`;
      }).join('');
      const retry = !r2 ? '<p class="small">조각을 누르면 그 조각을 빼고 다시 맞혀 봐요. 다시 누르면 돌아와요.</p>'
        : `<div class="${r2.best === t.topic ? 'infobox' : 'warnbox'}"><b>${[...off].map(w => `'${esc(w)}'`).join(', ')}</b> 빼고 다시 맞히면: 모델의 답 ${topicTag(r2.best)} (${pct(r2.p[r2.best], 0)}) ${r2.best === t.topic ? `✔ 이번엔 맞혔어요! ${off.size > 1 ? '이 조각들을' : '이 조각을'} 빼니 답이 바뀌었어요. 오답에 영향을 준 단서로 볼 수 있어요.` : (ts.every(w => off.has(w) || !VOCAB.has(w)) ? '· 아는 조각이 하나도 남지 않아서 모델은 늘 고르는 주제를 골라요.' : '· 아직 틀려요. 다른 조각도 빼 보세요.')}</div>`;
      $('#s6ex', root).innerHTML = `<div style="font-size:1.12rem;font-weight:500">${esc(t.title)}</div>
        <p class="small">데이터의 주제 ${topicTag(t.topic)} · 모델의 답 ${topicTag(r.best)} ${ex >= 2 ? '· 사람도 주제를 다르게 볼 수 있는 경계 제목이에요' : ''}</p>
        <div class="chips">${chipsHtml}</div>
        ${retry}
        ${barsHTML((r2 || r).p.map((p, k) => ({ label: TOPICS[k], value: p, text: pct(p, 0), color: TOPIC_COLOR[k], best: k === (r2 || r).best })), { max: Math.max(...(r2 || r).p) })}
        ${r2 ? '<p class="small">막대는 뺀 뒤의 확률이에요.</p>' : ''}`;
      growBars($('#s6ex', root));
      $$('#s6ex .chip[data-w]', root).forEach(c => c.onclick = () => { const w = c.dataset.w; off.has(w) ? off.delete(w) : off.add(w); drawEx(); });
      if (!notes[ex] || !Array.isArray(notes[ex].h)) notes[ex] = { h: [], why: '' };
      const n = notes[ex];
      const hb =(list, el) => { $(el, root).innerHTML = list.map(h => `<span class="chip click ${n.h.includes(h) ? 'sel' : ''}" data-h="${esc(h)}">${esc(h)}</span>`).join(''); };
      hb(H_MAIN, '#s6hyp'); hb(H_MORE, '#s6hyp2');
      $$('[data-h]', root).forEach(c => c.onclick = () => { const h = c.dataset.h; n.h = n.h.includes(h) ? n.h.filter(x => x !== h) : n.h.concat(h); notes[ex] = n; store.set('hyp', notes); c.classList.toggle('sel'); });
      $('#s6why', root).value = n.why;
    }
    $('#s6kgo', root).onclick = () => countKnown($('#s6k', root).value);
    $('#s6k', root).addEventListener('keydown', e => { if (e.key === 'Enter') countKnown(e.target.value); });
    $('#s6k', root).addEventListener('input', () => $$('#s6kex .btn', root).forEach(b => b.classList.remove('on')));
    $$('[data-kx]', root).forEach(b => b.onclick = () => { $$('#s6kex .btn', root).forEach(x => x.classList.toggle('on', x === b)); $('#s6k', root).value = KEX[Number(b.dataset.kx)].title; countKnown(KEX[Number(b.dataset.kx)].title); });
    $('#s6why', root).addEventListener('input', e => { notes[ex].why = e.target.value; store.set('hyp', notes); });
    $$('[data-ex]', root).forEach(b => b.onclick = () => { ex = Number(b.dataset.ex); off = new Set(); drawEx(); });

    // 6-4 방법 바꾸기
    const fmt = ([t, a, b]) => `<li>${esc(t.title)} <span class="small">(${TOPICS[t.topic]}: ${TOPICS[a]} → ${TOPICS[b]})</span></li>`;
    function drawAB() {
      $$('#s6mode .btn', root).forEach(b => b.classList.toggle('on', b.dataset.m === mode));
      const A = mode === 'A';
      const unk = A ? S.unkA : S.unkB;
      $('#s6ab', root).innerHTML = `<div class="grid3">
          <div class="stat"><div class="k">모르는 조각 비율 (평가 제목에 나온 조각 전체 중)</div><div class="bignum">${pct(unk[0] / unk[1])}</div><div class="small">${unk[0].toLocaleString()} / ${unk[1].toLocaleString()}</div></div>
          <div class="stat"><div class="k">아는 조각이 0개인 제목</div><div class="bignum">${A ? zeroA : S.zeroB}개</div></div>
          <div class="stat"><div class="k">처음 보는 280개 정답률</div><div class="bignum">${pct((A ? accA : accB) / 280)}</div><div class="small">${A ? accA : accB} / 280</div></div></div>`
        + (A ? '<p class="small">수업 노트북과 같은 방법이에요. 방법 B를 눌러 비교해 보세요.</p>' : `
          <div class="grid2" style="margin-top:12px">
            <div class="infobox"><b>좋아진 제목 ${fixed.length}개</b><ul style="padding-left:20px;margin:6px 0">${fixed.slice(0, 4).map(fmt).join('')}</ul>${more('전체 보기', `<ul style="padding-left:20px">${fixed.slice(4).map(fmt).join('')}</ul>`)}</div>
            <div class="warnbox"><b>나빠진 제목 ${broke.length}개</b><ul style="padding-left:20px;margin:6px 0">${broke.slice(0, 4).map(fmt).join('')}</ul>${more('전체 보기', `<ul style="padding-left:20px">${broke.slice(4).map(fmt).join('')}</ul>`)}</div>
          </div>
          <div class="infobox">이 자료에서는 방법 B의 모르는 조각 비율이 낮고 점수가 높았어요. 하지만 쪼개는 방식과 남기는 품사를 함께 바꿨으니, 어떤 변화가 얼마나 도움이 됐는지는 더 실험해야 해요. 여러 번 살펴본 시험이라 새 자료에서도 같은 차이가 날지는 다시 확인해야 해요.</div>`);
    }
    $$('#s6mode .btn', root).forEach(b => b.onclick = () => { mode = b.dataset.m; drawAB(); });

    // 6-5 두 문장 비교 (두 문장만으로 TF-IDF를 만들어 비교)
    const PAIRS = [['놀이기구는 좋고 직원은 불친절해요', '직원은 좋고 놀이기구는 불친절해요'], ['가격이 비싸다', '요금이 부담스럽다'], ['맛있다', '맛없다'], ['맛있다', '맛있어요']];
    function cmp() {
      const a = tokenize($('#s6a', root).value), b = tokenize($('#s6b', root).value), out = $('#s6pair', root);
      if (!a.length || !b.length) { out.innerHTML = ''; return; }
      const voc = [...new Set(a.concat(b))].sort();
      const df = voc.map(w => (a.includes(w) ? 1 : 0) + (b.includes(w) ? 1 : 0));
      const idf = df.map(d => Math.log(3 / (1 + d)) + 1);
      const va = voc.map((w, i) => a.filter(x => x === w).length * idf[i]), vb = voc.map((w, i) => b.filter(x => x === w).length * idf[i]);
      const dot = va.reduce((s, x, i) => s + x * vb[i], 0), na = Math.hypot(...va), nb = Math.hypot(...vb), cs = dot / (na * nb);
      const same = voc.every((w, i) => a.filter(x => x === w).length === b.filter(x => x === w).length);
      out.innerHTML = `<div class="tbl-wrap"><table class="tbl"><thead><tr><th></th>${voc.map(w => `<th>${esc(w)}</th>`).join('')}</tr></thead><tbody>
        <tr><td>문장 1</td>${voc.map(w => { const c = a.filter(x => x === w).length; return `<td class="${c ? 'on' : 'z'}">${c}</td>`; }).join('')}</tr>
        <tr><td>문장 2</td>${voc.map(w => { const c = b.filter(x => x === w).length; return `<td class="${c ? 'on' : 'z'}">${c}</td>`; }).join('')}</tr></tbody></table></div>
        <p>숫자 줄이 똑같나요? <b>${same ? '네, 똑같아요' : '아니요'}</b> · 같은 방향인 정도(0~1): <b>${cs.toFixed(2)}</b></p>`
        + (same ? '<div class="warnbox">뜻이 달라도 숫자 줄이 같으면 모델은 같은 답을 내요.</div>' : cs < 0.005 ? '<div class="warnbox">겹치는 조각이 없으면 0이에요. "공유하는 특징이 없다"는 뜻이지 뜻이 무관하다는 뜻은 아니에요.</div>' : '');
    }
    const setPair = i => { $('#s6a', root).value = PAIRS[i][0]; $('#s6b', root).value = PAIRS[i][1]; cmp(); };
    $$('[data-p]', root).forEach(b => b.onclick = () => setPair(Number(b.dataset.p)));
    $('#s6a', root).addEventListener('input', cmp); $('#s6b', root).addEventListener('input', cmp);
    // 6-6 한계 정리표: 줄을 누르면 열림
    $$('#s6lim tr[data-lim]', root).forEach(tr => tr.onclick = () => { tr.classList.add('open'); tr.setAttribute('aria-expanded', 'true'); });
    $('#s6ref', root).value = store.get('reflect6', '');
    $('#s6ref', root).addEventListener('input', e => store.set('reflect6', e.target.value));

    drawCM(); drawCell(); drawEx(); drawAB(); setPair(0);
  },
});
