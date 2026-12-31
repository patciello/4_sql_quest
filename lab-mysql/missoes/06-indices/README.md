# Missão 6: índices

Três consultas da operação estão lendo linhas demais. Crie os índices que faltam. **Não mude as consultas.**

```sql
-- A. Pedidos pendentes recentes
SELECT id, data FROM pedidos WHERE status = 'pendente' AND data >= '2025-12-01';

-- B. Atendimento busca o cliente pelo e-mail
SELECT id, nome FROM clientes WHERE email = 'cliente1234@exemplo.com';

-- C. Unidades vendidas de um produto
SELECT SUM(quantidade) FROM itens_pedido WHERE produto_id = 5;
```

Para cada uma:
1. Antes de criar qualquer índice, rode `EXPLAIN ANALYZE` algumas vezes e anote o plano, as linhas lidas e o tempo.
2. Crie o índice.
3. Rode de novo e compare.

Metas do `check.sql`: A e B leem só perto do que devolvem; C responde apenas pelo índice, sem abrir as linhas da tabela. Crie no máximo três índices.

Pense: num índice de duas colunas, a ordem muda alguma coisa? E o que cada índice custa a um `INSERT`?
