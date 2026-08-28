---
name: motion-ui
description: Production-ready motion system pra React/Next.js — tokens, performance, accessibility, Framer Motion patterns.
---

# Motion UI — Stack Padrão

## Quando Ativar
- Adicionar animações em components
- Review de código com motion
- Implementar transitions entre views
- Micro-interactions

## Motion Tokens
```css
:root {
  /* Duration */
  --duration-fast: 150ms;
  --duration-normal: 250ms;
  --duration-slow: 400ms;

  /* Easing */
  --ease-smooth: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-sharp: cubic-bezier(0.4, 0, 0.6, 1);
  --ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);

  /* Distance */
  --distance-sm: 4px;
  --distance-md: 8px;
  --distance-lg: 16px;
}
```

## Performance Rules
- SAFE pra animar: `transform`, `opacity`, `filter`
- EVITAR animar: `width`, `height`, `top`, `left`, `padding`, `margin`
- NUNCA `transition: all` — especificar propriedades
- `will-change` só pra compositor-friendly e remover após

## Reduced Motion
```typescript
import { useReducedMotion } from 'motion/react'

function AnimatedCard({ children }) {
  const shouldReduce = useReducedMotion()
  return (
    <motion.div
      initial={shouldReduce ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduce ? 0 : 0.3 }}
    >
      {children}
    </motion.div>
  )
}
```

CSS fallback:
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

## Framer Motion (motion/react)
```tsx
import { motion, AnimatePresence } from 'motion/react'

// Button interaction
<motion.button
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }}
  transition={{ type: 'spring', stiffness: 400, damping: 17 }}
>
  Click
</motion.button>

// Stagger list
<motion.ul>
  {items.map((item, i) => (
    <motion.li
      key={item.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.05 }}
    />
  ))}
</motion.ul>

// Modal with AnimatePresence
<AnimatePresence mode="wait">
  {isOpen && (
    <motion.div
      key="modal"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    />
  )}
</AnimatePresence>

// Shared layout
<motion.div layoutId={`card-${id}`}>
  {/* content morphs between layouts */}
</motion.div>
```

## AnimatePresence Modes
- `"wait"`: modals, toasts (anterior sai antes do próximo entrar)
- `"sync"`: overlap intencional
- `"popLayout"`: listas, cards dismissíveis

## Anti-Patterns
- Animar layout properties (`width`, `height`) — use `transform: scale()`
- Infinite animations sem propósito
- Over-staggering (`staggerChildren` > 0.1s)
- `layout` em containers grandes/full-viewport
- Omitir `mode` em AnimatePresence
- Misturar `motion/react` com `framer-motion` imports
