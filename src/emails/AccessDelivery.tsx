import {
  Body, Container, Head, Heading, Html, Preview, Section, Text, Hr,
} from '@react-email/components'

interface AccessDeliveryEmailProps {
  orderNumber: string
  productTitle: string
  service: string
  accountEmail: string
  accountPassword: string
  profileInfo?: string | null
}

/** Email de livraison automatique des identifiants après assignation du compte. */
export default function AccessDeliveryEmail({
  orderNumber,
  productTitle,
  service,
  accountEmail,
  accountPassword,
  profileInfo,
}: AccessDeliveryEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Vos accès {productTitle} sont prêts</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={brand}>AyeStream</Text>
          <Heading style={h1}>Vos accès sont prêts</Heading>
          <Text style={text}>
            Voici vos identifiants pour <strong>{service}</strong>. Conservez cet email en lieu
            sûr et évitez de modifier le mot de passe sans nous contacter.
          </Text>
          <Section style={card}>
            <Text style={cardLine}><strong>Commande :</strong> {orderNumber}</Text>
            <Text style={cardLine}><strong>Service :</strong> {service}</Text>
            <Text style={cardLine}><strong>Identifiant :</strong> {accountEmail}</Text>
            <Text style={cardLine}><strong>Mot de passe :</strong> {accountPassword}</Text>
            {profileInfo ? <Text style={cardLine}><strong>Profil :</strong> {profileInfo}</Text> : null}
          </Section>
          <Text style={text}>
            Besoin d&apos;aide pour la connexion ? Répondez simplement à cet email, notre équipe
            support vous accompagne.
          </Text>
          <Hr style={hr} />
          <Text style={footer}>AyeStream — Streaming, IA et services numériques premium.</Text>
        </Container>
      </Body>
    </Html>
  )
}

const main = { backgroundColor: '#F3F4F6', fontFamily: 'Helvetica, Arial, sans-serif', padding: '40px 0' }
const container = { backgroundColor: '#FFFFFF', borderRadius: '16px', margin: '0 auto', padding: '40px', maxWidth: '480px' }
const brand = { color: '#39D10A', fontWeight: 700, fontSize: '14px', letterSpacing: '1px', textTransform: 'uppercase' as const, margin: '0 0 24px' }
const h1 = { color: '#1A1A1A', fontSize: '24px', fontWeight: 700, margin: '0 0 16px' }
const text = { color: '#3F3F3F', fontSize: '15px', lineHeight: '24px' }
const card = { backgroundColor: '#F3F4F6', borderRadius: '12px', padding: '20px', margin: '20px 0', borderLeft: '3px solid #39D10A' }
const cardLine = { color: '#1A1A1A', fontSize: '14px', margin: '6px 0' }
const hr = { borderColor: '#F3F4F6', margin: '32px 0 16px' }
const footer = { color: '#9CA3AF', fontSize: '12px' }
