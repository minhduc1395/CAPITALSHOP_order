export type PaymentMethod = 'Cash' | 'Bank transfer' | 'POS';
export type OrderStatus = 'Active' | 'Cancelled';
export type ItemType = 'merch' | 'cafe';

export interface Product {
  sku: string;
  name: string;
  variant?: string | null;
  price: number;
  opening_stock: number;
}

export interface CoffeeMenuItem {
  id: number;
  name: string;
  price: number;
}

export interface ProductStock {
  sku: string;
  name: string;
  variant?: string | null;
  price: number;
  opening_stock: number;
  sold: number;
  current_stock: number;
}

export interface Order {
  order_id: string;
  customer_name: string | null;
  customer_phone: string | null;
  customer_email: string | null;
  order_date: string;
  payment_method: PaymentMethod;
  need_invoice: boolean;
  status: OrderStatus;
  created_by: string | null;
  // Computed / joined fields for UI display
  total_amount?: number;
  items_count?: number;
}

export interface OrderItem {
  id?: number;
  order_id: string;
  item_type: ItemType;
  item_code: string;
  qty: number;
  unit_price: number;
  discount_percent: number;
  line_total?: number;
}

export interface OrderItemForm {
  id?: string; // UI local key
  item_type: ItemType;
  item_code: string;
  name: string;
  variant?: string;
  qty: number;
  unit_price: number;
  discount_percent: number;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}
