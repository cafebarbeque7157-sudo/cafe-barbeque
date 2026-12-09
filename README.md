# CAFE BARBEQUE — Premium Grill Café Website

Next.js 15 storefront for CAFE BARBEQUE, Kundara, Kerala.

## Current features
- Responsive charcoal / antique-gold customer website.
- Sample menu cards, category filters, cart and WhatsApp click-to-chat order handoff.
- Separate /admin route (not linked in public navigation).
- Supabase Auth sign-in and restaurant logo upload UI.

## Environment
Set in Vercel:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY

Create a public Supabase Storage bucket named cafe-assets and run supabase/setup.sql. Create the authorised admin account in Supabase Authentication.

## Before production
- Verify WhatsApp number in app/page.tsx.
- Confirm menu items/prices and replace sample food photography with owner-approved images.
- Confirm Supabase bucket and auth policies; test logo upload and public logo display.
- Menu content is currently sample frontend data. Add database-backed menu CRUD and persistent order tracking before launch.
- WhatsApp checkout opens a prefilled message; the customer must press Send to transmit it.
- Restrict admin account creation. /admin is unlisted from public navigation but protected by authentication, not by obscurity.
