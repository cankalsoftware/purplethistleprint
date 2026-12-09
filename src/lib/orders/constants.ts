import { DELIVERY_METHODS } from "@/lib/cms/defaults";
import type {
  DeliveryMethod,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductOption,
  ProofStatus,
} from "@/types/domain";

export const MAX_UPLOAD_FILES = 5;
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB per file

export const ALLOWED_UPLOAD_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const ORDER_STATUS_STEPS: ReadonlyArray<{
  status: OrderStatus;
  label: string;
  description: string;
}> = [
  {
    status: "RECEIVED",
    label: "Order Received",
    description: "Your stationery request and uploads are logged with our Glasgow desk.",
  },
  {
    status: "DESIGNING",
    label: "Typesetting & Design",
    description: "Our studio is arranging wording, hymns, and portrait layout.",
  },
  {
    status: "PROOF_READY",
    label: "PDF Proof Ready",
    description: "Review your digital PDF proof below and approve or request edits.",
  },
  {
    status: "APPROVED",
    label: "Proof Approved",
    description: "Sign-off confirmed and queued for priority print production.",
  },
  {
    status: "PRINTING",
    label: "Printing & Finishing",
    description: "Printing on calibrated presses with creasing, folding, or binding.",
  },
  {
    status: "READY_FOR_COLLECTION",
    label: "Ready / Dispatched",
    description: "Ready for Glasgow studio collection or local hand-delivery.",
  },
  {
    status: "DISPATCHED",
    label: "Out for Delivery",
    description: "Courier or local Glasgow delivery is on its way.",
  },
  {
    status: "COMPLETED",
    label: "Completed",
    description: "Order collected or delivered safely.",
  },
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  RECEIVED: "Order Received",
  DESIGNING: "Designing",
  PROOF_READY: "Proof Ready",
  APPROVED: "Proof Approved",
  PRINTING: "Printing",
  READY_FOR_COLLECTION: "Ready for Collection",
  DISPATCHED: "Dispatched",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const ORDER_STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  RECEIVED: "bg-thistle-100 text-thistle-900",
  DESIGNING: "bg-amber-100 text-amber-900",
  PROOF_READY: "bg-memorial-gold/20 text-thistle-950 ring-1 ring-memorial-gold/40",
  APPROVED: "bg-emerald-100 text-emerald-900",
  PRINTING: "bg-thistle-700 text-white",
  READY_FOR_COLLECTION: "bg-emerald-100 text-emerald-900",
  DISPATCHED: "bg-emerald-100 text-emerald-900",
  COMPLETED: "bg-emerald-900 text-white",
  CANCELLED: "bg-red-100 text-red-900",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  PAY_ON_PROOF_APPROVAL: "Request Proof / Pay on Approval",
  STRIPE_UPFRONT: "Pay Online by Card (Stripe GBP)",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Payment Pending",
  AWAITING_APPROVAL: "Pay on Proof Approval",
  PAID: "Paid (GBP)",
  REFUNDED: "Refunded",
};

export const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, string> = {
  GLASGOW_COLLECTION: "Glasgow Studio Collection",
  GLASGOW_LOCAL_DELIVERY: "Glasgow Local Delivery",
  UK_COURIER: "Tracked UK Courier",
};

export const PROOF_STATUS_LABELS: Record<ProofStatus, string> = {
  PENDING_REVIEW: "Awaiting Your Review",
  APPROVED: "Approved for Print",
  REVISION_REQUESTED: "Revisions Requested",
};

export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `PTP-${y}${m}${d}-${rand}`;
}

export interface CalculatedOrderPricing {
  subtotalPence: number;
  deliveryPence: number;
  totalPence: number;
  normalizedSelections: Record<string, string>;
  quantityCount: number;
}

/**
 * Computes server-authoritative GBP pricing from product base price,
 * valid option_group selections, and delivery fee.
 */
export function calculateOrderPricing(
  product: Product,
  selectedOptionValues: Record<string, string>,
  deliveryMethod: DeliveryMethod
): CalculatedOrderPricing {
  const groups = new Map<string, ProductOption[]>();
  for (const option of product.options ?? []) {
    const list = groups.get(option.option_group) ?? [];
    list.push(option);
    groups.set(option.option_group, list);
  }

  let optionsDeltaPence = 0;
  const normalizedSelections: Record<string, string> = {};
  let quantityCount = 1;

  for (const [group, opts] of groups.entries()) {
    const requestedValue = selectedOptionValues[group];
    const matched =
      opts.find((o) => o.value === requestedValue) ??
      opts.find((o) => o.is_default) ??
      opts[0];

    if (matched) {
      optionsDeltaPence += matched.price_delta_pence;
      normalizedSelections[group] = matched.label;
      if (group.toLowerCase() === "quantity") {
        const parsedQty = Number.parseInt(matched.value, 10);
        if (Number.isFinite(parsedQty) && parsedQty > 0) {
          quantityCount = parsedQty;
        }
      }
    }
  }

  const deliveryInfo =
    DELIVERY_METHODS.find((d) => d.method === deliveryMethod) ??
    DELIVERY_METHODS[0];

  const subtotalPence = Math.max(0, product.base_price_pence + optionsDeltaPence);
  const deliveryPence = deliveryInfo.price_pence;
  const totalPence = subtotalPence + deliveryPence;

  return {
    subtotalPence,
    deliveryPence,
    totalPence,
    normalizedSelections,
    quantityCount,
  };
}
