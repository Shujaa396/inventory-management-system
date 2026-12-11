# InventoryHub — Inventory Management

InventoryHub is a responsive inventory dashboard built with HTML, CSS, and vanilla JavaScript. It helps a small business track products, quantities, stock thresholds, and estimated inventory value through a clean browser-based interface.

## Project status

The current deployable frontend is a **single-browser demo**. Product records are stored in the browser with `localStorage`; they are not synchronized between devices or users.

The repository also contains an Express API prototype in `backend/`. That prototype currently stores records in server memory and is **not connected to the frontend**. Its data resets when the server restarts, so it must not be treated as production persistence.

## Features

- Dashboard metrics for product count, units in stock, inventory value, and low-stock alerts
- Add, edit, and delete products
- Search by product name, SKU, or category
- Filter by category and stock status
- Configurable low-stock thresholds
- CSV export
- Responsive desktop and mobile layout
- Browser-based persistence using `localStorage`
- Form validation and duplicate-SKU checks

## Tech stack

- Frontend: HTML5, CSS3, vanilla JavaScript
- Browser storage: `localStorage`
- API prototype: Node.js and Express

## Run the frontend locally

Requirements: Node.js and npm (for the optional static server).

Open `frontend/index.html` directly in a browser, or run:

```bash
npx serve frontend
```

## Run the API prototype

```bash
cd backend
npm install
npm start
```

The prototype listens on `http://localhost:5000` and currently exposes:

- `GET /api/inventory` — returns the in-memory inventory list
- `POST /api/inventory` — appends a submitted item to the in-memory list

This API is a learning prototype: it currently has no database, authentication, request validation, or durable storage, and it is not wired into the dashboard.

## Deploy the frontend on Vercel

The Vercel project is configured to use `frontend` as its Root Directory and serve it as a static site. Push changes to the deployment branch to trigger a deployment.

## Data and production-readiness notes

- Browser data belongs to the current browser profile on the current device.
- Clearing browser storage can remove locally saved inventory.
- CSV export is available as a manual backup.
- The current Express API uses process memory and is not suitable for production data.
- Do not enter real customer, supplier, or commercially sensitive information into this demo.

## Planned improvements

1. Add automated tests for product validation, stock status, calculations, and CSV export.
2. Add a persistent database-backed API and connect the frontend to it.
3. Add authentication and role-based access before enabling shared business data.
4. Add server-side validation, structured errors, and deployment configuration.
5. Add screenshots and a short product walkthrough for the project portfolio.

## Repository

https://github.com/Shujaa396/inventory-management-system

## Author

Syed Shujaa Hussain
