-- Confere o estado do banco depois das duas mudanças.
SET NAMES utf8mb4;
SELECT 'pedidos' AS checagem, IF(COUNT(*) = 60000 AND SUM(CRC32(CONCAT_WS('|', id, status))) = 128768680035969, 'OK', 'FALHOU') AS resultado,
  IF(COUNT(*) = 60000 AND SUM(CRC32(CONCAT_WS('|', id, status))) = 128768680035969, '', 'Cancele só os pendentes feitos antes de 2024-01-01 e não mude outros pedidos.') AS dica
FROM pedidos
UNION ALL
SELECT 'histórico' AS checagem, IF(COUNT(*) = 61411 AND SUM(CRC32(CONCAT_WS('|', pedido_id, status))) = 131803036300081, 'OK', 'FALHOU') AS resultado,
  IF(COUNT(*) = 61411 AND SUM(CRC32(CONCAT_WS('|', pedido_id, status))) = 131803036300081, '', 'Uma linha cancelado para cada pedido que você cancelou, e nenhuma a mais. Pense na ordem: antes ou depois do UPDATE?') AS dica
FROM historico_status
UNION ALL
SELECT 'preços' AS checagem, IF(COUNT(*) = 200 AND SUM(CRC32(CONCAT_WS('|', id, preco))) = 410560294831, 'OK', 'FALHOU') AS resultado,
  IF(COUNT(*) = 200 AND SUM(CRC32(CONCAT_WS('|', id, preco))) = 410560294831, '', 'Reajuste 8% só em Periféricos, uma única vez, com 2 casas.') AS dica
FROM produtos
UNION ALL
SELECT 'itens vendidos' AS checagem, IF(COUNT(*) = 149856 AND SUM(CRC32(CONCAT_WS('|', id, pedido_id, produto_id, quantidade, preco_unitario))) = 322629497130767, 'OK', 'FALHOU') AS resultado,
  IF(COUNT(*) = 149856 AND SUM(CRC32(CONCAT_WS('|', id, pedido_id, produto_id, quantidade, preco_unitario))) = 322629497130767, '', 'Os itens já vendidos não podem mudar.') AS dica
FROM itens_pedido;
