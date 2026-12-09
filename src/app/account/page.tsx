import Link from "next/link";
import { FileCheck2, MessageSquare, PackageCheck, PlusCircle } from "lucide-react";

export default function AccountPage() {
  const cards = [
    {
      id: "orders",
      title: "Active Print Orders",
      description:
        "Track every stage from Received → Designing → Proof Ready → Printing → Glasgow Collection / Courier.",
      icon: PackageCheck,
      status: "Phase 3 Module Ready",
    },
    {
      id: "proofs",
      title: "PDF Proof Approvals",
      description:
        "Inspect digital proofs uploaded by Purple Thistle Print, request edits, or approve for print.",
      icon: FileCheck2,
      status: "Phase 3 Module Ready",
    },
    {
      id: "messages",
      title: "Message Print Studio",
      description:
        "Direct threaded communication with our Glasgow studio for photo restoration and urgent updates.",
      icon: MessageSquare,
      status: "Phase 3 Module Ready",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-thistle-900/10 bg-white p-6">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-thistle-950">
            Start a Funeral Stationery Order
          </h2>
          <p className="mt-1 text-sm text-stone">
            Choose Stripe upfront payment in GBP (£) or Request Proof / Pay on Approval.
          </p>
        </div>
        <Link
          href="/#products"
          className="inline-flex items-center gap-2 rounded-xl bg-thistle-900 px-5 py-3 text-sm font-semibold text-white hover:bg-thistle-950"
        >
          <PlusCircle className="h-4 w-4" />
          Browse Stationery Catalogue
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <section
              key={card.id}
              id={card.id}
              className="rounded-2xl border border-thistle-900/10 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <Icon className="h-6 w-6 text-thistle-700" />
                <span className="rounded-full bg-thistle-100 px-2.5 py-0.5 text-xs font-semibold text-thistle-900">
                  {card.status}
                </span>
              </div>
              <h3 className="mt-4 font-serif text-xl font-semibold text-thistle-950">
                {card.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone">
                {card.description}
              </p>
            </section>
          );
        })}
      </div>
    </div>
  );
}
