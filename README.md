# Little Market — Mini E-Commerce App

A friendly, responsive mini shop built as a beginner-friendly frontend capstone. Browse a small collection, add favorites to your bag, and preview a demo order before placing it.

## Features

- Ten product cards rendered from JavaScript product objects.
- Search by product name, filter by category, and sort by price.
- Shopping bag with live item count, quantity controls, remove buttons, and subtotals.
- Cart saved in `localStorage`, so it is still there after a refresh.
- Checkout preview with a 5% tax calculation and a flat ₹99 shipping fee.
- Confirmation toast, helpful empty states, and a responsive layout.
- Keyboard-friendly controls, visible focus states, and accessible labels.

## Tech used

- HTML5 for the page structure and accessible controls.
- CSS3 for the responsive layout, visual design, and transitions.
- Vanilla JavaScript for rendering, filtering, cart calculations, and storage.

No frameworks, libraries, build tools, or installation are required. The Google Fonts are optional; the page falls back to sans-serif fonts if they are unavailable.

## Project structure

```text
mini-e-commerce-app/
├── index.html
├── style.css
├── script.js
└── README.md
```

## How to run

1. Download or copy all four files into the same folder.
2. Open `index.html` in a browser.
3. Browse the products, add an item, and select **Checkout** to preview a demo order.

You can also open the folder in VS Code and use the built-in browser or any simple local static server.

## Screenshot

_Add a screenshot of the app here after running it._

## What I learned

- How to keep product data separate from HTML and render UI with JavaScript.
- How to update a cart without creating duplicate product entries.
- How to calculate totals from product prices and quantities.
- How to save and restore small pieces of state with `localStorage`.
- How to make a responsive interface more accessible with semantic elements, keyboard behavior, and clear labels.

## How the cart works

The `cart` array stores only a product `id` and its `quantity`. When someone adds an item, `addToCart` checks whether that ID is already in the array: it increases the quantity if found, or adds a new entry otherwise. `updateCart` looks up each product in the product list, recalculates the item count and subtotal, redraws the cart panel, and calls `saveCart` to keep the cart in `localStorage`. On the next page load, `loadCart` restores valid entries. The checkout preview uses the same cart data to calculate subtotal, 5% tax, ₹99 shipping, and the final total.
