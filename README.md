# AuraGear Store (`store_proj`)

A responsive, frontend-only e-commerce web application built with HTML5, CSS3, and Vanilla JavaScript.

## Features
- **Unified Design:** Single external stylesheet (`css/style.css`) with consistent Header and Footer across all 8 pages.
- **Shopping Cart (`js/cart.js`):** Add/remove items, adjust quantities, dynamic line subtotals, centralized `VAT_RATE` calculation, empty cart state, and `localStorage` persistence.
- **Contact Form Validation (`js/validation.js`):** Strict client-side validation using `addEventListener`, real-time error clearing, invalid/valid field styling, character counter, and demo-mode submission feedback.
- **Product Details:** Dedicated pages for all 4 products under `product-details/`.

## Project Structure
- `index.html`, `about.html`, `products.html`, `contact.html`
- `product-details/product-1.html` ... `product-4.html`
- `css/style.css`
- `js/main.js`, `js/cart.js`, `js/validation.js`
- `assets/images/`, `assets/icons/`

## How to Run
Open `index.html` directly in any modern browser, or serve the folder locally:
```bash
npx serve .
```
