export type OrderStatus = 'new' | 'preparing' | 'delivered' | 'cancelled';

export interface MenuItem {
  id: string;
  name: string;
  name_fa: string | null;
  description: string | null;
  description_fa: string | null;
  price: number;
  image_url: string | null;
  category: string;
  stock: number;
  featured: boolean;
  active: boolean;
  created_at: string;
}

export interface Order {
  id: string;
  customer_name: string;
  phone: string;
  address: string;
  notes: string | null;
  status: OrderStatus;
  total: number;
  whatsapp_sent: boolean;
  created_at: string;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string;
  item_name: string;
  item_price: number;
  quantity: number;
  created_at: string;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface CheckoutForm {
  name: string;
  phone: string;
  address: string;
  notes: string;
}

export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  todayOrders: number;
  todayRevenue: number;
  newOrders: number;
  preparingOrders: number;
  vipCustomers: number;
  repeatCustomers: number;
}

export interface AdminSessionUser {
  id: string;
  email: string;
  phone: string | null;
}
