(() => {
  const data = window.RAMBAM_TALMUD_DATA;
  const index = document.getElementById('index');
  const panel = document.getElementById('panel');
  const tabs = [...document.querySelectorAll('[data-mode]')];
  if (!data || !index || !panel) return;

  const BAR_LIMIT = 10;
  const hilchotById = new Map(data.hilchot.map(item => [item.id, item]));
  const tractatesById = new Map(data.tractates.map(item => [item.id, item]));
  // A Hebrew tractate name leads to the Bavli entry when there is one, otherwise to the Mishnah entry.
  const tractateByName = new Map();
  data.tractates.forEach(item => {
    if (!tractateByName.has(item.he) || item.kind === 'bavli') tractateByName.set(item.he, item);
  });

  let mode = 'hilchot';
  let current = { hilchot: data.hilchot[0].id, tractates: data.tractates[0].id };

  const el = (tag, attrs = {}, ...children) => {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (value === null || value === undefined || value === false) return;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value);
    });
    children.flat().forEach(child => child !== null && child !== undefined && node.append(child));
    return node;
  };

  function go(nextMode, id, focusPanel = false) {
    mode = nextMode;
    if (id) current[mode] = id;
    history.replaceState(null, '', `#${mode === 'hilchot' ? 'h' : 't'}=${current[mode]}`);
    render();
    if (focusPanel) panel.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  function renderIndex() {
    const groups = mode === 'hilchot'
      ? [['avodah', data.books.avodah], ['korbanot', data.books.korbanot]].map(([key, label]) => [label, data.hilchot.filter(item => item.book === key)])
      : [...new Set(data.tractates.map(item => item.group))].map(group => [group, data.tractates.filter(item => item.group === group)]);
    index.replaceChildren(...groups.map(([label, items]) => el('div', { class: 'index-group' },
      el('h2', { text: label }),
      el('div', { class: 'index-list' }, items.map(item => el('button', {
        type: 'button',
        class: 'index-item',
        'aria-current': String(item.id === current[mode]),
        onclick: () => go(mode, item.id, window.innerWidth <= 860)
      }, el('span', { text: mode === 'hilchot' ? item.he : item.label }), el('small', { text: String(item.total) }))))
    )));
  }

  function bars(rows, { color, link }) {
    const max = Math.max(1, ...rows.map(row => row.count));
    const list = el('ol', { class: 'bars' });
    const draw = limit => {
      list.replaceChildren(...rows.slice(0, limit).map((row, i) => {
        const target = link(row);
        const name = target
          ? el('button', { type: 'button', class: 'bar-name', onclick: target }, row.name)
          : el('span', { class: 'bar-name' }, row.name);
        const fill = el('span', { class: `bar-fill${color(row) ? ` bar-fill--${color(row)}` : ''}` });
        fill.style.width = `${(row.count / max) * 100}%`;
        fill.style.animationDelay = `${Math.min(i, 12) * 35}ms`;
        return el('li', { class: 'bar' }, name, el('span', { class: 'bar-track', 'aria-hidden': 'true' }, fill), el('span', { class: 'bar-count', 'aria-label': `${row.count} הלכות` }, String(row.count)));
      }));
    };
    draw(BAR_LIMIT);
    const wrap = el('div', {}, list);
    if (rows.length > BAR_LIMIT) {
      const more = el('button', { type: 'button', class: 'more', 'aria-expanded': 'false' }, `הציגו את כל ${rows.length}`);
      more.addEventListener('click', () => {
        const open = more.getAttribute('aria-expanded') !== 'true';
        draw(open ? rows.length : BAR_LIMIT);
        more.setAttribute('aria-expanded', String(open));
        more.textContent = open ? 'הציגו פחות' : `הציגו את כל ${rows.length}`;
      });
      wrap.append(more);
    }
    return wrap;
  }

  function chip(name, count, onclick, dotClass) {
    const parts = [dotClass ? el('span', { class: `dot dot--${dotClass}`, 'aria-hidden': 'true' }) : null, name, el('b', { text: String(count) })];
    return onclick ? el('button', { type: 'button', class: 'chip', onclick }, parts) : el('span', { class: 'chip' }, parts);
  }

  const toTractate = name => {
    const target = tractateByName.get(name);
    return target ? () => go('tractates', target.id, true) : null;
  };
  const toHilchot = id => (id && hilchotById.has(id) ? () => go('hilchot', id, true) : null);

  function renderHilchot(item) {
    const tractateRows = item.tractates.map(([name, count]) => ({ name, count }));
    const sources = (title, rows) => el('section', {},
      el('h4', { text: title }),
      rows.length ? el('div', { class: 'chips' }, rows.map(([name, count]) => chip(name, count))) : el('p', { class: 'empty', text: 'אין קישורים.' }));
    return [
      el('p', { class: 'detail-kicker', text: data.books[item.book] }),
      el('h2', { text: item.he }),
      el('p', { class: 'detail-desc', text: item.desc }),
      el('p', { class: 'detail-sub', text: `${item.chapters} פרקים · ${item.total} הלכות מקושרות לבבלי · ${item.tractates.length} מסכתות` }),
      el('p', { class: 'note', text: item.note }),
      el('div', { class: 'block' },
        el('h3', {}, 'המסכתות בתלמוד הבבלי', el('small', { text: 'מספר ההלכות המקושרות' })),
        bars(tractateRows, { color: () => '', link: row => toTractate(row.name) })),
      el('div', { class: 'block' },
        el('h3', {}, 'פרק אחר פרק', el('small', { text: 'עד ארבע המסכתות המובילות' })),
        el('ol', { class: 'rows' }, item.byChapter.map(([label, rows]) => el('li', { class: 'row' },
          el('span', { class: 'row-label', text: `פרק ${label}` }),
          el('div', { class: 'chips' }, rows.map(([name, count]) => chip(name, count, toTractate(name)))))))),
      el('div', { class: 'block' },
        el('h3', { text: 'משנה וירושלמי' }),
        el('div', { class: 'side-sources' }, sources('משנה', item.mishnah), sources('תלמוד ירושלמי', item.yerushalmi)))
    ];
  }

  function renderTractate(item) {
    const rows = item.hilchot.map(([name, book, count, id]) => ({ name, book, count, id }));
    const inBooks = rows.filter(row => row.book !== 'other').reduce((sum, row) => sum + row.count, 0);
    return [
      el('p', { class: 'detail-kicker', text: item.group }),
      el('h2', { text: item.kind === 'mishnah' ? `משנה ${item.he}` : `מסכת ${item.he}` }),
      el('p', { class: 'detail-desc', text: item.summary }),
      el('p', { class: 'detail-sub', text: `${item.total} הלכות ברמב״ם מקושרות · ${inBooks} מהן בספר עבודה ובספר הקרבנות · ${rows.length} חטיבות הלכה` }),
      el('div', { class: 'block' },
        el('h3', {}, 'נושאי המסכת', el('small', { text: 'ולאן כל גוש מוביל ברמב״ם' })),
        el('ol', { class: 'rows topics' }, item.blocks.map(([range, topic, leads]) => el('li', { class: 'row' },
          el('span', { class: 'row-label', text: range }),
          el('div', { class: 'topic' },
            el('p', { class: 'topic-text', text: topic }),
            el('p', { class: 'topic-leads' }, el('span', { 'aria-hidden': 'true', text: '← ' }), leads)))))),
      el('div', { class: 'block' },
        el('h3', {}, 'חטיבות ההלכה במשנה תורה', el('small', { text: 'מספר ההלכות המקושרות' })),
        bars(rows, { color: row => (row.book === 'avodah' ? '' : row.book), link: row => toHilchot(row.id) })),
      el('div', { class: 'block' },
        el('h3', {}, 'פרק אחר פרק', el('small', { text: 'עד ארבע חטיבות מובילות' })),
        el('ol', { class: 'rows' }, item.byPerek.map(([label, name, list]) => el('li', { class: 'row' },
          el('span', { class: 'row-label' }, label, name ? el('small', { text: name }) : null),
          el('div', { class: 'chips' }, list.map(([hil, book, count, id]) => chip(hil, count, toHilchot(id), book)))))))
    ];
  }

  function render() {
    tabs.forEach(tab => tab.setAttribute('aria-selected', String(tab.dataset.mode === mode)));
    panel.setAttribute('aria-labelledby', mode === 'hilchot' ? 'tab-hilchot' : 'tab-tractates');
    renderIndex();
    const item = mode === 'hilchot' ? hilchotById.get(current.hilchot) : tractatesById.get(current.tractates);
    panel.replaceChildren(...(mode === 'hilchot' ? renderHilchot(item) : renderTractate(item)));
    panel.style.animation = 'none';
    void panel.offsetWidth;
    panel.style.animation = '';
  }

  tabs.forEach(tab => tab.addEventListener('click', () => go(tab.dataset.mode)));
  tabs.forEach((tab, i) => tab.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const next = tabs[(i + 1) % tabs.length];
    next.focus();
    go(next.dataset.mode);
  }));

  function readHash() {
    const match = location.hash.match(/^#([ht])=(.+)$/);
    if (!match) return false;
    const nextMode = match[1] === 'h' ? 'hilchot' : 'tractates';
    const id = decodeURIComponent(match[2]);
    if (!(nextMode === 'hilchot' ? hilchotById : tractatesById).has(id)) return false;
    mode = nextMode;
    current[mode] = id;
    return true;
  }

  window.addEventListener('hashchange', () => { if (readHash()) render(); });
  readHash();
  render();
})();
