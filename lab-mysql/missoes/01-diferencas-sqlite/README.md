# Missão 1: o que muda do SQLite para o MySQL

Escreva no MySQL, como views, consultas que você já sabe fazer no site. Os nomes das views e das colunas são conferidos.

1. `m1_clientes` (`id`, `rotulo`, `pedidos`): clientes com `id` até 100. O rótulo é `Nome - Cidade/UF`; `pedidos` é a quantidade de pedidos, 0 para quem não tem. Use `CONCAT` e `IFNULL`.
2. `m1_frete_mensal` (`mes`, `frete`): soma do frete de todos os pedidos de 2025, por mês no formato `AAAA-MM`. Use `DATE_FORMAT`.
3. `m1_ranking` (`id`, `rank`, `preco`): produtos fora da categoria `Periféricos` (a missão 4 muda o preço dela) nas posições 1 a 10 por preço, do mais caro para o mais barato, com `RANK()`. `rank` é palavra reservada: precisa de crase.
4. `m1_situacao` (`cliente_id`, `cancelados`, `pendentes`): quantos pedidos `cancelado` e quantos `pendente` cada cliente teve em 2025. Entra quem tem pelo menos um dos dois, com 0 onde faltar. O MySQL não tem `FULL JOIN`: simule.
5. Crie a tabela `m1_anotacoes` (`id` numerado pelo banco, `texto`).

Para o seu `solucao.sql` poder rodar de novo, use `CREATE OR REPLACE VIEW` e `CREATE TABLE IF NOT EXISTS`.

Depois, escreva em `resultado.md` como cada consulta ficaria no SQLite.
