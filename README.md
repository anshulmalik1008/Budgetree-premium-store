# Aryavart Farms Store

A responsive farm and herbal pantry storefront built with Next.js, React, Tailwind CSS and Prisma. The store includes a rotating short video campaign carousel, searchable and sortable collections, product details, wishlist, shopping bag, checkout, order tracking and customer accounts. Existing admin and external catalogue tools remain available under `/admin`.

## Run locally

1. Install Node.js 20.19+ and run `npm ci`.
2. Run `npm run dev` and open http://localhost:3000.

Without a database the storefront uses clearly labelled sample products. The preview includes 23 farm products across eight categories, with search suggestions and Hindi search aliases. The supplied ghee, moringa and logo images are included. Additional packshots, banner clips and prices are illustrative previews. Demo checkout and tracking work on the same browser and device. Demo orders are stored locally and never create payments or shipments. Wishlist and shopping bag are also stored on the current device.

## Connect a PostgreSQL database

Create a `.env` file with the following values.

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
AUTH_SECRET="a-long-random-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Run `npx prisma generate` and `npx prisma migrate deploy` against your intended database. Create an admin with `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 12 characters) set in the environment, then run `npm run create-admin`. Remove the password from your environment afterwards. Sign in at `/admin/login` and add or sync active products. The storefront reads active local products in the eight categories defined by `storeCategories` from PostgreSQL. Legacy categories remain available to administrators and historical orders, but are excluded from the storefront and new customer orders. If the database is unavailable or has no active products in these categories, the labelled preview collection is shown.

Real checkout supports cash on delivery and creates an order in PostgreSQL. Prices and stock are checked on the server. A payment gateway and shipping provider are not configured. Set a public HTTPS application URL in production and keep credentials out of source control.

## Checks

Run `npm test`, `npx tsc --noEmit` and `npm run build`. The storefront pages are at `/`, `/shop`, `/wishlist`, `/cart`, `/checkout`, `/account` and `/track-order`.
