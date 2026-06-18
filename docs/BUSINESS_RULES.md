---
project: Vem de Búfalo
type: delivery-marketplace
region: Soure e Salvaterra, Ilha do Marajó, Pará, Brasil
status: fonte-oficial-do-projeto
language: pt-BR
---

# 02 — Regras de Negócio

## Regra-mãe

O projeto é um marketplace local de delivery multicidade, multiloja e multipapel. Toda funcionalidade deve considerar os impactos para cliente, estabelecimento, entregador e administrador.

## Cidades

1. O sistema deve nascer com suporte a Soure e Salvaterra.
2. Toda loja deve pertencer a uma cidade.
3. Todo pedido deve pertencer a uma cidade.
4. Todo endereço deve pertencer a uma cidade.
5. O cliente deve conseguir selecionar/trocar a cidade ativa.
6. O sistema deve permitir adicionar novas cidades no futuro.

## Usuários e papéis

Papéis obrigatórios:

- `CUSTOMER`: cliente final.
- `MERCHANT_OWNER`: dono do estabelecimento.
- `MERCHANT_STAFF`: colaborador do estabelecimento.
- `COURIER`: entregador.
- `ADMIN`: administrador da plataforma.

Regras:

1. Um usuário pode ter mais de um papel no futuro, mas no MVP pode começar com um papel principal.
2. Admin pode acessar todas as lojas e pedidos.
3. Dono/colaborador de estabelecimento só pode acessar dados das lojas às quais está vinculado.
4. Entregador só pode acessar pedidos atribuídos a ele.
5. Cliente só pode acessar seus próprios pedidos e endereços.

## Estabelecimentos

Status possíveis:

- `PENDING`: aguardando aprovação.
- `ACTIVE`: ativo.
- `SUSPENDED`: suspenso.

Modos de atendimento:

- `DELIVERY`: entrega.
- `PICKUP`: retirada.
- `DELIVERY_AND_PICKUP`: entrega e retirada.

Modos de entrega:

- `OWN_DELIVERY`: entrega própria do estabelecimento.
- `PLATFORM_DELIVERY`: entrega por parceiro da plataforma.
- `BOTH`: ambos.
- `PICKUP_ONLY`: apenas retirada.

Regras:

1. Loja pendente não pode receber pedido público.
2. Loja suspensa não pode receber pedido.
3. Loja ativa pode aparecer no app.
4. Loja fechada pode aparecer, mas não pode receber pedido imediato.
5. Loja deve respeitar horário cadastrado e estado manual aberto/fechado.
6. Loja pode ter pedido mínimo.
7. Loja pode ter comissão específica.
8. Loja pode aceitar diferentes formas de pagamento.
9. Loja pode ter taxa de entrega própria ou seguir taxa por bairro/zona.
10. Loja deve poder pausar produtos esgotados.

## Categorias e produtos

Categorias globais iniciais:

- Lanches
- Pizza
- Restaurante
- Conveniência
- Bebidas
- Açaí e sobremesas
- Mercado
- Outros

Regras de produto:

1. Produto pertence a uma loja.
2. Produto pertence a uma categoria interna da loja.
3. Produto pode ter preço normal e preço promocional.
4. Produto pode estar disponível ou indisponível.
5. Produto pode conter grupos de adicionais.
6. Produto pode ter observação livre no item.
7. Produto pode ser marcado como restrito para maiores de 18 anos.
8. Produto indisponível não pode ser comprado.
9. Produto de loja fechada não pode gerar pedido imediato.

## Adicionais

1. Grupo de adicionais pode ser obrigatório ou opcional.
2. Grupo pode ter mínimo e máximo de seleção.
3. Opção de adicional pode ter preço próprio.
4. Total do item deve considerar produto base + adicionais + quantidade.
5. Carrinho e pedido devem salvar snapshot de nome e preço para preservar histórico.

## Carrinho

1. Carrinho só pode conter produtos de uma loja por vez.
2. Ao adicionar produto de outra loja, o sistema deve pedir confirmação para limpar carrinho atual.
3. O carrinho deve calcular:
   - subtotal
   - adicionais
   - taxa de entrega
   - taxa de serviço, se houver
   - desconto
   - total
4. O checkout deve validar novamente preços, disponibilidade, loja, horário, forma de pagamento e endereço.
5. Não confiar no valor calculado apenas no frontend.

## Pedido

Status oficiais:

- `CREATED`
- `WAITING_PAYMENT`
- `PAID`
- `SENT_TO_STORE`
- `ACCEPTED`
- `PREPARING`
- `READY`
- `DISPATCHED`
- `DELIVERED`
- `CANCELED`
- `REJECTED`
- `REFUNDED`

Fluxo normal de delivery:

```txt
CREATED
→ WAITING_PAYMENT, quando necessário
→ PAID, quando pagamento online for confirmado
→ SENT_TO_STORE
→ ACCEPTED
→ PREPARING
→ READY
→ DISPATCHED
→ DELIVERED
```

Fluxo com pagamento offline:

```txt
CREATED
→ SENT_TO_STORE
→ ACCEPTED
→ PREPARING
→ READY
→ DISPATCHED
→ DELIVERED
```

Fluxo de retirada:

```txt
CREATED
→ SENT_TO_STORE
→ ACCEPTED
→ PREPARING
→ READY
→ DELIVERED, quando retirado/concluído
```

Regras:

1. Pedido deve possuir código público amigável.
2. Pedido deve salvar snapshot dos itens, preços e adicionais.
3. Pedido deve registrar endereço usado no momento da compra.
4. Pedido deve registrar forma de pagamento.
5. Pedido deve registrar se exige verificação de idade.
6. Loja pode aceitar ou recusar pedido.
7. Recusa exige motivo.
8. Cancelamento exige motivo.
9. Alteração de status deve registrar data/hora.
10. Alteração relevante deve gerar audit log.

## Pagamentos

Formas obrigatórias no MVP:

- `PIX_MANUAL`
- `CASH`
- `CARD_ON_DELIVERY`

Preparar para fase futura:

- `PIX_ONLINE`
- `CARD_ONLINE`

Status de pagamento:

- `PENDING`
- `PAID`
- `FAILED`
- `REFUNDED`

Regras:

1. Pix manual pode usar chave Pix da loja ou da plataforma, conforme configuração.
2. Cartão na entrega é responsabilidade operacional da loja/entregador.
3. Dinheiro deve permitir informar necessidade de troco.
4. Pagamento online deve ser implantado apenas com integração validada.
5. Pedido pago online e recusado/cancelado deve iniciar fluxo de reembolso.

### Complemento Fase 1.5 - Pagamento manual

Status adicionais implementados:

- `WAITING_CONFIRMATION`
- `CANCELED`

Regras implementadas:

1. Pix manual inicia como `WAITING_CONFIRMATION`.
2. Dinheiro e cartao na entrega iniciam como `PENDING`.
3. Cliente pode informar referencia de comprovante Pix apenas no proprio pedido.
4. Lojista pode confirmar pagamento apenas de pedido da propria loja.
5. Admin pode confirmar pagamento, mas deve registrar observacao.
6. Confirmacao manual gera `PaymentEvent` e `AuditLog`.
7. Cartao na entrega nao coleta nem persiste dados de cartao.

## Bebidas alcoólicas e maioridade

1. Produtos com álcool devem ter `ageRestricted = true`.
2. Se o pedido contiver qualquer produto restrito, o checkout deve exigir confirmação de 18 anos ou mais.
3. Pedido deve salvar `ageCheckRequired = true`.
4. Pedido deve exibir alerta ao lojista e ao entregador: conferir documento na entrega.
5. Entrega não deve ser concluída para menor de idade.
6. O sistema deve registrar `ageCheckConfirmedAt` quando a verificação for confirmada.
7. A plataforma deve ter termos específicos para bebidas alcoólicas.

## Entrega

1. Entrega pode ser própria do estabelecimento ou da plataforma.
2. MVP deve suportar entrega própria de forma simples.
3. Estrutura de entregador deve estar preparada para evolução.
4. Pedido pode ter entregador atribuído.
5. Entregador pode atualizar status de coleta, rota e entrega em fase futura.
6. Taxa de entrega pode variar por bairro, cidade, loja ou distância futura.

## Cupons e promoções

Tipos de cupom:

- `PERCENT`
- `FIXED`
- `FREE_DELIVERY`

Regras:

1. Cupom pode ter valor mínimo de pedido.
2. Cupom pode ter validade.
3. Cupom pode ter limite de uso.
4. Cupom pode ser global ou por loja.
5. Desconto deve ser validado no servidor.

## Avaliações

1. Cliente só pode avaliar pedido entregue.
2. Uma avaliação por pedido.
3. Avaliação pode conter nota e comentário.
4. Admin pode moderar avaliações abusivas no futuro.

## Repasses financeiros

1. Pedido entregue entra no cálculo financeiro.
2. Comissão da plataforma deve ser calculada com base na regra da loja.
3. Relatórios devem separar bruto, comissão, entrega, descontos e líquido.
4. Repasses podem começar como relatório manual no MVP.

### Complemento Fase 1.5 - Financeiro manual

1. Na fase 1.5, a base de comissao e `subtotal - discount`.
2. Taxa de entrega nao entra na base de comissao.
3. Liquido operacional do lojista e `total - deliveryFee - platformCommission`.
4. Fechamento financeiro e painel operacional; nao ha liquidacao bancaria automatica.

## LGPD

1. Coletar apenas dados necessários.
2. Proteger telefone, endereço, histórico e dados pessoais.
3. Não exibir dados de cliente sem finalidade operacional.
4. Permitir futura exclusão/desativação de conta.
5. Exibir política de privacidade.

## Regras anti-erro

1. Não enviar pedido para loja fechada.
2. Não vender produto indisponível.
3. Não permitir carrinho com múltiplas lojas.
4. Não permitir lojista acessar pedido de outra loja.
5. Não permitir cliente acessar pedido de outro cliente.
6. Não permitir alteração de status fora do fluxo permitido.
7. Não permitir concluir pedido com total negativo.
8. Não permitir venda de bebida sem confirmação de maioridade.

## Complemento Fase 1.6 - Gestao de loja e cardapio

1. Loja so recebe pedido se estiver `ACTIVE`, aberta manualmente e dentro do horario cadastrado.
2. Loja `PENDING` ou `SUSPENDED` aparece como indisponivel para pedido publico.
3. O lojista pode editar apenas lojas nas quais possui vinculo `OWNER`, `MANAGER` ou `STAFF`.
4. Admin pode alterar status, comissao e dados operacionais da loja, com `AuditLog`.
5. Categoria de produto pertence a uma unica loja e nao pode ser usada por outra loja.
6. Produto pertence a uma loja e a uma categoria da mesma loja.
7. Produto indisponivel continua visivel no cardapio, mas nao pode entrar no carrinho nem no checkout.
8. Grupo de adicional inativo nao deve ser oferecido nem validado como selecionavel.
9. Opcao de adicional indisponivel nao deve ser oferecida nem aceita no carrinho/checkout.
10. Na fase 1.6, horarios suportavam um intervalo por dia da semana.

## Complemento Fase 1.7 - Onboarding, midia e horarios

1. Admin pode criar loja real sem alterar seed/codigo.
2. Loja ativa exige dono vinculado.
3. Cidade, categoria principal, nome e slug sao obrigatorios para loja.
4. Slug de loja deve ser unico e legivel.
5. Admin pode criar usuario dono basico com senha temporaria local no MVP.
6. Em producao, onboarding de dono deve evoluir para convite ou reset de senha com token expiravel.
7. Admin pode alterar comissao; lojista nao pode.
8. Imagem publica de loja/produto precisa ser URL `http` ou `https` validada.
9. URLs `javascript:`, `data:`, `ftp:` e arquivos que nao parecam imagem sao rejeitados.
10. Loja/produto sem imagem usa fallback seguro.
11. Cada alteracao de midia relevante deve registrar `MediaAsset` e `AuditLog`.
12. Loja pode ter multiplos intervalos de funcionamento no mesmo dia.
13. Intervalos do mesmo dia nao podem se sobrepor.
14. Horario que cruza meia-noite ainda nao e aceito; deve ser cadastrado como intervalos em dias separados quando houver suporte.
15. A loja esta aberta se estiver ativa, aberta manualmente e dentro de qualquer intervalo valido do dia.

## Complemento Fase 1.8 - Governanca administrativa

1. Usuario inativo nao pode autenticar nem manter sessao valida.
2. Admin pode criar e editar usuarios reais, mas nao pode deixar a plataforma sem admin ativo.
3. Criacao/edicao de usuario com senha temporaria e aceitavel no MVP, mas deve evoluir para convite/reset com token expiravel antes de producao aberta.
4. Admin pode vincular usuario a loja e a entregador, sempre registrando auditoria.
5. Cidade inativa nao pode ter loja ativa.
6. Loja ativa exige cidade ativa.
7. Bairro ativo exige cidade ativa.
8. Checkout de delivery exige cidade e bairro ativos.
9. Taxa de entrega por bairro e acrescimo de pedido minimo por bairro sao calculados no servidor.
10. Categoria global inativa nao deve aparecer como filtro publico.
11. Configuracoes da plataforma sao chave/valor no MVP, com validacao server-side por chave conhecida.
12. Alteracoes em usuarios, cidades, bairros, categorias globais e configuracoes relevantes devem gerar `AuditLog`.
