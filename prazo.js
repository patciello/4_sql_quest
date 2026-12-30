'use strict';
/* SQL sem fim: antes de rodar na página, o mesmo SQL é ensaiado num Web Worker com prazo; se não termina, o Worker é
   descartado e a aba não trava. Este arquivo é os dois lados (página e Worker).
   Retirar: apagar este arquivo, a linha dele em index.html e sw.js e o ensaio em execute() (app.js). */

if (typeof window === 'undefined' && typeof importScripts === 'function') {
  let SQL;
  onmessage = ({data}) => {
    if (data.base) {
      importScripts(data.base + 'sql-wasm.js');
      return initSqlJs({locateFile: f => data.base + f}).then(s => { SQL = s; postMessage('pronto'); });
    }
    try {
      const db = new SQL.Database(data.banco);
      db.exec('PRAGMA foreign_keys = ON;');
      if (data.check) db.exec(data.sql);
      const st = db.prepare(data.check || data.sql);
      for (let n = 0; n <= data.max && st.step(); n++) st.get();
    } catch (e) { /* erro de SQL: a página repete e mostra a mensagem */ }
    postMessage('fim');
  };
} else {
  let w = null, pronto = null;
  const descarta = () => { w?.terminate(); w = pronto = null; };
  const resposta = ms => new Promise(res => {
    const t = setTimeout(() => res('prazo'), ms);
    w.onmessage = () => { clearTimeout(t); res('ok'); };
    w.onerror = () => { clearTimeout(t); res('erro'); };
  });
  /* false = passou do prazo. Sem Worker (file://) ou se ele não carregar, devolve true e segue como antes */
  var terminaNoPrazo = async (pedido, ms = 5000) => {
    try {
      if (!w) {
        w = new Worker('prazo.js');
        pronto = resposta(20000);
        const cdn = window.SQL_FROM_CDN || location.protocol === 'file:';
        w.postMessage({base: cdn ? 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/' : new URL('vendor/', location.href).href});
      }
      if (await pronto !== 'ok') { descarta(); return true; }
      const fim = resposta(ms);
      w.postMessage(pedido);
      const r = await fim;
      if (r !== 'ok') descarta();
      return r !== 'prazo';
    } catch (e) { descarta(); return true; }
  };
}
