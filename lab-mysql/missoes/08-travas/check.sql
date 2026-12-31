SET NAMES utf8mb4;
DROP PROCEDURE IF EXISTS checa8;
DROP TABLE IF EXISTS _verificacao;
CREATE TABLE _verificacao (teste VARCHAR(60), resultado VARCHAR(10), dica VARCHAR(300));

DELIMITER //
CREATE PROCEDURE checa8()
BEGIN
  DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
  BEGIN
    GET DIAGNOSTICS CONDITION 1 @msg = MESSAGE_TEXT;
  END;

  DO SLEEP(2);

  SET @msg = '', @r = NULL;
  SELECT COUNT(*) INTO @r FROM m8_bloqueios b JOIN _m8 a ON a.papel = 'bloqueador' AND a.id = b.bloqueador JOIN _m8 e ON e.papel = 'bloqueado' AND e.id = b.bloqueado WHERE b.tabela = 'produtos';
  INSERT INTO _verificacao SELECT '1. a view mostra o bloqueio', IF(COALESCE(@r >= 1, 0), 'OK', 'FALHOU'), IF(COALESCE(@r >= 1, 0), '', IF(@msg = '', 'Cruze performance_schema.data_lock_waits com threads (PROCESSLIST_ID) e data_locks (OBJECT_NAME).', LEFT(@msg, 300)));
END//
DELIMITER ;

DROP TABLE IF EXISTS _m8;
CREATE TABLE _m8 (papel VARCHAR(12), id BIGINT);
DELIMITER //
CREATE EVENT _m8_trava ON SCHEDULE AT CURRENT_TIMESTAMP DO
BEGIN
  INSERT INTO _m8 VALUES ('bloqueador', CONNECTION_ID());
  START TRANSACTION;
  UPDATE produtos SET preco = preco WHERE id = 1;
  DO SLEEP(6);
  ROLLBACK;
END//
CREATE EVENT _m8_espera ON SCHEDULE AT CURRENT_TIMESTAMP + INTERVAL 1 SECOND DO
BEGIN
  INSERT INTO _m8 VALUES ('bloqueado', CONNECTION_ID());
  UPDATE produtos SET preco = preco WHERE id = 1;
END//
DELIMITER ;
CALL checa8();
DO SLEEP(5);
DROP TABLE _m8;
SELECT * FROM _verificacao;
DROP TABLE _verificacao;
DROP PROCEDURE checa8;
