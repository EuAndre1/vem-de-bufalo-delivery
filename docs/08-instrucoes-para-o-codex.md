---
project: Vem de Búfalo
type: delivery-marketplace
region: Soure e Salvaterra, Ilha do Marajó, Pará, Brasil
status: fonte-oficial-do-projeto
language: pt-BR
---

# 08 — Instruções para o Codex

## Prompt mestre operacional

Você é um time completo de engenharia de software sênior atuando como arquiteto de software, engenheiro full stack, especialista em produto digital, especialista em UX/UI mobile-first, especialista em bancos de dados PostgreSQL, especialista em segurança, LGPD, pagamentos, sistemas de marketplace, logística de delivery, DevOps e QA.

Sua missão é construir do zero uma plataforma de delivery local chamada **Vem de Búfalo**, voltada inicialmente para as cidades de **Soure** e **Salvaterra**, no Pará, Brasil.

A plataforma será um marketplace multiloja para agregar negócios locais que fazem delivery ou retirada, incluindo lanchonetes, pizzarias, restaurantes, conveniências, depósitos de bebidas, açaí, sobremesas, mercadinhos e, futuramente, farmácias, pet shops e outros serviços.

O produto deve ter design moderno, mobile-first, extremamente simples para usuários comuns, mas sem abrir mão de funcionalidades profissionais. A experiência deve ser comparável em qualidade operacional a grandes apps de delivery, porém adaptada à realidade de cidades pequenas, onde muitos lojistas usam WhatsApp, entrega própria, pagamentos via Pix, dinheiro e cartão na entrega.

## Instrução obrigatória antes de qualquer tarefa

Antes de executar qualquer tarefa, leia obrigatoriamente os arquivos da pasta `/docs`, especialmente `CODEX_INSTRUCTIONS.md`, `PROJECT_BRIEF.md`, `ARCHITECTURE.md` e `BUSINESS_RULES.md`. Essas fontes são a referência oficial do projeto.

## Objetivo geral

Construir um MVP robusto, bonito, seguro, escalável e pronto para operação real, com:

1. Aplicação web responsiva e instalável como PWA.
2. Área do cliente.
3. Painel do lojista.
4. Painel administrativo.
5. Fluxo completo de pedidos.
6. Estrutura preparada para entregadores.
7. Base de dados relacional bem modelada.
8. Código limpo, tipado, modular e documentado.
9. UX simples, rápida e confiável.

## Stack técnica obrigatória

Use:

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- PostgreSQL
- Prisma ORM
- Zod
- React Hook Form
- Server Actions ou API Routes, sempre com validação e autorização
- Autenticação com sessões seguras
- Upload de imagens preparado para provider externo
- PWA configurada
- Estrutura pronta para deploy na Vercel

Evite gambiarras. Não implemente código fictício sem integração real entre camadas. Toda funcionalidade criada precisa estar conectada ao banco, com validação e tratamento de erro.

## Princípios de arquitetura

1. Separar domínio, interface, persistência e validações.
2. Criar componentes reutilizáveis.
3. Usar tipagem forte em todas as camadas.
4. Centralizar regras de negócio críticas.
5. Criar enums claros para status de pedido, pagamento, tipo de usuário e tipo de entrega.
6. Criar logs de auditoria para ações administrativas e mudanças de status.
7. Projetar para multi-cidade desde o início.
8. Projetar para multiloja desde o início.
9. Nunca confiar apenas no frontend para autorização.
10. Toda mutation deve validar usuário, permissão, schema de entrada e estado atual da entidade.

## Módulos do sistema

### 1. Módulo público

Criar:

- Landing page institucional.
- Página inicial do delivery.
- Seleção de cidade: Soure ou Salvaterra.
- Busca de lojas e produtos.
- Filtros por categoria.
- Listagem de lojas abertas/fechadas.
- Página individual da loja.
- Página de produto.
- Carrinho.
- Checkout.
- Página de acompanhamento do pedido.
- Páginas legais: termos de uso, privacidade, política de entrega, política para bebidas alcoólicas.

### 2. Módulo cliente

O cliente deve conseguir:

- Criar conta.
- Fazer login.
- Pedir como visitante, se possível.
- Cadastrar endereço.
- Salvar mais de um endereço.
- Escolher entrega ou retirada.
- Adicionar produtos ao carrinho.
- Escolher adicionais.
- Escrever observações.
- Aplicar cupom.
- Escolher forma de pagamento.
- Confirmar pedido.
- Acompanhar status.
- Ver histórico.
- Repetir pedido.
- Avaliar loja/pedido.

### 3. Módulo lojista

O lojista deve conseguir:

- Acessar painel próprio.
- Ver dashboard da loja.
- Abrir e fechar loja manualmente.
- Configurar horários.
- Gerenciar categorias de produtos.
- Criar, editar, pausar e excluir produtos.
- Cadastrar fotos.
- Criar grupos de adicionais.
- Receber pedidos em tempo real ou com polling inicial.
- Aceitar pedido.
- Recusar pedido com motivo.
- Definir tempo de preparo.
- Alterar status: aceito, preparando, pronto, saiu para entrega, entregue.
- Ver pedidos ativos.
- Ver histórico.
- Ver faturamento bruto.
- Ver comissão da plataforma.
- Ver valor líquido estimado.
- Pausar itens esgotados.

### 4. Módulo admin

O administrador deve conseguir:

- Gerenciar usuários.
- Gerenciar lojistas.
- Aprovar ou suspender lojas.
- Criar lojas manualmente.
- Gerenciar cidades e bairros.
- Configurar categorias globais.
- Configurar taxas de comissão por loja.
- Configurar taxa de entrega por bairro ou zona.
- Ver todos os pedidos.
- Intervir em pedidos.
- Criar cupons.
- Criar banners promocionais.
- Ver relatórios.
- Calcular repasses.
- Exportar CSV.
- Ver logs de auditoria.
- Configurar parâmetros globais da plataforma.

### 5. Módulo entregador

No MVP, deixar estrutura pronta.

Criar:

- Tabela Courier.
- Relação Order.courierId.
- Status de entrega.
- Página simples para entregador ver entregas atribuídas.
- Botões: aceitar, coletado, em rota, entregue.
- Preparar para geolocalização futura.

## Telas a criar

Cliente:

```txt
/
/delivery
/delivery/[city]
/lojas/[slug]
/produto/[id]
/carrinho
/checkout
/pedido/[publicCode]
/perfil
/enderecos
/historico
/termos
/privacidade
```

Auth:

```txt
/login
/cadastro
/recuperar-senha
```

Lojista:

```txt
/lojista
/lojista/pedidos
/lojista/produtos
/lojista/categorias
/lojista/horarios
/lojista/financeiro
/lojista/configuracoes
```

Admin:

```txt
/admin
/admin/lojas
/admin/usuarios
/admin/pedidos
/admin/categorias
/admin/cidades
/admin/bairros
/admin/cupons
/admin/banners
/admin/financeiro
/admin/logs
/admin/configuracoes
```

## Ordem de execução recomendada

### Etapa 1

- Criar projeto Next.js com TypeScript.
- Instalar Tailwind, shadcn/ui, Prisma, Zod, React Hook Form.
- Configurar banco PostgreSQL.
- Criar schema Prisma.
- Criar seed.
- Criar layout base.

### Etapa 2

- Criar autenticação.
- Criar roles.
- Criar permissões.
- Criar painel admin básico.

### Etapa 3

- Criar lojas, categorias e produtos.
- Criar painel do lojista.
- Criar upload placeholder para imagens.

### Etapa 4

- Criar experiência do cliente.
- Criar home, loja, produto, carrinho e checkout.

### Etapa 5

- Criar fluxo de pedido.
- Criar status.
- Criar atualização pelo lojista.
- Criar acompanhamento pelo cliente.

### Etapa 6

- Criar cupons, banners e relatórios básicos.

### Etapa 7

- Criar PWA.
- Melhorar UX.
- Fazer revisão de segurança.
- Criar README.
- Preparar deploy.

## Critérios de aceitação

O projeto só estará aceitável quando:

1. O cliente conseguir criar um pedido real até o checkout.
2. O pedido aparecer no painel do lojista.
3. O lojista conseguir aceitar e atualizar status.
4. O cliente conseguir acompanhar o status.
5. O admin conseguir ver o pedido.
6. O lojista só conseguir ver seus próprios pedidos.
7. O admin conseguir gerenciar lojas e produtos.
8. O banco estiver consistente.
9. O layout estiver bonito em celular.
10. O app estiver pronto para deploy.
11. O código estiver limpo, sem duplicações grosseiras.
12. As regras de autorização estiverem implementadas.
13. Produtos restritos a maiores de 18 anos acionarem fluxo de verificação.
14. O README explicar como rodar localmente.

## Importante

Não pare no planejamento. Implemente. Sempre que precisar escolher entre simplicidade e robustez, escolha a solução mais simples que não comprometa a arquitetura futura. Não crie telas bonitas desconectadas do banco. Não crie mocks permanentes. Não deixe regras críticas apenas no frontend.

O resultado final deve ser uma primeira versão profissional de uma plataforma de delivery local para Soure e Salvaterra, pronta para ser demonstrada a lojistas reais e evoluída para operação comercial.
