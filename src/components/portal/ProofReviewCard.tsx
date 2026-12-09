import { CheckCircle2, ExternalLink, FileText, RotateCcw } from "lucide-react";
import { reviewProofAction } from "@/app/account/actions";
import { PROOF_STATUS_LABELS } from "@/lib/orders/constants";
import type { OrderProof } from "@/types/domain";

interface ProofReviewCardProps {
  orderId: string;
  proof: OrderProof;
}

export function ProofReviewCard({ orderId, proof }: ProofReviewCardProps) {
  const isPending = proof.status === "PENDING_REVIEW";
  const isApproved = proof.status === "APPROVED";

  return (
    <div className="rounded-2xl border border-thistle-900/15 bg-white p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <FileText className="h-5 w-5 text-thistle-700" />
          <div>
            <h3 className="font-serif text-xl font-semibold text-thistle-950">
              Digital Proof Version {proof.version_number}
            </h3>
            <p className="text-xs text-stone">
              Uploaded {new Date(proof.created_at).toLocaleString("en-GB")}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            isApproved
              ? "bg-emerald-100 text-emerald-900"
              : isPending
                ? "bg-memorial-gold/20 text-thistle-950"
                : "bg-amber-100 text-amber-900"
          }`}
        >
          {PROOF_STATUS_LABELS[proof.status]}
        </span>
      </div>

      {proof.notes ? (
        <p className="rounded-xl bg-parchment p-3.5 text-sm text-ink">
          <span className="font-semibold text-thistle-950">Studio Note: </span>
          {proof.notes}
        </p>
      ) : null}

      {proof.signed_url ? (
        <div>
          <a
            href={proof.signed_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-thistle-900/20 bg-thistle-50 px-4 py-2.5 text-xs font-semibold text-thistle-950 hover:bg-thistle-100"
          >
            <ExternalLink className="h-4 w-4 text-thistle-700" />
            Open / Download Proof PDF (v{proof.version_number})
          </a>
        </div>
      ) : (
        <p className="text-xs text-stone">
          Proof file link is temporarily unavailable — please refresh the page.
        </p>
      )}

      {proof.member_feedback ? (
        <p className="rounded-xl border border-thistle-900/10 bg-parchment/50 p-3.5 text-sm text-stone">
          <span className="font-semibold text-thistle-950">Your Feedback: </span>
          {proof.member_feedback}
        </p>
      ) : null}

      {isPending ? (
        <div className="grid gap-4 border-t border-thistle-900/10 pt-4 md:grid-cols-2">
          <form action={reviewProofAction} className="space-y-3">
            <input type="hidden" name="orderId" value={orderId} />
            <input type="hidden" name="proofId" value={proof.id} />
            <input type="hidden" name="decision" value="APPROVED" />
            <input
              type="text"
              name="memberFeedback"
              placeholder="Optional approval note (e.g. All names & dates checked)"
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3 py-2 text-xs text-ink outline-none focus:border-thistle-700"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4" />
              Approve Proof for Printing
            </button>
          </form>

          <form action={reviewProofAction} className="space-y-3">
            <input type="hidden" name="orderId" value={orderId} />
            <input type="hidden" name="proofId" value={proof.id} />
            <input type="hidden" name="decision" value="REVISION_REQUESTED" />
            <input
              type="text"
              name="memberFeedback"
              required
              placeholder="Describe wording, photo, or layout changes needed *"
              className="w-full rounded-xl border border-thistle-900/20 bg-parchment/50 px-3 py-2 text-xs text-ink outline-none focus:border-thistle-700"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
            >
              <RotateCcw className="h-4 w-4" />
              Request Proof Revisions
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
