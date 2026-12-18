'use client'

import { useEffect, useRef, useState } from 'react'
import { Mail, Phone, AtSign, Lock, CreditCard, Smartphone, ArrowRight, CheckCircle2 } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Alert } from '@/components/ui/Alert'
import { checkoutSchema } from '@/lib/validations'
import { formatPrice, cn } from '@/lib/utils'
import type { Product } from '@/types'

type Field = 'customerEmail' | 'customerPhone' | 'activationEmail'
type Phase = 'idle' | 'creating' | 'redirecting'

const fieldSchemas = {
  customerEmail: checkoutSchema.shape.customerEmail,
  customerPhone: checkoutSchema.shape.customerPhone,
  activationEmail: checkoutSchema.shape.activationEmail,
}

/**
 * Formulaire de commande. Le flux serveur est inchangé :
 *   1. POST /api/orders           -> commande "pending"
 *   2. POST /api/payment/initiate -> URL de paiement FedaPay
 *   3. redirection vers FedaPay
 * Aucun statut de paiement n'est jamais déduit côté client : seul le
 * webhook FedaPay confirme une commande.
 */
export function CheckoutForm({ product }: { product: Product }) {
  const isManual = product.type === 'manual'

  const [values, setValues] = useState({ customerEmail: '', customerPhone: '', activationEmail: '' })
  const [sameEmail, setSameEmail] = useState(true)
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [phase, setPhase] = useState<Phase>('idle')
  const [error, setError] = useState<string | null>(null)
  const refs = {
    customerEmail: useRef<HTMLInputElement>(null),
    customerPhone: useRef<HTMLInputElement>(null),
    activationEmail: useRef<HTMLInputElement>(null),
  }

  const activationEmail = isManual ? (sameEmail ? values.customerEmail : values.activationEmail) : ''
  const busy = phase !== 'idle'

  // Retour arrière depuis FedaPay (page restaurée depuis le cache) : on
  // réactive le formulaire au lieu de laisser le bouton bloqué.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setPhase('idle')
    }
    window.addEventListener('pageshow', onShow)
    return () => window.removeEventListener('pageshow', onShow)
  }, [])

  function validateField(field: Field, value: string): string | undefined {
    if (field === 'customerEmail' && !value.trim()) return 'Indiquez votre adresse email.'
    if (field === 'activationEmail' && isManual && !sameEmail && !value.trim())
      return "Indiquez l'adresse email du compte à activer."
    const result = fieldSchemas[field].safeParse(value)
    if (!result.success) {
      const msg = result.error.issues[0]?.message
      if (field === 'customerPhone') return 'Numéro invalide : 8 à 20 caractères, indicatif compris.'
      return msg && msg !== 'Invalid email' ? msg : 'Adresse email invalide.'
    }
    return undefined
  }

  function setField(field: Field, value: string) {
    setValues((v) => ({ ...v, [field]: value }))
    if (touched[field]) setErrors((e) => ({ ...e, [field]: validateField(field, value) }))
  }

  function blur(field: Field) {
    setTouched((t) => ({ ...t, [field]: true }))
    setErrors((e) => ({ ...e, [field]: validateField(field, values[field]) }))
  }

  function validateAll(): boolean {
    const fields: Field[] = ['customerEmail', 'customerPhone']
    if (isManual && !sameEmail) fields.push('activationEmail')
    const next: Partial<Record<Field, string>> = {}
    for (const f of fields) {
      const msg = validateField(f, values[f])
      if (msg) next[f] = msg
    }
    setErrors(next)
    setTouched({ customerEmail: true, customerPhone: true, activationEmail: true })
    const first = fields.find((f) => next[f])
    if (first) refs[first].current?.focus()
    return !first
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!validateAll()) return

    setPhase('creating')

    try {
      // 1. Créer la commande (statut "pending")
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          customerEmail: values.customerEmail.trim(),
          customerPhone: values.customerPhone.trim(),
          activationEmail: isManual ? activationEmail.trim() : undefined,
        }),
      })

      const orderData = await orderRes.json()
      if (!orderRes.ok) {
        // Erreurs de champ renvoyées par la validation serveur
        const fieldErrors = orderData?.details?.fieldErrors as Partial<Record<Field, string[]>> | undefined
        if (fieldErrors) {
          setErrors((prev) => ({
            ...prev,
            ...Object.fromEntries(Object.entries(fieldErrors).map(([k, v]) => [k, v?.[0]])),
          }))
        }
        setError(orderData.error || 'Une erreur est survenue. Merci de réessayer.')
        setPhase('idle')
        return
      }

      // 2. Initier le paiement FedaPay et rediriger vers la page de paiement hébergée
      const paymentRes = await fetch('/api/payment/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: orderData.order.id }),
      })

      const paymentData = await paymentRes.json()
      if (!paymentRes.ok) {
        setError(paymentData.error || "Impossible d'initier le paiement.")
        setPhase('idle')
        return
      }

      setPhase('redirecting')
      window.location.href = paymentData.paymentUrl
    } catch {
      setError('Une erreur réseau est survenue. Vérifiez votre connexion puis réessayez.')
      setPhase('idle')
    }
  }

  const valid = (f: Field) => touched[f] && !errors[f] && values[f].trim().length > 0

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <fieldset disabled={busy} className="space-y-5">
        <legend className="font-display text-xl font-semibold tracking-tight text-ink-900">Vos coordonnées</legend>

        <Input
          ref={refs.customerEmail}
          id="customerEmail"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          label="Adresse email"
          placeholder="vous@exemple.com"
          leading={<Mail className="h-4 w-4" />}
          trailing={valid('customerEmail') ? <CheckCircle2 className="h-4 w-4 text-brand-600" aria-label="Valide" /> : undefined}
          value={values.customerEmail}
          onChange={(e) => setField('customerEmail', e.target.value)}
          onBlur={() => blur('customerEmail')}
          error={errors.customerEmail}
          hint={
            isManual
              ? 'Vous y recevrez la confirmation de commande.'
              : 'Vos identifiants et la confirmation de commande y seront envoyés.'
          }
        />

        <Input
          ref={refs.customerPhone}
          id="customerPhone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          label="Téléphone"
          optional
          placeholder="+229 01 00 00 00 00"
          leading={<Phone className="h-4 w-4" />}
          value={values.customerPhone}
          onChange={(e) => setField('customerPhone', e.target.value)}
          onBlur={() => blur('customerPhone')}
          error={errors.customerPhone}
          hint="Pour vous joindre au sujet de votre commande si nécessaire."
        />

        {isManual && (
          <div className="rounded-2xl border border-ink-900/[0.08] bg-surface-paper p-4 sm:p-5">
            <p className="text-sm font-semibold text-ink-900">Compte à activer</p>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-900/55">
              L&apos;équipe active {product.title} sur cette adresse, après confirmation du paiement.
            </p>

            <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm text-ink-900">
              <input
                type="checkbox"
                checked={sameEmail}
                onChange={(e) => setSameEmail(e.target.checked)}
                className="h-[18px] w-[18px] cursor-pointer rounded border-ink-900/25 accent-[rgb(var(--ink-900))]"
              />
              Utiliser la même adresse email
            </label>

            {sameEmail ? (
              <p className="mt-3 flex items-center gap-2 rounded-xl bg-white px-3.5 py-3 text-sm text-ink-900/70 ring-1 ring-inset ring-ink-900/[0.08]">
                <AtSign className="h-4 w-4 shrink-0 text-ink-900/35" />
                <span className="truncate">{values.customerEmail || 'Saisissez votre email ci-dessus'}</span>
              </p>
            ) : (
              <Input
                ref={refs.activationEmail}
                id="activationEmail"
                type="email"
                inputMode="email"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                containerClassName="mt-3"
                placeholder="compte-a-activer@exemple.com"
                aria-label="Email du compte à activer"
                leading={<AtSign className="h-4 w-4" />}
                value={values.activationEmail}
                onChange={(e) => setField('activationEmail', e.target.value)}
                onBlur={() => blur('activationEmail')}
                error={errors.activationEmail}
              />
            )}
          </div>
        )}
      </fieldset>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-ink-900/[0.08] bg-white px-4 py-3.5">
          <div>
            <p className="text-sm font-semibold text-ink-900">Paiement via FedaPay</p>
            <p className="mt-0.5 text-[13px] text-ink-900/50">Vous choisirez votre moyen de paiement sur FedaPay.</p>
          </div>
          <div className="flex shrink-0 gap-1.5" aria-label="Moyens acceptés : Mobile Money, carte bancaire">
            <span className="flex h-9 items-center gap-1.5 rounded-lg bg-surface-muted px-2.5 text-xs font-medium text-ink-900/70">
              <Smartphone className="h-3.5 w-3.5" aria-hidden />
              <span className="hidden sm:inline">Mobile Money</span>
            </span>
            <span className="flex h-9 items-center gap-1.5 rounded-lg bg-surface-muted px-2.5 text-xs font-medium text-ink-900/70">
              <CreditCard className="h-3.5 w-3.5" aria-hidden />
              <span className="hidden sm:inline">Carte</span>
            </span>
          </div>
        </div>

        {error && <Alert tone="error" title="La commande n'a pas pu être lancée">{error}</Alert>}

        <Button type="submit" size="lg" className="w-full" loading={busy}>
          {phase === 'creating' && 'Création de la commande…'}
          {phase === 'redirecting' && 'Redirection vers FedaPay…'}
          {phase === 'idle' && (
            <>
              <Lock className="h-4 w-4" aria-hidden />
              Payer {formatPrice(product.price)}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </>
          )}
        </Button>

        <p className={cn('text-center text-[13px] leading-relaxed text-ink-900/50')}>
          Vous allez être redirigé vers la page sécurisée de FedaPay. Votre commande sera confirmée dès que FedaPay
          nous aura notifié le paiement.
        </p>
      </div>
    </form>
  )
}
