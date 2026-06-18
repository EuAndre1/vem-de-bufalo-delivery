# Repositories

Esta pasta deve concentrar consultas Prisma reutilizáveis quando as rotas/API
actions reais forem conectadas ao banco.

No Quality Gate Zero, a camada foi reservada para evitar que páginas acessem
Prisma diretamente. A implementação de fluxo real de pedido deve criar
repositórios específicos por agregado, por exemplo `order-repository.ts`,
`store-repository.ts` e `cart-repository.ts`.
