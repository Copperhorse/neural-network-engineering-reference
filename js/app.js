const familyMap = {
  feedforward:'feedforward', convolutional:'conv', recurrent:'recurrent',
  attention:'attention', graph:'graph', generative:'generative',
  statespace:'state space', dynamical:'dynamical', spiking:'spiking',
  spatial:'spatial / 3d', reinforcement:'reinforcement', hybrid:'hybrid'
};
const familyColorVar = {
  feedforward:'var(--fam-feedforward)', convolutional:'var(--fam-conv)', recurrent:'var(--fam-recurrent)',
  attention:'var(--fam-attention)', graph:'var(--fam-graph)', generative:'var(--fam-generative)',
  statespace:'var(--fam-statespace)', dynamical:'var(--fam-dynamical)', spiking:'var(--fam-spiking)',
  spatial:'var(--fam-spatial)', reinforcement:'var(--fam-rl)', hybrid:'var(--fam-hybrid)'
};
const deployMap = {
  'edge-cpu': { label: 'edge / cpu', cls: 'edge' },
  'consumer-gpu': { label: 'consumer gpu', cls: 'gpu' },
  'cluster': { label: 'cluster', cls: 'cluster' }
};
const kindMap = { family: 'family', model: 'model', framework: 'framework', method: 'method' };

const grid = document.getElementById('grid');
const countEl = document.getElementById('count');
const noResults = document.getElementById('no-results');
const searchInput = document.getElementById('search');
const compareBar = document.getElementById('compare-bar');
const compareChips = document.getElementById('compare-chips');
const btnOpenCompare = document.getElementById('btn-open-compare');
const btnClearCompare = document.getElementById('btn-clear-compare');
const compareModal = document.getElementById('compare-modal');
const modalBody = document.getElementById('modal-body');
const modalClose = document.getElementById('modal-close');
const guideToggle = document.getElementById('guide-toggle');
const guidePanel = document.getElementById('guide-panel');
const guideTabs = document.getElementById('guide-tabs');
const guideBody = document.getElementById('guide-body');
const btnResetFilters = document.getElementById('btn-reset-filters');

let filters = { family: 'all', kind: 'all', deploy: 'all', maturity: 'all', task: 'all' };
let searchVal = '';
let selectedIndices = [];
const MAX_COMPARE = 3;

// THEME TOGGLE (Bento pattern)
(function () {
  var root = document.documentElement;
  var btn = document.getElementById("themeToggle");
  var label = document.getElementById("themeLabel");
  function paint() {
    if (label) label.textContent = root.getAttribute("data-theme") === "dark" ? "Light mode" : "Vesper dark";
  }
  btn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("nn-cheatsheet-theme", next); } catch (e) {}
    paint();
  });
  paint();
})();

// SELECTION GUIDE + CORE MATH RENDERING
function renderGuide(domain) {
  if (domain === 'math') {
    guideBody.classList.add('full-width');
    guideBody.innerHTML = `
      <div class="math-grid">
        ${coreMathCards.map(c => `
          <div class="math-card">
            <div class="math-card-title">
              <span>${c.title}</span>
              <span class="kind-pill">${c.tag}</span>
            </div>
            <div class="math-eq">${c.eq}</div>
            <div class="math-meta">
              <div><strong>Time Complexity</strong>${c.time.replace(/\n/g, '<br>')}</div>
              <div><strong>Space / Memory</strong>${c.space.replace(/\n/g, '<br>')}</div>
            </div>
            <div class="math-note">${c.note}</div>
          </div>
        `).join('')}
      </div>
    `;
    return;
  }

  guideBody.classList.remove('full-width');
  const g = selectionGuides[domain];
  const stepsHtml = g.steps.map(s => `
    <div class="flow-step">
      <div class="flow-cond">${s.cond}</div>
      <div class="flow-rec">
        <span>${s.rec}</span>
        ${s.chips.map(c => `<button type="button" class="arch-jump" data-jump="${c}">${c} →</button>`).join('')}
      </div>
    </div>
  `).join('');

  const tableHtml = `
    <div class="tradeoff-wrap">
      <table class="tradeoff-table">
        <thead><tr>${g.headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
        <tbody>${g.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>
  `;
  guideBody.innerHTML = `<div class="guide-flow">${stepsHtml}</div>${tableHtml}`;
}

guideToggle.addEventListener('click', () => {
  const isOpen = guidePanel.classList.toggle('open');
  guideToggle.setAttribute('aria-expanded', String(isOpen));
  guideToggle.classList.toggle('active-toggle', isOpen);
  guideToggle.textContent = isOpen ? 'Selection & Math Guide ▴' : 'Selection & Math Guide ▾';
});

guideTabs.addEventListener('click', e => {
  const tab = e.target.closest('.guide-tab');
  if (!tab) return;
  guideTabs.querySelectorAll('.guide-tab').forEach(t => t.setAttribute('aria-selected', 'false'));
  tab.setAttribute('aria-selected', 'true');
  renderGuide(tab.dataset.domain);
});

function resetAllFilters() {
  filters = { family: 'all', kind: 'all', deploy: 'all', maturity: 'all', task: 'all' };
  ['family', 'kind', 'deploy', 'maturity', 'task'].forEach(key => {
    document.querySelectorAll(`.pill[data-filter="${key}"]`).forEach(p => {
      p.classList.toggle('active', p.dataset.val === 'all');
    });
  });
  searchInput.value = '';
  searchVal = '';
  update();
}

btnResetFilters.addEventListener('click', resetAllFilters);

guideBody.addEventListener('click', e => {
  const chip = e.target.closest('.arch-jump');
  if (!chip) return;
  resetAllFilters();
  searchInput.value = chip.dataset.jump;
  searchVal = chip.dataset.jump.toLowerCase().trim();
  update();
  grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

renderGuide('tabular');

function getRefLinksHtml(d) {
  const fallbackUrl = `https://arxiv.org/search/?query=${encodeURIComponent(d.name)}&searchtype=all`;
  let html = '';
  if (d.paper) html += `<a class="ref-link" href="${d.paper}" target="_blank" rel="noopener noreferrer">paper ↗</a>`;
  if (d.blog) html += `<a class="ref-link blog" href="${d.blog}" target="_blank" rel="noopener noreferrer">docs/blog ↗</a>`;
  if (!d.paper && !d.blog) html += `<a class="ref-link" href="${fallbackUrl}" target="_blank" rel="noopener noreferrer">papers ↗</a>`;
  return html;
}

function makeCard(d, idx) {
  const bestTags = d.bestFor.map(t => `<span class="tag best">${t}</span>`).join('');
  const avoidTags = d.avoid.map(t => `<span class="tag avoid">${t}</span>`).join('');
  const dep = deployMap[d.deploy];
  const matBadge = d.maturity === 'research'
    ? '<span class="badge research">research</span>'
    : '<span class="badge prod">prod</span>';

  const fallbackUrl = `https://arxiv.org/search/?query=${encodeURIComponent(d.name)}&searchtype=all`;
  const primaryUrl = d.paper || d.blog || fallbackUrl;

  const el = document.createElement('article');
  el.className = 'card';
  el.dataset.idx = idx;
  el.dataset.family = d.family;
  el.dataset.kind = d.kind;
  el.dataset.deploy = d.deploy;
  el.dataset.maturity = d.maturity;
  el.dataset.tasks = d.tasks.join(' ');
  el.dataset.search = [
    d.name, d.abbr, familyMap[d.family], d.kind, d.maturity, dep.label,
    d.input, d.output, d.tasks.join(' '), d.bestFor.join(' '), d.avoid.join(' '), d.note
  ].join(' ').toLowerCase();

  el.innerHTML = `
    <div class="card-header">
      <div>
        <div class="meta-line">
          <span class="family-tag">${familyMap[d.family]}</span>
          <span class="kind-pill">${kindMap[d.kind]}</span>
        </div>
        <div class="card-name"><a href="${primaryUrl}" target="_blank" rel="noopener noreferrer">${d.name}</a> <span class="card-abbr">(${d.abbr})</span></div>
      </div>
      <div class="badges">
        <span class="badge ${dep.cls}">${dep.label}</span>
        ${matBadge}
        <button class="compare-btn" type="button" data-idx="${idx}" title="Select up to 3 to compare">+ compare</button>
      </div>
    </div>
    <div class="io-strip"><span>${d.input}</span><span class="io-arrow">→</span><span>${d.output}</span></div>
    <div class="section-content">${d.note}</div>
    <div class="divider"></div>
    <div>
      <div class="section-label">best for</div>
      <div class="tag-row">${bestTags}</div>
    </div>
    <div>
      <div class="section-label">avoid when</div>
      <div class="tag-row">${avoidTags}</div>
    </div>
    <div class="card-footer">
      <div class="cost-strip">
        <span>train: <strong>${d.trainCost}</strong></span>
        <span>·</span>
        <span>infer: <strong>${d.inferCost}</strong></span>
      </div>
      <div class="ref-links">${getRefLinksHtml(d)}</div>
    </div>
  `;
  return el;
}

data.forEach((d, idx) => grid.appendChild(makeCard(d, idx)));
grid.appendChild(noResults);

function syncCompareUI() {
  const atLimit = selectedIndices.length >= MAX_COMPARE;

  grid.querySelectorAll('.card').forEach(card => {
    const idx = Number(card.dataset.idx);
    const isSel = selectedIndices.includes(idx);
    card.classList.toggle('selected', isSel);
    const btn = card.querySelector('.compare-btn');
    btn.classList.toggle('active', isSel);
    btn.textContent = isSel ? '✓ selected' : '+ compare';
    btn.disabled = !isSel && atLimit;
  });

  compareBar.classList.toggle('show', selectedIndices.length > 0);
  compareChips.innerHTML = selectedIndices.map(idx => `
    <span class="compare-chip">
      ${data[idx].abbr}
      <button type="button" data-remove="${idx}" aria-label="Remove ${data[idx].name}">×</button>
    </span>
  `).join('');

  btnOpenCompare.disabled = selectedIndices.length < 2;
  btnOpenCompare.textContent = `Compare (${selectedIndices.length}/${MAX_COMPARE})`;

  if (compareModal.open) {
    if (selectedIndices.length < 2) compareModal.close();
    else renderCompareModal();
  }
}

function toggleCompare(idx) {
  const pos = selectedIndices.indexOf(idx);
  if (pos !== -1) selectedIndices.splice(pos, 1);
  else if (selectedIndices.length < MAX_COMPARE) selectedIndices.push(idx);
  syncCompareUI();
}

function renderCompareModal() {
  const items = selectedIndices.map(idx => ({ ...data[idx], _idx: idx }));

  const headerCells = items.map(d => `
    <th class="arch-col">
      <div class="arch-col-bar" style="background:${familyColorVar[d.family]}"></div>
      <button class="arch-col-remove" type="button" data-remove="${d._idx}" title="Remove from comparison">✕</button>
      <div class="meta-line">
        <span class="family-tag" style="color:${familyColorVar[d.family]}">${familyMap[d.family]}</span>
        <span class="kind-pill">${kindMap[d.kind]}</span>
      </div>
      <div class="arch-col-name">${d.name} <span class="arch-col-abbr">(${d.abbr})</span></div>
    </th>
  `).join('');

  const deployCells = items.map(d => {
    const dep = deployMap[d.deploy];
    const mat = d.maturity === 'research'
      ? '<span class="badge research">research</span>'
      : '<span class="badge prod">prod</span>';
    return `<td><div class="tag-row"><span class="badge ${dep.cls}">${dep.label}</span>${mat}</div></td>`;
  }).join('');

  const costCells = items.map(d =>
    `<td><div class="cost-strip"><span>train: <strong>${d.trainCost}</strong></span> · <span>infer: <strong>${d.inferCost}</strong></span></div></td>`
  ).join('');

  const parallelCells = items.map(d => `<td><span class="tag">${d.parallelTrain}</span></td>`).join('');
  const ioCells = items.map(d => `<td><div class="io-strip"><span>${d.input}</span><span class="io-arrow">→</span><span>${d.output}</span></div></td>`).join('');
  const taskCells = items.map(d => `<td><div class="tag-row">${d.tasks.map(t => `<span class="tag">${t}</span>`).join('')}</div></td>`).join('');
  const noteCells = items.map(d => `<td><div class="compare-note">${d.note}</div></td>`).join('');
  const bestCells = items.map(d => `<td><div class="tag-row">${d.bestFor.map(t => `<span class="tag best">${t}</span>`).join('')}</div></td>`).join('');
  const avoidCells = items.map(d => `<td><div class="tag-row">${d.avoid.map(t => `<span class="tag avoid">${t}</span>`).join('')}</div></td>`).join('');
  const refCells = items.map(d => `<td><div class="ref-links">${getRefLinksHtml(d)}</div></td>`).join('');

  modalBody.innerHTML = `
    <table class="compare-table">
      <thead>
        <tr>
          <th class="row-label">entry</th>
          ${headerCells}
        </tr>
      </thead>
      <tbody>
        <tr><th class="row-label">deploy / status</th>${deployCells}</tr>
        <tr><th class="row-label">compute cost</th>${costCells}</tr>
        <tr><th class="row-label">parallel train</th>${parallelCells}</tr>
        <tr><th class="row-label">input → output</th>${ioCells}</tr>
        <tr><th class="row-label">tasks</th>${taskCells}</tr>
        <tr><th class="row-label">overview</th>${noteCells}</tr>
        <tr><th class="row-label">best for</th>${bestCells}</tr>
        <tr><th class="row-label">avoid when</th>${avoidCells}</tr>
        <tr><th class="row-label">references</th>${refCells}</tr>
      </tbody>
    </table>
  `;
}

btnOpenCompare.addEventListener('click', () => {
  if (selectedIndices.length < 2) return;
  renderCompareModal();
  if (!compareModal.open) compareModal.showModal();
});
modalClose.addEventListener('click', () => compareModal.close());
compareModal.addEventListener('click', e => { if (e.target === compareModal) compareModal.close(); });

grid.addEventListener('click', e => {
  const btn = e.target.closest('.compare-btn');
  if (btn) toggleCompare(Number(btn.dataset.idx));
});
compareChips.addEventListener('click', e => {
  const btn = e.target.closest('button[data-remove]');
  if (btn) toggleCompare(Number(btn.dataset.remove));
});
modalBody.addEventListener('click', e => {
  const btn = e.target.closest('.arch-col-remove');
  if (btn) toggleCompare(Number(btn.dataset.remove));
});
btnClearCompare.addEventListener('click', () => { selectedIndices = []; syncCompareUI(); });

function update() {
  let visible = 0;
  grid.querySelectorAll('.card').forEach(card => {
    const famOk = filters.family === 'all' || card.dataset.family === filters.family;
    const kindOk = filters.kind === 'all' || card.dataset.kind === filters.kind;
    const deployOk = filters.deploy === 'all' || card.dataset.deploy === filters.deploy;
    const matOk = filters.maturity === 'all' || card.dataset.maturity === filters.maturity;
    const taskOk = filters.task === 'all' || card.dataset.tasks.includes(filters.task);
    const searchOk = !searchVal || card.dataset.search.includes(searchVal);
    const show = famOk && kindOk && deployOk && matOk && taskOk && searchOk;
    card.classList.toggle('hidden', !show);
    if (show) visible++;
  });
  countEl.textContent = visible;
  noResults.classList.toggle('show', visible === 0);
}

['family', 'kind', 'deploy', 'maturity', 'task'].forEach(key => {
  document.querySelectorAll(`.pill[data-filter="${key}"]`).forEach(p => {
    p.addEventListener('click', () => {
      document.querySelectorAll(`.pill[data-filter="${key}"]`).forEach(x => x.classList.remove('active'));
      p.classList.add('active');
      filters[key] = p.dataset.val;
      update();
    });
  });
});

searchInput.addEventListener('input', e => {
  searchVal = e.target.value.toLowerCase().trim();
  update();
});

update();
