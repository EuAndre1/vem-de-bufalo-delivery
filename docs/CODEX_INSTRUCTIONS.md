---
project: Vem de Búfalo
type: delivery-marketplace
region: Soure e Salvaterra, Ilha do Marajó, Pará, Brasil
status: fonte-oficial-do-projeto
language: pt-BR
---

# Instruções Oficiais para o Codex — Projeto Vem de Búfalo

> **Regra máxima:** antes de executar qualquer tarefa, leia obrigatoriamente os arquivos da pasta `/docs`, especialmente `CODEX_INSTRUCTIONS.md`, `PROJECT_BRIEF.md`, `ARCHITECTURE.md` e `BUSINESS_RULES.md`. Essas fontes são a referência oficial do projeto.

Este projeto é uma plataforma de delivery local para Soure e Salvaterra, na Ilha do Marajó.

Antes de criar, alterar ou remover qualquer código, o Codex deve consultar os arquivos oficiais da pasta `/docs`.

## Fontes obrigatórias

- `/docs/PROJECT_BRIEF.md`
- `/docs/BUSINESS_RULES.md`
- `/docs/ARCHITECTURE.md`
- `/docs/DESIGN_SYSTEM.md`
- `/docs/DATABASE_SCHEMA.md`
- `/docs/API_SPEC.md`
- `/docs/ROADMAP.md`

## Regras obrigatórias

1. Não inventar regras de negócio fora dos documentos oficiais.
2. Não alterar estrutura de banco sem explicar impacto.
3. Não quebrar funcionalidades existentes.
4. Toda funcionalidade deve considerar cliente, estabelecimento, entregador e administrador.
5. A experiência mobile deve ser prioridade.
6. O design deve ser moderno, simples, rápido e adequado ao público local.
7. Toda alteração relevante deve incluir testes ou validação manual.
8. O projeto deve ser construído de forma escalável para receber novos tipos de negócios além de lanchonetes, pizzarias, conveniências e depósitos de bebidas.

## Contexto oficial do produto

O **Vem de Búfalo** é uma plataforma local de delivery criada para agregar estabelecimentos de Soure e Salvaterra em uma experiência única, rápida e confiável. O objetivo é atender moradores, turistas e estabelecimentos locais, respeitando a realidade operacional da Ilha do Marajó: negócios pequenos, atendimento por WhatsApp, entrega própria, pagamento via Pix, cartão na entrega, dinheiro, bairros com referências locais e horários variáveis.

O projeto deve ser construído como um marketplace multiloja, multicidade e multipapel, preparado para crescer para outras cidades do Marajó.

## Papéis principais

- `CUSTOMER`: cliente final.
- `MERCHANT_OWNER`: dono do estabelecimento.
- `MERCHANT_STAFF`: colaborador autorizado do estabelecimento.
- `COURIER`: entregador.
- `ADMIN`: administrador da plataforma.

## Escopo principal do MVP

O MVP deve entregar uma plataforma funcional com:

1. Aplicação web responsiva e instalável como PWA.
2. Área do cliente.
3. Painel do estabelecimento.
4. Painel administrativo.
5. Estrutura inicial para entregadores.
6. Fluxo completo de pedido.
7. Carrinho de uma loja por vez.
8. Cadastro de lojas, categorias, produtos, adicionais, horários e formas de pagamento.
9. Status de pedido com máquina de estados.
10. Verificação de maioridade para bebidas alcoólicas.
11. Pronto para deploy em ambiente de produção.

## Stack técnica obrigatória

Use preferencialmente:

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- PostgreSQL
- Prisma ORM
- Zod
- React Hook Form
- Autenticação com sessão segura
- Server Actions ou API Routes com validação e autorização
- PWA
- Deploy preparado para Vercel

## Princípios de engenharia

1. Código tipado, modular e legível.
2. Separação clara entre interface, domínio, validação, persistência e permissões.
3. Toda mutation precisa validar input, sessão, permissão e estado atual da entidade.
4. Não confiar no frontend para regra de negócio crítica.
5. Nunca expor dados de uma loja para outra loja.
6. Não criar telas meramente decorativas quando a funcionalidade exige persistência real.
7. Não criar mocks permanentes.
8. Não copiar código, marca, layout ou identidade visual de plataformas existentes.
9. Usar referências de mercado apenas para entender padrões operacionais.
10. Registrar decisões arquiteturais relevantes em `/docs/ARCHITECTURE.md` ou em um ADR específico.

## Regra anti-alucinação

Se uma informação estiver ausente nos documentos oficiais:

1. Não invente regra crítica.
2. Faça a menor suposição segura possível.
3. Registre a suposição no arquivo adequado como `ASSUMIDO TEMPORARIAMENTE`.
4. Implemente de forma simples, reversível e segura.
5. Não altere o escopo principal sem autorização explícita.

## Checklist antes de cada alteração

Antes de começar qualquer tarefa:

- [ ] Li `/docs/CODEX_INSTRUCTIONS.md`.
- [ ] Li o documento de domínio relacionado à tarefa.
- [ ] Entendi se a alteração afeta cliente, estabelecimento, entregador ou admin.
- [ ] Verifiquei se há impacto no banco.
- [ ] Verifiquei se há impacto em autorização/permissões.
- [ ] Verifiquei se há impacto em mobile UX.
- [ ] Defini como validar manualmente a alteração.

## Checklist após cada alteração

Após concluir qualquer tarefa:

- [ ] A aplicação compila.
- [ ] Tipos TypeScript estão corretos.
- [ ] Regras de autorização foram preservadas.
- [ ] Banco/migração estão consistentes.
- [ ] Fluxo mobile foi testado ou validado.
- [ ] O comportamento alterado foi documentado quando necessário.
- [ ] Nenhuma funcionalidade existente foi quebrada intencionalmente.
