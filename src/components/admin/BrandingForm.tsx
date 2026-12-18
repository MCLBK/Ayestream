'use client'

import { useMemo, useState } from 'react'
import { Save, ExternalLink, RotateCcw, AlertTriangle } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Alert } from '@/components/ui/Alert'
import { useToast } from '@/components/ui/Toast'
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon'
import { PageHeader } from './PageHeader'
import { contrastRatio, hexToRgb, isHexColor } from '@/lib/color'
import { isUsableImageSrc } from '@/lib/images'
import type { Settings } from '@/types'

type Form = {
  siteName: string
  logoUrl: string
  faviconUrl: string
  primaryColor: string
  secondaryColor: string
  bannerUrl: string
  bannerText: string
  whatsappNumber: string
}

const DEFAULTS = { primaryColor: '#39D10A', secondaryColor: '#1A1A1A' }

function fromSettings(s: Settings | null): Form {
  return {
    siteName: s?.site_name || 'AyeStream',
    logoUrl: s?.logo_url || '',
    faviconUrl: s?.favicon_url || '',
    primaryColor: s?.primary_color || DEFAULTS.primaryColor,
    secondaryColor: s?.secondary_color || DEFAULTS.secondaryColor,
    bannerUrl: s?.banner_url || '',
    bannerText: s?.banner_text || '',
    whatsappNumber: s?.whatsapp_number || '',
  }
}

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <Card className="grid gap-5 p-5 sm:p-6 md:grid-cols-[13rem_1fr] md:gap-8">
      <div>
        <h2 className="text-[15px] font-semibold text-ink-900">{title}</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-900/50">{description}</p>
      </div>
      <div className="min-w-0 space-y-4">{children}</div>
    </Card>
  )
}

function ColorField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  hint?: string
}) {
  const valid = isHexColor(value)
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium text-ink-900">{label}</span>
      <div className="flex items-center gap-2">
        <label
          className="relative h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-ink-900/[0.12] shadow-xs"
          style={{ backgroundColor: valid ? value : '#fff' }}
        >
          <span className="sr-only">Choisir {label.toLowerCase()}</span>
          <input
            type="color"
            value={valid ? value : '#000000'}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
        <Input
          aria-label={`${label} (hexadécimal)`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          error={valid ? undefined : 'Format attendu : #RRGGBB'}
          containerClassName="flex-1"
          className="font-mono uppercase"
          maxLength={7}
        />
      </div>
      {hint && valid && <p className="text-[13px] text-ink-900/50">{hint}</p>}
    </div>
  )
}

export function BrandingForm({ initialSettings }: { initialSettings: Settings | null }) {
  const toast = useToast()
  const [saved, setSaved] = useState<Form>(() => fromSettings(initialSettings))
  const [form, setForm] = useState<Form>(saved)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }))
  const dirty = JSON.stringify(form) !== JSON.stringify(saved)

  const colorsValid = isHexColor(form.primaryColor) && isHexColor(form.secondaryColor)
  const whatsappValid = form.whatsappNumber === '' || /^\d{8,15}$/.test(form.whatsappNumber)

  // Lisibilité : texte foncé (couleur secondaire) sur fond clair du site
  const inkContrast = useMemo(() => {
    const ink = hexToRgb(form.secondaryColor)
    return ink ? contrastRatio(ink, [250, 250, 248]) : 21
  }, [form.secondaryColor])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!colorsValid || !whatsappValid) {
      setError('Corrigez les champs signalés avant d’enregistrer.')
      return
    }
    setSaving(true)
    setError(null)

    try {
      const res = await fetch('/api/admin/branding', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Une erreur est survenue.')
        setSaving(false)
        return
      }

      setSaved(form)
      setSaving(false)
      toast('Branding enregistré. Le site public sera à jour d’ici une minute.')
    } catch {
      setError('Erreur réseau. Merci de réessayer.')
      setSaving(false)
    }
  }

  const primary = isHexColor(form.primaryColor) ? form.primaryColor : DEFAULTS.primaryColor
  const secondary = isHexColor(form.secondaryColor) ? form.secondaryColor : DEFAULTS.secondaryColor

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-24">
      <PageHeader
        title="Branding"
        description="Identité, couleurs et contact du site public."
        actions={
          <a href="/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-900/60 hover:text-ink-900">
            Voir le site <ExternalLink className="h-3.5 w-3.5" />
          </a>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          <Section title="Identité" description="Nom affiché dans l'en-tête, le pied de page et l'onglet du navigateur.">
            <Input label="Nom du site" required value={form.siteName} onChange={(e) => set('siteName', e.target.value)} />
            <div className="space-y-4">
              <ImageUrlField
                label="URL du logo"
                value={form.logoUrl}
                onChange={(v) => set('logoUrl', v)}
                hint="Image carrée, fond transparent de préférence. Vide = logo AyeStream."
              />
              <ImageUrlField
                label="URL du favicon"
                value={form.faviconUrl}
                onChange={(v) => set('faviconUrl', v)}
                hint="PNG ou ICO carré (32×32 minimum)."
              />
            </div>
          </Section>

          <Section title="Couleurs" description="Appliquées à tout le site : boutons, accents, surfaces sombres.">
            <div className="grid gap-4 sm:grid-cols-2">
              <ColorField
                label="Couleur principale"
                value={form.primaryColor}
                onChange={(v) => set('primaryColor', v)}
                hint="Actions principales et signal de marque."
              />
              <ColorField
                label="Couleur secondaire"
                value={form.secondaryColor}
                onChange={(v) => set('secondaryColor', v)}
                hint="Texte et fonds sombres."
              />
            </div>
            {colorsValid && inkContrast < 7 && (
              <p className="flex items-start gap-2 rounded-xl border border-warn-500/25 bg-warn-50 px-3.5 py-2.5 text-[13px] text-warn-700">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Couleur secondaire trop claire pour du texte (contraste {inkContrast.toFixed(1)}:1). Préférez une teinte très
                foncée.
              </p>
            )}
            {(form.primaryColor !== DEFAULTS.primaryColor || form.secondaryColor !== DEFAULTS.secondaryColor) && (
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, ...DEFAULTS }))}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-900/55 hover:text-ink-900"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Revenir à la charte AyeStream
              </button>
            )}
          </Section>

          <Section title="Bannière" description="Message court affiché en bandeau tout en haut du site public.">
            <Input
              label="Texte de la bannière"
              optional
              maxLength={255}
              placeholder="ex : Nouveau — Crunchyroll disponible en livraison instantanée"
              value={form.bannerText}
              onChange={(e) => set('bannerText', e.target.value)}
              hint={form.bannerText ? `${form.bannerText.length}/255 caractères` : 'Laissez vide pour masquer le bandeau.'}
            />
            <ImageUrlField
              label="Image de partage (bannière)"
              value={form.bannerUrl}
              onChange={(v) => set('bannerUrl', v)}
              hint="Image de partage (WhatsApp, Facebook, X…) — format conseillé 1200 × 630. Vide : image AyeStream par défaut."
            />
          </Section>

          <Section title="Contact" description="Utilisé pour les liens « Nous écrire » et le support sur le site.">
            <Input
              label="Numéro WhatsApp"
              inputMode="numeric"
              leading={<WhatsAppIcon className="h-4 w-4" />}
              value={form.whatsappNumber}
              onChange={(e) => set('whatsappNumber', e.target.value.replace(/[\s+]/g, ''))}
              error={whatsappValid ? undefined : 'Chiffres uniquement, indicatif pays compris (8 à 15 chiffres).'}
              hint="Format international sans « + » ni espaces, ex : 22990000000."
            />
            {form.whatsappNumber && whatsappValid && (
              <a
                href={`https://wa.me/${form.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-900/60 hover:text-ink-900"
              >
                Tester le lien <ExternalLink className="h-3 w-3" />
              </a>
            )}
            <p className="text-[13px] leading-relaxed text-ink-900/45">
              Le lien d&apos;activation envoyé après paiement utilise la variable d&apos;environnement
              NEXT_PUBLIC_WHATSAPP_NUMBER du serveur.
            </p>
          </Section>
        </div>

        {/* Aperçu */}
        <div className="xl:sticky xl:top-10 xl:self-start">
          <p className="mb-2 font-mono text-micro uppercase text-ink-900/45">Aperçu</p>
          <div className="overflow-hidden rounded-2xl border border-ink-900/[0.08] bg-white shadow-soft">
            {form.bannerText && (
              <div className="truncate px-3 py-1.5 text-center text-[10px] text-white/80" style={{ backgroundColor: secondary }}>
                <span className="mr-1.5 inline-block h-1 w-1 rounded-full align-middle" style={{ backgroundColor: primary }} />
                {form.bannerText}
              </div>
            )}
            <div className="flex items-center justify-between border-b border-black/5 px-3 py-2.5" style={{ backgroundColor: '#FAFAF8' }}>
              <span className="flex items-center gap-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={isUsableImageSrc(form.logoUrl) ? form.logoUrl : '/branding/ayestream-icon-192.png'}
                  alt=""
                  className="h-4 w-4 object-contain"
                />
                <span className="text-[11px] font-semibold" style={{ color: secondary }}>
                  {form.siteName || 'AyeStream'}
                </span>
              </span>
              <span className="rounded px-2 py-1 text-[9px] font-medium text-white" style={{ backgroundColor: secondary }}>
                Toutes les offres
              </span>
            </div>
            <div className="space-y-2 px-4 py-5" style={{ backgroundColor: '#FAFAF8' }}>
              <div className="h-3 w-4/5 rounded-sm" style={{ backgroundColor: secondary }} />
              <div className="h-3 w-3/5 rounded-sm opacity-30" style={{ backgroundColor: secondary }} />
              <div className="!mt-4 inline-block rounded-md px-3 py-1.5 text-[10px] font-semibold" style={{ backgroundColor: primary, color: secondary }}>
                Choisir un accès
              </div>
            </div>
            <div className="px-4 py-4" style={{ backgroundColor: secondary }}>
              <div className="h-2 w-1/2 rounded-sm bg-white/30" />
              <div className="mt-2 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: primary }} />
                <div className="h-1.5 w-1/3 rounded-sm bg-white/15" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Barre d'enregistrement */}
      {(dirty || saving || error) && (
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-900/[0.08] bg-white/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:left-64">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:px-6">
          {error ? <Alert tone="error" className="py-2">{error}</Alert> : <p className="text-sm text-ink-900/60">Modifications non enregistrées</p>}
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => { setForm(saved); setError(null) }} disabled={saving || !dirty}>
              Annuler
            </Button>
            <Button type="submit" size="sm" loading={saving} disabled={!dirty}>
              <Save className="h-4 w-4" />
              Enregistrer
            </Button>
          </div>
        </div>
      </div>
      )}
    </form>
  )
}

function ImageUrlField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  hint?: string
}) {
  const [broken, setBroken] = useState(false)
  const usable = isUsableImageSrc(value)
  return (
    <div className="flex items-start gap-3">
      <span className="mt-[26px] flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-ink-900/[0.1] bg-surface-paper">
        {usable && !broken ? (
          // Aperçu brut : l'URL peut venir de n'importe quel hôte (next/image le refuserait)
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-contain" onError={() => setBroken(true)} onLoad={() => setBroken(false)} />
        ) : (
          <span className="font-mono text-[9px] uppercase text-ink-900/30">{value && broken ? 'Erreur' : 'Vide'}</span>
        )}
      </span>
      <Input
        label={label}
        optional
        value={value}
        onChange={(e) => {
          setBroken(false)
          onChange(e.target.value)
        }}
        error={value && (!usable || broken) ? 'Image introuvable ou URL invalide.' : undefined}
        hint={hint}
        containerClassName="min-w-0 flex-1"
      />
    </div>
  )
}
