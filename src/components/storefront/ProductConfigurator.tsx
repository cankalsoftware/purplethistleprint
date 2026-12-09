"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  PhoneCall,
  Truck,
} from "lucide-react";
import { CALL_FOR_UPDATE_LABEL, DELIVERY_METHODS } from "@/lib/cms/defaults";
import type {
  DeliveryMethod,
  PaymentMethod,
  Product,
  ProductOption,
} from "@/types/domain";

interface ProductConfiguratorProps {
  product: Product;
}

export function ProductConfigurator({ product }: ProductConfiguratorProps) {
  const groupedOptions = useMemo(() => {
    const groups = new Map<string, ProductOption[]>();
    for (const option of product.options ?? []) {
      const list = groups.get(option.option_group) ?? [];
      list.push(option);
      groups.set(option.option_group, list);
    }
    return Array.from(groups.entries());
  }, [product.options]);

  const initialSelections = useMemo(() => {
    const map: Record<string, string> = {};
    for (const [group, opts] of groupedOptions) {
      const defaultOpt = opts.find((o) => o.is_default) ?? opts[0];
      if (defaultOpt) {
        map[group] = defaultOpt.value;
      }
    }
    return map;
  }, [groupedOptions]);

  const [selections, setSelections] =
    useState<Record<string, string>>(initialSelections);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    "PAY_ON_PROOF_APPROVAL"
  );
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>("GLASGOW_COLLECTION");

  const selectedOptionObjects = useMemo(() => {
    const list: ProductOption[] = [];
    for (const [group, opts] of groupedOptions) {
      const chosenValue = selections[group];
      const match = opts.find((o) => o.value === chosenValue) ?? opts[0];
      if (match) {
        list.push(match);
      }
    }
    return list;
  }, [groupedOptions, selections]);

  const deliveryInfo =
    DELIVERY_METHODS.find((d) => d.method === deliveryMethod) ??
    DELIVERY_METHODS[0];

  const encodedSelections = selectedOptionObjects
    .map((opt) => `${opt.option_group}: ${opt.label}`)
    .join(" · ");

  const portalQuery = new URLSearchParams({
    product: product.slug,
    payment: paymentMethod,
    delivery: deliveryMethod,
    ...(encodedSelections ? { opts: encodedSelections } : {}),
  }).toString();

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        {groupedOptions.map(([group, opts]) => (
          <fieldset
            key={group}
            className="rounded-2xl border border-thistle-900/10 bg-white p-6"
          >
            <legend className="px-1 font-serif text-xl font-semibold text-thistle-950">
              {group}
            </legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {opts.map((opt) => {
                const selected = selections[group] === opt.value;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setSelections((prev) => ({
                        ...prev,
                        [group]: opt.value,
                      }))
                    }
                    className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition-colors ${
                      selected
                        ? "border-thistle-900 bg-thistle-50 text-thistle-950 ring-1 ring-thistle-900"
                        : "border-thistle-900/15 bg-parchment/40 text-ink hover:bg-thistle-50/50"
                    }`}
                  >
                    <span className="text-sm font-medium">{opt.label}</span>
                    <span className="text-xs font-semibold text-thistle-700">
                      {selected ? "Selected" : "Select"}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}

        {/* Delivery Method */}
        <fieldset className="rounded-2xl border border-thistle-900/10 bg-white p-6">
          <legend className="px-1 font-serif text-xl font-semibold text-thistle-950">
            Collection or Delivery (Bearsden, Glasgow & UK)
          </legend>
          <div className="mt-3 space-y-3">
            {DELIVERY_METHODS.map((option) => {
              const selected = deliveryMethod === option.method;
              return (
                <button
                  key={option.method}
                  type="button"
                  onClick={() => setDeliveryMethod(option.method)}
                  className={`flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? "border-thistle-900 bg-thistle-50 ring-1 ring-thistle-900"
                      : "border-thistle-900/15 bg-parchment/40 hover:bg-thistle-50/50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-thistle-700" />
                    <div>
                      <p className="text-sm font-semibold text-thistle-950">
                        {option.label}
                      </p>
                      <p className="mt-0.5 text-xs text-stone">
                        {option.description}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-thistle-900">
                    {selected ? "Selected" : CALL_FOR_UPDATE_LABEL}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Payment Preference */}
        <fieldset className="rounded-2xl border border-thistle-900/10 bg-white p-6">
          <legend className="px-1 font-serif text-xl font-semibold text-thistle-950">
            Payment & Quote Preference
          </legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPaymentMethod("PAY_ON_PROOF_APPROVAL")}
              className={`rounded-xl border p-4 text-left transition-colors ${
                paymentMethod === "PAY_ON_PROOF_APPROVAL"
                  ? "border-thistle-900 bg-thistle-50 ring-1 ring-thistle-900"
                  : "border-thistle-900/15 bg-parchment/40 hover:bg-thistle-50/50"
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-thistle-950">
                <FileCheck2 className="h-4 w-4 text-thistle-700" />
                Request Proof / Quote Update
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-stone">
                Review your digital PDF proof and confirm current pricing before
                we print.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod("STRIPE_UPFRONT")}
              className={`rounded-xl border p-4 text-left transition-colors ${
                paymentMethod === "STRIPE_UPFRONT"
                  ? "border-thistle-900 bg-thistle-50 ring-1 ring-thistle-900"
                  : "border-thistle-900/15 bg-parchment/40 hover:bg-thistle-50/50"
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-thistle-950">
                <CreditCard className="h-4 w-4 text-thistle-700" />
                Arrange Card Payment
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-stone">
                Proceed to online card settlement once confirmed in your client
                portal.
              </p>
            </button>
          </div>
        </fieldset>
      </div>

      {/* Summary Sidebar */}
      <aside className="lg:col-span-5">
        <div className="sticky top-28 rounded-2xl border border-thistle-900/15 bg-white p-7 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-thistle-700">
            Selected Specification
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-thistle-950">
            {product.name}
          </h2>

          <dl className="mt-5 space-y-3 border-y border-thistle-900/10 py-4 text-sm">
            {selectedOptionObjects.map((opt) => (
              <div
                key={opt.id}
                className="flex items-center justify-between gap-4 text-stone"
              >
                <dt>{opt.option_group}</dt>
                <dd className="font-medium text-ink">{opt.label}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between text-stone">
              <dt>Delivery</dt>
              <dd className="font-medium text-ink">{deliveryInfo.label}</dd>
            </div>
          </dl>

          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-sm font-medium text-stone">Pricing</span>
            <span className="font-serif text-2xl font-bold text-thistle-950">
              {CALL_FOR_UPDATE_LABEL}
            </span>
          </div>

          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-stone">
            <PhoneCall className="h-3.5 w-3.5 text-thistle-700" />
            <span>
              Call our studio desk or email{" "}
              <a
                href="mailto:sales@purplethistleprint.com"
                className="font-semibold text-thistle-900 hover:underline"
              >
                sales@purplethistleprint.com
              </a>{" "}
              for current rates.
            </span>
          </p>

          <div className="mt-6 space-y-3">
            <Link
              href={`/account?${portalQuery}`}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-thistle-900 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-thistle-950"
            >
              <span>Continue to Request Quote & Proof</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <p className="flex items-start gap-2 rounded-xl bg-thistle-50 p-3.5 text-xs leading-relaxed text-thistle-950">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-thistle-700" />
              <span>
                No print run begins until you have reviewed and approved your
                digital PDF proof.
              </span>
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
