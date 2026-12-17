/** The records the Aksum Atelier admin works with. Replace the data adapters to use your API. */

export type Collection = "Coffee" | "Textiles" | "Jewelry" | "Leather" | "Home";

export interface Product {
  id: string;
  sku: string;
  name: string;
  collection: Collection;
  /** Price in birr. */
  price: number;
  stock: number;
  /** Units at which the product counts as low on stock. */
  reorderPoint: number;
  soldLast30Days: number;
  rating: number;
  status: "active" | "draft" | "archived";
  /** Hue of the product's swatch, standing in for a photo. */
  hue: number;
}

export type CustomerSegment = "VIP" | "Loyal" | "New" | "At risk";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  segment: CustomerSegment;
  orders: number;
  /** Lifetime spend in birr. */
  lifetimeValue: number;
  joinedAt: string;
  lastOrderAt: string | null;
  marketingOptIn: boolean;
}

export const orderStatuses = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "refunded",
  "cancelled",
] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export const salesChannels = [
  "Online store",
  "Bole boutique",
  "Piassa boutique",
  "Instagram",
  "Wholesale",
] as const;
export type SalesChannel = (typeof salesChannels)[number];

export const paymentMethods = ["telebirr", "CBE Birr", "Card", "Bank transfer", "Cash"] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

export interface OrderLine {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  city: string;
  placedAt: string;
  channel: SalesChannel;
  payment: PaymentMethod;
  status: OrderStatus;
  lines: OrderLine[];
  /** Items count, for sorting and display. */
  items: number;
  subtotal: number;
  shipping: number;
  total: number;
  note?: string;
}

export type TeamRole = "Owner" | "Admin" | "Manager" | "Fulfillment" | "Support" | "Analyst";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  location: string;
  status: "active" | "invited" | "suspended";
  online: boolean;
  lastActiveAt: string;
  twoFactor: boolean;
}

export interface ActivityEvent {
  id: string;
  actor: string;
  action: string;
  target: string;
  href?: string;
  at: string;
  tone: "neutral" | "success" | "warning" | "info" | "destructive";
}

export interface Dataset {
  now: Date;
  products: Product[];
  customers: Customer[];
  orders: Order[];
  team: TeamMember[];
  activity: ActivityEvent[];
}
