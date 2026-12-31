/* SQL Quest — telas de conta: cartão na barra lateral e tela de login (ESQUELETO).
   Usa Auth (auth.js). Depende de $, esc, showPanel, renderDash (app.js / dashboard.js), chamados só em tempo de execução. */

const AUTH_MSG = {
  COPY_FAILED: 'Não foi possível copiar o progresso deste perfil (armazenamento cheio ou bloqueado). Nada foi alterado.',
  GOOGLE_NOT_CONFIGURED: 'Login com Google ainda não configurado: defina googleClientId em auth.js.',
  GOOGLE_LOAD_FAILED: 'Não foi possível carregar o login do Google. Verifique a internet ou bloqueadores e tente de novo.',
  GOOGLE_PROMPT_BLOCKED: 'O navegador não abriu a janela do Google. Use o botão do Google logo abaixo.',
  GOOGLE_TOKEN_INVALID: 'A resposta do Google não pôde ser lida. Tente de novo.',
  FIREBASE_SIGNIN_FAILED: 'Não foi possível entrar na nuvem (Firebase). Verifique a internet e tente de novo.'
};

/* sufixo com o código do Firebase e, quando dá, a ativação que falta no Console */
function firebaseHint(code) {
  if (!code) return '';
  const fix = {
    'auth/operation-not-allowed': 'Falta ativar o Google em Authentication > Sign-in method.',
    'auth/unauthorized-domain': 'Falta adicionar patciello.github.io em Authentication > Settings > Authorized domains.',
    'auth/invalid-credential': 'Ative o Google em Authentication > Sign-in method e confirme patciello.github.io em Authorized domains.',
    'auth/popup-blocked': 'O navegador bloqueou a janela de login. Clique no ícone de pop-up bloqueado na barra de endereço, escolha "Sempre permitir pop-ups de patciello.github.io" e clique em Tentar de novo.',
    'auth/popup-closed-by-user': 'A janela de login foi fechada antes de terminar. Clique em Continuar com Google para tentar de novo.',
    'auth/cancelled-popup-request': 'A janela de login foi fechada antes de terminar. Clique em Continuar com Google para tentar de novo.'
  }[code];
  return ` (${code})${fix ? ' ' + fix : ''}`;
}

/* aviso da nuvem no cartão da conta; códigos app/… são do app, os demais são do Firebase */
let cloudNote = null;
const RELOGIN = 'Clique em Sair e entre com Google de novo.';
const CLOUD_FIX = {
  'app/sem-login-na-nuvem': RELOGIN, 'app/sem-usuario': RELOGIN, 'app/conta-diferente': RELOGIN,
  'app/sem-resposta': 'Verifique a internet ou o bloqueador de anúncios.', unavailable: 'Verifique a internet ou o bloqueador de anúncios.',
  'permission-denied': 'Confira as regras no Console do Firestore.', 'resource-exhausted': 'Cota do Firestore esgotada.'
};
function paintCloud() {
  const el = $('acct').querySelector('small');
  if (!el || !cloudNote) return;
  const {err, at} = cloudNote;
  el.textContent = err ? `Nuvem não salvou (${err}). ${CLOUD_FIX[err] || ''}`.trim() : `Salvo na nuvem às ${new Date(at).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'})}`;
  el.title = `${Auth.current().email || ''} · ${el.textContent}`;
  el.classList.toggle('err', !!err);
}
function cloudStatus(note) {
  const was = cloudNote?.err;
  cloudNote = note; paintCloud();
  if (note.err && note.err !== was && !Auth.current().id.startsWith('e_')) toast(`Nuvem não salvou: ${note.err}`, 'alert', 10000);  // o cartão some com a barra recolhida
}

/* perfis de e-mail (versão antiga) que ainda têm dados neste navegador */
function perfisAntigos() {
  const ids = new Set(Object.keys(localStorage).map(k => (k.match(/^sqlquest2(?:_drafts)?:(e_[0-9a-f]+)$/) || [])[1]).filter(Boolean));
  return [...ids].map(id => {
    const u = Store.query('SELECT display_name, email FROM users WHERE id = ?', [id])?.[0] || {};
    let n = 0; try { n = JSON.parse(localStorage.getItem('sqlquest2:' + id)).completed.length; } catch (e) { /* só rascunhos */ }
    return {id, name: u.display_name || 'Perfil antigo', email: u.email || null, n};
  });
}

function renderAccount() {
  const u = Auth.current(), guest = Auth.isGuest();
  const antigo = u.provider === 'email';
  const initial = (guest ? '?' : (u.name || u.email || '?').charAt(0)).toUpperCase();
  $('acct').innerHTML = `<button class="av" id="avBtn" type="button" title="${guest ? 'Entrar' : 'Conta'}" aria-label="${guest ? 'Entrar' : 'Conta'}">${esc(initial)}</button>
    <div class="who"><b title="${esc(u.name)}">${esc(u.name)}</b><small title="${esc(u.email || '')}">${guest ? 'Progresso só neste navegador' : antigo ? 'Perfil antigo, só neste navegador' : esc(u.email || 'Conta Google')}</small></div>
    <button class="b sm" id="acctBtn" type="button">${guest ? 'Entrar' : antigo ? 'Conta' : 'Sair'}</button>`;
  $('acctBtn').onclick = guest || antigo ? () => renderLogin() : () => Auth.signOut();
  paintCloud();
}

function renderLogin() {
  const antigo = Auth.current().provider === 'email';
  const perfis = antigo ? [] : perfisAntigos();
  showPanel(`<div class="auth">
    <header><div><h2>${antigo ? 'Sua <mark class="mk">conta</mark>' : 'Entrar no <mark class="mk">4 SQL Quest</mark>'}</h2></div></header>
    <p class="hint">${antigo ? 'Você está num <b>perfil antigo de e-mail</b>, que só existe neste navegador. Ao entrar com Google, o progresso dele é copiado para a sua conta Google; o perfil antigo continua aqui.'
      : 'Sem conta, o progresso fica só neste navegador. Com Google, ele também é salvo na nuvem e aparece em outro aparelho.'}</p>
    <button class="b g" id="gBtn" type="button">Continuar com Google</button>
    <div id="gBox"></div>
    <div class="ferr" id="lgErr" role="alert" aria-live="polite"></div>
    <button class="b ghost" id="lgGuest" type="button">${antigo ? 'Sair deste perfil' : 'Continuar sem conta'}</button>
    ${perfis.length ? `<h3>Perfis antigos neste navegador</h3>
    <p class="hint">A entrada por e-mail foi removida. Para levar um perfil para o Google, abra o perfil e depois entre com Google.</p>
    ${perfis.map((p, i) => `<button class="b old" type="button" data-i="${i}">${esc(p.email || p.name)} · concluídos: ${p.n}</button>`).join('')}` : ''}
    <details class="priv"><summary>Privacidade</summary>
      <p><b>O que é salvo:</b> o que você concluiu, suas tentativas e o SQL que você digitou. Se entrar com Google, também seu nome, e-mail e foto.</p>
      <p><b>Onde:</b> neste navegador. Com Google, o progresso e o SQL digitado também vão para o Firebase, do Google.</p>
      <p><b>Por quê:</b> para você continuar de onde parou. O site carrega o código do Firebase direto do Google, mesmo sem conta.</p>
      <p><b>Excluir:</b> “Reiniciar progresso” apaga o progresso, inclusive a cópia na nuvem, mas não o histórico de simulados nem a conta de login. Limpar os dados do site apaga o que está no navegador. Para excluir a conta, abra um pedido nas <a href="https://github.com/patciello/4_sql_quest/issues" target="_blank" rel="noopener">issues do projeto</a>, sem escrever dados pessoais lá.</p>
      ${METRICA.url ? '<p><b>Métricas:</b> contamos visitas e exercícios começados e concluídos pelo GoatCounter, sem SQL, nome ou e-mail.</p>' : ''}
    </details>
  </div>`);

  const err = msg => { $('lgErr').textContent = msg || ''; };
  const busy = on => { ['gBtn', 'lgGuest'].forEach(id => { $(id).disabled = on; }); };
  const run = async fn => {
    err(''); busy(true);
    try { await fn(); }                       // sucesso: Auth.onChange recarrega o app já com o usuário novo
    catch (e) { busy(false); err(/popup|cancelled/.test(e.code || '') ? firebaseHint(e.code).trim() : (AUTH_MSG[e.message] || 'Não foi possível entrar. Tente de novo.') + firebaseHint(e.code));
      if (e.code === 'auth/popup-blocked') { const b = document.createElement('button'); b.type = 'button'; b.className = 'b sm'; b.textContent = 'Tentar de novo'; b.onclick = () => $('gBtn').click(); $('lgErr').append(' ', b); } }
  };

  $('gBtn').onclick = () => { keepDraft(); run(() => Auth.signInWithGoogle($('gBox'))); };
  $('lgGuest').onclick = () => { if (Auth.isGuest()) renderDash(); else Auth.signOut(); };
  document.querySelectorAll('.auth .old').forEach(b => { b.onclick = () => { const p = perfis[b.dataset.i]; Auth.resume(p.id, p.name, p.email); }; });
}
