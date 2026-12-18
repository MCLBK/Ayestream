/**
 * Bandeau d'annonce, piloté par le champ "Texte de la bannière" de
 * l'admin (Branding). N'apparaît que si un texte est défini.
 */
export function AnnouncementBar({ text }: { text?: string | null }) {
  const value = text?.trim()
  if (!value) return null

  return (
    <div className="bg-ink-950 text-white">
      <p className="mx-auto max-w-content px-5 py-2 text-center text-[13px] text-white/75 sm:px-8">
        {value}
      </p>
    </div>
  )
}
