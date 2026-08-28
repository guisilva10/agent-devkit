---
name: react-patterns
description: React 19 patterns — hooks, RSC, Suspense, forms, TanStack Query, state management, composition, performance, accessibility. Ativar quando criar/revisar components React.
---

# React Patterns — Stack Padrão

## Quando Ativar
- Criar/modificar React components, hooks, component trees
- Revisar JSX/TSX
- Decidir state shape ou composição
- Trabalhar com Server/Client Components (Next.js App Router)
- Implementar forms com React 19 actions
- Data fetching com TanStack Query / RSC

## Render = Pure Function of Props + State
```tsx
// BOM: derivar durante render
function Cart({ items }: { items: CartItem[] }) {
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  return <span>{formatMoney(total)}</span>
}

// RUIM: derived state em useEffect
function Cart({ items }: { items: CartItem[] }) {
  const [total, setTotal] = useState(0)
  useEffect(() => {
    setTotal(items.reduce((sum, i) => sum + i.price * i.qty, 0))
  }, [items]) // render cycle extra, pode dessincronizar
}
```

## Hooks Discipline
- Top-level SEMPRE, nunca conditional
- Cleanup every subscription/interval/listener
- Functional updater quando state depende do anterior
- NÃO memoizar por default — add `useMemo`/`useCallback` só quando profiler prova
- Custom hook só quando mesma sequência aparece em 2+ components

## State Decision Tree
```
1 component? → useState
Parent + descendants? → lift to nearest common ancestor
Distant branches + low-freq? → Context
High-freq shared? → Zustand/Jotai
Server data? → TanStack Query / RSC fetch
```

## Server/Client Components (RSC)
```tsx
// Server Component (default, async, sem JS no client)
export default async function ProductPage({ params }: { params: { id: string } }) {
  const product = await db.product.findUnique({ where: { id: params.id } })
  if (!product) notFound()
  return <ProductView product={product} />
}

// Client Component (opt-in com "use client")
"use client"
export function AddToCartButton({ productId }: { productId: string }) {
  const [pending, startTransition] = useTransition()
  return (
    <button disabled={pending} onClick={() => startTransition(() => addToCart(productId))}>
      {pending ? "Adicionando..." : "Adicionar"}
    </button>
  )
}
```

Boundaries:
- Server → Client: props serializáveis ou `children`
- Client → Server: Server Actions via `<form action>` ou event handlers
- NUNCA importar Server Component de Client Component

## Suspense + Error Boundaries
```tsx
<ErrorBoundary fallback={<ErrorView />}>
  <Suspense fallback={<UserSkeleton />}>
    <UserDetail id={id} />
  </Suspense>
</ErrorBoundary>
```
Suspense boundaries perto dos dados, não na raiz da rota.

## Forms — React 19 Actions
```tsx
"use client"
import { useActionState } from "react"

const initial = { error: null as string | null }

async function createAction(_prev: typeof initial, formData: FormData) {
  "use server"
  const parsed = Schema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: "Input inválido" }
  await db.item.create({ data: parsed.data })
  return { error: null }
}

export function CreateForm() {
  const [state, formAction, pending] = useActionState(createAction, initial)
  return (
    <form action={formAction}>
      <input name="name" required />
      <button type="submit" disabled={pending}>Salvar</button>
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  )
}
```

## Data Fetching
| Need | Tool |
|------|------|
| Per-request Next.js | RSC `await fetch()` |
| Client cache + mutations | TanStack Query |
| Real-time | SSE / WebSockets |
| Fire-and-forget | `fetch()` em event handler |

## Composition
- `children` pra slots simples
- Named slots via props de component
- Compound components com Context pra state compartilhado
- Render props quando consumer controla rendering

## Performance
- `React.memo` só quando: renders frequentes + props iguais + render caro
- Split context por concern
- `useSyncExternalStore` pra external stores
- Keys estáveis (DB id, não index)
- Virtualizar >50 items com `@tanstack/react-virtual`

## Accessibility
- Semantic HTML antes de `role`
- Todo interativo acessível via keyboard
- Form inputs com labels
- Focus management em route changes e modals
