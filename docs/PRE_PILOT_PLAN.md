# PRE_PILOT_PLAN

Data: 2026-06-17.

## Objetivo

Executar um pre-piloto controlado do Vem de Bufalo com 3 a 5 estabelecimentos reais em Soure e Salvaterra, validando pedido real, operacao lojista, entrega, pagamento manual e suporte inicial sem expandir escopo.

## Escopo Inicial

- Quantidade: 3 a 5 lojas.
- Cidades: Soure e Salvaterra.
- Perfis recomendados:
  - lanchonete
  - pizzaria
  - conveniencia
  - deposito de bebidas
  - acai/sobremesa

## Cadastro Por Loja

Preencher para cada loja real:

- Nome comercial:
- Responsavel:
- Telefone/WhatsApp:
- Cidade:
- Bairro:
- Endereco operacional:
- Logo URL:
- Capa URL:
- Categoria global:
- Horarios:
- Metodos de pagamento:
- Chave Pix:
- Comissao:
- Pedido minimo:
- Tempo medio:
- Produtos:
- Adicionais:
- Fotos/URLs:
- Observacoes operacionais:

Usar uma copia privada de `REAL_STORE_ONBOARDING_TEMPLATE.md` para cada loja. Nao preencher dados reais em arquivo versionado.

## Loja Pronta

Uma loja esta pronta quando:

- Dono real acessa `/lojista`.
- Loja esta `ACTIVE`, cidade ativa e bairro/taxa revisados.
- Horarios estao corretos.
- Pelo menos 5 produtos reais estao cadastrados.
- Produto indisponivel foi testado.
- Pix manual foi conferido.
- Pedido teste foi criado, aceito, preparado e finalizado.
- Responsavel sabe abrir/fechar loja.

## Treinamento Do Lojista

1. Entrar no painel.
2. Abrir/fechar loja.
3. Editar produto e disponibilidade.
4. Aceitar pedido.
5. Recusar com motivo.
6. Avancar status.
7. Conferir Pix manual.
8. Ver financeiro.

## Suporte Inicial

- Canal de suporte: preencher WhatsApp real antes do piloto.
- Horario de suporte: preencher.
- Responsavel tecnico: preencher.
- Responsavel operacional: preencher.
- Registrar incidentes com pedido, loja, usuario e horario.

## Riscos

- Senhas temporarias ainda exigem processo manual.
- Pix manual depende de conferencia humana.
- Upload real ainda nao existe; imagens usam URL validada.
- Categoria global inativa usa fallback publico "Outros" para nao quebrar loja ativa.
- Horario cruzando meia-noite ainda nao e suportado.
- Node local validado em 24.15.0.
- Staging HTTPS, banco externo e Android fisico ainda pendentes na fase 2.2.

## Lote Inicial Rastreavel

| Loja | Template privado | Dono validado | Catalogo minimo | Status final | Evidencia |
| --- | --- | --- | --- | --- | --- |
| Loja 1 | Pendente | Pendente | Pendente | PENDING | Pendente |
| Loja 2 | Pendente | Pendente | Pendente | PENDING | Pendente |
| Loja 3 | Pendente | Pendente | Pendente | PENDING | Pendente |

Somente alterar para `ACTIVE` quando dono, cidade, categoria, horarios, pagamentos e catalogo minimo estiverem revisados.
