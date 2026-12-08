(() => {
  'use strict';

  const source = document.currentScript;
  const contentRoot = new URL('../content/', source.src);
  const illustrations = new Map();

  ['sparse', 'network', 'learning'].forEach((key, index) => {
    const svg = document.querySelectorAll(
      '#projects .project-card'
    )[index]?.querySelector('.image-fallback');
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
    const allowed = image
      ? ['http:', 'https:']
      : ['http:', 'https:', 'mailto:'];
    if (!allowed.includes(url.protocol)) {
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
    const pattern = exact
      ? /^\d{4}-\d{2}-\d{2}$/
      : /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/;

    if (typeof value !== 'string' || !pattern.test(value)) {
      return false;
    }

    const full = value.length === 4
      ? `${value}-01-01`
      : value.length === 7 ? `${value}-01` : value;
    const date = new Date(`${full}T00:00:00Z`);

    return !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === full;
  }

  function validate(rows, kind) {
    if (!Array.isArray(rows)) {
      throw new Error('Content must be a JSON array');
    }

    rows.forEach(row => {
      if (!row || typeof row !== 'object' || Array.isArray(row)) {
        throw new Error('Each item must be an object');
      }

      ['title', 'description'].forEach(field => {
        if (typeof row[field] !== 'string' || !row[field].trim()) {
          throw new Error(`Missing ${field}`);
        }
      });

      [
        'link', 'linkText', 'kicker', 'image', 'imageAlt',
        'illustration', 'overview', 'type', 'status'
      ].forEach(field => {
        if (row[field] != null && typeof row[field] !== 'string') {
          throw new Error(`Invalid ${field}`);
        }
      });

      if (row.enabled != null && typeof row.enabled !== 'boolean') {
        throw new Error('Invalid enabled value');
      }

      if (row.tags != null &&
          (!Array.isArray(row.tags) ||
           row.tags.some(tag => typeof tag !== 'string'))) {
        throw new Error('Invalid tags');
      }

      if (row.link) safeURL(row.link);
      if (row.image) safeURL(row.image, true);

      if (kind === 'news' && !validDate(row.date)) {
        throw new Error('Invalid news date');
      }
      if (row.deadline != null && !validDate(row.deadline, true)) {
        throw new Error('Invalid deadline');
      }
    });

    return rows.filter(row => row.enabled !== false);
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
    const template = illustrations.get(row.illustration) ||
      illustrations.get('sparse');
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
    if (row.kicker) {
      body.append(element('span', 'project-kicker', row.kicker));
    }
    body.append(
      element('h3', '', row.title),
      element('p', '', row.description)
    );

    if (row.tags?.length) {
      const tags = element('div', 'tags');
      row.tags.forEach(tag => tags.append(element('span', 'tag', tag)));
      body.append(tags);
    }

    if (row.overview || row.link) {
      const details = element('details', 'project-overview');
      details.append(element('summary', '', 'Research overview'));
      if (row.overview) {
        details.append(element('p', '', row.overview));
      }
      if (row.link) {
        details.append(link(row.link, row.linkText || 'Learn more'));
      }
      body.append(details);
    }

    article.append(media, body);
    return article;
  }

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  function news(row) {
    const article = element('article', 'news-item');
    const date = element('time', 'news-date');
    date.dateTime = row.date;
    date.append(element('span', '', row.date.slice(0, 4)));

    if (row.date.length > 4) {
      const month = months[Number(row.date.slice(5, 7)) - 1];
      const day = row.date.length > 7
        ? ` ${Number(row.date.slice(8, 10))}` : '';
      date.append(document.createTextNode(month + day));
    }

    const body = element('div');
    if (row.type) {
      body.append(element('span', 'news-type', row.type));
    }

    const title = element('h3');
    title.append(row.link
      ? link(row.link, row.title)
      : document.createTextNode(row.title));
    body.append(title, element('p', '', row.description));
    article.append(date, body);
    return article;
  }

  function position(row) {
    const article = element('article', 'opportunity');
    const head = element('div', 'opportunity-head');
    head.append(element('h3', '', row.title));

    if (row.status) {
      head.append(element('span', 'inquiry-label', row.status));
    }

    article.append(head, element('p', '', row.description));

    if (row.deadline) {
      const paragraph = element('p');
      const date = element('time', '', row.deadline);
      date.dateTime = row.deadline;
      paragraph.append(
        document.createTextNode('Application deadline: '), date
      );
      article.append(paragraph);
    }

    if (row.link) {
      article.append(link(row.link, row.linkText || 'Learn more'));
    }
    return article;
  }

  async function load(file, selector, render, kind, emptyText) {
    const container = document.querySelector(selector);
    if (!container) return;

    try {
      const response = await fetch(
        new URL(file, contentRoot), { cache: 'no-cache' }
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const rows = validate(await response.json(), kind);
      const fragment = document.createDocumentFragment();
      rows.forEach(row => fragment.append(render(row)));

      if (!rows.length) {
        fragment.append(element('p', 'pub-empty', emptyText));
      }
      container.replaceChildren(fragment);
    } catch (error) {
      console.warn(`Could not load ${file}; retaining existing content.`, error);
    }
  }

  function validatePeople(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('People must be grouped');
    }

    const groups = {};

    ['faculty', 'students', 'visitors', 'alumni'].forEach(key => {
      if (!Array.isArray(data[key])) {
        throw new Error(`Missing people group: ${key}`);
      }

      groups[key] = data[key].filter(row => {
        if (!row || typeof row !== 'object' || Array.isArray(row)) {
          throw new Error('Invalid member');
        }
        if (row.enabled != null && typeof row.enabled !== 'boolean') {
          throw new Error('Invalid enabled value');
        }
        if (typeof row.name !== 'string' || !row.name.trim()) {
          throw new Error('Missing member name');
        }

        [
          'role', 'interests', 'photo', 'website', 'websiteLabel',
          'email', 'program', 'supervisor', 'affiliation',
          'period', 'graduationYear', 'destination'
        ].forEach(field => {
          if (row[field] != null && typeof row[field] !== 'string') {
            throw new Error(`Invalid member ${field}`);
          }
        });

        if (row.photo) safeURL(row.photo, true);
        if (row.website) safeURL(row.website);
        return row.enabled !== false;
      });
    });

    return groups;
  }

  function memberLinks(row) {
    const links = element('div', 'person-links');
    if (row.website) {
      links.append(link(row.website, row.websiteLabel || 'Website'));
    }
    if (row.email) {
      links.append(link(`mailto:${row.email}`, 'Email'));
    }
    return links;
  }

  function memberPortrait(row) {
    const slot = element('div', 'person-top image-slot');
    const initials = row.name.trim().split(/\s+/u)
      .map(word => Array.from(word)[0]).slice(0, 2).join('');
    const fallback = element('span', 'initials image-fallback', initials);
    fallback.setAttribute('aria-hidden', 'true');
    slot.append(fallback);

    if (row.photo) {
      const image = element('img', 'content-photo person-photo');
      image.hidden = true;
      image.alt = row.name;
      image.decoding = 'async';
      photo(image, slot, fallback);
      image.src = safeURL(row.photo, true);
      slot.append(image);
    }
    return slot;
  }

  function facultyMember(row) {
    const article = element('article', 'person');
    const body = element('div', 'person-content');
    body.append(element('h3', '', row.name));

    if (row.role) {
      body.append(element('p', 'role', row.role));
    }
    if (row.interests) {
      body.append(element('p', 'interests', row.interests));
    }

    const links = memberLinks(row);
    if (links.childElementCount) body.append(links);
    article.append(memberPortrait(row), body);
    return article;
  }

  function listMember(row, group, groupedStudent = false) {
    const item = element('li', 'member-entry');
    if (row.photo) item.append(memberPortrait(row));

    const body = element('div', 'member-details');
    body.append(element('span', 'student-name', row.name));

    const fields = group === 'students'
      ? ['role', 'program']
      : group === 'visitors'
        ? ['role', 'affiliation', 'period']
        : ['role', 'graduationYear', 'destination'];

    const details = groupedStudent
      ? [row.program].filter(value =>
          value && !/^(?:ph\.?d\.?|doctoral program)$/i.test(value.trim()))
      : fields.map(field => row[field]).filter(Boolean);

    if (details.length) {
      body.append(element('span', 'student-program', details.join(' · ')));
    }
    if (row.supervisor) {
      body.append(element('p', '', `Supervisor: ${row.supervisor}`));
    }
    if (row.interests) {
      body.append(element('p', '', row.interests));
    }

    const links = memberLinks(row);
    if (links.childElementCount) body.append(links);
    item.append(body);
    return item;
  }

  function studentGroup(row) {
    const program = (row.program || '').trim();
    const role = (row.role || '').trim();

    if (/research student/i.test(`${program} ${role}`)) {
      return 'research-students';
    }
    if (/^(?:ph\.?d\.?|doctoral|d[1-9])/i.test(program) ||
        /ph\.?d\.?|doctoral/i.test(role)) {
      return 'phd-students';
    }
    if (/^(?:m[1-9]|master)/i.test(program) || /master/i.test(role)) {
      return 'masters-students';
    }
    if (/^(?:b[1-9]|bachelor|undergraduate)/i.test(program) ||
        /bachelor|undergraduate/i.test(role)) {
      return 'undergraduate-students';
    }
    return 'other-students';
  }

  async function loadPeople() {
    const container = document.querySelector('#people-content');
    if (!container) return;

    try {
      const response = await fetch(
        new URL('people.json', contentRoot), { cache: 'no-cache' }
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const groups = validatePeople(await response.json());
      const fragment = document.createDocumentFragment();

      if (groups.faculty.length) {
        const grid = element('div', 'people-grid');
        groups.faculty.forEach(row => grid.append(facultyMember(row)));
        fragment.append(grid);
      }

      const sections = [
        ['phd-students', 'PhD Students'],
        ['masters-students', 'Master’s Students'],
        ['undergraduate-students', 'Undergraduate Students'],
        ['research-students', 'Research Students'],
        ['other-students', 'Other Students']
      ].map(([id, title]) => ({
        id,
        title,
        key: 'students',
        rows: groups.students.filter(row => studentGroup(row) === id)
      }));

      if (!groups.students.length) {
        sections.push({
          id: 'students', title: 'Students', key: 'students', rows: []
        });
      }

      sections.push(
        {
          id: 'visitors', title: 'Visitors',
          key: 'visitors', rows: groups.visitors
        },
        {
          id: 'alumni', title: 'Alumni',
          key: 'alumni', rows: groups.alumni
        }
      );

      sections.forEach(({ id, title, key, rows }) => {
        if (!rows.length && id !== 'students') return;

        const section = element('section', 'students-section');
        const heading = element('h3', '', title);
        heading.id = `${id}-title`;
        section.setAttribute('aria-labelledby', heading.id);
        section.append(heading);

        if (rows.length) {
          const list = element('ul', 'students-list');
          rows.forEach(row => {
            list.append(listMember(row, key, key === 'students'));
          });
          section.append(list);
        } else {
          section.append(element(
            'p', 'students-note',
            'Student information will be added soon.'
          ));
        }

        fragment.append(section);
      });

      container.replaceChildren(fragment);
    } catch (error) {
      console.warn('Could not load people.json; retaining existing content.', error);
    }
  }

  void Promise.allSettled([
    loadPeople(),
    load(
      'projects.json', '#projects .projects-grid',
      project, 'projects', 'Project updates will be posted here.'
    ),
    load(
      'news.json', '#news .news-list',
      news, 'news', 'News updates will be posted here.'
    ),
    load(
      'positions.json', '#open-positions .opportunities-list',
      position, 'positions',
      'There are no advertised positions at present. Please contact us to discuss future opportunities.'
    )
  ]);
})();
