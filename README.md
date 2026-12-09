# CAFE BARBEQUE — Premium Grill Café Website

Next.js 15 customer storefront and private admin dashboard for CAFE BARBEQUE, Kundara, Kerala.

## Implemented
- Luxury charcoal / antique-gold responsive storefront.
- Live menu loaded from Supabase `public.products`.
- Cart with quantity controls and WhatsApp order handoff.
- Unique order reference generated at checkout.
- Separate `/admin` route, not linked in public navigation.
- Supabase Auth sign-in with an explicit `profiles.role = 'admin'` check.
- Admin can create, edit, hide/show and delete menu items, upload food photos, and upload the restaurant's existing logo.
- Supabase Storage bucket and RLS policies configured by migrations.

## Vercel environment
The connected Vercel project already has:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_RESTAURANT_PHONE`

Only the Supabase publishable/anon key belongs in browser code. Never expose a service-role key.

## One-time admin account setup
No Supabase Auth users existed when this repository was checked. Create the owner account in Supabase Dashboard → Authentication → Users → Add user. Then run this in the Supabase SQL Editor, replacing the email with the exact owner account email:

```sql
insert into public.profiles (id, role)
select id, 'admin'
from auth.users
where lower(email) = lower('OWNER_EMAIL_HERE')
on conflict (id) do update set role = 'admin';
```

Then open `/admin` on the website and sign in with that account. Do not enable public self-registration.

## Menu setup
Add the actual restaurant menu and confirmed prices in `/admin`. The database currently has zero products, so the customer menu intentionally shows an empty-menu message until the owner adds real items. Do not treat demo prices as restaurant prices.

## Ordering notes
WhatsApp click-to-chat is configured with the restaurant number from Vercel environment variables. Checkout opens a prefilled order message with a reference number; the customer must press Send in WhatsApp. No order is stored in a separate order-history table yet.

## Before launch
- Create the owner Auth user and assign the admin profile role using the SQL above.
- Upload the official logo and actual food photographs.
- Add the approved menu and exact prices.
- Test admin login, product create/edit/hide/delete, logo upload, mobile layout and WhatsApp handoff.
- Confirm WhatsApp number, opening hours, address and delivery coverage with the restaurant.
