# Database Best Practices — Global Rules

## PostgreSQL / Supabase

### Queries
- **Index foreign keys** — sempre, sem excecao
- **Index colunas RLS** — `(SELECT auth.uid())` pattern
- **Select explicito** — nunca `SELECT *` em producao
- **Cursor pagination** — `WHERE id > $last` ao inves de OFFSET
- **Batch inserts** — multi-row INSERT, nunca loop individual
- **Transactions curtas** — nunca hold lock durante API call externa

### Schema
- `bigint` pra IDs, `text` pra strings, `timestamptz` pra timestamps, `numeric` pra dinheiro
- `lowercase_snake_case` pra identificadores
- Constraints: PK, FK com ON DELETE, NOT NULL, CHECK
- UUIDv7 ou IDENTITY > random UUID pra PKs

### RLS (Row Level Security)
- Habilitar em TODA tabela multi-tenant
- Usar `(SELECT auth.uid())` — nao chamar funcao por row
- Index colunas usadas em policies
- Nunca `GRANT ALL` pra application users

### Indexes
- Partial indexes: `WHERE deleted_at IS NULL` pra soft deletes
- Covering indexes: `INCLUDE (col)` pra evitar table lookups
- Composite: equality columns primeiro, range depois
- CONCURRENTLY pra tabelas existentes em producao

### Anti-Patterns (Flag imediato)
- `SELECT *` em producao
- `varchar(255)` sem razao — usar `text`
- `timestamp` sem timezone — usar `timestamptz`
- OFFSET pagination em tabelas grandes
- Queries nao parametrizadas (SQL injection)
- `GRANT ALL` pra app users
- N+1 query patterns

## Firebase / Firestore

### Leituras
- Sempre `limit()` em queries — nunca ler collection inteira
- Denormalizar dados lidos juntos (evitar joins)
- Cache layer pra dados que mudam pouco
- Aggregation docs pra contadores (nao count queries)
- `getDocFromCache` antes de `getDocFromServer`

### Listeners
- SEMPRE cleanup via `unsub()` no useEffect return
- Limitar scope do listener (query especifica > collection inteira)

### Security Rules
- Custom claims > `get()` em rules (0 reads extras)
- Nunca `get()` desnecessario em security rules

### Writes
- `writeBatch()` pra multiplas writes (max 500/batch)
- Nunca loop de writes individuais

## Migrations
- TODA mudanca via migration file — nunca SQL manual em prod
- Schema changes separados de data migrations
- IF NOT EXISTS / IF EXISTS pra idempotencia
- CREATE INDEX CONCURRENTLY em tabelas existentes
- Testar com dados tamanho producao
- Ver skill `database-migrations` e `supabase-migrations`
