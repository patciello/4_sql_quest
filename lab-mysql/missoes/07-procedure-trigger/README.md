# Missão 7: function, procedure e trigger

Automatize o fechamento de um pedido. Os nomes e parâmetros precisam ser exatamente estes.

1. **Function** `fn_total_pedido(p_pedido INT) RETURNS DECIMAL(12,2)`: soma dos itens (`quantidade * preco_unitario`) mais o frete.
2. **Trigger** em `pedidos`: sempre que o `status` mudar, grava uma linha em `historico_status`. Mudar só outra coluna não grava nada.
3. **Procedure** `sp_fechar_pedido(IN p_pedido INT, IN p_forma VARCHAR(20))`: para um pedido `pendente` e com itens, muda o status para `pago` e registra o pagamento com o total.

A procedure deve recusar, com `SIGNAL SQLSTATE '45000'` e uma mensagem clara, sem alterar nada:
- pedido que não existe;
- pedido que não está `pendente`;
- pedido sem itens.

Pense: o que acontece se o pagamento falhar depois de o status já ter mudado? E se duas pessoas fecharem o mesmo pedido ao mesmo tempo?

O `check.sql` cria pedidos de teste (ids a partir de 900001) e os apaga no fim.

Depois desta missão a trigger grava o histórico sozinha. Se for refazer a missão 4, recomece o laboratório do zero.
