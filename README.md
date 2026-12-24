# LoopMart (Bechedaw.com) — Client

A full-stack community buy-and-sell marketplace built with Next.js (App Router), TypeScript, Tailwind CSS, Better Auth, and an Express.js + MongoDB backend. Users can browse verified pre-owned and new listings, pay securely with SSLCommerz, track orders, download PDF receipts, and use an AI shopping assistant powered by Google Gemini.

## Live Demo
- **Live Site:** https://bechedaw-client-indol.vercel.app
- **GitHub:** https://github.com/Sadiya646

## Key Features
- **Role-Based Access Control (RBAC):** Dedicated dashboards and protected routes for **Admin**, **Seller**, and **Buyer (User)**.
- **Marketplace & Discovery:** Live category browsing, search, filtering, and pagination powered by backend MongoDB queries.
- **Seller Workflow:** Seller approval system, ad creation/editing, listing moderation, sales tracking, and a dedicated **My Purchases** route (`/dashboard/seller/purchases`).
- **Orders, Payments & Receipts:** SSLCommerz payment integration, order status timeline (`pending` → `confirmed` → `shipped` → `delivered`), buyer order cancellation, and print-friendly **PDF Receipt Download** (`window.print()`).
- **Admin Dashboard:** User management (block/unblock with force-logout, promote to seller), seller approvals, listing/category/order/review moderation, transactions, and analytics with MongoDB aggregation pipelines.
- **Reviews & Wishlist:** Verified buyers can leave reviews once per delivered order and save listings to their wishlist with real-time navbar count updates.
- **AI Shopping Assistant:** Integrated Google Gemini API assistant to help users discover products.
- **Polished UX:** Reusable `ConfirmModal` dialogs for sensitive actions (delete, cancel, block/unblock, promote), custom `404` (`not-found.tsx`), `/unauthorized`, and `/terms` pages.

## Test Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@loopmart.com` | `YourAdminPassword123` |
| **Seller** | `seller@loopmart.com` | `YourSellerPassword123` |
| **Buyer (User)** | `buyer@loopmart.com` | `YourBuyerPassword123` |

## Tech Stack & npm Packages
- **Framework:** `next` (App Router), `react`, `react-dom`, `typescript`
- **Styling & UI:** `tailwindcss`, `lucide-react`, `sonner` (toast notifications)
- **Authentication:** `better-auth` (JWT & session management)
- **Other Core Utilities:** `clsx`, `tailwind-merge` (if used for styling helpers)

## Getting Started (Local)
```bash
npm install
npm run dev
