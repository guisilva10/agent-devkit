---
name: prisma-patterns
description: Prisma ORM best practices — queries, transactions, N+1, pagination, error handling, serverless. Ativar em projetos com Prisma.
---

# Prisma Patterns — Stack Padrão

## Quando Ativar
- Criar/modificar queries Prisma
- Schema design
- Performance DB
- Migrations
- Error handling DB

## PrismaClient Singleton
```typescript
// src/lib/prisma.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['error'],
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

## Select vs Include
```typescript
// BOM: select explícito (menor payload)
const user = await prisma.user.findUnique({
  where: { id },
  select: { id: true, name: true, email: true }
})

// EVITAR: include traz relação inteira
const user = await prisma.user.findUnique({
  where: { id },
  include: { posts: true } // N posts sem limit!
})

// CORRETO: include com filtro
const user = await prisma.user.findUnique({
  where: { id },
  include: { posts: { take: 10, orderBy: { createdAt: 'desc' } } }
})
```

## N+1 Prevention
```typescript
// RUIM: N+1
const users = await prisma.user.findMany()
for (const user of users) {
  const posts = await prisma.post.findMany({ where: { authorId: user.id } })
}

// BOM: single query com include
const users = await prisma.user.findMany({
  include: { posts: { take: 5 } }
})
```

## Transactions
```typescript
// Sequential (dependências)
const [user, profile] = await prisma.$transaction([
  prisma.user.create({ data: userData }),
  prisma.profile.create({ data: profileData }),
])

// Interactive (lógica condicional)
await prisma.$transaction(async (tx) => {
  const account = await tx.account.findUnique({ where: { id } })
  if (account.balance < amount) throw new Error('Saldo insuficiente')
  await tx.account.update({ where: { id }, data: { balance: { decrement: amount } } })
}, { timeout: 10000 })
```

## Cursor Pagination (NÃO OFFSET)
```typescript
const items = await prisma.item.findMany({
  take: 20,
  skip: cursor ? 1 : 0,
  cursor: cursor ? { id: cursor } : undefined,
  orderBy: { createdAt: 'desc' },
})
```

## Error Handling
```typescript
import { Prisma } from '@prisma/client'

try {
  await prisma.user.create({ data })
} catch (e) {
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === 'P2002') return { error: 'Email já existe' }
    if (e.code === 'P2025') return { error: 'Registro não encontrado' }
  }
  throw e
}
```

## Soft Delete
```typescript
// Schema
model User {
  deletedAt DateTime?
}

// Middleware
prisma.$use(async (params, next) => {
  if (params.action === 'findMany') {
    params.args.where = { ...params.args.where, deletedAt: null }
  }
  return next(params)
})
```

## Serverless (Neon/Supabase)
```typescript
// Connection pooling via Prisma Accelerate ou pgBouncer
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL") // pra migrations
}
```

## Anti-Patterns
- `updateMany` retorna count, não records — use `update` se precisa do objeto
- `$transaction` timeout default 5s — aumentar pra ops longas
- `migrate dev` pode resetar DB em conflito — cuidado em staging
- `@updatedAt` é pulado em bulk writes
- `findUniqueOrThrow` + soft delete = bug (encontra deletados)
- `deleteMany` sem `where` = apaga tudo
