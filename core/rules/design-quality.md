# Design Quality — Global Rules

## Anti-AI-Slop — Interfaces que PARECEM feitas por IA

### Sinais de UI Genérica (EVITAR)
- Gradientes purple-to-blue sem propósito
- Cards arredondados uniformes em grid 3x4
- "Get Started" / "Learn More" como CTA
- Hero centralizado com texto gigante sobre gradiente stock
- Glass morphism sem função
- Rounded corners everywhere
- Sans-serif sem personalidade
- Scroll animations excessivas
- Icons decorativos sem significado

### Interface DEVE Ter
- **Hierarquia visual** com contraste real
- **Ritmo de espaçamento** intencional
- **Profundidade** — layering, overlap, shadows com propósito
- **Hover/focus states** específicos
- **Cores e tipografia** que parecem escolhidas (não default)
- **Conteúdo real** (não Lorem ipsum, não placeholder genérico)

## Polishing Details

### Raio Concêntrico
Outer radius = inner radius + padding (visualmente coerente)

### Alinhamento Óptico
Geometric centering ≠ visual centering. Compensar offset em SVGs/icons.

### Shadows e Borders
- Borders: separação e focus
- Layered shadows: profundidade
- Não ambos no mesmo elemento sem razão

### Tipografia
- `text-wrap: balance` em headings
- `text-wrap: pretty` em body curto
- `font-variant-numeric: tabular-nums` pra números
- `-webkit-font-smoothing: antialiased` no root

### Imagens
- `outline: 1px solid rgba(0,0,0,0.1); outline-offset: -1px` pra evitar edges raw

### Motion
- CSS transitions pra state changes interativos
- Enter: opacity + translateY + blur
- Exit: mais curto que enter (~150ms)
- Press: `scale(0.96)` tátil
- NUNCA `transition: all` — especificar propriedades
- `will-change` só pra compositor-friendly properties

### Hit Areas
- Mínimo 40x40px, ideal 44x44px
- Expandir com pseudo-element quando icon menor

## FOMO Elements (features voltadas pro usuário)
- Urgência: countdowns, vagas limitadas
- Escassez: "restam X", badges exclusividade
- Prova social: "Y compraram", depoimentos
- Exclusividade: early access, VIP
- Progresso: barras, streaks
- Ancoragem: preço riscado + desconto
- Loss aversion: "perde acesso em X dias"
