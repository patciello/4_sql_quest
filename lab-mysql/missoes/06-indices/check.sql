-- Confere os planos com EXPLAIN, sem olhar o nome nem as colunas dos seus índices.
SET NAMES utf8mb4;
SET SESSION explain_json_format_version = 1;
ANALYZE TABLE pedidos, clientes, itens_pedido;

EXPLAIN FORMAT=JSON INTO @a SELECT id, data FROM pedidos WHERE status = 'pendente' AND data >= '2025-12-01';
EXPLAIN FORMAT=JSON INTO @b SELECT id, nome FROM clientes WHERE email = 'cliente1234@exemplo.com';
EXPLAIN FORMAT=JSON INTO @c SELECT SUM(quantidade) FROM itens_pedido WHERE produto_id = 5;

SELECT 'A' AS consulta,
  IF(JSON_EXTRACT(@a, '$.query_block.table.rows_examined_per_scan') < 400, 'OK', 'FALHOU') AS resultado,
  IF(JSON_EXTRACT(@a, '$.query_block.table.rows_examined_per_scan') < 400, '', 'Ainda lê linhas demais. Qual das duas condições é de igualdade? Ela combina melhor em que posição do índice?') AS dica
UNION ALL
SELECT 'B',
  IF(JSON_EXTRACT(@b, '$.query_block.table.rows_examined_per_scan') <= 2, 'OK', 'FALHOU'),
  IF(JSON_EXTRACT(@b, '$.query_block.table.rows_examined_per_scan') <= 2, '', 'A busca por e-mail ainda percorre a tabela.')
UNION ALL
SELECT 'C',
  IF(JSON_CONTAINS(JSON_EXTRACT(@c, '$**.using_index'), 'true'), 'OK', 'FALHOU'),
  IF(JSON_CONTAINS(JSON_EXTRACT(@c, '$**.using_index'), 'true'), '', 'O índice acha as linhas, mas o banco ainda abre cada uma. Que coluna falta nele?')
UNION ALL
SELECT 'quantidade de índices',
  IF(COUNT(DISTINCT table_name, index_name) <= 8, 'OK', 'FALHOU'),
  IF(COUNT(DISTINCT table_name, index_name) <= 8, '', 'Há índices a mais. Cada um custa na escrita.')
FROM information_schema.statistics WHERE table_schema = DATABASE() AND index_name <> 'PRIMARY' AND table_name NOT LIKE 'm_\\_%';  -- tabelas de outras missões não contam
