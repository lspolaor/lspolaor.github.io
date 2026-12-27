/* The homepage and the standalone map use the same collection and connections. */
(() => {
  const root = document.getElementById('spolaor-atlas');
  const { papers, topics, methods, paths } = atlasData;
  const compact = root.hasAttribute('data-compact');
  const find = selector => root.querySelector(selector);
  const esc = text => String(text).replace(/[&<>"']/g, c =>
    ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const normalize = value => value.toLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9α]+/g, ' ').trim();
  const byId = new Map(papers.map(p => [p.id, p]));
  const connections = new Map(papers.map(p => [p.id, []]));
  for (const [reason, sequence] of paths) {
    for (let i = 1; i < sequence.length; i++) {
      const [a, b] = [sequence[i - 1], sequence[i]];
      connections.get(a).push({paper: byId.get(b), reason});
      connections.get(b).push({paper: byId.get(a), reason});
    }
  }
  const searchText = new Map(papers.map(p => [p, normalize(
    [p.title, ...p.authors, p.id, p.year, p.status, ...p.techniques].join(' ')
  )]));
  const groups = {all: papers, human: papers.filter(p => !p.project), ai: papers.filter(p => p.project)};
  const state = {group: 'all', topics: '', methods: ''};

  function axis(key, label, values, all) {
    const entries = Object.entries(values);
    return `<div class="atlas-axis" data-axis="${key}">
      <span class="atlas-label">${label}</span>
      <select aria-label="${label}"><option value="">${all}</option>
        ${entries.map(([id, name]) => `<option value="${id}">${esc(name)}</option>`).join('')}
      </select>
      <div class="atlas-nodes" role="group" aria-label="${label}">
        ${entries.map(([id, name]) => `<button type="button" data-key="${id}" aria-pressed="false">
          <span>${esc(name)}</span><span class="atlas-number"></span>
        </button>`).join('')}
      </div>
    </div>`;
  }
  root.innerHTML = `
    <div class="atlas-filters">
      <div class="atlas-groups" role="group" aria-label="Project collection">
        ${Object.entries({all:'All', human:'Human Only', ai:'AI-Human Projects'}).map(([id, label]) =>
          `<button type="button" data-group="${id}" aria-pressed="false">${label} <span>${groups[id].length}</span></button>`).join('')}
      </div>
      <input type="search" aria-label="Search the map by title or author" placeholder="Search by title or author">
    </div>
    <div class="atlas-diagram">
      ${axis('topics', 'Topics', topics, 'All topics')}
      <svg class="atlas-lines" aria-hidden="true"></svg>
      ${axis('methods', 'Techniques', methods, 'All techniques')}
    </div>
    <div class="atlas-caption">
      <span>Choose a topic or technique to filter the list.<span class="atlas-key"> Lines show which techniques I’ve used in each area.</span></span>
      <button type="button" data-clear>Reset</button>
    </div>
    <div class="atlas-results">
      <button type="button" aria-controls="atlas-library" aria-expanded="${!compact}" data-browse>
        <span aria-live="polite"></span>
      </button>
      ${compact ? '<a href="map.html">Open full map</a>' : ''}
    </div>
    <div id="atlas-library" ${compact ? 'hidden' : ''}>
      <p class="atlas-dates">Years indicate the first arXiv announcement or the date of the research draft.</p>
      <div id="atlas-papers"></div>
    </div>`;

  const search = find('input');
  const graph = find('.atlas-diagram');
  const svg = find('.atlas-lines');
  const browse = find('[data-browse]');
  const library = find('#atlas-library');
  const list = find('#atlas-papers');
  const axes = [...graph.querySelectorAll('[data-axis]')].map(el => ({
    key: el.dataset.axis, select: el.querySelector('select'), buttons: [...el.querySelectorAll('button')]
  }));
  const [left, right] = axes;
  let pool = papers;
  let results = papers;
  let returnTo = null;

  function draw(preview = null) {
    if (!svg.clientWidth) return;
    const topic = preview?.closest('[data-axis="topics"]') ? preview.dataset.key : state.topics;
    const method = preview?.closest('[data-axis="methods"]') ? preview.dataset.key : state.methods;
    const box = svg.getBoundingClientRect();
    const mid = button => {
      const rect = button.getBoundingClientRect();
      return rect.top + rect.height / 2 - box.top;
    };
    const ends = right.buttons.map(mid);
    const w = box.width;
    const lines = [];
    for (const a of left.buttons) {
      const y = mid(a);
      const subset = pool.filter(p => p.topics.includes(a.dataset.key));
      right.buttons.forEach((b, index) => {
        if (!subset.some(p => p.methods.includes(b.dataset.key))) return;
        const on = (!topic || topic === a.dataset.key) && (!method || method === b.dataset.key);
        const z = ends[index];
        const strength = topic || method ? (on ? 'chosen' : 'faint') : '';
        lines.push(`<path class="${strength}" d="M0 ${y} C${w * .46} ${y}, ${w * .54} ${z}, ${w} ${z}"/>`);
      });
    }
    svg.innerHTML = lines.join('');
  }

  function paperTitle(p) {
    return esc(p.title).replace('C¹,α', 'C<sup>1,α</sup>');
  }

  function publication(p) {
    const links = [
      p.project && `<a href="${esc(p.project)}">Project &amp; proof map</a>`,
      `<a href="${esc(p.url)}">${p.id === 'r9' ? 'Draft PDF' : 'arXiv:' + esc(p.id)}</a>`,
      p.journal && `<a href="${esc(p.journal)}">Journal</a>`
    ].filter(Boolean);
    return `<article class="atlas-paper" data-id="${p.id}">
      <span class="atlas-year">${p.year}</span>
      <div>
        <h3><a href="${esc(p.project || p.url)}">${paperTitle(p)}</a></h3>
        <p class="atlas-authors">${esc(p.authors.join(' · '))}</p>
        <p class="atlas-sources">${esc(p.status)} · ${links.join(' · ')}</p>
        <details class="pub-more">
          <summary>Summary and connections</summary>
          <div class="atlas-details">
            <p>${esc(p.summary).replace('C¹,α', 'C<sup>1,α</sup>')}</p>
            <p class="atlas-tags"><strong>Topics</strong> ${esc(p.topics.map(k => topics[k]).join(' · '))}</p>
            <p class="atlas-tags"><strong>Techniques</strong> ${esc(p.techniques.join(' · '))}</p>
            <ul>${connections.get(p.id).map(({paper, reason}) => `
              <li><span>${esc(reason)}</span>
              <button type="button" data-linked="${paper.id}">${paperTitle(paper)}</button></li>`).join('')}
            </ul>
          </div>
        </details>
      </div>
    </article>`;
  }

  function setExpanded(open) {
    library.hidden = !open;
    browse.setAttribute('aria-expanded', String(open));
    const n = results.length;
    browse.querySelector('span').textContent = (open ? '' : 'Browse ') +
      (n === papers.length && !open ? 'all ' : '') + n + (n === 1 ? ' work' : ' works');
  }

  function showList() {
    find('.atlas-focus')?.remove();
    list.hidden = false;
    returnTo = null;
    list.innerHTML = results.length ? results.map(publication).join('') :
      '<p class="atlas-empty">No works match these filters. Try another search or reset the map.</p>';
  }

  function refresh(open = true) {
    const query = normalize(search.value).split(' ');
    pool = groups[state.group].filter(p => query.every(term => searchText.get(p).includes(term)));
    const matches = (p, key) => !state[key] || p[key].includes(state[key]);
    results = pool.filter(p => matches(p, 'topics') && matches(p, 'methods'));
    root.querySelectorAll('[data-group]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.group === state.group)));
    for (const {key, select, buttons} of axes) {
      const candidates = pool.filter(p => matches(p, key === 'topics' ? 'methods' : 'topics'));
      select.value = state[key];
      buttons.forEach((button, i) => {
        const id = button.dataset.key;
        const count = candidates.filter(p => p[key].includes(id)).length;
        const chosen = state[key] === id;
        button.setAttribute('aria-pressed', String(chosen));
        button.disabled = !chosen && !count;
        button.lastElementChild.textContent = count;
        const option = select.options[i + 1];
        option.textContent = button.firstElementChild.textContent + ' (' + count + ')';
        option.disabled = button.disabled;
      });
    }
    find('[data-clear]').disabled = !state.topics && !state.methods && state.group === 'all' && !search.value;
    if (open) showList();
    else list.replaceChildren();
    setExpanded(open);
    draw();
  }

  function reveal(element) {
    element.focus({preventScroll:true});
    element.scrollIntoView({block:'center'});
  }
  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const {group, key, linked} = button.dataset;
    if (group || button.hasAttribute('data-clear')) {
      state.group = group || 'all';
      state.topics = state.methods = search.value = '';
      refresh();
    } else if (key) {
      const axis = button.closest('[data-axis]').dataset.axis;
      state[axis] = state[axis] === key ? '' : key;
      refresh();
    } else if (button === browse) {
      if (library.hidden && !list.childElementCount) showList();
      setExpanded(library.hidden);
    } else if (linked) {
      // Keep the filtered list intact while following connections outside it.
      if (!returnTo) {
        returnTo = button;
        list.hidden = true;
        list.insertAdjacentHTML('beforebegin', '<div class="atlas-focus"></div>');
      }
      const focus = find('.atlas-focus');
      focus.innerHTML = '<button type="button" data-back>Back to results</button>' + publication(byId.get(linked));
      focus.querySelector('details').open = true;
      reveal(focus.querySelector('[data-back]'));
    } else if (button.hasAttribute('data-back')) {
      find('.atlas-focus').remove();
      list.hidden = false;
      reveal(returnTo);
      returnTo = null;
    }
  });
  search.addEventListener('input', () => refresh());
  for (const {key, select, buttons} of axes) {
    select.addEventListener('change', () => {
      state[key] = select.value;
      refresh();
    });
    for (const button of buttons) {
      button.addEventListener('pointerenter', e => {
        if (!button.disabled && e.pointerType === 'mouse') draw(button);
      });
      button.addEventListener('pointerleave', () => draw());
      button.addEventListener('focus', () => draw(button));
      button.addEventListener('blur', () => draw());
    }
  }
  refresh(!compact);
  new ResizeObserver(() => draw()).observe(graph);
  document.fonts.ready.then(() => draw());
})();
