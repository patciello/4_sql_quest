# Login e histórico de métricas

O app é um site estático, sem servidor próprio. Há dois modos: **sem conta** (progresso no navegador) e **Google** (progresso também no Firestore). Não há entrada por e-mail e senha.

## Arquivos

| Arquivo | Papel |
|---|---|
| `auth.js` | `Auth`: sessão: convidado ou Google. |
| `login.js` | Cartão da conta na barra lateral e tela de login. |
| `db/schema.sql` | Esquema SQL (fonte única): `users`, `progress`, `attempts`, `exams`, `exam_answers` + views `v_daily_activity` e `v_user_metrics`. |
| `db/schema.js` | Cópia de `schema.sql` como string JS (o navegador não lê `.sql` em `file://`). **Gerado**, não edite. |
| `storage.js` | `Store`: abre o esquema num SQLite (sql.js) guardado no `localStorage` e registra tentativas, conclusões e simulados. |

Ordem de carga em `index.html`: `auth.js` → `db/schema.js` → `storage.js` → conteúdo → `dashboard.js` → `login.js` → `app.js`.

## O que funciona hoje

- Progresso separado por usuário: convidado usa `sqlquest2`; quem entra usa `sqlquest2:<id>`.
- Cada execução/resposta vira uma linha em `attempts`; a primeira conclusão de um item vira uma linha em `progress`; cada simulado vira uma linha em `exams`.
- Consultas no console do navegador: `Store.query('SELECT * FROM v_user_metrics')`.

## Ligar a nuvem (Firebase)

Com o Firebase ligado, quem entra com Google tem o progresso e os rascunhos salvos em `users/{uid}` no Firestore. Ao entrar, o app junta a nuvem com o que já está no navegador sem perder nada.

Para ligar:

1. No [Console do Firebase](https://console.firebase.google.com), crie ou abra o projeto e adicione um app Web. Copie o objeto de config para `firebase-config.js`.
2. Em **Authentication > Sign-in method**, ative o Google. Se o projeto do Firebase não for o mesmo projeto do Google Cloud do `googleClientId` de `auth.js`, adicione esse client ID em "Permitir IDs de cliente de projetos externos".
3. Em **Authentication > Settings > Authorized domains**, inclua `patciello.github.io`.
4. Em **Firestore Database**, crie o banco. Na aba **Regras**, apague o conteúdo, cole o arquivo `firestore.rules` inteiro e clique em **Publicar**.

## Perfis antigos de e-mail

Versões anteriores permitiam "entrar" com qualquer e-mail, sem verificar senha. Esses perfis (`sqlquest2:e_*`) continuam no navegador: a tela de login os lista para reabrir. Ao entrar com Google a partir de um deles, o progresso é copiado para a conta; as chaves antigas não são alteradas.

## Limites

- Sem o Firebase (`firebase-config.js` vazio), o token do Google só é decodificado no navegador, sem verificar a assinatura.
- O histórico (`Store`) fica só neste navegador.

## Alterar o esquema

Edite `db/schema.sql`, aumente `schema_version` e regenere `db/schema.js`:

```bash
python3 -I - <<'EOF'
src = open('db/schema.sql', encoding='utf-8').read()
esc = src.replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')
open('db/schema.js', 'w', encoding='utf-8').write(
  "/* GERADO a partir de db/schema.sql — não edite à mão (ver docs/BANCO_E_LOGIN.md). */\n"
  "const SCHEMA_SQL = `" + esc + "`;\n")
EOF
```
