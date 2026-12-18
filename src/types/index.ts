export type ProductCategory = 'streaming' | 'ia' | 'musique' | 'autre'
export type ProductType = 'automatic' | 'manual'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cancelled' | 'refunded'
export type FulfillmentStatus =
  | 'awaiting_payment'
  | 'delivered'
  | 'whatsapp_pending'
  | 'whatsapp_sent'
  | 'failed'

export interface Product {
  id: string
  title: string
  slug: string
  category: ProductCategory
  type: ProductType
  price: number
  compare_at_price: number | null
  image: string | null
  description: string
  features: string[]
  duration_label: string | null
  active: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export interface Account {
  id: string
  product_id: string
  service: string
  email: string
  password: string
  profile_info: string | null
  available: boolean
  assigned_to: string | null
  assigned_at: string | null
  created_at: string
}

export interface Order {
  id: string
  order_number: string
  product_id: string
  product_title: string
  product_price: number
  product_type: ProductType
  customer_email: string
  customer_phone: string | null
  activation_email: string | null
  payment_status: PaymentStatus
  fulfillment_status: FulfillmentStatus
  fedapay_transaction_id: string | null
  fedapay_reference: string | null
  account_id: string | null
  whatsapp_link: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Settings {
  id: number
  site_name: string
  logo_url: string | null
  favicon_url: string | null
  primary_color: string
  secondary_color: string
  banner_url: string | null
  banner_text: string | null
  whatsapp_number: string | null
  updated_at: string
}
