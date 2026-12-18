/* eslint-disable */
/* global WebImporter */

/**
 * Parser for carousel-hero (Venia home slider, .venia-home-slider).
 * Block table: one row per slide, 2 columns: [image | text content].
 * Empty slides (no image and no text, e.g. source slide 2) are dropped.
 * Slick clones (.slick-cloned) are skipped to avoid duplicate slides.
 */

/**
 * Returns an <img> for the slide: a real <img> when present (cleaned HTML),
 * otherwise one built from an inline CSS background-image (live DOM: Page
 * Builder renders banner images as backgrounds).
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

  const slides = [...element.querySelectorAll('.slick-track > .slick-slide')]
    .filter((slide) => !slide.classList.contains('slick-cloned'));

  slides.forEach((slide) => {
    const img = getImage(slide, document);
    const contentRoot = slide.querySelector('[class*="banner-content"]') || slide;

    const content = [];
    contentRoot.querySelectorAll('h1, h2, h3, h4, h5, h6, p').forEach((el) => {
      // keep only top-level text elements, skip empty paragraphs
      if (el.parentElement && el.parentElement.closest('p')) return;
      if (!el.textContent.trim()) return;
      content.push(el);
    });

    if (!img && content.length === 0) return; // empty slide

    cells.push([img || '', content.length ? content : '']);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-hero', cells });
  element.replaceWith(block);
}
