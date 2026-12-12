'use strict';
/* SQL Quest — autenticação.
   Hoje: modo "local" de demonstração, sem servidor. Nada aqui é seguro de verdade:
   a senha NÃO é verificada nem guardada. O Google entra pelo Google Identity Services, mas sem backend
   a assinatura do token não é verificada; ele só identifica o perfil local (progresso fica no navegador).
   A interface (Auth.*) já devolve Promises, então ligar um backend real não muda o resto do app. */

const AUTH_CONFIG = {
  mode: 'local',          // 'local' = demonstração no navegador | 'remote' = usa apiBase (TODO)
  apiBase: '',            // TODO: URL da API, ex.: 'https://api.seudominio.com'
  googleClientId: '43286583414-p3l8ajo932ffphttck8m1ollek800350.apps.googleusercontent.com'  // público; origem autorizada: https://patciello.github.io
};

const AUTH_KEY = 'sqlquest_session';
const AUTH_GUEST = Object.freeze({id: 'guest', provider: 'guest', name: 'Convidado', email: null});

const Auth = (() => {
  const listeners = new Set();
  const read = () => {
    try { const s = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); if (s && s.id && s.provider) return s; } catch (e) { /* sem storage */ }
    return {...AUTH_GUEST};
  };
  let session = read();

  const fnv = str => { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* Google Identity Services: script carregado só quando a pessoa pede o login com Google. */
  let gsiReady = null, gPending = null;
  const loadGsi = () => gsiReady || (gsiReady = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = () => { google.accounts.id.initialize({client_id: AUTH_CONFIG.googleClientId, callback: onGoogleCredential, auto_select: false}); resolve(); };
    s.onerror = () => { gsiReady = null; s.remove(); reject(new Error('GOOGLE_LOAD_FAILED')); };
    document.head.appendChild(s);
  }));
  // shortcut: sem backend, o ID token só é decodificado, sem verificar a assinatura; o progresso continua local. Ligar um backend que valide o token antes de guardar algo no servidor.
  function onGoogleCredential({credential}) {
    const p = gPending; gPending = null;
    try {
      const b64 = credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const c = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64), ch => ch.charCodeAt(0))));
      if (!c.sub || c.aud !== AUTH_CONFIG.googleClientId) throw new Error('GOOGLE_TOKEN_INVALID');
      if (Cloud.enabled) {   // com Firebase: o Firebase valida o token e a sessão usa o uid dele
        Cloud.signIn(credential).then(uid => { set({id: 'fb_' + uid, provider: 'google', email: c.email || null, name: c.name || (c.email || '').split('@')[0] || 'Conta Google', picture: c.picture || null}); p?.resolve(); },
          e => { console.warn('Cloud: entrada no Firebase falhou:', e.code, e.message); const r = new Error('FIREBASE_SIGNIN_FAILED'); r.code = e.code; p?.reject(r); });
        return;
      }
      set({id: 'g_' + c.sub, provider: 'google', email: c.email || null, name: c.name || (c.email || '').split('@')[0] || 'Conta Google', picture: c.picture || null});
      p?.resolve();
    } catch (e) { p?.reject(new Error('GOOGLE_TOKEN_INVALID')); }
  }

  function set(next) {
    session = next;
    try { next.provider === 'guest' ? localStorage.removeItem(AUTH_KEY) : localStorage.setItem(AUTH_KEY, JSON.stringify(next)); } catch (e) { /* sem storage */ }
    listeners.forEach(fn => { try { fn(session); } catch (e) { /* ouvinte com erro não derruba os outros */ } });
  }

  return {
    current: () => session,
    isGuest: () => session.provider === 'guest',
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    /* E-mail + senha. create=true cria a conta. Erros: Error('EMAIL_INVALID' | 'PASSWORD_SHORT' | 'REMOTE_NOT_IMPLEMENTED') */
    async signInWithEmail(email, password, {create = false} = {}) {
      email = String(email || '').trim().toLowerCase();
      if (!EMAIL_RE.test(email)) throw new Error('EMAIL_INVALID');
      if (String(password || '').length < 8) throw new Error('PASSWORD_SHORT');
      if (AUTH_CONFIG.mode === 'remote') {
        // TODO: POST `${AUTH_CONFIG.apiBase}/auth/${create ? 'signup' : 'login'}` com {email, password} (HTTPS),
        //       receber {id, name} + cookie de sessão HttpOnly e chamar set({id, provider: 'email', email, name}).
        throw new Error('REMOTE_NOT_IMPLEMENTED');
      }
      // Demonstração: perfil local identificado pelo e-mail. Sem verificação de senha.
      set({id: 'e_' + fnv(email), provider: 'email', email, name: email.split('@')[0]});
    },

    /* Google (Google Identity Services). Tenta o One Tap; se o navegador não mostrar, desenha o botão oficial
       do Google em `buttonEl` (quando dado) e rejeita com GOOGLE_PROMPT_BLOCKED — o clique nesse botão entra direto.
       Erros: Error('GOOGLE_NOT_CONFIGURED' | 'GOOGLE_LOAD_FAILED' | 'GOOGLE_PROMPT_BLOCKED' | 'GOOGLE_TOKEN_INVALID') */
    async signInWithGoogle(buttonEl) {
      if (Cloud.enabled) {   // popup do Firebase direto no clique (sem await antes); GIS fica de alternativa se o SDK não carregou
        const pop = Cloud.popup();
        if (pop) return pop.then(u => set({id: 'fb_' + u.uid, provider: 'google', email: u.email || null, name: u.displayName || (u.email || '').split('@')[0] || 'Conta Google', picture: u.photoURL || null}),
          e => { console.warn('Cloud: popup do Firebase falhou:', e.code, e.message); const r = new Error('FIREBASE_SIGNIN_FAILED'); r.code = e.code; throw r; });
      }
      if (!AUTH_CONFIG.googleClientId) throw new Error('GOOGLE_NOT_CONFIGURED');
      await loadGsi();
      return new Promise((resolve, reject) => {
        gPending = {resolve, reject};
        google.accounts.id.prompt(n => {
          if (!(n.isNotDisplayed?.() || n.isSkippedMoment?.())) return;
          if (buttonEl) google.accounts.id.renderButton(buttonEl, {theme: 'outline', size: 'large', text: 'continue_with', locale: 'pt-BR'});
          if (gPending) { gPending = null; reject(new Error('GOOGLE_PROMPT_BLOCKED')); }
        });
      });
    },

    signOut() { Cloud.signOut(); set({...AUTH_GUEST}); }
  };
})();
