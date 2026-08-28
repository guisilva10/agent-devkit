---
name: design-system
description: Gerar/auditar design systems, checar consistência visual, review PRs de styling. 3 modos — Generate, Audit, AI Slop Detection.
---

# Design System — Stack Padrão

## Quando Usar
- Iniciar projeto que precisa design system
- Auditar codebase pra consistência visual
- Antes de redesign — entender o que existe
- UI parece "off" mas não sabe por quê
- Review PRs que tocam styling

## Mode 1: Generate Design System
1. Scan CSS/Tailwind pra padrões existentes
2. Extrair: cores, tipografia, espaçamento, border-radius, shadows, breakpoints
3. Propor design tokens (JSON + CSS custom properties)
4. Gerar DESIGN.md com rationale pra cada decisão

Output: `DESIGN.md` + `design-tokens.json`

## Mode 2: Visual Audit
Scores UI em 10 dimensões (0-10 cada):
1. **Consistência de cores** — palette coerente?
2. **Hierarquia tipográfica** — headings/body/caption claros?
3. **Ritmo de espaçamento** — grid/spacing system?
4. **Consistência de componentes** — mesma shape/style?
5. **Comportamento responsivo** — mobile-first?
6. **Dark mode** — implementado?
7. **Animações** — com propósito?
8. **Acessibilidade** — contrast/labels/keyboard?
9. **Densidade de informação** — balanced?
10. **Polish** — micro-details?

## Mode 3: AI Slop Detection
Identifica UI genérica de IA:
- Gradientes purple-to-blue sem propósito
- Cards arredondados uniformes em grid
- Glass morphism sem função
- Rounded corners everywhere
- Hero centralizado com texto sobre gradiente stock
- Sans-serif sem personalidade
- Scroll animations excessivas
- "Get Started" / "Learn More" CTAs

## Design Tokens Template
```json
{
  "colors": {
    "primary": { "50": "#f0f4ff", "500": "#3b82f6", "900": "#1e3a5f" },
    "accent": { "500": "#f59e0b" },
    "neutral": { "50": "#fafafa", "900": "#171717" }
  },
  "typography": {
    "fontFamily": { "sans": "Inter, system-ui", "mono": "JetBrains Mono" },
    "fontSize": { "xs": "0.75rem", "sm": "0.875rem", "base": "1rem", "lg": "1.125rem", "xl": "1.25rem" }
  },
  "spacing": { "1": "0.25rem", "2": "0.5rem", "4": "1rem", "8": "2rem", "16": "4rem" },
  "borderRadius": { "sm": "0.25rem", "md": "0.5rem", "lg": "1rem", "full": "9999px" },
  "shadows": {
    "sm": "0 1px 2px rgba(0,0,0,0.05)",
    "md": "0 4px 6px rgba(0,0,0,0.07)",
    "lg": "0 10px 15px rgba(0,0,0,0.1)"
  }
}
```
