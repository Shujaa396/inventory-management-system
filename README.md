# InventoryHub — Inventory Management

A responsive inventory dashboard built with HTML, CSS and vanilla JavaScript. It is configured for static deployment on Vercel.

## Features
- Dashboard metrics: product count, units in stock, inventory value and low-stock alerts
- Add, edit and delete products
- Search by product name, SKU or category
- Filter by category and stock status
- Configurable low-stock thresholds
- CSV export
- Responsive desktop and mobile layout
- Automatic browser storage using localStorage

## Run locally
Open `frontend/index.html` in a browser, or serve the `frontend` folder with a local static server:

```bash
npx serve frontend
```

## Deploy on Vercel
The Vercel project is configured to use `frontend` as its Root Directory and serve it as a static site. Push changes to `main` to trigger a new deployment.

## Data storage note
This deployable version stores inventory in the current browser using `localStorage`. Data remains in that browser on that device, but it is not shared between users or devices. For shared multi-user inventory, connect a persistent database (for example, Firebase Firestore) and authenticated API access before using it as a production business system.

## Repository
https://github.com/Shujaa396/inventory-management-system

## Author
Syed Shujaa Hussain
