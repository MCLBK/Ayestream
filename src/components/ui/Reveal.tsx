'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * Apparition discrète au défilement (translation de 14px + fondu).
 *
 * Amélioration progressive : le HTML rendu côté serveur est TOUJOURS
 * visible. Ce n'est qu'après hydratation, et uniquement pour les blocs
 * situés sous la ligne de flottaison, que l'animation est armée — un
 * téléphone lent ou JavaScript désactivé n'affichent jamais de section vide.
 * Désactivé si l'utilisateur préfère réduire les animations.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = 'div',
}: {
  children: React.ReactNode
  delay?: number
  className?: string
  as?: 'div' | 'li' | 'section'
}) {
  const ref = useRef<HTMLElement | null>(null)
  const [state, setState] = useState<'static' | 'hidden' | 'shown'>('static')

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Déjà visible à l'écran : on ne cache rien
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return

    setState('hidden')
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState('shown')
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -60px 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        ref.current = node
      }}
      className={cn(
        className,
        state !== 'static' && 'transition-[opacity,transform] duration-700 ease-out',
        state === 'hidden' && 'translate-y-3.5 opacity-0'
      )}
      style={state === 'shown' && delay ? { transitionDelay: `${delay}s` } : undefined}
    >
      {children}
    </Tag>
  )
}
