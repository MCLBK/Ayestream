import Image from 'next/image'
import { cn } from '@/lib/utils'
import { canOptimizeImage, isUsableImageSrc } from '@/lib/images'

/**
 * Logo AyeStream : marque (caméra) + logotype en Sora. Le logo
 * personnalisé défini dans l'admin remplace la marque par défaut.
 */
export function Logo({
  siteName = 'AyeStream',
  logoUrl,
  tone = 'light',
  size = 'md',
  className,
}: {
  siteName?: string
  logoUrl?: string | null
  tone?: 'light' | 'dark'
  size?: 'sm' | 'md'
  className?: string
}) {
  const custom = isUsableImageSrc(logoUrl) ? logoUrl.trim() : null
  const dim = size === 'sm' ? 24 : 28

  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <Image
        src={custom || '/branding/ayestream-icon-192.png'}
        alt=""
        width={dim}
        height={dim}
        unoptimized={custom ? !canOptimizeImage(custom) : false}
        className="shrink-0 object-contain"
        style={{ width: dim, height: dim }}
        priority
      />
      <span
        className={cn(
          'font-display font-semibold tracking-[-0.03em]',
          size === 'sm' ? 'text-[15px]' : 'text-[17px]',
          tone === 'dark' ? 'text-white' : 'text-ink-900'
        )}
      >
        {siteName}
      </span>
    </span>
  )
}
