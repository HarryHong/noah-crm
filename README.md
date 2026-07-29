# Noah Auto CRM

A lightweight dealership CRM for managing leads, customers, inventory, follow-ups, and the sales pipeline.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`).

## Included

- Dealership sales dashboard and pipeline overview
- Lead creation, search, and stage management
- Customer directory
- Vehicle inventory and availability
- Follow-up task completion
- Responsive desktop and mobile layouts
- Browser-local persistence (no account or database required)

## Scripts

- `npm run dev` — start the development server
- `npm run build` — type-check and create a production build
- `npm run lint` — run the linter
- `npm run preview` — preview the production build

This initial version stores data in the browser's `localStorage`. A hosted multi-user deployment should replace that layer with authentication and a database.
