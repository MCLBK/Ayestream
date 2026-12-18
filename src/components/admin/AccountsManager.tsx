'use client'

import { useState, useMemo } from 'react'
import { Plus, Trash2, KeyRound, Eye, EyeOff, Search, Lock } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Alert } from '@/components/ui/Alert'
import { EmptyState } from '@/components/ui/EmptyState'
import { useToast } from '@/components/ui/Toast'
import { PageHeader } from './PageHeader'
import { formatDate, cn } from '@/lib/utils'
import type { Account, Product } from '@/types'

/** Compte tel qu'exposé à l'admin : sans mot de passe */
export type AccountRow = Omit<Account, 'password'> & { product?: { title: string } | null }

const LOW_STOCK = 2

/** jean.dupont@gmail.com -> je•••••@gmail.com */
function maskEmail(email: string) {
  const [user, domain] = email.split('@')
  if (!domain) return '•••••'
  return `${user.slice(0, 2)}•••••@${domain}`
}

export function AccountsManager({ initialAccounts, products }: { initialAccounts: AccountRow[]; products: Product[] }) {
  const toast = useToast()
  const [accounts, setAccounts] = useState(initialAccounts)
  const [isOpen, setIsOpen] = useState(false)
  const [filterProduct, setFilterProduct] = useState('all')
  const [status, setStatus] = useState<'all' | 'available' | 'used'>('all')
  const [search, setSearch] = useState('')
  const [revealed, setRevealed] = useState<Set<string>>(new Set())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [toDelete, setToDelete] = useState<AccountRow | null>(null)
  const [deleting, setDeleting] = useState(false)

  const automaticProducts = useMemo(() => products.filter((p) => p.type === 'automatic'), [products])

  const [form, setForm] = useState({
    productId: automaticProducts[0]?.id || '',
    service: '',
    email: '',
    password: '',
    profileInfo: '',
  })

  const stock = useMemo(
    () =>
      automaticProducts.map((p) => {
        const mine = accounts.filter((a) => a.product_id === p.id)
        return { product: p, available: mine.filter((a) => a.available).length, used: mine.filter((a) => !a.available).length }
      }),
    [automaticProducts, accounts]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return accounts.filter((a) => {
      if (filterProduct !== 'all' && a.product_id !== filterProduct) return false
      if (status === 'available' && !a.available) return false
      if (status === 'used' && a.available) return false
      if (q && !a.service.toLowerCase().includes(q) && !a.email.toLowerCase().includes(q)) return false
      return true
    })
  }, [accounts, filterProduct, status, search])

  function toggleReveal(id: string) {
    setRevealed((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function openAdd(productId?: string) {
    setForm((f) => ({
      ...f,
      productId: productId || f.productId || automaticProducts[0]?.id || '',
      service: '',
      email: '',
      password: '',
      profileInfo: '',
    }))
    setError(null)
    setShowPassword(false)
    setIsOpen(true)
  }

  async function confirmDelete() {
    if (!toDelete) return
    setDeleting(true)
    const res = await fetch(`/api/admin/accounts/${toDelete.id}`, { method: 'DELETE' })
    setDeleting(false)
    if (res.ok) {
      setAccounts((prev) => prev.filter((a) => a.id !== toDelete.id))
      toast('Compte retiré du stock.')
      setToDelete(null)
    } else {
      const data = await res.json().catch(() => ({}))
      toast(data.error || 'Impossible de supprimer ce compte.', 'error')
    }
  }

  async function handleSubmit(e: React.FormEvent, addAnother = false) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      const res = await fetch('/api/admin/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Une erreur est survenue.')
        setSaving(false)
        return
      }

      // On ne conserve jamais le mot de passe dans l'état du navigateur
      const safe = { ...(data.account || {}) }
      delete safe.password
      const product = products.find((p) => p.id === form.productId)
      setAccounts((prev) => [{ ...(safe as AccountRow), product: { title: product?.title || '' } }, ...prev])
      toast('Compte ajouté au stock.')
      setSaving(false)
      // Saisie en série : on garde le produit et le service, on vide les identifiants
      setForm((f) => ({ ...f, email: '', password: '', profileInfo: '', service: addAnother ? f.service : '' }))
      if (!addAnother) setIsOpen(false)
    } catch {
      setError('Erreur réseau. Merci de réessayer.')
      setSaving(false)
    }
  }

  const totalAvailable = accounts.filter((a) => a.available).length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock de comptes"
        description="Identifiants attribués automatiquement après confirmation du paiement."
        actions={
          <Button size="sm" onClick={() => openAdd()} disabled={automaticProducts.length === 0}>
            <Plus className="h-4 w-4" />
            Ajouter un compte
          </Button>
        }
      />

      {automaticProducts.length === 0 && (
        <Alert tone="info" title="Aucun produit à livraison automatique">
          Créez d&apos;abord une offre de type «&nbsp;Automatique (email)&nbsp;» dans Produits pour y rattacher des comptes.
        </Alert>
      )}

      {/* Vue d'ensemble du stock par produit */}
      {stock.length > 0 && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {stock.map(({ product, available, used }) => {
            const low = available <= LOW_STOCK
            const active = filterProduct === product.id
            return (
              <div
                key={product.id}
                className={cn(
                  'group relative rounded-2xl border bg-white p-4 shadow-xs transition-colors',
                  active ? 'border-ink-900' : available === 0 ? 'border-danger-500/30' : low ? 'border-warn-500/30' : 'border-ink-900/[0.07]'
                )}
              >
                <button
                  type="button"
                  onClick={() => setFilterProduct(active ? 'all' : product.id)}
                  className="absolute inset-0 rounded-2xl"
                  aria-pressed={active}
                  aria-label={`Filtrer sur ${product.title}`}
                />
                <p className="truncate text-[13px] font-medium text-ink-900/70">{product.title}</p>
                <p className="mt-2 flex items-baseline gap-1.5">
                  <span
                    className={cn(
                      'font-display text-2xl font-semibold tabular',
                      available === 0 ? 'text-danger-700' : low ? 'text-warn-700' : 'text-ink-900'
                    )}
                  >
                    {available}
                  </span>
                  <span className="text-xs text-ink-900/45">dispo · {used} utilisé{used > 1 ? 's' : ''}</span>
                </p>
                <button
                  type="button"
                  onClick={() => openAdd(product.id)}
                  className="relative mt-3 inline-flex items-center gap-1 text-xs font-medium text-ink-900/55 hover:text-ink-900"
                >
                  <Plus className="h-3 w-3" /> Réapprovisionner
                </button>
              </div>
            )
          })}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Select
          aria-label="Filtrer par produit"
          value={filterProduct}
          onChange={(e) => setFilterProduct(e.target.value)}
          containerClassName="sm:w-64"
          className="h-10 bg-white"
        >
          <option value="all">Tous les produits</option>
          {automaticProducts.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </Select>
        <div className="flex rounded-xl bg-ink-900/[0.05] p-1" role="group" aria-label="Disponibilité">
          {(
            [
              ['all', 'Tous'],
              ['available', 'Disponibles'],
              ['used', 'Utilisés'],
            ] as const
          ).map(([v, l]) => (
            <button
              key={v}
              type="button"
              aria-pressed={status === v}
              onClick={() => setStatus(v)}
              className={cn(
                'h-8 flex-1 rounded-lg px-3 text-[13px] font-medium transition-all sm:flex-none',
                status === v ? 'bg-white text-ink-900 shadow-xs' : 'text-ink-900/55 hover:text-ink-900'
              )}
            >
              {l}
            </button>
          ))}
        </div>
        <Input
          type="search"
          aria-label="Rechercher un compte"
          placeholder="Service ou email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leading={<Search className="h-4 w-4" />}
          containerClassName="sm:ml-auto sm:w-60"
          className="h-10 bg-white"
        />
      </div>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={KeyRound}
            title={accounts.length === 0 ? 'Aucun compte en stock' : 'Aucun compte ne correspond'}
            description={accounts.length === 0 ? 'Ajoutez des identifiants pour activer la livraison automatique.' : undefined}
          />
        ) : (
          <ul className="divide-y divide-ink-900/[0.06]">
            <li className="hidden grid-cols-[minmax(0,1.2fr)_minmax(0,1.6fr)_8rem_9rem_3rem] gap-4 bg-surface-paper px-5 py-3 text-xs font-medium text-ink-900/45 md:grid">
              <span>Service</span>
              <span>Identifiant</span>
              <span>Statut</span>
              <span>Ajouté le</span>
              <span />
            </li>
            {filtered.map((a) => {
              const shown = revealed.has(a.id)
              return (
                <li
                  key={a.id}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3.5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1.6fr)_8rem_9rem_3rem] md:px-5"
                >
                  <div className="col-start-1 row-start-1 min-w-0 md:col-auto md:row-auto">
                    <p className="truncate text-sm font-medium text-ink-900">{a.service}</p>
                    <p className="truncate text-xs text-ink-900/45">{a.product?.title || '—'}</p>
                  </div>
                  <div className="col-span-2 row-start-2 flex min-w-0 items-center gap-1.5 md:col-span-1 md:row-start-auto">
                    <span className="truncate font-mono text-[13px] text-ink-900/75">{shown ? a.email : maskEmail(a.email)}</span>
                    <button
                      type="button"
                      onClick={() => toggleReveal(a.id)}
                      aria-label={shown ? "Masquer l'identifiant" : "Afficher l'identifiant"}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-900/35 hover:bg-ink-900/5 hover:text-ink-900"
                    >
                      {shown ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                    {a.profile_info && (
                      <span className="hidden truncate text-xs text-ink-900/40 lg:inline" title={a.profile_info}>
                        · {a.profile_info}
                      </span>
                    )}
                  </div>
                  <div className="col-start-2 row-start-1 md:col-auto md:row-auto">
                    {a.available ? (
                      <Badge variant="success" dot>
                        Disponible
                      </Badge>
                    ) : (
                      <Badge variant="muted" dot>
                        Utilisé
                      </Badge>
                    )}
                  </div>
                  <span className="hidden text-[13px] text-ink-900/45 md:block">{formatDate(a.created_at)}</span>
                  <div className="hidden justify-end md:flex">
                    <DeleteButton account={a} onClick={() => setToDelete(a)} />
                  </div>
                  <div className="col-span-2 flex items-center justify-between md:hidden">
                    <span className="text-xs text-ink-900/40">{formatDate(a.created_at)}</span>
                    <DeleteButton account={a} onClick={() => setToDelete(a)} />
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <p className="text-xs text-ink-900/45">
        {totalAvailable} compte{totalAvailable > 1 ? 's' : ''} disponible{totalAvailable > 1 ? 's' : ''} au total. Les mots de
        passe ne sont jamais affichés dans l&apos;administration.
      </p>

      <Modal
        open={isOpen}
        onClose={() => setIsOpen(false)}
        locked={saving}
        title="Ajouter un compte"
        description="Il sera attribué automatiquement au prochain paiement confirmé pour ce produit."
        footer={
          <>
            <Button variant="outline" onClick={() => setIsOpen(false)} disabled={saving}>
              Fermer
            </Button>
            <Button variant="secondary" onClick={(e) => handleSubmit(e as unknown as React.FormEvent, true)} disabled={saving}>
              Ajouter et continuer
            </Button>
            <Button type="submit" form="account-form" loading={saving}>
              Ajouter au stock
            </Button>
          </>
        }
      >
        <form id="account-form" onSubmit={(e) => handleSubmit(e)} className="space-y-4">
          <Select
            label="Produit associé"
            required
            value={form.productId}
            onChange={(e) => setForm({ ...form, productId: e.target.value })}
          >
            {automaticProducts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </Select>
          <Input
            label="Nom du service"
            required
            placeholder="ex : Netflix Premium"
            value={form.service}
            onChange={(e) => setForm({ ...form, service: e.target.value })}
          />
          <Input
            label="Email du compte"
            type="email"
            required
            autoComplete="off"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            label="Mot de passe"
            required
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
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
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            hint="Stocké côté serveur et transmis uniquement au client par email."
          />
          <Input
            label="Infos profil"
            optional
            placeholder="ex : Profil 2 — PIN 1234"
            value={form.profileInfo}
            onChange={(e) => setForm({ ...form, profileInfo: e.target.value })}
          />

          {error && <Alert tone="error">{error}</Alert>}
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => !deleting && setToDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Retirer ce compte du stock ?"
        confirmLabel="Retirer"
        description={
          <>
            Le compte <strong className="font-medium text-ink-900">{toDelete?.service}</strong> ne pourra plus être attribué à
            une commande.
          </>
        }
      />
    </div>
  )
}

function DeleteButton({ account, onClick }: { account: AccountRow; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!account.available}
      aria-label={account.available ? `Retirer ${account.service} du stock` : 'Compte déjà attribué : suppression impossible'}
      title={account.available ? 'Retirer du stock' : 'Déjà attribué à une commande'}
      className="flex h-8 w-8 items-center justify-center rounded-lg text-danger-500 hover:bg-danger-50 disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:bg-transparent"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  )
}
