/* eslint-disable */
/* global WebImporter */

/**
 * Parser for product-carousel (commerce drop-in configuration block).
 * Does NOT copy product tiles, markup or prices: products load at runtime
 * from Catalog Service. Outputs a key/value config table:
 *   | product-carousel |
 *   | skus | VA01, VA02, ... |
 * SKUs are derived from product url keys in the source, in source order.
 */
const URL_KEY_TO_SKU = {
  'dulcea-infinity-scarf': 'VA01',
  'carola-infinity-scarf': 'VA02',
  'ombre-infinity-scarf': 'VA03',
  'antonia-infinity-scarf': 'VA04',
  'luna-scarf': 'VA05',
  'natalia-scarf': 'VA06',
};

const FALLBACK_SKUS = 'VA01, VA02, VA03, VA04, VA05, VA06';

export default function parse(element, { document }) {
  const skus = [];

  element.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href') || '';
    const path = href.split(/[?#]/)[0];
    const last = path.split('/').filter(Boolean).pop() || '';
    const urlKey = last.replace(/\.html?$/i, '');
    const sku = URL_KEY_TO_SKU[urlKey];
    if (sku && !skus.includes(sku)) skus.push(sku);
  });

  const skuValue = skus.length ? skus.join(', ') : FALLBACK_SKUS;

  const cells = [['skus', skuValue]];

  const block = WebImporter.Blocks.createBlock(document, { name: 'product-carousel', cells });
  element.replaceWith(block);
}
