import {
  Body, Container, Head, Heading, Html, Preview, Text,
} from '@react-email/components'

interface SupportEmailProps {
  customerEmail: string
  message: string
}

/** Email transmis à l'équipe support depuis un formulaire de contact. */
export default function SupportEmail({ customerEmail, message }: SupportEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Nouveau message support de {customerEmail}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={brand}>AyeStream — Support</Text>
          <Heading style={h1}>Nouveau message</Heading>
          <Text style={text}><strong>De :</strong> {customerEmail}</Text>
          <Text style={text}>{message}</Text>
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
