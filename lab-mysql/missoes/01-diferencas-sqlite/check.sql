SET NAMES utf8mb4;
DROP PROCEDURE IF EXISTS checa1;
DROP TABLE IF EXISTS _verificacao;
CREATE TABLE _verificacao (teste VARCHAR(60), resultado VARCHAR(10), dica VARCHAR(300));

DELIMITER //
CREATE PROCEDURE checa1()
BEGIN
  DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
  BEGIN
    GET DIAGNOSTICS CONDITION 1 @msg = MESSAGE_TEXT;
  END;

  SET @msg = '', @r = NULL;
  SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', id, rotulo, pedidos))), 0)) INTO @r FROM m1_clientes;
  INSERT INTO _verificacao SELECT '1. texto e IFNULL', IF(@r <=> '100:212839493893', 'OK', 'FALHOU'), IF(@r <=> '100:212839493893', '', IF(@msg = '', 'Confira o formato do rótulo e o 0 de quem não tem pedido.', LEFT(@msg, 300)));

  SET @msg = '', @r = NULL;
  SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', mes, CAST(frete AS DECIMAL(14,2))))), 0)) INTO @r FROM m1_frete_mensal;
  INSERT INTO _verificacao SELECT '2. DATE_FORMAT', IF(@r <=> '12:27941573587', 'OK', 'FALHOU'), IF(@r <=> '12:27941573587', '', IF(@msg = '', 'Só 2025, mês no formato AAAA-MM, soma do frete de todos os pedidos.', LEFT(@msg, 300)));

  SET @msg = '', @r = NULL;
  SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', id, `rank`, CAST(preco AS DECIMAL(14,2))))), 0)) INTO @r FROM m1_ranking;
  INSERT INTO _verificacao SELECT '3. crase e RANK', IF(@r <=> '10:19351637204', 'OK', 'FALHOU'), IF(@r <=> '10:19351637204', '', IF(@msg = '', 'Deixe Periféricos de fora; posições de 1 a 10 pelo preço, e empate repete a posição.', LEFT(@msg, 300)));

  SET @msg = '', @r = NULL;
  SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', cliente_id, cancelados, pendentes))), 0)) INTO @r FROM m1_situacao;
  INSERT INTO _verificacao SELECT '4. FULL JOIN simulado', IF(@r <=> '1381:2942977312755', 'OK', 'FALHOU'), IF(@r <=> '1381:2942977312755', '', IF(@msg = '', 'Cada cliente de um lado ou do outro aparece uma vez, com 0 onde faltar.', LEFT(@msg, 300)));

  SET @msg = '', @r = NULL;
  SELECT COUNT(*) INTO @r FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'm1_anotacoes' AND column_name = 'id' AND extra LIKE '%auto_increment%' AND column_key = 'PRI';
  INSERT INTO _verificacao SELECT '5. AUTO_INCREMENT', IF(@r <=> 1, 'OK', 'FALHOU'), IF(@r <=> 1, '', IF(@msg = '', 'Crie m1_anotacoes com id chave primária AUTO_INCREMENT.', LEFT(@msg, 300)));
END//
DELIMITER ;

CALL checa1();
SELECT * FROM _verificacao;
DROP TABLE _verificacao;
DROP PROCEDURE checa1;
