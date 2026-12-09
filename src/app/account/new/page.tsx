import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { MemberOrderForm } from "@/components/portal/MemberOrderForm";
import { requireRole } from "@/lib/auth/rbac";
import { getAllProductsWithOptions } from "@/lib/cms/queries";
import type { DeliveryMethod, PaymentMethod } from "@/types/domain";

interface NewOrderPageProps {
  searchParams: Promise<{
    product?: string;
    payment?: string;
    delivery?: string;
    error?: string;
  }>;
}

function parsePaymentMethod(value?: string): PaymentMethod {
  return value === "STRIPE_UPFRONT"
    ? "STRIPE_UPFRONT"
    : "PAY_ON_PROOF_APPROVAL";
}

function parseDeliveryMethod(value?: string): DeliveryMethod {
  if (
    value === "GLASGOW_LOCAL_DELIVERY" ||
    value === "UK_COURIER" ||
    value === "GLASGOW_COLLECTION"
  ) {
    return value;
  }
  return "GLASGOW_COLLECTION";
}

export default async function NewOrderPage({ searchParams }: NewOrderPageProps) {
  const [, params, { products }] = await Promise.all([
    requireRole("MEMBER", "/account/new"),
    searchParams,
    getAllProductsWithOptions(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-thistle-900 hover:text-thistle-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Orders
        </Link>
      </div>

      {params.error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{params.error}</span>
        </div>
      ) : null}

      <MemberOrderForm
        products={products}
        initialProductSlug={params.product}
        initialPaymentMethod={parsePaymentMethod(params.payment)}
        initialDeliveryMethod={parseDeliveryMethod(params.delivery)}
      />
    </div>
  );
}
