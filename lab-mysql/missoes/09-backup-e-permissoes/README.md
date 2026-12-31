# Missão 9: backup que restaura e usuário que só lê

Tudo aqui é como `root`.

1. Faça o backup do banco `loja` com `mysqldump` (`--single-transaction --routines --triggers`).
2. Crie o banco `loja_copia` e restaure o backup nele.
3. Crie o usuário `leitor`, que só consegue fazer `SELECT` em `loja`.
4. Entre como `leitor` e tente um `UPDATE`: o banco precisa recusar. Cole o erro em `resultado.md`.

Para entrar no contêiner: `docker compose exec db bash`. Guarde os comandos do terminal no `resultado.md` e o SQL (banco e usuário) no `solucao.sql`. Não publique o arquivo de backup nem senhas que você usa em outro lugar.

Se outra missão alterar dados depois do backup, a comparação passa a falhar: refaça o backup.

```bash
docker compose exec -T db sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" loja' < missoes/09-backup-e-permissoes/check.sql
```
