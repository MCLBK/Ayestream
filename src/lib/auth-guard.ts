import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

/**
 * Vérifie qu'une session admin Supabase Auth valide est présente.
 * À appeler en première ligne de chaque route API /api/admin/*.
 * Retourne soit { user }, soit une NextResponse 401 à renvoyer telle quelle.
 */
export async function requireAdmin() {
  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set() {},
        remove() {},
      },
    }
  )

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return {
      user: null,
      response: NextResponse.json({ error: 'Non autorisé' }, { status: 401 }),
    }
  }

  return { user, response: null }
}
