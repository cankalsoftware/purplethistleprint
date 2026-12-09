import type { Product, SiteSection } from "@/types/domain";

export const DEFAULT_SITE_SECTIONS: Record<string, SiteSection> = {
  announcement: {
    section_key: "announcement",
    page_slug: "home",
    title: "Announcement Bar",
    heading: "Compassionate 24-Hour Funeral Stationery Printing in Glasgow",
    subheading:
      "Free digital PDF proof before we print · Local collection in Glasgow or express courier delivery",
    body_json: {
      badge: "Glasgow Specialist Print",
      phone: "0141 000 0000",
      email: "orders@purplethistleprint.com",
    },
    cta_label: "Start an Order",
    cta_href: "#products",
    secondary_cta_label: "Member Login",
    secondary_cta_href: "/login",
    media_urls: [],
    sort_order: 10,
    is_visible: true,
  },
  hero: {
    section_key: "hero",
    page_slug: "home",
    title: "Hero Banner",
    heading: "Dignified Funeral & Memorial Stationery, Printed with Care in Glasgow",
    subheading:
      "From bespoke Orders of Service and memorial bookmarks to funeral invitation and thank-you cards — thoughtfully typeset with free digital proofs and rapid local turnaround.",
    body_json: {
      eyebrow: "Purple Thistle Print · Continuing Glasgow's Local Print Heritage",
      highlights: [
        "Same-day & 24-hour Glasgow print turnaround",
        "Pay online by card or request a proof & pay on approval",
        "Dedicated support for families & funeral directors",
      ],
    },
    cta_label: "Browse Stationery",
    cta_href: "#products",
    secondary_cta_label: "Client Order Portal",
    secondary_cta_href: "/account",
    media_urls: [],
    sort_order: 20,
    is_visible: true,
  },
  trust_strip: {
    section_key: "trust_strip",
    page_slug: "home",
    title: "Trust & Turnaround Strip",
    heading: "Why Glasgow Families & Funeral Directors Trust Us",
    subheading: "Built around calm guidance and dependable print deadlines.",
    body_json: {
      items: [
        {
          title: "24-Hour Turnaround",
          description:
            "Priority funeral print scheduling with same-day Glasgow collection options.",
        },
        {
          title: "Free PDF Proofing",
          description:
            "Review and approve every page, photo, and hymn online before printing begins.",
        },
        {
          title: "350gsm Luxury Stocks",
          description:
            "Silk, warm uncoated, and textured hammered card finishes with crisp folding.",
        },
        {
          title: "Flexible Payment",
          description:
            "Checkout upfront in GBP (£) or request a design proof first and pay on sign-off.",
        },
      ],
    },
    cta_label: null,
    cta_href: null,
    secondary_cta_label: null,
    secondary_cta_href: null,
    media_urls: [],
    sort_order: 30,
    is_visible: true,
  },
  featured_products: {
    section_key: "featured_products",
    page_slug: "home",
    title: "Featured Products Header",
    heading: "Funeral & Memorial Print Catalogue",
    subheading:
      "Select a stationery format below. Every order includes layout assistance, photo retouching check, and a digital proof inside your Member Portal.",
    body_json: {
      note: "Trade accounts available for Glasgow & West of Scotland funeral directors.",
    },
    cta_label: "Place an Order",
    cta_href: "/register",
    secondary_cta_label: null,
    secondary_cta_href: null,
    media_urls: [],
    sort_order: 40,
    is_visible: true,
  },
  how_it_works: {
    section_key: "how_it_works",
    page_slug: "home",
    title: "How It Works",
    heading: "A Calm, Clear Process From Wording to Print",
    subheading: "Four guided steps so nothing feels rushed or complicated.",
    body_json: {
      steps: [
        {
          step: "01",
          title: "Choose Format & Quantity",
          description:
            "Pick your Order of Service page count, memorial cards, or invite cards and preferred paper finish.",
        },
        {
          step: "02",
          title: "Upload Photos & Wording",
          description:
            "Share family photographs, hymns, readings, or a rough draft securely in your account.",
        },
        {
          step: "03",
          title: "Approve Your Digital Proof",
          description:
            "Our Glasgow studio prepares a full PDF proof. Request edits or approve with one click.",
        },
        {
          step: "04",
          title: "Print, Collect or Deliver",
          description:
            "Printed on calibrated presses for collection in Glasgow or tracked courier delivery.",
        },
      ],
    },
    cta_label: "Create Client Account",
    cta_href: "/register",
    secondary_cta_label: null,
    secondary_cta_href: null,
    media_urls: [],
    sort_order: 50,
    is_visible: true,
  },
  glasgow_service: {
    section_key: "glasgow_service",
    page_slug: "home",
    title: "Glasgow Local Service",
    heading:
      "Serving Families & Funeral Directors Across Glasgow & the West of Scotland",
    subheading:
      "Formerly operating locally as Purple Edge Graphics, Purple Thistle Print continues a trusted tradition of personal print care across Bearsden, Milngavie, West End, Southside, and Greater Glasgow.",
    body_json: {
      areas: [
        "Bearsden & Milngavie",
        "Glasgow City & West End",
        "Southside & East Renfrewshire",
        "Paisley, Clydebank & Lanarkshire",
      ],
      hours: "Monday – Saturday · Priority Urgent Funeral Desk",
      collectionNote:
        "Direct studio collection or hand-delivery to local crematoria and funeral parlours by arrangement.",
    },
    cta_label: "Open Client Portal",
    cta_href: "/account",
    secondary_cta_label: null,
    secondary_cta_href: null,
    media_urls: [],
    sort_order: 60,
    is_visible: true,
  },
  testimonials: {
    section_key: "testimonials",
    page_slug: "home",
    title: "Family & Trade Testimonials",
    heading: "Kind Words From Local Families & Funeral Directors",
    subheading:
      "Every booklet and keepsake card is checked by hand before leaving our studio.",
    body_json: {
      quotes: [
        {
          quote:
            "They turned around 120 eight-page Orders of Service in under 24 hours and handled my dad's old photograph with real care.",
          author: "Margaret K., Bearsden",
        },
        {
          quote:
            "Having the online proof portal made it effortless for family members in different cities to sign off the final wording.",
          author: "David M., Glasgow West End",
        },
        {
          quote:
            "Consistent paper quality, reliable deadlines, and calm communication every single week.",
          author: "Local Independent Funeral Director",
        },
      ],
    },
    cta_label: null,
    cta_href: null,
    secondary_cta_label: null,
    secondary_cta_href: null,
    media_urls: [],
    sort_order: 70,
    is_visible: true,
  },
  faq: {
    section_key: "faq",
    page_slug: "home",
    title: "Frequently Asked Questions",
    heading: "Helpful Answers Before You Order",
    subheading:
      "If you are unsure about page counts or timings, our studio team is ready to help.",
    body_json: {
      items: [
        {
          question:
            "How quickly can you print Funeral Orders of Service in Glasgow?",
          answer:
            "Once your digital proof is approved, standard orders are printed within 24 hours, with same-day urgent turnaround available for Glasgow services.",
        },
        {
          question: "Do I pay before seeing the proof?",
          answer:
            "You choose. You can pay securely by card upfront in GBP (£) or choose Request Proof / Pay on Approval and settle once you are happy with the final PDF.",
        },
        {
          question: "What if our photographs are old or low resolution?",
          answer:
            "Upload what you have in your Member Portal. We inspect every photo and advise if any restoration or layout adjustment is needed before printing.",
        },
        {
          question: "Can our funeral director manage orders on our behalf?",
          answer:
            "Yes. Both families and funeral directors can sign in to track order stages, review proofs, and message our print desk directly.",
        },
      ],
    },
    cta_label: null,
    cta_href: null,
    secondary_cta_label: null,
    secondary_cta_href: null,
    media_urls: [],
    sort_order: 80,
    is_visible: true,
  },
  admin_portal_card: {
    section_key: "admin_portal_card",
    page_slug: "home",
    title: "Admin Backend Portal Card",
    heading: "Storefront & Print Desk Management",
    subheading:
      "Staff and administrators can update every homepage section, manage products and pricing, upload client PDF proofs, and message cankalsoftware.com directly.",
    body_json: {
      highlights: [
        "Edit Front Page Sections",
        "Manage Orders & PDF Proofs",
        "Message Super Admin (cankalsoftware.com)",
      ],
    },
    cta_label: "Open Admin Portal",
    cta_href: "/admin",
    secondary_cta_label: "Member Portal",
    secondary_cta_href: "/account",
    media_urls: [],
    sort_order: 90,
    is_visible: true,
  },
  footer: {
    section_key: "footer",
    page_slug: "home",
    title: "Footer Contact & Details",
    heading: "Purple Thistle Print",
    subheading:
      "Compassionate funeral stationery, orders of service, and memorial keepsakes printed in Glasgow.",
    body_json: {
      address: "Glasgow, Scotland (Bearsden & Greater Glasgow Service)",
      phone: "0141 000 0000",
      email: "orders@purplethistleprint.com",
      legacyNote: "Rebranded from Purple Edge Graphics to Purple Thistle Print",
    },
    cta_label: null,
    cta_href: null,
    secondary_cta_label: null,
    secondary_cta_href: null,
    media_urls: [],
    sort_order: 100,
    is_visible: true,
  },
};

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "seed-order-of-service",
    slug: "funeral-order-of-service-8pp",
    name: "Funeral Order of Service Booklet (4pp – 16pp)",
    category: "Orders of Service",
    short_description:
      "Saddle-stitched memorial booklets printed on 300gsm/350gsm silk or textured card.",
    description:
      "Thoughtfully laid out service booklets including cover portrait, hymns, readings, tributes, and back-cover acknowledgements.",
    base_price_pence: 4500,
    turnaround_hours: 24,
    badge: "Most Requested",
    image_url: null,
    is_featured: true,
    is_active: true,
    sort_order: 10,
  },
  {
    id: "seed-invitation-cards",
    slug: "funeral-invitation-cards",
    name: "Funeral Invitation & Announcement Cards",
    category: "Invitation Cards",
    short_description:
      "A5 or A6 single and folded cards with matching crisp white or ivory envelopes.",
    description:
      "Clear, respectful service details, crematorium directions, and wake reception invitations for family and friends.",
    base_price_pence: 3200,
    turnaround_hours: 24,
    badge: "24hr Turnaround",
    image_url: null,
    is_featured: true,
    is_active: true,
    sort_order: 20,
  },
  {
    id: "seed-memorial-bookmarks",
    slug: "memorial-keepsake-bookmarks",
    name: "Laminated Memorial Bookmarks",
    category: "Keepsake Cards",
    short_description:
      "Double-sided keepsake bookmarks with portrait photo, dates, and chosen verse.",
    description:
      "Durable matt-laminated or velvet-touch bookmarks designed for loved ones to treasure after the service.",
    base_price_pence: 2800,
    turnaround_hours: 24,
    badge: "Keepsake",
    image_url: null,
    is_featured: true,
    is_active: true,
    sort_order: 30,
  },
  {
    id: "seed-thank-you-cards",
    slug: "funeral-thank-you-cards",
    name: "Memorial Thank-You & Acknowledgement Cards",
    category: "Thank-You Cards",
    short_description:
      "Personalised A6 folded or flat acknowledgement cards with envelopes included.",
    description:
      "Express heartfelt thanks for flowers, donations, and support following a funeral service.",
    base_price_pence: 2900,
    turnaround_hours: 48,
    badge: null,
    image_url: null,
    is_featured: true,
    is_active: true,
    sort_order: 40,
  },
  {
    id: "seed-tribute-board",
    slug: "tribute-photo-easel-board",
    name: "Tribute Photo Board (A2 / A1 Foamex)",
    category: "Service Display",
    short_description:
      "Rigid display board for church, chapel, or crematorium entrance easels.",
    description:
      "High-resolution single portrait or multi-photo memory collage mounted on lightweight 5mm Foamex board.",
    base_price_pence: 3800,
    turnaround_hours: 24,
    badge: "Same-Day Glasgow",
    image_url: null,
    is_featured: true,
    is_active: true,
    sort_order: 50,
  },
  {
    id: "seed-condolence-book",
    slug: "memory-condolence-book",
    name: "Personalised Book of Condolence",
    category: "Condolence Books",
    short_description:
      "Hardback or linen-finish condolence book with custom title page and ribbon.",
    description:
      "Archival-grade cream pages allowing family and guests to share cherished memories at the service.",
    base_price_pence: 4200,
    turnaround_hours: 48,
    badge: null,
    image_url: null,
    is_featured: true,
    is_active: true,
    sort_order: 60,
  },
];

export function formatGbpFromPence(pence: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(pence / 100);
}
