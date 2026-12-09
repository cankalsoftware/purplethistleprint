export const LEGAL_POLICY_VERSION = "2026-12-v1";
export const LEGAL_LAST_UPDATED = "9 December 2026";

export const LEGAL_TRADER_DETAILS = {
  tradingName: "Purple Thistle Print",
  legalStatus: "Sole Trader",
  jurisdiction: "Scotland (United Kingdom)",
  location: "Bearsden & Greater Glasgow, Scotland",
  email: "sales@purplethistleprint.com",
  phone: "07770 677150",
  telephoneHref: "tel:+447770677150",
  website: "https://purplethistleprint.com",
  operationalRetention: "6 months",
  complianceProofRetention: "12 months",
} as const;

export type LegalDocumentSlug =
  | "terms"
  | "privacy"
  | "cookies"
  | "acceptable-use"
  | "artwork-and-copyright"
  | "returns-and-refunds"
  | "data-retention";

export interface LegalSectionBlock {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface LegalDocument {
  slug: LegalDocumentSlug;
  title: string;
  shortTitle: string;
  description: string;
  summary: string;
  legalFramework: string;
  sections: LegalSectionBlock[];
}

export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    slug: "terms",
    title: "Terms & Conditions of Sale",
    shortTitle: "Terms & Conditions",
    description:
      "Commercial terms governing bespoke funeral stationery quotations, digital PDF proof approval, printing, collection, and UK delivery.",
    summary:
      "Covers bespoke funeral stationery quoting ('Call for update'), proof sign-off responsibility, Consumer Contracts Regulations exemptions for personalised print, turnaround times, and Scots Law jurisdiction.",
    legalFramework:
      "Scots Law · Consumer Rights Act 2015 · Consumer Contracts Regulations 2013",
    sections: [
      {
        heading: "1. Who We Are & How These Terms Apply",
        paragraphs: [
          "These Terms & Conditions of Sale apply to all printing, design, typesetting, and finishing services supplied by Purple Thistle Print (operating as a Sole Trader based in Bearsden, Glasgow, Scotland, trading at purplethistleprint.com).",
          "By requesting a quote, creating a Member Account, uploading family photographs or wording, approving a digital PDF proof, or placing a print order with us, you agree to be bound by these Terms together with our Artwork, Photographs & Copyright Policy and Privacy Policy.",
        ],
      },
      {
        heading: "2. Bespoke Funeral Stationery Quotations & Contract Formation",
        paragraphs: [
          "All funeral and memorial stationery is typeset and printed individually to order. Product pages display bespoke guidance and invite customers to 'Call for update' (07770 677150) or email sales@purplethistleprint.com so current paper stock, finishing, quantity, and express delivery pricing can be confirmed clearly before production.",
          "Submitting an order request or wording in the Member Portal constitutes an offer to purchase stationery. A binding contract is formed when we confirm your quotation/acceptance or once you approve your digital PDF proof for print.",
        ],
        bullets: [
          "Pay on Proof Approval: Many families and funeral directors choose to have artwork prepared first and settle confirmed fees once completely happy with the PDF proof.",
          "Upfront Card Checkout: Where enabled, Stripe GBP card payments are processed securely in Pounds Sterling (£).",
        ],
      },
      {
        heading: "3. Digital PDF Proofing & Customer Sign-Off Responsibility",
        paragraphs: [
          "Every custom order includes complimentary digital PDF proofing prior to printing. Because funeral orders of service carry deeply personal names, dates, hymns, poems, and photographs, we ask you to check every page carefully before clicking 'Approve Proof' (or replying in writing).",
        ],
        bullets: [
          "Please verify all spellings, dates of birth and passing, venue details, service times, verse wording, and photo crops on your proof.",
          "Our studio is not liable for typographical, spelling, or factual errors that remained unchanged in your final approved PDF proof.",
          "If you spot a mistake before pressing approve, request a revision free of charge in your Member Portal or by calling 07770 677150.",
        ],
      },
      {
        heading: "4. Print Colour, Paper Stock & Bespoke Exemptions",
        paragraphs: [
          "Backlit phone and laptop monitors (RGB) naturally display brighter colours than ink printed onto tactile silk, uncoated, or hammered paper stocks (CMYK). Slight variations in tone, trim within +/- 1.5 mm, and photographic warmth are normal characteristics of commercial digital and litho printing.",
          "Under Regulation 28(1)(b) of the Consumer Contracts (Information, Cancellation and Additional Charges) Regulations 2013, the standard 14-day distance-selling right to cancel does not apply to goods made to the consumer's specifications or clearly personalised — which includes printed funeral stationery once proof approval has triggered print production. Your statutory rights under the Consumer Rights Act 2015 for faulty or misprinted goods remain unaffected.",
        ],
      },
      {
        heading: "5. Turnaround, Local Collection & Delivery",
        paragraphs: [
          "Following formal proof approval, standard orders are completed within 24 hours (48 hours for bound Condolence Books), with same-day urgent Bearsden and Greater Glasgow studio production available by arrangement on 07770 677150.",
          "We take utmost care to meet service dates and crematorium deadlines, including hand-delivery across Glasgow, Bearsden, Milngavie, and Clydebank or tracked UK courier services. However, we are not liable for delays caused by third-party couriers, severe weather, power outages, or late customer proof approvals.",
        ],
      },
      {
        heading: "6. Liability & Governing Law",
        paragraphs: [
          "Nothing in these Terms limits or excludes our liability for death or personal injury caused by negligence, fraud, or any liability that cannot lawfully be excluded under UK law. Subject to that, our aggregate liability in connection with any order is limited to reprinting the affected stationery urgently or refunding the price paid for that order.",
          "These Terms are governed by Scots Law and subject to the jurisdiction of the Scottish courts, without depriving consumers resident elsewhere in the UK or EEA of mandatory local consumer protections.",
        ],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy Policy (UK & EU GDPR)",
    shortTitle: "Privacy Policy",
    description:
      "How Purple Thistle Print collects, protects, retains for 6 months, and permanently erases personal data, communications, and family photographs.",
    summary:
      "Explains Sole Trader Data Controller responsibilities, lawful bases, strict 6-month operational data retention, 12-month erasure/consent confirmation logs, international transfer safeguards, and self-service deletion rights.",
    legalFramework:
      "UK GDPR · Data Protection Act 2018 · EU GDPR (International Families)",
    sections: [
      {
        heading: "1. Data Controller Details",
        paragraphs: [
          "Purple Thistle Print is operated as a Sole Trader business based in Bearsden, Glasgow, Scotland, United Kingdom ('we', 'us', 'our'). Because we trade as an individual sole trader, there is no UK Companies House registration number.",
          "For all privacy questions, Data Subject Access Requests, or assistance erasing an account, contact us at sales@purplethistleprint.com or call 07770 677150.",
        ],
      },
      {
        heading: "2. Personal Data & Memorial Materials We Collect",
        paragraphs: [
          "We collect only the information reasonably required to prepare dignified memorial stationery, coordinate proofs, and communicate with families and funeral directors:",
        ],
        bullets: [
          "Account & Contact Details: Full name, email address, optional telephone number, funeral director company name (if trade), and delivery address.",
          "Memorial & Order Content: Name of the deceased, service date and venue, orders of service wording, hymns, readings, tributes, and family photographs uploaded to your order.",
          "Proofs & Studio Messages: Typeset digital PDF proofs, revision notes, and messages exchanged with our studio team.",
          "GDPR Consent & Security Metadata: Timestamped consent checkboxes ticked during registration, photo upload, or cookie selection, plus minimal security audit logs.",
        ],
      },
      {
        heading: "3. Lawful Bases Under UK & EU GDPR",
        table: {
          headers: ["Purpose", "Lawful Basis (GDPR Art. 6)", "Details"],
          rows: [
            [
              "Creating your account & printing ordered stationery",
              "Performance of a Contract (Art. 6(1)(b))",
              "Necessary to typeset proofs, print, deliver, and manage orders.",
            ],
            [
              "Processing family photographs, tributes & registration communications",
              "Explicit Consent (Art. 6(1)(a))",
              "Captured via un-ticked approval checkboxes on registration and order/photo upload; withdrawable anytime.",
            ],
            [
              "Retaining 12-month consent & erasure confirmation receipts",
              "Legal Obligation & Accountability (Art. 6(1)(c) & Art. 5(2))",
              "Demonstrates valid consent and proves timely completion of self-service erasure requests.",
            ],
            [
              "Optional Google Analytics (GA4) or experience cookies",
              "Explicit Consent (PECR & Art. 6(1)(a))",
              "Blocked by default until you select Accept All or enable Optional Analytics in Cookie Settings; IP anonymised and ad personalisation disabled.",
            ],
            [
              "Google Search & Google Search Console diagnostics",
              "Legitimate Interests (Art. 6(1)(f))",
              "Aggregate search indexing, crawl health, and anonymised query/click counts only — zero individual visitor tracking.",
            ],
          ],
        },
        paragraphs: [
          "Photographs and sensitive family tributes are never used for AI training, portfolio displays, social media marketing, or third-party resale.",
        ],
      },
      {
        heading: "4. Strict 6-Month Operational Retention & 12-Month Compliance Proof",
        paragraphs: [
          "We keep your registration profile, order details, uploaded photographs, wording, PDF proofs, and messages for a maximum of 6 months from order completion or last account activity, so families can request small extra keepsake reprints during bereavement without holding sensitive files indefinitely.",
          "In addition, you may delete your entire account and all uploaded files immediately at any time inside My Account -> Privacy & Data (/account/privacy), confirmed via a single-use link sent to your email address.",
          "When you register, upload artwork, update cookie preferences, or complete an email-confirmed account deletion, we retain a minimal compliance confirmation record (reference code, policy version, timestamp, SHA-256 email hash, and masked email) in our database for up to 12 months as legal proof under GDPR Article 5(2) and Article 7(1). Zero uploaded photographs, wording, or proofs remain once erased.",
        ],
      },
      {
        heading: "5. Trusted Infrastructure Providers, Google Services & International Transfers",
        paragraphs: [
          "We never sell personal data. To run purplethistleprint.com securely we rely on vetted infrastructure processors: Supabase (database, authentication, and private encrypted Storage buckets for order-uploads and order-proofs), Vercel (application hosting), Stripe (GBP card checkout when selected), and our configured SMTP email provider (transactional and GDPR confirmation emails).",
          "Google Analytics 4 (GA4) — Public Storefront Only (Consent-Gated): When configured and strictly only after you actively accept Optional Analytics in our Cookie Banner, public pages may load Google Analytics 4 (provided by Google Ireland Limited / Google LLC) using IP anonymisation and with Google Signals and advertising personalisation switched off. GA4 never loads on private Member, Admin, or Super Admin portal pages (/account, /admin, /super-admin), and uploaded photographs or funeral wording are never shared with Google.",
          "Google Search & Search Console: We use Google Search Console to verify domain ownership of purplethistleprint.com, submit public sitemaps, and monitor aggregate search impressions, click performance, and crawl health. Search Console reports aggregate statistics only and does not track individual customers or access password-protected portals.",
          "Where any processor (including Supabase, Vercel, Stripe, or Google LLC) processes encrypted data outside the UK or EEA, transfers are protected by the UK International Data Transfer Addendum (IDTA), EU Standard Contractual Clauses (SCCs), and/or UK-US Data Bridge adequacy safeguards.",
        ],
      },
      {
        heading: "6. Your UK & International Data Protection Rights",
        paragraphs: [
          "Under UK GDPR (and EU GDPR where ordering from the EEA), you have the right to: access a copy of your data (available instantly via JSON download in /account/privacy), rectify inaccurate details, request immediate self-service erasure confirmed by email, restrict or object to processing, withdraw consent, and complain to the UK supervisory authority — the Information Commissioner's Office (ico.org.uk) — or your local EEA authority.",
        ],
      },
    ],
  },
  {
    slug: "cookies",
    title: "Cookie & Similar Technologies Policy",
    shortTitle: "Cookie Policy",
    description:
      "Details of strictly necessary authentication/consent cookies and optional cookies under UK PECR and GDPR.",
    summary:
      "Transparent breakdown of cookies used by Purple Thistle Print, default blocking of non-essential cookies, and one-click withdrawal via Cookie Settings.",
    legalFramework:
      "Privacy and Electronic Communications Regulations (PECR) · UK GDPR",
    sections: [
      {
        heading: "1. What Cookies Are Used on Purple Thistle Print",
        paragraphs: [
          "Cookies are small text files placed on your browser when you visit a website. Under UK PECR regulations, strictly necessary cookies required to keep you signed in securely or remember your cookie choice do not require prior opt-in consent, whereas any optional analytics or non-essential cookies must remain switched off unless you explicitly agree.",
        ],
        table: {
          headers: ["Cookie Name / Category", "Purpose", "Classification", "Duration"],
          rows: [
            [
              "sb-*-auth-token (Supabase Auth)",
              "Maintains authenticated Member, Admin, or Super Admin sessions and protects portals against CSRF.",
              "Strictly Necessary (Always On)",
              "Session / Refresh window",
            ],
            [
              "ptp_cookie_consent",
              "Stores your cookie banner choices and policy version so we do not re-prompt on every page.",
              "Strictly Necessary (Always On)",
              "12 months",
            ],
            [
              "Google Analytics 4 (_ga, _ga_*)",
              "Pseudonymised public page-visit counts and bereavement guide engagement metrics with IP anonymisation enabled and ad personalisation disabled. Never loaded on /account, /admin, or /super-admin portals.",
              "Optional Analytics (Blocked Unless Opted In)",
              "Up to 13 months if consented (configurable via Google Analytics); zero GA cookies placed if rejected",
            ],
            [
              "Optional Experience Preferences",
              "Remembers gentle browsing preferences on public pages.",
              "Optional Functional (Blocked Unless Opted In)",
              "Up to 12 months if enabled",
            ],
          ],
        },
      },
      {
        heading: "2. Managing or Withdrawing Cookie Consent",
        paragraphs: [
          "On your first visit, our cookie banner offers equal-prominence choices to Accept All, Reject Non-Essential, or Manage Preferences. Google Analytics 4 (_ga / _ga_*) scripts are blocked completely until you opt into Optional Analytics.",
          "You can change your mind or withdraw consent at any moment by clicking 'Cookie Settings' in the website footer, clearing cookies inside your browser settings, or installing the Google Analytics Opt-out Browser Add-on. Blocking strictly necessary Supabase authentication cookies will prevent signing into the Member Order & Proof Portal (/account).",
        ],
      },
    ],
  },
  {
    slug: "acceptable-use",
    title: "Website Terms of Use & Acceptable Use Policy",
    shortTitle: "Acceptable Use",
    description:
      "Rules governing fair, lawful, and respectful use of purplethistleprint.com and its Member, Admin, and Super Admin portals.",
    summary:
      "Sets out portal security rules, prohibited uploads, intellectual property protections for site layouts, and service availability notes.",
    legalFramework: "Computer Misuse Act 1990 · UK E-Commerce Regulations",
    sections: [
      {
        heading: "1. Permitted Use & Portal Security",
        paragraphs: [
          "You may browse public catalogue pages, bereavement guides, and legal resources for personal family or legitimate funeral-director trade purposes. If you create a Member Account, you must provide accurate details and keep your login password confidential.",
        ],
      },
      {
        heading: "2. Prohibited Conduct & Content",
        paragraphs: [
          "You agree not to misuse purplethistleprint.com or upload material that breaches UK or international law:",
        ],
        bullets: [
          "No unlawful, defamatory, hateful, obscene, or harassing wording or imagery.",
          "No automated scraping, credential stuffing, vulnerability scanning without written permission, or attempts to bypass portal authentication or Storage bucket access controls.",
          "No uploading of executable scripts, malware, or corrupted files disguised as PDFs or photographs.",
        ],
      },
      {
        heading: "3. Website Intellectual Property",
        paragraphs: [
          "All website branding, Purple Thistle Print logo artwork, layout templates, bereavement guides, and software remain the property of Purple Thistle Print (and platform maintainers where applicable). Customers retain full ownership of their uploaded family photographs and custom tributes.",
        ],
      },
    ],
  },
  {
    slug: "artwork-and-copyright",
    title: "Artwork, Photographs & Copyright Policy",
    shortTitle: "Artwork & Copyright",
    description:
      "Print-only copyright licence, customer warranty for uploaded family photographs, hymns and poems, and automatic 6-month purge.",
    summary:
      "Confirms you retain rights to your photographs, we hold a strictly limited print-only licence, we inspect low-resolution images carefully, and files are purged after 6 months.",
    legalFramework:
      "Copyright, Designs and Patents Act 1988 · UK GDPR Art. 6(1)(a)",
    sections: [
      {
        heading: "1. Customer Permission & Copyright Warranty",
        paragraphs: [
          "By uploading photographs, portraits, crests, poems, or musical/hymn text and ticking the upload approval checkbox, you confirm that you own the copyright or hold permission from the photographer, family, or rightsholder to print them for private funeral and memorial distribution.",
          "Where a hymn or contemporary poem carries a third-party copyright notice (such as CCLI or publisher permissions), families or churches remain responsible for any applicable reproduction permission.",
        ],
      },
      {
        heading: "2. Strict Print-Only Licence (Never Reused for Marketing)",
        paragraphs: [
          "You grant Purple Thistle Print a strictly limited, non-exclusive, revocable licence solely to retouch, crop, typeset, generate a digital PDF proof, print, and deliver your commissioned stationery.",
          "We never publish family photographs, names, or funeral wording on our website, social media pages, or advertising unless a family explicitly gives separate, written permission.",
        ],
      },
      {
        heading: "3. Image Quality Inspection & 6-Month Automatic Removal",
        paragraphs: [
          "We understand many cherished family photographs are older prints scanned at home or sent via messaging apps. We inspect every upload before layout and warn you if enlargement might look soft.",
          "All uploaded photographs (`order-uploads`) and generated proofs (`order-proofs`) are stored in private encrypted buckets for no longer than 6 months, or deleted immediately upon your email-confirmed erasure request.",
        ],
      },
    ],
  },
  {
    slug: "returns-and-refunds",
    title: "Cancellations, Proofs & Returns Policy",
    shortTitle: "Returns & Refunds",
    description:
      "Clear rules on editing or cancelling prior to proof approval, personalised print exemptions, and urgent reprints for defective print.",
    summary:
      "Free revisions before approval, statutory bespoke exemption once printed, and immediate free reprint or refund guarantee if Purple Thistle Print makes an error or items arrive damaged.",
    legalFramework:
      "Consumer Rights Act 2015 · Consumer Contracts Regulations 2013 Reg. 28(1)(b)",
    sections: [
      {
        heading: "1. Cancelling or Editing Before Proof Approval",
        paragraphs: [
          "Until you confirm your final digital PDF proof for print production, you may request wording changes, swap photographs, adjust quantities, or cancel your order completely free of charge (and any upfront payment taken will be refunded in full within 3–5 working days).",
        ],
      },
      {
        heading: "2. Once Approved for Print (Bespoke Personalised Goods)",
        paragraphs: [
          "Because every funeral Order of Service, memorial card, bookmark, and tribute board is custom-printed for an individual service, once you approve the proof and printing starts, orders cannot be cancelled or returned for change of mind (Consumer Contracts Regulations 2013, Regulation 28(1)(b)).",
        ],
      },
      {
        heading: "3. Faulty Print, Finishing Errors or Transit Damage",
        paragraphs: [
          "If your stationery arrives with a printing defect, wrong paper weight, trimming error caused by our studio, missing copies, or courier damage, contact us urgently on 07770 677150 or sales@purplethistleprint.com with a quick photograph.",
          "We will prioritise an immediate express reprint (and same-day local courier/collection in time for the service wherever humanly possible) or provide a full refund in accordance with the Consumer Rights Act 2015.",
        ],
      },
    ],
  },
  {
    slug: "data-retention",
    title: "Data Retention & Self-Service Erasure Schedule",
    shortTitle: "Data Retention",
    description:
      "Exact UK GDPR retention schedule: 6-month operational window, immediate email-confirmed self-service erasure, and 12-month proof logs.",
    summary:
      "Outlines the 6-month lifecycle for photos, wording, proofs, and Member accounts, how email-confirmed erasure works, and why minimal erasure/consent proofs stay for 12 months.",
    legalFramework: "UK GDPR Art. 5(1)(e), Art. 5(2), Art. 7(1) & Art. 17",
    sections: [
      {
        heading: "1. Standard Retention & Deletion Schedule",
        table: {
          headers: ["Data Category", "Retention Window", "What Happens at Expiry or Erasure"],
          rows: [
            [
              "Uploaded family photographs, PDFs & memorial wording",
              "6 months maximum",
              "Permanently removed from encrypted Storage buckets and order records; erased immediately upon user confirmation.",
            ],
            [
              "Typeset PDF proofs & studio messages",
              "6 months maximum",
              "Permanently deleted from Storage and database tables.",
            ],
            [
              "Member profile & account credentials",
              "6 months inactive (or on demand)",
              "Auth user, profile row, and active orders permanently deleted once confirmed via email link.",
            ],
            [
              "GDPR Consent Receipts & Deletion Confirmation Records",
              "Up to 12 months",
              "Minimal cryptographic receipt (reference code, SHA-256 email hash, masked email, policy version, timestamps — zero photos/wording) kept for regulatory proof, then purged automatically.",
            ],
            [
              "Google Analytics 4 (GA4) pseudonymised storefront telemetry",
              "Only when Optional Analytics consented",
              "Aggregate statistical usage metrics held only if analytics cookies are accepted; independent of private portal uploads, which are never sent to Google.",
            ],
            [
              "Google Search Console aggregate indexing & search query metrics",
              "Aggregate search console window",
              "Contains non-personal aggregate impression/click counts for public search discovery only.",
            ],
            [
              "Financial / Stripe payment invoices (where applicable)",
              "Statutory UK tax retention",
              "Where a paid GBP invoice exists, minimal accounting transaction IDs required by HMRC may remain separated from all personal photos and funeral wording (GDPR Art. 17(3)(b)).",
            ],
          ],
        },
        paragraphs: [],
      },
      {
        heading: "2. How Self-Service Email-Confirmed Erasure Works",
        paragraphs: [
          "Any Member can export a copy of their data or trigger full permanent deletion at any time from My Account -> Privacy & Data (/account/privacy):",
        ],
        bullets: [
          "1. Submit your email inside Privacy & Data to verify intent.",
          "2. Open the single-use confirmation link sent from our studio email (valid for 24 hours) and click 'Confirm Permanent Deletion'.",
          "3. All order records, uploaded family photos, PDF proofs, studio messages, and your Supabase login account are deleted immediately.",
          "4. You receive a final email receipt with your Erasure Reference Code; only that minimal confirmation proof remains stored for 12 months so both you and UK regulators have verifiable evidence that erasure occurred.",
        ],
      },
    ],
  },
];

export const LEGAL_DOCUMENTS_BY_SLUG: Record<LegalDocumentSlug, LegalDocument> =
  Object.fromEntries(LEGAL_DOCUMENTS.map((doc) => [doc.slug, doc])) as Record<
    LegalDocumentSlug,
    LegalDocument
  >;

export function getLegalDocumentBySlug(slug: string): LegalDocument | null {
  return (
    LEGAL_DOCUMENTS.find((doc) => doc.slug === slug) ?? null
  );
}
