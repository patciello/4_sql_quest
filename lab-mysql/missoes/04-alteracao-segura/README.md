# Missão 4: alteração segura

Duas mudanças pedidas pela operação, em um banco que "está em produção":

1. **Cancelar** os pedidos `pendente` feitos antes de `2024-01-01` e registrar em `historico_status` uma linha `cancelado` para cada um deles.
2. **Reajustar em 8%** o preço dos produtos da categoria `Periféricos` (arredonde para 2 casas). O preço dos itens já vendidos não muda.

Como fazer, em cada mudança:
1. Antes, um `SELECT` com o mesmo filtro, para saber quantas linhas serão afetadas. Anote.
2. `START TRANSACTION`.
3. Altere e confira (`ROW_COUNT()`, novos `SELECT`).
4. `COMMIT` se bateu; `ROLLBACK` se não.

Atenção: `ALTER`, `DROP` e `TRUNCATE` confirmam a transação sozinhos, e o `ROLLBACK` não os desfaz. Se errar e já tiver confirmado, recomece o laboratório do zero (veja o README principal).
