'use strict';
/* SQL Quest — progresso na nuvem (Firebase Auth + Firestore, doc users/{uid} = {state, drafts, updatedAt}).
   Só liga quando FIREBASE_CONFIG (firebase-config.js) tem apiKey; senão tudo aqui é no-op e o app fica só no localStorage.
   O localStorage continua sendo a cópia de trabalho: offline nada muda, e a próxima gravação online envia tudo. */

/* Junta dois progressos sem perder nada: listas viram união, números o maior, booleanos OU,
   textos (lição atual, SQL do projeto, rascunhos) vêm do lado mais novo; chaves que só um lado tem ficam. */
function mergeProgress(newer, older) {
  if (newer === undefined || newer === null) return older;
  if (older === undefined || older === null) return newer;
  if (Array.isArray(newer) && Array.isArray(older)) {
    const seen = new Set(newer.map(x => JSON.stringify(x)));
    return newer.concat(older.filter(x => !seen.has(JSON.stringify(x))));
  }
  if (typeof newer === 'number' && typeof older === 'number') return Math.max(newer, older);
  if (typeof newer === 'boolean' && typeof older === 'boolean') return newer || older;
  if (typeof newer === 'object' && typeof older === 'object' && !Array.isArray(newer) && !Array.isArray(older)) {
    const out = {};
    for (const k of new Set([...Object.keys(older), ...Object.keys(newer)])) out[k] = mergeProgress(newer[k], older[k]);
    return out;
  }
  return newer;
}
/* simulados: mais recentes primeiro, no máximo 10 (como em app.js) */
const mergeState = (newer, older) => {
  const s = mergeProgress(newer, older);
  if (Array.isArray(s.exams)) s.exams = s.exams.sort((a, b) => String(b.d).localeCompare(String(a.d))).slice(0, 10);
  return s;
};

const Cloud = (() => {
  const VER = 'https://www.gstatic.com/firebasejs/10.14.1/';
  const on = typeof FIREBASE_CONFIG !== 'undefined' && !!FIREBASE_CONFIG.apiKey;
  let fb = null, sdk = null, timer = null, ready = null;  // ready = uid já juntado com a nuvem; antes disso não grava (não sobrescreve a nuvem com menos)
  const load = () => fb || (fb = Promise.all(['app', 'auth', 'firestore'].map(m => import(VER + `firebase-${m}.js`)))
    .then(([app, auth, fs]) => {
      const a = app.initializeApp(FIREBASE_CONFIG);
      return sdk = {auth, fs, A: auth.getAuth(a), D: fs.getFirestore(a)};
    }).catch(e => { fb = null; throw e; }));
  const user = async () => { const f = await load(); await f.A.authStateReady(); return f.A.currentUser; };
  const atKey = uid => 'sqlquest_sync_at:' + uid;
  const pendKey = uid => 'sqlquest_reset_pending:' + uid;  // apagar da nuvem falhou: refaz antes da próxima junção

  let notify = () => {};  // recebe {at} (gravou) ou {err} (código do Firebase, ou app/… quando é o app que desiste)
  /* offline ou bloqueado, o Firestore fica pendente sem erro: avisa depois de 10 s */
  const watched = async fn => {
    const t = setTimeout(() => notify({err: 'app/sem-resposta'}), 10000);
    try { return await fn(); }
    catch (e) { console.warn('Cloud:', e); notify({err: e.code || e.message || String(e)}); throw e; }
    finally { clearTimeout(t); }
  };
  const isUser = (u, uid) => { if (u && u.uid === uid) return true; notify({err: u ? 'app/conta-diferente' : 'app/sem-usuario'}); return false; };

  return {
    enabled: on,
    onStatus(fn) { notify = fn; },
    /* popup do Firebase; SÍNCRONO (sem await antes) para valer como gesto do usuário e não ser bloqueado.
       Devolve null se o SDK ainda não carregou (é pré-carregado abaixo); aí vale o caminho do GIS. */
    popup() {
      if (!sdk) return null;
      return sdk.auth.signInWithPopup(sdk.A, new sdk.auth.GoogleAuthProvider()).then(r => r.user);
    },
    /* entra no Firebase com o ID token do Google (GIS) e devolve o uid do Firebase */
    async signIn(idToken) {
      const f = await load();
      const {signInWithCredential, signInWithPopup, GoogleAuthProvider} = f.auth;
      try { return (await signInWithCredential(f.A, GoogleAuthProvider.credential(idToken))).user.uid; }
      catch (e) {
        console.warn('Cloud: signInWithCredential falhou:', e.code, e.message);
        // client ID do GIS não aceito pelo Firebase (ou Google/domínio não ativados): tenta o popup do próprio Firebase
        if (!['auth/invalid-credential', 'auth/operation-not-allowed', 'auth/unauthorized-domain'].includes(e.code)) throw e;
        return (await signInWithPopup(f.A, new GoogleAuthProvider())).user.uid;
      }
    },
    preload() { load().catch(() => {}); },
    signOut() { if (on && fb) fb.then(f => f.auth.signOut(f.A)).catch(() => {}); },

    /* lê a nuvem e junta com o local (conta + convidado) dentro de state/drafts; devolve true se algo mudou */
    async pull(uid, state, drafts, guest) {
      if (!on) return false;
      ready = null;  // ao reler (volta à aba), não grava por cima da nuvem antes de juntar
      return watched(async () => {
      const u = await user(); if (!isUser(u, uid)) return false;
      const f = await load();
      if (localStorage.getItem(pendKey(uid))) { await f.fs.deleteDoc(f.fs.doc(f.D, 'users', uid)); localStorage.removeItem(pendKey(uid)); }
      const snap = await f.fs.getDoc(f.fs.doc(f.D, 'users', uid));
      const cloud = snap.exists() ? snap.data() : {};
      let localAt = 0; try { localAt = +localStorage.getItem(atKey(uid)) || 0; } catch (e) {}
      const cloudAt = cloud.updatedAt?.toMillis?.() || 0;
      const [nS, oS, nD, oD] = cloudAt > localAt ? [cloud.state, state, cloud.drafts, drafts] : [state, cloud.state, drafts, cloud.drafts];
      const before = JSON.stringify([state, drafts]);
      Object.assign(state, mergeState(mergeState(nS || {}, oS || {}), guest.state || {}));
      Object.assign(drafts, mergeProgress(mergeProgress(nD || {}, oD || {}), guest.drafts || {}));
      ready = uid;
      return before !== JSON.stringify([state, drafts]);
      });
    },

    /* Reiniciar: apaga users/{uid}; devolve false (e marca pendente) se offline/falhou. Cancela o push agendado. */
    async reset(uid) {
      if (!on) return true;
      clearTimeout(timer);
      try { localStorage.setItem(pendKey(uid), '1'); } catch (e) {}
      try {
        const u = await user(); if (!u || u.uid !== uid) return false;
        const f = await load();
        await f.fs.deleteDoc(f.fs.doc(f.D, 'users', uid));
        try { localStorage.removeItem(pendKey(uid)); } catch (e) {}
        return true;
      } catch (e) { console.warn('Cloud:', e); return false; }
    },

    /* grava com debounce depois de save(); falha (offline) fica para a próxima gravação, o local já tem tudo */
    push(uid, state, drafts) {
      if (!on) return;
      try { localStorage.setItem(atKey(uid), String(Date.now())); } catch (e) {}
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (ready !== uid) return;  // a junção ainda não terminou ou falhou (o pull já avisou)
        watched(async () => {
          const u = await user(); if (!isUser(u, uid)) return;
          const f = await load();
          await f.fs.setDoc(f.fs.doc(f.D, 'users', uid), {state, drafts, updatedAt: f.fs.serverTimestamp()});
          notify({at: Date.now()});
        }).catch(() => {});
      }, 2000);
    }
  };
})();

if (Cloud.enabled) Cloud.preload();
if (typeof module !== 'undefined') module.exports = {mergeProgress, mergeState};
