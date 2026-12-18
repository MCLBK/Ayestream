import { NextResponse } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { rateLimit, getClientIp } from '@/lib/rate-limit'

// Route d'API : toujours exécutée à la demande, jamais pré-calculée au build.
export const dynamic = 'force-dynamic'

/**
 * POST /api/admin/login
 * Authentifie un administrateur via Supabase Auth (email + mot de passe).
 * Le compte doit avoir été créé au préalable dans Supabase
 * (Authentication > Users). En cas de succès, le cookie de session est
 * posé automatiquement par le client SSR Supabase ; le middleware
 * protège ensuite toutes les routes /admin/*.
 */
export async function POST(request: Request) {
  const ip = getClientIp(request)
  const { allowed } = rateLimit(`admin-login:${ip}`)
  if (!allowed) {
    return NextResponse.json(
      { error: 'Trop de tentatives. Merci de réessayer dans une minute.' },
      { status: 429 }
    )
  }

  const { email, password } = await request.json()

  if (!email || !password) {
    return NextResponse.json({ error: 'Email et mot de passe requis' }, { status: 400 })
  }

  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          cookieStore.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          cookieStore.set({ name, value: '', ...options })
        },
      },
    }
  )

  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    // Message volontairement générique pour ne pas faciliter l'énumération de comptes
    return NextResponse.json({ error: 'Identifiants incorrects' }, { status: 401 })
  }

  return NextResponse.json({ success: true })
}
