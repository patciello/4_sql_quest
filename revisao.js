'use strict';
/* Revisão espaçada dos erros: volta em 1, 3, 7 e 14 dias. Retirar: apagar este arquivo e a linha dele em index.html e sw.js.
   state.stats.review[id] = {<hora do erro>: {s: acertos depois dele, at: hora do último}}: chaves e números só crescem,
   então a junção da nuvem (cloud.js) vale sem mudança. */
(() => {
  const PASSOS = [1, 3, 7, 14];
  const dia = (t, mais = 0) => { const d = new Date(t); d.setDate(d.getDate() + mais); return d.toLocaleDateString('sv'); };
  const ciclo = e => e && e[Math.max(...Object.keys(e).map(Number))];
  /* data em que o item volta; null = sem erro ou já passou por todos os intervalos */
  const volta = e => { const c = ciclo(e); return c && c.s < PASSOS.length ? dia(c.at, PASSOS[c.s]) : null; };
  const anota = (rev, id, ok, agora) => {
    const e = rev[id], c = ciclo(e);
    if (!ok) {
      if (c && c.s === 0) c.at = agora;
      else rev[id] = {...e, [agora]: {s: 0, at: agora}};
      return true;
    }
    if (!c || !volta(e) || volta(e) > dia(agora)) return false;
    c.s++; c.at = agora; return true;
  };
  /* ids para hoje e agendados; erros de antes desta função (stats.first = false) entram como vencidos */
  const fila = (stats, agora) => {
    const rev = stats.review || {}, hoje = [], depois = [];
    for (const id of new Set([...Object.keys(rev), ...Object.keys(stats.first || {}).filter(k => stats.first[k] === false)])) {
      const v = rev[id] ? volta(rev[id]) : dia(0);
      if (v) (v <= dia(agora) ? hoje : depois).push(id);
    }
    return {hoje, depois};
  };
  if (typeof module !== 'undefined') { module.exports = {anota, fila, volta, dia}; return; }

  const registra = (id, ok) => {
    const s = state.stats, rev = s.review || (s.review = {});
    if (ok && !rev[id] && s.first[id] === false) rev[id] = {0: {s: 0, at: 0}};
    // errou antes sem passar por aqui (erro de SQL, solução vista): agenda para amanhã, não para hoje
    const novo = ok && !rev[id] && !isDone(id) && (s.attempts[id] > 1 || s.sawSol[id]);
    if (anota(rev, id, ok && !novo, Date.now())) save();
  };
  const attempt0 = Store.recordAttempt, exam0 = Store.recordExam;
  Store.recordAttempt = (id, ok, sql) => { attempt0(id, ok, sql); registra(id, ok); };
  Store.recordExam = (...a) => { exam0(...a); exam.qs.forEach((x, i) => { if (exam.ans[i] !== undefined && exam.ans[i] !== x.q.answer) registra(x.q.id, false); }); };

  const abre = id => {
    go(id, 'c3');
    if (cur.kind === 'query' || cur.kind === 'script') { cm.setValue(cur.starter || ''); cm.markClean(); }  // o rascunho salvo fica; só não aparece na revisão
  };
  let todos = false;
  const pinta = () => {
    const alvo = document.querySelector('#panelView .dashrow');
    if (!alvo || $('revCard')) return;
    const {hoje, depois} = fila(state.stats, Date.now());
    const itens = hoje.map(id => ITEMS.find(i => i.id === id)).filter(Boolean);
    const el = document.createElement('div');
    el.id = 'revCard'; el.className = 'card'; el.style.marginBottom = '16px';
    el.innerHTML = `<h4 class="cardt">Revisão dos erros</h4>` + (itens.length
      ? `<p><b>${itens.length}</b> para hoje${depois.length ? ` · ${depois.length} agendado(s)` : ''}</p><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">` +
        itens.slice(0, todos ? itens.length : 6).map(i => `<button class="b sm" data-id="${i.id}" style="white-space:normal;height:auto;text-align:left">${esc(i.title)}</button>`).join('') +
        (!todos && itens.length > 6 ? `<button class="b sm ghost" data-todos>Ver mais ${itens.length - 6}</button>` : '') + '</div>'
      : `<p class="hint">${depois.length ? `Nada para hoje. ${depois.length} agendado(s).` : 'O que você errar volta aqui em 1, 3, 7 e 14 dias.'}</p>`);
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.id) return abre(b.dataset.id);
      todos = true; el.remove(); pinta();
    };
    alvo.before(el);
  };
  new MutationObserver(pinta).observe($('panelView'), {childList: true});
  pinta();
})();
