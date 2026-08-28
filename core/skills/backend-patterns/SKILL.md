---
name: backend-patterns
description: Padroes arquitetura backend — API design, repository pattern, service layer, middleware, caching, error handling, auth, rate limiting.
---

# Backend Development Patterns

Padroes arquitetura pra aplicacoes server-side escalaveis.

## Quando Ativar

- Designing REST API endpoints
- Implementando repository, service, controller layers
- Otimizando queries DB (N+1, indexing, connection pooling)
- Adicionando caching (Redis, in-memory, HTTP headers)
- Background jobs / async processing
- Middleware (auth, logging, rate limiting)

## API Design

### RESTful Structure

```typescript
GET    /api/resources              // List
GET    /api/resources/:id          // Get one
POST   /api/resources              // Create
PUT    /api/resources/:id          // Replace
PATCH  /api/resources/:id          // Partial update
DELETE /api/resources/:id          // Delete

// Query params pra filter/sort/paginate
GET /api/resources?status=active&sort=created_at&limit=20&cursor=abc
```

### Repository Pattern

```typescript
interface ResourceRepository {
  findAll(filters?: Filters): Promise<Resource[]>
  findById(id: string): Promise<Resource | null>
  create(data: CreateDto): Promise<Resource>
  update(id: string, data: UpdateDto): Promise<Resource>
  delete(id: string): Promise<void>
}

class SupabaseResourceRepository implements ResourceRepository {
  async findAll(filters?: Filters): Promise<Resource[]> {
    let query = supabase.from('resources').select('id, name, status')
    if (filters?.status) query = query.eq('status', filters.status)
    if (filters?.limit) query = query.limit(filters.limit)
    const { data, error } = await query
    if (error) throw new Error(error.message)
    return data
  }
}
```

### Service Layer

```typescript
class ResourceService {
  constructor(private repo: ResourceRepository) {}

  async search(query: string, limit = 10): Promise<Resource[]> {
    // Business logic aqui, NAO no controller/route
    const results = await this.repo.findAll({ query, limit })
    return results.filter(r => r.isActive)
  }
}
```

### Middleware (Next.js)

```typescript
export function withAuth(handler: NextApiHandler): NextApiHandler {
  return async (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) return res.status(401).json({ error: 'Unauthorized' })
    try {
      req.user = await verifyToken(token)
      return handler(req, res)
    } catch {
      return res.status(401).json({ error: 'Invalid token' })
    }
  }
}
```

## Database Patterns

### N+1 Prevention

```typescript
// RUIM: N+1 queries
const items = await getItems()
for (const item of items) {
  item.owner = await getUser(item.ownerId) // N queries
}

// BOM: Batch fetch
const items = await getItems()
const ownerIds = items.map(i => i.ownerId)
const owners = await getUsers(ownerIds) // 1 query
const ownerMap = new Map(owners.map(o => [o.id, o]))
items.forEach(item => { item.owner = ownerMap.get(item.ownerId) })
```

### Select Explicito

```typescript
// RUIM
const { data } = await supabase.from('resources').select('*')

// BOM
const { data } = await supabase
  .from('resources')
  .select('id, name, status, created_at')
  .eq('status', 'active')
  .limit(10)
```

## Error Handling

### ApiError Pattern

```typescript
class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public isOperational = true
  ) {
    super(message)
  }
}

export function errorHandler(error: unknown): Response {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.statusCode })
  }
  if (error instanceof z.ZodError) {
    return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 })
  }
  console.error('Unexpected:', error)
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
}
```

### Retry com Backoff

```typescript
async function fetchWithRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  let lastError: Error
  for (let i = 0; i < maxRetries; i++) {
    try { return await fn() }
    catch (error) {
      lastError = error as Error
      if (i < maxRetries - 1) {
        await new Promise(r => setTimeout(r, Math.pow(2, i) * 1000))
      }
    }
  }
  throw lastError!
}
```

## Caching

### Cache-Aside Pattern

```typescript
async function getWithCache<T>(key: string, fetchFn: () => Promise<T>, ttl = 300): Promise<T> {
  const cached = await redis.get(key)
  if (cached) return JSON.parse(cached)

  const data = await fetchFn()
  await redis.setex(key, ttl, JSON.stringify(data))
  return data
}
```

## Auth Patterns

### JWT + RBAC

```typescript
type Permission = 'read' | 'write' | 'delete' | 'admin'

const rolePermissions: Record<string, Permission[]> = {
  admin: ['read', 'write', 'delete', 'admin'],
  moderator: ['read', 'write', 'delete'],
  user: ['read', 'write']
}

function hasPermission(role: string, perm: Permission): boolean {
  return rolePermissions[role]?.includes(perm) ?? false
}
```

## Logging Estruturado

```typescript
function log(level: string, message: string, context?: Record<string, unknown>) {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message,
    ...context
  }))
}
```

## Regras

- Select explicito > `SELECT *`
- Repository abstrai acesso dados, Service orquestra logica negocio
- Nunca logica de negocio no controller/route handler
- Rate limiting obrigatorio em endpoints publicos (usar store compartilhado, nao in-memory)
- Cursor pagination > OFFSET em tabelas grandes
- Transactions curtas — nunca hold lock durante API call externa
