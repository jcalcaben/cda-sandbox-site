/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-overlay (Venia category callouts).
 * Block table: one row per card, 2 columns: [image | heading + description (+ link)].
 * Source has no links on the callouts.
 */

/**
 * Returns an <img> for the card: a real <img> when present (cleaned HTML),
 * otherwise one built from an inline CSS background-image (live DOM: the
 * callout column carries the photo as its background).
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
  const cells = [];

  const cards = [...element.querySelectorAll('.venia-home-callout')];

  cards.forEach((card) => {
    const img = getImage(card, document);
    const textRoot = card.querySelector('.venia-home-callout-text') || card;

    const body = [];
    textRoot.querySelectorAll('h1, h2, h3, h4, h5, h6, p').forEach((el) => {
      if (el.parentElement && el.parentElement.closest('p')) return;
      if (!el.textContent.trim()) return;
      body.push(el);
    });

    // Preserve a card link if one exists outside the caption
    const link = card.querySelector('a[href]');
    if (link && !textRoot.contains(link) && link.textContent.trim()) {
      const p = document.createElement('p');
      p.append(link);
      body.push(p);
    }

    if (!img && body.length === 0) return;
    cells.push([img || '', body.length ? body : '']);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-overlay', cells });
  element.replaceWith(block);
}
