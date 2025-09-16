# Quotation Management System

This repository contains the source code for a full‑stack **Quotation Management System** built with **Next.js 14**, **TypeScript**, **Prisma ORM** and **Tailwind CSS**.  The application connects to a PostgreSQL database (tested against [Neon](https://neon.tech/)) and implements authentication, a dashboard, CRUD operations for quotations, components and clients, tiered pricing, multi‑currency price books, PDF export and email notifications.

## Features

### Authentication

- **User sign‑up and login** via a credentials provider powered by [NextAuth](https://next-auth.js.org/).  Passwords are salted and hashed with `bcryptjs` before being stored.
- **Session management** is handled by NextAuth using JWTs.  Authenticated users can access protected routes (e.g. the dashboard and CRUD pages).

### Dashboard

- After logging in, users land on a responsive dashboard showing high‑level statistics such as the total number of quotations, components, clients and revenue from accepted quotations.
- The dashboard is implemented as a server component and queries the database through Prisma for real‑time aggregates.

### Quotations CRUD

- Create, read, update and delete quotations.  Each quotation belongs to a specific price book and client and can contain multiple items referencing components.
- Built‑in search and filtering support on the API layer (client, status, date range, price book).  You can extend the listing UI to pass query parameters to `/api/quotations`.
- When creating or updating a quotation, the system looks up the appropriate unit price for each line item based on the quantity and price book (tiered pricing).  Total values are computed on the server.

### Components and Clients CRUD

- Full CRUD endpoints for managing **components** (with code, name, cost and specs) and **clients** (including multiple contacts).
- Simple list and form pages are provided for components.  You can model similar pages for clients and quotations following the same pattern.

### Quotation Templates

- Templates allow you to define reusable sets of components and quantities.  Users can quickly generate new quotations from a template by copying its line items and applying the current tier pricing.
- The API exposes routes to create, read, update and delete templates.  Each template is tied to a price book so that currency and tier pricing are preserved.

### Tiered Pricing

- Tiered pricing is modelled in the database via the `TierPrice` table, which references a `Component` and `PriceBook` along with a `minQuantity` and `unitPrice`.  When computing prices for a quotation, the server selects the tier with the highest `minQuantity` less than or equal to the requested quantity.
- A reusable helper `getUnitPrice` in `utils/pricing.ts` encapsulates this logic and can be reused across routes.

### Multi‑Currency Price Books

- Each `PriceBook` defines a `currency` and can hold its own tier pricing.  Quotations reference a price book and inherit its currency.  You can maintain separate books for different markets (e.g. USD, INR, EUR) and assign different prices per tier.

### PDF Export

- The API supports exporting quotations to PDF via `/api/quotations/:id/export`.  You can request either an `internal` or `external` PDF:
  - **Internal** PDFs include detailed unit prices and optionally apply a percentage markup when computing line totals.
  - **External** PDFs show the summary totals without exposing internal cost breakdowns.
- PDF generation is implemented using [`pdfkit`](https://pdfkit.org/).  The helper `utils/pdf.ts` assembles a simple document with a header and line‑item table.  You can customise the layout further if needed.

### Email Notifications

- Use the `/api/quotations/:id/send` endpoint to email a quotation PDF to a client.  The endpoint accepts JSON containing the recipient address, a message body and PDF options, generates the requested PDF and sends it via [Nodemailer](https://nodemailer.com/).
- SMTP credentials and the default `from` address must be configured via environment variables (see `.env.example`).

### Responsive & Accessible UI

- Pages are styled with **Tailwind CSS**, ensuring a clean and responsive interface.  Semantic HTML elements and form labels are used throughout.  You can further enhance accessibility by adding ARIA attributes where necessary.

## Getting Started

1. **Install dependencies** (requires Node 18 or later and npm).  From the project root run:

   ```bash
   npm install
   ```

2. **Configure environment variables**.  Copy `.env.example` to `.env` and fill in your database URL, NextAuth secret/URL, SMTP settings and email from address.

3. **Run the Prisma migrations** to set up the database schema and generate the Prisma client:

   ```bash
   npx prisma migrate dev --name init
   npx prisma generate
   ```

4. **Start the development server**:

   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:3000`.  Sign up for a new account, then log in to access the dashboard and CRUD pages.

5. **Deploying**: The project is ready for deployment on platforms like [Vercel](https://vercel.com/) or any Node‑compatible hosting provider.  Make sure to set the same environment variables (`DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, SMTP settings) in your deployment environment.  Vercel will automatically build and optimise the Next.js app when you connect your repository.

## Project Structure

```
quotation-system/
├── app/                – Next.js app router (pages, API routes and layouts)
│   ├── api/            – Serverless API route handlers for auth, CRUD, export and email
│   ├── dashboard/      – Dashboard page displaying summary statistics
│   ├── components/     – CRUD UI for components (list, new, edit)
│   ├── login/          – Login form page
│   ├── signup/         – Sign‑up form page
│   └── layout.tsx      – Root layout applying global styles and session provider
├── lib/                – Shared utilities
│   ├── prisma.ts       – Prisma client singleton
│   └── auth.ts         – NextAuth configuration
├── prisma/
│   └── schema.prisma   – Database schema for users, clients, components, price books, quotations and templates
├── utils/
│   ├── pricing.ts      – Helper for computing tiered unit prices
│   ├── pdf.ts          – Generate internal/external quotation PDFs
│   └── email.ts        – Wrapper around Nodemailer for sending emails
├── types/
│   └── next-auth.d.ts  – TypeScript augmentation for NextAuth session/user types
├── package.json        – Project dependencies and scripts
├── tsconfig.json       – TypeScript compiler options
├── tailwind.config.js  – Tailwind CSS configuration
├── postcss.config.js   – PostCSS plugins (Tailwind + Autoprefixer)
├── .env.example        – Sample environment variables
└── README.md           – This file
```

## Extending the Application

This repository provides a solid foundation for a quotation management system.  To fully satisfy bespoke workflows you may wish to:

- Build dedicated list and edit pages for **clients**, **quotations** and **price books** following the pattern used in the `components` directory.
- Add a **search bar** and advanced **filtering** in list pages by passing query parameters to API routes and using `searchParams` in server components.
- Enhance the **PDF layout** with branding, logos and styling via `pdfkit`.  The current implementation intentionally keeps things simple and functional.
- Integrate an external **currency conversion API** if you need to automatically convert totals between currencies when using different price books.  Remember to respect API usage limits and cache responses.
- Implement finer‑grained **authorization** (e.g. admin vs. regular user roles) by adding a `role` column to the `User` model and updating the NextAuth callbacks.

## Contributing

Feel free to fork this project and adapt it to your needs.  Issues and pull requests are welcome!