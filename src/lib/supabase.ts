import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Product, CoffeeMenuItem, ProductStock, Order, OrderItem, SupabaseConfig } from '../types';

const STORAGE_URL_KEY = 'merchant_hub_supabase_url';
const STORAGE_ANON_KEY = 'merchant_hub_supabase_anon_key';

// Default / initial config from environment or standard placeholders
export function getSavedSupabaseConfig(): SupabaseConfig {
  const url = import.meta.env.VITE_SUPABASE_URL || localStorage.getItem(STORAGE_URL_KEY) || '';
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || localStorage.getItem(STORAGE_ANON_KEY) || '';
  return { url, anonKey };
}

export function saveSupabaseConfig(config: SupabaseConfig) {
  localStorage.setItem(STORAGE_URL_KEY, config.url.trim());
  localStorage.setItem(STORAGE_ANON_KEY, config.anonKey.trim());
  initSupabaseClient();
}

export function isValidHttpUrl(stringUrl: string): boolean {
  if (!stringUrl) return false;
  const trimmed = stringUrl.trim();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

let supabaseInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (supabaseInstance) return supabaseInstance;

  const { url, anonKey } = getSavedSupabaseConfig();
  const trimmedUrl = url.trim();
  const trimmedKey = anonKey.trim();

  if (trimmedUrl && trimmedKey && isValidHttpUrl(trimmedUrl) && !trimmedUrl.includes('[dán')) {
    try {
      supabaseInstance = createClient(trimmedUrl, trimmedKey);
      return supabaseInstance;
    } catch (err) {
      console.error('Error creating Supabase client:', err);
      return null;
    }
  }
  return null;
}

export function initSupabaseClient(): SupabaseClient | null {
  supabaseInstance = null;
  return getSupabaseClient();
}

// ==========================================
// MOCK DATA FALLBACKS (Used if DB not set up or offline)
// ==========================================
export const MOCK_PRODUCTS: Product[] = [
  { sku: 'TSH-OVR-BLK-L', name: 'Áo T-shirt Oversize Black', variant: 'Size L • Đen', price: 280000, opening_stock: 50 },
  { sku: 'HOO-SGC-GRN-M', name: 'Áo Hoodie Saigonese Forest', variant: 'Size M • Xanh Lá', price: 450000, opening_stock: 30 },
  { sku: 'BOT-MER-GLS-500', name: 'Bình Giữ Nhiệt MerchantHub', variant: '500ml • Forest Green', price: 320000, opening_stock: 20 },
  { sku: 'MUG-SIG-CER-350', name: 'Ly Sứ Ceramic Signature', variant: '350ml • Trắng Kem', price: 250000, opening_stock: 40 },
  { sku: 'CAP-EMB-NAV-OS', name: 'Mũ Lưỡi Trai Thêu Logo', variant: 'One Size • Xanh Navy', price: 180000, opening_stock: 25 },
  { sku: 'BEA-ETH-BLO-250', name: 'Cà phê hạt Ethiopia Bloom', variant: 'Túi 250g • Mức rang vừa', price: 220000, opening_stock: 15 },
  { sku: 'TOTE-CAN-NAT-OS', name: 'Túi Canvas Eco Merchant', variant: 'Trắng Ngà • Kích thước lớn', price: 150000, opening_stock: 8 }
];

export const MOCK_COFFEE_MENU: CoffeeMenuItem[] = [
  { id: 1, name: 'Iced Latte Signature', price: 55000 },
  { id: 2, name: 'Cà phê Sữa Đá Sài Gòn', price: 35000 },
  { id: 3, name: 'Americano Đá', price: 40000 },
  { id: 4, name: 'Cappuccino Nóng', price: 50000 },
  { id: 5, name: 'Cold Brew Muối Biển', price: 58000 },
  { id: 6, name: 'Oat Milk Espresso Latte', price: 65000 },
  { id: 7, name: 'Matcha Latte Latte Băng Kính', price: 60000 },
  { id: 8, name: 'Trà Trái Cây Nhiệt Đới', price: 45000 },
  { id: 9, name: 'Croissant Hạnh Nhân', price: 45000 }
];

let localMockOrders: Order[] = [
  {
    order_id: 'DH260725131000',
    customer_name: 'Nguyễn Văn Anh',
    customer_phone: '0901234567',
    customer_email: 'vananh@gmail.com',
    order_date: new Date(Date.now() - 3600000 * 2).toISOString(),
    payment_method: 'Cash',
    need_invoice: false,
    status: 'Active',
    created_by: 'mock-staff-uid',
    total_amount: 530000,
    items_count: 2
  },
  {
    order_id: 'DH260725110500',
    customer_name: 'Trần Thị Bình',
    customer_phone: '0918765432',
    customer_email: 'binhtran@gmail.com',
    order_date: new Date(Date.now() - 3600000 * 5).toISOString(),
    payment_method: 'Bank transfer',
    need_invoice: true,
    status: 'Active',
    created_by: 'mock-staff-uid',
    total_amount: 840000,
    items_count: 3
  },
  {
    order_id: 'DH260725091500',
    customer_name: 'Lê Hoàng Long',
    customer_phone: '0982334455',
    customer_email: null,
    order_date: new Date(Date.now() - 3600000 * 8).toISOString(),
    payment_method: 'POS',
    need_invoice: false,
    status: 'Cancelled',
    created_by: 'mock-staff-uid',
    total_amount: 310000,
    items_count: 1
  }
];

let localMockOrderItems: Record<string, OrderItem[]> = {
  'DH260725131000': [
    { id: 1, order_id: 'DH260725131000', item_type: 'merch', item_code: 'TSH-OVR-BLK-L', qty: 1, unit_price: 280000, discount_percent: 0, line_total: 280000 },
    { id: 2, order_id: 'DH260725131000', item_type: 'cafe', item_code: 'Ly Sứ Ceramic Signature', qty: 1, unit_price: 250000, discount_percent: 0, line_total: 250000 }
  ],
  'DH260725110500': [
    { id: 3, order_id: 'DH260725110500', item_type: 'merch', item_code: 'HOO-SGC-GRN-M', qty: 1, unit_price: 450000, discount_percent: 10, line_total: 405000 },
    { id: 4, order_id: 'DH260725110500', item_type: 'cafe', item_code: 'Iced Latte Signature', qty: 2, unit_price: 55000, discount_percent: 0, line_total: 110000 },
    { id: 5, order_id: 'DH260725110500', item_type: 'merch', item_code: 'BOT-MER-GLS-500', qty: 1, unit_price: 320000, discount_percent: 0, line_total: 325000 }
  ],
  'DH260725091500': []
};

// ==========================================
// DATA ACCESS LAYER
// ==========================================

/** Fetch products from `products` table */
export async function fetchProducts(): Promise<Product[]> {
  const client = getSupabaseClient();
  if (!client) return MOCK_PRODUCTS;

  try {
    const { data, error } = await client.from('products').select('*').order('name');
    if (error || !data || data.length === 0) {
      console.warn('Supabase fetchProducts returned no data or error:', error);
      return MOCK_PRODUCTS;
    }
    return data as Product[];
  } catch (err) {
    console.error('fetchProducts error:', err);
    return MOCK_PRODUCTS;
  }
}

/** Fetch coffee menu from `coffee_menu` table */
export async function fetchCoffeeMenu(): Promise<CoffeeMenuItem[]> {
  const client = getSupabaseClient();
  if (!client) return MOCK_COFFEE_MENU;

  try {
    const { data, error } = await client.from('coffee_menu').select('*').order('name');
    if (error || !data || data.length === 0) {
      console.warn('Supabase fetchCoffeeMenu returned no data or error:', error);
      return MOCK_COFFEE_MENU;
    }
    return data as CoffeeMenuItem[];
  } catch (err) {
    console.error('fetchCoffeeMenu error:', err);
    return MOCK_COFFEE_MENU;
  }
}

/** Fetch product stock from view `product_stock` */
export async function fetchProductStock(): Promise<ProductStock[]> {
  const client = getSupabaseClient();
  if (!client) {
    // Calculate stock dynamically from local mock data
    return MOCK_PRODUCTS.map(p => {
      let sold = 0;
      Object.values(localMockOrderItems).forEach(items => {
        items.forEach(it => {
          if (it.item_type === 'merch' && it.item_code === p.sku) {
            sold += Number(it.qty || 0);
          }
        });
      });
      return {
        sku: p.sku,
        name: p.name,
        variant: p.variant,
        price: p.price,
        opening_stock: p.opening_stock,
        sold,
        current_stock: p.opening_stock - sold
      };
    });
  }

  try {
    const { data, error } = await client.from('product_stock').select('*').order('name');
    if (error || !data) {
      console.warn('Supabase fetchProductStock error, falling back to client calc:', error);
      const products = await fetchProducts();
      return products.map(p => ({
        sku: p.sku,
        name: p.name,
        variant: p.variant,
        price: p.price,
        opening_stock: p.opening_stock,
        sold: 0,
        current_stock: p.opening_stock
      }));
    }
    return data as ProductStock[];
  } catch (err) {
    console.error('fetchProductStock error:', err);
    return [];
  }
}

/** Check if order_id exists in `orders` table */
export async function checkOrderIdExists(orderId: string): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) {
    return localMockOrders.some(o => o.order_id === orderId);
  }

  try {
    const { data, error } = await client
      .from('orders')
      .select('order_id')
      .eq('order_id', orderId)
      .limit(1);

    if (error) {
      console.error('Error checking order id:', error);
      return false;
    }
    return (data && data.length > 0);
  } catch (err) {
    return false;
  }
}

/** Fetch recent 20 orders sorted newest first */
export async function fetchRecentOrders(): Promise<Order[]> {
  const client = getSupabaseClient();
  if (!client) {
    return [...localMockOrders].sort((a, b) => new Date(b.order_date).getTime() - new Date(a.order_date).getTime());
  }

  try {
    const { data: ordersData, error: ordersErr } = await client
      .from('orders')
      .select('*')
      .order('order_date', { ascending: false })
      .limit(20);

    if (ordersErr || !ordersData) {
      console.error('fetchRecentOrders error:', ordersErr);
      return localMockOrders;
    }

    // Fetch items to calculate total_amount per order
    const orderIds = ordersData.map(o => o.order_id);
    let totalsMap: Record<string, { total: number; count: number }> = {};

    if (orderIds.length > 0) {
      const { data: itemsData } = await client
        .from('order_items')
        .select('order_id, line_total, qty')
        .in('order_id', orderIds);

      if (itemsData) {
        itemsData.forEach(item => {
          if (!totalsMap[item.order_id]) {
            totalsMap[item.order_id] = { total: 0, count: 0 };
          }
          totalsMap[item.order_id].total += Number(item.line_total || 0);
          totalsMap[item.order_id].count += Number(item.qty || 0);
        });
      }
    }

    return ordersData.map(o => ({
      ...o,
      total_amount: totalsMap[o.order_id]?.total || 0,
      items_count: totalsMap[o.order_id]?.count || 0
    })) as Order[];
  } catch (err) {
    console.error('fetchRecentOrders error:', err);
    return localMockOrders;
  }
}

/** Fetch full order details including order_items */
export async function fetchOrderDetails(orderId: string): Promise<{ order: Order; items: OrderItem[] } | null> {
  const client = getSupabaseClient();
  if (!client) {
    const foundOrder = localMockOrders.find(o => o.order_id === orderId);
    if (!foundOrder) return null;
    const items = localMockOrderItems[orderId] || [];
    return { order: foundOrder, items };
  }

  try {
    const { data: orderData, error: orderErr } = await client
      .from('orders')
      .select('*')
      .eq('order_id', orderId)
      .single();

    if (orderErr || !orderData) return null;

    const { data: itemsData, error: itemsErr } = await client
      .from('order_items')
      .select('*')
      .eq('order_id', orderId);

    if (itemsErr) console.error('Error fetching order items:', itemsErr);

    return {
      order: orderData as Order,
      items: (itemsData || []) as OrderItem[]
    };
  } catch (err) {
    console.error('fetchOrderDetails error:', err);
    return null;
  }
}

/** Create a new order with items */
export async function createOrder(
  order: Omit<Order, 'order_date'>,
  items: Omit<OrderItem, 'id' | 'line_total'>[]
): Promise<{ success: boolean; message?: string }> {
  const client = getSupabaseClient();

  if (!client) {
    // Local mock insert
    const newOrder: Order = {
      ...order,
      order_date: new Date().toISOString(),
      status: 'Active',
      total_amount: items.reduce((acc, it) => acc + (it.qty * it.unit_price * (1 - it.discount_percent / 100)), 0),
      items_count: items.reduce((acc, it) => acc + it.qty, 0)
    };
    localMockOrders.unshift(newOrder);
    localMockOrderItems[order.order_id] = items.map((it, idx) => ({
      id: Date.now() + idx,
      ...it,
      line_total: it.qty * it.unit_price * (1 - it.discount_percent / 100)
    }));
    return { success: true };
  }

  try {
    // 1. Insert order
    const { error: orderErr } = await client.from('orders').insert({
      order_id: order.order_id,
      customer_name: order.customer_name || null,
      customer_phone: order.customer_phone || null,
      customer_email: order.customer_email || null,
      payment_method: order.payment_method,
      need_invoice: order.need_invoice,
      status: 'Active',
      created_by: order.created_by || null
    });

    if (orderErr) {
      console.error('Error inserting order:', orderErr);
      return { success: false, message: `Lỗi tạo đơn: ${orderErr.message}` };
    }

    // 2. Insert order items (NOTE: line_total is generated column in Postgres, so omit it!)
    if (items.length > 0) {
      const dbItems = items.map(it => ({
        order_id: order.order_id,
        item_type: it.item_type,
        item_code: it.item_code,
        qty: it.qty,
        unit_price: it.unit_price,
        discount_percent: it.discount_percent
      }));

      const { error: itemsErr } = await client.from('order_items').insert(dbItems);

      if (itemsErr) {
        console.error('Error inserting order_items:', itemsErr);
        return { success: false, message: `Lỗi ghi dòng hàng: ${itemsErr.message}` };
      }
    }

    return { success: true };
  } catch (err: any) {
    console.error('createOrder exception:', err);
    return { success: false, message: err?.message || 'Có lỗi xảy ra khi tạo đơn' };
  }
}

/** Save edits to an existing order */
export async function updateOrder(
  orderId: string,
  orderData: Partial<Order>,
  items: Omit<OrderItem, 'id' | 'line_total'>[]
): Promise<{ success: boolean; message?: string }> {
  const client = getSupabaseClient();

  if (!client) {
    const idx = localMockOrders.findIndex(o => o.order_id === orderId);
    if (idx !== -1) {
      localMockOrders[idx] = {
        ...localMockOrders[idx],
        ...orderData,
        status: 'Active',
        total_amount: items.reduce((acc, it) => acc + (it.qty * it.unit_price * (1 - it.discount_percent / 100)), 0),
        items_count: items.reduce((acc, it) => acc + it.qty, 0)
      };
      localMockOrderItems[orderId] = items.map((it, i) => ({
        id: Date.now() + i,
        ...it,
        line_total: it.qty * it.unit_price * (1 - it.discount_percent / 100)
      }));
    }
    return { success: true };
  }

  try {
    // 1. Delete old order_items
    const { error: delErr } = await client.from('order_items').delete().eq('order_id', orderId);

    if (delErr) {
      console.error('Error deleting old order items:', delErr);
      return { success: false, message: `Lỗi xoá dòng hàng cũ: ${delErr.message}` };
    }

    // 2. Re-insert new order_items
    if (items.length > 0) {
      const dbItems = items.map(it => ({
        order_id: orderId,
        item_type: it.item_type,
        item_code: it.item_code,
        qty: it.qty,
        unit_price: it.unit_price,
        discount_percent: it.discount_percent
      }));

      const { error: insErr } = await client.from('order_items').insert(dbItems);
      if (insErr) {
        console.error('Error re-inserting order_items:', insErr);
        return { success: false, message: `Lỗi cập nhật dòng hàng: ${insErr.message}` };
      }
    }

    // 3. Update orders table details and set status = 'Active'
    const { error: updateErr } = await client
      .from('orders')
      .update({
        customer_name: orderData.customer_name || null,
        customer_phone: orderData.customer_phone || null,
        customer_email: orderData.customer_email || null,
        payment_method: orderData.payment_method,
        need_invoice: orderData.need_invoice,
        status: 'Active'
      })
      .eq('order_id', orderId);

    if (updateErr) {
      console.error('Error updating order:', updateErr);
      return { success: false, message: `Lỗi cập nhật đơn hàng: ${updateErr.message}` };
    }

    return { success: true };
  } catch (err: any) {
    console.error('updateOrder error:', err);
    return { success: false, message: err?.message || 'Có lỗi xảy ra khi sửa đơn' };
  }
}

/** Cancel an order: delete order_items, set order status to 'Cancelled' */
export async function cancelOrder(orderId: string): Promise<{ success: boolean; message?: string }> {
  const client = getSupabaseClient();

  if (!client) {
    const idx = localMockOrders.findIndex(o => o.order_id === orderId);
    if (idx !== -1) {
      localMockOrders[idx].status = 'Cancelled';
      localMockOrderItems[orderId] = [];
    }
    return { success: true };
  }

  try {
    // 1. Delete order_items
    const { error: delErr } = await client.from('order_items').delete().eq('order_id', orderId);
    if (delErr) {
      console.error('Error deleting order_items on cancel:', delErr);
      return { success: false, message: `Lỗi xoá chi tiết đơn hàng: ${delErr.message}` };
    }

    // 2. Set status = 'Cancelled' in orders
    const { error: updateErr } = await client
      .from('orders')
      .update({ status: 'Cancelled' })
      .eq('order_id', orderId);

    if (updateErr) {
      console.error('Error setting order status to Cancelled:', updateErr);
      return { success: false, message: `Lỗi đổi trạng thái huỷ: ${updateErr.message}` };
    }

    return { success: true };
  } catch (err: any) {
    console.error('cancelOrder exception:', err);
    return { success: false, message: err?.message || 'Có lỗi xảy ra khi huỷ đơn' };
  }
}
