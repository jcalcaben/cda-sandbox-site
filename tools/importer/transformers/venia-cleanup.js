/* eslint-disable */
/* global WebImporter */

/**
 * Venia (Magento PWA Studio) cleanup transformer.
 * Removes storefront chrome so only the CMS article content remains.
 * Selectors are taken from migration-work/cleaned.html.
 */
export default function transform(hookName, element, payload) {
  if (hookName === 'beforeTransform') {
    // Site chrome that could interfere with block matching.
    WebImporter.DOMUtils.remove(element, [
      // Off-canvas navigation drawer (category tree, switchers, auth bar)
      'aside.navigation-root-4eU',
      // Store/currency switcher bar above the header
      '.header-switchersContainer-3zb',
      // Main header (logo, mega menu, search/account/cart triggers, mini-cart)
      'header.header-root-bbN',
      '.pageLoadingIndicator-root_absolute-kYi',
      // Footer
      'footer.footer-root-TJu',
      // Overlay mask and toast container
      'button.mask-root-c6p',
      '.toastContainer-root--DS',
      '#toast-root',
      // Empty Page Builder dynamic block placeholders
      '.dynamicBlock-root-jVc.empty_hidden',
      // Lazy-load placeholder images (data: SVG); the loaded image sibling is kept
      'img.image-placeholder-XTV',
      // Non-content elements
      'script',
      'style',
      'noscript',
      'link',
      'iframe',
    ]);
  }

  if (hookName === 'afterTransform') {
    // Any remaining chrome / non-authorable elements.
    WebImporter.DOMUtils.remove(element, [
      'header',
      'footer',
      'nav',
      'aside',
      'form',
      'button',
      'input',
      'source',
    ]);

    // Strip tracking / framework attributes.
    element.querySelectorAll('*').forEach((el) => {
      [...el.attributes].forEach((attr) => {
        const n = attr.name;
        if (
          n === 'onclick'
          || n === 'onload'
          || n.startsWith('data-track')
          || n.startsWith('data-analytics')
          || n.startsWith('data-gtm')
        ) {
          el.removeAttribute(n);
        }
      });
    });
  }
}
