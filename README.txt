MISKAR — Luxury Arabian Attar landing page (static HTML)
=========================================================
Open index.html through a local server (e.g. `npx serve` or VS Code Live Server).
Opening via file:// works for most parts, but browsers may block canvas frames/video.

Brand: Hanken Grotesk (Regular/Medium/Semibold, bundled), colours #5C1700 / #000000 / #FFFFFF.
Logo wordmark uses Bebas Neue (condensed, bundled) to match the reference.

Sections
 1. Preloader (wordmark fill) -> Hero (exact reference layout: grid lines, title, 2 buttons,
    3 thumbnails; first thumbnail opens the brand film). Desktop: cinemagraph video loop; mobile: portrait still.
 2. Statement (words light up on scroll) + counters
 3. Collections (Oud, Floral, Musk, Amber & Woods) -> click filters the shop
 4. THE MAKING — scroll-scrubbed film (308 frames) of Royal Oud: raw agarwood -> copper soak ->
    distillation -> first drop -> hand-filled crystal bottle. 5 chapters, clickable rail, progress bar,
    end card with Add to bag. Desktop frames 1600x900, mobile 720x960 (assets/frames/d, /m).
 5. Shop grid: 8 attars, filters, 3/6/12 ml size toggle with live price, wishlist, add to bag
 6. Spotlight: Royal Oud with rotating notes ring, floating note chips, quantity
 7. Origins: pinned horizontal scroll (forests, Taif roses, souq, atelier)
 8. Gift set, promises, boutique (zoom-out), newsletter, footer wordmark fill
 + Bag drawer (in-memory), toast, film modal, custom cursor, mobile full-screen menu.

Tech: GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.13 (bundled in assets/vendor). No build step.
Prices are placeholders (AED). All images and film are AI-generated for this concept.

WooCommerce port: product array `P` in assets/js/app.js maps to variable products
(attribute: size 3/6/12 ml); addToBag() -> POST /wp-json/wc/store/v1/cart/add-item.
