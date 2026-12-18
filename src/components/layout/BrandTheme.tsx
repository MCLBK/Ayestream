import type { Settings } from '@/types'
import { buildThemeCss } from '@/lib/color'

/**
 * Injecte la palette de marque (configurable depuis l'admin) sous forme
 * de variables CSS globales. Toutes les classes Tailwind brand-* et ink-*
 * lisent ces variables : le re-branding s'applique au site entier sans
 * recompilation. Les valeurs sont validées (hex strict) avant injection.
 */
export function BrandTheme({ settings }: { settings: Pick<Settings, 'primary_color' | 'secondary_color'> | null }) {
  return (
    <style
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{
        __html: buildThemeCss(settings?.primary_color, settings?.secondary_color),
      }}
    />
  )
}
