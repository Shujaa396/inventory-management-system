# Supabase setup for InventoryHub

InventoryHub uses Supabase Auth and PostgreSQL. Each signed-in user owns a separate inventory, enforced by PostgreSQL Row Level Security (RLS).

## 1. Create a Supabase project

1. Create a project at https://supabase.com/dashboard.
2. Choose a strong database password and save it privately.
3. Open **Project Settings → API** (or **Data API**) and copy the Project URL and the publishable/anon key.
4. Never use the `service_role` key in browser code. It bypasses RLS and must remain secret.

## 2. Create the database table and security policies

1. Open **SQL Editor** in the Supabase dashboard.
2. Open `supabase/migrations/001_inventory_items.sql` from this repository.
3. Paste the complete SQL into the editor and run it.
4. Confirm that `public.inventory_items` exists and RLS is enabled.

The migration adds ownership constraints, validation checks, indexes, timestamps, and per-user select/insert/update/delete policies.

## 3. Configure the frontend

1. Open `frontend/supabase-config.js`.
2. Set `url` to your Supabase Project URL.
3. Set `anonKey` to your Supabase publishable/anon key.
4. Commit and deploy the file so the static Vercel frontend can load it.

The publishable/anon key is public by design. It is safe to ship in browser code only when RLS is enabled and policies are correct. Never put the `service_role` key, database password, or another secret in this file.

## 4. Enable authentication

In Supabase **Authentication → Providers**, enable Email. For production, keep email confirmation enabled and configure the project's Site URL and allowed redirect URLs to include your deployed InventoryHub domain and local development URL.

Users can register and sign in through the InventoryHub sign-in panel. If confirmation is enabled, a new user must verify their email before signing in.

## 5. Verify isolation

Create two test accounts. Add products to account A, sign out, and sign in as account B. Account B must not see or modify account A's records. Also test add, edit, delete, search, filtering, and CSV export.

## Deployment and security notes

- The frontend uses the Supabase publishable/anon key only; RLS enforces ownership.
- Never expose the database password or `service_role` key in frontend files, GitHub, or Vercel client-side environment variables.
- Configure production email delivery, Site URL, and redirect URLs before onboarding customers.
- Back up production data using Supabase's supported backup options.
