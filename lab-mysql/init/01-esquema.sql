SET NAMES utf8mb4;

-- Loja fictícia. As chaves estrangeiras já criam índice no InnoDB; os demais índices faltam de propósito.
CREATE TABLE clientes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(80) NOT NULL,
  email VARCHAR(120) NOT NULL,
  cidade VARCHAR(60) NOT NULL,
  estado CHAR(2) NOT NULL,
  criado_em DATETIME NOT NULL
);
CREATE TABLE produtos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(80) NOT NULL,
  categoria VARCHAR(40) NOT NULL,
  preco DECIMAL(10,2) NOT NULL
);
CREATE TABLE pedidos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  cliente_id INT NOT NULL,
  data DATETIME NOT NULL,
  status VARCHAR(20) NOT NULL,
  frete DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);
CREATE TABLE itens_pedido (
  id INT PRIMARY KEY AUTO_INCREMENT,
  pedido_id INT NOT NULL,
  produto_id INT NOT NULL,
  quantidade INT NOT NULL,
  preco_unitario DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
  FOREIGN KEY (produto_id) REFERENCES produtos(id)
);
CREATE TABLE pagamentos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  pedido_id INT NOT NULL,
  valor DECIMAL(10,2) NOT NULL,
  forma VARCHAR(20) NOT NULL,
  pago_em DATETIME NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id)
);
CREATE TABLE historico_status (
  id INT PRIMARY KEY AUTO_INCREMENT,
  pedido_id INT NOT NULL,
  status VARCHAR(20) NOT NULL,
  alterado_em DATETIME NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id)
);
