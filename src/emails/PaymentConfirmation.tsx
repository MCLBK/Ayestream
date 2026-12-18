import {
  Body, Container, Head, Heading, Html, Preview, Section, Text, Hr,
} from '@react-email/components'

interface PaymentConfirmationEmailProps {
  customerEmail: string
  orderNumber: string
  productTitle: string
  amount: string
}

/** Email envoyé immédiatement après confirmation du paiement (avant livraison). */
export default function PaymentConfirmationEmail({
  orderNumber,
  productTitle,
  amount,
}: PaymentConfirmationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Paiement confirmé pour votre commande {orderNumber}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={brand}>AyeStream</Text>
          <Heading style={h1}>Paiement confirmé</Heading>
          <Text style={text}>
            Merci pour votre confiance. Nous avons bien reçu votre paiement pour la commande
            suivante :
          </Text>
          <Section style={card}>
            <Text style={cardLine}><strong>Commande :</strong> {orderNumber}</Text>
            <Text style={cardLine}><strong>Produit :</strong> {productTitle}</Text>
            <Text style={cardLine}><strong>Montant :</strong> {amount}</Text>
          </Section>
          <Text style={text}>
            Votre accès est en cours de traitement. Vous recevrez un email séparé dès qu&apos;il
            sera disponible (ou des instructions d&apos;activation par WhatsApp selon le produit).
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
const card = { backgroundColor: '#F3F4F6', borderRadius: '12px', padding: '20px', margin: '20px 0' }
const cardLine = { color: '#1A1A1A', fontSize: '14px', margin: '4px 0' }
const hr = { borderColor: '#F3F4F6', margin: '32px 0 16px' }
const footer = { color: '#9CA3AF', fontSize: '12px' }
