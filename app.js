'use strict';
/* SQL Quest — motor da aplicação (roda 100% no navegador; sem Python/Node). */

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const ITEMS = [];
TRACKS.forEach(t => t.items.forEach(it => { it.track = t; ITEMS.push(it); }));
const PROJECT = TRACKS.find(t => t.id === 'proj');
const MAX_ROWS = 1000;
const EXAM_N = 20, EXAM_PASS = 65;   // sem limite de tempo; endAt/duração só seguem gravados por compatibilidade (EXAM_MIN)
const EXAM_MIN = 30;

let SQLJS, cm, cur, exam = null;
const hintsShown = {}, openTracks = new Set();
/* sair do simulado por qualquer caminho (roadmap, lab, menu, lição) */
const stopExam = () => { exam = null; };
let state = {completed: [], current: ITEMS[0].id, project: {}, exams: [], stats: {}};
/* progresso por usuário: o convidado mantém a chave original; quem tem conta usa 'sqlquest2:<id>' */
const STATE_KEY = 'sqlquest2' + (Auth.isGuest() ? '' : ':' + Auth.current().id);
try { Object.assign(state, JSON.parse(localStorage.getItem(STATE_KEY) || '{}')); } catch (e) {}
state.stats = Object.assign({attempts: {}, first: {}, days: {}, sawSol: {}}, state.stats || {});
/* rascunhos do editor, por usuário como o progresso */
const DRAFTS_KEY = STATE_KEY.replace('sqlquest2', 'sqlquest2_drafts');
const drafts = (() => { try { return JSON.parse(localStorage.getItem(DRAFTS_KEY)) || {}; } catch (e) { return {}; } })();
/* conta do Firebase (id 'fb_<uid>'): o progresso também vai para a nuvem (cloud.js) */
const CLOUD_UID = Auth.current().id.startsWith('fb_') ? Auth.current().id.slice(3) : null;
const saveDrafts = () => { try { localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts)); } catch (e) {} if (CLOUD_UID) Cloud.push(CLOUD_UID, state, drafts); };
const keepDraft = () => { if (cur && cm && cur.kind !== 'quiz' && cur.kind !== 'export') { if (cm.isClean()) return; drafts[cur.id] = cm.getValue(); cm.markClean(); saveDrafts(); } };  // só o que foi editado conta como mais novo
addEventListener('beforeunload', keepDraft);
/* retomada: exercício e card onde o aluno parou, em chave própria (fora do state, que a nuvem sobrescreve) */
const POS_KEY = STATE_KEY.replace('sqlquest2', 'sqlquest2_pos');
let pos = (() => { try { return JSON.parse(localStorage.getItem(POS_KEY)) || {}; } catch (e) { return {}; } })();
const savePos = (id, c) => { pos = {id, c}; try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); } catch (e) {} };
const posId = () => ITEMS.some(i => i.id === pos.id) ? pos.id : ITEMS.some(i => i.id === state.current) ? state.current : ITEMS[0].id;
if (!ITEMS.some(i => i.id === state.current)) state.current = ITEMS[0].id;
const attempt = id => { state.stats.attempts[id] = (state.stats.attempts[id] || 0) + 1; };
const save = () => { try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {} if (CLOUD_UID) Cloud.push(CLOUD_UID, state, drafts); };
/* tela atual para o F5: sessionStorage vale só nesta aba (duas abas não se misturam) */
const setView = v => { try { sessionStorage.setItem('sqlquest-view', JSON.stringify(v)); } catch (e) {} };
const getView = () => { try { return JSON.parse(sessionStorage.getItem('sqlquest-view')) || {}; } catch (e) { return {}; } };
/* progresso que só existe neste navegador: convidado e logins sem nuvem (g_ = Google antes do Firebase; perfis de e-mail podem ser de outra pessoa) */
const localOnlyKeys = p => [p, ...Object.keys(localStorage).filter(k => k.startsWith(p + ':g_'))];
/* junta nuvem + local da conta + local sem nuvem; tenta de novo ao voltar a conexão ou a aba */
const syncCloud = () => {
  if (!CLOUD_UID) return;
  const read = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const item = cur, text = cm?.getValue(), draft = item && drafts[item.id];
  const local = (p, merge) => localOnlyKeys(p).reduce((all, k) => merge(all, read(k)), {});
  Cloud.pull(CLOUD_UID, state, drafts, {state: local('sqlquest2', mergeState), drafts: local('sqlquest2_drafts', mergeProgress)})
    .then(changed => {
      /* editor intocado recebe o rascunho da nuvem; senão o keepDraft gravaria o antigo por cima */
      if (item && cur === item && cm.getValue() === text && drafts[item.id] !== draft) { cm.setValue(drafts[item.id]); cm.markClean(); }
      save();
      if (!changed) return;
      saveDrafts(); renderNav(); if (cur) setBadge();
      if (!exam && $('roadmapBtn').classList.contains('on')) renderDash();
    })
    .catch(() => {});  // o aviso na tela vem de Cloud.onStatus
};
addEventListener('online', syncCloud);
document.addEventListener('visibilitychange', () => document.hidden ? keepDraft() : syncCloud());  // guarda o digitado ao sair; traz a outra máquina ao voltar
// Painel flutuante "Amostra" (esquema + dados). Delegação no documento: o botão é estático e o painel sobrevive às trocas de lição.
const setAmostra = open => {
  const p = document.getElementById('amostraPanel'), b = document.getElementById('amostra');
  if (!p || !b) return;
  const hadFocus = p.contains(document.activeElement);       // foco estava dentro do painel?
  p.classList.toggle('hidden', !open); b.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('modal-open', open);         // trava a rolagem da página ao fundo
  if (open) document.getElementById('amostraClose').focus();  // leva o foco para dentro da janela
  if (open) p.querySelectorAll('#sample .res').forEach(r => r.previousElementSibling.classList.toggle('rola', r.scrollWidth > r.clientWidth + 1));
  else if (hadFocus) b.focus();                               // devolve o foco ao botão ao fechar
};
document.addEventListener('click', e => {
  const p = document.getElementById('amostraPanel'); if (!p) return;
  if (e.target.closest('#amostra')) return setAmostra(p.classList.contains('hidden'));
  // fecha no botão Fechar ou ao clicar no fundo escurecido (o próprio #amostraPanel é o fundo)
  if (e.target.closest('#amostraClose') || e.target === p) setAmostra(false);
});
document.addEventListener('keydown', e => {
  const p = document.getElementById('amostraPanel'); if (!p || p.classList.contains('hidden')) return;
  if (e.key === 'Escape') return setAmostra(false);
  if (e.key !== 'Tab') return;                                 // mantém o Tab dentro da janela
  const f = [...p.querySelectorAll('button')], first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
const isDone = id => state.completed.includes(id);

/* ───────── Sandbox SQLite (recriado a cada execução) ───────── */
function newDb(seed) {
  /* o banco grande é montado uma vez; depois cada execução parte de uma cópia */
  if (seed && seed === SEEDS.grande && !newDb.grande) { const d = new SQLJS.Database(); d.exec(seed); newDb.grande = d.export(); d.close(); }
  const pronto = seed && seed === SEEDS.grande;
  const db = new SQLJS.Database(pronto ? newDb.grande.slice() : undefined);
  db.exec('PRAGMA foreign_keys = ON;');
  if (seed && !pronto) db.exec(seed);
  return db;
}

/* who: 'user' = estado do aluno | 'sol' = estado do gabarito */
function buildDb(item, who) {
  if (!item.project) return newDb(SEEDS[item.dataset || 'vazio']);
  const db = newDb('');
  const idx = PROJECT.items.indexOf(item);
  for (let i = 0; i < idx; i++) {
    const s = PROJECT.items[i];
    if (s.kind !== 'script') continue;
    const sql = who === 'sol' ? s.solution : state.project[s.id];
    if (sql) stepExec(db, s, sql);
  }
  return db;
}

/* roda o SQL salvo de uma etapa do projeto; se falhar, diz ao aluno qual etapa refazer */
function stepExec(db, s, sql) {
  try { db.exec(sql); } catch (e) { db.close(); throw new Error(`A etapa ${PROJECT.items.indexOf(s) + 1} (${s.title}) falhou ao ser refeita: ${e.message || e}. Abra essa etapa e execute-a de novo.`); }
}

function runOn(db, sql) {
  const t0 = performance.now();
  try {
    const st = db.prepare(sql), columns = st.getColumnNames(), rows = [];
    while (st.step()) { rows.push(st.get()); if (rows.length > MAX_ROWS) break; }
    st.free();
    return {ok: true, columns, rows: rows.slice(0, MAX_ROWS), truncated: rows.length > MAX_ROWS, ms: performance.now() - t0};
  } catch (e) { return {ok: false, error: String(e.message || e)}; }
}

const FORBID = /\b(attach|detach|pragma|vacuum|load_extension|reindex)\b/i;
const cleanSql = s => (s || '').trim().replace(/;+\s*$/, '').trim();
/* só para as checagens: tira comentários e o conteúdo de textos e nomes entre aspas, numa passada só ('a--b' não é comentário) */
const semComentario = s => (s || '').replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"|`[^`]*`|\[[^\]]*\]|--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/g, m => m[0] === '-' || m[0] === '/' ? ' ' : "''").trim();
const semTexto = s => semComentario(s).replace(/;[\s;]*$/, '');
const EXPLICA = /^explain\s+query\s+plan\s+/i;
function guardQuery(sql, plano) {
  sql = semTexto(sql);
  if (plano) sql = sql.replace(EXPLICA, '');
  if (!sql) return 'Escreva uma consulta antes de executar.';
  if (sql.includes(';')) return "Execute apenas uma instrução por vez (remova o ';' extra).";
  if (!/^(select|with)\b/i.test(sql)) return 'Neste exercício só são permitidas consultas SELECT.';
  if (FORBID.test(sql)) return 'Comando não permitido neste sandbox.';
  return null;
}
function guardScript(sql) {
  if (!semTexto(sql)) return 'Escreva o seu script antes de executar.';
  if (FORBID.test(semTexto(sql))) return 'Comando não permitido neste sandbox (PRAGMA/ATTACH/VACUUM).';
  return null;
}

/* ───────── Validador ───────── */
const norm = v => typeof v === 'number' ? Math.round(v * 100) / 100 : typeof v === 'string' ? v.trim() : v;
const key = r => JSON.stringify(r.map(norm));
function validate(user, exp, ordered) {
  if (user.columns.length !== exp.columns.length)
    return {pass: false, msg: `Número de colunas diferente: você retornou ${user.columns.length}, o esperado é ${exp.columns.length}.`, hint: 'Revise a lista de colunas no SELECT.'};
  if (user.columns.map(c => c.toLowerCase()).join() !== exp.columns.map(c => c.toLowerCase()).join())
    return {pass: false, msg: `Os nomes/ordem das colunas não batem com o esperado: ${exp.columns.join(', ')}.`, hint: 'Use alias (AS) para nomear colunas calculadas.'};
  if (user.rows.length !== exp.rows.length)
    return {pass: false, msg: `Quantidade de linhas incorreta: ${user.rows.length} (esperado ${exp.rows.length}).`,
      hint: `Você retornou ${user.rows.length > exp.rows.length ? 'mais' : 'menos'} linhas do que o necessário. Confira o WHERE/JOIN/GROUP BY (ou os dados inseridos/alterados).`};
  const u = user.rows.map(key), e = exp.rows.map(key);
  const sortedSame = [...u].sort().join('|') === [...e].sort().join('|');
  const same = ordered ? u.join('|') === e.join('|') : sortedSame;
  if (same) return {pass: true, msg: 'Resultado idêntico ao gabarito. Muito bem!'};
  return {pass: false, msg: 'O número de linhas está certo, mas os valores diferem do esperado.',
    hint: ordered && sortedSame ? 'O conteúdo está certo. Revise a ordenação (ORDER BY).' : 'Compare os valores da sua tabela com o enunciado.'};
}

/* ───────── Navegação ───────── */
function locked(item) {
  if (!item.project || item.kind === 'export') return false;
  const i = PROJECT.items.indexOf(item);
  return i > 0 && !isDone(PROJECT.items[i - 1].id);
}
/* os exercícios (A/B) de uma lição aparecem juntos; o progresso continua por id de exercício */
const lessonParts = it => it.lesson === undefined ? [it] : it.track.items.filter(x => x.lesson === it.lesson);
const kindIcon = it => ic(it.kind === 'quiz' ? 'help' : it.kind === 'export' ? 'package' : 'code', 14);

function renderNav() {
  const total = ITEMS.length, done = ITEMS.filter(i => isDone(i.id)).length;
  $('barfill').style.transform = `scaleX(${done / total})`;
  $('pc').textContent = `${done}/${total} itens · ${Math.round(done / total * 100)}%`;
  const trackHtml = t => {
    const d = t.items.filter(i => isDone(i.id)).length;
    const open = openTracks.has(t.id) || (cur && cur.track === t);
    return `<details class="trk" data-t="${t.id}" ${open ? 'open' : ''}><summary><span title="${esc(t.title)}">${icoOf(t.icon)}<span class="tx">${esc(t.title)}</span></span><span class="n">${d}/${t.items.length}</span></summary>` +
      t.items.filter(i => lessonParts(i)[0] === i).map(i => { const ps = lessonParts(i), to = ps.find(p => p.id === pos.id) || ps.find(p => !isDone(p.id)) || i; return `<button class="nav ${ps.includes(cur) ? 'on' : ''} ${locked(i) ? 'lock' : ''}" data-id="${to.id}" title="${esc(i.title)}">${ps.every(p => isDone(p.id)) ? ic('check-circle', 14) : locked(i) ? ic('lock', 14) : kindIcon(i)}<span class="tx">${esc(i.title)}</span></button>`; }).join('') + '</details>';
  };
  $('nav').innerHTML = PHASES.map(p => {
    const items = phaseItems(p), d = items.filter(i => isDone(i.id)).length;
    const open = openTracks.has(p.id) || (cur && PHASE_OF[cur.track.id] === p);
    const inner = p.lanes ? p.lanes.map(l => `<div class="lane-t">${l.icon} ${esc(l.title)}</div>` + l.tracks.map(trackHtml).join('')).join('') : p.tracks.map(trackHtml).join('');
    return `<details class="ph" data-t="${p.id}" ${open ? 'open' : ''}><summary><span class="phn">${d === items.length ? ic('check', 13) : p.n}</span><span class="pht">${icoOf(p.icon)}<span class="tx">${esc(p.short || p.title)}</span></span><span class="n">${d}/${items.length}</span></summary>
      <div class="bar sm"><i style="width:${Math.round(d / items.length * 100)}%"></i></div>${inner}</details>`;
  }).join('');
  $('railPh').innerHTML = PHASES.map(p => `<button class="rp ${cur && PHASE_OF[cur.track.id] === p ? 'on' : ''}" data-t="${p.id}" title="Fase ${p.n}: ${esc(p.title)}" aria-label="Fase ${p.n}: ${esc(p.title)}">${p.n}</button>`).join('');
  $('nav').querySelectorAll('button').forEach(b => b.onclick = () => go(b.dataset.id));
  $('nav').querySelectorAll('details').forEach(d => d.ontoggle = e => { if (e.target !== d) return; d.open ? openTracks.add(d.dataset.t) : openTracks.delete(d.dataset.t); });
}

/* celular (<=700px): barra inferior; data-tab = home|sim|ex|exlist|cfg (exlist e cfg são a barra lateral em tela cheia). No PC só grava o atributo */
let contentTab = 'home', exScroll = 0, heldExam = null;
function setTab(t) {
  if (t === 'home' || t === 'sim' || t === 'ex') contentTab = t;
  document.body.dataset.tab = t;
  if (t !== 'ex' && mobile() && !vmin) setVideoMin(true);
  const nt = $('navTab'); if (nt) { const o = t === 'exlist'; nt.textContent = o ? '‹' : '›'; nt.setAttribute('aria-label', o ? 'Recolher barra lateral' : 'Abrir barra lateral'); }
  document.querySelectorAll('#tabbar button').forEach(b => { const on = b.dataset.t === (t === 'exlist' ? 'ex' : t); b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
}
function showLesson() { setTab('ex'); setTimeout(() => fitSoon(), 0); $('roadmapBtn').classList.remove('on'); $('lessonView').classList.remove('hidden'); $('panelView').classList.add('hidden'); }
function showPanel(html) { pauseVideo(); setTab(exam ? 'sim' : 'home'); $('roadmapBtn').classList.toggle('on', !!(html && html.includes('class="kpis"'))); $('lessonView').classList.add('hidden'); $('panelView').classList.remove('hidden'); if (html !== undefined) $('panelView').innerHTML = html; window.scrollTo(0, 0); }

function tableHtml(cols, rows) {
  return `<div class="res"><table><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>` +
    rows.map(r => '<tr>' + r.map(v => v === null ? '<td class="n">NULL</td>' : `<td>${esc(v)}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>';
}

const SAMPLE_MAX = 100;  // os bancos dos exercícios têm no máximo 15 linhas; o limite é só para dados criados pelo aluno
function renderSchema(item) {
  let tables = item.tables && item.tables.length ? item.tables : (item.track.tables || []);
  let schemaHtml = '', sampleHtml = '', found = 0;
  try {
    const db = buildDb(item, 'user');
    /* também as que o enunciado ou o gabarito usam e a lista do exercício esqueceu */
    const texto = [item.challenge, item.solution, item.check].join(' ');
    const citadas = (db.exec("SELECT name FROM sqlite_master WHERE type IN ('table','view')")[0]?.values || []).flat()
      .filter(n => new RegExp('(?<![\\w])' + n + '(?![\\w])', 'i').test(texto));
    for (const t of new Set([...tables, ...citadas])) {
      const info = db.exec(`PRAGMA table_info(${t})`)[0];
      if (!info) continue;
      found++;
      const fks = {};
      (db.exec(`PRAGMA foreign_key_list(${t})`)[0]?.values || []).forEach(r => fks[r[3]] = r[2] + '.' + r[4]);
      schemaHtml += `<div class="tbl"><h4>${esc(t)}</h4>` + info.values.map(c =>
        `<div class="c"><span>${esc(c[1])}${c[5] ? ` <span class="pk">${ic('key', 12)}</span>` : ''}${fks[c[1]] ? ` <span class="fk">${ic('arrow-right', 12)} ${esc(fks[c[1]])}</span>` : ''}</span><span class="t">${esc(c[2])}</span></div>`).join('') + '</div>';
      const total = db.exec(`SELECT COUNT(*) FROM ${t}`)[0].values[0][0];
      const s = db.exec(`SELECT * FROM ${t} LIMIT ${SAMPLE_MAX}`)[0];
      const quanto = total > SAMPLE_MAX ? `parte: ${SAMPLE_MAX} de ${total} linhas` : total === 1 ? '1 linha' : total ? `todas as ${total} linhas` : 'vazia';
      sampleHtml += `<p class="hint">${esc(t)} · ${quanto}${s ? `<span class="lado"> · ${s.columns.length} colunas, role para o lado</span>` : ''}</p>` + (s ? tableHtml(s.columns, s.values) : '');
    }
    db.close();
  } catch (e) { /* esquema indisponível */ }
  if (!found) { schemaHtml = '<p class="hint">As tabelas ainda não existem — você vai criá-las nesta etapa.</p>'; sampleHtml = '<p class="hint">Sem dados.</p>'; }
  $('schema').innerHTML = schemaHtml; $('sample').innerHTML = sampleHtml;
}

function go(id, card = 'c1') {
  keepDraft(); stopExam();
  showLesson();
  savePos(id, card);
  if (state.current !== id) { state.current = id; save(); }  // reabrir no F5 não marca o local como mais novo que a nuvem
  setView({v: 'aula', id}); cur = ITEMS.find(i => i.id === id);
  setPassed(false);
  const i = ITEMS.indexOf(cur);
  const ph = PHASE_OF[cur.track.id];
  $('trk').innerHTML = `<a href="#" id="toMap">Roadmap</a> › Fase ${ph.n} · ${esc(ph.title)} › ${esc(cur.track.title)}`;
  $('toMap').onclick = e => { e.preventDefault(); renderDash(); };
  $('title').textContent = cur.title;
  setBadge();
  /* conceito: teoria do exercício; nos domínios da certificação, a revisão do domínio fica recolhida */
  let th = cur.theory || '';
  if (!th && cur.track.group === 'Certificação' && cur.track.intro)
    th = `<details class="s"><summary>Revisão do domínio${cur.track.note ? ' e diferenças Oracle × SQLite' : ''}</summary>${cur.track.intro}${cur.track.note ? `<div class="note">${cur.track.note}</div>` : ''}</details>`;
  $('theory').innerHTML = th; $('thead').classList.toggle('hidden', !th);
  $('challenge').innerHTML = cur.kind === 'quiz' ? 'Escolha a alternativa correta.' : cur.challenge;
  renderSchema(cur);
  renderLearn();
  renderLessonLab(cur);
  document.querySelector('.grid').classList.toggle('one', cur.track.group === 'Treino extra' && !$('lessonLab').innerHTML);  // treino sem lab: uma coluna no computador
  $('hints').innerHTML = ''; $('solbox').innerHTML = ''; $('out').innerHTML = ''; hintsShown[id] = 0;
  $('c2').classList.toggle('empty', !$('lessonLab').innerHTML && !$('explain').innerHTML);  // sem lab nem passo a passo: card/aba somem no celular
  $('ctopic').textContent = cur.title;
  setCard(card === 'c2' && $('c2').classList.contains('empty') ? 'c1' : card);
  const isCode = cur.kind === 'query' || cur.kind === 'script';
  $('codeBlock').classList.toggle('hidden', !isCode);
  $('quiz').classList.toggle('hidden', cur.kind !== 'quiz');
  $('exportBox').classList.toggle('hidden', cur.kind !== 'export');
  const lk = locked(cur);
  $('lockmsg').classList.toggle('hidden', !lk);
  $('run').disabled = lk;
  if (isCode) {
    cm.setValue(drafts[id] ?? (state.project[id] && cur.project ? state.project[id] : cur.starter || '')); cm.clearHistory(); cm.markClean();
    setTimeout(() => cm.refresh(), 0);
  }
  if (cur.kind === 'quiz') renderQuiz();
  if (cur.kind === 'export') renderExport();
  $('prev').disabled = i === 0; $('next').disabled = i === ITEMS.length - 1;
    renderNav(); window.scrollTo(0, 0); fitCards();
}

/* Celular: abas dos 3 cards (scroll-snap em .grid); no computador .ctabs fica oculto */
function setCard(c, smooth) {
  const g = document.querySelector('.grid'), el = $(c);
  if (el.offsetParent && g.scrollWidth > g.clientWidth) g.scrollTo({left: el.offsetLeft - g.offsetLeft + (el.offsetWidth - g.clientWidth) / 2, behavior: smooth ? 'smooth' : 'auto'});
  syncTabs(c);
}
function syncTabs(c) { if (cur && pos.id === cur.id && pos.c !== c) savePos(cur.id, c); ['c1', 'c2', 'c3'].forEach(k => $(k).classList.toggle('act', k === c)); $('ctabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.c === c)); }
$('ctabs').onclick = e => { const b = e.target.closest('button'); if (b) setCard(b.dataset.c, true); };
document.querySelector('.grid').addEventListener('scroll', () => {
  const g = document.querySelector('.grid'), cs = ['c1', 'c2', 'c3'].filter(c => $(c).offsetParent);
  syncTabs(cs.reduce((m, c) => { const d = k => Math.abs($(k).offsetLeft - g.offsetLeft + $(k).offsetWidth / 2 - g.scrollLeft - g.clientWidth / 2); return d(c) < d(m) ? c : m; }, cs[0] || 'c1'));
}, {passive: true});
/* Celular: toque num card vizinho o traz para o centro */
document.querySelector('.grid').addEventListener('click', e => { const c = e.target.closest('.cd'); if (c && matchMedia('(max-width:700px)').matches && !c.classList.contains('act')) { e.preventDefault(); e.stopPropagation(); setCard(c.id, true); } }, true);

/* Celular: sem rolagem nos cards; o conteúdo que não cabe encolhe (--z, até 45%) e é refeito quando o card muda */
const mobile = () => matchMedia('(max-width:700px)').matches;
let fitting = false;
/* altura útil real: do fim do cabeçalho até a barra de abas (e o player minimizado). Cabe sem cortar: fonte até 64%, depois margens/alturas menores (.tight/.tight2), por último fonte até 45% */
function fitCards() {
  const g = document.querySelector('.grid'), cds = [...document.querySelectorAll('.cd')];
  if (!mobile()) { if (g.style.height) { g.style.height = g.style.minHeight = ''; cds.forEach(c => { c.style.maxHeight = ''; c.style.removeProperty('--z'); c.classList.remove('tight', 'tight2'); }); } return; }
  if (fitting || !g.offsetParent) return;
  fitting = true;
  const vf = $('vfloat'), vt = !vf.classList.contains('hidden') && vf.classList.contains('min') ? vf.getBoundingClientRect().top : 1e9;
  const gh = Math.floor(Math.min($('tabbar').getBoundingClientRect().top, vt) - 8 - g.getBoundingClientRect().top);
  g.style.height = g.style.minHeight = gh + 'px';
  const vis = cds.filter(c => c.offsetParent), over = c => c.scrollHeight - c.clientHeight > 1;
  const fit = c => {
    c.style.removeProperty('--z'); c.classList.remove('tight', 'tight2');
    if (c.querySelector('#outros details[open]')) return;  // quatro blocos de código: o card rola em vez de encolher a letra
    for (const t of ['', 'tight', 'tight2']) { if (t) c.classList.add(t); for (let z = 1; z >= .64; z = Math.round((z - .03) * 100) / 100) { c.style.setProperty('--z', z); if (!over(c)) return; } }
    for (let z = .6; z >= .45 && over(c); z = Math.round((z - .03) * 100) / 100) c.style.setProperty('--z', z);
  };
  vis.forEach(c => { c.style.maxHeight = gh + 'px'; });
  vis.forEach(fit);
  for (let k = 0; k < 3 && vis.some(over); k++) vis.filter(over).forEach(fit);   // a altura da linha segue o card mais alto: refaz quem ficou apertado
  if (cm) cm.refresh();
  fitObs.takeRecords(); fitting = false;
}
let fitT; const fitSoon = () => { cancelAnimationFrame(fitT); fitT = requestAnimationFrame(fitCards); };
const fitObs = new MutationObserver(fitSoon);
['c1', 'c2', 'c3'].forEach(c => fitObs.observe($(c), {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['open']}));
/* celular: abrir uma seção (explicação ou lab) fecha a outra, senão as duas juntas não cabem no card */
document.querySelector('.grid').addEventListener('toggle', e => { const t = e.target; if (mobile() && t.open) t.closest('.cd').querySelectorAll('details[open]').forEach(d => { if (d !== t && !d.contains(t) && !t.contains(d)) d.open = false; }); }, true);
addEventListener('resize', fitSoon); if (window.visualViewport) visualViewport.addEventListener('resize', fitSoon);
/* Celular: swipe vertical = exercício anterior/próximo; horizontal = card anterior/próximo (só se começou na área dos cards). Eixo travado nos primeiros 10px */
(() => {
  let g = null;
  const lv = $('lessonView');
  lv.addEventListener('pointerdown', e => {
    if (!mobile() || e.pointerType === 'mouse' || e.target.closest('.pop-backdrop')) return;
    g = {x: e.clientX, y: e.clientY, id: e.pointerId, ax: null, inGrid: !!e.target.closest('.grid')};
  });
  lv.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id || g.ax) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 10) g.ax = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
  });
  const end = e => {
    const s = g; g = null;
    if (!s || e.pointerId !== s.id || e.type === 'pointercancel' || !s.ax) return;
    const d = s.ax === 'x' ? e.clientX - s.x : e.clientY - s.y;
    if (Math.abs(d) < 40) return;
    if (s.ax === 'y') {
      const i = ITEMS.indexOf(cur) + (d < 0 ? 1 : -1);
      if (cur && ITEMS[i]) go(ITEMS[i].id, ['c1', 'c2', 'c3'].find(c => $(c).classList.contains('act')));
    } else if (s.inGrid) {
      const cs = ['c1', 'c2', 'c3'].filter(c => $(c).offsetParent), i = cs.findIndex(c => $(c).classList.contains('act')) + (d < 0 ? 1 : -1);
      if (cs[i]) setCard(cs[i], true);
    }
  };
  lv.addEventListener('pointerup', end); lv.addEventListener('pointercancel', end);
})();

/* Explicação detalhada (recolhida) + player flutuante do vídeo narrado */
function renderLearn() {
  const ex = EXPLAIN[cur.id] || cur.how;
  $('explain').innerHTML = ex ? `<details class="ex"><summary>${ic('brain', 18)} Explicação passo a passo</summary>${ex}</details>` : '';
  renderVideo(LOCAL_VIDEO[cur.id]);
  renderOutros();
}
/* A4: mostra a solução, por isso o conteúdo só abre depois de resolver ou de ver a solução */
function renderOutros() {
  const item = cur, x = OUTROS[item.id];
  $('outros').innerHTML = x ? `<details class="ex"><summary>E nos outros bancos?</summary><div></div></details>` : '';
  if (x) $('outros').firstChild.ontoggle = e => {
    e.target.lastChild.innerHTML = isDone(item.id) || state.stats.sawSol[item.id]
      ? `<p>${x.nota}</p><p>O site executa SQLite; isto é só comparação.</p>` + Object.entries(x.sql).map(([banco, sql]) => `<p><b>${banco}</b> · ${banco === 'MySQL' ? 'testado no MySQL 8.4' : 'não testado'}</p><div class="sol">${esc(sql)}</div>`).join('')
      : '<p>Esta comparação mostra a resposta. Resolva o exercício (ou use "Ver solução") e abra de novo.</p>';
  };
}

const VMIN_KEY = 'sqlquest-vmin';
let vmin = (() => { let s = null; try { s = localStorage.getItem(VMIN_KEY); } catch (e) {} return s === null ? matchMedia('(max-width:1699px)').matches : s === '1'; })();  // abaixo de 1700px o player aberto cobriria o editor
function pauseVideo() { $('vbody').querySelector('video')?.pause(); }
function setVideoMin(min) {
  vmin = min;
  if (min && !document.pictureInPictureElement) pauseVideo();
  $('vfloat').classList.toggle('min', min);
  $('vmin').textContent = min ? 'Expandir' : mobile() ? 'Voltar ao exercício' : 'Minimizar';
  $('vmin').setAttribute('aria-expanded', !min);
  if (cm) cm.refresh();
}
function renderVideo(v) {
  pauseVideo();
  $('vfloat').classList.toggle('hidden', !v);
  $('vbody').innerHTML = v ? `<video controls playsinline preload="metadata" src="${v[0]}" aria-label="Vídeo: ${esc(v[1])}"></video>` : '';
  $('vtitle').textContent = v ? `Vídeo: ${v[1]}` : '';
  if (v) $('vbody').firstChild.onerror = () => { $('vfloat').classList.add('hidden'); };
  setVideoMin(mobile() || vmin);  // no celular o player aberto cobre a tela: a lição sempre abre com ele fechado
}
const VW_KEY = 'sqlquest-vw';
function setVideoWidth(w) { document.body.style.setProperty('--vpw', w + 'px'); }
function saveVideoWidth() {
  const w = $('vfloat').offsetWidth;  // já com os limites do CSS
  setVideoWidth(w); try { localStorage.setItem(VW_KEY, w); } catch (e) {}
  if (cm) cm.refresh();
}
try { const w = parseInt(localStorage.getItem(VW_KEY), 10); if (w > 0) setVideoWidth(w); } catch (e) {}
$('vsize').onpointerdown = e => {
  if (e.button) return;
  e.preventDefault();
  const h = e.currentTarget, x = e.clientX, y = e.clientY, w = $('vfloat').offsetWidth;
  h.setPointerCapture(e.pointerId);
  let moved = false;
  h.onpointermove = m => { moved = true; const dx = x - m.clientX, dy = (y - m.clientY) * 16 / 9; setVideoWidth(w + (Math.abs(dx) > Math.abs(dy) ? dx : dy)); };
  h.onlostpointercapture = () => { h.onpointermove = h.onlostpointercapture = null; if (moved) saveVideoWidth(); };  // clique sem arrastar não fixa a largura
};
$('vsize').onkeydown = e => {
  const d = {ArrowLeft: 20, ArrowUp: 20, ArrowRight: -20, ArrowDown: -20}[e.key];
  if (!d) return;
  e.preventDefault();
  setVideoWidth($('vfloat').offsetWidth + d); saveVideoWidth();
};
/* posição do player: distância até a direita/embaixo (o canto do redimensionar continua livre), sempre presa na janela */
const VPOS_KEY = 'sqlquest-vpos';
let vpos = null;
try { const p = JSON.parse(localStorage.getItem(VPOS_KEY)); if (p && isFinite(p.r) && isFinite(p.b)) vpos = p; } catch (e) {}
function placeVideo() {
  const f = $('vfloat'), d = document.documentElement;
  if (!vpos || !f.offsetWidth) return;
  const fit = (v, max) => Math.max(0, Math.min(v, max)) + 'px';
  f.style.setProperty('--vr', fit(vpos.r, d.clientWidth - f.offsetWidth));
  f.style.setProperty('--vb', fit(vpos.b, d.clientHeight - f.offsetHeight));
}
function videoPos() {
  const r = $('vfloat').getBoundingClientRect(), d = document.documentElement;
  return {r: d.clientWidth - r.right, b: d.clientHeight - r.bottom};
}
function moveVideo(r, b) { vpos = {r, b}; placeVideo(); vpos = videoPos(); }
function saveVideoPos() { try { localStorage.setItem(VPOS_KEY, JSON.stringify(vpos)); } catch (e) {} }
new ResizeObserver(placeVideo).observe($('vfloat'));  // aparecer, minimizar, expandir, redimensionar
addEventListener('resize', placeVideo);
document.querySelector('.vhead').onpointerdown = e => {
  if (e.button || e.target.closest('button:not(#vmove)')) return;
  e.preventDefault();
  const h = e.currentTarget, x = e.clientX, y = e.clientY, p = videoPos();
  h.setPointerCapture(e.pointerId);
  let moved = false;
  h.onpointermove = m => { moved = true; moveVideo(p.r + x - m.clientX, p.b + y - m.clientY); };
  h.onlostpointercapture = () => { h.onpointermove = h.onlostpointercapture = null; if (moved) saveVideoPos(); };
};
$('vmove').onkeydown = e => {
  const d = {ArrowLeft: [20, 0], ArrowRight: [-20, 0], ArrowUp: [0, 20], ArrowDown: [0, -20]}[e.key];
  if (!d) return;
  e.preventDefault();
  const p = videoPos();
  moveVideo(p.r + d[0], p.b + d[1]); saveVideoPos();
};
$('vpip').classList.toggle('hidden', !document.pictureInPictureEnabled);
$('vpip').onclick = () => {
  const v = $('vbody').querySelector('video');
  if (document.pictureInPictureElement) document.exitPictureInPicture().catch(() => {});
  else v?.requestPictureInPicture().catch(() => toast('Não foi possível abrir o Picture-in-Picture. Espere o vídeo carregar e tente de novo.'));
};
$('vmin').onclick = () => { setVideoMin(!vmin); if (!mobile()) try { localStorage.setItem(VMIN_KEY, vmin ? '1' : '0'); } catch (e) {} };
$('vfull').onclick = () => {
  const v = $('vbody').querySelector('video');
  if (v?.requestFullscreen) v.requestFullscreen().then(() => screen.orientation?.lock?.('landscape')).catch(() => {});  // unlock é automático ao sair
  else v?.webkitEnterFullscreen?.();  // iPhone
};

function setBadge() {
  const d = isDone(cur.id), ps = lessonParts(cur);
  $('parts').innerHTML = ps.length < 2 ? '' : ps.map((p, k) => `<button class="lab-chip ${p === cur ? 'on' : ''} ${isDone(p.id) ? 'done' : ''}" data-id="${p.id}" aria-label="Exercício ${k + 1}" aria-pressed="${p === cur}">Exercício ${k + 1}${isDone(p.id) ? ' ' + ic('check', 13) : ''}</button>`).join('');
  $('parts').querySelectorAll('button').forEach(b => b.onclick = () => go(b.dataset.id, 'c3'));
  $('badge').innerHTML = d ? ic('check', 13) + ' Concluído' : 'Em andamento';
  $('badge').className = 'badge' + (d ? ' ok' : '');
}

let toastTimer;
function toast(msg, icon = 'check-circle', ms = 2500) {
  $('toast').innerHTML = ic(icon, 18) + ' ' + esc(msg); $('toast').classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), ms);
}
function complete(item) {
  if (isDone(item.id)) return false;
  state.completed.push(item.id);
  conta('concluiu/' + item.id);
  const day = localISO(new Date());
  state.stats.days[day] = (state.stats.days[day] || 0) + 1;
  state.stats.first[item.id] = (state.stats.attempts[item.id] || 1) === 1 && !state.stats.sawSol[item.id];
  Store.recordCompletion(item.id, state.stats.first[item.id], item.project ? state.project[item.id] : null);
  save(); renderNav();
  if (cur === item) { setBadge(); }
  toast('Concluído');
  return true;
}

/* ───────── Atalho Ctrl+Enter: executa; após acerto, avança ───────── */
const RUN_LABEL = ic('play', 14) + 'Executar e validar <span class="kbs"><kbd>Ctrl</kbd>+<kbd>Enter</kbd></span>';
const NEXT_LABEL = ic('arrow-right', 16) + 'Próximo exercício <span class="kbs"><kbd>Ctrl</kbd>+<kbd>Enter</kbd></span>';
let passedNow = false;
function setPassed(v) {
  passedNow = v;
  $('run').innerHTML = v && cur && ITEMS.indexOf(cur) < ITEMS.length - 1 ? NEXT_LABEL : RUN_LABEL;
  $('run').classList.toggle('p', true);
}
function goNext() { const i = ITEMS.indexOf(cur); if (i < ITEMS.length - 1) go(ITEMS[i + 1].id); }

/* ───────── Resultado paginado ───────── */
function showResult(res, size = 10, page = 1) {
  const pages = Math.max(1, Math.ceil(res.rows.length / size)); page = Math.min(page, pages);
  $('res').innerHTML = tableHtml(res.columns, res.rows.slice((page - 1) * size, page * size));
  $('pginfo').textContent = `${res.rows.length} linha(s) · ${res.columns.length} coluna(s) · página ${page}/${pages}`;
  $('pp').disabled = page <= 1; $('pn').disabled = page >= pages;
  $('pp').onclick = () => showResult(res, size, page - 1); $('pn').onclick = () => showResult(res, size, page + 1);
  $('size').onchange = e => showResult(res, +e.target.value, 1);
}
function showErr(msg) { $('out').innerHTML = `<div class="msg err"><b>${ic('alert', 16)} Erro de SQL</b><pre>${esc(msg)}</pre></div>`; }

function finish(v, user, sql, label) {
  setPassed(v.pass);
  Store.recordAttempt(cur.id, v.pass, sql);
  if (v.pass) {
    if (cur.project) state.project[cur.id] = sql;
    complete(cur); save();
  }
  $('out').innerHTML = `<div class="msg ${v.pass ? 'ok' : 'fail'}">${ic(v.pass ? 'check-circle' : 'search', 18)} <b>${esc(v.msg)}</b>${v.hint ? `<small>${ic('lightbulb', 13)} ${esc(v.hint)}</small>` : ''}</div>` +
    `<div class="pg"><span>${esc(label)}</span><select id="size" title="Linhas por página"><option>5</option><option selected>10</option><option>25</option><option>50</option></select>
     <button class="b sm" id="pp" aria-label="Página anterior">${ic('arrow-left', 14)}</button><button class="b sm" id="pn" aria-label="Próxima página">${ic('arrow-right', 14)}</button><span id="pginfo"></span></div>
     <div id="res"></div>`;
  showResult(user, mobile() ? 5 : 10); if (mobile()) $('size').value = '5';
}

/* ───────── Execução de exercícios ───────── */
let ensaiando = false;
async function execute() {
  if (!cur || locked(cur) || ensaiando) return;
  if (passedNow) return goNext();
  const item = cur, sql = cm.getValue();
  if (!isDone(item.id)) conta('comecou/' + item.id);
  /* ensaio com prazo (prazo.js): consulta sem fim não trava a aba */
  if ((item.kind === 'query' && !guardQuery(sql, item.plano)) || (item.kind === 'script' && !guardScript(sql))) {
    keepDraft(); ensaiando = true; $('run').disabled = true;
    let terminou = true;
    try {
      const db = buildDb(item, 'user'), banco = db.export(); db.close();
      terminou = await terminaNoPrazo({banco, max: MAX_ROWS, sql: item.kind === 'query' ? cleanSql(sql) : sql, check: item.kind === 'script' ? item.check : null});
    } catch (e) { /* banco não montou: o caminho normal mostra o erro */ }
    ensaiando = false; $('run').disabled = locked(cur);
    if (cur !== item) return;
    if (!terminou) return showErr('A consulta passou de 5 segundos e foi interrompida. Confira a condição de parada (WITH RECURSIVE) ou um JOIN sem ON.');
  }
  if (item.plano && item.kind === 'query' && EXPLICA.test(semTexto(sql)) && !guardQuery(sql, true)) return mostraPlano(sql);
  attempt(cur.id);
  try {
    if (cur.kind === 'query') execQuery(sql);
    else if (cur.kind === 'script') execScript(sql);
  } catch (e) { showErr(String(e.message || e)); }  // etapa anterior do projeto que não roda mais
}

function mostraPlano(sql) {
  const db = buildDb(cur, 'user'), res = runOn(db, cleanSql(sql)); db.close();
  if (!res.ok) return showErr(res.error);
  $('out').innerHTML = '<div class="pg"><span>Plano da consulta (execute sem EXPLAIN para corrigir)</span><select id="size" aria-label="Linhas por página"><option selected>10</option></select><button class="b sm" id="pp" aria-label="Página anterior">‹</button><button class="b sm" id="pn" aria-label="Próxima página">›</button><span id="pginfo"></span></div><div id="res"></div>';
  showResult(res, 10);
}

function execQuery(sql) {
  const g = guardQuery(sql); if (g) return showErr(g);
  const dbU = buildDb(cur, 'user'); const user = ordenaLista(runOn(dbU, cleanSql(sql)), cur); dbU.close();
  if (!user.ok) return showErr(user.error);
  const dbE = buildDb(cur, 'sol'); const exp = ordenaLista(runOn(dbE, cur.solution), cur); dbE.close();
  if (!exp.ok) return showErr('Erro interno no gabarito: ' + exp.error);
  let v = validate(user, exp, cur.ordered);
  if (v.pass && falta(cur, semComentario(sql))) v = {pass: false, msg: `O resultado está certo, mas este exercício pede ${falta(cur, semComentario(sql))}.`};
  if (v.pass && cur.plano) {
    const db = buildDb(cur, 'user'), p = runOn(db, 'EXPLAIN QUERY PLAN ' + cleanSql(sql)); db.close();
    if (!planoOk(p, cur)) v = {pass: false, msg: 'O resultado está certo, mas o plano ainda não usa o índice.', hint: 'Rode com EXPLAIN QUERY PLAN na frente e procure SEARCH ... USING INDEX.'};
  }
  if (v.pass) v = testeOculto(() => buildDb(cur, cur.project ? 'sol' : 'user'), cleanSql(sql), cur, (db, q) => ordenaLista(runOn(db, q), cur), validate) || v;  // variantes.js
  finish(v, user, cleanSql(sql), 'Resultado da sua consulta');
}

function execScript(sql) {
  const g = guardScript(sql); if (g) return showErr(g);
  const dbU = buildDb(cur, 'user');
  try { executa(dbU, sql); } catch (e) { dbU.close(); return showErr(String(e.message || e)); }
  const user = runOn(dbU, cur.check); dbU.close();
  if (!user.ok) return showErr('Seu script não criou o que a verificação espera: ' + user.error);
  const dbE = buildDb(cur, 'sol');
  dbE.exec(cur.solution); const exp = runOn(dbE, cur.check); dbE.close();
  if (!exp.ok) return showErr('Erro interno no gabarito: ' + exp.error);
  let v = !cur.plano ? validate(user, exp, true) : planoOk(user, cur) ? {pass: true, msg: 'O plano agora usa o índice. Muito bem!'}
    : {pass: false, msg: 'O plano ainda não usa o índice como o enunciado pede.', hint: 'Veja abaixo o plano da consulta e confira quais colunas estão no índice, e em que ordem.'};
  if (v.pass && falta(cur, semComentario(sql))) v = {pass: false, msg: `O estado final está certo, mas este exercício pede ${falta(cur, semComentario(sql))}.`};
  if (v.pass && cur.mustFail) {
    for (const probe of cur.mustFail) {
      const db = buildDb(cur, 'user'); executa(db, sql);
      let rejected = false;
      try { db.exec(probe); } catch (e) { rejected = true; }
      db.close();
      if (!rejected) { v = {pass: false, msg: 'A estrutura confere, mas as constraints não protegem os dados: um comando inválido foi aceito.', hint: 'Este comando deveria falhar: ' + probe}; break; }
    }
  }
  if (v.pass) for (const probe of cur.mustPass || []) {
    const db = buildDb(cur, 'user'); executa(db, sql);
    let erro = false;
    try { db.exec(probe); } catch (e) { erro = true; }
    db.close();
    if (erro) { v = {pass: false, msg: 'A estrutura confere, mas uma constraint recusou um valor que o enunciado permite.', hint: 'Este comando deveria funcionar: ' + probe}; break; }
  }
  /* projeto: o banco oculto usa as etapas do gabarito, porque as tabelas do aluno podem ter outra ordem de colunas */
  if (v.pass) v = testeOculto(() => buildDb(cur, cur.project ? 'sol' : 'user'), sql, cur, (db, q) => { executa(db, q); return runOn(db, cur.check); }, validate) || v;
  finish(v, user, sql, 'Estado do banco após o seu script (consulta de verificação)');
}

/* ───────── Quiz ───────── */
function renderQuiz() {
  $('quiz').innerHTML = `<div class="qtext">${cur.q}</div>` +
    shuffle(cur.options.map((_, i) => i)).map(i => `<label class="opt" data-i="${i}"><input type="radio" name="q" value="${i}"><span>${cur.options[i]}</span></label>`).join('') +
    '<div class="row"><button class="b p" id="qans">Responder</button></div><div id="qfb"></div>';
  $('qans').onclick = () => {
    const sel = document.querySelector('input[name=q]:checked');
    if (!sel) { $('qfb').innerHTML = '<div class="hint">Selecione uma alternativa.</div>'; return; }
    attempt(cur.id);
    const pick = +sel.value, ok = pick === cur.answer;
    Store.recordAttempt(cur.id, ok, null);
    document.querySelectorAll('#quiz .opt').forEach(l => { l.classList.remove('right', 'wrong'); if (+l.dataset.i === cur.answer) l.classList.add('right'); else if (+l.dataset.i === pick) l.classList.add('wrong'); });
    $('qfb').innerHTML = `<div class="msg ${ok ? 'ok' : 'fail'}">${ok ? ic('check-circle', 18) + ' <b>Correto!</b>' : ic('search', 18) + ' <b>Não foi dessa vez.</b>'}</div><div class="expl">${cur.explain}</div>`;
    if (ok) complete(cur);
    setPassed(ok);
    if (ok && ITEMS.indexOf(cur) < ITEMS.length - 1) $('qfb').insertAdjacentHTML('beforeend', '<div class="hint">Pressione <kbd>Ctrl</kbd>+<kbd>Enter</kbd> para ir ao próximo exercício.</div>');
  };
  document.querySelectorAll('input[name=q]').forEach(r => r.onchange = () => setPassed(false));
}

/* ───────── Simulado de certificação ───────── */
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function startExam() {
  const pool = ITEMS.filter(i => i.kind === 'quiz' && i.track.group === 'Certificação');
  const picked = shuffle(pool).slice(0, Math.min(EXAM_N, pool.length));
  exam = {qs: picked.map(q => ({q, order: shuffle(q.options.map((_, i) => i))})), i: 0, ans: {}, endAt: Date.now() + EXAM_MIN * 60000, done: false};
  beginExam();
}

function beginExam() {
  renderExam();
}

/* simulado em andamento vai para o F5: ids das questões, ordem embaralhada, respostas e prazo */
const saveExam = () => setView({v: 'simulado', endAt: exam.endAt, i: exam.i, ans: exam.ans, qs: exam.qs.map(x => [x.q.id, x.order])});
function restoreExam(v) {
  if (!Array.isArray(v.qs) || !v.qs.length) return false;
  const qs = v.qs.map(([id, order]) => ({q: ITEMS.find(i => i.id === id), order}));
  if (qs.some(x => !x.q || x.q.kind !== 'quiz' || !Array.isArray(x.order))) return false;
  exam = {qs, i: Math.min(Math.max(+v.i || 0, 0), qs.length - 1), ans: v.ans || {}, endAt: isFinite(v.endAt) ? v.endAt : Date.now() + EXAM_MIN * 60000, done: false};
  beginExam(); return true;
}

function renderExam() {
  if (exam.done) return renderExamResult();
  saveExam();
  const e = exam, q = e.qs[e.i], answered = Object.keys(e.ans).length;
  showPanel(`<header><div><h2>Questão <mark class="mk">${e.i + 1}</mark> de ${e.qs.length}</h2><p class="lede">Simulado · ${e.qs.length} questões · mínimo ${EXAM_PASS}% (referência didática)</p></div></header>
    <div class="qnav">${e.qs.map((_, i) => `<button data-i="${i}" class="${e.ans[i] !== undefined ? 'a' : ''} ${i === e.i ? 'c' : ''}">${i + 1}</button>`).join('')}</div>
    <div class="qtext">${q.q.q}</div><div class="hint">${esc(q.q.track.title)}</div>
    ${q.order.map(oi => `<label class="opt"><input type="radio" name="eq" value="${oi}" ${e.ans[e.i] === oi ? 'checked' : ''}><span>${q.q.options[oi]}</span></label>`).join('')}
    <div class="row" style="margin-top:16px;justify-content:space-between">
      <div class="row"><button class="b" id="eprev" ${e.i === 0 ? 'disabled' : ''}>${ic('arrow-left')}Anterior</button><button class="b" id="enext" ${e.i === e.qs.length - 1 ? 'disabled' : ''}>Próxima${ic('arrow-right')}</button></div>
      <div class="row"><span class="hint" id="acount">${answered}/${e.qs.length} respondidas</span><button class="b p" id="efinish">Finalizar simulado</button><button class="b" id="eexit">Sair</button></div></div>`);
  document.querySelectorAll('input[name=eq]').forEach(r => r.onchange = () => { e.ans[e.i] = +r.value; saveExam(); document.querySelectorAll('.qnav button')[e.i].classList.add('a'); $('acount').textContent = `${Object.keys(e.ans).length}/${e.qs.length} respondidas`; });
  document.querySelectorAll('.qnav button').forEach(b => b.onclick = () => { e.i = +b.dataset.i; renderExam(); });
  $('eprev').onclick = () => { e.i--; renderExam(); };
  $('enext').onclick = () => { e.i++; renderExam(); };
  $('efinish').onclick = () => { const miss = e.qs.length - Object.keys(e.ans).length; if (!miss || confirm(`Há ${miss} questão(ões) sem resposta. Finalizar mesmo assim?`)) finishExam(); };
  $('eexit').onclick = () => { if (confirm('Sair do simulado? O progresso dele será perdido.')) { exam = null; renderDash(); } };
}

function finishExam() {
  if (!exam || exam.done) return;
  exam.done = true; setView({v: 'roadmap'});
  const c = exam.qs.filter((x, i) => exam.ans[i] === x.q.answer).length;
  state.exams.unshift({d: new Date().toISOString().slice(0, 10), c, t: exam.qs.length}); state.exams = state.exams.slice(0, 10);
  Store.recordExam(c, exam.qs.length, Math.round((Date.now() - (exam.endAt - EXAM_MIN * 60000)) / 1000));
  save(); renderNav(); renderExamResult();
}

function renderExamResult() {
  const e = exam, c = e.qs.filter((x, i) => e.ans[i] === x.q.answer).length, t = e.qs.length, pct = Math.round(c / t * 100), pass = pct >= EXAM_PASS;
  const dom = {};
  e.qs.forEach((x, i) => { const d = x.q.track.title; dom[d] = dom[d] || {c: 0, t: 0}; dom[d].t++; if (e.ans[i] === x.q.answer) dom[d].c++; });
  showPanel(`<header><div><h2>${pass ? 'Aprovado no <mark class="mk">simulado</mark>' : 'Continue <mark class="mk">treinando</mark>'}</h2><p class="lede">Resultado do simulado</p></div></header>
    <div class="score ${pass ? 'ok' : 'fail'}">${pct}% <span style="font-size:18px;color:var(--muted)">(${c}/${t})</span></div>
    <div class="hint">Nota mínima do simulado: ${EXAM_PASS}% (referência didática — não é a nota oficial do exame).</div>
    <h3>Desempenho por domínio</h3>
    <div class="dom">${Object.entries(dom).map(([d, v]) => `<div>${esc(d)}<div class="bar"><i style="width:${v.c / v.t * 100}%"></i></div></div><div>${v.c}/${v.t}</div>`).join('')}</div>
    <h3>Revisão</h3>
    ${e.qs.map((x, i) => { const ok = e.ans[i] === x.q.answer, your = e.ans[i];
      return `<details class="s" ${ok ? '' : 'open'}><summary>${ic(ok ? 'check-circle' : 'x-circle', 16)} ${i + 1}. ${esc(x.q.title)}</summary><div class="qtext">${x.q.q}</div>
      <div class="hint">Sua resposta: ${your === undefined ? '<i>em branco</i>' : x.q.options[your]}</div><div class="hint">Correta: ${x.q.options[x.q.answer]}</div><div class="expl">${x.q.explain}</div></details>`; }).join('')}
    <div class="row" style="margin-top:20px"><button class="b p" id="again">Novo simulado</button><button class="b" id="back">Voltar ao roadmap</button></div>`);
  $('again').onclick = startExam; $('back').onclick = () => { exam = null; renderDash(); };
}

/* ───────── Projeto: exportação para um PC com Python/SQLite ───────── */
function replayUser() {
  const db = newDb('');
  for (const s of PROJECT.items) if (s.kind === 'script' && state.project[s.id]) stepExec(db, s, state.project[s.id]);
  return db;
}
/* se o fim do texto é um comentário, o ';' vai em linha nova, senão ficaria dentro dele */
const withSemi = s => { s = s.trim(); if (semComentario(s).endsWith(';')) return s; return /(--|\*\/)[^\n]*$/.test(s) ? s + '\n;' : s + ';'; };
function buildFiles() {
  const stamp = new Date().toISOString().slice(0, 10);
  let schema = `-- BiblioTech — esquema e carga de dados\n-- Gerado pelo 4 SQL Quest em ${stamp} a partir do SQL aprovado em cada etapa.\n\nPRAGMA foreign_keys = ON;\n\n`;
  let queries = `-- BiblioTech — consultas de negócio e relatórios (aprovadas no 4 SQL Quest)\n\n`;
  PROJECT.items.forEach((s, i) => {
    const sql = state.project[s.id]; if (!sql) return;
    const header = `-- Etapa ${i + 1}: ${s.title.replace(/^\d+\.\s*/, '')}\n`;
    if (s.kind === 'script') schema += header + withSemi(sql) + '\n\n';
    else if (s.kind === 'query') queries += header + withSemi(cleanSql(sql)) + '\n\n';
  });
  const db = replayUser(); const bytes = db.export(); db.close();
  const py = [
    '"""Executa o projeto BiblioTech: (re)cria o banco e roda as consultas.',
    'Uso:   python executar.py            (usa bibliotech.db)',
    '       python executar.py --rebuild  (recria o banco a partir de schema_e_dados.sql)"""',
    'import pathlib',
    'import sqlite3',
    'import sys',
    '',
    'HERE = pathlib.Path(__file__).resolve().parent',
    'DB = HERE / "bibliotech.db"',
    '',
    '',
    'def rebuild():',
    '    if DB.exists():',
    '        DB.unlink()',
    '    con = sqlite3.connect(DB)',
    '    con.executescript((HERE / "schema_e_dados.sql").read_text(encoding="utf-8"))',
    '    con.commit()',
    '    con.close()',
    '    print("Banco recriado:", DB.name)',
    '',
    '',
    'def statements(text):',
    '    buf = ""',
    '    for line in text.splitlines(keepends=True):',
    '        buf += line',
    '        if sqlite3.complete_statement(buf):',
    '            yield buf.strip()',
    '            buf = ""',
    '',
    '',
    'def main():',
    '    if "--rebuild" in sys.argv or not DB.exists():',
    '        rebuild()',
    '    con = sqlite3.connect(DB)',
    '    con.execute("PRAGMA foreign_keys = ON")',
    '    for stmt in statements((HERE / "consultas.sql").read_text(encoding="utf-8")):',
    '        title = stmt.splitlines()[0] if stmt.startswith("--") else "Consulta"',
    '        print("\\n" + title)',
    '        cur = con.execute(stmt)',
    '        cols = [d[0] for d in cur.description]',
    '        rows = cur.fetchall()',
    '        widths = [max([len(c)] + [len(str(r[i])) for r in rows]) for i, c in enumerate(cols)]',
    '        print("  ".join(c.ljust(w) for c, w in zip(cols, widths)))',
    '        print("  ".join("-" * w for w in widths))',
    '        for r in rows:',
    '            print("  ".join(str(v).ljust(w) for v, w in zip(r, widths)))',
    '    con.close()',
    '',
    '',
    'if __name__ == "__main__":',
    '    main()',
    ''
  ].join('\n');
  const readme = `# BiblioTech — projeto de banco de dados (SQLite)

Gerado pelo 4 SQL Quest em ${stamp}.

## Conteúdo
- \`bibliotech.db\` — banco SQLite real, com o esquema, os dados e as alterações que você construiu.
- \`schema_e_dados.sql\` — DDL (tabelas, constraints, view, índices) e DML (carga, update, delete), na ordem das etapas.
- \`consultas.sql\` — consultas de negócio e relatórios aprovados.
- \`executar.py\` — recria o banco (opcional) e executa as consultas imprimindo as tabelas.

## Como usar (em um computador com Python 3 — o módulo sqlite3 já vem incluso)
    python executar.py              # roda as consultas sobre bibliotech.db
    python executar.py --rebuild    # recria o banco a partir de schema_e_dados.sql

## Sem Python
- Linha de comando: \`sqlite3 bibliotech.db < consultas.sql\`  (ou \`sqlite3 novo.db < schema_e_dados.sql\` para recriar)
- Interface gráfica: abra \`bibliotech.db\` no DB Browser for SQLite, DBeaver ou VS Code (extensão SQLite).

## Observações
- As chaves estrangeiras precisam de \`PRAGMA foreign_keys = ON;\` a cada conexão (já incluído nos scripts).
- A etapa 12 usa a data fixa 2025-06-30 como "hoje" para o resultado ser reproduzível.
`;
  return {schema, queries, bytes, py, readme};
}

function dl(name, data, type) {
  const url = URL.createObjectURL(new Blob([data], {type: type || 'application/octet-stream'}));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function renderExport() {
  const steps = PROJECT.items.filter(i => i.kind !== 'export'), done = steps.filter(i => isDone(i.id)).length;
  $('exportBox').innerHTML = `<div class="pkg"><b>Etapas concluídas: ${done}/${steps.length}</b>${done < steps.length ? '<br><span class="hint">Você pode exportar agora, mas o pacote só terá o que já foi aprovado.</span>' : ''}</div>
    <div class="pkg">O pacote contém: <code>bibliotech.db</code> (banco SQLite real) · <code>schema_e_dados.sql</code> · <code>consultas.sql</code> · <code>executar.py</code> · <code>README.md</code></div>
    <div class="row"><button class="b p" id="dzip">${ic('download', 16)} Baixar pacote (.zip)</button></div>
    <details class="s"><summary>Baixar arquivos separados</summary><div class="row">
      <button class="b sm" id="ddb">bibliotech.db</button><button class="b sm" id="dschema">schema_e_dados.sql</button>
      <button class="b sm" id="dq">consultas.sql</button><button class="b sm" id="dpy">executar.py</button></div></details>
    <div id="expmsg"></div>`;
  const mark = () => { complete(cur); $('expmsg').innerHTML = '<div class="msg ok">' + ic('check-circle', 18) + ' Arquivos gerados. Copie-os para um computador com Python (ou SQLite) e siga o README.md.</div>'; };
  const need = () => { if (!Object.keys(state.project).length) { $('expmsg').innerHTML = '<div class="msg fail">Conclua ao menos a etapa 1 antes de exportar.</div>'; return null; }
    try { return buildFiles(); } catch (e) { $('expmsg').innerHTML = `<div class="msg fail">${esc(e.message || e)}</div>`; return null; } };
  $('dzip').onclick = async () => {
    const f = need(); if (!f) return;
    if (typeof JSZip === 'undefined') { $('expmsg').innerHTML = '<div class="msg fail">Não foi possível carregar o gerador de .zip (sem internet?). Use "Baixar arquivos separados".</div>'; return; }
    const z = new JSZip();
    z.file('bibliotech.db', f.bytes); z.file('schema_e_dados.sql', f.schema); z.file('consultas.sql', f.queries); z.file('executar.py', f.py); z.file('README.md', f.readme);
    dl('bibliotech-projeto.zip', await z.generateAsync({type: 'blob'}), 'application/zip'); mark();
  };
  $('ddb').onclick = () => { const f = need(); if (f) { dl('bibliotech.db', f.bytes); mark(); } };
  $('dschema').onclick = () => { const f = need(); if (f) { dl('schema_e_dados.sql', f.schema, 'text/plain'); mark(); } };
  $('dq').onclick = () => { const f = need(); if (f) { dl('consultas.sql', f.queries, 'text/plain'); mark(); } };
  $('dpy').onclick = () => { const f = need(); if (f) { dl('executar.py', f.py, 'text/plain'); mark(); } };
}

/* ───────── Autoteste dos gabaritos (roda no navegador) ───────── */
function selfTest() {
  const lines = []; let okN = 0, badN = 0;
  const rec = (ok, name, why) => { ok ? okN++ : badN++; lines.push(`<li class="${ok ? 'o' : 'f'}">${ic(ok ? 'check' : 'x', 14)} ${esc(name)}${why ? ' — ' + esc(why) : ''}</li>`); };
  for (const it of ITEMS) {
    const name = `${it.track.title} › ${it.title}`;
    try {
      if (it.kind === 'quiz') { rec(Array.isArray(it.options) && it.options.length >= 2 && it.answer >= 0 && it.answer < it.options.length && !!it.explain, name, 'quiz inválido'); continue; }
      if (it.kind === 'export') { rec(true, name); continue; }
      const db = buildDb(it, 'sol');
      if (it.kind === 'query') {
        const r = runOn(db, it.solution); db.close();
        rec(r.ok && r.rows.length > 0, name, r.ok ? 'gabarito retornou 0 linhas' : r.error);
      } else {
        db.exec(it.solution);
        const r = runOn(db, it.check); db.close();
        let why = r.ok ? (r.rows.length ? '' : 'verificação retornou 0 linhas') : r.error;
        if (!why && it.mustFail) for (const p of it.mustFail) {
          const d2 = buildDb(it, 'sol'); d2.exec(it.solution);
          let rej = false; try { d2.exec(p); } catch (e) { rej = true; } d2.close();
          if (!rej) { why = 'o gabarito aceita um comando que deveria ser rejeitado: ' + p; break; }
        }
        rec(!why, name, why);
      }
    } catch (e) { rec(false, name, String(e.message || e)); }
  }
  showPanel(`<header><div><h2>${badN ? `${badN} falha(s)` : 'Todos os <mark class="mk">gabaritos</mark> funcionam'}</h2><p class="lede">Autoteste</p></div></header>
    <p class="hint">Cada gabarito é executado no SQLite do navegador (projeto: em sequência). ${okN} ok · ${badN} com problema.</p>
    <ul class="test">${lines.join('')}</ul><div class="row"><button class="b" id="back">Voltar</button></div>`);
  $('back').onclick = renderDash;
}

/* F5: volta à lição, ao simulado (com o prazo original) ou ao roadmap; valor inválido ou antigo cai no roadmap */
function restoreScreen() {
  const v = getView();
  if (v.v === 'aula' && ITEMS.some(i => i.id === v.id)) return go(v.id, pos.id === v.id ? pos.c : 'c1');
  if (v.v === 'simulado') { try { if (restoreExam(v)) return; } catch (e) { stopExam(); } }
  renderDash();
}

/* ───────── Init ───────── */
if (typeof initSqlJs === 'undefined') {
  $('load').innerHTML = 'Não foi possível carregar o SQLite (verifique a conexão com a internet) e recarregue a página.';
} else {
  /* .wasm da pasta vendor; via file:// o navegador bloqueia o fetch local, e se o sql-wasm.js veio do CDN o .wasm também vem */
  const cdnSql = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/';
  const wasmBase = window.SQL_FROM_CDN || location.protocol === 'file:' ? cdnSql : 'vendor/';
  initSqlJs({locateFile: f => wasmBase + f}).then(SQL => {
    SQLJS = SQL;
    Store.init(SQL, Auth.current());               // histórico em SQL (db/schema.js)
    Auth.onChange(() => location.reload());        // trocou de usuário: recarrega com o progresso dele
    renderAccount(); hydrateIcons(document);
    Cloud.onStatus(cloudStatus);
    if (Cloud.enabled && !CLOUD_UID && Auth.current().provider === 'google') cloudStatus({err: 'app/sem-login-na-nuvem'});
    cm =CodeMirror.fromTextArea($('editor'), {mode: 'text/x-sql', theme: 'material-darker', lineNumbers: true, matchBrackets: true,
      autoCloseBrackets: true, indentWithTabs: false, tabSize: 2, indentUnit: 2, lineWrapping: true,
      extraKeys: {'Ctrl-Enter': execute, 'Cmd-Enter': execute, Tab: c => c.execCommand('insertSoftTab')}});
    $('run').onclick = execute;
    cm.on('change', () => { if (passedNow) setPassed(false); });
    document.addEventListener('keydown', e => {
      if (!(e.ctrlKey || e.metaKey) || e.key !== 'Enter' || e.defaultPrevented) return;
      if (!$('panelView').classList.contains('hidden') || !cur) return;  // simulado/autoteste: ignora
      e.preventDefault();
      if (passedNow) goNext();
      else if (cur.kind === 'quiz') $('qans').click();
      else if (cur.kind === 'query' || cur.kind === 'script') execute();
    });
    $('hint').onclick = () => {
      const hs = cur.hints || []; if (!hs.length) { $('hints').innerHTML = '<div class="hint">Sem dicas para este item.</div>'; return; }
      const n = hintsShown[cur.id] = Math.min((hintsShown[cur.id] || 0) + 1, hs.length);
      $('hints').innerHTML = hs.slice(0, n).map(h => `<div class="hint">${ic('lightbulb', 13)} ${esc(h)}</div>`).join('');
    };
    $('sol').onclick = () => {
      if (!state.stats.sawSol[cur.id] && !isDone(cur.id) && !confirm('Ver a solução? Este exercício deixa de contar como acerto de primeira.')) return;
      if (!isDone(cur.id)) { state.stats.sawSol[cur.id] = true; save(); }
      $('solbox').innerHTML = `<div class="sol">${esc(cur.solution)}</div>`;
    };
    $('prev').onclick = () => go(ITEMS[ITEMS.indexOf(cur) - 1].id);
    $('next').onclick = () => go(ITEMS[ITEMS.indexOf(cur) + 1].id);
    $('examBtn').onclick = startExam;
    $('labLink').onclick = () => window.open('https://github.com/patciello/4_sql_quest/tree/main/lab-mysql#readme', '_blank', 'noopener');
    $('exportBtn').onclick = () => go(PROJECT.items[PROJECT.items.length - 1].id);
    $('roadmapBtn').onclick = renderDash; $('home').onclick = renderDash;
    const sbMobile = matchMedia('(max-width:1000px)');   // mesmo corte do CSS; no celular a barra não grava o estado
    const setSidebar = (c, save) => { if (matchMedia('(max-width:700px)').matches) c = false; $('sidebar').classList.toggle('collapsed', c); $('sbToggle').setAttribute('aria-expanded', String(!c)); $('sbToggle').setAttribute('aria-label', c ? 'Expandir barra lateral' : 'Recolher barra lateral'); if (save && !sbMobile.matches) try { localStorage.setItem('sqlquest-sidebar', c ? '1' : '0'); } catch (e) {} };
    $('sbToggle').onclick = e => { e.stopPropagation(); setSidebar(!$('sidebar').classList.contains('collapsed'), true); };   // stopPropagation: o clique não vai ao h1 (roadmap)
    setSidebar(sbMobile.matches || (() => { try { return localStorage.getItem('sqlquest-sidebar') === '1'; } catch (e) { return false; } })(), false);
    $('sbScrim').onclick = () => setSidebar(true, false);
    $('navTab').onclick = () => setTab(document.body.dataset.tab === 'exlist' ? 'ex' : 'exlist');
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && sbMobile.matches) setSidebar(true, false); });
    $('sidebar').addEventListener('click', e => { if (sbMobile.matches && e.target.closest('button.nav,#roadmapBtn,#examBtn,#exportBtn,#labLink,#reset,#home')) setSidebar(true, false); });   // no celular, escolher um item fecha a barra
    $('railPh').onclick = e => { const b = e.target.closest('button'); if (!b) return; openTracks.add(b.dataset.t); renderNav(); setSidebar(false, true); };
    $('acct').addEventListener('click', e => { if (e.target.closest('#avBtn') && $('sidebar').classList.contains('collapsed')) setSidebar(false, true); });
    $('reset').onclick = () => { if (confirm('Reiniciar todo o progresso (lições e projeto)?')) { state.completed = []; state.project = {}; state.stats = {attempts: {}, first: {}, days: {}, sawSol: {}}; for (const k in drafts) delete drafts[k]; saveDrafts(); Store.resetProgress(); save(); renderNav(); renderDash(); if (CLOUD_UID) { /* convidado fora, senão a junção traria tudo de volta */ try { [...localOnlyKeys('sqlquest2'), ...localOnlyKeys('sqlquest2_drafts')].forEach(k => localStorage.removeItem(k)); } catch (e) {} Cloud.reset(CLOUD_UID).then(ok => { if (!ok) toast('Sem conexão: progresso local zerado, a nuvem será apagada ao reconectar.'); }); } } };
    const bb = matchMedia('(max-width:700px)');   // celular: a barra inferior substitui o recolher da barra lateral
    bb.addEventListener('change', () => setSidebar(bb.matches ? false : sbMobile.matches, false));
    if (bb.matches) setSidebar(false, false);
    $('tabbar').addEventListener('click', e => {
      const t = e.target.closest('button[data-t]')?.dataset.t;
      if (!t) return;
      if (contentTab === 'ex') exScroll = scrollY;
      if (t === 'cfg') return setTab('cfg');
      if (t === 'home') { if (contentTab === 'home') return setTab('home'); const x = exam; renderDash(); heldExam = x && !x.done ? x : null; return; }   // renderDash encerra o simulado; guarda para voltar
      if (t === 'sim') { if (contentTab === 'sim') return setTab('sim'); if (heldExam) { exam = heldExam; heldExam = null; } return exam ? beginExam() : startExam(); }
      if (!cur) { const id = posId(); go(id, pos.id === id ? pos.c : 'c1'); return setTab('exlist'); }   // sem exercício aberto: abre a última lição (ou a primeira) e a barra por cima; com exercício, a seta › abre o painel
      if (contentTab === 'ex') return setTab('ex');
      showLesson(); scrollTo(0, exScroll);
    });
    renderNav(); restoreScreen();   // tela inicial: a em que estava antes do F5 (roadmap se não houver)
    syncCloud();
    const goto = new URLSearchParams(location.search).get('go');   // atalho do PWA (?go=exam)
    if (goto === 'exam') { history.replaceState(null, '', location.pathname); if (!exam) startExam(); }   // sem o ?go, o F5 não reinicia o simulado
    $('load').remove();
  }).catch(e => { $('load').innerHTML = 'Falha ao iniciar o SQLite. Verifique a internet e recarregue.<br>' + esc(e); });
}
