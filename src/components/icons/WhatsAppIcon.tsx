import { SVGProps } from 'react'

/**
 * Icône WhatsApp (glyphe "combiné téléphonique dans bulle de discussion"),
 * dessinée en SVG natif au format ligne, cohérente avec le set Lucide
 * (stroke-based, viewBox 24x24). Lucide ne fournit pas de logos de
 * marques tierces ; ce composant comble ce besoin spécifique tout en
 * gardant un rendu professionnel et minimaliste.
 */
export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M3.5 20.5L4.86 16.01C3.86 14.32 3.42 12.36 3.65 10.4C4.04 7.02 6.7 4.21 10.05 3.65C14.91 2.84 19.31 6.49 19.5 11.36C19.66 15.53 16.37 19.17 12.2 19.46C10.6 19.57 9.05 19.19 7.72 18.42L3.5 20.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 8.8C8.5 8.4 8.82 8.07 9.22 8.07H9.85C10.15 8.07 10.42 8.26 10.52 8.55L10.96 9.8C11.07 10.11 10.98 10.46 10.73 10.68L10.2 11.15C10.66 12.15 11.45 12.94 12.45 13.4L12.92 12.87C13.14 12.62 13.49 12.53 13.8 12.64L15.05 13.08C15.34 13.18 15.53 13.45 15.53 13.75V14.38C15.53 14.78 15.2 15.1 14.8 15.1C11.27 15.1 8.5 12.33 8.5 8.8Z"
        fill="currentColor"
      />
    </svg>
  )
}
