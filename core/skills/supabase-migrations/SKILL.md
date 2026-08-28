---
name: supabase-migrations
description: Padrao de migration scripts Node.js/Deno pra Supabase — executar SQL via scripts ao inves de colar no SQL Editor. Auditavel, versionado, repetivel.
---

# Supabase Migration Scripts

Scripts programaticos pra executar migrations no Supabase ao inves de rodar SQL manualmente no SQL Editor.

## Quando Ativar

- Criando/alterando tabelas no Supabase
- Rodando data migrations (backfill, transform)
- Precisando de migrations repetiveis e auditaveis
- Setup de novo projeto Supabase
- Qualquer mudanca de schema que precise ser rastreavel

## Por Que Scripts > SQL Direto

| SQL Direto (SQL Editor) | Scripts (Node.js/Deno) |
|------------------------|------------------------|
| Sem version control | Versionado no git |
| Sem audit trail | Historico completo |
| Nao repetivel | Idempotente, re-executavel |
| Propenso a erro humano | Validacao automatica |
| Sem rollback | Rollback programatico |
| Dificil em CI/CD | Integravel com pipeline |

## Estrutura Projeto

```
supabase/
├── migrations/           # Migration scripts (numerados)
│   ├── 001_create_tables.ts
│   ├── 002_add_columns.ts
│   ├── 003_seed_data.ts
│   └── run.ts            # Runner script
├── functions/            # Edge Functions
├── setup.sql             # SQL consolidado (referencia)
└── config.toml
```

## Pattern: Node.js Migration Script

### Runner (`supabase/migrations/run.ts`)

```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Service role pra bypass RLS
)

async function runMigration(name: string, sql: string) {
  console.log(`Running migration: ${name}...`)

  const { error } = await supabase.rpc('exec_sql', { query: sql })

  if (error) {
    console.error(`FAILED: ${name}`, error.message)
    throw error
  }

  console.log(`OK: ${name}`)
}

// Rodar migrations em ordem
async function main() {
  const migrations = [
    { name: '001_create_profiles', sql: await import('./001_create_profiles') },
    { name: '002_add_skin_profiles', sql: await import('./002_add_skin_profiles') },
  ]

  for (const m of migrations) {
    await runMigration(m.name, m.sql.default)
  }

  console.log('All migrations complete!')
}

main().catch(console.error)
```

### Migration File (`001_create_profiles.ts`)

```typescript
export default `
  CREATE TABLE IF NOT EXISTS profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name text,
    email text UNIQUE,
    role text DEFAULT 'USER' CHECK (role IN ('ADMIN', 'USER')),
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
  );

  ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

  CREATE POLICY "profiles_select_own" ON profiles
    FOR SELECT USING (auth.uid() = id);
`
```

## Pattern: Deno Migration (Edge Function)

Pra executar via `supabase functions invoke`:

```typescript
// supabase/functions/run-migration/index.ts
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

Deno.serve(async (req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  const { migration } = await req.json()

  const migrations: Record<string, string> = {
    '001_add_column': `
      ALTER TABLE skin_profiles
        ADD COLUMN IF NOT EXISTS facial_analysis jsonb;
    `,
    '002_fix_type': `
      ALTER TABLE skin_profiles
        ALTER COLUMN uses_makeup TYPE text USING
          CASE WHEN uses_makeup = true THEN 'daily'
               WHEN uses_makeup = false THEN 'never'
               ELSE NULL END;
    `,
  }

  const sql = migrations[migration]
  if (!sql) {
    return new Response(JSON.stringify({ error: 'Migration not found' }), { status: 404 })
  }

  const { error } = await supabase.rpc('exec_sql', { query: sql })

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 })
  }

  return new Response(JSON.stringify({ ok: true, migration }))
})
```

## Pattern: Script Local com psql

Mais simples pra dev local ou CI:

```bash
#!/bin/bash
# supabase/migrations/run.sh

DB_URL="${DATABASE_URL:-postgresql://postgres:postgres@localhost:54322/postgres}"

for f in supabase/migrations/*.sql; do
  echo "Running: $f"
  psql "$DB_URL" -f "$f" || { echo "FAILED: $f"; exit 1; }
  echo "OK: $f"
done
```

## Pattern: Migration com Validacao

```typescript
// Valida pre-condicoes antes de rodar
async function safeMigration(supabase: SupabaseClient, migration: {
  name: string
  preCheck?: string  // SQL que deve retornar rows pra migration prosseguir
  sql: string
  postCheck?: string // SQL que valida resultado
}) {
  // Pre-check
  if (migration.preCheck) {
    const { data } = await supabase.rpc('exec_sql', { query: migration.preCheck })
    if (!data?.length) {
      console.log(`SKIP: ${migration.name} — pre-check falhou (ja aplicada?)`)
      return
    }
  }

  // Run
  const { error } = await supabase.rpc('exec_sql', { query: migration.sql })
  if (error) throw new Error(`${migration.name}: ${error.message}`)

  // Post-check
  if (migration.postCheck) {
    const { data } = await supabase.rpc('exec_sql', { query: migration.postCheck })
    if (!data?.length) {
      throw new Error(`${migration.name}: post-check falhou!`)
    }
  }

  console.log(`OK: ${migration.name}`)
}
```

## Regras

1. **Nunca rodar SQL direto no SQL Editor pra mudancas de schema** — sempre via script
2. **Numerar migrations** sequencialmente (001, 002, 003...)
3. **IF NOT EXISTS / IF EXISTS** em todo DDL pra idempotencia
4. **Service role key** pra migrations (bypass RLS)
5. **Separar schema changes de data migrations**
6. **Guardar SQL consolidado** (`setup.sql`) como referencia, mas nunca rodar direto
7. **Testar em projeto staging** antes de prod
8. **Commit scripts no git** — versionamento = auditoria

## Package.json Scripts

```json
{
  "scripts": {
    "db:migrate": "tsx supabase/migrations/run.ts",
    "db:migrate:prod": "SUPABASE_URL=$PROD_URL SUPABASE_SERVICE_ROLE_KEY=$PROD_KEY tsx supabase/migrations/run.ts",
    "db:setup": "psql $DATABASE_URL -f supabase/setup.sql"
  }
}
```
