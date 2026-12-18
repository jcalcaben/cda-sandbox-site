/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-home.js
  var import_home_exports = {};
  __export(import_home_exports, {
    default: () => import_home_default
  });

  // tools/importer/parsers/carousel-hero.js
  function getImage(root, document) {
    const real = [...root.querySelectorAll("img")].find((i) => !/image-placeholder/.test(i.className || "") && !/^data:/.test(i.getAttribute("src") || ""));
    if (real) return real;
    const candidates = [root, ...root.querySelectorAll('[style*="background"]')];
    for (let i = 0; i < candidates.length; i += 1) {
      const style = candidates[i].getAttribute && candidates[i].getAttribute("style");
      if (!style) continue;
      const m = style.match(/background(?:-image)?\s*:[^;]*url\(\s*(['"]?)([^'")]+)\1\s*\)/i);
      if (m && m[2] && !/^data:/.test(m[2])) {
        const img = document.createElement("img");
        img.src = m[2];
        img.alt = "";
        return img;
      }
    }
    return null;
  }
  function parse(element, { document }) {
    const cells = [];
    const slides = [...element.querySelectorAll(".slick-track > .slick-slide")].filter((slide) => !slide.classList.contains("slick-cloned"));
    slides.forEach((slide) => {
      const img = getImage(slide, document);
      const contentRoot = slide.querySelector('[class*="banner-content"]') || slide;
      const content = [];
      contentRoot.querySelectorAll("h1, h2, h3, h4, h5, h6, p").forEach((el) => {
        if (el.parentElement && el.parentElement.closest("p")) return;
        if (!el.textContent.trim()) return;
        content.push(el);
      });
      if (!img && content.length === 0) return;
      cells.push([img || "", content.length ? content : ""]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-hero", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-overlay.js
  function getImage2(root, document) {
    const real = [...root.querySelectorAll("img")].find((i) => !/image-placeholder/.test(i.className || "") && !/^data:/.test(i.getAttribute("src") || ""));
    if (real) return real;
    const candidates = [root, ...root.querySelectorAll('[style*="background"]')];
    for (let i = 0; i < candidates.length; i += 1) {
      const style = candidates[i].getAttribute && candidates[i].getAttribute("style");
      if (!style) continue;
      const m = style.match(/background(?:-image)?\s*:[^;]*url\(\s*(['"]?)([^'")]+)\1\s*\)/i);
      if (m && m[2] && !/^data:/.test(m[2])) {
        const img = document.createElement("img");
        img.src = m[2];
        img.alt = "";
        return img;
      }
    }
    return null;
  }
  function parse2(element, { document }) {
    const cells = [];
    const cards = [...element.querySelectorAll(".venia-home-callout")];
    cards.forEach((card) => {
      const img = getImage2(card, document);
      const textRoot = card.querySelector(".venia-home-callout-text") || card;
      const body = [];
      textRoot.querySelectorAll("h1, h2, h3, h4, h5, h6, p").forEach((el) => {
        if (el.parentElement && el.parentElement.closest("p")) return;
        if (!el.textContent.trim()) return;
        body.push(el);
      });
      const link = card.querySelector("a[href]");
      if (link && !textRoot.contains(link) && link.textContent.trim()) {
        const p = document.createElement("p");
        p.append(link);
        body.push(p);
      }
      if (!img && body.length === 0) return;
      cells.push([img || "", body.length ? body : ""]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-overlay", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-feature.js
  function getImage3(root, document) {
    const real = [...root.querySelectorAll("img")].find((i) => !/image-placeholder/.test(i.className || "") && !/^data:/.test(i.getAttribute("src") || ""));
    if (real) return real;
    const candidates = [root, ...root.querySelectorAll('[style*="background"]')];
    for (let i = 0; i < candidates.length; i += 1) {
      const style = candidates[i].getAttribute && candidates[i].getAttribute("style");
      if (!style) continue;
      const m = style.match(/background(?:-image)?\s*:[^;]*url\(\s*(['"]?)([^'")]+)\1\s*\)/i);
      if (m && m[2] && !/^data:/.test(m[2])) {
        const img = document.createElement("img");
        img.src = m[2];
        img.alt = "";
        return img;
      }
    }
    return null;
  }
  function parse3(element, { document }) {
    const textCol = element.querySelector(".venia-home-banner-a-content");
    const imageCol = element.querySelector(".venia-home-banner-a-image");
    const text = [];
    const textRoot = textCol && textCol.querySelector(".text-root-aN9") || textCol;
    if (textRoot) {
      textRoot.querySelectorAll("h1, h2, h3, h4, h5, h6, p").forEach((el) => {
        if (el.parentElement && el.parentElement.closest("p")) return;
        if (!el.textContent.trim()) return;
        if (el.tagName === "P" && el.querySelector("a[href]") && el.textContent.trim() === [...el.querySelectorAll("a[href]")].map((a) => a.textContent.trim()).join(" ").trim()) return;
        text.push(el);
      });
    }
    const ctaLinks = textCol ? [...textCol.querySelectorAll("a[href]")].filter((a) => a.textContent.trim() && !a.closest("h1, h2, h3, h4, h5, h6")) : [];
    ctaLinks.forEach((a) => {
      const p = document.createElement("p");
      const link = document.createElement("a");
      link.href = a.getAttribute("href");
      link.textContent = a.textContent.trim();
      p.append(link);
      text.push(p);
    });
    const img = imageCol ? getImage3(imageCol, document) : null;
    const cells = [[text.length ? text : "", img || ""]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-feature", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-banner.js
  function getImage4(root, document) {
    const real = [...root.querySelectorAll("img")].find((i) => !/image-placeholder/.test(i.className || "") && !/^data:/.test(i.getAttribute("src") || ""));
    if (real) return real;
    const candidates = [root, ...root.querySelectorAll('[style*="background"]')];
    for (let i = 0; i < candidates.length; i += 1) {
      const style = candidates[i].getAttribute && candidates[i].getAttribute("style");
      if (!style) continue;
      const m = style.match(/background(?:-image)?\s*:[^;]*url\(\s*(['"]?)([^'")]+)\1\s*\)/i);
      if (m && m[2] && !/^data:/.test(m[2])) {
        const img = document.createElement("img");
        img.src = m[2];
        img.alt = "";
        return img;
      }
    }
    return null;
  }
  function parse4(element, { document }) {
    const imageCol = element.querySelector(".venia-home-banner-b-image");
    const textCol = element.querySelector(".venia-home-banner-b-content");
    const img = imageCol ? getImage4(imageCol, document) : null;
    const text = [];
    const textRoot = textCol && textCol.querySelector(".text-root-aN9") || textCol;
    if (textRoot) {
      textRoot.querySelectorAll("h1, h2, h3, h4, h5, h6, p").forEach((el) => {
        if (el.parentElement && el.parentElement.closest("p")) return;
        if (!el.textContent.trim()) return;
        const links = el.tagName === "P" ? [...el.querySelectorAll("a[href]")] : [];
        if (links.length > 1) {
          links.forEach((a) => {
            const p = document.createElement("p");
            p.append(a);
            text.push(p);
          });
          return;
        }
        text.push(el);
      });
    }
    const cells = [[img || "", text.length ? text : ""]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-banner", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/product-carousel.js
  var URL_KEY_TO_SKU = {
    "dulcea-infinity-scarf": "VA01",
    "carola-infinity-scarf": "VA02",
    "ombre-infinity-scarf": "VA03",
    "antonia-infinity-scarf": "VA04",
    "luna-scarf": "VA05",
    "natalia-scarf": "VA06"
  };
  var FALLBACK_SKUS = "VA01, VA02, VA03, VA04, VA05, VA06";
  function parse5(element, { document }) {
    const skus = [];
    element.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href") || "";
      const path = href.split(/[?#]/)[0];
      const last = path.split("/").filter(Boolean).pop() || "";
      const urlKey = last.replace(/\.html?$/i, "");
      const sku = URL_KEY_TO_SKU[urlKey];
      if (sku && !skus.includes(sku)) skus.push(sku);
    });
    const skuValue = skus.length ? skus.join(", ") : FALLBACK_SKUS;
    const cells = [["skus", skuValue]];
    const block = WebImporter.Blocks.createBlock(document, { name: "product-carousel", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/venia-cleanup.js
  function transform(hookName, element, payload) {
    if (hookName === "beforeTransform") {
      WebImporter.DOMUtils.remove(element, [
        // Off-canvas navigation drawer (category tree, switchers, auth bar)
        "aside.navigation-root-4eU",
        // Store/currency switcher bar above the header
        ".header-switchersContainer-3zb",
        // Main header (logo, mega menu, search/account/cart triggers, mini-cart)
        "header.header-root-bbN",
        ".pageLoadingIndicator-root_absolute-kYi",
        // Footer
        "footer.footer-root-TJu",
        // Overlay mask and toast container
        "button.mask-root-c6p",
        ".toastContainer-root--DS",
        "#toast-root",
        // Empty Page Builder dynamic block placeholders
        ".dynamicBlock-root-jVc.empty_hidden",
        // Lazy-load placeholder images (data: SVG); the loaded image sibling is kept
        "img.image-placeholder-XTV",
        // Non-content elements
        "script",
        "style",
        "noscript",
        "link",
        "iframe"
      ]);
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(element, [
        "header",
        "footer",
        "nav",
        "aside",
        "form",
        "button",
        "input",
        "source"
      ]);
      element.querySelectorAll("*").forEach((el) => {
        [...el.attributes].forEach((attr) => {
          const n = attr.name;
          if (n === "onclick" || n === "onload" || n.startsWith("data-track") || n.startsWith("data-analytics") || n.startsWith("data-gtm")) {
            el.removeAttribute(n);
          }
        });
      });
    }
  }

  // tools/importer/transformers/venia-sections.js
  var MARKER = "data-excat-section-id";
  function findSectionElement(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (let i = 0; i < selectors.length; i += 1) {
      const sel = selectors[i];
      if (!sel) continue;
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform2(hookName, element, payload) {
    const template = payload && payload.template;
    const sections = template && Array.isArray(template.sections) ? template.sections : [];
    if (sections.length < 2) return;
    const doc = element.ownerDocument || payload.document;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = findSectionElement(element, section);
        if (!el || !el.parentNode) continue;
        if (i > 0 || section.style) {
          const hr = doc.createElement("hr");
          if (section.style) hr.setAttribute(MARKER, section.id);
          if (i === 0) hr.setAttribute("data-excat-first-section", "true");
          el.parentNode.insertBefore(hr, el);
        }
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
        const metadata = WebImporter.Blocks.createBlock(doc, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        if (marker) {
          let cursor = marker.nextElementSibling;
          let last = marker;
          while (cursor && cursor.tagName !== "HR") {
            last = cursor;
            cursor = cursor.nextElementSibling;
          }
          last.after(metadata);
          marker.removeAttribute(MARKER);
          if (marker.hasAttribute("data-excat-first-section")) marker.remove();
        } else {
          const el = findSectionElement(element, section);
          if (el) el.after(metadata);
        }
      }
      element.querySelectorAll("hr[data-excat-first-section]").forEach((hr) => hr.remove());
    }
  }

  // tools/importer/transformers/venia-page-corrections.js
  var CORRECTIONS = {
    "https://venia.magento.com": [
      // Heels feature: "Shop Heels" and "Shop All Shoes" share one href, which the import merges into a
      // single link. Give each label its own paragraph and link.
      (main, document) => {
        const labels = ["Shop Heels", "Shop All Shoes"];
        const norm = (t) => t.replace(/\s+/g, " ").trim();
        const ctaParagraph = (href, label) => {
          const p = document.createElement("p");
          const a = document.createElement("a");
          a.setAttribute("href", href);
          a.textContent = label;
          p.append(a);
          return p;
        };
        main.querySelectorAll('a[href$="/shop-the-look.html"]').forEach((a) => {
          if (!a.isConnected) return;
          const href = a.getAttribute("href");
          const parent = a.parentElement;
          const merged = norm(a.textContent) === labels.join(" ");
          const sibling = [...(parent == null ? void 0 : parent.querySelectorAll("a")) || []].find((o) => o !== a && norm(o.textContent) === labels[1]);
          if (!merged && !(norm(a.textContent) === labels[0] && sibling)) return;
          const holder = parent && parent.tagName === "P" ? parent : null;
          const replacement = [ctaParagraph(href, labels[0]), ctaParagraph(href, labels[1])];
          if (holder) holder.replaceWith(...replacement);
          else {
            if (sibling) sibling.remove();
            a.replaceWith(...replacement);
          }
        });
      }
    ]
  };
  var FRAGMENT_CORRECTIONS = {
    // '<fragment document path, e.g. fragments/authors/jane-doe>': [(fragment, document) => { ... }],
  };
  var pageKey = (u) => {
    try {
      const { origin, pathname } = new URL(u);
      return `${origin}${pathname.replace(/\/$/, "")}`;
    } catch (e) {
      return u;
    }
  };
  var fragmentKey = (p) => String(p).replace(/\\/g, "/").replace(/\.plain\.html$/, "").split("/").reduce((parts, part) => {
    if (part === "..") parts.pop();
    else if (part && part !== ".") parts.push(part);
    return parts;
  }, []).join("/");
  function applyCorrections(element, payload, pageCorrections, fragmentCorrections) {
    const { document, params } = payload || {};
    if (!document || !params) return;
    if (element === document.body) {
      if (!params.originalURL) return;
      (pageCorrections[pageKey(params.originalURL)] || []).forEach((fix) => fix(element, document));
      return;
    }
    const fragment = (params.fragments || []).find((f) => f.element === element);
    if (!fragment || typeof fragment.path !== "string") return;
    (fragmentCorrections[fragmentKey(fragment.path)] || []).forEach((fix) => fix(element, document));
  }
  function transform3(hookName, element, payload) {
    if (hookName !== "afterTransform") return;
    applyCorrections(element, payload, CORRECTIONS, FRAGMENT_CORRECTIONS);
  }

  // tools/importer/import-home.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "carousel-hero": parse,
    "cards-overlay": parse2,
    "columns-feature": parse3,
    "columns-banner": parse4,
    "product-carousel": parse5
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [transform3];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey2 = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey2(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
      matches.forEach((element) => {
        if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
        pageBlocks.push({ name: blockDef.name, selector, element });
      });
    };
    template.blocks.forEach((blockDef) => {
      const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey2(u) === key);
      (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
    });
    template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
    return pageBlocks;
  }
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_home_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_home_exports);
})();
