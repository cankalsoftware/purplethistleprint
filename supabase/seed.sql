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
    'Compassionate 24-Hour Funeral Stationery Printing in Glasgow',
    'Free digital PDF proof before we print · Local collection in Glasgow or express courier delivery',
    '{"badge": "Glasgow Specialist Print", "phone": "0141 000 0000", "email": "orders@purplethistleprint.com"}'::jsonb,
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
    '{"eyebrow": "Purple Thistle Print · Continuing Glasgow''s Local Print Heritage", "highlights": ["Same-day & 24-hour Glasgow print turnaround", "Pay online by card or request a proof & pay on approval", "Dedicated support for families & funeral directors"]}'::jsonb,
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
    'Serving Families & Funeral Directors Across Glasgow & the West of Scotland',
    'Formerly operating locally as Purple Edge Graphics, Purple Thistle Print continues a trusted tradition of personal print care across Bearsden, Milngavie, West End, Southside, and Greater Glasgow.',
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
    'Compassionate funeral stationery, orders of service, and memorial keepsakes printed in Glasgow.',
    '{"address": "Glasgow, Scotland (Bearsden & Greater Glasgow Service)", "phone": "0141 000 0000", "email": "orders@purplethistleprint.com", "legacyNote": "Rebranded from Purple Edge Graphics to Purple Thistle Print"}'::jsonb,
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

-- 3. Default Product Options (for Orders of Service & Invitation Cards)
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
    ('Pages / Format', '12 Pages (Saddle-Stitched)', '12pp', 2400, false, 30)
) as v(option_group, label, value, price_delta_pence, is_default, sort_order)
where p.slug = 'funeral-order-of-service-8pp'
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
    'Local Glasgow bereavement & memorial stationery specialists continuing the craft of Purple Edge Graphics.',
    'Purple Thistle Print provides calm, reliable, and compassionate funeral stationery printing in Glasgow and across the West of Scotland.',
    'About Us | Purple Thistle Print Glasgow',
    'Learn about Purple Thistle Print in Glasgow, continuing local memorial stationery and order of service printing.',
    true
  ),
  (
    'turnaround-and-delivery',
    'Glasgow Turnaround & Delivery',
    '24-hour print turnaround, urgent same-day options, local collection, and courier dispatch.',
    'Once your PDF proof is approved inside your Member Portal, we print on priority schedules for Glasgow collection or tracked UK courier delivery.',
    'Turnaround & Delivery | Purple Thistle Print Glasgow',
    'Fast 24-hour funeral order of service printing with Glasgow collection and West of Scotland delivery.',
    true
  ),
  (
    'paper-stock-guide',
    'Paper Stock & Finishing Guide',
    'Compare 300gsm Silk, 350gsm Warm Uncoated, and Ivory Hammered card stocks.',
    'Every funeral booklet and keepsake card is produced on archival-feel heavyweight stocks chosen for portrait clarity and respectful tactility.',
    'Paper Stock Guide | Purple Thistle Print Glasgow',
    'Explore 300gsm and 350gsm silk, uncoated, and hammered card stocks for funeral stationery.',
    true
  )
on conflict (slug) do nothing;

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
