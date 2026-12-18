/**
 * Bandeau d'annonce, piloté par le champ "Texte de la bannière" de
 * l'admin (Branding). N'apparaît que si un texte est défini.
 */
export function AnnouncementBar({ text }: { text?: string | null }) {
  const value = text?.trim()
  if (!value) return null

  return (
    <div className="bg-ink-950 text-white">
      <p className="mx-auto flex max-w-content items-center justify-center gap-2.5 px-5 py-2 text-center text-[13px] text-white/80 sm:px-8">
        <span className="h-1.5 w-1.5 shrink-0 animate-signal rounded-full bg-brand-500" aria-hidden />
        {value}
      </p>
    </div>
  )
}
