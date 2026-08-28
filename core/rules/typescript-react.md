# TypeScript + React — Global Rules

## TypeScript

### Types
- Exported functions: parameter + return types explícitos
- Local vars: deixar TS inferir
- `interface` pra object shapes extensíveis
- `type` pra unions, intersections, tuples, mapped types
- String literal unions > `enum` (geralmente)
- Sem `any` — usar `unknown` + type guards
- `React.FC` evitar — type props direto

### Validation
- Zod pra schema validation em boundaries
- Inferir types do schema: `z.infer<typeof schema>`

### Error Handling
- `async/await` com `try/catch`
- Narrow `unknown` com `instanceof Error`
- Typed error responses

## React

### Component Shape
```tsx
type Props = {
  user: User
  onSelect: (id: string) => void
}

export function UserCard({ user, onSelect }: Props) {
  return (
    <button type="button" onClick={() => onSelect(user.id)}>
      {user.name}
    </button>
  )
}
```

### Naming
- Components: `PascalCase` (arquivo e símbolo)
- Custom hooks: `useCamelCase`
- Event handlers: `handleClick`, `handleSubmit`
- Boolean props: `isLoading`, `hasError`, `canSubmit`
- Context: `<Domain>Context`, `<Domain>Provider`, `use<Domain>`

### Hooks
- Top level SEMPRE — nunca conditional
- Cleanup every subscription/interval/listener
- Functional updater quando state depende do anterior
- Custom hook SÓ quando mesma sequência aparece em 2+ components

### State Decision Tree
```
1 component → useState
Parent + descendants → lift to nearest common ancestor
Distant branches + low-freq → Context
High-freq shared → external store (Zustand/Jotai)
Server data → TanStack Query / SWR / RSC
```

### Server/Client (Next.js App Router)
- Default: Server Component
- `"use client"` SÓ quando usa state/effects/refs/browser APIs/event handlers
- `"use client"` na linha 1, antes de imports
- Server → Client: props serializáveis ou children
- Client → Server: Server Actions via `<form action>` ou event handlers
- NUNCA importar Server Component de Client Component

### JSX
- Self-close tags sem children: `<img />`
- Fragments `<>` > wrapper `<div>` quando possível
- Conditional: `{cond && <Foo />}` ou ternary
- Multi-line logic: extrair pra const acima do return

### Data Fetching
| Need | Tool |
|------|------|
| Per-request Next.js | RSC `await fetch()` |
| Client cache + mutations | TanStack Query |
| Lightweight client cache | SWR |
| Real-time | SSE / WebSockets |
| Fire-and-forget | `fetch()` em event handler |

Evitar `useEffect` + `fetch` pra app data.

### Forms
- React 19: `useActionState` + Server Actions (preferido)
- Complex: React Hook Form / TanStack Form
- Validação: Zod schemas
- `onBlur` validation pra UX

### Performance
- `React.memo` só quando profiler justifica
- Split contexts por concern
- Virtualize >50 items
- Lazy load routes
- Stable keys (DB id, não index)
