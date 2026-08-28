---
name: frontend-design-direction
description: Design direction pra frontend — anti-AI-slop, mobile-first, FOMO, refinado. Define direção visual ANTES de codar.
---

# Frontend Design Direction — Stack Padrão

## Quando Ativar
- Antes de criar qualquer UI nova
- Redesign de componentes
- Landing pages, dashboards, marketing
- Quando UI tá "genérica"

## Antes de Codar — Definir 5 Eixos

### 1. Propósito
O que essa interface FAZ? Qual ação principal?

### 2. Audiência
Quem usa? Qual nível técnico? Mobile ou desktop first?

### 3. Tom
- Utilitário vs Editorial
- Playful vs Industrial
- Refinado vs Técnico
- Denso vs Calm
- Minimal vs Maximal

### 4. Detalhe Memorável
Qual 1 coisa faz essa interface DIFERENTE? Um micro-interaction, uma transição, um layout inusitado?

### 5. Constraints
- Componentes existentes do projeto
- Design tokens atuais
- Responsividade requirements
- Performance budget

## Regras de Implementação

1. **Build experiência usável como primeira tela** — não hero marketing genérico
2. **Usar componentes/tokens existentes** antes de inventar novos
3. **Assets visuais reais ou gerados** quando interface depende de imagens
4. **Tipografia contextual** — não texto gigante genérico
5. **Paleta multi-dimensional** — não domínio de 1 cor
6. **CSS variables ou design tokens existentes**
7. **Responsive constraints explícitos** — mobile → tablet → desktop
8. **Motion com propósito** — não decorativo
9. **Verificar text fit** em mobile E desktop

## Anti-Patterns (PROIBIDOS)

- Purple gradients / blobs / oversized cards / vague hero copy
- Cards dentro de cards dentro de cards
- Style decorativo quando domínio pede restraint
- Esconder produto atrás de marketing sections
- Nova dependência pra um flourish
- Descrever features da UI dentro da própria UI
- "Get Started" / "Learn More" como CTA principal
- Glass morphism sem função

## Review Checklist
- [ ] Primeiro viewport comunica produto imediatamente
- [ ] Hierarquia visual suporta scanning
- [ ] Tipografia cabe no container
- [ ] Cores com contraste suficiente
- [ ] Icons pra ações familiares
- [ ] Layout responsivo estável
- [ ] Assets com subject matter real
- [ ] Motion melhora orientação
- [ ] Resultado match convenções frontend do repo

## FOMO (Obrigatório em features usuário)
- Urgência: countdowns, vagas limitadas
- Escassez: "restam X", badges
- Prova social: "Y compraram"
- CTA claro + ação imediata
- Ancoragem: preço riscado + desconto
