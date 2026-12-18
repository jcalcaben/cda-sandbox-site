/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-banner (Venia "Vacations meet fresh style" promo).
 * Block table: 1 row x 2 columns: [image | dark text panel (H2, copy, CTA)].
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
  const imageCol = element.querySelector('.venia-home-banner-b-image');
  const textCol = element.querySelector('.venia-home-banner-b-content');

  const img = imageCol ? getImage(imageCol, document) : null;

  const text = [];
  const textRoot = (textCol && textCol.querySelector('.text-root-aN9')) || textCol;
  if (textRoot) {
    textRoot.querySelectorAll('h1, h2, h3, h4, h5, h6, p').forEach((el) => {
      if (el.parentElement && el.parentElement.closest('p')) return;
      if (!el.textContent.trim()) return;
      const links = el.tagName === 'P' ? [...el.querySelectorAll('a[href]')] : [];
      if (links.length > 1) {
        links.forEach((a) => {
          const p = document.createElement('p');
          p.append(a);
          text.push(p);
        });
        return;
      }
      text.push(el);
    });
  }

  const cells = [[img || '', text.length ? text : '']];

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-banner', cells });
  element.replaceWith(block);
}
