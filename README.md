## Maa Vindhyavasini Storefront

Modern-yet-traditional e-commerce experience for Maa Vindhyavasini Flour & Oil Limited. The app is split into a customer-facing storefront and an admin cockpit that mirrors the SRS requirements around Razorpay payments, OTP logins, stock control, and PDF-ready invoices.

### Feature Map

- **Customer storefront**: Hero storytelling, featured products carousel, variant-aware product cards, nutritional ledger, milling process timeline, testimonials, OTP login preview, address/order history management, and a cart drawer with pin-code validation + Razorpay simulation.
- **Amazon-inspired chrome**: Dual-layer dark header with delivery picker + search bar, horizontal deal shelves, category tiles, and card-based product grid that mirror marketplace UX expectations.
- **Shopping cart**: Slide-out drawer with quantity edits, automatic stock checks, saved delivery addresses, pin-code validation, payment mode selection (UPI / Card / Netbanking), and instant confirmation splash that mimics SMS/Email/WhatsApp notifications.
- **Admin dashboard**: Revenue widgets, low-stock alerts, multi-image inventory uploader, automatic stock deduction messaging, order filters (Pending → Delivered), manual status updates, tracking ID capture, print-ready invoices, and configurable 2FA toggle.
- **Mobile experience**: Sticky quick-action dock, swipeable sections (hero badges, featured nutrition, process timeline, stories), and tap-friendly OTP/profile forms so handheld shoppers can check out effortlessly.
- **Tech architecture**: Next.js 14 App Router + TypeScript + Tailwind CSS v4, with services that simulate Supabase/PostgreSQL data and Razorpay orders. Cart state hydrates from localStorage to resemble logged-in shoppers.
- **Tooling**: ESLint, Prettier, Vitest, and coverage via V8 for fast unit tests (see `tests/pincode.test.ts`).

### Getting Started

1. Update `.env.local` with your Supabase project credentials:
	- `NEXT_PUBLIC_SUPABASE_URL` → Project settings ▸ API ▸ URL
	- `NEXT_PUBLIC_SUPABASE_ANON_KEY` → Project settings ▸ API ▸ anon public key
	- `SUPABASE_SERVICE_ROLE_KEY` → Project settings ▸ API ▸ service_role key (keep this server-only; never expose in the browser)
2. Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Visit http://localhost:3000 for the storefront or http://localhost:3000/admin for the admin console.

### Quality & Tooling

- `npm run lint` – ESLint (Next.js config)
- `npm run test` – Vitest runs utility specs, coverage is emitted to `coverage/`
- `npm run format` – Prettier across the repo

### Directory Highlights

- `src/lib/data/` – Mock catalog, sales metrics, orders, and serviceable pin codes
- `src/lib/services/storefrontService.ts` – Catalog helpers, Razorpay + stock simulators
- `src/context/cart-context.tsx` – Cart provider with localStorage persistence
- `src/components/storefront/` – Hero, carousel, catalog grid, nutrition ledger, OTP/profile panels, stories, and process timeline
- `src/components/cart/CartDrawer.tsx` – Validated checkout pipeline with Razorpay simulation
- `src/app/admin/page.tsx` – Admin dashboard fulfilling REQ-10 through REQ-16

### Deployment Notes

- Frontend: Vercel is the recommended target (Next.js optimizations baked in)
- Backend/data: Swap the mock service layer with Supabase (PostgreSQL) or a dedicated Node API when integrating Razorpay webhooks + order persistence
- Security: Enforce HTTPS, keep Razorpay keys server-side, and wire 2FA to your identity provider before going live

### Next Steps

1. Connect actual Supabase tables for Users, Products, Orders, and Order_Items
2. Replace the Razorpay simulator with real payment intents + webhook listeners
3. Plug admin actions into authenticated API routes (Next.js server actions) with RBAC
4. Harden form and file validation, plus add e2e coverage via Playwright or Cypress
