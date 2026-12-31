-- Confere as cinco views pela quantidade de linhas e por uma soma de verificação dos valores (a ordem não importa).
SET NAMES utf8mb4;
DROP PROCEDURE IF EXISTS checa;
DROP TABLE IF EXISTS _verificacao;
CREATE TABLE _verificacao (pergunta VARCHAR(10), resultado VARCHAR(10), dica VARCHAR(300));

DELIMITER //
CREATE PROCEDURE checa(v VARCHAR(10), cols VARCHAR(200), exprs VARCHAR(500), linhas BIGINT, soma DECIMAL(30), dica VARCHAR(300))
BEGIN
  DECLARE CONTINUE HANDLER FOR SQLEXCEPTION SET @erro = 1;
  SET @erro = 0, @n = NULL, @s = NULL;
  IF NOT EXISTS (SELECT 1 FROM information_schema.views WHERE table_schema = DATABASE() AND table_name = v) THEN
    INSERT INTO _verificacao VALUES (v, 'FALHOU', CONCAT('Crie a view ', v, '.'));
  ELSEIF (SELECT GROUP_CONCAT(column_name ORDER BY ordinal_position) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = v) <> cols THEN
    INSERT INTO _verificacao VALUES (v, 'FALHOU', CONCAT('As colunas devem ser, nesta ordem: ', cols));
  ELSE
    SET @q = CONCAT('SELECT COUNT(*), COALESCE(SUM(CRC32(CONCAT_WS(''|'', ', exprs, '))), 0) INTO @n, @s FROM ', v);
    PREPARE st FROM @q;
    EXECUTE st;
    DEALLOCATE PREPARE st;
    IF @erro = 0 AND @n = linhas AND @s = soma THEN
      INSERT INTO _verificacao VALUES (v, 'OK', '');
    ELSEIF @erro = 0 AND @n <> linhas THEN
      INSERT INTO _verificacao VALUES (v, 'FALHOU', CONCAT('Esperadas ', linhas, ' linhas, vieram ', @n, '. ', dica));
    ELSE
      INSERT INTO _verificacao VALUES (v, 'FALHOU', CONCAT('Os valores não conferem. ', dica));
    END IF;
  END IF;
END//
DELIMITER ;

CALL checa('m3_q1', 'mes,receita', 'mes, CAST(receita AS DECIMAL(15,2))', 12, 22800767687, 'Some só os itens de pedidos entregues de 2025; o mês é AAAA-MM.');
CALL checa('m3_q2', 'categoria,posicao,produto_id,receita', 'categoria, CAST(posicao AS SIGNED), produto_id, CAST(receita AS DECIMAL(15,2))', 15, 36540204764, 'A posição recomeça em cada categoria; no empate vale o menor id.');
CALL checa('m3_q3', 'estado,clientes,pedidos,ticket_medio', 'estado, clientes, pedidos, CAST(ticket_medio AS DECIMAL(15,2))', 6, 13781606502, 'Primeiro o total de cada pedido, depois a média. Pedido entregue sem item conta, com valor 0.');
CALL checa('m3_q4', 'posicao,cliente_id,total,pct_acumulado', 'CAST(posicao AS SIGNED), cliente_id, CAST(total AS DECIMAL(15,2)), CAST(pct_acumulado AS DECIMAL(15,2))', 10, 22980753968, 'O percentual é sobre a receita de todos os clientes em 2025, não só dos 10.');
CALL checa('m3_q5', 'pedido_id,total_pedido,total_pago,diferenca', 'pedido_id, CAST(total_pedido AS DECIMAL(15,2)), CAST(total_pago AS DECIMAL(15,2)), CAST(diferenca AS DECIMAL(15,2))', 86, 196054178366, 'Some itens e pagamentos separadamente antes de juntar, e não esqueça o frete nem os pedidos sem item.');

SELECT * FROM _verificacao;
DROP TABLE _verificacao;
DROP PROCEDURE checa;
