# InventoryHub — Inventory Management

InventoryHub is a responsive inventory management application built with HTML, CSS, and vanilla JavaScript. The production application uses Supabase Authentication and PostgreSQL to provide persistent, account-isolated inventory data.

## Live application

- **Production:** https://inventoryhub-di06v3lha-shujaa396s-projects.vercel.app
- **Vercel project:** https://vercel.com/shujaa396s-projects/inventoryhub
- **Repository:** https://github.com/Shujaa396/inventory-management-system

## Features

- Email/password sign-up, email verification, and sign-in with Supabase Auth
- Persistent inventory records in Supabase PostgreSQL
- Per-user data isolation enforced by PostgreSQL Row Level Security (RLS)
- Add, edit, and delete products
- Dashboard metrics for product count, units in stock, inventory value, and low-stock alerts
- Search by product name, SKU, or category
- Filter by category and stock status
- Configurable low-stock thresholds
- CSV export
- Responsive desktop and mobile layout
- Form validation and duplicate-SKU checks
- Browser-only demo fallback when Supabase is not configured

## Tech stack

- Frontend: HTML5, CSS3, vanilla JavaScript
- Authentication: Supabase Auth (email/password)
- Database: Supabase PostgreSQL
- Data security: PostgreSQL Row Level Security
- Hosting: Vercel
- Tests: Node.js built-in test runner and GitHub Actions

## Architecture and security

The browser uses the Supabase publishable/anon key. Inventory records include an owning `user_id`, and database Row Level Security policies enforce `auth.uid() = user_id` for select, insert, update, and delete operations.

The migration at `supabase/migrations/001_inventory_items.sql` creates the inventory table, ownership constraints, validation checks, indexes, update timestamp trigger, and RLS policies.

Never place a Supabase `service_role` key, database password, SMTP password, or other secret in frontend code or GitHub.

## Configure Supabase

See [SUPABASE_SETUP.md](SUPABASE_SETUP.md) for the full setup guide. In summary:

1. Create a Supabase project.
2. Run `supabase/migrations/001_inventory_items.sql` in the Supabase SQL Editor.
3. Configure `frontend/supabase-config.js` with the Project URL and publishable/anon key.
4. Enable email authentication and configure the deployed domain under Supabase Auth URL settings.
5. Configure a trusted custom SMTP provider for production email delivery.
6. Test authentication, CRUD operations, persistence, and data isolation with separate accounts.

The publishable/anon key is intended for browser use when RLS is correctly configured. Do not expose service-role credentials.

## Run locally

Requirements: Node.js and npm.

From the repository root:

```bash
npm test
npx serve frontend
```

Open the local URL printed by `serve`. For cloud mode, configure `frontend/supabase-config.js` first. Without it, the app runs in browser-only demo mode.

## Deploy on Vercel

The Vercel project is connected to this repository and serves the `frontend` directory. The production deployment is built from `main`. Keep the Vercel Root Directory set to `frontend` and configure the Supabase Site URL and allowed redirect URLs to include the production domain.

## Known limitations

- Authentication currently supports email/password; social login and staff roles are not included.
- Inventory values are currently displayed in USD.
- The demo fallback uses browser storage and is not synchronized or backed up.
- Before onboarding real businesses, review account recovery, email deliverability, database backups, monitoring, and operational support.

## Author

Syed Shujaa Hussain
