import { readBlockConfig, toClassName, toCamelCase } from '../../scripts/aem.js';

/**
 * Applies authored Section Metadata to its section:
 * `style` values become section classes, other keys become data attributes
 * (e.g. `padding` → data-padding, used by styles/styles.css).
 * @param {Element} block The section-metadata block
 */
export default function decorate(block) {
  const section = block.closest('.section');
  if (!section) return;
  const meta = readBlockConfig(block);
  Object.entries(meta).forEach(([key, value]) => {
    if (key === 'style') {
      String(value).split(',')
        .map((style) => toClassName(style.trim()))
        .filter(Boolean)
        .forEach((style) => section.classList.add(style));
    } else {
      section.dataset[toCamelCase(key)] = value;
    }
  });
  const wrapper = block.parentElement;
  block.remove();
  if (wrapper && !wrapper.children.length) wrapper.remove();
}
