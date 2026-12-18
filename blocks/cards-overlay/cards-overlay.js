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
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-overlay-card';
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) div.className = 'cards-overlay-card-image';
      else div.className = 'cards-overlay-card-body';
    });
    // a single link in the body makes the whole card clickable via a stretched link
    const links = li.querySelectorAll('.cards-overlay-card-body a');
    if (links.length === 1) li.classList.add('cards-overlay-card-linked');
    ul.append(li);
  });
  ul.querySelectorAll('picture > img').forEach((img) => {
    if (!isOptimizable(img)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
  block.replaceChildren(ul);
}
