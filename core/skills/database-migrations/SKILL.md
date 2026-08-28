---
name: database-migrations
description: Padroes migration DB para schema changes, data migrations, rollbacks e zero-downtime. PostgreSQL, Prisma, Drizzle, Supabase.
---

# Database Migration Patterns

Mudancas de schema seguras e reversiveis pra sistemas em producao.

## Quando Ativar

- Criar ou alterar tabelas
- Adicionar/remover colunas ou indexes
- Rodar data migrations (backfill, transform)
- Planejar zero-downtime schema changes
- Configurar migration tooling pra projeto novo

## Principios Core

1. **Toda mudanca e migration** — nunca alterar DB producao manualmente
2. **Migrations sao forward-only em prod** — rollbacks via novas forward migrations
3. **Schema e data migrations separados** — nunca misturar DDL e DML na mesma migration
4. **Testar com dados tamanho producao** — migration que funciona com 100 rows pode travar com 10M
5. **Migrations sao imutaveis apos deploy** — nunca editar migration que ja rodou em prod

## Safety Checklist

- [ ] Migration tem UP e DOWN (ou marcada irreversivel)
- [ ] Sem full table locks em tabelas grandes (usar concurrent)
- [ ] Colunas novas tem defaults ou sao nullable
- [ ] Indexes criados CONCURRENTLY (tabelas existentes)
- [ ] Data backfill em migration separada do schema change
- [ ] Testado contra copia dos dados producao
- [ ] Plano de rollback documentado

## PostgreSQL Patterns

### Adicionar Coluna Safe

```sql
-- BOM: Nullable, sem lock
ALTER TABLE users ADD COLUMN avatar_url TEXT;

-- BOM: Com default (PG 11+ instant, sem rewrite)
ALTER TABLE users ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT true;

-- RUIM: NOT NULL sem default (rewrite full table, lock)
ALTER TABLE users ADD COLUMN role TEXT NOT NULL;
```

### Index Sem Downtime

```sql
-- RUIM: Bloqueia writes em tabelas grandes
CREATE INDEX idx_users_email ON users (email);

-- BOM: Non-blocking
CREATE INDEX CONCURRENTLY idx_users_email ON users (email);
-- CONCURRENTLY nao roda dentro de transaction block
```

### Renomear Coluna (Zero-Downtime)

Nunca renomear direto. Expand-contract:

```sql
-- Migration 001: Adicionar nova coluna
ALTER TABLE users ADD COLUMN display_name TEXT;

-- Migration 002: Backfill (data migration separada)
UPDATE users SET display_name = username WHERE display_name IS NULL;

-- Deploy app lendo/escrevendo ambas colunas

-- Migration 003: Dropar antiga
ALTER TABLE users DROP COLUMN username;
```

### Large Data Migrations

```sql
-- RUIM: Update all rows em 1 transaction (lock)
UPDATE users SET normalized_email = LOWER(email);

-- BOM: Batch com progresso
DO $$
DECLARE
  batch_size INT := 10000;
  rows_updated INT;
BEGIN
  LOOP
    UPDATE users
    SET normalized_email = LOWER(email)
    WHERE id IN (
      SELECT id FROM users
      WHERE normalized_email IS NULL
      LIMIT batch_size
      FOR UPDATE SKIP LOCKED
    );
    GET DIAGNOSTICS rows_updated = ROW_COUNT;
    EXIT WHEN rows_updated = 0;
    COMMIT;
  END LOOP;
END $$;
```

## Prisma

```bash
npx prisma migrate dev --name add_user_avatar    # Criar migration
npx prisma migrate deploy                         # Aplicar em prod
npx prisma migrate reset                          # Reset (dev only)
npx prisma generate                               # Gerar client
npx prisma migrate dev --create-only --name desc  # Empty migration pra SQL custom
```

## Drizzle

```bash
npx drizzle-kit generate   # Gerar migration
npx drizzle-kit migrate    # Aplicar
npx drizzle-kit push       # Push direto (dev only)
```

## Supabase (SQL Editor → Script Pattern)

Ver skill `supabase-migrations` para padrao de scripts JS ao inves de SQL direto.

## Zero-Downtime Strategy (Expand-Contract)

```
Fase 1: EXPAND
  - Adicionar nova coluna/tabela (nullable ou com default)
  - Deploy: app escreve AMBOS old e new
  - Backfill dados existentes

Fase 2: MIGRATE
  - Deploy: app le do NEW, escreve em AMBOS
  - Verificar consistencia dados

Fase 3: CONTRACT
  - Deploy: app so usa NEW
  - Dropar old coluna/tabela em migration separada
```

## Anti-Patterns

| Anti-Pattern | Por Que Falha | Melhor Approach |
|-------------|---------------|-----------------|
| SQL manual em prod | Sem audit trail, nao-repetivel | Sempre migration files |
| Editar migration deployed | Causa drift entre ambientes | Nova migration |
| NOT NULL sem default | Lock tabela, rewrite all rows | Nullable → backfill → constraint |
| Index inline em tabela grande | Bloqueia writes | CREATE INDEX CONCURRENTLY |
| Schema + data na mesma migration | Dificil rollback, transactions longas | Migrations separadas |
| Dropar coluna antes do codigo | App errors em coluna missing | Remove codigo primeiro |
