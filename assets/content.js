async function loadPeople() {
  const container = document.querySelector('#people-content');
  if (!container) return;

  try {
    const response = await fetch(
      new URL('people.json', contentRoot),
      { cache: 'no-cache' }
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const groups = validatePeople(await response.json());
    const fragment = document.createDocumentFragment();

    // Faculty
    if (groups.faculty.length) {
      const grid = element('div', 'people-grid');
      groups.faculty.forEach(row => grid.append(facultyMember(row)));
      fragment.append(grid);
    }

    // Classify students using their program and role.
    function category(row) {
      const program = (row.program || '').trim();
      const role = (row.role || '').trim();

      if (/research student/i.test(`${program} ${role}`))
        return 'research';

      if (/^(ph\.?d\.?|doctoral|d\d)/i.test(program) ||
          /ph\.?d\.?|doctoral/i.test(role))
        return 'phd';

      if (/^(m\d|master)/i.test(program) || /master/i.test(role))
        return 'masters';

      if (/^(b\d|bachelor|undergraduate)/i.test(program) ||
          /bachelor|undergraduate/i.test(role))
        return 'undergraduate';

      return 'other';
    }

    const sections = [
      ['phd', 'PhD Students'],
      ['masters', 'Master’s Students'],
      ['undergraduate', 'Undergraduate Students'],
      ['research', 'Research Students'],
      ['other', 'Other Students']
    ].map(([id, title]) => ({
      id,
      title,
      key: 'students',
      rows: groups.students.filter(row => category(row) === id)
    }));

    sections.push(
      {
        id: 'visitors',
        title: 'Visitors',
        key: 'visitors',
        rows: groups.visitors
      },
      {
        id: 'alumni',
        title: 'Alumni',
        key: 'alumni',
        rows: groups.alumni
      }
    );

    sections.forEach(({ id, title, key, rows }) => {
      if (!rows.length) return;

      const section = element('section', 'students-section');
      const heading = element('h3', '', title);
      heading.id = `${id}-title`;
      section.setAttribute('aria-labelledby', heading.id);
      section.append(heading);

      const list = element('ul', 'students-list');

      rows.forEach(row => {
        if (key === 'students') {
          // The heading already identifies the degree.
          // Keep year labels such as M1, M2 and B4.
          const program = /^(ph\.?d\.?|doctoral program)$/i.test(
            (row.program || '').trim()
          ) ? '' : (row.program || '');

          list.append(listMember(
            { ...row, role: '', program },
            'students'
          ));
        } else {
          list.append(listMember(row, key));
        }
      });

      section.append(list);
      fragment.append(section);
    });

    if (!groups.students.length) {
      fragment.append(element(
        'p',
        'students-note',
        'Student information will be added soon.'
      ));
    }

    container.replaceChildren(fragment);
  } catch (error) {
    console.warn(
      'Could not load people.json; retaining existing content.',
      error
    );
  }
}
