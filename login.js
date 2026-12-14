/* SQL Quest — telas de conta: cartão na barra lateral e tela de login (ESQUELETO).
   Usa Auth (auth.js). Depende de $, esc, showPanel, renderDash (app.js / dashboard.js), chamados só em tempo de execução. */

const AUTH_MSG = {
  EMAIL_INVALID: 'Informe um e-mail válido, como nome@exemplo.com.',
  PASSWORD_SHORT: 'A senha precisa ter pelo menos 8 caracteres.',
  GOOGLE_NOT_CONFIGURED: 'Login com Google ainda não configurado: defina googleClientId em auth.js.',
  GOOGLE_LOAD_FAILED: 'Não foi possível carregar o login do Google. Verifique a internet ou bloqueadores e tente de novo.',
  GOOGLE_PROMPT_BLOCKED: 'O navegador não abriu a janela do Google. Use o botão do Google logo abaixo.',
  GOOGLE_TOKEN_INVALID: 'A resposta do Google não pôde ser lida. Tente de novo.',
  FIREBASE_SIGNIN_FAILED: 'Não foi possível entrar na nuvem (Firebase). Verifique a internet e tente de novo.',
  REMOTE_NOT_IMPLEMENTED: 'Servidor de contas ainda não implementado: use AUTH_CONFIG.mode = "local".'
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

function renderAccount() {
  const u = Auth.current(), guest = Auth.isGuest();
  const initial = (guest ? '?' : (u.name || u.email || '?').charAt(0)).toUpperCase();
  $('acct').innerHTML = `<button class="av" id="avBtn" type="button" title="${guest ? 'Entrar' : 'Conta'}" aria-label="${guest ? 'Entrar' : 'Conta'}">${esc(initial)}</button>
    <div class="who"><b title="${esc(u.name)}">${esc(u.name)}</b><small title="${esc(u.email || '')}">${guest ? 'Progresso só neste navegador' : esc(u.email || 'Conta Google')}</small></div>
    <button class="b sm" id="acctBtn" type="button">${guest ? 'Entrar' : 'Sair'}</button>`;
  $('acctBtn').onclick = guest ? () => renderLogin() : () => Auth.signOut();
  paintCloud();
}

function renderLogin() {
  showPanel(`<div class="auth">
    <header><div><h2>Entrar no <mark class="mk">SQL Quest</mark></h2></div></header>
    <p class="hint">Com uma conta, o progresso e o histórico de métricas ficam ligados a você. <b>Modo demonstração:</b> ainda não há servidor, então a conta vale só neste navegador e a senha não é verificada.</p>
    <button class="b g" id="gBtn" type="button">Continuar com Google</button>
    <div id="gBox"></div>
    <div class="or"><span>ou</span></div>
    <form id="emailForm" novalidate>
      <label for="lgEmail">E-mail</label>
      <input class="f" id="lgEmail" name="email" type="email" inputmode="email" autocomplete="email" spellcheck="false" placeholder="nome@exemplo.com…">
      <label for="lgPass">Senha</label>
      <input class="f" id="lgPass" name="password" type="password" autocomplete="current-password" minlength="8" placeholder="Mínimo de 8 caracteres…">
      <div class="ferr" id="lgErr" role="alert" aria-live="polite"></div>
      <div class="row"><button class="b p" id="lgSubmit" type="submit">Entrar com e-mail</button><button class="b" id="lgCreate" type="button">Criar conta</button></div>
    </form>
    <button class="b ghost" id="lgGuest" type="button">Continuar sem conta</button>
  </div>`);

  const err = msg => { $('lgErr').textContent = msg || ''; };
  const busy = (on, label) => { ['gBtn', 'lgSubmit', 'lgCreate', 'lgGuest'].forEach(id => { $(id).disabled = on; }); if (label) $('lgSubmit').textContent = on ? label : 'Entrar com e-mail'; };
  const run = async (fn, label) => {
    err(''); busy(true, label);
    try { await fn(); }                       // sucesso: Auth.onChange recarrega o app já com o usuário novo
    catch (e) { busy(false, label); err(/popup|cancelled/.test(e.code || '') ? firebaseHint(e.code).trim() : (AUTH_MSG[e.message] || 'Não foi possível entrar. Tente de novo.') + firebaseHint(e.code));
      if (e.code === 'auth/popup-blocked') { const b = document.createElement('button'); b.type = 'button'; b.className = 'b sm'; b.textContent = 'Tentar de novo'; b.onclick = () => $('gBtn').click(); $('lgErr').append(' ', b); } }
  };
  const emailLogin = create => run(() => Auth.signInWithEmail($('lgEmail').value, $('lgPass').value, {create}), 'Entrando…');

  $('emailForm').onsubmit = e => { e.preventDefault(); emailLogin(false); };
  $('lgCreate').onclick = () => emailLogin(true);
  $('gBtn').onclick = () => run(() => Auth.signInWithGoogle($('gBox')));
  $('lgGuest').onclick = () => { if (Auth.isGuest()) renderDash(); else Auth.signOut(); };
  $('lgEmail').focus();
}
