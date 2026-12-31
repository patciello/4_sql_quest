SET NAMES utf8mb4;
DROP PROCEDURE IF EXISTS checa5;
DROP TABLE IF EXISTS _verificacao;
CREATE TABLE _verificacao (teste VARCHAR(60), resultado VARCHAR(10), dica VARCHAR(300));

DELIMITER //
CREATE PROCEDURE checa5()
BEGIN
  DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
  BEGIN
    GET DIAGNOSTICS CONDITION 1 @msg = MESSAGE_TEXT;
  END;

  SET @msg = '', @r = NULL;
  SELECT CONCAT(COUNT(*), ':', COUNT(DISTINCT produto_id)) INTO @r FROM m5_estoque;
  INSERT INTO _verificacao SELECT '1. sem duplicar', IF(@r <=> '4:4', 'OK', 'FALHOU'), IF(@r <=> '4:4', '', IF(@msg = '', 'São 4 produtos, uma linha cada.', LEFT(@msg, 300)));

  SET @msg = '', @r = NULL;
  SELECT GROUP_CONCAT(CONCAT(produto_id, '=', quantidade) ORDER BY produto_id) INTO @r FROM m5_estoque;
  INSERT INTO _verificacao SELECT '2. vale a última carga', IF(@r <=> '1=10,2=20,3=35,4=40', 'OK', 'FALHOU'), IF(@r <=> '1=10,2=20,3=35,4=40', '', IF(@msg = '', 'A carga 2 substitui a quantidade do produto 3 e inclui o 4.', LEFT(@msg, 300)));

  SET @msg = '', @r = NULL;
  SELECT COUNT(*) INTO @r FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'm5_estoque' AND column_name = 'produto_id' AND column_key IN ('PRI', 'UNI');
  INSERT INTO _verificacao SELECT '3. chave que garante', IF(@r <=> 1, 'OK', 'FALHOU'), IF(@r <=> 1, '', IF(@msg = '', 'produto_id precisa ser chave primária ou única; sem ela não há o que o upsert detectar.', LEFT(@msg, 300)));
END//
DELIMITER ;

CALL checa5();
SELECT * FROM _verificacao;
DROP TABLE _verificacao;
DROP PROCEDURE checa5;
