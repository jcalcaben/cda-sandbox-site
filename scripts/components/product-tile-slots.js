// Shared SearchResults tile slots (product discovery drop-in).
// Used by every product grid (product-list-page, product-carousel) so tiles stay identical.
import { Button, Icon, provider as UI } from '@dropins/tools/components.js';
import { WishlistToggle } from '@dropins/storefront-wishlist/containers/WishlistToggle.js';
import { render as wishlistRender } from '@dropins/storefront-wishlist/render.js';
import * as cartApi from '@dropins/storefront-cart/api.js';
import { tryRenderAemAssetsImage } from '@dropins/tools/lib/aem/assets.js';
import { getProductLink } from '../commerce.js';

import '../initializers/wishlist.js';

function getAddToCartButton(product, labels) {
  const button = document.createElement('div');
  if (product.typename === 'ComplexProductView') {
    // Configurable products need option selection: link to the PDP.
    UI.render(Button, {
      children: labels.Global?.AddProductToCart,
      icon: Icon({ source: 'Cart' }),
      href: getProductLink(product.urlKey, product.sku),
      variant: 'primary',
    })(button);
    return button;
  }
  UI.render(Button, {
    children: labels.Global?.AddProductToCart,
    icon: Icon({ source: 'Cart' }),
    onClick: () => cartApi.addProductsToCart([{ sku: product.sku, quantity: 1 }]),
    variant: 'primary',
    disabled: !product.inStock,
  })(button);
  return button;
}

/**
 * Returns the SearchResults slots shared by all product grids.
 * @param {object} labels placeholders (fetchPlaceholders())
 */
export default function getProductTileSlots(labels) {
  return {
    ProductImage: (ctx) => {
      const { product, defaultImageProps } = ctx;
      const anchorWrapper = document.createElement('a');
      anchorWrapper.href = getProductLink(product.urlKey, product.sku);

      tryRenderAemAssetsImage(ctx, {
        alias: product.sku,
        imageProps: defaultImageProps,
        wrapper: anchorWrapper,
        params: {
          width: defaultImageProps.width,
          height: defaultImageProps.height,
        },
      });
    },
    ProductActions: (ctx) => {
      const actionsWrapper = document.createElement('div');
      actionsWrapper.className = 'product-discovery-product-actions';
      const addToCartBtn = getAddToCartButton(ctx.product, labels);
      addToCartBtn.className = 'product-discovery-product-actions__add-to-cart';
      const $wishlistToggle = document.createElement('div');
      $wishlistToggle.classList.add('product-discovery-product-actions__wishlist-toggle');
      wishlistRender.render(WishlistToggle, {
        product: ctx.product,
        variant: 'tertiary',
      })($wishlistToggle);
      actionsWrapper.appendChild(addToCartBtn);
      actionsWrapper.appendChild($wishlistToggle);
      // replaceWith: boilerplate PLP behavior kept as-is — the tile's actions area is the
      // add-to-cart + wishlist row, which replaces the drop-in's default actions node.
      ctx.replaceWith(actionsWrapper);
    },
  };
}
