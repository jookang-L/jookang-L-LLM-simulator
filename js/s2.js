/* 2단계 전처리·토큰화 */
'use strict';
STAGES.push({
  short: '손질·쪼개기',
  render(root) {
    // 정리한 글 → Kiwi 분석(미리 계산한 실제 결과). 없으면 누를 때 브라우저 Kiwi로 자름
    const parse = a => a.split(' ').map(x => { const k = x.lastIndexOf('/'); return [x.slice(0, k), x.slice(k + 1)]; });
    const KIWI = new Map();
    TITLES.forEach(t => KIWI.set(cleanText(t.title), t.kiwi));
    Object.entries(CORE.extraKiwi).forEach(([s, a]) => KIWI.set(cleanText(s), parse(a)));
    const GROUPS = CORE.kiwiGroups;   // {조사:[3문장], 급식:[...], 불친절:[...], 놀이기구:[...]}

    // 2-1 예문 7개: 2-2·2-3도 이 문장으로 이어서 함 (3단계 뉴스 제목 2개, 한눈에 카드 제목 포함)
    const EX1 = [
      ['北 태영호에 특급 범죄자 비난…첫 반응', '한자·기호'],
      ['KT 1분기 영업익 3천851억…22.8％↑', '영어·숫자'],
      ['마틴 우리카드 코치로 V리그 복귀…한국 좋아요', '대문자·말줄임표'],
      ['신간 밀양을 듣다·타이탄', '가운뎃점'],
      ['의총에서 발언하는 노회찬', '바꿀 것 없음'],
      ['급식 맛있다!! 치킨 최고ㅎㅎ', '느낌표·자음'],
      ['매점 빵 맛있다~', '물결표'],
    ];
    const on = { name: true, act: true, mod: true, josa: false, etc: true };
    let opt = { del: false, han: false }, group = '급식', kb = null, kbWeb = false, req = 0;

    // 한눈에 보기: 실제 뉴스 제목 하나가 네 칸을 거치는 모습 (Kiwi 실제 결과, 기본으로 남기는 품사 기준)
    const FLOW = TITLES[217];   // 마틴 우리카드 코치로 V리그 복귀…한국 좋아요
    const tagName = t => TAG_GROUPS.find(g => g.key === groupOf(t)).label.replace(' 조각', '');
    const FLOW_STEPS = [
      ['정리하기', '정제·정규화', '0단계: 데이터 전처리', esc(cleanText(FLOW.title))],
      ['쪼개기', '토큰화', '0단계: 데이터 전처리', chips(FLOW.kiwi.map(([f]) => f))],
      ['이름표 붙이기', '품사 태깅', '0단계: 품사 태깅', `<div class="chips">${FLOW.kiwi.map(([f, t]) => `<span class="chip">${esc(f)}<span class="t">${tagName(t)}</span></span>`).join('')}</div>`],
      ['남길 것 고르기', '불용어 제거', '0단계: 데이터 후처리', `<div class="chips">${FLOW.kiwi.map(([f, t]) => `<span class="chip ${on[groupOf(t)] ? 'known' : 'off'}">${esc(f)}</span>`).join('')}</div>`],
    ];

    root.innerHTML = stageHead(2, '전처리·토큰화', '재료 손질', '컴퓨터에게 글을 그대로 주지 않아요. 깔끔하게 <b>정리</b>하고 → <b>조각</b>으로 자르고 → 조각마다 <b>이름표(품사)</b>를 붙이고 → 필요 없는 조각을 <b>지운 뒤</b> 줘요. 재료를 손질하면 버리는 부분이 생기듯, 이 과정에서 일부 정보는 버려져요.')
      + card('한눈에', '전처리는 이런 순서로 해요', `
        <p class="muted">실제 뉴스 제목 하나가 네 칸을 거치며 어떻게 바뀌는지 봐요.</p>
        <div class="infobox"><div class="small">처음 글</div><div style="font-size:1.15rem">${esc(FLOW.title)}</div></div>
        <button class="btn big on" id="s2play">순서대로 보기 ▶</button>
        <div class="flow4" id="s2flow">${FLOW_STEPS.map((s, i) => `<div class="f4 on" data-f="${i}"><div class="f4h"><span class="s0n">${i + 1}</span><b>${s[0]}</b><span class="real-tag">${s[1]}</span></div><div class="f4b">${s[3]}</div><div class="small">${s[2]}</div></div>`).join('')}</div>
        <p class="small">② ③은 형태소 분석기 ${term('Kiwi')}의 실제 결과예요. 실제로는 Kiwi가 <b>자르기와 이름표 붙이기를 한 번에</b> 해요. ④에서는 이름표가 '조사·어미'인 조각(로, 어요)을 지웠어요.</p>`, 2)
      + card('2-1', '정리하기 <span class="small" style="font-weight:500">(정제·정규화)</span>', `
        <p class="muted">규칙 두 가지: ① 영어는 소문자로 ② 한글·영어·숫자가 아닌 글자는 공백으로 바꿔요.</p>
        <p class="small">실제로는 오타 고치기, 띄어쓰기 정리도 하지만 오늘은 이 두 규칙만 써요. 여기서 고르거나 입력한 문장으로 <b>2-2, 2-3까지 이어서</b> 해요.</p>
        <div class="row">${EX1.map((e, i) => `<button class="btn ${i === 0 ? 'on' : ''}" data-ex1="${i}">${esc(e[1])}</button>`).join('')}</div>
        ${inputZone('s2in', '문장을 입력해 보세요', '정리할 문장을 입력해 보세요', EX1[0][0])}
        <div class="grid2">
          <div class="infobox"><div class="small">처음 글 (색칠된 글자가 바뀌어요)</div><div id="s2orig" style="font-size:1.15rem"></div></div>
          <div class="infobox"><div class="small">정리한 글</div><div id="s2clean" style="font-size:1.15rem;font-weight:500"></div></div>
        </div>
        <div id="s2same1"></div>
        ${more('더 해 보기: 다른 정리 방법', `
          <div class="row"><button class="btn" id="s2del">공백 대신 그냥 지우기</button><button class="btn" id="s2han">한자 남기기</button></div>
          <p class="small">그냥 지우면 "투런포…두산"이 "투런포두산"처럼 붙어요. 소수점도 공백이 되어 "22.8"이 "22"와 "8"로 나뉘어요. 수업 노트북은 <b>공백으로 바꾸고 한자는 지우는</b> 방법을 써요. 2-2부터는 노트북과 같은 기본 규칙으로 정리한 글을 써요.</p>`)}`, 3)
      + card('2-2', '쪼개기와 이름표 붙이기 <span class="small" style="font-weight:500">(토큰화·품사 태깅)</span>', `
        <div class="infobox"><b>왜 두 가지 방법이 있을까요?</b> 띄어쓰기로만 자르면 '급식이', '급식은'처럼 끝에 붙은 조사·어미 때문에 같은 말이 서로 다른 조각이 돼요. 그래서 말을 ${term('형태소')}(뜻을 가진 가장 작은 말 단위)로 한 번 더 잘라 보는 방법이 있어요. 형태소로 자르는 프로그램을 ${term('형태소 분석기')}라고 하고, 이 수업에서는 ${term('Kiwi')}를 써요. 다른 분석기로는 ${term('Okt')}, ${term('Mecab')} 등이 있어요.</div>
        <div class="infobox s2from"><div class="small">2-1에서 정리한 글</div><div id="s2c2" style="font-size:1.15rem;font-weight:500"></div></div>
        <div class="grid2">
          <div><div class="card-h"><h3 style="font-size:1.05rem">방법 A · 띄어쓰기로 자르기</h3></div><div id="s2a"></div><div class="small" id="s2acount"></div></div>
          <div><div class="card-h"><h3 style="font-size:1.05rem">방법 B · 형태소로 자르기</h3><span class="real-tag" id="s2btag">Kiwi 실제 결과</span></div><div id="s2b"></div></div>
        </div>
        <div class="infobox" style="margin-top:12px"><b>이름표 붙이기(품사 태깅)</b> 방법 B의 조각 옆 작은 글씨(이름, 동작·상태, 조사·어미 …)가 이름표예요. 조각마다 이런 이름표를 붙이는 것을 ${term('품사')} 태깅이라고 해요. 화면에서는 품사와 어미 같은 분석 결과를 쉬운 이름으로 묶어 보여 줘요. 방법 A는 띄어쓰기로만 자르니까 이름표가 없어요.</div>
        <div class="infobox"><b>같은 말인데 끝이 다를 때</b> <span class="small">버튼을 눌러 묶음을 바꿔 보세요.</span>
          <div class="row" id="s2gbtns" style="margin-top:6px">${Object.keys(GROUPS).map(g => `<button class="btn ${g === group ? 'on' : ''}" data-grp="${esc(g)}">${esc(g)}</button>`).join('')}</div>
          <div class="tbl-wrap"><table class="tbl" style="margin-top:6px"><thead><tr><th>문장</th><th>방법 A</th><th>방법 B</th></tr></thead><tbody id="s2same"></tbody></table></div>
          <p class="small" id="s2samecap"></p></div>
        <div class="infobox"><b>그럼 꼭 방법 B로 해야 하나요?</b> 정답은 하나가 아니에요. '맛있어요/맛있었다/맛있음'처럼 끝말이 다양한 리뷰 글에서는 방법 B가 도움이 될 때가 많아요. 뉴스 제목으로 두 방법을 비교하는 실험은 6단계에서 해요. 3~5단계는 가장 간단한 <b>방법 A</b>로 먼저 끝까지 만들어 점수를 내요. 6단계에서 방법 B로 바꾸면 점수가 오르는지 직접 확인해요.</div>
        <div class="warnbox">분석기도 틀려요. "北 태영호에…"에서 Kiwi는 이름 '태영호'를 <b>태영 | 호 | 에</b>로 잘못 잘라요.</div>`, 4)
      + card('2-3', '남길 것 고르기 <span class="small" style="font-weight:500">(불용어 제거)</span>', `
        <p class="muted">2-1의 문장으로 이어서 해요. <b>방법 A</b>에서는 지울 조각(${term('불용어')})을 직접 정해요. 띄어쓰기나 쉼표로 여러 개를 쓸 수 있어요.</p>
        ${inputZone('s2stop', '', '방법 A에서 지울 조각을 입력해 보세요')}
        <div id="s2stopout"></div>
        <div class="infobox" id="s2first">'첫'은 1,400개 제목 중 39개에, 7개 주제 모두에 나와요. 흔하다고 지워도 될지는 4단계에서 다시 생각해요.</div>
        <hr style="border:none;border-top:1px solid var(--line);margin:16px 0">
        <p class="muted"><b>방법 B</b>에서는 조각의 종류(품사)를 켜고 꺼서 남길 것을 골라요. 꺼진 조각은 줄이 그어져요.</p>
        <div class="row" id="s2groups"></div>
        <div id="s2keep" style="margin-top:10px"></div>
        <div id="s2warn"></div>`, 5)
      + say('글을 깔끔하게 정리하고, 조각으로 자르고, 필요한 조각만 남긴다. 형태소로 자르면 이름표(품사)를 보고 남길 것을 고를 수 있고, 무엇을 남길지에 따라 결과가 달라진다.');

    const groupsEl = $('#s2groups', root);
    groupsEl.innerHTML = TAG_GROUPS.map(g => `<button class="btn ${on[g.key] ? 'on' : ''}" data-g="${g.key}" title="${esc(g.desc)}">${g.label}</button>`).join('');
    $$('.btn', groupsEl).forEach(b => b.onclick = () => { on[b.dataset.g] = !on[b.dataset.g]; b.classList.toggle('on', on[b.dataset.g]); drawKeep(); stop(); });

    // 2-1 정리 (그냥 지우기에서도 띄어쓰기는 남김)
    const badRe = () => opt.han ? /[^가-힣a-z0-9\s一-鿿]/g : /[^가-힣a-z0-9\s]/g;
    const cleanWith = s => String(s).toLowerCase().replace(badRe(), opt.del ? '' : ' ').replace(/\s+/g, ' ').trim();
    const markOrig = s => [...s].map(ch => {
      if (/[A-Z]/.test(ch)) return `<span class="mark-hit" title="소문자로">${esc(ch)}</span>`;
      const bad = opt.han ? /[^가-힣a-zA-Z0-9\s一-鿿]/ : /[^가-힣a-zA-Z0-9\s]/;
      return bad.test(ch) ? `<span class="mark-sym">${esc(ch)}</span>` : esc(ch);
    }).join('');
    function update1() {
      const s = $('#s2in', root).value, c = cleanWith(s);
      $('#s2orig', root).innerHTML = markOrig(s) || '<span class="small">입력을 기다려요</span>';
      $('#s2clean', root).textContent = c || '—';
      const changed = s.trim() && s.trim().replace(/\s+/g, ' ') !== c;
      $('#s2same1', root).innerHTML = s.trim() && !changed ? '<div class="infobox">이 문장에는 바꿀 글자가 없어서 처음 글과 정리한 글이 같아요. 그대로 2-2로 넘어가요.</div>' : '';
      update2();
    }

    // 2-2 쪼개기: 2-1의 문장을 노트북 기본 규칙으로 정리해서 자름
    const sentence = () => cleanText($('#s2in', root).value);
    const chipsB = list => `<div class="chips">${list.map(([f, t], i) => `<span class="chip" style="--i:${i}">${esc(f)}<span class="t">${tagName(t)}</span></span>`).join('')}</div><div class="small">조각 ${list.length}개</div>`;
    function update2() {
      const c = sentence(), my = ++req;
      $('#s2c2', root).textContent = c || '—';
      const a = c.split(/\s+/).filter(Boolean);
      $('#s2a', root).innerHTML = chips(a);
      $('#s2acount', root).textContent = a.length ? `조각 ${a.length}개` : '';
      kb = KIWI.get(c) || null; kbWeb = false;
      if (!kb && c && KIWI_WEB.state === 'ready') {
        $('#s2b', root).innerHTML = '<p class="small">자르는 중…</p>';
        KIWI_WEB.tokenize(c).then(list => { if (my !== req) return; kb = list; kbWeb = true; drawB(); drawKeep(); stop(); }, () => {
          if (my !== req) return;
          $('#s2b', root).innerHTML = '<div class="warnbox">이 문장을 자르지 못했어요. <button class="btn" id="s2retry">다시 자르기</button></div>';
          $('#s2retry', root).onclick = update2;
        });
      }
      drawB(); drawKeep(); stop();
    }
    function drawB() {
      const c = sentence(), el = $('#s2b', root);
      $('#s2btag', root).textContent = kbWeb ? '브라우저 Kiwi로 방금 자름' : 'Kiwi 실제 결과';
      if (kb) {
        el.innerHTML = chipsB(kb) + (kbWeb ? '<p class="small">미리 분석해 두지 않은 문장이라 브라우저 안의 Kiwi로 잘랐어요. 노트북(Colab)의 Kiwi와 조금 다르게 자를 수도 있어요.</p>' : '');
        return;
      }
      if (!c) { el.innerHTML = ''; return; }
      const st = KIWI_WEB.state;
      el.innerHTML = st === 'ready' ? '<p class="small">자르는 중…</p>'
        : st === 'loading' ? '<div class="infobox"><b>Kiwi를 불러오는 중이에요…</b><div class="small">처음 한 번은 사전 파일(약 115MB)을 내려받아서 1~2분 걸릴 수 있어요.</div></div>'
        : st === 'unsupported' ? '<div class="infobox">이 문장은 미리 분석해 두지 않았어요. 파일을 직접 열면 Kiwi를 쓸 수 없어요. 인터넷 주소(GitHub Pages)로 열면 직접 잘라 볼 수 있어요.</div>'
        : `<div class="infobox">이 문장은 미리 분석해 두지 않았어요. Kiwi를 불러오면 직접 잘라 볼 수 있어요.
            <div class="row" style="margin-top:8px"><button class="btn on" id="s2load">${st === 'error' ? '다시 불러오기' : 'Kiwi 불러와서 자르기'}</button></div>
            <div class="small">${st === 'error' ? 'Kiwi를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 눌러 보세요.' : '처음 한 번 사전 파일(약 115MB)을 내려받아요. 학교 와이파이에서는 1~2분 걸릴 수 있어요.'}</div></div>`;
      const btn = $('#s2load', el);
      if (btn) btn.onclick = () => KIWI_WEB.load().catch(() => {});
    }
    const onKiwi = () => update2();
    KIWI_WEB.listeners.add(onKiwi);
    onLeave(() => { KIWI_WEB.listeners.delete(onKiwi); req++; });   // 단계를 떠나면 진행 중인 결과는 버림

    function drawGroup() {
      $$('#s2gbtns .btn', root).forEach(b => b.classList.toggle('on', b.dataset.grp === group));
      const rows = GROUPS[group];
      const sets = rows.map(r => new Set(KIWI.get(cleanText(r)).map(([f]) => f)));
      const common = [...sets[0]].filter(f => sets.every(st => st.has(f)) && KIWI.get(cleanText(rows[0])).some(([ff, t]) => ff === f && (['name', 'act'].includes(groupOf(t)) || t === 'XPN')));
      $('#s2same', root).innerHTML = rows.map(r => `<tr><td>${esc(r)}</td><td>${tokenize(r).map(esc).join(' | ')}</td><td>${KIWI.get(cleanText(r)).map(([f]) => common.includes(f) ? `<b style="color:var(--accent)">${esc(f)}</b>` : esc(f)).join(' | ')}</td></tr>`).join('');
      $('#s2samecap', root).innerHTML = `방법 A로는 세 문장의 조각이 서로 다르지만, 방법 B로는 <b>${common.map(esc).join(', ')}</b>${common.length ? '이(가) 같은 조각으로 모여요.' : ''}`;
    }

    // 2-3 남길 것: 방법 B (품사 켜고 끄기)
    function drawKeep() {
      if (kb) {
        $('#s2keep', root).innerHTML = `<div class="chips">${kb.map(([f, t], i) => `<span class="chip ${on[groupOf(t)] ? 'known' : 'off'}" style="--i:${i}">${esc(f)}</span>`).join('')}</div>
          <p class="small">남은 조각: ${kb.filter(([, t]) => on[groupOf(t)]).map(([f]) => esc(f)).join(' · ') || '없음'}</p>`;
        $('#s2warn', root).innerHTML = kb.some(([f, t]) => f === '불' && t === 'XPN') && !on.mod ? '<div class="warnbox">꾸밈·부정 조각을 끄면 <b>불</b>이 사라지고 <b>친절</b>만 남아요. 불만 리뷰가 칭찬처럼 보일 수 있어요!</div>'
          : (kb.some(([f]) => f === '안') && !on.mod ? '<div class="warnbox">꾸밈·부정 조각을 끄면 <b>안</b>이 사라져서 "안 좋아요"가 "좋아요"처럼 남아요.</div>' : '');
      } else {
        $('#s2keep', root).innerHTML = sentence() ? '<p class="small">2-2에서 방법 B로 자른 결과가 있어야 여기에 나와요.</p>' : '';
        $('#s2warn', root).innerHTML = '';
      }
    }
    // 2-3 남길 것: 방법 A (지울 조각 직접 쓰기, 조각 전체가 같아야 지워짐)
    function stop() {
      const sw = new Set($('#s2stop', root).value.split(/[\s,]+/).map(w => w.trim().toLowerCase()).filter(Boolean));
      const a = sentence().split(/\s+/).filter(Boolean);
      const left = a.filter(w => !sw.has(w));
      // 예시 문구는 지금 문장에 실제로 있는 조각으로 ('이', '은'처럼 앞말에 붙은 말은 방법 A로 못 지움)
      $('#s2stop', root).placeholder = a.length ? `예: ${a.includes('첫') ? '첫' : a[Math.floor(a.length / 2)]}` : '';
      $('#s2first', root).style.display = a.includes('첫') ? '' : 'none';
      // 조각 안에 붙어 있어서 못 지운 말: '에서' → '의총에서'
      const stuck = [...sw].filter(w => !a.includes(w)).map(w => [w, a.filter(x => x.includes(w))]).filter(([, xs]) => xs.length);
      const stuckMsg = stuck.map(([w, xs]) => {
        const inB = kb && kb.some(([f]) => f === w);
        return `<div class="warnbox"><b>'${esc(w)}'</b>는 <b>${xs.map(x => `'${esc(x)}'`).join(', ')}</b> 안에 붙어 있어서 방법 A로는 지울 수 없어요. 방법 A는 띄어쓰기로 나눈 조각 <b>전체</b>가 같아야 지워요.`
          + (inB ? ` 방법 B에서는 '${esc(w)}'가 따로 잘린 조각이라 지울 수 있어요. 아래에서 확인해 보세요 ↓` : '') + '</div>';
      }).join('');
      $('#s2stopout', root).innerHTML = a.length ? `<div class="small">지우기 전</div><div class="chips">${a.map((w, i) => `<span class="chip ${sw.has(w) ? 'off' : ''}" style="--i:${i}">${esc(w)}</span>`).join('')}</div>
        <div class="small" style="margin-top:6px">지운 뒤 남은 조각</div><div class="chips">${left.length ? left.map((w, i) => `<span class="chip known" style="--i:${i}">${esc(w)}</span>`).join('') : '<span class="small">없음</span>'}</div>
        <p class="small">${sw.size ? `지운 조각 ${a.length - left.length}개 · 남은 조각 ${left.length}개${a.some(w => sw.has(w)) || stuck.length ? '' : ' (입력한 조각이 이 문장에 없어요)'}` : ''}</p>${stuckMsg}` : '';
    }

    $('#s2in', root).addEventListener('input', () => { $$('[data-ex1]', root).forEach(x => x.classList.remove('on')); update1(); });
    $('#s2stop', root).addEventListener('input', stop);
    $$('[data-ex1]', root).forEach(b => b.onclick = () => { $$('[data-ex1]', root).forEach(x => x.classList.toggle('on', x === b)); $('#s2in', root).value = EX1[Number(b.dataset.ex1)][0]; update1(); });
    $$('[data-grp]', root).forEach(b => b.onclick = () => { group = b.dataset.grp; drawGroup(); });
    $('#s2del', root).onclick = e => { opt.del = !opt.del; e.target.classList.toggle('on', opt.del); update1(); };
    $('#s2han', root).onclick = e => { opt.han = !opt.han; e.target.classList.toggle('on', opt.han); update1(); };
    update1(); drawGroup();

    // 한눈에 보기: 네 칸을 차례로 켜기
    let flowTimer = null;
    const showFlow = n => $$('#s2flow .f4', root).forEach((el, i) => el.classList.toggle('on', i < n));
    $('#s2play', root).onclick = () => {
      clearInterval(flowTimer); let n = 0; showFlow(0);
      flowTimer = setInterval(() => { showFlow(++n); if (n >= FLOW_STEPS.length) clearInterval(flowTimer); }, 900);
    };
    onLeave(() => clearInterval(flowTimer));
  },
});
