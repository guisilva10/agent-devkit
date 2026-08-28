# Error Handling — Global Rules (Silent Failure Hunter)

Zero tolerancia pra falhas silenciosas.

## Hunt Targets

### 1. Catch Blocks Vazios
```typescript
// RUIM
try { await fetchData() } catch {} // Silencia TUDO

// RUIM
try { await fetchData() } catch (e) { return null } // Esconde erro

// BOM
try { await fetchData() } catch (error) {
  console.error('fetchData failed:', error)
  throw error // ou rethrow com contexto
}
```

### 2. Fallbacks Perigosos
```typescript
// RUIM: Default que esconde falha real
const data = await fetchData().catch(() => [])
// Array vazio parece "funcionando" mas dados reais sumiram

// RUIM: Fallback silencioso
const user = await getUser(id) ?? { name: 'Unknown', role: 'guest' }
// Bug real: user nao encontrado, mas app continua como se tivesse

// BOM: Falhar visivelmente
const user = await getUser(id)
if (!user) throw new ApiError(404, 'User not found')
```

### 3. Logging Inadequado
```typescript
// RUIM: Log sem contexto
console.log('error') // O que? Onde? Por que?

// RUIM: Severidade errada
console.log('Database connection failed') // Isso e ERROR, nao log

// BOM: Contexto + severidade
console.error('Database connection failed', {
  host: config.host,
  port: config.port,
  error: err.message,
  stack: err.stack
})
```

### 4. Propagacao de Erros
```typescript
// RUIM: Perde stack trace
try { await dbQuery() } catch (e) {
  throw new Error('Query failed') // Stack trace original perdido!
}

// BOM: Preserva causa
try { await dbQuery() } catch (e) {
  throw new Error('Query failed', { cause: e })
}

// RUIM: Rethrow generico
catch (e) { throw e } // Sem contexto adicional — por que catch?

// RUIM: Async sem handling
somePromise.then(doStuff) // E se rejeitar? Unhandled rejection
```

### 5. Error Handling Ausente
```typescript
// RUIM: Network call sem timeout/error handling
const response = await fetch(url) // E se timeout? E se 500?
const data = await response.json() // E se body invalido?

// BOM: Handling completo
const response = await fetch(url, { signal: AbortSignal.timeout(5000) })
if (!response.ok) {
  throw new ApiError(response.status, `API returned ${response.status}`)
}
const data = await response.json()
```

## Checklist

- [ ] Zero catch blocks vazios (`catch {}` ou `catch (e) {}`)
- [ ] Zero `.catch(() => defaultValue)` sem logging
- [ ] Todos `fetch()` / network calls tem timeout
- [ ] Todos `fetch()` checam `response.ok`
- [ ] Todos `JSON.parse()` em try/catch
- [ ] Async errors propagados (nao engolidos)
- [ ] Stack traces preservados (usar `cause`)
- [ ] Logs tem contexto suficiente (what, where, why)
- [ ] Severidade correta (error vs warn vs info)
- [ ] Promises tem rejection handling
- [ ] Transactions tem rollback em caso de erro
