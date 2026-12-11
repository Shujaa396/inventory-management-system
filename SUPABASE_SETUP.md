# Supabase setup for InventoryHub

InventoryHub uses Supabase Auth and PostgreSQL. Each signed-in user owns a separate inventory, enforced by PostgreSQL Row Level Security (RLS).

## 1. Create a Supabase project

1. Create a project at https://supabase.com/dashboard.
2. Choose a strong database password and save it privately.
3. Open **Project Settings → API** (or **Data API**) and copy the Project URL and the publishable/anon key.
4. Do not use the `service_role` key in browser code. It bypasses RLS and must remain secret.

## 2. Create the database table and security policies

1. Open **SQL Editor** in the Supabase dashboard.
2. Open `supabase/migrations/001_inventory_items.sql` from this repository.
3. Paste the complete SQL into the editor and run it.
4. Confirm that `public.inventory_items` exists and RLS is enabled.

The migration adds ownership constraints, validation checks, indexes, timestamps, and per-user select/insert/update/delete policies.

## 3. Configure the frontend

1. Copy `frontend/supabase-config.example.js` to `frontend/supabase-config.js`.
2. Paste the Project URL and publishable/anon key into that file.
3. Keep `supabase-config.js` out of Git. It is already listed in `.gitignore`.
4. Deploy the updated frontend.

The browser key is public by design; database safety comes from Auth plus RLS, not from hiding this key.

## 4. Enable authentication

In Supabase **Authentication → Providers**, enable Email. For production, keep email confirmation enabled and configure the project's Site URL and allowed redirect URLs to include your deployed InventoryHub domain and local development URL.

Users can register and sign in through the InventoryHub sign-in panel. If confirmation is enabled, a new user must verify their email before signing in.

## 5. Verify isolation

Create two test accounts. Add products to account A, sign out, and sign in as account B. Account B must not see or modify account A's records. Also test add, edit, delete, search, filtering, and CSV export.

## Deployment notes

- Add `frontend/supabase-config.js` locally or through your deployment process; do not commit real project keys.
- The publishable/anon key is safe to expose only while RLS is correctly enabled and policies are in place.
- Never expose the database password or `service_role` key in frontend files, GitHub, or Vercel client-side environment variables.
- Back up production data using Supabase's supported backup options.
