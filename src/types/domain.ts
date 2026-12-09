export type UserRole = "MEMBER" | "ADMIN" | "SUPER_ADMIN";

export type OrderStatus =
  | "RECEIVED"
  | "DESIGNING"
  | "PROOF_READY"
  | "APPROVED"
  | "PRINTING"
  | "READY_FOR_COLLECTION"
  | "DISPATCHED"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentMethod = "STRIPE_UPFRONT" | "PAY_ON_PROOF_APPROVAL";
export type PaymentStatus = "PENDING" | "AWAITING_APPROVAL" | "PAID" | "REFUNDED";
export type DeliveryMethod =
  | "GLASGOW_COLLECTION"
  | "GLASGOW_LOCAL_DELIVERY"
  | "UK_COURIER";
export type ProofStatus = "PENDING_REVIEW" | "APPROVED" | "REVISION_REQUESTED";

export type SupportTicketCategory =
  | "DESIGN_CHANGE"
  | "FRONTEND_ISSUE"
  | "BACKEND_ISSUE"
  | "FEATURE_REQUEST";
export type SupportTicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type SupportTicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

export type SiteSectionKey =
  | "announcement"
  | "hero"
  | "trust_strip"
  | "featured_products"
  | "how_it_works"
  | "glasgow_service"
  | "testimonials"
  | "faq"
  | "admin_portal_card"
  | "footer";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  company_name: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface SiteSection {
  section_key: SiteSectionKey | string;
  page_slug: string;
  title: string;
  heading: string;
  subheading: string;
  body_json: Record<string, unknown>;
  cta_label: string | null;
  cta_href: string | null;
  secondary_cta_label: string | null;
  secondary_cta_href: string | null;
  media_urls: string[];
  sort_order: number;
  is_visible: boolean;
  updated_at?: string;
}

export interface ProductOption {
  id: string;
  product_id: string;
  option_group: string;
  label: string;
  value: string;
  price_delta_pence: number;
  is_default: boolean;
  sort_order: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  short_description: string;
  description: string;
  base_price_pence: number;
  turnaround_hours: number;
  badge: string | null;
  image_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  options?: ProductOption[];
}
