'use strict';
/* Meta diária e sequência de dias batendo a meta. Retirar: apagar este arquivo e a linha dele em index.html e sw.js.
   state.stats.hit[dia][id] = true (acerto no dia, novo ou revisão); state.stats.goal = {<hora>: meta}: a junção da nuvem vale sem mudança. */
(() => {
  const META = 3;
  const dia = d => d.toLocaleDateString('sv');
  const meta = s => s.goal ? s.goal[Math.max(...Object.keys(s.goal).map(Number))] : META;
  /* acertos do dia; days (conclusões) cobre o progresso anterior a esta função */
  const feitos = (s, k) => Math.max(Object.keys(s.hit?.[k] || {}).length, s.days?.[k] || 0);
  /* dias seguidos com a meta batida; hoje ainda incompleto não zera a sequência de ontem */
  const sequencia = (s, agora) => {
    const d = new Date(agora), m = meta(s);
    if (feitos(s, dia(d)) < m) d.setDate(d.getDate() - 1);
    let n = 0;
    while (feitos(s, dia(d)) >= m) { n++; d.setDate(d.getDate() - 1); }
    return n;
  };
  if (typeof module !== 'undefined') { module.exports = {meta, feitos, sequencia}; return; }

  const anota = id => { const s = state.stats, k = dia(new Date()); ((s.hit || (s.hit = {}))[k] || (s.hit[k] = {}))[id] = true; save(); };
  const attempt0 = Store.recordAttempt, exam0 = Store.recordExam;
  Store.recordAttempt = (id, ok, sql) => { attempt0(id, ok, sql); if (ok) anota(id); };
  Store.recordExam = (...a) => { exam0(...a); exam.qs.forEach((x, i) => { if (exam.ans[i] === x.q.answer) anota(x.q.id); }); };

  const pinta = () => {
    const alvo = document.querySelector('#panelView .dashrow');
    if (!alvo || $('metaCard')) return;
    const s = state.stats, m = meta(s), f = feitos(s, dia(new Date())), n = sequencia(s, Date.now());
    const el = document.createElement('div');
    el.id = 'metaCard'; el.className = 'card'; el.style.marginBottom = '16px';
    el.innerHTML = `<h4 class="cardt">Meta de hoje</h4><p><b>${f} de ${m}</b> acertos${f >= m ? ' · meta batida' : ''}</p>
      <div class="bar sm" style="margin:8px 0"><i style="width:${Math.min(100, f / m * 100)}%"></i></div>
      <p>${n} dia${n === 1 ? '' : 's'} seguido${n === 1 ? '' : 's'} batendo a meta</p>
      <label class="hint" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">Acertos por dia
      <select>${[...new Set([1, 3, 5, 10, m])].sort((a, b) => a - b).map(v => `<option${v === m ? ' selected' : ''}>${v}</option>`).join('')}</select></label>`;
    el.querySelector('select').onchange = e => { state.stats.goal = {...state.stats.goal, [Date.now()]: +e.target.value}; save(); el.remove(); pinta(); };
    alvo.before(el);
  };
  new MutationObserver(pinta).observe($('panelView'), {childList: true});
  pinta();
})();
