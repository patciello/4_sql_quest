/* ═══════════ Roadmap: reorganiza todo o conteúdo em 5 fases ═══════════
   Exercícios de temas parecidos aparecem em mais de uma fase DE PROPÓSITO (repetição espaçada).
   A ÚLTIMA fase reúne a Certificação Oracle (1Z0-071) e o Projeto real BiblioTech.             */

const KIND_MIN = {quiz: 2, query: 6, script: 8, export: 5};
const itemMin = it => it.project && it.kind !== 'export' ? 10 : (KIND_MIN[it.kind] || 6);

const PHASES = [];
const PHASE_OF = {};          // id da trilha → fase
const phaseTracks = p => p.lanes ? p.lanes.flatMap(l => l.tracks) : p.tracks;
const phaseItems = p => phaseTracks(p).flatMap(t => t.items);

(function buildRoadmap() {
  const by = {}; TRACKS.forEach(t => { by[t.id] = t; });
  const sb = by.sb;
  const lessonOf = it => it.lesson !== undefined ? String(it.lesson) : ((it.id.match(/^sbq(\d+)$/) || [])[1]);
  /* "JOIN" é o INNER JOIN: tudo vira partes de uma só entrada (ids mantidos: progresso salvo) */
  const pull = (t, id) => t.items.splice(t.items.findIndex(i => i.id === id), 1)[0];
  by.intermediario.items.splice(1, 0, pull(sb, 'sb6a'), pull(sb, 'sb6b'), pull(by.xb, 'xb01'), pull(sb, 'sbq6'));
  by.intermediario.items.slice(0, 5).forEach(i => { i.lesson = 6; });
  const split = (id, title, icon, lessons) => ({id, group: 'Trilha prática', icon, title, tables: sb.tables, items: sb.items.filter(it => lessons.includes(lessonOf(it)))});
  const sba = split('sba', 'Consultas básicas', '🎬', ['1', '2', '3', '4', 'R']);
  const sbb = split('sbb', 'Junções, NULLs e agregações', '🎬', ['7', '8', '9', '10', '11', '12']);
  const sbc = split('sbc', 'Alterando dados e estruturas', '🎬', ['13', '14', '15', '16', '17', '18']);
  const sbd = split('sbd', 'Subqueries e conjuntos', '🎬', ['Sub', 'Set']);
  /* IS NULL / IS NOT NULL (xa13, xa14) saem de Fundamentos e entram na lição 8 da Fase 2 (ids mantidos); Alias e COUNT entram na Fase 1 */
  const xn = [pull(by.xa, 'xa13'), pull(by.xa, 'xa14')].map(i => Object.assign(i, {title: 'IS NULL e IS NOT NULL', lesson: 8, theory: sb.items.find(x => x.id === 'sb8a').theory,
    how: i.id === 'xa13' ? OL('<code>comissao IS NOT NULL</code> deixa só quem tem comissão.', 'Quem não tem comissão está com NULL e sai do resultado.') : OL('Quem não tem departamento está com <code>departamento_id</code> NULL.', 'O teste correto é <code>IS NULL</code>; <code>= NULL</code> nunca é verdadeiro.')}));
  sbb.items.splice(sbb.items.findIndex(i => i.id === 'sb8b') + 1, 0, ...xn);
  sba.items.splice(sba.items.findIndex(i => i.id === 'sbRa'), 0, ...ALIAS_ITEMS, ...COUNT_ITEMS);
  by.intermediario.title = 'INNER JOIN e GROUP BY';
  by.avancado.title = 'Window Functions';
  const dts = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9'].map(k => by[k]);
  by.proj.title = 'BiblioTech';

  PHASES.push(
    {id: 'f1', n: 1, icon: '🌱', title: 'Fundamentos', goal: 'Ler dados de uma tabela: SELECT, WHERE, ordenação, limites, alias e COUNT.', tracks: [sba, by.xa]},
    {id: 'f2', n: 2, icon: '🔗', title: 'Juntar e resumir', goal: 'JOINs, NULLs, expressões, GROUP BY e HAVING.', tracks: [by.intermediario, sbb, by.xb, by.xq]},
    {id: 'f3', n: 3, icon: '✏️', title: 'Alterar dados e estruturas', goal: 'INSERT, UPDATE, DELETE, CREATE, ALTER e DROP.', tracks: [sbc, by.xc, by.a3t]},
    {id: 'f4', n: 4, icon: '🚀', title: 'SQL avançado', goal: 'Window functions, CTEs, modelagem dimensional, subqueries e operadores de conjunto.', tracks: [by.avancado, by.cte, by.dim, sbd, by.xd, by.a3j, by.a3f, by.a3r, by.a3n, by.a3i]},
    {id: 'f5', n: 5, icon: '🏆', title: 'Preparação para o exame Oracle 1Z0-071', short: 'Exame Oracle', final: true,
     goal: 'Domínios do exame Oracle SQL (1Z0-071) com simulado, e o projeto BiblioTech — do esquema à entrega de um banco real exportável.',
     lanes: [{id: 'cert', icon: '🎓', title: 'Preparação para o exame Oracle 1Z0-071', tracks: dts}, {id: 'proj', icon: '📚', title: 'Projeto real: BiblioTech', tracks: [by.proj]}]}
  );
  PHASES.forEach(p => phaseTracks(p).forEach(t => { PHASE_OF[t.id] = p; }));

  /* a ordem de TRACKS (e portanto de ITEMS) passa a ser a do roadmap */
  const ordered = PHASES.flatMap(phaseTracks);
  TRACKS.length = 0; ordered.forEach(t => TRACKS.push(t));
  sb.intro = '';
})();
