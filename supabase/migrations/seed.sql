-- ============================================================================
-- Purple Thistle Print (purplethistleprint.com) — Seed Data
-- Run after 001_initial_schema.sql in Supabase SQL Editor.
-- Idempotent: safe to re-run without duplicating rows.
-- ============================================================================

-- 1. Homepage CMS Sections (100% Admin-editable)
insert into public.site_sections (
  section_key,
  page_slug,
  title,
  heading,
  subheading,
  body_json,
  cta_label,
  cta_href,
  secondary_cta_label,
  secondary_cta_href,
  sort_order,
  is_visible
)
values
  (
    'announcement',
    'home',
    'Announcement Bar',
    'Compassionate 24-Hour Funeral Stationery Printing in Bearsden & Glasgow',
    'Free digital PDF proof before we print · Local collection in Glasgow or express courier delivery',
    '{"badge": "Over 20 Years in Bearsden & Glasgow", "phone": "0141 000 0000", "email": "sales@purplethistleprint.com"}'::jsonb,
    'Start an Order',
    '#products',
    'Member Login',
    '/login',
    10,
    true
  ),
  (
    'hero',
    'home',
    'Hero Banner',
    'Dignified Funeral & Memorial Stationery, Printed with Care in Glasgow',
    'From bespoke Orders of Service and memorial bookmarks to funeral invitation and thank-you cards — thoughtfully typeset with free digital proofs and rapid local turnaround.',
    '{"eyebrow": "Purple Thistle Print · Over 20 Years Rooted in Bearsden, Glasgow", "highlights": ["Same-day & 24-hour Glasgow print turnaround", "Request a digital proof first or arrange payment on approval", "Dedicated support for families & funeral directors"]}'::jsonb,
    'Browse Stationery',
    '#products',
    'Client Order Portal',
    '/account',
    20,
    true
  ),
  (
    'trust_strip',
    'home',
    'Trust & Turnaround Strip',
    'Why Glasgow Families & Funeral Directors Trust Us',
    'Built around calm guidance and dependable print deadlines.',
    '{
      "items": [
        {"title": "24-Hour Turnaround", "description": "Priority funeral print scheduling with same-day Glasgow collection options."},
        {"title": "Free PDF Proofing", "description": "Review and approve every page, photo, and hymn online before printing begins."},
        {"title": "350gsm Luxury Stocks", "description": "Silk, warm uncoated, and textured hammered card finishes with crisp folding."},
        {"title": "Flexible Payment", "description": "Checkout upfront in GBP (£) or request a design proof first and pay on sign-off."}
      ]
    }'::jsonb,
    null,
    null,
    null,
    null,
    30,
    true
  ),
  (
    'featured_products',
    'home',
    'Featured Products Header',
    'Funeral & Memorial Print Catalogue',
    'Select a stationery format below. Every order includes layout assistance, photo retouching check, and a digital proof inside your Member Portal.',
    '{"note": "Trade accounts available for Glasgow & West of Scotland funeral directors."}'::jsonb,
    'Place an Order',
    '/register',
    null,
    null,
    40,
    true
  ),
  (
    'how_it_works',
    'home',
    'How It Works',
    'A Calm, Clear Process From Wording to Print',
    'Four guided steps so nothing feels rushed or complicated.',
    '{
      "steps": [
        {"step": "01", "title": "Choose Format & Quantity", "description": "Pick your Order of Service page count, memorial cards, or invite cards and preferred paper finish."},
        {"step": "02", "title": "Upload Photos & Wording", "description": "Share family photographs, hymns, readings, or a rough draft securely in your account."},
        {"step": "03", "title": "Approve Your Digital Proof", "description": "Our Glasgow studio prepares a full PDF proof. Request edits or approve with one click."},
        {"step": "04", "title": "Print, Collect or Deliver", "description": "Printed on calibrated presses for collection in Glasgow or tracked courier delivery."}
      ]
    }'::jsonb,
    'Create Client Account',
    '/register',
    null,
    null,
    50,
    true
  ),
  (
    'glasgow_service',
    'home',
    'Glasgow Local Service',
    'Over 20 Years Serving Families & Funeral Directors in Bearsden & Greater Glasgow',
    'Born in Bearsden and trusted by local residents for more than two decades of printing and stationery craftsmanship, Purple Thistle Print serves Bearsden, Milngavie, West End, Southside, and the West of Scotland with personal, unhurried care.',
    '{
      "areas": ["Bearsden & Milngavie", "Glasgow City & West End", "Southside & East Renfrewshire", "Paisley, Clydebank & Lanarkshire"],
      "hours": "Monday – Saturday · Priority Urgent Funeral Desk",
      "collectionNote": "Direct studio collection or hand-delivery to local crematoria and funeral parlours by arrangement."
    }'::jsonb,
    'View Delivery & Turnaround',
    '/login',
    null,
    null,
    60,
    true
  ),
  (
    'testimonials',
    'home',
    'Family & Trade Testimonials',
    'Kind Words From Local Families & Funeral Directors',
    'Every booklet and keepsake card is checked by hand before leaving our studio.',
    '{
      "quotes": [
        {"quote": "They turned around 120 eight-page Orders of Service in under 24 hours and handled my dad''s old photograph with real care.", "author": "Margaret K., Bearsden"},
        {"quote": "Having the online proof portal made it effortless for family members in different cities to sign off the final wording.", "author": "David M., Glasgow West End"},
        {"quote": "Consistent paper quality, reliable deadlines, and calm communication every single week.", "author": "Local Independent Funeral Director"}
      ]
    }'::jsonb,
    null,
    null,
    null,
    null,
    70,
    true
  ),
  (
    'faq',
    'home',
    'Frequently Asked Questions',
    'Helpful Answers Before You Order',
    'If you are unsure about page counts or timings, our studio team is ready to help.',
    '{
      "items": [
        {"question": "How quickly can you print Funeral Orders of Service in Glasgow?", "answer": "Once your digital proof is approved, standard orders are printed within 24 hours, with same-day urgent turnaround available for Glasgow services."},
        {"question": "Do I pay before seeing the proof?", "answer": "You choose. You can pay securely by card upfront in GBP (£) or choose Request Proof / Pay on Approval and settle once you are happy with the final PDF."},
        {"question": "What if our photographs are old or low resolution?", "answer": "Upload what you have in your Member Portal. We inspect every photo and advise if any restoration or layout adjustment is needed before printing."},
        {"question": "Can our funeral director manage orders on our behalf?", "answer": "Yes. Both families and funeral directors can sign in to track order stages, review proofs, and message our print desk directly."}
      ]
    }'::jsonb,
    null,
    null,
    null,
    null,
    80,
    true
  ),
  (
    'admin_portal_card',
    'home',
    'Admin Backend Portal Card',
    'Storefront & Print Desk Management',
    'Staff and administrators can update every homepage section, manage products and pricing, upload client PDF proofs, and message cankalsoftware.com directly.',
    '{"highlights": ["Edit Front Page Sections", "Manage Orders & PDF Proofs", "Message Super Admin (cankalsoftware.com)"]}'::jsonb,
    'Open Admin Portal',
    '/admin',
    'Member Portal',
    '/account',
    90,
    true
  ),
  (
    'footer',
    'home',
    'Footer Contact & Details',
    'Purple Thistle Print',
    'Compassionate funeral stationery, orders of service, and memorial keepsakes rooted in Bearsden and serving Greater Glasgow.',
    '{"address": "Bearsden & Greater Glasgow, Scotland", "phone": "0141 000 0000", "email": "sales@purplethistleprint.com", "heritageNote": "Over 20 years of trusted local printing & stationery care in Bearsden and Glasgow", "socialLinks": [{"platform": "Facebook", "label": "Facebook", "url": "https://www.facebook.com/"}, {"platform": "Instagram", "label": "Instagram", "url": "https://www.instagram.com/"}]}'::jsonb,
    null,
    null,
    null,
    null,
    100,
    true
  )
on conflict (section_key) do update
  set page_slug = excluded.page_slug,
      title = excluded.title,
      heading = excluded.heading,
      subheading = excluded.subheading,
      body_json = excluded.body_json,
      cta_label = excluded.cta_label,
      cta_href = excluded.cta_href,
      secondary_cta_label = excluded.secondary_cta_label,
      secondary_cta_href = excluded.secondary_cta_href,
      sort_order = excluded.sort_order,
      is_visible = excluded.is_visible;

-- 2. Default Funeral Stationery Products (6 core products)
insert into public.products (
  slug,
  name,
  category,
  short_description,
  description,
  base_price_pence,
  turnaround_hours,
  badge,
  is_featured,
  is_active,
  sort_order
)
values
  (
    'funeral-order-of-service-8pp',
    'Funeral Order of Service Booklet (4pp – 16pp)',
    'Orders of Service',
    'Saddle-stitched memorial booklets printed on 300gsm/350gsm silk or textured card.',
    'Thoughtfully laid out service booklets including cover portrait, hymns, readings, tributes, and back-cover acknowledgements.',
    4500,
    24,
    'Most Requested',
    true,
    true,
    10
  ),
  (
    'funeral-invitation-cards',
    'Funeral Invitation & Announcement Cards',
    'Invitation Cards',
    'A5 or A6 single and folded cards with matching crisp white or ivory envelopes.',
    'Clear, respectful service details, crematorium directions, and wake reception invitations for family and friends.',
    3200,
    24,
    '24hr Turnaround',
    true,
    true,
    20
  ),
  (
    'memorial-keepsake-bookmarks',
    'Laminated Memorial Bookmarks',
    'Keepsake Cards',
    'Double-sided keepsake bookmarks with portrait photo, dates, and chosen verse.',
    'Durable matt-laminated or velvet-touch bookmarks designed for loved ones to treasure after the service.',
    2800,
    24,
    'Keepsake',
    true,
    true,
    30
  ),
  (
    'funeral-thank-you-cards',
    'Memorial Thank-You & Acknowledgement Cards',
    'Thank-You Cards',
    'Personalised A6 folded or flat acknowledgement cards with envelopes included.',
    'Express heartfelt thanks for flowers, donations, and support following a funeral service.',
    2900,
    48,
    null,
    true,
    true,
    40
  ),
  (
    'tribute-photo-easel-board',
    'Tribute Photo Board (A2 / A1 Foamex)',
    'Service Display',
    'Rigid display board for church, chapel, or crematorium entrance easels.',
    'High-resolution single portrait or multi-photo memory collage mounted on lightweight 5mm Foamex board.',
    3800,
    24,
    'Same-Day Glasgow',
    true,
    true,
    50
  ),
  (
    'memory-condolence-book',
    'Personalised Book of Condolence',
    'Condolence Books',
    'Hardback or linen-finish condolence book with custom title page and ribbon.',
    'Archival-grade cream pages allowing family and guests to share cherished memories at the service.',
    4200,
    48,
    null,
    true,
    true,
    60
  )
on conflict (slug) do update
  set name = excluded.name,
      category = excluded.category,
      short_description = excluded.short_description,
      description = excluded.description,
      base_price_pence = excluded.base_price_pence,
      turnaround_hours = excluded.turnaround_hours,
      badge = excluded.badge,
      is_featured = excluded.is_featured,
      is_active = excluded.is_active,
      sort_order = excluded.sort_order;

-- 3. Default Product Options (all 6 core products)
insert into public.product_options (product_id, option_group, label, value, price_delta_pence, is_default, sort_order)
select p.id, v.option_group, v.label, v.value, v.price_delta_pence, v.is_default, v.sort_order
from public.products p
cross join (
  values
    ('Quantity', '25 Copies', '25', 0, false, 10),
    ('Quantity', '50 Copies', '50', 2000, true, 20),
    ('Quantity', '100 Copies', '100', 4800, false, 30),
    ('Quantity', '150 Copies', '150', 7400, false, 40),
    ('Paper Stock', '300gsm Smooth Silk', '300gsm_silk', 0, true, 10),
    ('Paper Stock', '350gsm Warm Uncoated', '350gsm_uncoated', 800, false, 20),
    ('Paper Stock', '300gsm Ivory Hammered', '300gsm_hammered', 1200, false, 30),
    ('Pages / Format', '4 Pages (Single Fold)', '4pp', 0, false, 10),
    ('Pages / Format', '8 Pages (Saddle-Stitched)', '8pp', 1200, true, 20),
    ('Pages / Format', '12 Pages (Saddle-Stitched)', '12pp', 2400, false, 30),
    ('Pages / Format', '16 Pages (Saddle-Stitched)', '16pp', 3600, false, 40)
) as v(option_group, label, value, price_delta_pence, is_default, sort_order)
where p.slug = 'funeral-order-of-service-8pp'
  and not exists (
    select 1 from public.product_options po
    where po.product_id = p.id
      and po.option_group = v.option_group
      and po.value = v.value
  );

insert into public.product_options (product_id, option_group, label, value, price_delta_pence, is_default, sort_order)
select p.id, v.option_group, v.label, v.value, v.price_delta_pence, v.is_default, v.sort_order
from public.products p
cross join (
  values
    ('Quantity', '25 Cards & Envelopes', '25', 0, true, 10),
    ('Quantity', '50 Cards & Envelopes', '50', 1800, false, 20),
    ('Quantity', '100 Cards & Envelopes', '100', 4200, false, 30),
    ('Paper Stock', '350gsm Smooth Silk', '350gsm_silk', 0, true, 10),
    ('Paper Stock', '350gsm Warm Uncoated', '350gsm_uncoated', 600, false, 20),
    ('Paper Stock', '300gsm Ivory Hammered', '300gsm_hammered', 900, false, 30),
    ('Format', 'A5 Flat Card', 'a5_flat', 0, true, 10),
    ('Format', 'A5 Folded Card', 'a5_folded', 900, false, 20),
    ('Format', 'A6 Flat Card', 'a6_flat', 0, false, 30)
) as v(option_group, label, value, price_delta_pence, is_default, sort_order)
where p.slug = 'funeral-invitation-cards'
  and not exists (
    select 1 from public.product_options po
    where po.product_id = p.id
      and po.option_group = v.option_group
      and po.value = v.value
  );

insert into public.product_options (product_id, option_group, label, value, price_delta_pence, is_default, sort_order)
select p.id, v.option_group, v.label, v.value, v.price_delta_pence, v.is_default, v.sort_order
from public.products p
cross join (
  values
    ('Quantity', '25 Bookmarks', '25', 0, true, 10),
    ('Quantity', '50 Bookmarks', '50', 1600, false, 20),
    ('Quantity', '100 Bookmarks', '100', 3400, false, 30),
    ('Finish', '400gsm Matt Laminated', '400gsm_matt', 0, true, 10),
    ('Finish', '400gsm Velvet Soft-Touch', '400gsm_velvet', 900, false, 20),
    ('Ribbon / Tassel', 'No Ribbon', 'none', 0, true, 10),
    ('Ribbon / Tassel', 'Purple Thistle Satin Ribbon', 'satin_ribbon', 1200, false, 20)
) as v(option_group, label, value, price_delta_pence, is_default, sort_order)
where p.slug = 'memorial-keepsake-bookmarks'
  and not exists (
    select 1 from public.product_options po
    where po.product_id = p.id
      and po.option_group = v.option_group
      and po.value = v.value
  );

insert into public.product_options (product_id, option_group, label, value, price_delta_pence, is_default, sort_order)
select p.id, v.option_group, v.label, v.value, v.price_delta_pence, v.is_default, v.sort_order
from public.products p
cross join (
  values
    ('Quantity', '25 Cards & Envelopes', '25', 0, true, 10),
    ('Quantity', '50 Cards & Envelopes', '50', 1600, false, 20),
    ('Quantity', '100 Cards & Envelopes', '100', 3600, false, 30),
    ('Paper Stock', '350gsm Warm Uncoated (Easy Write)', '350gsm_uncoated', 0, true, 10),
    ('Paper Stock', '300gsm Ivory Hammered', '300gsm_hammered', 800, false, 20),
    ('Format', 'A6 Folded (Blank Inside)', 'a6_folded_blank', 0, true, 10),
    ('Format', 'A6 Personalised Printed Message', 'a6_printed_inside', 600, false, 20)
) as v(option_group, label, value, price_delta_pence, is_default, sort_order)
where p.slug = 'funeral-thank-you-cards'
  and not exists (
    select 1 from public.product_options po
    where po.product_id = p.id
      and po.option_group = v.option_group
      and po.value = v.value
  );

insert into public.product_options (product_id, option_group, label, value, price_delta_pence, is_default, sort_order)
select p.id, v.option_group, v.label, v.value, v.price_delta_pence, v.is_default, v.sort_order
from public.products p
cross join (
  values
    ('Size', 'A2 (420 × 594mm) 5mm Foamex', 'a2_foamex', 0, true, 10),
    ('Size', 'A1 (594 × 841mm) 5mm Foamex', 'a1_foamex', 1800, false, 20),
    ('Layout', 'Single Portrait & Dates', 'single_portrait', 0, true, 10),
    ('Layout', 'Multi-Photo Memory Collage', 'photo_collage', 1000, false, 20),
    ('Finish', 'Anti-Glare Satin Mount', 'anti_glare_satin', 0, true, 10)
) as v(option_group, label, value, price_delta_pence, is_default, sort_order)
where p.slug = 'tribute-photo-easel-board'
  and not exists (
    select 1 from public.product_options po
    where po.product_id = p.id
      and po.option_group = v.option_group
      and po.value = v.value
  );

insert into public.product_options (product_id, option_group, label, value, price_delta_pence, is_default, sort_order)
select p.id, v.option_group, v.label, v.value, v.price_delta_pence, v.is_default, v.sort_order
from public.products p
cross join (
  values
    ('Binding', 'Hardback Linen Purple Thistle', 'linen_thistle', 0, true, 10),
    ('Binding', 'Hardback Charcoal Slate', 'linen_charcoal', 0, false, 20),
    ('Pages', '60 Archival Cream Pages', '60_pages', 0, true, 10),
    ('Pages', '100 Archival Cream Pages', '100_pages', 1200, false, 20),
    ('Personalisation', 'Printed Title Page & Ribbon', 'title_page', 0, true, 10),
    ('Personalisation', 'Matching Presentation Slipcase', 'slipcase', 1600, false, 20)
) as v(option_group, label, value, price_delta_pence, is_default, sort_order)
where p.slug = 'memory-condolence-book'
  and not exists (
    select 1 from public.product_options po
    where po.product_id = p.id
      and po.option_group = v.option_group
      and po.value = v.value
  );

-- 4. Initial CMS Pages
insert into public.pages (slug, title, excerpt, content_md, meta_title, meta_description, is_published)
values
  (
    'about-us',
    'About Purple Thistle Print',
    'Over 20 years of trusted local printing and stationery craftsmanship rooted in Bearsden and serving families across Greater Glasgow.',
    E'## Over 20 Years Rooted in Bearsden\n\nPurple Thistle Print has its origins in **Bearsden, Glasgow** (Bearsden Cross & Drymen Road area), where our team spent more than **20 years**—and over 25 years of high-street print and stationery heritage—earning the trust of local families, schools, and community organisations.\n\nFollowing the transition from our traditional Bearsden shopfront to a dedicated modern digital studio, we continue to serve Bearsden, Milngavie, East Dunbartonshire, and Greater Glasgow with the same personal attention, careful typesetting, and dependable turnaround locals have relied on for decades.\n\n### How We Work With Families & Funeral Directors\n\n- **Dedicated proof inspection:** Every photograph, hymn verse, and date is checked carefully before a digital PDF proof is shared in your Member Portal.\n- **Calm, unhurried revisions:** Need family members in different cities to review wording? Share your PDF proof and request changes as many times as needed prior to approval.\n- **Bearsden & West of Scotland reliability:** Whether collecting locally or arranging delivery to a crematorium or funeral parlour, we print to dependable deadlines.\n\n### Personal Quote & Platform Support\n\nFor current pricing updates or bespoke stationery requests, please call our studio desk or email **sales@purplethistleprint.com**. Our online client ordering portal and CMS platform are supported alongside **cankalsoftware.com** so families and staff always have fast, dependable tools.',
    'About Us | Purple Thistle Print Bearsden & Glasgow',
    'Over 20 years of local printing and funeral stationery heritage rooted in Bearsden, serving families and funeral directors across Glasgow.',
    true
  ),
  (
    'turnaround-and-delivery',
    'Glasgow Turnaround & Delivery',
    '24-hour print turnaround, urgent same-day options, local collection, and courier dispatch.',
    E'## Priority Funeral Print Schedules\n\nBecause funeral services run to fixed dates, every memorial order receives priority scheduling in our studio.\n\n### Standard & Same-Day Turnaround\n\n- **Orders of Service, Invitations & Bookmarks:** Standard 24-hour printing once your digital PDF proof is approved.\n- **Urgent Same-Day Glasgow Print:** Available by arrangement for morning proof approvals when a service is taking place the following morning.\n- **Condolence Books & Thank-You Cards:** Typically ready within 48 hours of final sign-off.\n\n### Collection & Delivery Options\n\n1. **Glasgow Studio Collection (Call for update):** Collect directly at an agreed pickup window.\n2. **Bearsden & Glasgow Local Delivery (Call for update):** Hand-delivery across Bearsden, Milngavie, West End, Southside, and local crematoria or funeral directors.\n3. **Tracked UK Courier (Call for update):** Secure boxed next-working-day courier delivery across Scotland and the rest of the UK.\n\nFor current pricing updates, call our print desk or email **sales@purplethistleprint.com**.',
    'Turnaround & Delivery | Purple Thistle Print Glasgow',
    'Fast 24-hour funeral order of service printing with Bearsden & Glasgow collection and West of Scotland delivery.',
    true
  ),
  (
    'paper-stock-guide',
    'Paper Stock & Finishing Guide',
    'Compare 300gsm Silk, 350gsm Warm Uncoated, and Ivory Hammered card stocks.',
    E'## Choosing the Right Card & Paper Finish\n\nEvery booklet and memorial keepsake is printed on archival-feel heavyweight stocks selected for portrait clarity and dignified handling.\n\n### 1. 300gsm Smooth Silk (Most Popular)\n\n- Subtle satin sheen that brings out crisp detail in colour and black-and-white family photographs.\n- Ideal for 4pp to 16pp Orders of Service and invitation cards.\n\n### 2. 350gsm Warm Uncoated\n\n- Soft, glare-free matte surface with warm natural whiteness.\n- Easy to write personal notes inside, making it ideal for Thank-You cards and classic typographic covers.\n\n### 3. 300gsm Ivory Hammered\n\n- Traditional lightly textured hammered surface in soft warm ivory.\n- Suited to formal church services, traditional poetry, and heritage borders.\n\n### Protective Finishing\n\n- **Saddle-Stitched Booklets:** Creased cleanly and double-stapled flat for 8pp, 12pp, and 16pp Orders of Service.\n- **Laminated Memorial Bookmarks:** Sealed in 400gsm matt or velvet soft-touch lamination to stay treasured for years.',
    'Paper Stock Guide | Purple Thistle Print Glasgow',
    'Explore 300gsm and 350gsm silk, uncoated, and hammered card stocks for funeral stationery.',
    true
  )
on conflict (slug) do update
  set title = excluded.title,
      excerpt = excluded.excerpt,
      content_md = excluded.content_md,
      meta_title = excluded.meta_title,
      meta_description = excluded.meta_description,
      is_published = excluded.is_published;

-- 5. Initial Bereavement Guides (CMS Posts)
insert into public.posts (slug, title, excerpt, content_md, is_published, published_at)
values
  (
    'what-to-include-in-a-funeral-order-of-service',
    'What to Include in a Funeral Order of Service Booklet',
    'A gentle page-by-page checklist covering cover portraits, music, readings, tributes, and back-cover acknowledgements.',
    E'## A Calm Page-by-Page Guide\n\nPutting together an Order of Service can feel overwhelming. Most Glasgow services fit comfortably into an **8-page** or **12-page** booklet, though **4-page** single-fold cards work well for shorter services.\n\n### Front Cover\n\n- Full name (and any cherished nickname)\n- Dates of birth and passing (or age)\n- Date, time, and venue of the service (crematorium, church, or chapel)\n- A clear, well-lit portrait photograph\n\n### Inside Pages\n\n- **Opening music** and welcome words from the celebrant, minister, or humanist\n- **Hymns or songs** (include full lyrics so guests can join in comfortably)\n- **Readings, poems, or scripture**\n- **Eulogy / Tribute heading** and time for quiet reflection\n- **Committal and closing music**\n\n### Back Cover\n\n- Family thank-you note for attendance, support, and flowers\n- Optional charity donation details or QR/link note\n- Invitation to refreshments or wake reception afterwards',
    true,
    '2026-12-01T10:00:00Z'
  ),
  (
    'preparing-family-photos-for-memorial-printing',
    'Preparing Family Photographs for Memorial Printing',
    'Practical tips on scanning older printed photos, smartphone pictures, and letting our studio check resolution before print.',
    E'## Getting the Best Print Result From Cherished Photos\n\nOlder family photographs or candid phone snapshots often hold the warmest memories. You do not need studio software before ordering—our Glasgow studio inspects every image prior to proofing.\n\n### Simple Ways to Share Clear Images\n\n1. **Send original files:** Upload the original JPEG or PNG rather than a screenshot of a social media thumbnail.\n2. **Photographing a framed print:** If you only have a paper print and no scanner, remove it from glass if safe to avoid glare, place it near soft natural window light, and shoot straight-on.\n3. **Leave crop margin:** Avoid cropping tightly around the head and shoulders—extra background gives us room for balanced cover framing and bleed.\n\n### Free Pre-Print Inspection\n\nEvery order includes a manual image check and a full digital PDF proof inside your Member Portal so you can see exactly how the portrait prints before giving final approval.',
    true,
    '2026-12-03T10:00:00Z'
  )
on conflict (slug) do update
  set title = excluded.title,
      excerpt = excluded.excerpt,
      content_md = excluded.content_md,
      is_published = excluded.is_published,
      published_at = excluded.published_at;

-- ============================================================================
-- 5. Role Promotion Snippet (Run AFTER signing up your Admin & Super Admin)
-- ============================================================================
-- Replace the email addresses below and run in Supabase SQL Editor:
--
--   update public.profiles
--     set role = 'ADMIN'
--     where email = 'owner@purplethistleprint.com';
--
--   update public.profiles
--     set role = 'SUPER_ADMIN', company_name = 'cankalsoftware.com'
--     where email = 'admin@cankalsoftware.com';
-- ============================================================================
