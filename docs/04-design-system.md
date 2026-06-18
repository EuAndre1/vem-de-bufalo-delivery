---
project: Vem de Búfalo
type: delivery-marketplace
region: Soure e Salvaterra, Ilha do Marajó, Pará, Brasil
status: fonte-oficial-do-projeto
language: pt-BR
---

# 04 — Design System

## Direção visual

O **Vem de Búfalo** deve parecer moderno, local, rápido e confiável. A interface precisa transmitir simplicidade para o cliente e controle profissional para o lojista.

O design deve ser mobile-first. A versão desktop é importante para admin e lojista, mas a prioridade absoluta é a experiência no celular.

## Personalidade visual

Palavras-chave:

- Local
- Rápido
- Confiável
- Acolhedor
- Moderno
- Marajoara
- Simples
- Organizado

Evitar:

- Interface pesada.
- Poluição visual.
- Excesso de elementos regionais.
- Copiar visual de iFood, Rappi ou aiqfome.
- Layout com cara de sistema antigo.

## Paleta sugerida

A paleta deve usar tons quentes e apetitosos, com referência sutil ao Marajó.

Sugestão inicial:

```txt
Primary: #E85D04   // laranja forte, ação e fome
Primary dark: #C2410C
Secondary: #2F855A // verde regional, equilíbrio
Accent: #FBBF24    // amarelo promocional
Background: #FFF8F0
Surface: #FFFFFF
Text: #1F2937
Muted: #6B7280
Border: #E5E7EB
Danger: #DC2626
Success: #16A34A
Warning: #F59E0B
```

## Tipografia

Usar fonte sans-serif moderna, legível em celular.

Sugestões:

- Inter
- Nunito Sans
- Manrope
- System font stack

Regras:

1. Títulos fortes e legíveis.
2. Corpo com boa altura de linha.
3. Preços sempre destacados.
4. Botões com texto claro.
5. Evitar fontes decorativas.

## Layout mobile

### Navegação inferior do cliente

Itens sugeridos:

- Início
- Buscar
- Pedidos
- Perfil

### Header do cliente

Deve mostrar:

- Cidade/endereço atual.
- Busca.
- Ícone de carrinho ou pedido ativo.

### Home

Ordem recomendada:

1. Localização/cidade.
2. Busca: “O que você quer pedir hoje?”
3. Banners promocionais.
4. Categorias horizontais.
5. Lojas abertas.
6. Promoções.
7. Mais pedidos.
8. Lojas fechadas/em breve.

## Componentes principais

### StoreCard

Deve exibir:

- Logo.
- Nome da loja.
- Categoria.
- Aberta/fechada.
- Tempo estimado.
- Taxa de entrega.
- Pedido mínimo.
- Avaliação.
- Selo promocional, quando houver.

### ProductCard

Deve exibir:

- Foto.
- Nome.
- Descrição curta.
- Preço.
- Preço promocional, se houver.
- Estado indisponível.
- Selo maioridade, se aplicável.

### CartSummary

Deve exibir:

- Subtotal.
- Entrega.
- Serviço.
- Desconto.
- Total.
- Botão de continuar.

### OrderStatusTimeline

Deve exibir status de forma simples:

- Pedido recebido.
- Aceito.
- Em preparo.
- Pronto.
- Saiu para entrega.
- Entregue.

## Estados obrigatórios

Toda tela crítica deve ter:

- Loading state.
- Empty state.
- Error state.
- Success feedback.

Exemplos:

```txt
Nenhuma loja aberta agora.
Este produto está indisponível no momento.
Sua sacola está vazia.
Não foi possível enviar seu pedido. Tente novamente.
```

## Experiência do lojista

O painel do lojista deve ser objetivo, com foco operacional.

Tela inicial:

- Loja aberta/fechada.
- Pedidos pendentes.
- Pedidos em preparo.
- Faturamento do dia.
- Produtos pausados.

Pedidos devem ter botões grandes:

- Aceitar
- Recusar
- Preparando
- Pronto
- Saiu para entrega
- Concluir

## Experiência do admin

Admin deve priorizar controle e diagnóstico:

- Pedidos recentes.
- Lojas ativas/inativas.
- Novos cadastros.
- Volume por cidade.
- Faturamento bruto.
- Problemas operacionais.

## Acessibilidade

1. Contraste suficiente.
2. Botões com tamanho mínimo adequado para toque.
3. Labels em formulários.
4. Feedback textual além de cor.
5. Não depender apenas de ícones.

## Microcopy

Tom de voz:

- Claro.
- Amigável.
- Local.
- Sem excesso de gírias.

Exemplos:

```txt
Entregar em Soure
Entregar em Salvaterra
O que você quer pedir hoje?
Loja fechada agora
Pedido mínimo não atingido
Conferir documento na entrega
Seu pedido foi enviado para a loja
```

## Critério de aprovação visual

A interface deve parecer pronta para apresentar a lojistas reais. Não aceitar telas com aparência de protótipo bruto, espaçamento inconsistente, cards desalinhados ou hierarquia visual fraca.
