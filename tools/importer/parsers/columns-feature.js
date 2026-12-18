/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-feature (Venia "Signature Heels" promo).
 * Block table: 1 row x 2 columns: [text (H2, H3, copy, CTAs) | product image].
 */

/**
 * Returns an <img> for the column: a real <img> when present (cleaned HTML),
 * otherwise one built from an inline CSS background-image (live DOM: Page
 * Builder renders these images as backgrounds).
 */
function getImage(root, document) {
  const real = [...root.querySelectorAll('img')]
    .find((i) => !/image-placeholder/.test(i.className || '') && !/^data:/.test(i.getAttribute('src') || ''));
  if (real) return real;
  const candidates = [root, ...root.querySelectorAll('[style*="background"]')];
  for (let i = 0; i < candidates.length; i += 1) {
    const style = candidates[i].getAttribute && candidates[i].getAttribute('style');
    if (!style) continue;
    const m = style.match(/background(?:-image)?\s*:[^;]*url\(\s*(['"]?)([^'")]+)\1\s*\)/i);
    if (m && m[2] && !/^data:/.test(m[2])) {
      const img = document.createElement('img');
      img.src = m[2];
      img.alt = '';
      return img;
    }
  }
  return null;
}

export default function parse(element, { document }) {
  const textCol = element.querySelector('.venia-home-banner-a-content');
  const imageCol = element.querySelector('.venia-home-banner-a-image');

  const text = [];
  const textRoot = (textCol && textCol.querySelector('.text-root-aN9')) || textCol;
  if (textRoot) {
    textRoot.querySelectorAll('h1, h2, h3, h4, h5, h6, p').forEach((el) => {
      if (el.parentElement && el.parentElement.closest('p')) return;
      if (!el.textContent.trim()) return;
      // CTA links are collected separately below (one paragraph per button)
      if (el.tagName === 'P' && el.querySelector('a[href]')
        && el.textContent.trim() === [...el.querySelectorAll('a[href]')].map((a) => a.textContent.trim()).join(' ').trim()) return;
      text.push(el);
    });
  }
  // CTAs (Page Builder buttons): each link in its own paragraph. Both CTAs share the
  // same href on the source, so separate paragraphs keep the importer from merging them.
  const ctaLinks = textCol ? [...textCol.querySelectorAll('a[href]')]
    .filter((a) => a.textContent.trim() && !a.closest('h1, h2, h3, h4, h5, h6')) : [];
  // Each CTA in its own paragraph (one button each). Known limitation: the importer's
  // markdown conversion merges adjacent links that share an href, and both CTAs point to
  // /shop-the-look.html on the source, so the saved page needs them split after import.
  ctaLinks.forEach((a) => {
    const p = document.createElement('p');
    const link = document.createElement('a');
    link.href = a.getAttribute('href');
    link.textContent = a.textContent.trim();
    p.append(link);
    text.push(p);
  });

  const img = imageCol ? getImage(imageCol, document) : null;

  const cells = [[text.length ? text : '', img || '']];

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-feature', cells });
  element.replaceWith(block);
}
