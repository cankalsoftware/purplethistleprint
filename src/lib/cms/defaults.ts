import type {
  CmsPage,
  CmsPost,
  DeliveryOptionInfo,
  Product,
  SiteSection,
  SocialLink,
} from "@/types/domain";

export const CALL_FOR_UPDATE_LABEL = "Call for update";

export const DEFAULT_SOCIAL_LINKS: SocialLink[] = [
  {
    platform: "Facebook",
    label: "Facebook",
    url: "https://www.facebook.com/",
  },
  {
    platform: "Instagram",
    label: "Instagram",
    url: "https://www.instagram.com/",
  },
];

export const DEFAULT_SITE_SECTIONS: Record<string, SiteSection> = {
  announcement: {
    section_key: "announcement",
    page_slug: "home",
    title: "Announcement Bar",
    heading: "Compassionate 24-Hour Funeral Stationery Printing in Bearsden & Glasgow",
    subheading:
      "Free digital PDF proof before we print · Local collection in Glasgow or express courier delivery",
    body_json: {
      badge: "Over 20 Years in Bearsden & Glasgow",
      phone: "0141 000 0000",
      email: "sales@purplethistleprint.com",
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
      eyebrow: "Purple Thistle Print · Over 20 Years Rooted in Bearsden, Glasgow",
      highlights: [
        "Same-day & 24-hour Glasgow print turnaround",
        "Request a digital proof first or arrange payment on approval",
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
      "Over 20 Years Serving Families & Funeral Directors in Bearsden & Greater Glasgow",
    subheading:
      "Born in Bearsden and trusted by local residents for more than two decades of printing and stationery craftsmanship, Purple Thistle Print serves Bearsden, Milngavie, West End, Southside, and the West of Scotland with personal, unhurried care.",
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
      "Compassionate funeral stationery, orders of service, and memorial keepsakes rooted in Bearsden and serving Greater Glasgow.",
    body_json: {
      address: "Bearsden & Greater Glasgow, Scotland",
      phone: "0141 000 0000",
      email: "sales@purplethistleprint.com",
      heritageNote:
        "Over 20 years of trusted local printing & stationery care in Bearsden and Glasgow",
      socialLinks: DEFAULT_SOCIAL_LINKS,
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
    options: [
      { id: "oos-q-25", product_id: "seed-order-of-service", option_group: "Quantity", label: "25 Copies", value: "25", price_delta_pence: 0, is_default: false, sort_order: 10 },
      { id: "oos-q-50", product_id: "seed-order-of-service", option_group: "Quantity", label: "50 Copies", value: "50", price_delta_pence: 2000, is_default: true, sort_order: 20 },
      { id: "oos-q-100", product_id: "seed-order-of-service", option_group: "Quantity", label: "100 Copies", value: "100", price_delta_pence: 4800, is_default: false, sort_order: 30 },
      { id: "oos-q-150", product_id: "seed-order-of-service", option_group: "Quantity", label: "150 Copies", value: "150", price_delta_pence: 7400, is_default: false, sort_order: 40 },
      { id: "oos-s-silk", product_id: "seed-order-of-service", option_group: "Paper Stock", label: "300gsm Smooth Silk", value: "300gsm_silk", price_delta_pence: 0, is_default: true, sort_order: 10 },
      { id: "oos-s-uncoated", product_id: "seed-order-of-service", option_group: "Paper Stock", label: "350gsm Warm Uncoated", value: "350gsm_uncoated", price_delta_pence: 800, is_default: false, sort_order: 20 },
      { id: "oos-s-hammered", product_id: "seed-order-of-service", option_group: "Paper Stock", label: "300gsm Ivory Hammered", value: "300gsm_hammered", price_delta_pence: 1200, is_default: false, sort_order: 30 },
      { id: "oos-f-4pp", product_id: "seed-order-of-service", option_group: "Pages / Format", label: "4 Pages (Single Fold)", value: "4pp", price_delta_pence: 0, is_default: false, sort_order: 10 },
      { id: "oos-f-8pp", product_id: "seed-order-of-service", option_group: "Pages / Format", label: "8 Pages (Saddle-Stitched)", value: "8pp", price_delta_pence: 1200, is_default: true, sort_order: 20 },
      { id: "oos-f-12pp", product_id: "seed-order-of-service", option_group: "Pages / Format", label: "12 Pages (Saddle-Stitched)", value: "12pp", price_delta_pence: 2400, is_default: false, sort_order: 30 },
      { id: "oos-f-16pp", product_id: "seed-order-of-service", option_group: "Pages / Format", label: "16 Pages (Saddle-Stitched)", value: "16pp", price_delta_pence: 3600, is_default: false, sort_order: 40 },
    ],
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
    options: [
      { id: "inv-q-25", product_id: "seed-invitation-cards", option_group: "Quantity", label: "25 Cards & Envelopes", value: "25", price_delta_pence: 0, is_default: true, sort_order: 10 },
      { id: "inv-q-50", product_id: "seed-invitation-cards", option_group: "Quantity", label: "50 Cards & Envelopes", value: "50", price_delta_pence: 1800, is_default: false, sort_order: 20 },
      { id: "inv-q-100", product_id: "seed-invitation-cards", option_group: "Quantity", label: "100 Cards & Envelopes", value: "100", price_delta_pence: 4200, is_default: false, sort_order: 30 },
      { id: "inv-s-silk", product_id: "seed-invitation-cards", option_group: "Paper Stock", label: "350gsm Smooth Silk", value: "350gsm_silk", price_delta_pence: 0, is_default: true, sort_order: 10 },
      { id: "inv-s-uncoated", product_id: "seed-invitation-cards", option_group: "Paper Stock", label: "350gsm Warm Uncoated", value: "350gsm_uncoated", price_delta_pence: 600, is_default: false, sort_order: 20 },
      { id: "inv-s-hammered", product_id: "seed-invitation-cards", option_group: "Paper Stock", label: "300gsm Ivory Hammered", value: "300gsm_hammered", price_delta_pence: 900, is_default: false, sort_order: 30 },
      { id: "inv-f-a5flat", product_id: "seed-invitation-cards", option_group: "Format", label: "A5 Flat Card", value: "a5_flat", price_delta_pence: 0, is_default: true, sort_order: 10 },
      { id: "inv-f-a5fold", product_id: "seed-invitation-cards", option_group: "Format", label: "A5 Folded Card", value: "a5_folded", price_delta_pence: 900, is_default: false, sort_order: 20 },
      { id: "inv-f-a6flat", product_id: "seed-invitation-cards", option_group: "Format", label: "A6 Flat Card", value: "a6_flat", price_delta_pence: 0, is_default: false, sort_order: 30 },
    ],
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
    options: [
      { id: "bm-q-25", product_id: "seed-memorial-bookmarks", option_group: "Quantity", label: "25 Bookmarks", value: "25", price_delta_pence: 0, is_default: true, sort_order: 10 },
      { id: "bm-q-50", product_id: "seed-memorial-bookmarks", option_group: "Quantity", label: "50 Bookmarks", value: "50", price_delta_pence: 1600, is_default: false, sort_order: 20 },
      { id: "bm-q-100", product_id: "seed-memorial-bookmarks", option_group: "Quantity", label: "100 Bookmarks", value: "100", price_delta_pence: 3400, is_default: false, sort_order: 30 },
      { id: "bm-f-matt", product_id: "seed-memorial-bookmarks", option_group: "Finish", label: "400gsm Matt Laminated", value: "400gsm_matt", price_delta_pence: 0, is_default: true, sort_order: 10 },
      { id: "bm-f-velvet", product_id: "seed-memorial-bookmarks", option_group: "Finish", label: "400gsm Velvet Soft-Touch", value: "400gsm_velvet", price_delta_pence: 900, is_default: false, sort_order: 20 },
      { id: "bm-r-none", product_id: "seed-memorial-bookmarks", option_group: "Ribbon / Tassel", label: "No Ribbon", value: "none", price_delta_pence: 0, is_default: true, sort_order: 10 },
      { id: "bm-r-purple", product_id: "seed-memorial-bookmarks", option_group: "Ribbon / Tassel", label: "Purple Thistle Satin Ribbon", value: "satin_ribbon", price_delta_pence: 1200, is_default: false, sort_order: 20 },
    ],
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
    options: [
      { id: "ty-q-25", product_id: "seed-thank-you-cards", option_group: "Quantity", label: "25 Cards & Envelopes", value: "25", price_delta_pence: 0, is_default: true, sort_order: 10 },
      { id: "ty-q-50", product_id: "seed-thank-you-cards", option_group: "Quantity", label: "50 Cards & Envelopes", value: "50", price_delta_pence: 1600, is_default: false, sort_order: 20 },
      { id: "ty-q-100", product_id: "seed-thank-you-cards", option_group: "Quantity", label: "100 Cards & Envelopes", value: "100", price_delta_pence: 3600, is_default: false, sort_order: 30 },
      { id: "ty-s-uncoated", product_id: "seed-thank-you-cards", option_group: "Paper Stock", label: "350gsm Warm Uncoated (Easy Write)", value: "350gsm_uncoated", price_delta_pence: 0, is_default: true, sort_order: 10 },
      { id: "ty-s-hammered", product_id: "seed-thank-you-cards", option_group: "Paper Stock", label: "300gsm Ivory Hammered", value: "300gsm_hammered", price_delta_pence: 800, is_default: false, sort_order: 20 },
      { id: "ty-f-blank", product_id: "seed-thank-you-cards", option_group: "Format", label: "A6 Folded (Blank Inside)", value: "a6_folded_blank", price_delta_pence: 0, is_default: true, sort_order: 10 },
      { id: "ty-f-printed", product_id: "seed-thank-you-cards", option_group: "Format", label: "A6 Personalised Printed Message", value: "a6_printed_inside", price_delta_pence: 600, is_default: false, sort_order: 20 },
    ],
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
    options: [
      { id: "tb-sz-a2", product_id: "seed-tribute-board", option_group: "Size", label: "A2 (420 × 594mm) 5mm Foamex", value: "a2_foamex", price_delta_pence: 0, is_default: true, sort_order: 10 },
      { id: "tb-sz-a1", product_id: "seed-tribute-board", option_group: "Size", label: "A1 (594 × 841mm) 5mm Foamex", value: "a1_foamex", price_delta_pence: 1800, is_default: false, sort_order: 20 },
      { id: "tb-l-single", product_id: "seed-tribute-board", option_group: "Layout", label: "Single Portrait & Dates", value: "single_portrait", price_delta_pence: 0, is_default: true, sort_order: 10 },
      { id: "tb-l-collage", product_id: "seed-tribute-board", option_group: "Layout", label: "Multi-Photo Memory Collage", value: "photo_collage", price_delta_pence: 1000, is_default: false, sort_order: 20 },
      { id: "tb-f-satin", product_id: "seed-tribute-board", option_group: "Finish", label: "Anti-Glare Satin Mount", value: "anti_glare_satin", price_delta_pence: 0, is_default: true, sort_order: 10 },
    ],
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
    options: [
      { id: "cb-b-thistle", product_id: "seed-condolence-book", option_group: "Binding", label: "Hardback Linen Purple Thistle", value: "linen_thistle", price_delta_pence: 0, is_default: true, sort_order: 10 },
      { id: "cb-b-charcoal", product_id: "seed-condolence-book", option_group: "Binding", label: "Hardback Charcoal Slate", value: "linen_charcoal", price_delta_pence: 0, is_default: false, sort_order: 20 },
      { id: "cb-p-60", product_id: "seed-condolence-book", option_group: "Pages", label: "60 Archival Cream Pages", value: "60_pages", price_delta_pence: 0, is_default: true, sort_order: 10 },
      { id: "cb-p-100", product_id: "seed-condolence-book", option_group: "Pages", label: "100 Archival Cream Pages", value: "100_pages", price_delta_pence: 1200, is_default: false, sort_order: 20 },
      { id: "cb-pers-title", product_id: "seed-condolence-book", option_group: "Personalisation", label: "Printed Title Page & Ribbon", value: "title_page", price_delta_pence: 0, is_default: true, sort_order: 10 },
      { id: "cb-pers-slip", product_id: "seed-condolence-book", option_group: "Personalisation", label: "Matching Presentation Slipcase", value: "slipcase", price_delta_pence: 1600, is_default: false, sort_order: 20 },
    ],
  },
];

export const DELIVERY_METHODS: DeliveryOptionInfo[] = [
  {
    method: "GLASGOW_COLLECTION",
    label: "Glasgow Studio Collection",
    description: "Collect directly from our Glasgow print desk at an arranged time.",
    price_pence: 0,
  },
  {
    method: "GLASGOW_LOCAL_DELIVERY",
    label: "Glasgow Local Delivery",
    description: "Hand delivery across Bearsden, Milngavie, West End, Southside, or local funeral parlours.",
    price_pence: 800,
  },
  {
    method: "UK_COURIER",
    label: "Tracked UK Courier",
    description: "Next-working-day tracked courier dispatch across Scotland and the UK.",
    price_pence: 1200,
  },
];

export const DEFAULT_CMS_PAGES: CmsPage[] = [
  {
    id: "seed-page-about",
    slug: "about-us",
    title: "About Purple Thistle Print",
    excerpt:
      "Over 20 years of trusted local printing and stationery craftsmanship rooted in Bearsden and serving families across Greater Glasgow.",
    content_md: `## Over 20 Years Rooted in Bearsden

Purple Thistle Print has its origins in **Bearsden, Glasgow** (Bearsden Cross & Drymen Road area), where our team spent more than **20 years**—and over 25 years of high-street print and stationery heritage—earning the trust of local families, schools, and community organisations.

Following the transition from our traditional Bearsden shopfront to a dedicated modern digital studio, we continue to serve Bearsden, Milngavie, East Dunbartonshire, and Greater Glasgow with the same personal attention, careful typesetting, and dependable turnaround locals have relied on for decades.

### How We Work With Families & Funeral Directors

- **Dedicated proof inspection:** Every photograph, hymn verse, and date is checked carefully before a digital PDF proof is shared in your Member Portal.
- **Calm, unhurried revisions:** Need family members in different cities to review wording? Share your PDF proof and request changes as many times as needed prior to approval.
- **Bearsden & West of Scotland reliability:** Whether collecting locally or arranging delivery to a crematorium or funeral parlour, we print to dependable deadlines.

### Personal Quote & Platform Support

For current pricing updates or bespoke stationery requests, please call our studio desk or email **sales@purplethistleprint.com**. Our online client ordering portal and CMS platform are supported alongside **cankalsoftware.com** so families and staff always have fast, dependable tools.`,
    meta_title: "About Us | Purple Thistle Print Bearsden & Glasgow",
    meta_description:
      "Over 20 years of local printing and funeral stationery heritage rooted in Bearsden, serving families and funeral directors across Glasgow.",
    is_published: true,
  },
  {
    id: "seed-page-turnaround",
    slug: "turnaround-and-delivery",
    title: "Glasgow Turnaround & Delivery",
    excerpt:
      "24-hour print turnaround, urgent same-day options, local collection, and courier dispatch.",
    content_md: `## Priority Funeral Print Schedules

Because funeral services run to fixed dates, every memorial order receives priority scheduling in our studio.

### Standard & Same-Day Turnaround

- **Orders of Service, Invitations & Bookmarks:** Standard 24-hour printing once your digital PDF proof is approved.
- **Urgent Same-Day Glasgow Print:** Available by arrangement for morning proof approvals when a service is taking place the following morning.
- **Condolence Books & Thank-You Cards:** Typically ready within 48 hours of final sign-off.

### Collection & Delivery Options

1. **Glasgow Studio Collection (Call for update):** Collect directly at an agreed pickup window.
2. **Bearsden & Glasgow Local Delivery (Call for update):** Hand-delivery across Bearsden, Milngavie, West End, Southside, and local crematoria or funeral directors.
3. **Tracked UK Courier (Call for update):** Secure boxed next-working-day courier delivery across Scotland and the rest of the UK.

For current pricing updates, call our print desk or email **sales@purplethistleprint.com**.`,
    meta_title: "Turnaround & Delivery | Purple Thistle Print Glasgow",
    meta_description:
      "Fast 24-hour funeral order of service printing with Bearsden & Glasgow collection and West of Scotland delivery.",
    is_published: true,
  },
  {
    id: "seed-page-paper-stock",
    slug: "paper-stock-guide",
    title: "Paper Stock & Finishing Guide",
    excerpt:
      "Compare 300gsm Silk, 350gsm Warm Uncoated, and Ivory Hammered card stocks.",
    content_md: `## Choosing the Right Card & Paper Finish

Every booklet and memorial keepsake is printed on archival-feel heavyweight stocks selected for portrait clarity and dignified handling.

### 1. 300gsm Smooth Silk (Most Popular)

- Subtle satin sheen that brings out crisp detail in colour and black-and-white family photographs.
- Ideal for 4pp to 16pp Orders of Service and invitation cards.

### 2. 350gsm Warm Uncoated

- Soft, glare-free matte surface with warm natural whiteness.
- Easy to write personal notes inside, making it ideal for Thank-You cards and classic typographic covers.

### 3. 300gsm Ivory Hammered

- Traditional lightly textured hammered surface in soft warm ivory.
- Suited to formal church services, traditional poetry, and heritage borders.

### Protective Finishing

- **Saddle-Stitched Booklets:** Creased cleanly and double-stapled flat for 8pp, 12pp, and 16pp Orders of Service.
- **Laminated Memorial Bookmarks:** Sealed in 400gsm matt or velvet soft-touch lamination to stay treasured for years.`,
    meta_title: "Paper Stock Guide | Purple Thistle Print Glasgow",
    meta_description:
      "Explore 300gsm and 350gsm silk, uncoated, and hammered card stocks for funeral stationery.",
    is_published: true,
  },
];

export const DEFAULT_CMS_POSTS: CmsPost[] = [
  {
    id: "seed-post-order-of-service",
    slug: "what-to-include-in-a-funeral-order-of-service",
    title: "What to Include in a Funeral Order of Service Booklet",
    excerpt:
      "A gentle page-by-page checklist covering cover portraits, music, readings, tributes, and back-cover acknowledgements.",
    content_md: `## A Calm Page-by-Page Guide

Putting together an Order of Service can feel overwhelming. Most Glasgow services fit comfortably into an **8-page** or **12-page** booklet, though **4-page** single-fold cards work well for shorter services.

### Front Cover

- Full name (and any cherished nickname)
- Dates of birth and passing (or age)
- Date, time, and venue of the service (crematorium, church, or chapel)
- A clear, well-lit portrait photograph

### Inside Pages

- **Opening music** and welcome words from the celebrant, minister, or humanist
- **Hymns or songs** (include full lyrics so guests can join in comfortably)
- **Readings, poems, or scripture**
- **Eulogy / Tribute heading** and time for quiet reflection
- **Committal and closing music**

### Back Cover

- Family thank-you note for attendance, support, and flowers
- Optional charity donation details or QR/link note
- Invitation to refreshments or wake reception afterwards`,
    cover_image_url: null,
    is_published: true,
    published_at: "2026-12-01T10:00:00Z",
  },
  {
    id: "seed-post-photo-prep",
    slug: "preparing-family-photos-for-memorial-printing",
    title: "Preparing Family Photographs for Memorial Printing",
    excerpt:
      "Practical tips on scanning older printed photos, smartphone pictures, and letting our studio check resolution before print.",
    content_md: `## Getting the Best Print Result From Cherished Photos

Older family photographs or candid phone snapshots often hold the warmest memories. You do not need studio software before ordering—our Glasgow studio inspects every image prior to proofing.

### Simple Ways to Share Clear Images

1. **Send original files:** Upload the original JPEG or PNG rather than a screenshot of a social media thumbnail.
2. **Photographing a framed print:** If you only have a paper print and no scanner, remove it from glass if safe to avoid glare, place it near soft natural window light, and shoot straight-on.
3. **Leave crop margin:** Avoid cropping tightly around the head and shoulders—extra background gives us room for balanced cover framing and bleed.

### Free Pre-Print Inspection

Every order includes a manual image check and a full digital PDF proof inside your Member Portal so you can see exactly how the portrait prints before giving final approval.`,
    cover_image_url: null,
    is_published: true,
    published_at: "2026-12-03T10:00:00Z",
  },
];

export function formatGbpFromPence(pence: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(pence / 100);
}
