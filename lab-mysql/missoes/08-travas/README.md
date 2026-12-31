# Missão 8: quem está bloqueando?

Faça com **dois terminais**, como `root`:

```bash
docker compose exec db sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" loja'
```

1. Terminal A: `START TRANSACTION;` e um `UPDATE` no produto 1, sem `COMMIT`.
2. Terminal B: outro `UPDATE` no produto 1. Ele fica esperando.
3. Em um terceiro terminal (ou depois de o B desistir e tentar de novo), descubra quem bloqueia quem, com `performance_schema.data_lock_waits`, `data_locks` e `threads`.
4. Transforme a consulta na view `m8_bloqueios` (`bloqueado`, `bloqueador`, `tabela`), onde as duas primeiras são os números de conexão (os de `SHOW PROCESSLIST`).
5. Termine com `ROLLBACK` no terminal A e veja o B seguir.

A verificação cria o bloqueio sozinha, com dois eventos agendados, e confere a sua view. Leva uns 8 segundos e precisa rodar como `root`:

```bash
docker compose exec -T db sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" loja' < missoes/08-travas/check.sql
```

Em `resultado.md`, escreva o passo a passo para outra pessoa repetir.
