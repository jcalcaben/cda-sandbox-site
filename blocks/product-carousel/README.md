# Product Carousel

Horizontal carousel of live catalog products (homepage "Top Sellers"). Rendered by the product discovery
drop-in's `SearchResults` container in its own `scope`, with the shared tile slots from
`scripts/components/product-tile-slots.js` (image link, add to cart, wishlist) — the same tiles as the
product list page.

## Authoring

| Product Carousel | |
|---|---|
| skus | VA01, VA02, VA03, VA04, VA05, VA06 |
| urlpath | *(optional)* category path, e.g. `venia-accessories/venia-scarves`, instead of or in addition to `skus` |
| pagesize | *(optional)* number of products (default: number of SKUs, or 8) |

## Gaps

- **Progress indicator:** `SearchResults` has no carousel or progress UI, so the block adds a small
  progress bar bound to the track's horizontal scroll. Layout (single row, scroll-snap) is CSS only.

## Store configuration

- Product Recommendations units: none exist on this tenant (`recommendations(pageType: CMS)` returns 0),
  which is why this block is used instead of `product-recommendations`. Once a "Top Sellers" unit is
  created in Commerce Admin, the section can switch to `product-recommendations` with its `recid`.
