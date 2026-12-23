# ShopSphere

ShopSphere is a single Next.js application for price comparison and shopping intelligence. The current phase adds Supabase authentication and the initial database foundation. The dashboard still contains illustrative demo content; product catalogue behavior is not part of this phase.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the Supabase project API settings.
3. Set `NEXT_PUBLIC_SITE_URL` to the app origin. For local development, use `http://localhost:3000`.
4. In Supabase Authentication settings, enable email/password sign-in and set the Site URL plus allowed redirect URL to `http://localhost:3000/auth/callback` (and the deployed callback URL when applicable).
5. Apply the migration with the Supabase CLI (`supabase db push`) or the SQL Editor in the Supabase dashboard.
6. Run `npm run dev` and open `http://localhost:3000`.

The browser receives only the Supabase publishable key (or legacy anon key). Never add a service-role key to a `NEXT_PUBLIC_*` variable or browser code. The app does not need a service-role key for signup, login, route guards, or normal user-owned data access.

## Database and authorization

`supabase/migrations/20261222010000_initial_schema.sql` creates the nine agreed tables: `profiles`, `categories`, `products`, `sellers`, `product_offers`, `price_history`, `wishlists`, `price_alerts`, and `notifications`. Every table has RLS enabled. Public reads are limited to active catalogue/offer rows and price history. User-owned records are scoped to `auth.uid()`. Admin policies check `profiles.role` through the `public.is_admin()` function.

The Auth user insert trigger creates a `profiles` row with the default `user` role. Do not accept a role from signup metadata. Authenticated clients have column-level profile update rights for profile details only; the `role` column is not writable through the normal client API.

To provision the first admin, create and confirm that user through signup, then run this statement in the Supabase SQL Editor as the database owner, replacing the email:

```sql
update public.profiles
set role = 'admin', updated_at = now()
where id = (select id from auth.users where email = 'admin@example.com');
```

The dashboard route calls the server-side auth guard. The admin route checks the database profile role on the server. `proxy.ts` refreshes cookies and applies quick signed-in redirects; it is not the sole authorization layer. Data access remains protected by RLS.

## Authentication smoke test

After configuring Supabase and applying the migration, run `npm run dev`, create an account at `/signup`, and follow the email confirmation link. Confirm the app returns to `/dashboard`, sign out, then sign in at `/login`. A signed-out visit to `/dashboard` should redirect to login. A regular user visiting `/admin` should return to the dashboard; provision an admin using the SQL above to verify admin access.

## Scripts

- `npm run dev` starts the development server.
- `npm run typecheck` checks TypeScript.
- `npm run lint` runs ESLint.
- `npm run build` creates a production build.
