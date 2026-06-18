# Server Actions

Server Actions e Route Handlers sensíveis devem chamar:

- schemas em `src/lib/validations`
- permissões em `src/lib/permissions`
- serviços de domínio em `src/lib/*` e `src/server/services`
- repositórios em `src/server/repositories`

Nenhuma mutation real deve confiar em cálculo ou permissão vindos da interface.
