# Molten Stories

Storefront for Molten Stories, a handmade candle shop. Customers browse the catalogue, fill a bag, and send their order over WhatsApp.

Built with React 18, React Router 6 and Vite 5, with [Supabase](https://supabase.com) as the backend (database, admin login and image storage).

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the two values (see "Connecting to the backend")
npm run dev                  # start the dev server
npm run build                # production build into dist/
npm run preview              # serve the production build locally
```

Without `.env.local` the app still starts, but the shop is empty and `/admin` is unavailable, because all product data comes from the database.

## Connecting to the backend

The app reads two variables, in `.env.local` for local work and in the host's environment settings for deployment:

| Variable | Where to find it |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase dashboard → Project Settings → API (Project URL) |
| `VITE_SUPABASE_ANON_KEY` | Same page, the `anon` / publishable key. It is safe to expose. |

Never put the `service_role` / secret key or the database password in this repo or in these variables.

### Use the existing project
Ask the project owner for the URL and anon key. Reading products needs nothing more. To use `/admin` you also need an admin login from the owner. It edits the **live** catalogue, even from your machine.

### Or set up your own project (recommended for development)
1. Create a free Supabase project.
2. In the SQL Editor, run [`supabase/migrations/0001_products.sql`](supabase/migrations/0001_products.sql). It creates the `products` table, the `product-images` storage bucket and the security rules.
3. Under Authentication → Sign In / Providers → Email, keep **Enable email provider** on and turn **Allow new users to sign up** off. The rules treat every signed-in user as an admin, so open sign-ups would let anyone edit products.
4. Under Authentication → Users, add your admin user (email and password, tick Auto Confirm User).
5. Put the project URL and anon key in `.env.local`, sign in at `/admin` and add your products.

## Pages

| Route | Page |
| --- | --- |
| `/` | Home |
| `/shop` | Product catalogue with category filters |
| `/product/:id` | Product detail and gallery |
| `/bag` | Bag and WhatsApp checkout |
| `/about` | About |
| `/contact` | Contact |
| `/admin` | Product management (admin login) |

## How it works

- **Ordering:** there is no payment backend. The bag builds a pre-filled message and opens WhatsApp ([`src/utils/whatsapp.js`](src/utils/whatsapp.js)). Contact details (WhatsApp number, email, Instagram) are defined in that file.
- **Products:** stored in the Supabase `products` table (name, price, collections, description, photo URLs). [`src/data/products.js`](src/data/products.js) only holds the collection names.
- **Images:** photos uploaded in `/admin` go to the `product-images` storage bucket. The original 29 products point to files in `public/img/products/`, served by the site itself.
- **Persistence:** the bag, wishlist and theme (light/dark) are kept in the browser's `localStorage`. Products come from the database.

## Admin

`/admin` signs in with a Supabase Auth email and password. Admins can add, edit, mark out of stock and delete products and upload photos. Out-of-stock products stay in the shop with an "Out of stock" label and can't be bought; this needs [`supabase/migrations/0011_out_of_stock_visible.sql`](supabase/migrations/0011_out_of_stock_visible.sql), which lets visitors read them. Changes appear for all visitors straight away. Security is enforced by the database rules in the migration, not by the browser: anyone can read products, and only signed-in users can write.

## Deployment

The build output is static, so any static host works. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the host's environment settings (for Netlify: Site settings → Environment variables), then redeploy. Vite reads them at build time.

[`public/_redirects`](public/_redirects) rewrites all routes to `index.html` so client-side routing works on hosts that support this format (for example Netlify or Cloudflare Pages).

## Customer accounts

Customers can create an account at `/account` with an email, a username and a password (phone is optional and only stored). They can sign in with either their email or their username, and keep a profile with a saved delivery address that pre-fills the bag. Ordering still works for guests.

Setup (after the first migration):
1. Edit `admin_email` at the top of [`supabase/migrations/0002_profiles_and_admins.sql`](supabase/migrations/0002_profiles_and_admins.sql) and run it in the SQL Editor. It limits product and image writes to the `admins` table and adds the `profiles` table. **Run it before turning sign-ups on**, or every customer account could edit products.
2. Supabase → Authentication → Sign In / Providers → Email: turn **Allow new users to sign up** on.
3. Authentication → URL Configuration: set Site URL to your live site, so confirmation links point to it.
4. Emails: Supabase's built-in sender allows only a handful of emails per hour. Before launch, add a custom SMTP provider (Authentication → Emails → SMTP settings), or turn off **Confirm email**.

To add another admin, insert their user id into `public.admins`.

## Order confirmation email

When an admin changes an order's status from **Placed** to **Confirmed** in `/admin` → Orders, the customer gets a "your order is confirmed" email with their items, total, delivery address and tracking link. The admin sees a note under "Orders" saying whether it was sent.

- Sent once per order, and only for Placed → Confirmed. Other changes (Shipped, Cancelled, flipping an order back and forth) send nothing.
- Only orders placed by a signed-in customer have an email address. **Guest orders can't be emailed**; the admin note says so, and the WhatsApp button still works for them.
- Sent from the [`order-confirmed-email`](netlify/functions/order-confirmed-email.mjs) Netlify function through the shop's Gmail account. It uses the same Netlify environment variables as the welcome email: `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Optional: `SITE_URL` (used in the tracking link; defaults to `https://moltenstories.netlify.app`) and `MAIL_FROM_NAME`.
- Setup: run [`supabase/migrations/0009_order_customer_email.sql`](supabase/migrations/0009_order_customer_email.sql) in the SQL Editor. It adds an admin-only function that looks up a customer's email from their order.
- The function is not served by `npm run dev`; it only runs on Netlify (or with `netlify dev`).

## Product order

In `/admin` → Products, drag a product onto another to change the order it appears in the shop, on the home page and elsewhere. Setup: run [`supabase/migrations/0010_product_order.sql`](supabase/migrations/0010_product_order.sql) in the SQL Editor **before deploying this change**; it adds the `sort_order` column. New products go to the end of the list.



## Photo gallery

The `/gallery` page shows photos of the candle-making journey, newest first, and visitors can tap a photo to see it larger. Admins add photos in `/admin` → Gallery (pick many at once; each is shrunk before upload) and can delete them there. Setup: run [`supabase/migrations/0012_photo_gallery.sql`](supabase/migrations/0012_photo_gallery.sql) in the SQL Editor. It adds the `gallery_photos` table and the `gallery-images` storage bucket, readable by everyone and writable only by admins.

Each photo can have an optional caption (up to 140 characters). Admins type one before uploading (it is used for every photo picked in that batch) or edit it later under each photo in `/admin` → Gallery; it shows under the photo in the gallery and on the home page polaroids (which fall back to the month and year). Setup: also run [`supabase/migrations/0013_gallery_captions.sql`](supabase/migrations/0013_gallery_captions.sql), and do it before deploying this code.

## Instagram feed

The "Follow our little moments" strip on the home page can show your latest Instagram posts. It reads a public JSON feed from a feed service such as [Behold](https://behold.so), set in `VITE_INSTAGRAM_FEED_URL`. Without it, or if the feed can't be reached, the strip shows the static photos in [`InstagramStrip.jsx`](src/components/InstagramStrip.jsx).

1. Create a free account at [behold.so](https://behold.so), choose **Create feed**, and connect `@molten_stories` (works with Creator and Business accounts; no Facebook Page needed).
2. Open the feed and copy its **JSON feed URL** (it looks like `https://feeds.behold.so/XXXXXXXX`). It is public, so it is safe to put in front-end config.
3. Add `VITE_INSTAGRAM_FEED_URL=<that url>` to `.env.local`, and to your host's environment settings (see Deployment), then rebuild.

New posts appear after the feed service refreshes (Behold's free plan checks periodically) plus up to 30 minutes of browser caching. Your Instagram account needs to be public for visitors to open the post links.
