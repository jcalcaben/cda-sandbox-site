/* eslint-disable */
/* global WebImporter */

import carouselHeroParser from './parsers/carousel-hero.js';
import cardsOverlayParser from './parsers/cards-overlay.js';
import columnsFeatureParser from './parsers/columns-feature.js';
import columnsBannerParser from './parsers/columns-banner.js';
import productCarouselParser from './parsers/product-carousel.js';
import cleanupTransformer from './transformers/venia-cleanup.js';
import sectionsTransformer from './transformers/venia-sections.js';
import pageCorrectionsTransformer from './transformers/venia-page-corrections.js';

const PAGE_TEMPLATE = {
  "name": "home",
  "urls": [
    "https://venia.magento.com/"
  ],
  "representativeUrl": "https://venia.magento.com/",
  "description": "Venia storefront homepage: hero slider, category callouts, promo banners, Top Sellers product carousel",
  "blocks": [
    {
      "name": "carousel-hero",
      "instances": [
        ".venia-home-slider"
      ]
    },
    {
      "name": "cards-overlay",
      "instances": [
        ".venia-home-row-1 > div > div:nth-child(2)"
      ]
    },
    {
      "name": "columns-feature",
      "instances": [
        ".venia-home-row-1 > div > div:nth-child(3)"
      ]
    },
    {
      "name": "columns-banner",
      "instances": [
        ".venia-home-row-1 > div > div:nth-child(4)"
      ]
    },
    {
      "name": "product-carousel",
      "instances": [
        ".venia-home-products"
      ]
    }
  ],
  "urlPattern": "/",
  "sections": [
    {
      "id": "rc3",
      "name": "Hero and promotional banners",
      "selector": [
        "article.cms-root-KW0 > div.richContent-root-CMO:nth-of-type(2)"
      ],
      "style": null,
      "blocks": [
        "carousel-hero",
        "cards-overlay",
        "columns-feature",
        "columns-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "rc4",
      "name": "Top Sellers heading",
      "selector": [
        "article.cms-root-KW0 > div.richContent-root-CMO:nth-of-type(3)",
        ".venia-home-row-2"
      ],
      "style": "centered",
      "blocks": [],
      "defaultContent": [
        ".venia-home-row-2 h2"
      ]
    },
    {
      "id": "rc5",
      "name": "Top Sellers product carousel",
      "selector": [
        "article.cms-root-KW0 > div.richContent-root-CMO:nth-of-type(4)",
        ".venia-home-products"
      ],
      "style": null,
      "blocks": [
        "product-carousel"
      ],
      "defaultContent": []
    }
  ]
};

const parsers = {
  'carousel-hero': carouselHeroParser,
  'cards-overlay': cardsOverlayParser,
  'columns-feature': columnsFeatureParser,
  'columns-banner': columnsBannerParser,
  'product-carousel': productCarouselParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [pageCorrectionsTransformer];
const transformers = [cleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
