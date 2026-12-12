# Commerce Storefront

A complete online shop experience built by Ibrahim Khalil Ullah as a portfolio project in December 2026. It runs fully in the browser, from browsing a sample catalogue to a sample order confirmation.

Live demo: https://commerce-storefront-gilt.vercel.app

Source code: https://github.com/ibrahimkhalilullah0007/commerce-storefront

## What it does

Visitors browse twenty sample products across home, kitchen, care, tech and fitness categories, with every price shown in taka. They can search, filter, sort, open product detail, save favourites to a wishlist, build a cart and complete a guided sample checkout with clear validation at each step. The cart and wishlist stay saved in the browser after a refresh.

## Customer journey

For online shoppers in Bangladesh who want clear taka prices and payment on delivery, browsing a sample catalogue.

1. Browse and filter: Search the sample products, then narrow by category, price, rating or offers and sort the results your way.
2. Open a product: Read the detail notes, check the rating and stock, choose a quantity, or save it to your wishlist for later.
3. Build your cart: Add items and adjust quantities in the cart drawer. Your cart and wishlist stay saved after a refresh.
4. Check promo and delivery: Try sample promo code WELCOME10 for ten percent off, and see the delivery charge before you confirm. Delivery becomes free when the subtotal reaches Tk 3,000.
5. Check out and confirm: Add delivery details, choose a payment option for delivery, review the total, then place the sample order. No real payment is taken.

The interface shows when filters are on with a clear all option, keeps a sticky cart summary with the subtotal and free delivery progress in view while shopping, explains the phone and address fields, clears a field error as soon as that field is corrected, and confirms every cart removal.

## Key features

1. A premium shop front with a summary header whose numbers are computed from the sample catalogue, including product count, category count, offer count, average rating and total sample reviews.
2. Search plus category, price band, minimum rating, offers only and wishlist only filters that all work together, with six sort orders.
3. Product cards with star ratings, review counts, offer badges, stock notes and artwork drawn with CSS and inline SVG, so the page needs no external image service.
4. A product detail panel with full notes, saving amount, quantity choice and wishlist saving.
5. A wishlist with heart controls on every card, a header counter and a wishlist only view.
6. A cart drawer with quantity controls, line totals, a free delivery progress bar and clear empty states.
7. Delivery charge logic with two zones: Tk 60 inside Dhaka and Tk 120 outside Dhaka, becoming free when the subtotal reaches Tk 3,000.
8. A sample promo code, WELCOME10, that takes ten percent off the subtotal and shows the saving in the summary.
9. A three step checkout covering delivery details, payment and review, then confirmation, with validation for name, mobile number, address and city before each step can continue.
10. An order summary that always shows subtotal, promo saving, offer saving, delivery and the total to pay, plus a confirmation screen with the key figures.
11. Cart and wishlist persistence through browser storage, and a responsive layout with no sideways scrolling on mobile.

## Stack

1. React with TypeScript for the interface, state and catalogue data.
2. Vite for local development and the production build.
3. Hand written CSS for the design system, cards, drawer, panels and responsive layout.
4. ESLint and Prettier for code quality checks, and Vitest for automated unit tests.

## How to run

1. Open a terminal in this project folder.
2. Run `npm install` to install the packages.
3. Run `npm run dev` to start the local site.
4. Open the local address shown in the terminal.
5. Run `npm run lint`, `npm run format:check` and `npm run build` to verify the project before publishing.

## What it proves to an employer

This project proves product thinking as well as coding skill. Filtering, sorting, wishlist state, cart maths, promo and delivery logic, step by step form validation, saved state and empty states all work together in one calm flow that a shopper can understand at a glance. It also shows care with responsive layout, keyboard focus states and clear copy.

## Architecture

The code is split so the business rules can be read and tested without the interface.

1. `src/data.ts` holds the typed sample catalogue. A product has a brand, category, price in taka, optional offer price, rating, review count, stock, description, detail notes and the colours and shape used to draw its artwork.
2. `src/lib/shop.ts` holds the pure shop logic with no React in it: cart line changes with stock limits, cart totals, offer savings, promo discount, delivery charge by zone with the free delivery threshold, product filtering and sorting, catalogue summary numbers mobile number validation, and that the How it works customer journey section renders with every step.
3. `src/App.tsx` holds the screens and state: shop, product detail, wishlist, cart drawer, three step checkout and confirmation. It calls the logic module for every number it shows, so the interface never does its own maths.
4. `src/styles.css` holds the design system: colour and shadow tokens, typography, cards, drawer, panels, focus states and the responsive breakpoints.
5. Cart and wishlist state persist in browser storage under versioned keys, and stored lines are validated against the catalogue on load, so stale data can never break the page.

Key decisions: no router and no state library, because one screen flow with local state stays easy to review; no image service, because artwork is drawn with CSS and inline SVG; prices and totals are whole taka, rounded once in the logic module.

Honest limitations: the catalogue, stock and orders are sample data in the browser. A production version would add a hosted database and API for products and orders, real inventory checks at checkout, customer accounts with authentication, a payment provider, order tracking and an admin panel. The logic module is written so those services can replace the sample data without changing the rules.

## Tests

Run `npm test` to run the Vitest unit tests. Twenty one tests cover delivery charge zones and the free delivery threshold, promo discount and code checking, cart totals with savings and discount order, stock limits, quantity changes, combined filtering, sorting, catalogue summary numbers mobile number validation, and that the How it works customer journey section renders with every step.

## Sample data note

All products, brands, prices, ratings, reviews and stock counts are sample data created for this portfolio build. No real payment is taken, no real order is placed and no data leaves the browser.
