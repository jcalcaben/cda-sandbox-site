/* eslint-disable */
/* global WebImporter */
// Persisted content edits (excat-persist-content-edit). Page corrections run on the page body for
// their URL; fragment corrections run on a fragment the import splits out, whichever page writes it.
// Keep `export default` the only export: the transformer save hook loads this file as a classic script.

const CORRECTIONS = {
  'https://venia.magento.com': [
    // Heels feature: "Shop Heels" and "Shop All Shoes" share one href, which the import merges into a
    // single link. Give each label its own paragraph and link.
    (main, document) => {
      const labels = ['Shop Heels', 'Shop All Shoes'];
      const norm = (t) => t.replace(/\s+/g, ' ').trim();
      const ctaParagraph = (href, label) => {
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.setAttribute('href', href);
        a.textContent = label;
        p.append(a);
        return p;
      };
      main.querySelectorAll('a[href$="/shop-the-look.html"]').forEach((a) => {
        if (!a.isConnected) return;
        const href = a.getAttribute('href');
        const parent = a.parentElement;
        const merged = norm(a.textContent) === labels.join(' ');
        const sibling = [...(parent?.querySelectorAll('a') || [])]
          .find((o) => o !== a && norm(o.textContent) === labels[1]);
        if (!merged && !(norm(a.textContent) === labels[0] && sibling)) return;
        const holder = parent && parent.tagName === 'P' ? parent : null;
        const replacement = [ctaParagraph(href, labels[0]), ctaParagraph(href, labels[1])];
        if (holder) holder.replaceWith(...replacement);
        else {
          if (sibling) sibling.remove();
          a.replaceWith(...replacement);
        }
      });
    },
  ],
};

const FRAGMENT_CORRECTIONS = {
  // '<fragment document path, e.g. fragments/authors/jane-doe>': [(fragment, document) => { ... }],
};

const pageKey = (u) => {
  try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
  catch { return u; }
};

// The fragment's document path as the import saves it: no `.`, empty or trailing segments.
const fragmentKey = (p) => String(p).replace(/\\/g, '/').replace(/\.plain\.html$/, '').split('/')
  .reduce((parts, part) => {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
    return parts;
  }, [])
  .join('/');

function applyCorrections(element, payload, pageCorrections, fragmentCorrections) {
  const { document, params } = payload || {};
  if (!document || !params) return;
  if (element === document.body) {
    if (!params.originalURL) return;
    (pageCorrections[pageKey(params.originalURL)] || []).forEach((fix) => fix(element, document));
    return;
  }
  const fragment = (params.fragments || []).find((f) => f.element === element);
  if (!fragment || typeof fragment.path !== 'string') return;
  (fragmentCorrections[fragmentKey(fragment.path)] || []).forEach((fix) => fix(element, document));
}

export default function transform(hookName, element, payload) {
  if (hookName !== 'afterTransform') return;
  applyCorrections(element, payload, CORRECTIONS, FRAGMENT_CORRECTIONS);
}
