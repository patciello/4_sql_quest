SET NAMES utf8mb4;
DROP PROCEDURE IF EXISTS checa2;
DROP TABLE IF EXISTS _verificacao;
CREATE TABLE _verificacao (teste VARCHAR(60), resultado VARCHAR(10), dica VARCHAR(300));

DELIMITER //
CREATE PROCEDURE checa2()
BEGIN
  DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
  BEGIN
    GET DIAGNOSTICS CONDITION 1 @msg = MESSAGE_TEXT;
  END;

  SET @msg = '', @r = NULL;
  SELECT CONCAT((SELECT COUNT(*) FROM m2_float), ':', (SELECT COUNT(*) FROM m2_decimal)) INTO @r;
  INSERT INTO _verificacao SELECT '1. as duas tabelas', IF(@r <=> '1000:1000', 'OK', 'FALHOU'), IF(@r <=> '1000:1000', '', IF(@msg = '', '1000 linhas de 0,10 em cada uma.', LEFT(@msg, 300)));

  SET @msg = '', @r = NULL;
  SELECT SUM(valor) INTO @r FROM m2_decimal;
  INSERT INTO _verificacao SELECT '2. DECIMAL soma exato', IF(@r <=> '100.00', 'OK', 'FALHOU'), IF(@r <=> '100.00', '', IF(@msg = '', 'A coluna valor deve ser DECIMAL(10,2).', LEFT(@msg, 300)));

  SET @msg = '', @r = NULL;
  SELECT SUM(valor) INTO @r FROM m2_float;
  INSERT INTO _verificacao SELECT '3. FLOAT soma errado', IF(COALESCE(@r <> 100, 0), 'OK', 'FALHOU'), IF(COALESCE(@r <> 100, 0), '', IF(@msg = '', 'A coluna valor deve ser FLOAT.', LEFT(@msg, 300)));

  SET @fuso = @@session.time_zone;
  SET time_zone = '+00:00';
  SET @msg = '', @r = NULL;
  SELECT CONCAT(quando_datetime, ' / ', quando_timestamp) INTO @r FROM m2_evento;
  INSERT INTO _verificacao SELECT '4. DATETIME e TIMESTAMP', IF(@r <=> '2026-01-01 12:00:00 / 2026-01-01 15:00:00', 'OK', 'FALHOU'), IF(@r <=> '2026-01-01 12:00:00 / 2026-01-01 15:00:00', '', IF(@msg = '', 'Grave as 12h nas duas colunas com a sessão em -03:00.', LEFT(@msg, 300)));
  SET time_zone = @fuso;

  SET @msg = '', @r = NULL;
  SELECT COUNT(*) INTO @r FROM m2_texto WHERE HEX(CONVERT(texto USING utf8mb4)) LIKE '%F09F9880%';
  INSERT INTO _verificacao SELECT '5. utf8mb4', IF(@r <=> 1, 'OK', 'FALHOU'), IF(@r <=> 1, '', IF(@msg = '', 'Grave uma linha com o emoji pedido, em uma coluna utf8mb4.', LEFT(@msg, 300)));
END//
DELIMITER ;

CALL checa2();
SELECT * FROM _verificacao;
DROP TABLE _verificacao;
DROP PROCEDURE checa2;
