'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Alert } from '@/components/ui/Alert'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Connexion impossible')
        setLoading(false)
        return
      }

      router.push('/admin')
      router.refresh()
    } catch {
      setError('Erreur réseau. Merci de réessayer.')
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-[100dvh] bg-surface-paper lg:grid-cols-[1fr_1.1fr]">
      {/* Panneau de marque (desktop) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink-950 p-12 text-white lg:flex">
        <div className="flex items-center gap-2">
          <Image src="/branding/ayestream-icon-192.png" alt="" width={28} height={28} />
          <span className="font-display text-[17px] font-semibold tracking-tight">AyeStream</span>
        </div>
        <div>
          <p className="font-mono text-micro uppercase text-white/40">Back-office</p>
          <p className="mt-4 max-w-sm font-display text-[34px] font-semibold leading-[1.1] tracking-[-0.03em]">
            Commandes, stock et catalogue <span className="text-white/35">au même endroit.</span>
          </p>
        </div>
        <p className="flex items-center gap-2 text-xs text-white/40">
          <span className="h-1.5 w-1.5 animate-signal rounded-full bg-brand-500" aria-hidden />
          Accès réservé aux administrateurs
        </p>
      </div>

      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2 lg:hidden">
            <Image src="/branding/ayestream-icon-192.png" alt="" width={28} height={28} />
            <span className="font-display text-[17px] font-semibold tracking-tight text-ink-900">AyeStream</span>
          </div>
          <h1 className="mt-10 font-display text-[28px] font-semibold tracking-[-0.03em] text-ink-900 lg:mt-0">Connexion</h1>
          <p className="mt-1.5 text-sm text-ink-900/55">Espace d&apos;administration AyeStream.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <Input
              id="email"
              type="email"
              label="Email"
              placeholder="admin@votredomaine.com"
              required
              autoComplete="username"
              autoCapitalize="none"
              leading={<Mail className="h-4 w-4" />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              label="Mot de passe"
              placeholder="••••••••"
              required
              autoComplete="current-password"
              leading={<Lock className="h-4 w-4" />}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  className="text-ink-900/40 hover:text-ink-900"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {error && <Alert tone="error">{error}</Alert>}

            <Button type="submit" variant="secondary" size="lg" className="w-full" loading={loading}>
              {loading ? 'Connexion…' : 'Se connecter'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
