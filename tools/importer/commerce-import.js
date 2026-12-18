/* global WebImporter */
/**
 * Commerce import script (Venia → EDS Document Authoring).
 *
 * Produces thin shell documents for commerce pages. Product data is NOT extracted:
 * the commerce blocks (drop-ins) load it at runtime from the Adobe Commerce catalog API.
 *
 * Pattern: extract → clear main → rebuild sections → metadata.
 */

const PLP_URLS = {
  '/venia-accessories/venia-belts.html': { urlpath: 'venia-accessories/venia-belts' },
};

/* ---------- Standard content parsers (document-scoped, return nodes) ---------- */

function parseCategoryTitle(document) {
  const el = document.querySelector('h1[class*="category-title"]') || document.querySelector('main h1');
  if (!el) {
    // eslint-disable-next-line no-console
    console.warn('⚠️ parseCategoryTitle: category H1 not found in document');
    return null;
  }
  const h1 = document.createElement('h1');
  h1.textContent = el.textContent.trim();
  return h1;
}

/* ---------- Commerce block builders ---------- */

function buildProductListPage(document, urlpath) {
  return WebImporter.DOMUtils.createTable([
    ['product-list-page'],
    ['urlpath', urlpath],
  ], document);
}

function resolveUrlPath(pathname, document) {
  if (PLP_URLS[pathname]) return PLP_URLS[pathname].urlpath;
  // Fallback: derive category path from the URL (Magento: /parent/child.html)
  const derived = pathname.replace(/^\/+/, '').replace(/\.html?$/i, '').replace(/\/+$/, '');
  if (!derived) {
    // eslint-disable-next-line no-console
    console.warn('⚠️ urlpath could not be detected — please enter it manually', document.title);
  }
  return derived;
}

/* ---------- Templates ---------- */

function transformPLP(document, pathname) {
  const main = document.body;

  // STEP 1: extract while DOM is intact
  const title = parseCategoryTitle(document);
  const urlpath = resolveUrlPath(pathname, document);
  const plpBlock = buildProductListPage(document, urlpath);
  const metaTitle = (document.querySelector('title')?.textContent || '')
    .replace(/\s*-\s*Default Store View\s*$/i, '').trim();
  const metaDescription = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';

  // STEP 2: clear
  main.innerHTML = '';

  // STEP 3: rebuild — single section: title + product list
  const section = document.createElement('div');
  if (title) section.append(title);
  section.append(plpBlock);
  main.append(section);

  // STEP 4: metadata
  const meta = {};
  if (metaTitle) meta.Title = metaTitle;
  if (metaDescription) meta.Description = metaDescription;
  if (Object.keys(meta).length) {
    main.append(WebImporter.Blocks.getMetadataBlock(document, meta));
  }
  return main;
}

export default {
  transform({ document, url }) {
    const { pathname } = new URL(url);
    const element = transformPLP(document, pathname);
    const rawPath = pathname.replace(/\.html?$/i, '').replace(/\/+$/, '') || '/index';
    return [{ element, path: WebImporter.FileUtils.sanitizePath(rawPath) }];
  },
};
