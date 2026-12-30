'use strict';
/* Teste oculto contra resposta digitada à mão: o gabarito e a consulta do aluno rodam também sem um terço das linhas
   (três recortes). Só apagar não cria empate nem valor novo, então consultas equivalentes continuam iguais.
   Retirar: apagar este arquivo, a linha dele em index.html e sw.js e a chamada em execQuery (app.js). */

function recorta(db, resto) {
  const linhas = q => db.exec(q)[0]?.values || [];
  db.exec('PRAGMA foreign_keys = OFF');
  const tabelas = linhas("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").flat();
  /* órfão vira NULL só em coluna que já tinha NULL (gerente_id etc.); nas outras a linha sai junto */
  const fks = {};
  for (const t of tabelas) for (const f of linhas(`PRAGMA foreign_key_list("${t}")`))
    fks[t + ':' + f[0]] = {col: f[3], anula: linhas(`SELECT 1 FROM "${t}" WHERE "${f[3]}" IS NULL LIMIT 1`).length > 0};
  for (const t of tabelas) db.exec(`DELETE FROM "${t}" WHERE rowid % 3 = ${resto}`);
  for (let orfaos; (orfaos = linhas('PRAGMA foreign_key_check')).length;)
    for (const [t, rowid, , id] of orfaos) {
      const f = fks[t + ':' + id];
      db.exec(f.anula ? `UPDATE "${t}" SET "${f.col}" = NULL WHERE rowid = ${rowid}` : `DELETE FROM "${t}" WHERE rowid = ${rowid}`);
    }
}

/* devolve o veredito de reprovação, ou null se a consulta acompanha o gabarito nos três recortes */
function testeOculto(novoBanco, sql, item, run, valida) {
  for (const resto of [0, 1, 2]) {
    const roda = q => { const db = novoBanco(); try { recorta(db, resto); return run(db, q); } finally { db.close(); } };
    const exp = roda(item.solution);
    if (!exp.ok) continue;
    const user = roda(sql);
    if (!user.ok || !valida(user, exp, item.ordered).pass)
      return {pass: false, msg: 'O resultado está certo com estes dados, mas a consulta falha quando eles mudam.',
        hint: 'Não digite os valores nem escolha linhas na mão: filtre e calcule pela regra do enunciado. Testamos também com menos linhas nas tabelas.'};
  }
  return null;
}
if (typeof module !== 'undefined') module.exports = {recorta, testeOculto};
