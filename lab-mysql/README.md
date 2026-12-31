# Laboratório MySQL

Um MySQL 8.4 de verdade, com uma loja fictícia de 60 mil pedidos, para praticar o que não cabe no navegador. O SQL das missões é seu: aqui há o ambiente, os dados, os enunciados e a verificação.

Precisa de Docker (no Windows, Docker Desktop ou Docker no WSL).

## Subir

```bash
cd lab-mysql
cp .env.example .env      # troque as senhas
docker compose up -d --wait
```

A primeira subida demora alguns minutos, porque gera os dados. Para conferir:

```bash
docker compose exec db sh -c 'mysql -ualuno -p"$MYSQL_PASSWORD" loja -e "SELECT (SELECT COUNT(*) FROM clientes) clientes, (SELECT COUNT(*) FROM produtos) produtos, (SELECT COUNT(*) FROM pedidos) pedidos, (SELECT COUNT(*) FROM itens_pedido) itens, (SELECT COUNT(*) FROM pagamentos) pagamentos"'
```

Esperado: 2000 clientes, 200 produtos, 60000 pedidos, 149856 itens e 52749 pagamentos.

No DBeaver: host `127.0.0.1`, porta `3307`, banco `loja`, usuário `aluno`, a senha do `.env`.

## Missões

| # | Missão |
|---|---|
| 1 | [Diferenças do SQLite](missoes/01-diferencas-sqlite/) |
| 2 | [Tipos de dados](missoes/02-tipos-de-dados/) |
| 3 | [Consultas pesadas](missoes/03-consultas-pesadas/) |
| 4 | [Alteração segura](missoes/04-alteracao-segura/) |
| 5 | [Upsert](missoes/05-upsert/) |
| 6 | [Índices](missoes/06-indices/) |
| 7 | [Function, procedure e trigger](missoes/07-procedure-trigger/) |
| 8 | [Travas](missoes/08-travas/) |
| 9 | [Backup e permissões](missoes/09-backup-e-permissoes/) |

As missões 8 e 9 são feitas e verificadas como `root` (o README de cada uma mostra como).

Em cada uma: leia o `README.md`, escreva o seu SQL em `solucao.sql`, rode e verifique. Depois preencha o `resultado.md`.

```bash
docker compose exec -T db sh -c 'mysql -ualuno -p"$MYSQL_PASSWORD" loja' < missoes/03-consultas-pesadas/solucao.sql
docker compose exec -T db sh -c 'mysql -ualuno -p"$MYSQL_PASSWORD" loja' < missoes/03-consultas-pesadas/check.sql
```

## Recomeçar do zero

Os scripts de `init/` só rodam com o volume vazio. Para gerar tudo de novo:

```bash
docker compose down -v    # APAGA todos os dados do laboratório
docker compose up -d --wait
```

## Por que `log_bin_trust_function_creators`

Com o log binário ligado, o MySQL só deixa um administrador criar função e trigger, para proteger a replicação. Aqui não há replicação, então o laboratório libera para o usuário `aluno`. Não copie essa opção para um servidor de produção.
