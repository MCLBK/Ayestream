import { AdminShell } from '@/components/admin/Sidebar'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Session déjà vérifiée par middleware.ts ; on ne lit ici que l'email
  // pour l'affichage du profil.
  let email: string | null = null
  try {
    const supabase = createServerSupabaseClient()
    const { data } = await supabase.auth.getUser()
    email = data.user?.email ?? null
  } catch {
    email = null
  }

  return <AdminShell email={email}>{children}</AdminShell>
}
