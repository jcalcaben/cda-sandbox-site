import { createOptimizedPicture } from '../../scripts/aem.js';

function isOptimizable(img) {
  try {
    const url = new URL(img.src, window.location.href);
    return url.origin === window.location.origin && !url.pathname.toLowerCase().endsWith('.svg');
  } catch (e) {
    return false;
  }
}

/**
 * A paragraph that holds a single link and no other text is a call to action.
 * @param {Element} el
 * @returns {boolean}
 */
function isCtaParagraph(el) {
  if (!el || el.tagName !== 'P') return false;
  const links = el.querySelectorAll('a[href]');
  return links.length === 1 && !links[0].querySelector('img')
    && el.textContent.trim() === links[0].textContent.trim();
}

/**
 * Groups consecutive call-to-action paragraphs into one actions row so they sit side by side.
 * @param {Element} col text column
 */
function groupCtas(col) {
  let group = null;
  [...col.children].forEach((child) => {
    if (!isCtaParagraph(child)) {
      group = null;
      return;
    }
    if (!group) {
      group = document.createElement('div');
      group.className = 'columns-feature-actions';
      child.before(group);
    }
    child.classList.add('columns-feature-cta');
    child.querySelector('a[href]').classList.add('columns-feature-cta-link');
    group.append(child);
  });
}

export default function decorate(block) {
  const first = block.firstElementChild;
  const cols = first ? [...first.children] : [];
  block.classList.add(`columns-feature-${cols.length}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-feature-row');
    [...row.children].forEach((col) => {
      const pic = col.querySelector('picture');
      if (pic && !col.textContent.trim()) {
        col.classList.add('columns-feature-img-col');
      } else {
        col.classList.add('columns-feature-text-col');
        groupCtas(col);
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
