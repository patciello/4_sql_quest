# Missão 5: carga que pode rodar duas vezes

O estoque chega em arquivos, e às vezes o mesmo arquivo é processado duas vezes.

Crie `m5_estoque` (`produto_id`, `quantidade`) e aplique as duas cargas, nesta ordem, com `INSERT ... ON DUPLICATE KEY UPDATE`:

| Carga | produto_id | quantidade |
|---|---|---|
| 1 | 1, 2, 3 | 10, 20, 30 |
| 2 | 3, 4 | 35, 40 |

A quantidade que chega **substitui** a anterior. Rode o `solucao.sql` **duas vezes** e só então o `check.sql`.

No MySQL 8.4, dê um apelido às linhas novas (`VALUES (...) AS novo`) para usá-las no `UPDATE`.
