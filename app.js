/* Renders DATA (data.js) into the page. No dependencies. */
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
  const $ = sel => document.querySelector(sel);
  const set = (sel, html) => { const n = $(sel); if (n) n.innerHTML = html; };
  const head = (title, note) =>
    `<div class="sec-head"><h2>${esc(title)}</h2>${note ? `<p>${esc(note)}</p>` : ''}</div>`;
  const chips = list => list && list.length
    ? `<div class="chips">${list.map(c => `<span class="chip">${esc(c)}</span>`).join('')}</div>` : '';

  if (typeof DATA === 'undefined') return;
  const projects = DATA.projects || [];
  const allApps = projects.flatMap(p => p.apps || []);

  /* ---------- stats ---------- */
  function renderStats(list) {
    return (list || []).map(s => `
      <div class="stat"><b>${esc(s.value === 'auto' ? allApps.length : s.value)}</b><span>${esc(s.label)}</span></div>`).join('');
  }

  /* ---------- app wall, one group per codebase ---------- */
  function renderWall() {
    const groups = projects.filter(p => p.apps && p.apps.length);
    if (!groups.length) return '';
    const tile = a => `
      <a class="tile" href="https://apps.apple.com/app/id${esc(a.id)}" target="_blank" rel="noopener"
         data-name="${esc(a.name)}" aria-label="${esc(a.name)} on the App Store">
        <img loading="lazy" src="${esc(a.icon)}" alt="" onerror="this.closest('.tile').classList.add('noimg')">
        <span class="ph">${esc(a.name)}</span>
      </a>`;
    return head(`${allApps.length} apps, ${groups.length} codebases`,
        'Every icon is a separate brand on the App Store, built as an Xcode target over a shared core.') + `
      <div class="wall reveal">${groups.map(g => `
        <div class="wall-group">
          <header><strong>${esc(g.name)}</strong><span class="label">${g.apps.length} live${g.org ? ` · ${esc(g.org)}` : ''}</span></header>
          <div class="grid">${g.apps.map(tile).join('')}</div>
        </div>`).join('')}
      </div>`;
  }

  /* ---------- selected work, bento ---------- */
  function renderWork() {
    if (!projects.length) return '';
    const icon = p => p.apps && p.apps[0]
      ? `<img src="${esc(p.apps[0].icon)}" alt="" loading="lazy">`
      : `<span class="mono-ic">${esc(p.name[0])}</span>`;
    const facts = p => {
      const rows = [['Role', p.role], ['Outcome', p.outcome], ['Constraints', p.constraints]]
        .filter(r => r[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
      return rows ? `<dl class="facts">${rows}</dl>` : '';
    };
    const links = p => p.links && p.links.length
      ? `<p class="plinks">${p.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('')}</p>` : '';
    const card = (p, i) => {
      const top = `
        <div class="card-top">${icon(p)}<div>
          <h3>${esc(p.name)}${p.status ? `<span class="pill">● ${esc(p.status)}</span>` : ''}</h3>
          <div class="meta">${esc([p.org, p.period].filter(Boolean).join(' · '))}</div></div></div>
        ${p.summary ? `<p class="lead">${p.summary}</p>` : ''}${links(p)}`;
      const more = p.bullets && p.bullets.length
        ? `<details class="more"><summary>How it was built</summary>${p.bullets.map(b => `<p>${b}</p>`).join('')}</details>` : '';
      if (i === 0) return `
        <article class="card feature reveal">
          <div>${top}${more}</div>
          <div class="side">${facts(p)}${chips(p.tech)}</div>
        </article>`;
      return `<article class="card reveal">${top}${facts(p)}${more}${chips(p.tech)}</article>`;
    };
    return head('Selected work', 'Newest first. Open “How it was built” for architecture and stack details.')
      + `<div class="bento">${projects.map(card).join('')}</div>`;
  }

  /* ---------- experience, timeline ---------- */
  function renderExperience(list) {
    if (!list || !list.length) return '';
    return head('Experience') + `<div class="timeline">${list.map(j => `
      <article class="job reveal">
        <div class="when">${esc(j.period || '')}</div>
        <div><h3>${esc(j.company)}${j.location ? `<span>${esc(j.location)}</span>` : ''}</h3>
          ${(j.paragraphs || []).map(p => `<p>${p}</p>`).join('')}</div>
      </article>`).join('')}</div>`;
  }

  /* ---------- writing ---------- */
  function renderWriting(list) {
    if (!list || !list.length) return '';
    return head('Writing') + `<div class="timeline">${list.map(w => `
      <article class="job reveal">
        <div class="when"></div>
        <div><h3>${w.url ? `<a href="${esc(w.url)}" target="_blank" rel="noopener">${esc(w.title)} ↗</a>` : esc(w.title)}</h3>
          ${w.summary ? `<p>${w.summary}</p>` : ''}</div>
      </article>`).join('')}</div>`;
  }

  /* ---------- skills, chips by group ---------- */
  function renderSkills(list) {
    if (!list || !list.length) return '';
    return head('Toolbox') + `<div class="skills">${list.map(s => typeof s === 'string'
      ? `<div class="skill reveal">${chips(s.split(/,\s*/))}</div>`
      : `<div class="skill reveal"><span class="label">${esc(s.label)}</span>${chips(String(s.items).split(/,\s*/))}</div>`
    ).join('')}</div>`;
  }

  set('#stats', renderStats(DATA.stats));
  set('#apps', renderWall());
  set('#work', renderWork());
  set('#experience', renderExperience(DATA.experience));
  set('#writing', renderWriting(DATA.writing));
  set('#skills', renderSkills(DATA.skills));
  document.querySelectorAll('section.block').forEach(s => { if (!s.innerHTML.trim()) s.hidden = true; });

  /* sections are filled by script, so a #hash link landed before they had height: jump again,
     and once more after fonts load (text reflows), unless the visitor has started scrolling */
  if (location.hash.length > 1) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) {
      let touched = false;
      const stop = () => { touched = true; };
      ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(e => addEventListener(e, stop, { once: true, passive: true }));
      const jump = () => { if (!touched) target.scrollIntoView({ behavior: 'instant', block: 'start' }); };
      jump();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(jump));
      addEventListener('load', () => requestAnimationFrame(jump), { once: true });
    }
  }

  /* ---------- theme toggle (saved choice is applied in <head>) ---------- */
  const root = document.documentElement;
  const btn = $('#theme');
  if (btn) btn.addEventListener('click', () => {
    const dark = root.dataset.theme
      ? root.dataset.theme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  });

  /* ---------- hairline under the bar once scrolled ---------- */
  const bar = $('#bar');
  if (bar) {
    const onScroll = () => bar.classList.toggle('scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
})();
