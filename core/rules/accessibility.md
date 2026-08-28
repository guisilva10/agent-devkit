# Accessibility — Global Rules

## Target: WCAG 2.2 Level AA

## Forms
- `htmlFor`/`id` pairing em labels
- `aria-required` em campos obrigatórios
- `aria-describedby` + `role="alert"` pra error messages
- `aria-invalid` em campos com erro

## Semantic HTML
- `<button>` pra ações, `<a>` pra navegação — NUNCA `<div onClick>`
- Headings sequenciais (h1 → h2 → h3)
- Landmarks: `<main>`, `<nav>`, `<header>`, `<footer>`

## ARIA
- `aria-label` quando não tem label visível
- `aria-labelledby` quando label visível existe
- `aria-live="polite"` pra conteúdo dinâmico
- `aria-expanded` + `aria-controls` pra accordions/dropdowns

## Keyboard
- Todo elemento interativo acessível via Tab
- Enter/Space pra ativar
- Escape pra fechar modals/dropdowns
- Arrow keys pra navegar listas
- Focus trap em modals

## Focus Management
- Restaurar focus ao fechar modal
- Focus no primeiro campo ao abrir form
- Skip-to-content link

## Images/Icons
- `alt=""` + `aria-hidden="true"` pra decorativas
- Alt descritivo pra significativas
- `aria-label` em icon buttons

## Motion
- Respeitar `prefers-reduced-motion`
- Hook: `useReducedMotion()` com `matchMedia`

## Touch Targets
- Mínimo 44x44px (mobile)
- 24x24px CSS px (web minimum)

## Anti-patterns — NUNCA
- `onClick` em div sem role/tabIndex/onKeyDown
- `aria-label` em div sem role
- Placeholder como label
- tabIndex positivo
- `aria-hidden` em elemento focável
- `role="button"` sem keyboard handler

## Checklist Pre-Review
- [ ] Cada input tem label associado
- [ ] Imagens tem alt text adequado
- [ ] Contraste de cores suficiente
- [ ] Keyboard navigation funciona
- [ ] Focus visible em todos interativos
- [ ] Error messages acessíveis
- [ ] Loading states anunciados
- [ ] Touch targets 44x44px+
