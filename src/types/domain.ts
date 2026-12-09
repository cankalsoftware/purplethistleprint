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

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content_md: string;
  meta_title: string | null;
  meta_description: string | null;
  is_published: boolean;
  updated_at?: string;
}

export interface CmsPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content_md: string;
  cover_image_url: string | null;
  is_published: boolean;
  published_at: string | null;
  updated_at?: string;
}

export interface DeliveryOptionInfo {
  method: DeliveryMethod;
  label: string;
  description: string;
  price_pence: number;
}

export interface SocialLink {
  platform: string;
  label: string;
  url: string;
}

export interface Order {
  id: string;
  order_number: string;
  member_id: string;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  delivery_method: DeliveryMethod;
  subtotal_pence: number;
  delivery_pence: number;
  total_pence: number;
  stripe_session_id: string | null;
  deceased_name: string | null;
  service_date: string | null;
  service_venue: string | null;
  delivery_address: Record<string, string> | null;
  customer_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  selected_options: Record<string, string>;
  unit_price_pence: number;
  line_total_pence: number;
  uploaded_asset_paths: string[];
  custom_wording: string | null;
  created_at: string;
}

export interface OrderProof {
  id: string;
  order_id: string;
  version_number: number;
  file_path: string;
  notes: string | null;
  status: ProofStatus;
  member_feedback: string | null;
  uploaded_by: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
  signed_url?: string | null;
}

export interface OrderMessage {
  id: string;
  order_id: string;
  sender_id: string;
  body: string;
  attachment_paths: string[];
  is_read: boolean;
  created_at: string;
  sender_name?: string | null;
  sender_role?: UserRole;
}

export interface SignedUploadFile {
  path: string;
  name: string;
  signedUrl: string | null;
}

export interface OrderWithDetails extends Order {
  items: OrderItem[];
  proofs: OrderProof[];
  messages: OrderMessage[];
  signed_uploads: SignedUploadFile[];
}

export interface SupportTicket {
  id: string;
  ticket_number: string;
  created_by: string;
  assigned_to: string | null;
  subject: string;
  description: string;
  category: SupportTicketCategory;
  priority: SupportTicketPriority;
  status: SupportTicketStatus;
  page_reference: string | null;
  screenshot_paths: string[];
  created_at: string;
  updated_at: string;
}

export interface TicketMessage {
  id: string;
  ticket_id: string;
  sender_id: string;
  body: string;
  attachment_paths: string[];
  created_at: string;
  sender_name?: string | null;
  sender_role?: UserRole;
}

export interface AuditLogEntry {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  actor_name?: string | null;
  actor_email?: string | null;
}
