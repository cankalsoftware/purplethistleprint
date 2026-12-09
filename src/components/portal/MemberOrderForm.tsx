"use client";

import { useMemo, useState } from "react";
import {
  CreditCard,
  FileCheck2,
  Loader2,
  Truck,
  UploadCloud,
} from "lucide-react";
import { createOrderAction } from "@/app/account/actions";
import { CALL_FOR_UPDATE_LABEL, DELIVERY_METHODS } from "@/lib/cms/defaults";
import {
  calculateOrderPricing,
  MAX_UPLOAD_FILES,
} from "@/lib/orders/constants";
import type {
  DeliveryMethod,
  PaymentMethod,
  Product,
  ProductOption,
} from "@/types/domain";

interface MemberOrderFormProps {
  products: Product[];
  initialProductSlug?: string;
  initialPaymentMethod?: PaymentMethod;
  initialDeliveryMethod?: DeliveryMethod;
}

function getDefaultSelectionsForProduct(
  product: Product
): Record<string, string> {
  const groups = new Map<string, ProductOption[]>();
  for (const option of product.options ?? []) {
    const list = groups.get(option.option_group) ?? [];
    list.push(option);
    groups.set(option.option_group, list);
  }
  const map: Record<string, string> = {};
  for (const [group, opts] of groups.entries()) {
    const defaultOpt = opts.find((o) => o.is_default) ?? opts[0];
    if (defaultOpt) {
      map[group] = defaultOpt.value;
    }
  }
  return map;
}

export function MemberOrderForm({
  products,
  initialProductSlug,
  initialPaymentMethod = "PAY_ON_PROOF_APPROVAL",
  initialDeliveryMethod = "GLASGOW_COLLECTION",
}: MemberOrderFormProps) {
  const initialProduct =
    products.find((p) => p.slug === initialProductSlug) ?? products[0];

  const [selectedSlug, setSelectedSlug] = useState(initialProduct?.slug ?? "");
  const [selections, setSelections] = useState<Record<string, string>>(() =>
    initialProduct ? getDefaultSelectionsForProduct(initialProduct) : {}
  );
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(
    initialDeliveryMethod
  );
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>(initialPaymentMethod);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeProduct =
    products.find((p) => p.slug === selectedSlug) ?? products[0];

  const groupedOptions = useMemo(() => {
    const groups = new Map<string, ProductOption[]>();
    for (const option of activeProduct?.options ?? []) {
      const list = groups.get(option.option_group) ?? [];
      list.push(option);
      groups.set(option.option_group, list);
    }
    return Array.from(groups.entries());
  }, [activeProduct]);

  const pricing = useMemo(() => {
    if (!activeProduct) {
      return {
        subtotalPence: 0,
        deliveryPence: 0,
        totalPence: 0,
        normalizedSelections: {},
        quantityCount: 1,
      };
    }
    return calculateOrderPricing(activeProduct, selections, deliveryMethod);
  }, [activeProduct, selections, deliveryMethod]);

  function handleProductChange(nextSlug: string) {
    setSelectedSlug(nextSlug);
    const nextProduct = products.find((p) => p.slug === nextSlug);
    if (nextProduct) {
      setSelections(getDefaultSelectionsForProduct(nextProduct));
    }
  }

  return (
    <form
      action={createOrderAction}
      onSubmit={() => setIsSubmitting(true)}
      className="grid gap-8 lg:grid-cols-12"
    >
      <input
        type="hidden"
        name="selectedOptionsJson"
        value={JSON.stringify(selections)}
      />

      <div className="space-y-6 lg:col-span-8">
        {/* 1. Stationery Format & Options */}
        <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-5">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-thistle-950">
              1. Stationery Format & Specifications
            </h2>
            <p className="text-sm text-stone">
              Select the funeral stationery product, quantity, and card finish.
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="productSlug"
              className="block text-sm font-medium text-ink"
            >
              Stationery Product
            </label>
            <select
              id="productSlug"
              name="productSlug"
              value={selectedSlug}
              onChange={(e) => handleProductChange(e.target.value)}
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
            >
              {products.map((product) => (
                <option key={product.slug} value={product.slug}>
                  {product.name} — {CALL_FOR_UPDATE_LABEL}
                </option>
              ))}
            </select>
          </div>

          {groupedOptions.map(([group, opts]) => (
            <div key={group} className="space-y-2">
              <p className="text-sm font-medium text-ink">{group}</p>
              <div className="grid gap-2.5 sm:grid-cols-2">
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
                      className={`flex items-center justify-between rounded-xl border p-3 text-left text-sm transition-colors ${
                        selected
                          ? "border-thistle-900 bg-thistle-50 font-semibold text-thistle-950 ring-1 ring-thistle-900"
                          : "border-thistle-900/15 bg-parchment/40 text-ink hover:bg-thistle-50/50"
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="text-xs text-thistle-700">
                        {selected ? "Selected" : "Select"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        {/* 2. Service Details & Wording */}
        <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-thistle-950">
              2. Service Details & Wording
            </h2>
            <p className="text-sm text-stone">
              Provide the loved one&apos;s name, service date, and any hymns,
              readings, or cover notes. You can still refine everything during
              proofing.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="deceasedName"
                className="block text-sm font-medium text-ink"
              >
                Name of Loved One (for front cover / heading) *
              </label>
              <input
                id="deceasedName"
                name="deceasedName"
                type="text"
                required
                placeholder="e.g. In Loving Memory of Alistair MacLeod"
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="serviceDate"
                className="block text-sm font-medium text-ink"
              >
                Service Date (optional)
              </label>
              <input
                id="serviceDate"
                name="serviceDate"
                type="date"
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="serviceVenue"
                className="block text-sm font-medium text-ink"
              >
                Crematorium, Church or Venue (optional)
              </label>
              <input
                id="serviceVenue"
                name="serviceVenue"
                type="text"
                placeholder="e.g. Clydebank Crematorium"
                className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="customWording"
              className="block text-sm font-medium text-ink"
            >
              Order of Service Wording, Hymns & Readings
            </label>
            <textarea
              id="customWording"
              name="customWording"
              rows={5}
              placeholder="Paste hymns, readings, tributes, or upload a Word/PDF document below..."
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="customerNotes"
              className="block text-sm font-medium text-ink"
            >
              Design or Photo Notes (optional)
            </label>
            <textarea
              id="customerNotes"
              name="customerNotes"
              rows={2}
              placeholder="e.g. Please crop the portrait gently or use a subtle purple thistle motif."
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-thistle-700 focus:ring-2 focus:ring-thistle-700/20"
            />
          </div>
        </section>

        {/* 3. Photos & Artwork Upload */}
        <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-thistle-950">
              3. Upload Photographs & Documents
            </h2>
            <p className="text-sm text-stone">
              Upload up to {MAX_UPLOAD_FILES} files (JPEG, PNG, WebP, or PDF,
              max 10 MB each). Stored privately for your family and our Glasgow
              design desk only.
            </p>
          </div>

          <label
            htmlFor="files"
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-thistle-900/20 bg-parchment/40 px-4 py-7 text-center transition-colors hover:border-thistle-700 hover:bg-thistle-50/40"
          >
            <UploadCloud className="h-8 w-8 text-thistle-700" />
            <span className="mt-2 text-sm font-semibold text-thistle-950">
              Choose family photos or wording PDFs
            </span>
            <span className="mt-1 text-xs text-stone">
              Optional — you can also send files via order messages afterwards
            </span>
            <input
              id="files"
              name="files"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => {
                const list = Array.from(e.target.files ?? []).slice(
                  0,
                  MAX_UPLOAD_FILES
                );
                setSelectedFiles(list);
              }}
              className="sr-only"
            />
          </label>

          {selectedFiles.length > 0 ? (
            <ul className="space-y-1.5 text-xs text-ink">
              {selectedFiles.map((file, idx) => (
                <li
                  key={`${file.name}-${idx}`}
                  className="flex items-center justify-between rounded-lg bg-thistle-50 px-3 py-2"
                >
                  <span className="font-medium">{file.name}</span>
                  <span className="text-stone">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        {/* 4. Collection / Delivery & Payment */}
        <section className="rounded-2xl border border-thistle-900/10 bg-white p-6 space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-thistle-950">
            4. Delivery & Payment Option
          </h2>

          <input type="hidden" name="deliveryMethod" value={deliveryMethod} />
          <input type="hidden" name="paymentMethod" value={paymentMethod} />

          <div className="space-y-2.5">
            <p className="text-sm font-medium text-ink">
              Collection or Delivery
            </p>
            {DELIVERY_METHODS.map((option) => {
              const selected = deliveryMethod === option.method;
              return (
                <button
                  key={option.method}
                  type="button"
                  onClick={() => setDeliveryMethod(option.method)}
                  className={`flex w-full items-start justify-between gap-4 rounded-xl border p-3.5 text-left transition-colors ${
                    selected
                      ? "border-thistle-900 bg-thistle-50 ring-1 ring-thistle-900"
                      : "border-thistle-900/15 bg-parchment/40 hover:bg-thistle-50/50"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-thistle-700" />
                    <div>
                      <p className="text-sm font-semibold text-thistle-950">
                        {option.label}
                      </p>
                      <p className="text-xs text-stone">{option.description}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-thistle-900">
                    {selected ? "Selected" : CALL_FOR_UPDATE_LABEL}
                  </span>
                </button>
              );
            })}
          </div>

          {deliveryMethod !== "GLASGOW_COLLECTION" ? (
            <div className="grid gap-4 rounded-xl border border-thistle-900/10 bg-parchment/40 p-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="addressLine1"
                  className="block text-xs font-semibold text-ink"
                >
                  Delivery Street / Funeral Parlour Address *
                </label>
                <input
                  id="addressLine1"
                  name="addressLine1"
                  type="text"
                  required
                  placeholder="Street address or funeral director branch"
                  className="w-full rounded-xl border border-thistle-900/20 bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="city"
                  className="block text-xs font-semibold text-ink"
                >
                  Town / City
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  defaultValue="Glasgow"
                  className="w-full rounded-xl border border-thistle-900/20 bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="postcode"
                  className="block text-xs font-semibold text-ink"
                >
                  Postcode *
                </label>
                <input
                  id="postcode"
                  name="postcode"
                  type="text"
                  required
                  placeholder="G61 ..."
                  className="w-full rounded-xl border border-thistle-900/20 bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-thistle-700"
                />
              </div>
            </div>
          ) : null}

          <div className="space-y-2.5">
            <p className="text-sm font-medium text-ink">
              Payment & Quote Preference
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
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
                <p className="mt-1 text-xs text-stone">
                  Submit order without paying today; confirm pricing & settle
                  once your PDF proof is approved.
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
                <p className="mt-1 text-xs text-stone">
                  Complete online card checkout when ready; free digital
                  proofing still applies.
                </p>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Summary & Submit Sidebar */}
      <aside className="lg:col-span-4">
        <div className="sticky top-8 rounded-2xl border border-thistle-900/15 bg-white p-6 shadow-sm space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-thistle-700">
              Order Summary
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-thistle-950">
              {activeProduct?.name}
            </h2>
          </div>

          <dl className="space-y-2.5 border-y border-thistle-900/10 py-4 text-sm">
            {Object.entries(pricing.normalizedSelections).map(
              ([group, label]) => (
                <div
                  key={group}
                  className="flex items-center justify-between gap-3 text-stone"
                >
                  <dt>{group}</dt>
                  <dd className="font-medium text-ink">{label}</dd>
                </div>
              )
            )}
            <div className="flex items-center justify-between text-stone">
              <dt>Collection / Delivery</dt>
              <dd className="font-medium text-ink">
                {DELIVERY_METHODS.find((d) => d.method === deliveryMethod)
                  ?.label ?? "Glasgow Studio Collection"}
              </dd>
            </div>
          </dl>

          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-stone">Pricing</span>
            <span className="font-serif text-2xl font-bold text-thistle-950">
              {CALL_FOR_UPDATE_LABEL}
            </span>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-thistle-900/15 bg-parchment/60 p-3.5 text-xs leading-relaxed text-ink">
            <input
              id="acceptArtworkConsent"
              name="acceptArtworkConsent"
              type="checkbox"
              required
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-thistle-900/30 text-thistle-900 focus:ring-thistle-700"
            />
            <span>
              I confirm I hold copyright or family permission for all uploaded
              photographs and wording under our{" "}
              <a
                href="/legal/artwork-and-copyright"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-thistle-900 underline"
              >
                Artwork Policy
              </a>
              , understand files are held for{" "}
              <a
                href="/legal/data-retention"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-thistle-900 underline"
              >
                6 months
              </a>{" "}
              (or until erased by me), and accept the{" "}
              <a
                href="/legal/terms"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-thistle-900 underline"
              >
                bespoke proof-approval terms
              </a>
              .
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-thistle-900 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-thistle-950 disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting Order...
              </>
            ) : paymentMethod === "STRIPE_UPFRONT" ? (
              "Submit Order & Continue to Checkout"
            ) : (
              "Submit Order & Request Proof"
            )}
          </button>

          <p className="text-xs leading-relaxed text-stone">
            Our Glasgow print team checks every detail and uploads a PDF proof
            here for your review before any printing begins.
          </p>
        </div>
      </aside>
    </form>
  );
}
