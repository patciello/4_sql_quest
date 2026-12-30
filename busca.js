'use strict';
/* Busca por assunto no início. Retirar: apagar este arquivo e a linha dele em index.html e sw.js. */
(() => {
  const plano = s => String(s || '').replace(/<[^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  /* itens: [{id, titulo, assunto}]; todas as palavras precisam aparecer; quem casa no título vem primeiro */
  const busca = (itens, q) => {
    const ps = plano(q).split(' ').filter(Boolean);
    if (!ps.length) return [];
    const tem = t => ps.every(p => t.includes(p));
    const nota = i => tem(plano(i.titulo)) ? 0 : tem(plano(i.titulo + ' ' + i.assunto)) ? 1 : 2;
    return itens.map(i => [nota(i), i]).filter(x => x[0] < 2).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  };
  if (typeof module !== 'undefined') { module.exports = {busca}; return; }

  let itens, termo = '';
  const pinta = () => {
    const alvo = document.querySelector('#panelView .dashrow');
    if (!alvo || $('buscaCard')) return;
    itens = itens || ITEMS.map(i => ({id: i.id, titulo: i.title, onde: `${i.track.title} · Fase ${PHASE_OF[i.track.id].n}`,
      assunto: [i.track.title, i.theory, i.q, i.challenge].join(' ')}));
    const el = document.createElement('div');
    el.id = 'buscaCard'; el.className = 'card'; el.style.marginBottom = '16px';
    el.innerHTML = `<label class="cardt" for="buscaQ" style="display:block">Buscar por assunto</label>
      <input id="buscaQ" type="search" placeholder="Ex.: join, data, subtotal" autocomplete="off" style="width:100%;box-sizing:border-box;font:16px var(--sans);padding:10px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:inherit">
      <div id="buscaR" aria-live="polite"></div>`;
    const campo = el.querySelector('input'), saida = el.querySelector('#buscaR');
    const mostra = () => {
      termo = campo.value;
      const r = busca(itens, termo);
      saida.innerHTML = !termo.trim() ? '' : !r.length ? '<p class="hint">Nada encontrado.</p>'
        : `<p class="hint">${r.length > 20 ? `20 de ${r.length}: escreva mais para filtrar` : `${r.length} encontrado(s)`}</p><div style="display:flex;flex-direction:column;gap:8px">` +
          r.slice(0, 20).map(i => `<button class="b" data-id="${i.id}" style="display:block;white-space:normal;height:auto;text-align:left;border-radius:14px">${esc(i.titulo)}<br><span class="hint">${esc(i.onde)}</span></button>`).join('') + '</div>';
    };
    campo.value = termo; campo.oninput = mostra; mostra();
    saida.onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.id); };
    alvo.before(el);
  };
  new MutationObserver(pinta).observe($('panelView'), {childList: true});
  pinta();
})();
