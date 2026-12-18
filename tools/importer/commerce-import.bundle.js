/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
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

  // tools/importer/commerce-import.js
  var commerce_import_exports = {};
  __export(commerce_import_exports, {
    default: () => commerce_import_default
  });
  var PLP_URLS = {
    "/venia-accessories/venia-belts.html": { urlpath: "venia-accessories/venia-belts" }
  };
  function parseCategoryTitle(document) {
    const el = document.querySelector('h1[class*="category-title"]') || document.querySelector("main h1");
    if (!el) {
      console.warn("\u26A0\uFE0F parseCategoryTitle: category H1 not found in document");
      return null;
    }
    const h1 = document.createElement("h1");
    h1.textContent = el.textContent.trim();
    return h1;
  }
  function buildProductListPage(document, urlpath) {
    return WebImporter.DOMUtils.createTable([
      ["product-list-page"],
      ["urlpath", urlpath]
    ], document);
  }
  function resolveUrlPath(pathname, document) {
    if (PLP_URLS[pathname]) return PLP_URLS[pathname].urlpath;
    const derived = pathname.replace(/^\/+/, "").replace(/\.html?$/i, "").replace(/\/+$/, "");
    if (!derived) {
      console.warn("\u26A0\uFE0F urlpath could not be detected \u2014 please enter it manually", document.title);
    }
    return derived;
  }
  function transformPLP(document, pathname) {
    var _a, _b;
    const main = document.body;
    const title = parseCategoryTitle(document);
    const urlpath = resolveUrlPath(pathname, document);
    const plpBlock = buildProductListPage(document, urlpath);
    const metaTitle = (((_a = document.querySelector("title")) == null ? void 0 : _a.textContent) || "").replace(/\s*-\s*Default Store View\s*$/i, "").trim();
    const metaDescription = ((_b = document.querySelector('meta[name="description"]')) == null ? void 0 : _b.getAttribute("content")) || "";
    main.innerHTML = "";
    const section = document.createElement("div");
    if (title) section.append(title);
    section.append(plpBlock);
    main.append(section);
    const meta = {};
    if (metaTitle) meta.Title = metaTitle;
    if (metaDescription) meta.Description = metaDescription;
    if (Object.keys(meta).length) {
      main.append(WebImporter.Blocks.getMetadataBlock(document, meta));
    }
    return main;
  }
  var commerce_import_default = {
    transform({ document, url }) {
      const { pathname } = new URL(url);
      const element = transformPLP(document, pathname);
      const rawPath = pathname.replace(/\.html?$/i, "").replace(/\/+$/, "") || "/index";
      return [{ element, path: WebImporter.FileUtils.sanitizePath(rawPath) }];
    }
  };
  return __toCommonJS(commerce_import_exports);
})();
