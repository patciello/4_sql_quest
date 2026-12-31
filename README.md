# 4 SQL Quest

[![testes](https://github.com/patciello/4_sql_quest/actions/workflows/testes.yml/badge.svg)](https://github.com/patciello/4_sql_quest/actions/workflows/testes.yml)

Plataforma gratuita para aprender SQL do zero no navegador: lições curtas, editor com correção automática, lab visual, simulado Oracle e um projeto prático (BiblioTech).

**Abrir: https://patciello.github.io/4_sql_quest/**

![Exercício em que uma resposta certa só com os dados visíveis é recusada](assets/readme.png)

## O diferencial: a resposta precisa valer para outros dados

Comparar só a tabela da tela aceitaria atalhos. Aqui, `WHERE id IN (2,4)` devolve os clientes certos na tela e mesmo assim é recusado, porque o exercício pede os clientes de SP.

## Como a correção funciona

1. O SQL do aluno e o gabarito rodam num SQLite novo, no próprio navegador, e os **resultados** são comparados. Escrever de outro jeito é aceito.
2. Depois os dois rodam de novo sem parte das linhas, com linhas novas e, em alguns exercícios, com valores no limite do enunciado (`> 500` não é `>= 500`).
3. Scripts (`INSERT`, `UPDATE`, `CREATE`...) são conferidos pelo estado do banco e pelas restrições. Alguns exercícios de `INSERT` não têm o teste oculto, porque o id automático muda com os dados; os de índice são conferidos pelo plano da consulta.

## Rodar

Abra `index.html` (duplo clique) ou publique a pasta como site estático; não há build nem servidor. No endereço publicado dá para instalar como app e usar offline (os vídeos precisam de rede).

Testes (Node 22 ou mais novo):

    npm ci
    npm test

## Laboratório MySQL

[`lab-mysql/`](lab-mysql/) sobe um MySQL 8.4 com Docker, uma loja fictícia de 60 mil pedidos e missões com verificação automática.

## Limites

- O site executa **SQLite**. Os temas de Oracle aparecem no simulado e nas explicações, não como execução em Oracle. PL/SQL ainda não é coberto, e de otimização há só o começo (índices e plano da consulta).
- Sem conta, o progresso fica só no navegador; limpar os dados do site apaga tudo. Com Google, ele também vai para a nuvem.

## Documentação

- [Arquitetura](docs/ARQUITETURA.md)
- [Login, nuvem e histórico](docs/BANCO_E_LOGIN.md)
- [Guia de estilo](docs/GUIA_DE_ESTILO.md)

<!-- "O que aprendi" (escrever com as suas palavras e tirar este comentário). Perguntas para ajudar:
1. Que resposta errada o seu validador aceitava, e como você percebeu?
2. Por que comparar resultados e não o texto do SQL? Onde isso falha?
3. Qual conceito de SQL mudou na sua cabeça ao escrever os exercícios (NULL, LEFT JOIN, janelas)?
4. O que você faria diferente hoje?
-->

## Licença

MIT. Veja [`LICENSE`](LICENSE).
