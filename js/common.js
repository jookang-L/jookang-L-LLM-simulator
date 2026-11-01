/* 공통 도구: 데이터, 토큰화, 모델 계산, 화면 조각 */
'use strict';

const CORE = window.SIM_CORE;
const MODEL = window.SIM_MODEL;
const STAGES = [];

const TOPICS = CORE.classes;                        // ['IT과학','경제','사회','생활문화','세계','스포츠','정치']
const TOPIC_COLOR = ['#1D4ED8', '#0E7490', '#6D28D9', '#B45309', '#4B5563', '#047857', '#B91C1C'];

// 제목 데이터: [제목, 주제 번호, 평가용 여부(1), Kiwi 분석 "형태/품사 ..."]
const TITLES = CORE.titles.map((r, i) => ({
  i, title: r[0], topic: r[1], test: r[2] === 1,
  kiwi: r[3] ? r[3].split(' ').map(s => { const k = s.lastIndexOf('/'); return [s.slice(0, k), s.slice(k + 1)]; }) : [],
}));
const TRAIN = TITLES.filter(t => !t.test);
const TEST = CORE.testOrder.map(i => TITLES[i]);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const pct = (x, d = 1) => (x * 100).toFixed(d) + '%';
const topicTag = k => `<span class="tp" style="background:${TOPIC_COLOR[k]}">${TOPICS[k]}</span>`;

// 노트북 셀 8과 같은 규칙: 소문자화 → 한글·영문·숫자가 아닌 글자를 공백으로 → 양끝 공백 제거 → 공백으로 나누기
const cleanText = s => String(s).toLowerCase().replace(/[^가-힣a-z0-9]+/g, ' ').trim();
const tokenize = (s, stop) => cleanText(s).split(/\s+/).filter(w => w && !(stop && stop.has(w)));

// 품사 묶음 (학생용 이름)
const TAG_GROUPS = [
  { key: 'name', label: '이름 조각', desc: '사람·물건·일의 이름', tags: ['NNG', 'NNP', 'NNB', 'NR', 'NP'] },
  { key: 'act', label: '동작·상태 조각', desc: '하다·좋다처럼 움직임이나 상태', tags: ['VV', 'VA', 'VX', 'VCP', 'VCN', 'XR'] },
  { key: 'mod', label: '꾸밈·부정·기타 조각', desc: '너무·안·불- 같은 조각', tags: ['MAG', 'MAJ', 'MM', 'IC', 'XPN', 'XSN', 'XSV', 'XSA'] },
  { key: 'josa', label: '조사·어미 조각', desc: '이·가·에서·어요 같은 조각', tags: ['JKS', 'JKC', 'JKG', 'JKO', 'JKB', 'JKV', 'JKQ', 'JX', 'JC', 'EP', 'EF', 'EC', 'ETN', 'ETM'] },
  { key: 'etc', label: '숫자·기호·외국 글자', desc: '숫자, 영어, 한자, 기호', tags: ['SN', 'SL', 'SH', 'SF', 'SP', 'SS', 'SE', 'SO', 'SW', 'SB', 'W_URL', 'W_EMAIL', 'W_HASHTAG', 'W_MENTION', 'W_SERIAL', 'Z_CODA', 'Z_SIOT', 'UN'] },
];
const groupOf = tag => (TAG_GROUPS.find(g => g.tags.includes(tag)) || TAG_GROUPS[4]).key;

// ── 실제 분류 모델 (노트북 셀 15~16과 같은 설정으로 학습한 값) ──
const VOCAB = new Map(MODEL.vocab.map((w, j) => [w, j]));
function vectorize(tokens) {
  const cnt = new Map();
  tokens.forEach(w => { const j = VOCAB.get(w); if (j !== undefined) cnt.set(j, (cnt.get(j) || 0) + 1); });
  let norm = 0;
  const v = [];
  cnt.forEach((c, j) => { const x = c * MODEL.idf[j]; v.push([j, x]); norm += x * x; });
  norm = Math.sqrt(norm) || 1;
  return v.map(([j, x]) => [j, x / norm]);
}
function scores(tokens) {
  const v = vectorize(tokens);
  const z = MODEL.intercept.slice();
  v.forEach(([j, x]) => { for (let k = 0; k < 7; k++) z[k] += x * MODEL.coef[k][j]; });
  const m = Math.max(...z), e = z.map(a => Math.exp(a - m)), s = e.reduce((a, b) => a + b, 0);
  return { z, p: e.map(a => a / s), v, best: z.indexOf(Math.max(...z)) };
}
const predictTitle = t => scores(tokenize(t)).best;

// 평가용 제목의 방법 A 예측(모델로 직접 계산)과 방법 B 예측(미리 계산)
const PRED_A = TEST.map(t => predictTitle(t.title));
const PRED_B = CORE.predB;

// ── 화면 조각 ──
function inputZone(id, placeholder, label = '여기에 직접 입력해 보세요', value = '') {
  return `<label class="input-zone idle"><span class="tag">${esc(label)}</span><input id="${id}" type="text" autocomplete="off" spellcheck="false" placeholder="${esc(placeholder)}" value="${esc(value)}"></label>`;
}
function chips(list, cls = '') {
  return `<div class="chips">${list.map((w, i) => `<span class="chip ${cls}" style="--i:${i}">${esc(w)}</span>`).join('')}</div>`;
}
function barsHTML(rows, opts = {}) {
  // rows: [{label, value(0~1), text, color, best, attrs}]
  const max = opts.max || 1;
  return `<div class="bars">${rows.map(r => `<div class="bar ${r.best ? 'best' : ''} ${r.attrs ? 'click' : ''}" ${r.attrs || ''}><span class="lab">${r.label}</span><div class="track"><div class="fill" data-w="${Math.max(0, r.value / max * 100)}" style="background:${r.color || 'var(--accent)'}"></div></div><span class="val">${r.text}</span></div>`).join('')}</div>`;
}
// 막대가 0에서 자라나는 애니메이션
function growBars(root) {
  requestAnimationFrame(() => requestAnimationFrame(() => $$('.fill[data-w]', root).forEach(f => { f.style.width = f.dataset.w + '%'; })));
}
function stageHead(no, title, cook, lead) {
  return `<div class="stage-head reveal"><div class="stage-no">${no}</div><h1 class="stage-title">${title}</h1>
    <div class="stage-meta"><span class="cook">요리로 치면: ${cook}</span></div></div>
    <div class="lead reveal" style="--i:1"><span class="what">${no}단계는</span> ${lead}</div>`;
}

// 용어 풀이 팝업: term('형태소') 를 누르면 설명 창이 뜸
const GLOSSARY = {
  '형태소': '뜻을 가진 가장 작은 말 단위예요. "급식이 맛있어요"는 급식 + 이 + 맛있 + 어요 로 나뉘어요. \'급식\'과 \'맛있\'은 뜻을, \'이\'와 \'어요\'는 문법 역할을 맡아요.',
  '형태소 분석기': '문장을 형태소로 자르고, 조각마다 품사(이름·동작·조사 등)를 붙여 주는 프로그램이에요. 한국어용으로는 Kiwi, Okt, Mecab, Komoran, 꼬꼬마(Kkma), 한나눔(Hannanum) 등이 있어요. 분석기마다 자르는 방식과 속도가 조금씩 달라요.',
  'Kiwi': '한국어 형태소 분석기예요. 파이썬에서는 kiwipiepy라는 이름으로 설치해요(pip install kiwipiepy). 자바(Java)가 필요 없어 Colab에서 설치가 비교적 간단해서 이 수업에서 골랐어요. 이 화면의 방법 B 결과는 Kiwi로 미리 계산한 실제 결과예요.',
  'Okt': 'KoNLPy라는 파이썬 묶음에 들어 있는 한국어 형태소 분석기예요(Open Korean Text). 자바(Java)가 있어야 동작해요. KoNLPy에는 Komoran, 꼬꼬마, 한나눔, Mecab 연결도 들어 있어요.',
  'Mecab': '빠른 형태소 분석기예요. 한국어로 쓰려면 한국어 사전(mecab-ko-dic)도 함께 준비해야 해서, 설치가 다른 분석기보다 까다로운 편이에요.',
  '품사': '낱말을 하는 일에 따라 나눈 갈래예요. 이름(명사), 동작(동사), 상태(형용사), 조사처럼 나눠요. 이 시뮬레이터에서는 쉬운 말로 "이름 조각", "동작 조각", "조사·어미 조각"처럼 불러요.',
  '소프트맥스': '주제별 점수 7개를 합이 100%인 확률 7개로 바꾸는 계산이에요. 점수가 클수록 확률이 커지고, 점수가 모두 같으면 확률도 모두 같아요(100% ÷ 7 ≈ 14%). 예: 점수가 2, 1, 1이면 확률은 약 58%, 21%, 21%예요. 주제가 2개일 때 쓰는 시그모이드를 여러 주제로 넓힌 것이에요.',
  '로지스틱 회귀': '글을 숫자로 바꾼 줄을 보고 어느 주제일지 확률을 계산하는 분류 방법이에요. 공부할 때 조각마다 주제별 단서 값을 정하고, 맞힐 때는 점수 × 단서를 주제마다 더한 뒤(주제마다 정해진 기본값도 더함) 확률로 바꿔요. 이름에 "회귀"가 있지만 분류에 써요.',
  '불용어': '분석 목적에 따라 지우기로 정한 조각이에요. 모든 글에 정해진 불용어가 있는 것은 아니고, 무엇을 지울지는 사람이 정해요.',
  '토큰': '컴퓨터에 넣으려고 자른 조각 하나를 토큰이라고 불러요. 이 시뮬레이터에서는 "조각"이라고 불러요.',
};
const term = (w, label) => `<button type="button" class="term" data-term="${esc(w)}">${esc(label || w)}</button>`;
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('.term');
  if (t) {
    const w = t.dataset.term;
    const dlg = $('#termdlg') || document.body.appendChild(Object.assign(document.createElement('dialog'), { id: 'termdlg', className: 'termdlg' }));
    dlg.setAttribute('aria-labelledby', 'termdlg-h'); dlg.setAttribute('aria-describedby', 'termdlg-p');
    dlg.innerHTML = `<h3 id="termdlg-h">${esc(w)}</h3><p id="termdlg-p">${esc(GLOSSARY[w] || '')}</p><form method="dialog"><button class="btn on">닫기</button></form>`;
    dlg.showModal();
  } else if (e.target.id === 'termdlg') {
    // 창 바깥(어두운 배경)을 눌렀을 때만 닫기
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close();
  }
});
function card(sub, title, body, i = 2, hint = '') {
  return `<section class="card reveal" style="--i:${i}"><div class="card-h"><span class="sub">${sub}</span><h3>${title}</h3>${hint ? `<span class="hint">${hint}</span>` : ''}</div>${body}</section>`;
}
const say = text => `<div class="say reveal" style="--i:9">${text}</div>`;
const more = (title, body) => `<details class="more"><summary>${title}</summary>${body}</details>`;

// 단계를 떠날 때 정리할 일(키보드 리스너 등)
const LEAVE = [];
const onLeave = fn => LEAVE.push(fn);

// 검색어 강조: 원문을 먼저 나눈 뒤 조각마다 이스케이프
function highlight(text, re, cls) {
  let out = '', last = 0;
  String(text).replace(re, (m, ...a) => { const at = a[a.length - 2]; out += esc(text.slice(last, at)) + `<span class="${cls}">${esc(m)}</span>`; last = at + m.length; return m; });
  return out + esc(text.slice(last));
}

// 학생 기록(1단계 퀴즈 답 등) — 저장이 막혀도 화면은 동작
const store = {
  // 저장된 값의 형태가 기본값과 다르면 기본값으로 되돌림
  get(k, d) {
    try {
      const raw = localStorage.getItem('nlpsim:' + k);
      if (raw === null) return d;
      const v = JSON.parse(raw);
      const kind = x => Array.isArray(x) ? 'array' : x === null ? 'null' : typeof x;
      return kind(v) === kind(d) ? v : d;
    } catch (e) { return d; }
  },
  set(k, v) { try { localStorage.setItem('nlpsim:' + k, JSON.stringify(v)); } catch (e) { /* 저장 안 됨 */ } },
};
// 브라우저 Kiwi: 미리 분석하지 않은 문장을 그 자리에서 자를 때만, 누르면 불러온다(사전 약 115MB, 처음 한 번)
const KIWI_WEB = (() => {
  let worker = null, ready = null, seq = 0;
  const wait = new Map(), cache = new Map();
  const api = { state: location.protocol === 'file:' ? 'unsupported' : 'idle', listeners: new Set() };
  const set = s => { api.state = s; api.listeners.forEach(fn => fn(s)); };
  const fail = err => {
    wait.forEach(w => w.rej(err)); wait.clear();
    if (worker) worker.terminate();
    worker = null; ready = null; set('error');
  };
  const call = (cmd, text) => new Promise((res, rej) => { const id = ++seq; wait.set(id, { res, rej }); worker.postMessage({ id, cmd, text }); });
  api.load = () => {
    if (api.state === 'unsupported') return Promise.reject(new Error('file'));
    if (ready) return ready;
    set('loading');
    try { worker = new Worker('js/kiwi-worker.js?v=1', { type: 'module' }); } catch (e) { fail(e); return Promise.reject(e); }
    worker.onmessage = e => { const w = wait.get(e.data.id); if (!w) return; wait.delete(e.data.id); e.data.ok ? w.res(e.data) : w.rej(new Error(e.data.error)); };
    worker.onerror = e => { e.preventDefault(); fail(new Error('worker')); };
    ready = call('load').then(() => set('ready'), e => { fail(e); throw e; });
    return ready;
  };
  api.tokenize = text => {
    if (cache.has(text)) return Promise.resolve(cache.get(text));
    return api.load().then(() => call('tokenize', text)).then(r => {
      const out = r.tokens.map(([f, t]) => [f, t.split('-')[0]]);
      cache.set(text, out); return out;
    });
  };
  return api;
})();

const QUIZ = [414, 868, 1391, 1020, 1014];   // 평가용 280개에 속한 제목 (행 번호)
