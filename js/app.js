/* 단계 이동과 진행 표시줄 (STAGES[0] = 0단계, STAGES[8] = 8단계) */
'use strict';

(function () {
  const stepsEl = $('#steps'), stageEl = $('#stage');
  const last = STAGES.length - 1;
  const fromHash = () => { const m = location.hash.match(/^#(\d)$/); const n = m ? Number(m[1]) : 0; return n <= last ? n : 0; };
  let cur = fromHash();
  const seen = new Set(store.get('seen2', []));

  function renderSteps() {
    stepsEl.innerHTML = STAGES.map((s, i) => `<button ${i === cur ? 'aria-current="step"' : ''} class="step-pill ${i === cur ? 'now' : ''} ${seen.has(i) && i !== cur ? 'done' : ''}" data-i="${i}"><span class="n">${seen.has(i) && i !== cur ? '✓' : i}</span>${s.short}</button>`).join('');
    $$('.step-pill', stepsEl).forEach(b => b.onclick = () => go(Number(b.dataset.i)));
    $('#progress').style.width = ((cur + 1) / STAGES.length * 100) + '%';
    $('#where').textContent = `${cur}단계 · ${STAGES[cur].short}`;
    $('#prev').disabled = cur === 0;
    $('#next').textContent = cur === last ? '처음으로 ↺' : '다음 단계 →';
    const pill = $('.step-pill.now', stepsEl);
    if (pill) stepsEl.scrollTo({ left: Math.max(0, stepsEl.scrollLeft + pill.getBoundingClientRect().left - stepsEl.getBoundingClientRect().left - 40), behavior: 'smooth' });
  }
  function go(i) {
    cur = (i + STAGES.length) % STAGES.length;
    seen.add(cur); store.set('seen2', [...seen]);
    history.replaceState(null, '', '#' + cur);
    LEAVE.splice(0).forEach(fn => fn());
    stageEl.innerHTML = '';
    STAGES[cur].render(stageEl);
    renderSteps();
    window.scrollTo(0, 0);
    growBars(stageEl);
    stageEl.focus({ preventScroll: true });
  }

  // 표 줄·칸, 칩, 프롬프트 줄처럼 누를 수 있는 것도 키보드(Tab, Enter, Space)로 쓸 수 있게
  const CLICKABLE = 'tr.click, table.cm td[data-r], .chip.click, [data-l]';
  new MutationObserver(() => $$(CLICKABLE, stageEl).forEach(el => {
    if (!el.hasAttribute('tabindex')) { el.tabIndex = 0; el.setAttribute('role', 'button'); }
  })).observe(stageEl, { childList: true, subtree: true });
  stageEl.addEventListener('keydown', e => {
    const el = e.target.closest && e.target.closest(CLICKABLE);
    if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); el.click(); }
  });
  $('#prev').onclick = () => go(cur - 1);
  $('#next').onclick = () => go(cur + 1);
  window.addEventListener('hashchange', () => { const n = fromHash(); if (n !== cur) go(n); });
  go(cur);
})();
