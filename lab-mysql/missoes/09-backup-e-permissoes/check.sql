SET NAMES utf8mb4;
DROP PROCEDURE IF EXISTS checa9;
DROP TABLE IF EXISTS _verificacao;
CREATE TABLE _verificacao (teste VARCHAR(60), resultado VARCHAR(10), dica VARCHAR(300));

DELIMITER //
CREATE PROCEDURE checa9()
BEGIN
  DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
  BEGIN
    GET DIAGNOSTICS CONDITION 1 @msg = MESSAGE_TEXT;
  END;

  SET @msg = '', @r = NULL;
  SELECT (SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', id, nome, email, cidade, estado, criado_em))), 0)) FROM loja.clientes) = (SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', id, nome, email, cidade, estado, criado_em))), 0)) FROM loja_copia.clientes) INTO @r;
  INSERT INTO _verificacao SELECT 'cópia de clientes', IF(@r <=> 1, 'OK', 'FALHOU'), IF(@r <=> 1, '', IF(@msg = '', 'Restaure o dump em loja_copia; a tabela precisa ficar igual à de loja.', LEFT(@msg, 300)));

  SET @msg = '', @r = NULL;
  SELECT (SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', id, nome, categoria, preco))), 0)) FROM loja.produtos) = (SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', id, nome, categoria, preco))), 0)) FROM loja_copia.produtos) INTO @r;
  INSERT INTO _verificacao SELECT 'cópia de produtos', IF(@r <=> 1, 'OK', 'FALHOU'), IF(@r <=> 1, '', IF(@msg = '', 'Restaure o dump em loja_copia; a tabela precisa ficar igual à de loja.', LEFT(@msg, 300)));

  SET @msg = '', @r = NULL;
  SELECT (SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', id, cliente_id, data, status, frete))), 0)) FROM loja.pedidos) = (SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', id, cliente_id, data, status, frete))), 0)) FROM loja_copia.pedidos) INTO @r;
  INSERT INTO _verificacao SELECT 'cópia de pedidos', IF(@r <=> 1, 'OK', 'FALHOU'), IF(@r <=> 1, '', IF(@msg = '', 'Restaure o dump em loja_copia; a tabela precisa ficar igual à de loja.', LEFT(@msg, 300)));

  SET @msg = '', @r = NULL;
  SELECT (SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', id, pedido_id, produto_id, quantidade, preco_unitario))), 0)) FROM loja.itens_pedido) = (SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', id, pedido_id, produto_id, quantidade, preco_unitario))), 0)) FROM loja_copia.itens_pedido) INTO @r;
  INSERT INTO _verificacao SELECT 'cópia de itens_pedido', IF(@r <=> 1, 'OK', 'FALHOU'), IF(@r <=> 1, '', IF(@msg = '', 'Restaure o dump em loja_copia; a tabela precisa ficar igual à de loja.', LEFT(@msg, 300)));

  SET @msg = '', @r = NULL;
  SELECT (SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', id, pedido_id, valor, forma, pago_em))), 0)) FROM loja.pagamentos) = (SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', id, pedido_id, valor, forma, pago_em))), 0)) FROM loja_copia.pagamentos) INTO @r;
  INSERT INTO _verificacao SELECT 'cópia de pagamentos', IF(@r <=> 1, 'OK', 'FALHOU'), IF(@r <=> 1, '', IF(@msg = '', 'Restaure o dump em loja_copia; a tabela precisa ficar igual à de loja.', LEFT(@msg, 300)));

  SET @msg = '', @r = NULL;
  SELECT (SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', id, pedido_id, status, alterado_em))), 0)) FROM loja.historico_status) = (SELECT CONCAT(COUNT(*), ':', COALESCE(SUM(CRC32(CONCAT_WS('|', id, pedido_id, status, alterado_em))), 0)) FROM loja_copia.historico_status) INTO @r;
  INSERT INTO _verificacao SELECT 'cópia de historico_status', IF(@r <=> 1, 'OK', 'FALHOU'), IF(@r <=> 1, '', IF(@msg = '', 'Restaure o dump em loja_copia; a tabela precisa ficar igual à de loja.', LEFT(@msg, 300)));

  SET @msg = '', @r = NULL;
  SELECT COUNT(*) INTO @r FROM information_schema.referential_constraints WHERE constraint_schema = 'loja_copia';
  INSERT INTO _verificacao SELECT 'chaves estrangeiras', IF(@r <=> 5, 'OK', 'FALHOU'), IF(@r <=> 5, '', IF(@msg = '', 'A cópia precisa das chaves estrangeiras: restaure o dump, em vez de usar CREATE TABLE AS.', LEFT(@msg, 300)));

  SET @msg = '', @r = NULL;
  SELECT CONCAT(
    (SELECT COUNT(*) FROM information_schema.schema_privileges WHERE grantee LIKE '\'leitor\'@%' AND table_schema = 'loja' AND privilege_type = 'SELECT'), ':',
    (SELECT COUNT(*) FROM information_schema.schema_privileges WHERE grantee LIKE '\'leitor\'@%' AND privilege_type NOT IN ('SELECT', 'SHOW VIEW')), ':',
    (SELECT COUNT(*) FROM information_schema.user_privileges WHERE grantee LIKE '\'leitor\'@%' AND privilege_type <> 'USAGE')) INTO @r;
  INSERT INTO _verificacao SELECT 'leitor só lê', IF(@r <=> '1:0:0', 'OK', 'FALHOU'), IF(@r <=> '1:0:0', '', IF(@msg = '', 'Crie o usuário leitor com SELECT em loja e nada de escrita nem privilégio global.', LEFT(@msg, 300)));
END//
DELIMITER ;

CALL checa9();
SELECT * FROM _verificacao;
DROP TABLE _verificacao;
DROP PROCEDURE checa9;
