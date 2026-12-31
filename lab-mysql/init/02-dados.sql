SET NAMES utf8mb4;
-- Sempre os mesmos dados: nada de RAND(); os valores saem de CRC32 do número da linha.
SET SESSION cte_max_recursion_depth = 100000;

INSERT INTO clientes (id, nome, email, cidade, estado, criado_em)
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 2000)
SELECT i,
  CONCAT(ELT(1 + CRC32(CONCAT('n', i)) % 10, 'Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio', 'Gabi', 'Hugo', 'Iara', 'João'), ' ',
         ELT(1 + CRC32(CONCAT('s', i)) % 8, 'Souza', 'Lima', 'Dias', 'Alves', 'Rocha', 'Costa', 'Nunes', 'Matos'), ' ', i),
  CONCAT('cliente', i, '@exemplo.com'),
  ELT(1 + CRC32(CONCAT('c', i)) % 8, 'Recife', 'São Paulo', 'Campinas', 'Salvador', 'Niterói', 'Curitiba', 'Natal', 'Olinda'),
  ELT(1 + CRC32(CONCAT('c', i)) % 8, 'PE', 'SP', 'SP', 'BA', 'RJ', 'PR', 'RN', 'PE'),
  DATE_ADD('2022-01-01', INTERVAL CRC32(CONCAT('d', i)) % 365 DAY)
FROM n;

INSERT INTO produtos (id, nome, categoria, preco)
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 200)
SELECT i, CONCAT('Produto ', i),
  ELT(1 + i % 5, 'Eletrônicos', 'Periféricos', 'Móveis', 'Papelaria', 'Redes'),
  (990 + CRC32(CONCAT('p', i)) % 150000) / 100
FROM n;

-- clientes 1901 a 2000 nunca compram
INSERT INTO pedidos (id, cliente_id, data, status, frete)
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 60000)
SELECT i,
  1 + CRC32(CONCAT('cli', i)) % 1900,
  DATE_ADD('2023-01-01', INTERVAL CRC32(CONCAT('dt', i)) % (1096 * 86400) SECOND),
  CASE WHEN CRC32(CONCAT('st', i)) % 100 < 70 THEN 'entregue'
       WHEN CRC32(CONCAT('st', i)) % 100 < 80 THEN 'enviado'
       WHEN CRC32(CONCAT('st', i)) % 100 < 88 THEN 'pago'
       WHEN CRC32(CONCAT('st', i)) % 100 < 95 THEN 'pendente'
       ELSE 'cancelado' END,
  (CRC32(CONCAT('f', i)) % 5000) / 100
FROM n;

-- de 1 a 4 itens por pedido (alguns pedidos ficam sem item, de propósito)
INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario)
SELECT p.id, pr.id, 1 + CRC32(CONCAT('q', p.id, '-', k.k)) % 3, pr.preco
FROM pedidos p
JOIN (SELECT 1 AS k UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4) k ON k.k <= 1 + CRC32(CONCAT('k', p.id)) % 4
JOIN produtos pr ON pr.id = 1 + CRC32(CONCAT('i', p.id, '-', k.k)) % 200
WHERE p.id % 997 <> 0
ORDER BY p.id, k.k;

INSERT INTO pagamentos (pedido_id, valor, forma, pago_em)
SELECT p.id, p.frete + COALESCE(SUM(i.quantidade * i.preco_unitario), 100),
  ELT(1 + CRC32(CONCAT('fp', p.id)) % 3, 'pix', 'cartao', 'boleto'), DATE_ADD(p.data, INTERVAL 1 HOUR)
FROM pedidos p LEFT JOIN itens_pedido i ON i.pedido_id = p.id
WHERE p.status IN ('pago', 'enviado', 'entregue')
GROUP BY p.id, p.frete, p.data
ORDER BY p.id;

-- pagamentos repetidos, de propósito
INSERT INTO pagamentos (pedido_id, valor, forma, pago_em)
SELECT pedido_id, valor, forma, pago_em FROM pagamentos WHERE pedido_id % 1501 = 0;

INSERT INTO historico_status (pedido_id, status, alterado_em)
SELECT id, status, DATE_ADD(data, INTERVAL 2 HOUR) FROM pedidos ORDER BY id;

ANALYZE TABLE clientes, produtos, pedidos, itens_pedido, pagamentos, historico_status;
