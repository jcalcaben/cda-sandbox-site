import { getRootPath, isMultistore } from '@dropins/tools/lib/aem/configs.js';
// Dropin Components
import {
  Button,
  provider as UI,
} from '@dropins/tools/components.js';

// Block-level
import createModal from '../modal/modal.js';
import { loadFragment } from '../fragment/fragment.js';
import { CORE_FETCH_GRAPHQL } from '../../scripts/commerce.js';

const NEWSLETTER_MUTATION = `mutation subscribeEmailToNewsletter($email: String!) {
  subscribeEmailToNewsletter(email: $email) { status }
}`;

/**
 * Toggles all storeSelector sections
 * @param {Element} sections The container element
 * @param {Boolean} expanded Whether the element should be expanded or collapsed
 */
function toggleStoreDropdown(sections, expanded = false) {
  sections
    .querySelectorAll('.storeview-modal .default-content-wrapper > ul > li')
    .forEach((section) => {
      section.setAttribute('aria-expanded', expanded);
    });
}

/**
 * Loads the footer fragment: the local workspace copy first, then the published root fragment.
 * Relative media URLs are resolved against the fragment's own location.
 * @returns {Promise<Element[]|null>} the fragment's top-level sections
 */
async function loadFooterSections() {
  let base = '/content/footer';
  let resp = await fetch('/content/footer.plain.html');
  if (!resp.ok) {
    base = '/footer';
    resp = await fetch('/footer.plain.html');
  }
  if (!resp.ok) return null;

  const doc = new DOMParser().parseFromString(await resp.text(), 'text/html');
  const baseUrl = new URL(base, window.location);
  const resolve = (value) => (/^(\/|[a-z]+:)/i.test(value) ? value : new URL(value, baseUrl).pathname
    + new URL(value, baseUrl).search);
  doc.querySelectorAll('img[src]').forEach((img) => img.setAttribute('src', resolve(img.getAttribute('src'))));
  doc.querySelectorAll('source[srcset]').forEach((source) => {
    source.setAttribute('srcset', resolve(source.getAttribute('srcset')));
  });
  return [...doc.body.children].filter((el) => el.tagName === 'DIV');
}

/**
 * Turns a paragraph whose only content is <strong>/<b> into a heading span.
 * @param {Element} p paragraph
 * @returns {Element} heading element
 */
function toHeading(p) {
  const heading = document.createElement('p');
  heading.className = 'footer-heading';
  heading.textContent = p.textContent.trim();
  return heading;
}

/** A list column: the first item is the column title. */
function renderLinkGroup(section) {
  const list = section.querySelector(':scope > ul');
  list.className = 'footer-link-group';
  list.firstElementChild?.classList.add('footer-link-title');
  return list;
}

/** Heading + text + a row of icon images. */
function renderCallout(section) {
  const callout = document.createElement('div');
  callout.className = 'footer-callout';
  [...section.children].forEach((el) => {
    const images = [...el.querySelectorAll('img')];
    if (images.length && !el.textContent.trim()) {
      const icons = document.createElement('ul');
      icons.className = 'footer-social';
      images.forEach((img) => {
        const li = document.createElement('li');
        li.append(img.closest('picture') || img);
        icons.append(li);
      });
      callout.append(icons);
    } else if (el.querySelector('strong, b') && el.textContent.trim() === el.querySelector('strong, b').textContent.trim()) {
      callout.append(toHeading(el));
    } else {
      el.classList.add('footer-text');
      callout.append(el);
    }
  });
  return callout;
}

/**
 * Builds the newsletter form. Labels come from the authored list, in order:
 * field label, button label, invalid-email message, success message.
 */
function buildNewsletterForm(labels, uid) {
  const [fieldLabel, buttonLabel, invalidText, successText] = labels;
  const form = document.createElement('form');
  form.className = 'footer-newsletter-form';
  form.noValidate = true;
  const id = `footer-newsletter-email-${uid}`;
  form.innerHTML = `
    <label class="footer-newsletter-label" for="${id}"></label>
    <p class="footer-newsletter-message" id="${id}-message" aria-live="polite"></p>
    <div class="footer-newsletter-field">
      <input id="${id}" type="email" name="email" autocomplete="email" required aria-describedby="${id}-message">
      <button type="submit" class="footer-newsletter-submit"></button>
    </div>`;
  form.querySelector('label').textContent = fieldLabel || '';
  form.querySelector('button').textContent = buttonLabel || '';
  const input = form.querySelector('input');
  const message = form.querySelector('.footer-newsletter-message');

  const showMessage = (text, type) => {
    message.textContent = text || '';
    message.dataset.type = type;
    input.setAttribute('aria-invalid', type === 'error' ? 'true' : 'false');
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = input.value.trim();
    if (!email || !input.checkValidity()) {
      showMessage(invalidText, 'error');
      input.focus();
      return;
    }
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      const { errors } = await CORE_FETCH_GRAPHQL.fetchGraphQl(NEWSLETTER_MUTATION, {
        method: 'POST',
        variables: { email },
      });
      if (errors?.length) {
        showMessage(errors[0].message || invalidText, 'error');
      } else {
        showMessage(successText, 'success');
        form.reset();
      }
    } catch (error) {
      console.error('Newsletter subscription failed:', error);
      showMessage(invalidText, 'error');
    } finally {
      button.disabled = false;
    }
  });
  return form;
}

/** Heading + text + an authored label list that becomes the signup form. */
function renderNewsletter(section, uid) {
  const newsletter = document.createElement('div');
  newsletter.className = 'footer-newsletter';
  [...section.children].forEach((el) => {
    if (el.tagName === 'UL') {
      const labels = [...el.children].map((li) => li.textContent.trim());
      newsletter.append(buildNewsletterForm(labels, uid));
    } else if (el.querySelector('strong, b') && el.textContent.trim() === el.querySelector('strong, b').textContent.trim()) {
      newsletter.append(toHeading(el));
    } else {
      el.classList.add('footer-text');
      newsletter.append(el);
    }
  });
  return newsletter;
}

/** Bottom bar: logo, copyright and legal list. */
function renderBar(section) {
  const bar = document.createElement('div');
  bar.className = 'footer-bar';
  [...section.children].forEach((el) => {
    if (el.tagName === 'UL') {
      el.className = 'footer-legal';
    } else if (el.querySelector('img')) {
      el.className = 'footer-logo';
    } else {
      el.className = 'footer-copyright';
    }
    bar.append(el);
  });
  return bar;
}

/**
 * Builds the footer rows from the fragment sections: every section but the last is a column of
 * the main row (a list = link column, text + list = signup form, otherwise a callout); the last
 * section is the bottom bar.
 */
function renderFooter(sections) {
  const main = document.createElement('div');
  main.className = 'footer-main';
  const columns = sections.slice(0, -1);
  columns.forEach((section, i) => {
    const first = section.firstElementChild;
    if (first?.tagName === 'UL') main.append(renderLinkGroup(section));
    else if (section.querySelector(':scope > ul')) main.append(renderNewsletter(section, i));
    else main.append(renderCallout(section));
  });
  const rows = [main];
  if (sections.length > 1) rows.push(renderBar(sections[sections.length - 1]));
  return rows;
}

/**
 * Renders the multistore switcher (boilerplate behavior).
 * @returns {Promise<boolean>} false when the store switcher fragment is missing
 */
async function renderStoreSwitcher(footer) {
  const root = getRootPath();
  const switcherHolder = document.createElement('div');
  switcherHolder.className = 'storeview-switcher-button';
  footer.append(switcherHolder);

  // Container and component refs
  let modal;

  // Modal Actions
  const showModal = async (content) => {
    modal = await createModal([content]);
    modal.showModal();
  };

  // Store Switcher Modal Content
  const storeSwitcherPath = '/store-switcher';
  let fragmentStoreView;

  try {
    fragmentStoreView = await loadFragment(storeSwitcherPath);
    if (!fragmentStoreView) throw new Error(`Footer does not render due to Store Switcher fragment (${storeSwitcherPath}) not found`);
  } catch (error) {
    console.error('Error loading store switcher fragment:', error);
    return false;
  }

  // Store Switcher Modal Content
  const storeSwitcher = document.createElement('div');

  // Return Storename from stores-switcher
  const selected = [...fragmentStoreView.querySelectorAll('a')].find((a) => {
    const url = new URL(a.href);
    return url.pathname.startsWith(root);
  });

  storeSwitcher.id = 'storeview-modal';
  while (fragmentStoreView.firstElementChild) {
    storeSwitcher.append(fragmentStoreView.firstElementChild);
  }

  // create classes for storeview modal sections
  const classes = ['storeview-title', 'storeview-list'];
  classes.forEach((c, i) => {
    const section = storeSwitcher.children[i];
    if (section) section.classList.add(`storeview-modal-${c}`);
  });

  // Store Switcher Modal Content - Store View Title
  const storeViewTitle = storeSwitcher.querySelector('.storeview-modal-storeview-title');
  const title = storeViewTitle.querySelector('h3');
  if (title) {
    title.className = '';
    title.closest('h3').classList.add('storeview-modal-storeview-title');
    title.setAttribute('tabindex', '0');
  }

  // Storeview List
  const storeViewList = storeSwitcher.querySelector('.storeview-modal-storeview-list');

  if (storeViewList && storeViewList.children.length) {
    // Add storeview-selection class to parent UL
    storeViewList
      .querySelectorAll(':scope .default-content-wrapper > ul')
      .forEach((storeView) => {
        if (storeView.querySelector('ul')) storeView.classList.add('storeview-selection');
      });

    // if multiple stores exist per region, add class storeviews and click events for accordion
    storeViewList.querySelectorAll('.default-content-wrapper > ul > li > ul').forEach((storeRegion) => {
      if (storeRegion.children.length > 1) {
        if (storeRegion.querySelector('ul')) storeRegion.classList.add('storeviews');

        // Accessiblity: addeventlistener for 'click' and keyboard event and tab indexes
        storeViewList.querySelectorAll(':scope li').forEach((storeView) => {
          const link = storeView.closest('a');
          if (link) link.setAttribute('tabindex', '0');
          storeView.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              const expanded = storeView.getAttribute('aria-expanded') === 'true';
              toggleStoreDropdown(storeViewList);
              storeView.setAttribute('aria-expanded', expanded ? 'false' : 'true');
            }
          });
          storeView.addEventListener('click', () => {
            const expanded = storeView.getAttribute('aria-expanded') === 'true';
            toggleStoreDropdown(storeViewList);
            storeView.setAttribute('aria-expanded', expanded ? 'false' : 'true');
          });
        });
      }
    });

    // If only one storeview link in region, convert parent UL into the li and remove the child UL
    storeViewList.querySelectorAll('.default-content-wrapper > ul > li > ul').forEach((storeRegion) => {
      const li = storeRegion.closest('li');

      if (storeRegion.children.length <= 1) {
        li.classList.add('storeview-single-store');
        const ulParent = li.closest('ul');
        const replacedChild = (storeRegion.firstElementChild);
        replacedChild.className = 'storeview-single-store';

        ulParent.replaceChild(replacedChild, li);
        ulParent.setAttribute('tabindex', '0');
      } else {
        li.classList.add('storeview-multiple-stores');
        li.setAttribute('tabindex', '0');
      }
    });

    UI.render(Button, {
      children: `${selected.text}`,
      'data-testid': 'storeview-switcher-button',
      className: 'storeview-switcher-button',
      size: 'medium',
      variant: 'teritary',
      onClick: () => {
        showModal(storeSwitcher);
      },
    })(switcherHolder);
  }
  return true;
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const sections = await loadFooterSections();

  // decorate footer DOM
  block.textContent = '';
  const footer = document.createElement('div');
  footer.className = 'footer-content';

  // Footer content - Store Switcher
  if (isMultistore() && !(await renderStoreSwitcher(footer))) return;

  if (sections?.length) footer.append(...renderFooter(sections));
  block.append(footer);
}
