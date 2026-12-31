'use strict';
/* SQL Quest — autenticação.
   Duas formas: convidado e Google (com Firebase ligado, o Firebase valida o login e o progresso vai para a nuvem).
   Não há mais entrada por e-mail e senha; perfis antigos ('e_...') continuam neste navegador e podem ser reabertos. */

const AUTH_CONFIG = {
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

  /* perfil antigo de e-mail entrando com Google: copia o progresso para a conta; as chaves 'e_' não são alteradas */
  function copiaPerfilAntigo(de, para) {
    const le = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
    for (const [p, junta] of [['sqlquest2', mergeState], ['sqlquest2_drafts', mergeProgress]])
      localStorage.setItem(`${p}:${para}`, JSON.stringify(junta(le(`${p}:${para}`), le(`${p}:${de}`))));
  }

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
        Cloud.signIn(credential).then(uid => { try { set({id: 'fb_' + uid, provider: 'google', email: c.email || null, name: c.name || (c.email || '').split('@')[0] || 'Conta Google', picture: c.picture || null}); p?.resolve(); } catch (e) { p?.reject(e); } },
          e => { console.warn('Cloud: entrada no Firebase falhou:', e.code, e.message); const r = new Error('FIREBASE_SIGNIN_FAILED'); r.code = e.code; p?.reject(r); });
        return;
      }
      set({id: 'g_' + c.sub, provider: 'google', email: c.email || null, name: c.name || (c.email || '').split('@')[0] || 'Conta Google', picture: c.picture || null});
      p?.resolve();
    } catch (e) { p?.reject(e.message === 'COPY_FAILED' ? e : new Error('GOOGLE_TOKEN_INVALID')); }
  }

  function set(next) {
    if (session.provider === 'email' && next.provider === 'google') {
      try { copiaPerfilAntigo(session.id, next.id); } catch (e) { throw new Error('COPY_FAILED'); }
    }
    session = next;
    try { next.provider === 'guest' ? localStorage.removeItem(AUTH_KEY) : localStorage.setItem(AUTH_KEY, JSON.stringify(next)); } catch (e) { /* sem storage */ }
    listeners.forEach(fn => { try { fn(session); } catch (e) { /* ouvinte com erro não derruba os outros */ } });
  }

  return {
    current: () => session,
    isGuest: () => session.provider === 'guest',
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    /* reabre um perfil antigo de e-mail que já existe neste navegador */
    resume(id, name, email) {
      if (id.startsWith('e_')) set({id, provider: 'email', email, name});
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
