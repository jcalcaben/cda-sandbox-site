import { createOptimizedPicture } from '../../scripts/aem.js';

function isOptimizable(img) {
  try {
    const url = new URL(img.src, window.location.href);
    return url.origin === window.location.origin && !url.pathname.toLowerCase().endsWith('.svg');
  } catch (e) {
    return false;
  }
}

export default function decorate(block) {
  const first = block.firstElementChild;
  const cols = first ? [...first.children] : [];
  block.classList.add(`columns-banner-${cols.length}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-banner-row');
    [...row.children].forEach((col) => {
      const pic = col.querySelector('picture');
      if (pic && !col.textContent.trim()) {
        col.classList.add('columns-banner-img-col');
      } else {
        col.classList.add('columns-banner-text-col');
      }
    });
  });

  block.querySelectorAll('picture > img').forEach((img) => {
    if (!isOptimizable(img)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [
      { media: '(min-width: 900px)', width: '1200' },
      { width: '750' },
    ]));
  });
}
