# Missão 2: escolher o tipo certo

1. Crie `m2_float` e `m2_decimal`, cada uma com uma coluna `valor` (`FLOAT` numa, `DECIMAL(10,2)` na outra), e grave 1000 linhas com `0.10` em cada. Compare `SUM(valor)`.
2. Crie `m2_evento` (`quando_datetime DATETIME`, `quando_timestamp TIMESTAMP`). Com `SET time_zone = '-03:00'`, grave uma linha com `2026-01-01 12:00:00` nas duas. Depois leia com `SET time_zone = '+00:00'`.
3. Crie `m2_texto` (`texto VARCHAR(100)`) em `utf8mb4` e grave uma linha com o emoji 😀.

Faça o `solucao.sql` poder rodar de novo (comece com `DROP TABLE IF EXISTS`). Anote em `resultado.md` o que viu e por quê.
