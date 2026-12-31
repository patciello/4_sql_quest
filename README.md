# SQL Quest

[![testes](https://github.com/patciello/4_sql_quest/actions/workflows/testes.yml/badge.svg)](https://github.com/patciello/4_sql_quest/actions/workflows/testes.yml)

> **Status: em desenvolvimento progressivo.** O projeto cresce por etapas: novas lições, fases e recursos entram aos poucos, e partes ainda são protótipo. Veja a seção [Limitações atuais](#limitações-atuais) antes de confiar em algum recurso.

Plataforma gratuita para aprender SQL do zero, com teoria, esquema visual, editor com validação automática, simulado preparatório para o exame Oracle e um projeto prático (BiblioTech).

## Como usar

O SQL Quest é um site estático. Não precisa de servidor, Python ou instalação:

1. Baixe ou clone o repositório.
2. Dê duplo clique em `index.html` (ou abra o arquivo no navegador).
3. O SQLite (sql.js), o editor (CodeMirror) e o JSZip vêm na pasta `vendor/`. Se a pasta faltar, o app busca as mesmas versões no CDN. Aberto por duplo clique (`file://`), o navegador bloqueia a leitura do `.wasm` local, então nesse caso o arquivo do SQLite vem do CDN e é preciso internet; servido por HTTP, funciona sem internet.

### Instalar como app (PWA) e usar offline

Pelo endereço publicado (https://patciello.github.io/4_sql_quest/) ou por um servidor local (`python -m http.server`), o navegador oferece **instalar** o SQL Quest como app: botão "Instalar app" na barra lateral, ou o menu do Chrome/Edge em computador e Android ("Instalar app" / "Adicionar à tela inicial"); no iPhone, Compartilhar → Adicionar à Tela de Início. Depois da primeira visita online, o app abre e roda SQL **sem internet** (o app e as bibliotecas de `vendor/` ficam guardados no cache). Só os vídeos narrados precisam de rede. Abrir `index.html` direto do disco (`file://`) continua funcionando, mas sem o modo offline.

## O que tem hoje

- **Roadmap em 5 fases**, cada uma com objetivo claro:
  1. **Fundamentos**: SELECT, WHERE, ORDER BY, limites, alias (`AS`) e `COUNT`.
  2. **Juntar e resumir**: JOINs, NULLs (`IS NULL` e `IS NOT NULL` ficam aqui), GROUP BY e HAVING.
  3. **Alterar dados e estruturas**: INSERT, UPDATE, DELETE, CREATE, ALTER e DROP.
  4. **SQL avançado**: window functions, CTEs, modelagem dimensional (star schema), subqueries e operadores de conjunto.
  5. **Preparação para o exame Oracle + Projeto real**: domínios do exame Oracle SQL (1Z0-071) e o projeto BiblioTech.
- **Lab visual**: recolhido dentro de cada exercício das fases 2 a 4 (tabelas calculadas no mesmo banco do exercício) e das lições da fase 1 (incluindo Alias e COUNT); mostra a consulta rodando etapa por etapa.
- **Treino extra (64 itens)**: 12 exercícios de consultas básicas, 17 de JOIN/NULL/agregações, 9 de INSERT/UPDATE/DELETE/DDL, 16 de subqueries/CASE/conjuntos/janelas e um quiz de 10 pegadinhas de lógica SQL, distribuídos nas fases 1 a 4.
- **Lições com conceito, esquema visual e amostra dos dados**, seguidas de um desafio no editor SQL.
- **Validação por resultado**: o app compara o resultado da sua consulta com o gabarito. Qualquer consulta equivalente é aceita, não só o texto idêntico. Há dica e solução para cada etapa; ver a solução pede confirmação e tira o exercício da conta de acertos de primeira.
- **Explicações passo a passo** recolhidas por padrão, para você tentar antes de ver a resposta.
- **Vídeos narrados** próprios em alguns exercícios, num player flutuante que pode ser minimizado.
- **Simulado Oracle**: 20 questões sorteadas, sem limite de tempo, aprovação com 65% de acertos.
- **Projeto BiblioTech**: um banco de biblioteca construído etapa por etapa a partir das suas consultas aprovadas. Você pode baixar o pacote `.zip` com o esquema, as cargas de dados, as consultas e um script em Python.
- **Progresso e métricas no navegador**: o progresso e os rascunhos do editor ficam no `localStorage`. Um histórico de tentativas, conclusões e simulados é guardado num SQLite local, consultável com `Store.query(...)` no console.

## Limitações atuais

- **Login é só demonstração.** O cadastro por e-mail não verifica senha. O login com Google funciona em `https://patciello.github.io`, mas, sem backend, só identifica o perfil: a assinatura do token não é verificada. Qualquer e-mail válido entra, e o progresso fica somente no navegador. Limpar os dados do site apaga tudo.
- **Sincronização entre dispositivos só com Firebase.** Enquanto `firebase-config.js` estiver vazio, o progresso fica só no navegador. Veja "Progresso na nuvem (Firebase)" abaixo.

## Progresso na nuvem (Firebase)

Com o Firebase ligado, quem entra com Google tem o progresso e os rascunhos salvos em `users/{uid}` no Firestore. Ao entrar, o app junta a nuvem com o que já está no navegador (da conta e do modo convidado) sem perder nada: itens concluídos somados, contadores pelo maior valor, textos pelo lado mais recente. Offline, o app segue no `localStorage` e sincroniza quando a conexão volta.

Para ligar:

1. No [Console do Firebase](https://console.firebase.google.com), crie ou abra o projeto e adicione um app Web. Copie o objeto de config para `firebase-config.js`.
2. Em **Authentication > Sign-in method**, ative o Google. Se o projeto do Firebase não for o mesmo projeto do Google Cloud do `googleClientId` de `auth.js`, adicione esse client ID em "Permitir IDs de cliente de projetos externos".
3. Em **Authentication > Settings > Authorized domains**, inclua `patciello.github.io`.
4. Em **Firestore Database**, crie o banco. Na aba **Regras**, apague o conteúdo, cole o arquivo `firestore.rules` inteiro e clique em **Publicar**.
- **Conteúdo em expansão.** Nem todas as fases têm o mesmo número de lições, e alguns temas (como PL/SQL e otimização de consultas) ainda não estão cobertos.
- **Banco de exercícios é SQLite.** Os exercícios seguem SQL padrão. Os temas específicos da Oracle aparecem no simulado e no projeto, não como execução em Oracle.

## Estrutura do projeto

```
SQL_Quest/
├── index.html          # ponto de entrada (abrir no navegador)
├── app.js              # interface, navegação, editor, validação, simulado
├── content.js          # lições e exercícios
├── content_sb.js       # trilha prática (SQL com o banco de exemplo)
├── content_extra.js    # treino extra: 54 exercícios + quiz de lógica, e as lições Alias e COUNT da fase 1
├── lab.js              # lab visual (consulta passo a passo)
├── pwa.js              # registro do service worker e botão de instalar
├── sw.js               # service worker (cache offline)
├── manifest.webmanifest # manifesto do PWA
├── icons/              # ícones do PWA (gerados por tools/gerar_icones.py)
├── tools/              # utilitários (gerador de ícones)
├── roadmap.js          # organização das 5 fases
├── explicacoes.js      # explicações passo a passo
├── videos_hc.js        # vídeos narrados por exercício
├── dashboard.js        # roadmap e métricas
├── auth.js             # sessão (demonstração)
├── login.js            # tela de login e cartão da conta
├── storage.js          # histórico local em SQLite (sql.js)
├── icons.js            # ícones
├── styles.css          # estilos
├── db/
│   ├── schema.sql      # esquema do histórico (fonte única)
│   └── schema.js       # cópia do schema.sql em JS (gerada, não editar à mão)
├── assets/fonts/       # fontes locais (woff2)
├── vendor/             # sql.js (+ .wasm), CodeMirror e JSZip servidos junto do app
├── sqlquest/           # versão anterior em Python/Streamlit (não é usada pelo index.html)
├── tests/              # testes da versão Python + run_gabaritos.mjs (confere todos os exercícios)
└── docs/
    ├── ARQUITETURA.md
    ├── GUIA_DE_ESTILO.md
    └── BANCO_E_LOGIN.md
```

Sobre `sqlquest/`, `app.py` e `tests/test_core.py`: são da primeira versão (Streamlit). Continuam no repositório como referência, mas a versão atual é a do site estático.

### Rodar os testes

Precisa de Node 22 ou mais novo:

    npm ci
    npm test

`npm test` confere os gabaritos, o teste oculto, versões alteradas de cada solução e as demais funções. O GitHub Actions roda o mesmo a cada push.

### Publicar uma nova versão do PWA

Quando mudar qualquer arquivo do app, aumente `VERSION` em `sw.js` para o cache antigo ser descartado. Online, o app já busca a versão mais nova dos arquivos; a mudança de versão garante a limpeza do cache e o aviso "App atualizado".

## Documentação

- [`docs/BANCO_E_LOGIN.md`](docs/BANCO_E_LOGIN.md): como o histórico e o login estão montados e como ligar um backend.
- [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md): decisões de stack e como adicionar lições.
- [`docs/GUIA_DE_ESTILO.md`](docs/GUIA_DE_ESTILO.md): paleta, tipografia e layout.

## Próximos passos

- Ligar um backend real para contas e sincronização de progresso.
- Ampliar as lições e incluir os temas que faltam (LAG/LEAD, PL/SQL e otimização de consultas).
- Melhorar a verificação das respostas com casos de teste ocultos.

## Licença

MIT. Veja [`LICENSE`](LICENSE).
