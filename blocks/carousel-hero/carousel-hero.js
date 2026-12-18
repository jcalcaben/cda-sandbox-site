import { fetchPlaceholders } from '../../scripts/commerce.js';
import { createOptimizedPicture } from '../../scripts/aem.js';

function isOptimizable(img) {
  try {
    const url = new URL(img.src, window.location.href);
    return url.origin === window.location.origin && !url.pathname.toLowerCase().endsWith('.svg');
  } catch (e) {
    return false;
  }
}

function updateActiveSlide(block, slideIndex) {
  block.dataset.activeSlide = slideIndex;
  block.querySelectorAll('.carousel-hero-slide').forEach((slide, idx) => {
    slide.setAttribute('aria-hidden', idx !== slideIndex);
    slide.querySelectorAll('a').forEach((link) => {
      if (idx !== slideIndex) link.setAttribute('tabindex', '-1');
      else link.removeAttribute('tabindex');
    });
  });
  block.querySelectorAll('.carousel-hero-slide-indicator button').forEach((button, idx) => {
    if (idx !== slideIndex) button.removeAttribute('disabled');
    else button.setAttribute('disabled', 'true');
  });
}

function showSlide(block, slideIndex = 0) {
  const slides = block.querySelectorAll('.carousel-hero-slide');
  let index = slideIndex < 0 ? slides.length - 1 : slideIndex;
  if (index >= slides.length) index = 0;
  const activeSlide = slides[index];
  activeSlide.querySelectorAll('a').forEach((link) => link.removeAttribute('tabindex'));
  block.querySelector('.carousel-hero-slides').scrollTo({
    top: 0,
    left: activeSlide.offsetLeft,
    behavior: 'smooth',
  });
}

function bindEvents(block) {
  block.querySelectorAll('.carousel-hero-slide-indicator button').forEach((button) => {
    button.addEventListener('click', (e) => {
      const indicator = e.currentTarget.parentElement;
      showSlide(block, parseInt(indicator.dataset.targetSlide, 10));
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        updateActiveSlide(block, parseInt(entry.target.dataset.slideIndex, 10));
      }
    });
  }, { threshold: 0.5 });
  block.querySelectorAll('.carousel-hero-slide').forEach((slide) => observer.observe(slide));
}

function startAutoplay(block, interval = 6000) {
  const slides = block.querySelectorAll('.carousel-hero-slide');
  if (slides.length < 2) return;
  let paused = false;
  block.addEventListener('mouseenter', () => { paused = true; });
  block.addEventListener('mouseleave', () => { paused = false; });
  block.addEventListener('focusin', () => { paused = true; });
  block.addEventListener('focusout', () => { paused = false; });
  setInterval(() => {
    if (paused) return;
    const current = parseInt(block.dataset.activeSlide || '0', 10);
    showSlide(block, (current + 1) % slides.length);
  }, interval);
}

function rowHasContent(row) {
  return !!(row.querySelector('picture, img') || row.textContent.trim());
}

function createSlide(row, slideIndex, carouselId) {
  const slide = document.createElement('li');
  slide.dataset.slideIndex = slideIndex;
  slide.id = `carousel-hero-${carouselId}-slide-${slideIndex}`;
  slide.classList.add('carousel-hero-slide');

  [...row.children].forEach((cell) => {
    const imageOnly = cell.querySelector('picture, img') && !cell.textContent.trim();
    cell.classList.add(imageOnly ? 'carousel-hero-slide-image' : 'carousel-hero-slide-content');
    if (!imageOnly && !cell.textContent.trim() && !cell.children.length) return;
    slide.append(cell);
  });

  // paragraphs holding only link(s) are the slide CTA (styled as Venia buttons)
  slide.querySelectorAll('.carousel-hero-slide-content p').forEach((p) => {
    const looseText = [...p.childNodes]
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent)
      .join('')
      .trim();
    const onlyLinks = p.children.length && [...p.children].every((c) => c.tagName === 'A');
    if (!looseText && onlyLinks) {
      p.classList.add('carousel-hero-cta-container');
      [...p.children].forEach((a) => a.classList.add('carousel-hero-cta'));
    }
  });

  const heading = slide.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading && heading.id) slide.setAttribute('aria-labelledby', heading.id);
  return slide;
}

let carouselId = 0;
export default async function decorate(block) {
  carouselId += 1;
  block.id = `carousel-hero-${carouselId}`;

  // skip empty authored rows (e.g. placeholder slides with no image/text)
  const allRows = [...block.querySelectorAll(':scope > div')];
  const rows = allRows.filter(rowHasContent);
  allRows.filter((r) => !rows.includes(r)).forEach((r) => r.remove());
  const isSingleSlide = rows.length < 2;

  const placeholders = await fetchPlaceholders();
  const { carousel: roleLabel } = placeholders;
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', roleLabel || 'Carousel');

  const container = document.createElement('div');
  container.classList.add('carousel-hero-slides-container');
  const slidesWrapper = document.createElement('ul');
  slidesWrapper.classList.add('carousel-hero-slides');

  let indicators;
  let indicatorsNav;
  if (!isSingleSlide) {
    indicatorsNav = document.createElement('nav');
    indicatorsNav.setAttribute('aria-label', placeholders.carouselSlideControls || 'Carousel Slide Controls');
    indicators = document.createElement('ol');
    indicators.classList.add('carousel-hero-slide-indicators');
    indicatorsNav.append(indicators);
  }

  rows.forEach((row, idx) => {
    slidesWrapper.append(createSlide(row, idx, carouselId));
    if (indicators) {
      const li = document.createElement('li');
      li.classList.add('carousel-hero-slide-indicator');
      li.dataset.targetSlide = idx;
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', `${placeholders.showSlide || 'Show Slide'} ${idx + 1} ${placeholders.of || 'of'} ${rows.length}`);
      li.append(button);
      indicators.append(li);
    }
    row.remove();
  });

  slidesWrapper.querySelectorAll('picture > img').forEach((img, idx) => {
    if (!isOptimizable(img)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, idx === 0, [
      { media: '(min-width: 900px)', width: '2000' },
      { width: '900' },
    ]);
    img.closest('picture').replaceWith(optimized);
  });

  container.append(slidesWrapper);
  if (indicatorsNav) container.append(indicatorsNav);
  block.replaceChildren(container);

  if (!isSingleSlide) {
    updateActiveSlide(block, 0);
    bindEvents(block);
    startAutoplay(block);
  }
}
