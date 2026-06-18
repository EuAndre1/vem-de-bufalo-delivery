---
project: Vem de Búfalo
type: delivery-marketplace
region: Soure e Salvaterra, Ilha do Marajó, Pará, Brasil
status: fonte-oficial-do-projeto
language: pt-BR
---

# 07 — Backlog e Roadmap

## Estratégia geral

O Vem de Búfalo deve ser construído em fases. O objetivo não é criar imediatamente um clone completo de grandes plataformas, mas lançar uma primeira versão operacional, bonita e confiável para validar pedidos reais em Soure e Salvaterra.

## Fase 0 — Fundação

Objetivo: preparar o projeto para desenvolvimento consistente.

Entregáveis:

- Repositório Git.
- Setup Next.js com TypeScript.
- Tailwind e shadcn/ui.
- PostgreSQL e Prisma.
- Estrutura `/docs`.
- Schema inicial.
- Seed inicial.
- Autenticação básica.
- Layout base.
- README.
- `.env.example`.

Critério de aceite:

- Projeto roda localmente.
- Banco migra corretamente.
- Seed cria dados iniciais.
- Build não quebra.

## Fase 1 — MVP Cliente

Objetivo: permitir que cliente faça pedido.

Backlog:

- Seleção de cidade.
- Home do delivery.
- Listagem de lojas.
- Filtro por categoria.
- Página da loja.
- Lista de produtos.
- Modal/página de produto.
- Adicionais.
- Carrinho.
- Checkout.
- Endereço.
- Pagamento offline.
- Confirmação de maioridade para bebida.
- Acompanhamento do pedido.

Critério de aceite:

- Cliente consegue concluir pedido real de ponta a ponta.

## Fase 2 — Painel do Estabelecimento

Objetivo: permitir que lojista opere pedidos e cardápio.

Backlog:

- Login lojista.
- Dashboard da loja.
- Abrir/fechar loja.
- Gerenciar horários.
- Gerenciar categorias de produtos.
- Criar/editar/pausar produtos.
- Gerenciar adicionais.
- Receber pedidos.
- Aceitar pedido.
- Recusar pedido com motivo.
- Atualizar status.
- Ver histórico.
- Ver faturamento básico.

Critério de aceite:

- Lojista consegue receber e operar pedido sem intervenção do admin.

## Fase 3 — Painel Administrativo

Objetivo: controlar a plataforma.

Backlog:

- Dashboard admin.
- Gerenciar usuários.
- Gerenciar lojas.
- Aprovar/suspender lojas.
- Gerenciar cidades.
- Gerenciar bairros.
- Gerenciar categorias globais.
- Ver todos os pedidos.
- Intervir em pedidos.
- Criar cupons.
- Criar banners.
- Relatórios básicos.
- Logs de auditoria.

Critério de aceite:

- Admin consegue operar plataforma e corrigir problemas.

## Fase 4 — Operação e monetização

Objetivo: profissionalizar operação.

Backlog:

- Repasses financeiros.
- Comissão por loja.
- Cupom por loja.
- Destaques patrocinados.
- Relatório CSV.
- Taxa por bairro.
- Notificações internas.
- WhatsApp fallback.
- Impressão de comanda ou tela de comanda.

Critério de aceite:

- Plataforma consegue gerar relatório de valores por loja.

## Fase 5 — Entregadores

Objetivo: ativar operação de entrega parceira.

Backlog:

- Cadastro de entregador.
- Status online/offline.
- Atribuição manual de pedido.
- Tela de entregas.
- Aceitar entrega.
- Marcar coletado.
- Marcar em rota.
- Marcar entregue.
- Ganhos do entregador.

Critério de aceite:

- Admin ou loja consegue atribuir pedido a entregador.

## Fase 6 — Pagamentos online

Objetivo: reduzir pagamento manual.

Backlog:

- Pix online.
- Webhook de pagamento.
- Status automático.
- Reembolso/cancelamento.
- Cartão online.
- Conciliação.

Critério de aceite:

- Pedido Pix online muda status automaticamente após pagamento confirmado.

## Fase 7 — App nativo

Objetivo: publicar app Android/iOS.

Backlog:

- Avaliar Expo/React Native.
- Reutilizar API e regras de negócio.
- App cliente.
- App entregador, se necessário.
- Push notification.
- Publicação Play Store.

Critério de aceite:

- App instalável via loja.

## Fase 8 — Escala regional

Objetivo: expandir para outras cidades.

Backlog:

- Multi-cidade avançado.
- Subdomínios ou landing por cidade.
- Campanhas por cidade.
- Programa de lojistas.
- Clube de vantagens.
- Cashback.
- Recomendações.
- Integrações com PDV.

## Prioridades absolutas do MVP

1. Pedido ponta a ponta.
2. Painel lojista funcional.
3. Painel admin funcional.
4. Mobile impecável.
5. Banco consistente.
6. Autorização segura.
7. Bebidas com controle de idade.
8. Deploy pronto.

## O que não fazer no MVP

- Não criar roteirização complexa.
- Não criar app nativo antes de validar PWA.
- Não criar IA antes de fluxo básico funcionar.
- Não criar marketplace aberto sem aprovação de lojistas.
- Não criar pagamento online sem webhook bem tratado.
- Não criar funcionalidades apenas para impressionar se elas aumentarem fragilidade operacional.
