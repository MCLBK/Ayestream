import { ImageResponse } from 'next/og'

/**
 * GET /og — image de partage (Open Graph / Twitter) par défaut, 1200×630.
 * Remplace l'ancien /og-image.jpg qui n'existait pas dans /public.
 * Si une "image de bannière" est définie dans l'admin, c'est elle qui
 * est utilisée à la place (voir app/layout.tsx).
 */
export const runtime = 'edge'

export async function GET(request: Request) {
  let icon: ArrayBuffer | null = null
  try {
    const res = await fetch(new URL('/branding/ayestream-icon-192.png', request.url))
    if (res.ok) icon = await res.arrayBuffer()
  } catch {
    icon = null
  }

  const services = ['Netflix', 'Disney+', 'Prime Video', 'Spotify', 'ChatGPT', 'Claude IA']

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#141414',
          color: '#FFFFFF',
          padding: '72px 80px',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          {icon && <img src={icon as unknown as string} width={56} height={56} />}
          <div style={{ fontSize: 36, fontWeight: 700, letterSpacing: -1 }}>AyeStream</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 22, color: 'rgba(255,255,255,0.55)', letterSpacing: 3 }}>
            <div style={{ width: 12, height: 12, borderRadius: 12, background: '#39D10A' }} />
            STREAMING · MUSIQUE · IA
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 68, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
            <span>Vos abonnements premium,</span>
            <span style={{ color: 'rgba(255,255,255,0.5)' }}>payés en Mobile Money.</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', borderTop: '2px dashed rgba(255,255,255,0.15)', paddingTop: 28, gap: 28, fontSize: 24, color: 'rgba(255,255,255,0.7)' }}>
          {services.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=86400' },
    }
  )
}
