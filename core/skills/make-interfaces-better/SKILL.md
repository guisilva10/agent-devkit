---
name: make-interfaces-better
description: Polish de interface — detalhes de design-engineering que fazem UI parecer profissional. Raio concêntrico, alinhamento óptico, shadows, motion, hit areas.
---

# Make Interfaces Feel Better — Stack Padrão

## Quando Ativar
- Polish final de UI
- Review de componentes visuais
- Feedback "tá bom mas falta algo"
- Antes de deploy de feature visual

## Princípios

### Raio Concêntrico
`outer radius = inner radius + padding`
```css
.card { border-radius: 16px; padding: 8px; }
.card-inner { border-radius: 8px; } /* 16 - 8 = 8 ✓ */
```

### Alinhamento Óptico
Geometric centering ≠ visual centering. Play icons, triangles, arrows precisam de compensação manual.

### Shadows + Borders
- Borders: separação, focus indication
- Layered shadows: profundidade
```css
.elevated {
  box-shadow:
    0 1px 2px rgba(0,0,0,0.06),
    0 4px 8px rgba(0,0,0,0.04),
    0 12px 24px rgba(0,0,0,0.03);
}
```

### Tipografia
```css
h1, h2, h3 { text-wrap: balance; }
p { text-wrap: pretty; }
.numbers { font-variant-numeric: tabular-nums; }
html { -webkit-font-smoothing: antialiased; }
```

### Imagens
```css
img { outline: 1px solid rgba(0,0,0,0.1); outline-offset: -1px; }
```

### Motion
- CSS transitions pra interactive state changes
- Enter: `opacity` + `translateY` + optional `blur`
- Exit: mais curto que enter (~150ms)
- Press: `scale(0.96)` pra feedback tátil
- Icon swaps: cross-fade

### Transition Rules
- NUNCA `transition: all` — especificar propriedades
- `will-change` só pra compositor properties
- Enter > exit duration
- Interruptible transitions (não bloquear interaction)

### Hit Areas
- Mínimo 40x40px, ideal 44x44px
- Expandir com pseudo-element:
```css
.small-icon::after {
  content: '';
  position: absolute;
  inset: -8px;
}
```

## Checklist
- [ ] Nested radii opticamente coerentes
- [ ] Icons visualmente centrados
- [ ] Borders/shadows usados corretamente
- [ ] Headings sem wrapping awkward
- [ ] Dynamic numbers com tabular-nums
- [ ] Images com outline neutro
- [ ] Enter/exit animations split e interruptible
- [ ] Active states táteis sem motion exagerado
- [ ] Sem `transition: all` ou `will-change: all`
- [ ] Small controls com hit areas usáveis
