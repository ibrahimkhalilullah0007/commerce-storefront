# Commerce Storefront

A complete online shop experience built by Ibrahim Khalil Ullah as a portfolio project in December 2026. It runs on Next.js with the App Router, from browsing a sample catalogue to a sample order confirmation, with a dedicated page for every sample product and a small products API.

Live demo: https://commerce-storefront-gilt.vercel.app

Source code: https://github.com/ibrahimkhalilullah0007/commerce-storefront

## What it does

Visitors browse twenty sample products across home, kitchen, care, tech and fitness categories, with every price shown in taka. They can search, filter, sort, open product detail, save favourites to a wishlist, build a cart and complete a guided sample checkout with clear validation at each step. Each product also has its own page that can be shared by link, and the cart and wishlist stay saved in the browser after a refresh.

## Customer journey

For online shoppers in Bangladesh who want clear taka prices and payment on delivery, browsing a sample catalogue.

1. Browse and filter: Search the sample products, then narrow by category, price, rating or offers and sort the results your way.
2. Open a product: Read the detail notes, check the rating and stock, choose a quantity, or save it to your wishlist for later. The detail panel also links to the full product page.
3. Build your cart: Add items and adjust quantities in the cart drawer. Your cart and wishlist stay saved after a refresh.
4. Check promo and delivery: Try sample promo code WELCOME10 for ten percent off, and see the delivery charge before you confirm. Delivery becomes free when the subtotal reaches Tk 3,000.
5. Check out and confirm: Add delivery details, choose a payment option for delivery, review the total, then place the sample order. No real payment is taken.

The interface shows when filters are on with a clear all option, keeps a sticky cart summary with the subtotal and free delivery progress in view while shopping, explains the phone and address fields, clears a field error as soon as that field is corrected, and confirms every cart removal.

## Key features

1. A premium shop front with a summary header whose numbers are computed from the sample catalogue, including product count, category count, offer count, average rating and total sample reviews.
2. Search plus category, price band, minimum rating, offers only and wishlist only filters that all work together, with six sort orders.
3. Product cards with star ratings, review counts, offer badges, stock notes and artwork drawn with CSS and inline SVG, so the page needs no external image service.
4. A product detail panel with full notes, saving amount, quantity choice, wishlist saving and a link to the full product page.
5. A dedicated page for every sample product, generated ahead of time, with its own title and description for sharing and search.
6. A products API that returns the sample catalogue as JSON and accepts optional category and search filters.
7. A wishlist with heart controls on every card, a header counter and a wishlist only view.
8. A cart drawer with quantity controls, line totals, a free delivery progress bar and clear empty states.
9. Delivery charge logic with two zones: Tk 60 inside Dhaka and Tk 120 outside Dhaka, becoming free when the subtotal reaches Tk 3,000.
10. A sample promo code, WELCOME10, that takes ten percent off the subtotal and shows the saving in the summary.
11. A three step checkout covering delivery details, payment and review, then confirmation, with validation for name, mobile number, address and city before each step can continue.
12. An order summary that always shows subtotal, promo saving, offer saving, delivery and the total to pay, plus a confirmation screen with the key figures.
13. Cart and wishlist persistence through browser storage, and a responsive layout with no sideways scrolling on mobile.

## Stack

1. Next.js 15 with the App Router for routing, server components, static generation and the products API route handler.
2. React 19 with TypeScript for the interface, state and catalogue data.
3. Hand written CSS for the design system, cards, drawer, panels and responsive layout.
4. ESLint and Prettier for code quality checks, and Vitest for automated unit tests.

## How to run

1. Open a terminal in this project folder.
2. Run `npm install` to install the packages.
3. Run `npm run dev` to start the local site.
4. Open the local address shown in the terminal.
5. Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run format:check` and `npm run build` to verify the project before publishing.
6. Run `npm run start` to serve the production build locally after building.

## Rendering map

| Page | Method | Reason |
| --- | --- | --- |
| Home page at `/` | Incremental static regeneration with one hour revalidate | The sample catalogue changes rarely, so shoppers get a fast page that refreshes on a schedule. |
| Product pages at `/products/[slug]` | Static generation at build time with one hour revalidate | Every sample product gets its own shareable page with its own title and description. |
| Products API at `/api/products` | Route handler on request | Filters are read from the request, so each response matches the category and search words supplied. |
| Cart and checkout in `src/App.tsx` | Client components | They need browser storage, form interaction and immediate quantity changes. |

## Before and after

Before, this was a Vite single page app, where one HTML file loaded the whole shop in the browser and every product lived only inside that page. After, the shop runs on Next.js with server components by default and client components only where interaction needs them, so the home page and every product page can be generated ahead of time while the cart, wishlist and checkout stay interactive in the browser.

## What it proves to an employer

This project proves product thinking as well as coding skill. Filtering, sorting, wishlist state, cart maths, promo and delivery logic, step by step form validation, saved state and empty states all work together in one calm flow that a shopper can understand at a glance. It also shows deliberate rendering choices in Next.js, with static pages where the content is stable, a route handler where the request decides the response, and client components only where the browser must hold state. Care with responsive layout, keyboard focus states and clear copy runs through the whole build.

## Architecture

The code is split so the business rules can be read and tested without the interface.

1. `src/app/layout.tsx` is the root server component. It sets the page title and description, loads the shared styles and renders the page content, while the shop keeps its own header and footer.
2. `src/app/page.tsx` is the home server component. It renders the shop and sets the one hour revalidate window.
3. `src/app/products/[slug]/page.tsx` is the product page server component. It builds one static page per sample product, sets a title and description per product and returns a not found response for unknown slugs.
4. `src/app/api/products/route.ts` is the products route handler. It returns the sample catalogue as JSON and applies the optional category and search filters from the request.
5. `src/data.ts` holds the typed sample catalogue and the slug helper used by the product pages and the API. A product has a brand, category, price in taka, optional offer price, rating, review count, stock, description, detail notes and the colours and shape used to draw its artwork.
6. `src/lib/shop.ts` holds the pure shop logic with no React in it: cart line changes with stock limits, cart totals, offer savings, promo discount, delivery charge by zone with the free delivery threshold, product filtering and sorting, catalogue summary numbers and mobile number validation.
7. `src/App.tsx` is the client component that holds the interactive screens and state: shop, product detail, wishlist, cart drawer, three step checkout and confirmation. It calls the logic module for every number it shows, so the interface never does its own maths, and it loads the saved cart and wishlist after mount so the first render matches the generated page.
8. `src/styles.css` holds the design system: colour and shadow tokens, typography, cards, drawer, panels, product page layout, focus states and the responsive breakpoints.
9. Cart and wishlist state persist in browser storage under versioned keys, and stored lines are validated against the catalogue on load, so stale data can never break the page.

Key decisions: server components by default, with client components only where interaction needs them; no state library, because local state with a pure logic module stays easy to review; no image service, because artwork is drawn with CSS and inline SVG; prices and totals are whole taka, rounded once in the logic module.

Honest limitations: the catalogue, stock and orders are sample data. A production version would add a hosted database for products and orders, real inventory checks at checkout, customer accounts with authentication, a payment provider, order tracking and an admin panel. The logic module is written so those services can replace the sample data without changing the rules.

## Tests

Run `npm test` to run the Vitest unit tests. Twenty four tests cover delivery charge zones and the free delivery threshold, promo discount and code checking, cart totals with savings and discount order, stock limits, quantity changes, combined filtering, sorting, catalogue summary numbers, mobile number validation, product slug building with a unique slug for every sample product, and that the How it works customer journey section renders with every step.

## Sample data note

All products, brands, prices, ratings, reviews and stock counts are sample data created for this portfolio build. No real payment is taken, no real order is placed and checkout details never leave the browser.
