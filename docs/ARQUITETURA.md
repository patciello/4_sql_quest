# Arquitetura do 4 SQL Quest

Site estático em JavaScript puro, publicado no GitHub Pages a partir da `main`. Não há etapa de build nem servidor próprio. Também abre por duplo clique (`file://`).

## Onde fica cada coisa

| Arquivo | Função |
|---|---|
| `index.html`, `styles.css` | Página e estilos; a ordem dos `<script>` é a ordem de dependência |
| `content.js`, `content_sb.js`, `content_extra.js`, `content_a3.js` | Exercícios e dados (`SEEDS`). Em `content_a3.js`: `requer`, `lista`, `plano` e `semOculto` |
| `metrica.js` | Métricas anônimas, desligadas (`METRICA.url` vazia). Ligar acrescenta o parágrafo no aviso de privacidade |
| `outros.js` | Painel "E nos outros bancos?" (por id de exercício). Os exemplos de MySQL são conferidos por `tools/testa_mysql.cjs` num MySQL 8.4 |
| `roadmap.js` | Organização das 5 fases |
| `app.js` | Editor, execução, correção (`validate`, `execQuery`, `execScript`, `guardQuery`), simulado e projeto |
| `variantes.js` | Teste oculto (outros dados) |
| `prazo.js` | Interrompe SQL sem fim (Web Worker) |
| `lab.js`, `explicacoes.js`, `videos_hc.js` | Passo a passo, explicações e vídeos |
| `dashboard.js`, `meta.js`, `revisao.js`, `diagnostico.js`, `busca.js` | Roadmap, meta diária, revisão dos erros, diagnóstico e busca |
| `login.js`, `auth.js`, `cloud.js`, `firebase-config.js`, `firestore.rules` | Conta e progresso na nuvem |
| `storage.js`, `db/` | Histórico local em SQLite |
| `pwa.js`, `sw.js`, `manifest.webmanifest` | App instalável e offline |
| `vendor/` | sql.js 1.8.0 (SQLite), CodeMirror e JSZip |

## Correção de um exercício

Cada execução monta um SQLite novo em memória, então nada vaza de uma tentativa para outra.

1. **Consulta:** roda a do aluno e o gabarito e compara o resultado (colunas, linhas e valores; a ordem só quando o exercício pede).
2. **Script:** roda o script e compara a consulta de verificação (`check`). `mustFail` e `mustPass` testam as restrições.
3. **Teste oculto** (`variantes.js`): repete a comparação sem parte das linhas, com linhas novas e, em alguns exercícios, com valores no limite do enunciado.

## Como adicionar um exercício

1. Acrescente o item em um `content*.js`, com um `id` novo. O progresso é salvo pelo `id`: nunca renomeie nem reaproveite um.
2. Se houver `>`, `>=` ou outra fronteira, acrescente a linha correspondente em `FRONTEIRA` (`variantes.js`).
3. Rode `npm test`.

## Publicar

Ao mudar qualquer arquivo do app, aumente `VERSION` em `sw.js`. Arquivo novo entra no `index.html` e na lista de cache do `sw.js`.

## Testes

`npm ci && npm test`. O GitHub Actions roda o mesmo a cada push e pull request.
