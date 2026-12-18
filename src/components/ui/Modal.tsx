'use client'

import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: React.ReactNode
  description?: React.ReactNode
  children: React.ReactNode
  /** Pied de modale fixe (actions) */
  footer?: React.ReactNode
  size?: 'sm' | 'md' | 'lg'
  /** Empêche la fermeture (ex : enregistrement en cours) */
  locked?: boolean
}

const widths = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl' }

/**
 * Modale accessible : panneau centré sur desktop, feuille ancrée en bas
 * sur mobile (plus naturel au pouce). Échap / clic extérieur pour fermer,
 * focus déplacé dans la modale, défilement de la page bloqué.
 */
export function Modal({ open, onClose, title, description, children, footer, size = 'md', locked }: ModalProps) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  const lockedRef = useRef(locked)
  closeRef.current = onClose
  lockedRef.current = locked

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !lockedRef.current) closeRef.current()
    }
    window.addEventListener('keydown', onKey)

    // Focus sur l'élément marqué data-autofocus, sinon le premier champ, sinon le panneau
    requestAnimationFrame(() => {
      const panel = panelRef.current
      const target =
        panel?.querySelector<HTMLElement>('[data-autofocus]') ||
        panel?.querySelector<HTMLElement>('input:not([type=hidden]), select, textarea')
      ;(target || panel)?.focus()
    })

    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
      previous?.focus?.()
    }
  }, [open])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 bg-ink-950/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => !locked && onClose()}
            aria-hidden
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-overlay outline-none sm:rounded-2xl',
              widths[size]
            )}
          >
            <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-ink-900/10 sm:hidden" aria-hidden />
            <div className="flex items-start justify-between gap-4 px-6 pb-4 pt-4 sm:pt-6">
              <div>
                <h2 id={titleId} className="font-display text-lg font-semibold tracking-tight text-ink-900">
                  {title}
                </h2>
                {description && <p className="mt-1 text-sm text-ink-900/55">{description}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={locked}
                aria-label="Fermer"
                className="-mr-2 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink-900/45 transition-colors hover:bg-ink-900/5 hover:text-ink-900 disabled:opacity-40"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 pb-6">{children}</div>
            {footer && (
              <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-ink-900/[0.06] bg-surface-paper px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
}
