-- Cria três pedidos de teste, chama a sua function e procedure, confere e apaga tudo.
SET NAMES utf8mb4;
DROP PROCEDURE IF EXISTS checa7;
DROP PROCEDURE IF EXISTS limpa7;
DROP TABLE IF EXISTS _verificacao;
CREATE TABLE _verificacao (teste VARCHAR(60), resultado VARCHAR(10), dica VARCHAR(300));

DELIMITER //
CREATE PROCEDURE limpa7()
BEGIN
  DELETE FROM pagamentos WHERE pedido_id >= 900001;
  DELETE FROM historico_status WHERE pedido_id >= 900001;
  DELETE FROM itens_pedido WHERE pedido_id >= 900001;
  DELETE FROM pedidos WHERE id >= 900001;
END//

CREATE PROCEDURE checa7()
BEGIN
  DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
  BEGIN
    GET DIAGNOSTICS CONDITION 1 @estado = RETURNED_SQLSTATE, @msg = MESSAGE_TEXT;
    ROLLBACK;
  END;

  SET @estado = '', @msg = '', @v = NULL;
  SELECT fn_total_pedido(900001) INTO @v;
  INSERT INTO _verificacao SELECT '1. function calcula o total', IF(@v = 35.50, 'OK', 'FALHOU'),
    IF(@v = 35.50, '', IF(@estado = '', 'Some quantidade x preço de cada item e junte o frete.', LEFT(@msg, 300)));

  SET @estado = '', @msg = '';
  CALL sp_fechar_pedido(900001, 'pix');
  SELECT status INTO @st FROM pedidos WHERE id = 900001;
  SELECT COUNT(*), COALESCE(SUM(valor), 0) INTO @n, @v FROM pagamentos WHERE pedido_id = 900001;
  INSERT INTO _verificacao SELECT '2. fecha um pedido pendente',
    IF(@estado = '' AND @st = 'pago' AND @n = 1 AND @v = 35.50, 'OK', 'FALHOU'),
    IF(@estado = '' AND @st = 'pago' AND @n = 1 AND @v = 35.50, '', IF(@estado = '', 'Depois da chamada: status pago e um pagamento com o total.', LEFT(@msg, 300)));
  SELECT COUNT(*) INTO @h FROM historico_status WHERE pedido_id = 900001 AND status = 'pago';
  INSERT INTO _verificacao SELECT '3. histórico gravado uma vez', IF(@h = 1, 'OK', 'FALHOU'),
    IF(@h = 1, '', CONCAT('Linhas "pago" no histórico: ', @h, '. Quem grava é a trigger; a procedure não precisa gravar de novo.'));

  SET @estado = '';
  CALL sp_fechar_pedido(900001, 'pix');
  SELECT COUNT(*) INTO @n FROM pagamentos WHERE pedido_id = 900001;
  INSERT INTO _verificacao SELECT '4. recusa pedido que não está pendente', IF(@estado = '45000' AND @n = 1, 'OK', 'FALHOU'),
    IF(@estado = '45000' AND @n = 1, '', 'Deve sinalizar 45000 e não criar outro pagamento.');

  SET @estado = '';
  CALL sp_fechar_pedido(900002, 'pix');
  SELECT status INTO @st FROM pedidos WHERE id = 900002;
  SELECT COUNT(*) INTO @n FROM pagamentos WHERE pedido_id = 900002;
  INSERT INTO _verificacao SELECT '5. recusa pedido sem itens', IF(@estado = '45000' AND @st = 'pendente' AND @n = 0, 'OK', 'FALHOU'),
    IF(@estado = '45000' AND @st = 'pendente' AND @n = 0, '', 'Deve sinalizar 45000 sem mudar o pedido.');

  SET @estado = '';
  CALL sp_fechar_pedido(999999, 'pix');
  INSERT INTO _verificacao SELECT '6. recusa pedido inexistente', IF(@estado = '45000', 'OK', 'FALHOU'),
    IF(@estado = '45000', '', 'Deve sinalizar 45000.');

  UPDATE pedidos SET frete = 1 WHERE id = 900003;
  SELECT COUNT(*) INTO @h FROM historico_status WHERE pedido_id = 900003;
  UPDATE pedidos SET status = 'enviado' WHERE id = 900003;
  SELECT COUNT(*) INTO @n FROM historico_status WHERE pedido_id = 900003 AND status = 'enviado';
  INSERT INTO _verificacao SELECT '7. trigger só quando o status muda', IF(@h = 0 AND @n = 1, 'OK', 'FALHOU'),
    IF(@h = 0 AND @n = 1, '', 'Compare o status antigo com o novo dentro da trigger.');
END//
DELIMITER ;

CALL limpa7();
INSERT INTO pedidos (id, cliente_id, data, status, frete) VALUES
  (900001, 1, NOW(), 'pendente', 5.50), (900002, 1, NOW(), 'pendente', 5.50), (900003, 1, NOW(), 'pago', 0);
INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario) VALUES (900001, 1, 2, 10.00), (900001, 2, 1, 10.00);
CALL checa7();
CALL limpa7();
SELECT * FROM _verificacao;
DROP TABLE _verificacao;
DROP PROCEDURE checa7;
DROP PROCEDURE limpa7;
