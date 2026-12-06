/* Include after the existing inline script: <script src="assets/content.js" defer></script> */
(() => {
  'use strict';
  const source = document.currentScript;
  const contentRoot = new URL('../content/', source.src);
  const illustrations = new Map();
  ['sparse', 'network', 'learning'].forEach((key, index) => {
    const svg = document.querySelectorAll('#projects .project-card')[index]?.querySelector('.image-fallback');
    if (svg) illustrations.set(key, svg.cloneNode(true));
  });

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function safeURL(value, image = false) {
    const url = new URL(value, document.baseURI);
    if (!(image ? ['http:', 'https:'] : ['http:', 'https:', 'mailto:']).includes(url.protocol)) {
      throw new Error('Unsupported URL protocol');
    }
    return value;
  }

  function link(href, label) {
    const node = element('a', '', label);
    node.setAttribute('href', safeURL(href));
    return node;
  }

  function validDate(value, exact = false) {
    if (typeof value !== 'string' || !(exact ? /^\d{4}-\d{2}-\d{2}$/ : /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/).test(value)) return false;
    const full = value.length === 4 ? `${value}-01-01` : value.length === 7 ? `${value}-01` : value;
    const date = new Date(`${full}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === full;
  }

  function validate(rows, kind) {
    if (!Array.isArray(rows)) throw new Error('Content must be a JSON array');
    rows.forEach((row) => {
      if (!row || typeof row !== 'object' || Array.isArray(row)) throw new Error('Each item must be an object');
      ['title', 'description'].forEach((field) => {
        if (typeof row[field] !== 'string' || !row[field].trim()) throw new Error(`Missing ${field}`);
      });
      ['link', 'linkText', 'kicker', 'image', 'imageAlt', 'illustration', 'overview', 'type', 'status'].forEach((field) => {
        if (row[field] != null && typeof row[field] !== 'string') throw new Error(`Invalid ${field}`);
      });
      if (row.enabled != null && typeof row.enabled !== 'boolean') throw new Error('Invalid enabled value');
      if (row.tags != null && (!Array.isArray(row.tags) || row.tags.some((tag) => typeof tag !== 'string'))) throw new Error('Invalid tags');
      if (row.link) safeURL(row.link);
      if (row.image) safeURL(row.image, true);
      if (kind === 'news' && !validDate(row.date)) throw new Error('Invalid news date');
      if (row.deadline != null && !validDate(row.deadline, true)) throw new Error('Invalid deadline');
    });
    return rows.filter((row) => row.enabled !== false);
  }

  function photo(image, slot, fallback) {
    function update() {
      const ready = image.complete && image.naturalWidth > 0;
      image.hidden = !ready;
      slot.classList.toggle('has-photo', ready);
      if (fallback) fallback.toggleAttribute('hidden', ready);
    }
    image.addEventListener('load', update);
    image.addEventListener('error', update);
    update();
  }

  function project(row) {
    const article = element('article', 'project-card');
    const media = element('div', 'project-media image-slot');
    const template = illustrations.get(row.illustration) || illustrations.get('sparse');
    const fallback = template?.cloneNode(true);
    if (fallback) {
      fallback.removeAttribute('hidden');
      media.append(fallback);
    }
    if (row.image) {
      const image = element('img', 'content-photo');
      image.hidden = true;
      image.alt = row.imageAlt || row.title;
      image.decoding = 'async';
      photo(image, media, fallback);
      image.src = safeURL(row.image, true);
      media.prepend(image);
    }
    const body = element('div', 'project-body');
    if (row.kicker) body.append(element('span', 'project-kicker', row.kicker));
    body.append(element('h3', '', row.title), element('p', '', row.description));
    if (row.tags?.length) {
      const tags = element('div', 'tags');
      row.tags.forEach((tag) => tags.append(element('span', 'tag', tag)));
      body.append(tags);
    }
    if (row.overview || row.link) {
      const details = element('details', 'project-overview');
      details.append(element('summary', '', 'Research overview'));
      if (row.overview) details.append(element('p', '', row.overview));
      if (row.link) details.append(link(row.link, row.linkText || 'Learn more'));
      body.append(details);
    }
    article.append(media, body);
    return article;
  }

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function news(row) {
    const article = element('article', 'news-item');
    const date = element('time', 'news-date');
    date.dateTime = row.date;
    date.append(element('span', '', row.date.slice(0, 4)));
    if (row.date.length > 4) {
      const month = months[Number(row.date.slice(5, 7)) - 1];
      date.append(document.createTextNode(month + (row.date.length > 7 ? ` ${Number(row.date.slice(8, 10))}` : '')));
    }
    const body = element('div');
    if (row.type) body.append(element('span', 'news-type', row.type));
    const title = element('h3');
    title.append(row.link ? link(row.link, row.title) : document.createTextNode(row.title));
    body.append(title, element('p', '', row.description));
    article.append(date, body);
    return article;
  }

  function position(row) {
    const article = element('article', 'opportunity');
    const head = element('div', 'opportunity-head');
    head.append(element('h3', '', row.title));
    if (row.status) head.append(element('span', 'inquiry-label', row.status));
    article.append(head, element('p', '', row.description));
    if (row.deadline) {
      const paragraph = element('p');
      const date = element('time', '', row.deadline);
      date.dateTime = row.deadline;
      paragraph.append(document.createTextNode('Application deadline: '), date);
      article.append(paragraph);
    }
    if (row.link) article.append(link(row.link, row.linkText || 'Learn more'));
    return article;
  }

  async function load(file, selector, render, kind, emptyText) {
    const container = document.querySelector(selector);
    if (!container) return;
    try {
      const response = await fetch(new URL(file, contentRoot), {cache: 'no-cache'});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const rows = validate(await response.json(), kind);
      const fragment = document.createDocumentFragment();
      rows.forEach((row) => fragment.append(render(row)));
      if (!rows.length) fragment.append(element('p', 'pub-empty', emptyText));
      container.replaceChildren(fragment);
    } catch (error) {
      // Keep the original page content if the file cannot be loaded or validated.
      console.warn(`Could not load ${file}; retaining existing content.`, error);
    }
  }

  // Each section loads independently; one malformed file does not block the others.
  void Promise.allSettled([
    load('projects.json', '#projects .projects-grid', project, 'projects', 'Project updates will be posted here.'),
    load('news.json', '#news .news-list', news, 'news', 'News updates will be posted here.'),
    load('positions.json', '#open-positions .opportunities-list', position, 'positions', 'There are no advertised positions at present. Please contact us to discuss future opportunities.')
  ]);
})();
