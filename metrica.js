'use strict';
/* Métricas anônimas (A7), DESLIGADAS: url vazia = nenhum pedido sai.
   Ligar: criar a conta no GoatCounter e pôr aqui 'https://SEU-CODIGO.goatcounter.com/count' (e subir VERSION no sw.js).
   Só vai o nome do evento (visita, comecou/<id>, concluiu/<id>); nunca SQL, nome ou e-mail. */
const METRICA = {url: ''};
const contados = new Set();
function conta(evento) {
  if (!METRICA.url || location.protocol === 'file:' || contados.has(evento)) return;
  contados.add(evento);
  const img = new Image();                 // bloqueada ou offline: falha calada, o site segue igual
  img.referrerPolicy = 'no-referrer';
  img.src = `${METRICA.url}?p=${encodeURIComponent(evento)}&e=true&rnd=${Math.random().toString(36).slice(2)}`;
}
conta('visita');
