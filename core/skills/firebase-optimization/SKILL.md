---
name: firebase-optimization
description: Firebase Firestore otimizacao de leituras — batching, caching, denormalizacao, listener management, offline. Minimizar custo e latencia.
---

# Firebase Optimization Patterns

Padroes pra minimizar leituras Firestore, reduzir custo e melhorar performance.

## Quando Ativar

- Projetos com Firebase Firestore
- Otimizando custo (billing por leitura)
- Performance de queries lentas
- Memory leaks com listeners
- Offline-first patterns

## Custo Firestore — Entender Antes de Codar

| Operacao | Custo |
|----------|-------|
| Document read | 1 read |
| Query (N docs) | N reads |
| Listener attach | 1 read |
| Listener update (changed doc) | 1 read |
| `getCountFromServer()` | 1 read |
| Cached read (offline) | 0 reads |

**Regra de ouro:** Cada documento retornado = 1 leitura cobrada. Queries sem resultados = 1 leitura minima.

## Anti-Patterns de Leitura

### 1. Loop de Gets Individuais (N+1)

```typescript
// RUIM: N reads separadas
const users = await getDocs(collection(db, 'users'))
for (const user of users.docs) {
  const profile = await getDoc(doc(db, 'profiles', user.id)) // N reads extras!
}

// BOM: Batch com Promise.all
const users = await getDocs(collection(db, 'users'))
const profileRefs = users.docs.map(u => doc(db, 'profiles', u.id))
const profiles = await Promise.all(profileRefs.map(ref => getDoc(ref)))

// MELHOR: Denormalizar dados no documento user
// Evita segunda query completamente
```

### 2. Listener Sem Cleanup

```typescript
// RUIM: Listener vazando memoria
useEffect(() => {
  onSnapshot(collection(db, 'messages'), (snap) => {
    setMessages(snap.docs.map(d => d.data()))
  })
  // Sem cleanup! Listener continua ativo apos unmount
}, [])

// BOM: Cleanup no return
useEffect(() => {
  const unsub = onSnapshot(collection(db, 'messages'), (snap) => {
    setMessages(snap.docs.map(d => d.data()))
  })
  return () => unsub() // Limpa listener
}, [])
```

### 3. Query Sem Limit

```typescript
// RUIM: Le TODOS documentos da collection
const all = await getDocs(collection(db, 'products'))
// 10K docs = 10K reads = $$$

// BOM: Limit + pagination
const first = await getDocs(
  query(collection(db, 'products'),
    orderBy('created_at', 'desc'),
    limit(20)
  )
)

// Proxima pagina
const next = await getDocs(
  query(collection(db, 'products'),
    orderBy('created_at', 'desc'),
    startAfter(lastDoc),
    limit(20)
  )
)
```

## Patterns de Otimizacao

### 1. Denormalizacao Estrategica

Duplicar dados pra evitar joins (Firestore nao tem JOIN):

```typescript
// Ao criar um post, salvar nome do autor junto
await addDoc(collection(db, 'posts'), {
  title: 'Meu post',
  content: '...',
  authorId: user.uid,
  authorName: user.displayName, // Denormalizado!
  authorAvatar: user.photoURL,  // Denormalizado!
  createdAt: serverTimestamp()
})

// Ao listar posts, NAO precisa buscar user separado
// Trade-off: update do nome precisa batch update em posts
```

### 2. Cache Layer (React)

```typescript
// Cache em memoria pra dados que nao mudam frequente
const cache = new Map<string, { data: unknown; timestamp: number }>()
const CACHE_TTL = 5 * 60 * 1000 // 5 min

async function getCached<T>(
  key: string,
  fetchFn: () => Promise<T>
): Promise<T> {
  const cached = cache.get(key)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data as T
  }

  const data = await fetchFn()
  cache.set(key, { data, timestamp: Date.now() })
  return data
}

// Uso
const products = await getCached('products-active', () =>
  getDocs(query(collection(db, 'products'), where('active', '==', true), limit(50)))
)
```

### 3. Aggregation Documents

```typescript
// RUIM: Contar documentos com query
const count = (await getDocs(collection(db, 'orders'))).size
// Le TODOS docs so pra contar!

// BOM: Manter contador em documento separado
// Incrementar via Cloud Function ou transaction
await runTransaction(db, async (tx) => {
  const statsRef = doc(db, 'stats', 'orders')
  const stats = await tx.get(statsRef)
  tx.update(statsRef, { count: (stats.data()?.count || 0) + 1 })
})

// Ler contador = 1 read ao inves de N
const stats = await getDoc(doc(db, 'stats', 'orders'))
console.log('Total:', stats.data()?.count)
```

### 4. Subcollections vs Embedded Arrays

```typescript
// EMBEDDED ARRAY — bom pra poucos items (<100), lidos junto com parent
{
  id: 'trail-1',
  name: 'Trilha React',
  steps: [
    { id: 's1', title: 'Intro', order: 0 },
    { id: 's2', title: 'Hooks', order: 1 },
  ] // Array dentro do doc
}
// 1 read pra trilha + steps

// SUBCOLLECTION — bom pra muitos items, paginacao, queries independentes
// trails/trail-1/steps/s1
// trails/trail-1/steps/s2
// Cada step e query separada — N reads
// Mas permite: query, pagination, realtime individual
```

### 5. Offline Persistence

```typescript
// Habilitar cache offline (ja default no mobile, precisa ativar web)
import { initializeFirestore, persistentLocalCache } from 'firebase/firestore'

const db = initializeFirestore(app, {
  localCache: persistentLocalCache()
})

// getDocFromCache — 0 reads, le do cache local
import { getDocFromCache, getDocFromServer } from 'firebase/firestore'

async function getWithFallback(ref: DocumentReference) {
  try {
    return await getDocFromCache(ref) // Gratis!
  } catch {
    return await getDocFromServer(ref) // Fallback pro server
  }
}
```

### 6. Batch Writes (Economizar Writes)

```typescript
// RUIM: Writes individuais
for (const item of items) {
  await setDoc(doc(db, 'items', item.id), item) // N writes separadas
}

// BOM: Batch (max 500 por batch)
const batch = writeBatch(db)
items.forEach(item => {
  batch.set(doc(db, 'items', item.id), item)
})
await batch.commit() // 1 operacao atomica
```

## Security Rules — Performance

```javascript
// RUIM: Rule que le outro documento (1 read extra POR request)
match /posts/{postId} {
  allow read: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
}

// BOM: Usar custom claims no token (0 reads extras)
match /posts/{postId} {
  allow read: if request.auth.token.role == 'admin';
}
// Setar claim via Admin SDK: admin.auth().setCustomUserClaims(uid, { role: 'admin' })
```

## Checklist Pre-Deploy

- [ ] Todos listeners tem cleanup (unsub no useEffect return)
- [ ] Queries tem `limit()` — nunca ler collection inteira
- [ ] Dados frequentemente lidos juntos estao denormalizados
- [ ] Contadores usam aggregation docs, nao count queries
- [ ] Cache layer pra dados que mudam pouco
- [ ] Security rules nao fazem `get()` desnecessarios — usar custom claims
- [ ] Batch writes quando >1 write na mesma operacao
- [ ] Offline persistence habilitado (mobile = default, web = opt-in)
