# InventoryHub — Inventory Management

InventoryHub is a responsive inventory dashboard built with HTML, CSS, and vanilla JavaScript. It supports product management, stock monitoring, search, filtering, and CSV export.

## Project status

InventoryHub supports two modes:

- **Supabase cloud mode:** Email authentication and PostgreSQL persistence. Each signed-in user can access only their own inventory through database-enforced Row Level Security (RLS).
- **Demo mode:** If Supabase is not configured, the app runs with sample data and browser `localStorage`. This mode is limited to the current browser and device.

The Supabase integration is ready to configure. A live Supabase project must be created and its Project URL and publishable/anon key added to `frontend/supabase-config.js` before cloud mode can be used.

## Features

- Dashboard metrics for product count, units in stock, inventory value, and low-stock alerts
- Email sign-up and sign-in through Supabase Auth
- Persistent PostgreSQL inventory records
- Per-user data isolation enforced by PostgreSQL RLS
- Add, edit, and delete products
- Search by product name, SKU, or category
- Filter by category and stock status
- Configurable low-stock thresholds
- CSV export
- Responsive desktop and mobile layout
- Form validation and duplicate-SKU checks
- Browser-only demo fallback when cloud credentials are not configured

## Tech stack

- Frontend: HTML5, CSS3, vanilla JavaScript
- Authentication: Supabase Auth (email/password)
- Database: Supabase PostgreSQL
- Data security: PostgreSQL Row Level Security
- Tests: Node.js built-in test runner

## Configure Supabase

Follow [SUPABASE_SETUP.md](SUPABASE_SETUP.md). In summary:

1. Create a Supabase project.
2. Run `supabase/migrations/001_inventory_items.sql` in its SQL Editor.
3. Add the project URL and publishable/anon key to `frontend/supabase-config.js`.
4. Enable email authentication and configure your deployed domain in Supabase Auth URL settings.
5. Deploy the frontend and test with two separate accounts to verify data isolation.

The publishable/anon key is intended for browser use. Never put the Supabase `service_role` key, database password, or other secret in frontend code.

## Run locally

Requirements: Node.js and npm.

From the repository root:

```bash
npm test
npx serve frontend
```

Open the local URL printed by `serve`. For cloud mode, configure `frontend/supabase-config.js` first. Without it, the app runs in demo mode.

## Deploy on Vercel

The existing Vercel project serves the `frontend` directory as a static site. Keep that Root Directory setting. Ensure `supabase-config.js` is present in the deployed frontend with the Supabase Project URL and publishable/anon key. Configure the same deployed domain in Supabase Authentication's Site URL and redirect URL allowlist.

## Database security

The migration creates `public.inventory_items`, validates product values, and enables RLS. All read, insert, update, and delete policies require `auth.uid() = user_id`. The `user_id` foreign key references `auth.users` and is automatically removed when its account is deleted.

## Known limitations

- Authentication currently supports email/password; social login and multi-role staff permissions are not included.
- The app uses the Supabase browser client directly. Database access is protected by RLS; no service-role credential is exposed.
- The demo fallback uses browser storage and is not shared or backed up automatically.
- Inventory values are displayed in USD in the current interface.
- Production email delivery, backups, and account recovery settings should be reviewed in the Supabase project before onboarding real customers.

## Repository

https://github.com/Shujaa396/inventory-management-system

## Author

Syed Shujaa Hussain
