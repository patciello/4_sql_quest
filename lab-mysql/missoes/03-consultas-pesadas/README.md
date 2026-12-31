# Missão 3: consultas pesadas

A diretoria quer cinco respostas. Crie **uma view por pergunta**, com os nomes e as colunas abaixo, na ordem.

Regras comuns:
- Receita de um item = `quantidade * preco_unitario` (frete fora, salvo na pergunta 5).
- Nas perguntas 1 a 4 contam só pedidos com status `entregue`. Na 3, um pedido entregue sem itens também é um pedido, de valor 0.
- Use pelo menos uma CTE e uma window function ao longo da missão.

| View | Pergunta | Colunas |
|---|---|---|
| `m3_q1` | Quanto entrou em cada mês de 2025? | `mes` (`'2025-01'`), `receita` |
| `m3_q2` | Quais os 3 produtos de maior receita em cada categoria (todo o período)? Empate: menor id primeiro. | `categoria`, `posicao`, `produto_id`, `receita` |
| `m3_q3` | Por estado do cliente: quantos clientes compraram, quantos pedidos e qual o valor médio por pedido? | `estado`, `clientes`, `pedidos`, `ticket_medio` (2 casas) |
| `m3_q4` | Os 10 clientes que mais gastaram em 2025 e quanto da receita de 2025 eles somam até cada posição. Empate: menor id primeiro. | `posicao`, `cliente_id`, `total`, `pct_acumulado` (% da receita de 2025, 2 casas) |
| `m3_q5` | Conciliação: em quais pedidos `pago`, `enviado` ou `entregue` o total pago difere do total do pedido (itens + frete)? | `pedido_id`, `total_pedido`, `total_pago`, `diferenca` (pago − pedido) |

Pense antes: o que acontece com uma soma quando você junta duas tabelas que têm várias linhas por pedido? E com um pedido sem item?
