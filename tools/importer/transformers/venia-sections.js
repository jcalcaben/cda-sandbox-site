/* eslint-disable */
/* global WebImporter */

/**
 * Venia sections transformer.
 * Inserts section breaks (<hr>) and Section Metadata blocks from
 * payload.template.sections. Breaks are placed in beforeTransform while the
 * section elements still exist; metadata is written in afterTransform.
 */
const MARKER = 'data-excat-section-id';

function findSectionElement(root, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (let i = 0; i < selectors.length; i += 1) {
    const sel = selectors[i];
    if (!sel) continue;
    try {
      const el = root.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // invalid selector - try next
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const template = payload && payload.template;
  const sections = template && Array.isArray(template.sections) ? template.sections : [];
  if (sections.length < 2) return;
  const doc = element.ownerDocument || payload.document;

  if (hookName === 'beforeTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const el = findSectionElement(element, section);
      if (!el || !el.parentNode) continue;
      if (i > 0 || section.style) {
        const hr = doc.createElement('hr');
        if (section.style) hr.setAttribute(MARKER, section.id);
        if (i === 0) hr.setAttribute('data-excat-first-section', 'true');
        el.parentNode.insertBefore(hr, el);
      }
    }
  }

  if (hookName === 'afterTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      if (!section.style) continue;
      const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
      const metadata = WebImporter.Blocks.createBlock(doc, {
        name: 'Section Metadata',
        cells: { style: section.style },
      });

      if (marker) {
        // Place metadata at the end of this section: just before the next <hr>
        // that follows the marker, or at the end of the marker's container.
        let cursor = marker.nextElementSibling;
        let last = marker;
        while (cursor && cursor.tagName !== 'HR') {
          last = cursor;
          cursor = cursor.nextElementSibling;
        }
        last.after(metadata);
        marker.removeAttribute(MARKER);
        if (marker.hasAttribute('data-excat-first-section')) marker.remove();
      } else {
        const el = findSectionElement(element, section);
        if (el) el.after(metadata);
      }
    }
    element.querySelectorAll('hr[data-excat-first-section]').forEach((hr) => hr.remove());
  }
}
