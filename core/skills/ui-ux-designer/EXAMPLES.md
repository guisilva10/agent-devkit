# 🎨 UI/UX Designer Agent - Exemplos de Uso

Este documento contém exemplos práticos de como usar o UI/UX Designer Agent no projeto Devogram.

---

## Exemplo 1: Criar Componente de Card de Lição

### Comando
```
User: "UI/UX Designer, crie um componente Card para exibir as lições diárias com título, descrição, tempo estimado e um botão de 'Iniciar'. Deve ser responsivo e ter animação ao entrar na tela."
```

### Ações do Agent
```
1. Analisar requisitos:
   - Card component
   - Campos: título, descrição, tempo estimado
   - CTA: botão "Iniciar"
   - Responsivo
   - Animação de entrada

2. Criar estrutura TypeScript:
   - Interface LessonCardProps
   - Variants (default, featured, completed)

3. Implementar com shadcn + Tailwind:
   - Layout com Grid/Flex
   - Typography hierarchy
   - Colors do design system
   - Responsive breakpoints

4. Adicionar Framer Motion:
   - fadeInUp animation
   - Hover effects
   - Tap feedback no botão

5. Garantir acessibilidade:
   - Semantic HTML (<article>)
   - ARIA labels
   - Keyboard navigation
   - Focus visible

6. Criar arquivo:
   - components/lesson-card.tsx
   - Com documentação JSDoc
   - Exemplos de uso em comentários
```

### Resultado
```tsx
// components/lesson-card.tsx
import { motion } from 'framer-motion'
import { Clock, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface LessonCardProps {
  title: string
  description: string
  estimatedTime: number // em minutos
  isCompleted?: boolean
  isFeatured?: boolean
  onStart: () => void
  className?: string
}

export function LessonCard({
  title,
  description,
  estimatedTime,
  isCompleted = false,
  isFeatured = false,
  onStart,
  className,
}: LessonCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className={cn('h-full', className)}
    >
      <Card className={cn(
        'h-full flex flex-col',
        isFeatured && 'border-primary-500 border-2',
        isCompleted && 'opacity-75'
      )}>
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-lg md:text-xl line-clamp-2">
              {title}
            </CardTitle>
            {isFeatured && (
              <Badge variant="default">Destaque</Badge>
            )}
            {isCompleted && (
              <Badge variant="secondary">Completo</Badge>
            )}
          </div>
          <CardDescription className="line-clamp-2">
            {description}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex-1">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" aria-hidden="true" />
            <span>{estimatedTime} minutos</span>
          </div>
        </CardContent>

        <CardFooter>
          <Button
            onClick={onStart}
            className="w-full"
            variant={isCompleted ? 'secondary' : 'primary'}
            aria-label={`Iniciar lição: ${title}`}
          >
            <Play className="w-4 h-4 mr-2" aria-hidden="true" />
            {isCompleted ? 'Revisar' : 'Iniciar'}
          </Button>
        </CardFooter>
      </Card>
    </motion.article>
  )
}
```

---

## Exemplo 2: Implementar Dashboard de Progresso

### Comando
```
User: "UI/UX Designer, crie uma seção de dashboard mostrando o progresso semanal do usuário com gráfico visual, streak atual, e métricas de engajamento. Use cores motivadoras."
```

### Ações do Agent
```
1. Planejar componentes:
   - ProgressDashboard (container)
   - WeeklyChart (gráfico de barras)
   - StreakCounter (contador com ícone de fogo)
   - MetricsGrid (grid de métricas)

2. Implementar visualização de dados:
   - Usar Recharts ou chart.js
   - Cores do success palette
   - Responsive layout

3. Adicionar animações:
   - Counter animation (framer-motion)
   - Bars grow animation
   - Stagger children effect

4. Estados:
   - Loading (skeleton)
   - Empty state (motivacional)
   - Success state

5. Accessibility:
   - Screen reader friendly charts
   - Alternative text for data
   - Keyboard accessible
```

### Resultado
```tsx
// components/progress-dashboard.tsx
import { motion } from 'framer-motion'
import { Flame, BookOpen, Award, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface ProgressDashboardProps {
  weeklyProgress: number[] // Array de 7 dias
  currentStreak: number
  lessonsCompleted: number
  totalTime: number // em minutos
}

export function ProgressDashboard({
  weeklyProgress,
  currentStreak,
  lessonsCompleted,
  totalTime,
}: ProgressDashboardProps) {
  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="space-y-6"
    >
      {/* Streak Counter - Destaque */}
      <motion.div variants={fadeInUp}>
        <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-white">
          <CardContent className="flex items-center justify-center py-8">
            <div className="text-center">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 3 }}
              >
                <Flame className="w-16 h-16 mx-auto mb-4 text-orange-500" aria-hidden="true" />
              </motion.div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
                className="text-5xl font-bold text-orange-600 mb-2"
                aria-label={`Sequência atual de ${currentStreak} dias`}
              >
                {currentStreak}
              </motion.div>
              <p className="text-sm text-gray-600">
                dias de sequência 🔥
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Métricas em Grid */}
      <motion.div variants={fadeInUp}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Lições Completas */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Lições Completas
              </CardTitle>
              <BookOpen className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
            </CardHeader>
            <CardContent>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.3 }}
                className="text-3xl font-bold text-primary-600"
              >
                {lessonsCompleted}
              </motion.div>
              <p className="text-xs text-muted-foreground mt-1">
                Esta semana
              </p>
            </CardContent>
          </Card>

          {/* Tempo Total */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Tempo de Estudo
              </CardTitle>
              <TrendingUp className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
            </CardHeader>
            <CardContent>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.4 }}
                className="text-3xl font-bold text-green-600"
              >
                {Math.round(totalTime / 60)}h
              </motion.div>
              <p className="text-xs text-muted-foreground mt-1">
                +{totalTime % 60} minutos
              </p>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* Gráfico Semanal */}
      <motion.div variants={fadeInUp}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Progresso Semanal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between h-32 gap-2">
              {weeklyProgress.map((value, index) => {
                const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
                const height = (value / Math.max(...weeklyProgress)) * 100

                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${height}%` }}
                      transition={{ delay: 0.5 + index * 0.1, type: 'spring' }}
                      className="w-full bg-primary-500 rounded-t-md min-h-[4px]"
                      aria-label={`${days[index]}: ${value} lições`}
                    />
                    <span className="text-xs text-gray-600">
                      {days[index]}
                    </span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
```

---

## Exemplo 3: Criar Modal de Compartilhamento

### Comando
```
User: "UI/UX Designer, crie um modal para o usuário compartilhar seu progresso nas redes sociais. Deve incluir preview do card de compartilhamento e botões para cada rede social."
```

### Ações do Agent
```
1. Usar shadcn Dialog component
2. Criar preview card com métricas
3. Botões de share para:
   - WhatsApp
   - Instagram (copy link)
   - Facebook
   - Twitter
4. Animação de modal (scale + fade)
5. Copy to clipboard com feedback
6. Acessibilidade (focus trap, ESC to close)
```

### Resultado
```tsx
// components/share-progress-modal.tsx
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Share2, Copy, Check } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

interface ShareProgressModalProps {
  isOpen: boolean
  onClose: () => void
  streak: number
  lessonsCompleted: number
}

export function ShareProgressModal({
  isOpen,
  onClose,
  streak,
  lessonsCompleted,
}: ShareProgressModalProps) {
  const [copied, setCopied] = useState(false)

  const shareUrl = `https://devogram.com/share/${userId}`
  const shareText = `Estou em uma sequência de ${streak} dias no Devogram! 🔥 Já completei ${lessonsCompleted} lições essa semana. Junte-se a mim nessa jornada de crescimento espiritual!`

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleShare = (platform: string) => {
    const encodedText = encodeURIComponent(shareText)
    const encodedUrl = encodeURIComponent(shareUrl)

    const urls = {
      whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    }

    window.open(urls[platform], '_blank', 'width=600,height=400')
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5" aria-hidden="true" />
            Compartilhar Progresso
          </DialogTitle>
          <DialogDescription>
            Inspire outras pessoas com sua jornada!
          </DialogDescription>
        </DialogHeader>

        {/* Preview Card */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="p-6 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 text-white"
        >
          <div className="text-center space-y-4">
            <div className="text-6xl">🔥</div>
            <div>
              <div className="text-4xl font-bold">{streak} dias</div>
              <div className="text-primary-100">de sequência</div>
            </div>
            <div className="text-sm opacity-90">
              {lessonsCompleted} lições completadas esta semana
            </div>
            <div className="text-xs opacity-75">
              Devogram - Crescimento Espiritual Diário
            </div>
          </div>
        </motion.div>

        {/* Social Buttons */}
        <div className="space-y-3">
          <Button
            onClick={() => handleShare('whatsapp')}
            className="w-full bg-green-500 hover:bg-green-600"
            aria-label="Compartilhar no WhatsApp"
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
            </svg>
            WhatsApp
          </Button>

          <Button
            onClick={() => handleShare('facebook')}
            className="w-full bg-blue-600 hover:bg-blue-700"
            variant="secondary"
            aria-label="Compartilhar no Facebook"
          >
            Facebook
          </Button>

          <Button
            onClick={() => handleShare('twitter')}
            className="w-full bg-sky-500 hover:bg-sky-600"
            variant="secondary"
            aria-label="Compartilhar no Twitter"
          >
            Twitter
          </Button>

          <Button
            onClick={handleCopyLink}
            variant="outline"
            className="w-full"
            aria-label="Copiar link de compartilhamento"
          >
            <AnimatePresence mode="wait">
              {copied ? (
                <motion.div
                  key="check"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="flex items-center"
                >
                  <Check className="w-4 h-4 mr-2" aria-hidden="true" />
                  Link Copiado!
                </motion.div>
              ) : (
                <motion.div
                  key="copy"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="flex items-center"
                >
                  <Copy className="w-4 h-4 mr-2" aria-hidden="true" />
                  Copiar Link
                </motion.div>
              )}
            </AnimatePresence>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
```

---

## Exemplo 4: Refatorar para Acessibilidade

### Comando
```
User: "UI/UX Designer, faça um audit de acessibilidade no componente de navegação e corrija os problemas encontrados."
```

### Ações do Agent
```
1. Analisar componente atual com Read
2. Identificar problemas:
   - Falta de ARIA labels
   - Contraste de cores
   - Navegação por teclado
   - Focus indicators
   - Skip links
3. Implementar correções
4. Adicionar testes de acessibilidade
5. Documentar mudanças
```

### Antes
```tsx
// components/navigation.tsx (ANTES)
<nav>
  <ul>
    <li><a href="/">Home</a></li>
    <li><a href="/lessons">Lições</a></li>
    <li><a href="/profile">Perfil</a></li>
  </ul>
</nav>
```

### Depois
```tsx
// components/navigation.tsx (DEPOIS - Acessível)
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Home, BookOpen, User } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Navigation() {
  const pathname = usePathname()

  const navItems = [
    {
      href: '/',
      label: 'Início',
      icon: Home,
      ariaLabel: 'Ir para página inicial'
    },
    {
      href: '/lessons',
      label: 'Lições',
      icon: BookOpen,
      ariaLabel: 'Ver lições disponíveis'
    },
    {
      href: '/profile',
      label: 'Perfil',
      icon: User,
      ariaLabel: 'Acessar meu perfil'
    },
  ]

  return (
    <>
      {/* Skip to main content link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary-600 focus:text-white focus:rounded-md"
      >
        Pular para o conteúdo principal
      </a>

      <nav
        role="navigation"
        aria-label="Navegação principal"
        className="bg-white border-t border-gray-200 fixed bottom-0 left-0 right-0 md:static md:border-t-0"
      >
        <ul className="flex justify-around items-center h-16 max-w-screen-xl mx-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-label={item.ariaLabel}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
                    'hover:bg-gray-100',
                    isActive
                      ? 'text-primary-600 font-semibold'
                      : 'text-gray-600 hover:text-gray-900'
                  )}
                >
                  <Icon
                    className="w-6 h-6"
                    aria-hidden="true"
                  />
                  <span className="text-xs">{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
```

### Melhorias Implementadas
✅ Skip link para conteúdo principal
✅ Semantic HTML (nav com role e aria-label)
✅ ARIA attributes (aria-label, aria-current)
✅ Focus indicators visíveis (ring)
✅ Ícones com aria-hidden
✅ Contraste adequado de cores
✅ Touch targets grandes (min 44x44px)
✅ Keyboard navigation suportada
✅ Screen reader friendly

---

## Exemplo 5: Implementar Theme Switching (Dark Mode)

### Comando
```
User: "UI/UX Designer, implemente suporte a dark mode usando shadcn theming e adicione um toggle no header."
```

### Resultado
```tsx
// components/theme-toggle.tsx
import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export function ThemeToggle() {
  const { setTheme, theme } = useTheme()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Alternar tema"
        >
          <Sun className="h-5 w-5 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" aria-hidden="true" />
          <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" aria-hidden="true" />
          <span className="sr-only">Alternar tema</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme('light')}>
          <Sun className="mr-2 h-4 w-4" aria-hidden="true" />
          <span>Claro</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('dark')}>
          <Moon className="mr-2 h-4 w-4" aria-hidden="true" />
          <span>Escuro</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('system')}>
          <span>Sistema</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
```

```css
/* globals.css - Dark mode colors */
@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    /* ... mais tokens */
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --primary: 217.2 91.2% 59.8%;
    --primary-foreground: 222.2 47.4% 11.2%;
    /* ... mais tokens */
  }
}
```

---

## Exemplo 6: Criar Loading States

### Comando
```
User: "UI/UX Designer, crie componentes de loading (skeleton) para o card de lição e para a lista de lições."
```

### Resultado
```tsx
// components/lesson-card-skeleton.tsx
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export function LessonCardSkeleton() {
  return (
    <Card className="h-full">
      <CardHeader>
        <Skeleton className="h-6 w-3/4 mb-2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-4 w-24" />
      </CardContent>
      <CardFooter>
        <Skeleton className="h-10 w-full" />
      </CardFooter>
    </Card>
  )
}

// Usage in page
export default function LessonsPage() {
  const { data: lessons, isLoading } = useLessons()

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <LessonCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {lessons.map((lesson) => (
        <LessonCard key={lesson.id} {...lesson} />
      ))}
    </div>
  )
}
```

---

## 🎯 Tips para Usar o UI/UX Designer Agent

1. **Seja específico**: Quanto mais detalhes, melhor o resultado
2. **Mencione restrições**: Browser support, performance targets
3. **Inclua contexto**: Público-alvo, brand guidelines
4. **Peça iterações**: "Refine o componente X para melhorar Y"
5. **Solicite audits**: "Revise a acessibilidade de Z"
6. **Peça documentação**: "Documente como usar o componente"
7. **Mencione referências**: "Similar ao componente X do Vercel"

---

## 🚀 Comandos Rápidos

```bash
# Criar componente do zero
"UI/UX Designer, crie um componente [nome] que [descrição]"

# Refatorar existente
"UI/UX Designer, refatore o componente [nome] para [objetivo]"

# Adicionar feature
"UI/UX Designer, adicione [feature] ao componente [nome]"

# Audit
"UI/UX Designer, faça audit de [aspecto] em [componente/página]"

# Implementar design
"UI/UX Designer, implemente este design do Figma: [link/descrição]"

# Otimizar
"UI/UX Designer, otimize [componente] para [objetivo]"
```
