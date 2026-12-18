// Product Discovery Dropin
import SearchResults from '@dropins/storefront-product-discovery/containers/SearchResults.js';
import { render as provider } from '@dropins/storefront-product-discovery/render.js';
import { search } from '@dropins/storefront-product-discovery/api.js';
// AEM
import { readBlockConfig } from '../../scripts/aem.js';
import { fetchPlaceholders, getProductLink } from '../../scripts/commerce.js';
import getProductTileSlots from '../../scripts/components/product-tile-slots.js';

// Initializers
import '../../scripts/initializers/search.js';

let instanceCount = 0;

function parseList(value) {
  if (!value) return [];
  return String(value).split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
}

/**
 * Progress indicator bound to the horizontal scroll of the product track.
 * Gap: SearchResults has no carousel/progress UI.
 */
function bindProgress(track, bar) {
  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    const visible = track.scrollWidth ? track.clientWidth / track.scrollWidth : 1;
    const ratio = max > 0 ? track.scrollLeft / max : 0;
    bar.style.setProperty('--product-carousel-thumb-size', `${Math.min(visible, 1) * 100}%`);
    bar.style.setProperty('--product-carousel-thumb-offset', `${ratio * (1 - Math.min(visible, 1)) * 100}%`);
    bar.hidden = max <= 1;
  };
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  new ResizeObserver(update).observe(track);
  update();
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  instanceCount += 1;
  const scope = `product-carousel-${instanceCount}`;

  const labels = await fetchPlaceholders();
  const config = readBlockConfig(block);
  const skus = parseList(config.skus || config.sku);
  const urlpath = config.urlpath || '';
  const pageSize = parseInt(config.pagesize, 10) || skus.length || 8;

  block.innerHTML = `
    <div class="product-carousel__track"></div>
    <div class="product-carousel__progress" aria-hidden="true">
      <span class="product-carousel__progress-thumb"></span>
    </div>
  `;
  const $track = block.querySelector('.product-carousel__track');
  const $progress = block.querySelector('.product-carousel__progress');

  if (!skus.length && !urlpath) {
    block.classList.add('product-carousel--empty');
    return;
  }

  const filter = [{ attribute: 'visibility', in: ['Search', 'Catalog, Search'] }];
  if (skus.length) filter.push({ attribute: 'sku', in: skus });
  if (urlpath) filter.push({ attribute: 'categoryPath', eq: urlpath });

  await Promise.all([
    provider.render(SearchResults, {
      scope,
      skeletonCount: Math.min(pageSize, 4),
      routeProduct: (product) => getProductLink(product.urlKey, product.sku),
      slots: getProductTileSlots(labels),
    })($track),
    search({
      phrase: '',
      currentPage: 1,
      pageSize,
      filter,
      ...(urlpath && !skus.length ? { sort: [{ attribute: 'position', direction: 'DESC' }] } : {}),
    }, { scope }).catch((e) => {
      // eslint-disable-next-line no-console
      console.error('product-carousel: error searching for products', e);
    }),
  ]);

  bindProgress($track, $progress);
}
