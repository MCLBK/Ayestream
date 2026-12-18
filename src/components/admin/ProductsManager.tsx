'use client'

import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Search, Package, ExternalLink } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Switch } from '@/components/ui/Switch'
import { Alert } from '@/components/ui/Alert'
import { EmptyState } from '@/components/ui/EmptyState'
import { useToast } from '@/components/ui/Toast'
import { PageHeader } from './PageHeader'
import { ProductVisual } from '@/components/products/ProductVisual'
import { DeliveryMode } from '@/components/products/DeliveryMode'
import { formatPrice, slugify, discountPercent, cn } from '@/lib/utils'
import { CATEGORY_LABELS } from '@/lib/constants'
import type { Product, ProductCategory, ProductType } from '@/types'

type FormState = {
  id?: string
  title: string
  slug: string
  category: ProductCategory
  type: ProductType
  price: string
  compareAtPrice: string
  image: string
  description: string
  featuresText: string
  durationLabel: string
  active: boolean
}

const emptyForm: FormState = {
  title: '',
  slug: '',
  category: 'streaming',
  type: 'automatic',
  price: '',
  compareAtPrice: '',
  image: '',
  description: '',
  featuresText: '',
  durationLabel: '1 mois',
  active: true,
}

/** Corps attendu par l'API (inchangé) */
function toPayload(p: Product, overrides: Partial<{ active: boolean }> = {}) {
  return {
    title: p.title,
    slug: p.slug,
    category: p.category,
    type: p.type,
    price: p.price,
    compareAtPrice: p.compare_at_price,
    image: p.image || '',
    description: p.description,
    features: p.features || [],
    durationLabel: p.duration_label || '1 mois',
    active: p.active,
    ...overrides,
  }
}

export function ProductsManager({ initialProducts }: { initialProducts: Product[] }) {
  const toast = useToast()
  const [products, setProducts] = useState(initialProducts)
  const [isOpen, setIsOpen] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [slugTouched, setSlugTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [toDelete, setToDelete] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toggling, setToggling] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return products
    return products.filter((p) => p.title.toLowerCase().includes(q) || p.slug.includes(q))
  }, [products, search])

  const activeCount = products.filter((p) => p.active).length

  function openCreate() {
    setForm(emptyForm)
    setSlugTouched(false)
    setError(null)
    setFieldErrors({})
    setIsOpen(true)
  }

  function openEdit(product: Product) {
    setForm({
      id: product.id,
      title: product.title,
      slug: product.slug,
      category: product.category,
      type: product.type,
      price: String(product.price),
      compareAtPrice: product.compare_at_price ? String(product.compare_at_price) : '',
      image: product.image || '',
      description: product.description,
      featuresText: (product.features || []).join('\n'),
      durationLabel: product.duration_label || '1 mois',
      active: product.active,
    })
    setSlugTouched(true)
    setError(null)
    setFieldErrors({})
    setIsOpen(true)
  }

  async function confirmDelete() {
    if (!toDelete) return
    setDeleting(true)
    const res = await fetch(`/api/admin/products/${toDelete.id}`, { method: 'DELETE' })
    setDeleting(false)
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== toDelete.id))
      toast(`« ${toDelete.title} » a été supprimé.`)
      setToDelete(null)
    } else {
      const data = await res.json().catch(() => ({}))
      toast(data.error || 'Impossible de supprimer ce produit.', 'error')
    }
  }

  async function toggleActive(product: Product) {
    setToggling(product.id)
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toPayload(product, { active: !product.active })),
    })
    const data = await res.json().catch(() => ({}))
    setToggling(null)
    if (res.ok && data.product) {
      setProducts((prev) => prev.map((p) => (p.id === product.id ? data.product : p)))
      toast(data.product.active ? `« ${product.title} » est visible sur le site.` : `« ${product.title} » est masqué du site.`)
    } else {
      toast(data.error || 'Mise à jour impossible.', 'error')
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setFieldErrors({})

    const payload = {
      title: form.title,
      slug: form.slug || slugify(form.title),
      category: form.category,
      type: form.type,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      image: form.image,
      description: form.description,
      features: form.featuresText.split('\n').map((f) => f.trim()).filter(Boolean),
      durationLabel: form.durationLabel,
      active: form.active,
    }

    const url = form.id ? `/api/admin/products/${form.id}` : '/api/admin/products'
    const method = form.id ? 'PUT' : 'POST'

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()

      if (!res.ok) {
        const fe = data?.details?.fieldErrors as Record<string, string[]> | undefined
        if (fe) setFieldErrors(Object.fromEntries(Object.entries(fe).map(([k, v]) => [k, v?.[0] || 'Valeur invalide'])))
        setError(data.error || 'Une erreur est survenue.')
        setSaving(false)
        return
      }

      setProducts((prev) => {
        if (form.id) return prev.map((p) => (p.id === form.id ? data.product : p))
        return [...prev, data.product]
      })
      toast(form.id ? 'Offre mise à jour.' : 'Offre créée.')
      setSaving(false)
      setIsOpen(false)
    } catch {
      setError('Erreur réseau. Merci de réessayer.')
      setSaving(false)
    }
  }

  const preview: Product = {
    id: 'preview',
    title: form.title || 'Titre de l’offre',
    slug: form.slug,
    category: form.category,
    type: form.type,
    price: Number(form.price) || 0,
    compare_at_price: form.compareAtPrice ? Number(form.compareAtPrice) : null,
    image: form.image || null,
    description: form.description,
    features: [],
    duration_label: form.durationLabel,
    active: form.active,
    sort_order: 0,
    created_at: '',
    updated_at: '',
  }
  const discount = discountPercent(preview.price, preview.compare_at_price)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Produits"
        description={`${products.length} offre${products.length > 1 ? 's' : ''} · ${activeCount} visible${activeCount > 1 ? 's' : ''} sur le site`}
        actions={
          <Button onClick={openCreate} size="sm">
            <Plus className="h-4 w-4" />
            Nouvelle offre
          </Button>
        }
      />

      {products.length > 4 && (
        <Input
          type="search"
          aria-label="Rechercher un produit"
          placeholder="Rechercher un produit…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leading={<Search className="h-4 w-4" />}
          containerClassName="sm:max-w-xs"
          className="h-10 bg-white"
        />
      )}

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Package}
            title={products.length === 0 ? 'Aucune offre au catalogue' : 'Aucun résultat'}
            description={products.length === 0 ? 'Créez votre première offre pour l’afficher sur le site.' : undefined}
            action={
              products.length === 0 ? (
                <Button size="sm" onClick={openCreate}>
                  <Plus className="h-4 w-4" />
                  Nouvelle offre
                </Button>
              ) : undefined
            }
          />
        ) : (
          <ul className="divide-y divide-ink-900/[0.06]">
            <li className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_8rem_7rem_6rem] gap-4 bg-surface-paper px-5 py-3 text-xs font-medium text-ink-900/45 md:grid">
              <span>Produit</span>
              <span>Livraison</span>
              <span>Prix</span>
              <span>Visible</span>
              <span className="text-right">Actions</span>
            </li>
            {filtered.map((product) => (
              <li
                key={product.id}
                className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-4 py-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_8rem_7rem_6rem] md:px-5 md:py-3"
              >
                <div className="col-start-1 row-start-1 flex min-w-0 items-center gap-3 md:col-auto md:row-auto">
                  <ProductVisual product={product} variant="thumb" sizes="44px" className="h-11 w-11 shrink-0 rounded-lg" />
                  <div className="min-w-0">
                    <p className={cn('truncate text-sm font-medium', product.active ? 'text-ink-900' : 'text-ink-900/45')}>
                      {product.title}
                    </p>
                    <p className="truncate font-mono text-[11px] text-ink-900/40">
                      {CATEGORY_LABELS[product.category]} · /{product.slug}
                    </p>
                  </div>
                </div>
                <div className="col-start-1 row-start-2 flex min-w-0 items-center gap-3 whitespace-nowrap md:col-auto md:row-auto">
                  <DeliveryMode type={product.type} />
                  <span className="text-sm tabular text-ink-900 md:hidden">{formatPrice(product.price)}</span>
                </div>
                <span className="hidden text-sm tabular text-ink-900 md:block">{formatPrice(product.price)}</span>
                <div className="col-start-2 row-start-1 flex justify-end md:col-auto md:row-auto md:justify-start">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={product.active}
                    aria-label={product.active ? `Masquer ${product.title}` : `Publier ${product.title}`}
                    disabled={toggling === product.id}
                    onClick={() => toggleActive(product)}
                    className={cn(
                      'relative inline-flex h-6 w-10 items-center rounded-full transition-colors disabled:opacity-50',
                      product.active ? 'bg-brand-500' : 'bg-ink-900/15'
                    )}
                  >
                    <span
                      className={cn(
                        'inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform',
                        product.active ? 'translate-x-[18px]' : 'translate-x-0.5'
                      )}
                    />
                  </button>
                </div>
                <div className="col-start-2 row-start-2 -mr-2 flex justify-end gap-0.5 md:col-auto md:row-auto md:mr-0 md:gap-1">
                  <a
                    href={`/produit/${product.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Voir ${product.title} sur le site`}
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-lg text-ink-900/45 hover:bg-ink-900/5 hover:text-ink-900',
                      !product.active && 'pointer-events-none opacity-30'
                    )}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => openEdit(product)}
                    aria-label={`Modifier ${product.title}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-900/60 hover:bg-ink-900/5 hover:text-ink-900"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setToDelete(product)}
                    aria-label={`Supprimer ${product.title}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-danger-500 hover:bg-danger-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal
        open={isOpen}
        onClose={() => setIsOpen(false)}
        locked={saving}
        size="lg"
        title={form.id ? 'Modifier l’offre' : 'Nouvelle offre'}
        description="Les modifications sont visibles sur le site en moins d'une minute."
        footer={
          <>
            <Button variant="outline" onClick={() => setIsOpen(false)} disabled={saving}>
              Annuler
            </Button>
            <Button type="submit" form="product-form" loading={saving}>
              {form.id ? 'Enregistrer' : 'Créer l’offre'}
            </Button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSubmit} className="space-y-6">
          <section className="grid gap-4 sm:grid-cols-[1fr_11rem]">
            <div className="space-y-4">
              <Input
                label="Titre"
                required
                value={form.title}
                error={fieldErrors.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value, slug: slugTouched ? form.slug : slugify(e.target.value) })
                }
              />
              <Input
                label="Slug (URL)"
                required
                value={form.slug}
                error={fieldErrors.slug}
                className="font-mono text-[13px]"
                onChange={(e) => {
                  setSlugTouched(true)
                  setForm({ ...form, slug: e.target.value })
                }}
                hint={`/produit/${form.slug || 'votre-slug'}`}
              />
            </div>
            <div>
              <p className="mb-1.5 text-[13px] font-medium text-ink-900">Aperçu</p>
              <ProductVisual product={preview} sizes="176px" className="aspect-[16/10] w-full rounded-xl sm:aspect-square" />
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Catégorie"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as ProductCategory })}
            >
              <option value="streaming">Streaming</option>
              <option value="ia">Intelligence Artificielle</option>
              <option value="musique">Musique</option>
              <option value="autre">Autre</option>
            </Select>
            <Select
              label="Livraison"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as ProductType })}
              hint={form.type === 'automatic' ? 'Un compte du stock est envoyé par email.' : 'Lien WhatsApp après paiement.'}
            >
              <option value="automatic">Automatique (email)</option>
              <option value="manual">Manuelle (WhatsApp)</option>
            </Select>
          </section>

          <section className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Prix (FCFA)"
              type="number"
              inputMode="numeric"
              min={0}
              required
              value={form.price}
              error={fieldErrors.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <Input
              label="Prix barré"
              optional
              type="number"
              inputMode="numeric"
              min={0}
              value={form.compareAtPrice}
              error={fieldErrors.compareAtPrice}
              onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
              hint={discount !== null ? `Réduction affichée : −${discount}%` : undefined}
            />
            <Input
              label="Durée"
              placeholder="1 mois"
              value={form.durationLabel}
              onChange={(e) => setForm({ ...form, durationLabel: e.target.value })}
            />
          </section>

          <Input
            label="URL de l'image"
            optional
            value={form.image}
            error={fieldErrors.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            hint="Sans image, une couverture aux couleurs du service est générée automatiquement."
          />

          <Textarea
            label="Description"
            required
            value={form.description}
            error={fieldErrors.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <Textarea
            label="Avantages"
            optional
            hint="Un avantage par ligne. Les deux premiers apparaissent sur la carte du catalogue."
            value={form.featuresText}
            onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
            placeholder={'Qualité 4K Ultra HD\nLivraison automatique immédiate'}
          />

          <Switch
            id="product-active"
            checked={form.active}
            onChange={(active) => setForm({ ...form, active })}
            label="Visible sur le site"
            description="Une offre masquée reste disponible ici mais n'apparaît plus dans le catalogue."
          />

          {error && <Alert tone="error">{error}</Alert>}
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => !deleting && setToDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Supprimer cette offre ?"
        confirmLabel="Supprimer définitivement"
        description={
          <>
            <strong className="font-medium text-ink-900">{toDelete?.title}</strong> sera retirée définitivement du catalogue.
            Pour la retirer temporairement, préférez la masquer avec l&apos;interrupteur «&nbsp;Visible&nbsp;».
          </>
        }
      />
    </div>
  )
}
