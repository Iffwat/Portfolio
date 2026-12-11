import { initEffects, observeReveals } from './effects.js';
import { certificates, issuers, badges } from '../data/certificates.js';

initEffects();

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const fileName = (c) => `Irsyad-Iffwat-${c.slug}.pdf`;

const state = { issuer: 'all', query: '', sort: 'newest' };
let visible = [];

/* ---------- Stats ---------- */
function renderStats() {
  const latest = certificates.reduce((a, c) => (c.date > a ? c.date : a), '');
  const stats = [
    [certificates.length, 'Certificates'],
    [Object.keys(issuers).length, 'Issuers'],
    [new Set(certificates.flatMap((c) => c.topics)).size, 'Topics Covered'],
    [fmtDate(latest), 'Latest Earned'],
  ];
  $('cert-stats').innerHTML = stats
    .map(([n, l]) => `<div class="stat-card glass-panel"><span class="stat-num">${esc(n)}</span><span class="stat-label">${esc(l)}</span></div>`)
    .join('');
}

/* ---------- Featured ---------- */
function renderFeatured() {
  const f = certificates.find((c) => c.featured);
  if (!f) { $('featured-section').hidden = true; return; }
  const iss = issuers[f.issuer];
  $('featured').innerHTML = `
    <article class="featured-card glass-panel reveal">
      <button type="button" class="featured-media hover-target" data-open="${esc(f.slug)}" aria-label="View ${esc(f.title)}">
        <img src="${esc(f.thumb)}" alt="${esc(f.title)} certificate" loading="lazy" width="1200" height="928" />
      </button>
      <div class="featured-body">
        <span class="cert-badge badge-${esc(f.issuer)}">${esc(iss.short)}</span>
        <h3>${esc(f.title)}</h3>
        <p class="featured-type">${esc(f.type)} &middot; ${esc(fmtDate(f.date))}</p>
        <p class="featured-desc">${esc(f.description || '')}</p>
        <div class="cert-topics">${f.topics.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        <div class="featured-actions">${actionLinks(f, true)}</div>
      </div>
    </article>`;
}

/* ---------- Filters ---------- */
function renderFilters() {
  const opts = [['all', 'All', certificates.length], ...Object.entries(issuers).map(([k, v]) => [k, v.short, certificates.filter((c) => c.issuer === k).length])];
  $('cert-filters').innerHTML = opts
    .map(([k, label, n]) => `<button type="button" class="chip hover-target${k === state.issuer ? ' active' : ''}" data-issuer="${esc(k)}" aria-pressed="${k === state.issuer}">${esc(label)} <span>${n}</span></button>`)
    .join('');
}

function actionLinks(c, withView = false) {
  return [
    withView ? `<button type="button" class="btn btn-primary hover-target" data-open="${esc(c.slug)}">View certificate</button>` : '',
    `<a class="btn btn-outline hover-target" href="${esc(c.pdf)}" target="_blank" rel="noopener">Open PDF</a>`,
    c.verify ? `<a class="btn btn-outline hover-target" href="${esc(c.verify)}" target="_blank" rel="noopener">Verify ↗</a>` : '',
  ].join('');
}

/* ---------- Grid ---------- */
function applyFilters() {
  const q = state.query.trim().toLowerCase();
  visible = certificates
    .filter((c) => state.issuer === 'all' || c.issuer === state.issuer)
    .filter((c) => !q || [c.title, c.type, issuers[c.issuer].name, ...c.topics].join(' ').toLowerCase().includes(q))
    .sort((a, b) => (state.sort === 'az' ? a.title.localeCompare(b.title)
      : state.sort === 'oldest' ? a.date.localeCompare(b.date) || a.title.localeCompare(b.title)
        : b.date.localeCompare(a.date) || a.title.localeCompare(b.title)));
  renderGrid();
}

function renderGrid() {
  $('cert-grid').innerHTML = visible
    .map((c, i) => `
      <article class="cert-card glass-panel tilt-element reveal" style="transition-delay:${Math.min(i, 8) * 40}ms">
        <button type="button" class="cert-thumb hover-target" data-open="${esc(c.slug)}" aria-label="View ${esc(c.title)}">
          <img src="${esc(c.thumb)}" alt="" loading="lazy" width="1200" height="928" />
          <span class="cert-badge badge-${esc(c.issuer)}">${esc(issuers[c.issuer].short)}</span>
          <span class="cert-zoom" aria-hidden="true">View ⤢</span>
        </button>
        <div class="cert-body">
          <span class="cert-date">${esc(fmtDate(c.date))}</span>
          <h3 class="cert-title">${esc(c.title)}</h3>
          <p class="cert-type">${esc(c.type)}</p>
          <div class="cert-topics">${c.topics.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
          <div class="cert-links">
            <a class="cert-link hover-target" href="${esc(c.pdf)}" target="_blank" rel="noopener">PDF</a>
            <a class="cert-link hover-target" href="${esc(c.pdf)}" download="${esc(fileName(c))}">Download</a>
            ${c.verify ? `<a class="cert-link hover-target" href="${esc(c.verify)}" target="_blank" rel="noopener">Verify ↗</a>` : ''}
          </div>
        </div>
      </article>`)
    .join('');
  $('cert-count').textContent = `Showing ${visible.length} of ${certificates.length} certificates`;
  $('cert-empty').hidden = visible.length > 0;
  observeReveals($('cert-grid'));
}

function renderBundles() {
  $('cert-bundles').innerHTML = `
    <span class="bundles-label">Download complete sets</span>
    ${Object.entries(issuers).filter(([, v]) => v.bundle).map(([k, v]) => {
      const n = certificates.filter((c) => c.issuer === k).length;
      return `<a class="btn btn-outline hover-target" href="${esc(v.bundle)}" download>${esc(v.short)} &middot; ${n} certificates (PDF)</a>`;
    }).join('')}`;
}

/* ---------- Badges ---------- */
function renderBadges() {
  if (!badges.length) { $('badges-section').hidden = true; return; }
  $('badge-grid').innerHTML = badges.map((b) => `
    <article class="badge-card glass-panel reveal">
      <a class="badge-media hover-target" href="${esc(b.img)}" target="_blank" rel="noopener" aria-label="View ${esc(b.title)} badge">
        <img src="${esc(b.img)}" alt="${esc(b.title)} badge" loading="lazy" width="1000" height="1000" />
      </a>
      <div class="badge-body">
        <span class="cert-badge badge-${esc(b.issuer)}">${esc(issuers[b.issuer].short)}</span>
        <h3 class="badge-title">${esc(b.title)}</h3>
        <div class="cert-topics">${b.topics.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      </div>
    </article>`).join('');
}

/* ---------- Viewer ---------- */
const viewer = $('cert-viewer');
let viewIndex = 0;
let viewList = certificates;

function openViewer(slug) {
  viewList = visible.some((c) => c.slug === slug) ? visible : certificates;
  viewIndex = viewList.findIndex((c) => c.slug === slug);
  showCurrent();
  if (!viewer.open) viewer.showModal();
  history.replaceState(null, '', `#${slug}`);
}

function showCurrent() {
  const c = viewList[viewIndex];
  const iss = issuers[c.issuer];
  $('viewer-img').src = c.thumb;
  $('viewer-img').alt = `${c.title} certificate`;
  $('viewer-issuer').textContent = iss.provider;
  $('viewer-title').textContent = c.title;
  $('viewer-sub').textContent = `${c.type} · ${fmtDate(c.date)}`;
  $('viewer-topics').innerHTML = c.topics.map((t) => `<span class="tag">${esc(t)}</span>`).join('');
  $('viewer-actions').innerHTML = `
    <a class="btn btn-primary hover-target" href="${esc(c.pdf)}" target="_blank" rel="noopener">Open PDF</a>
    <a class="btn btn-outline hover-target" href="${esc(c.pdf)}" download="${esc(fileName(c))}">Download</a>
    ${c.verify ? `<a class="btn btn-outline hover-target" href="${esc(c.verify)}" target="_blank" rel="noopener">Verify ↗</a>` : ''}`;
  $('viewer-pos').textContent = `${viewIndex + 1} / ${viewList.length}`;
  const multi = viewList.length > 1;
  $('viewer-prev').hidden = !multi;
  $('viewer-next').hidden = !multi;
}

function step(d) {
  viewIndex = (viewIndex + d + viewList.length) % viewList.length;
  showCurrent();
  history.replaceState(null, '', `#${viewList[viewIndex].slug}`);
}

/* ---------- Events ---------- */
document.addEventListener('click', (e) => {
  const open = e.target.closest('[data-open]');
  if (open) { openViewer(open.dataset.open); return; }
  const chip = e.target.closest('[data-issuer]');
  if (chip) { state.issuer = chip.dataset.issuer; renderFilters(); applyFilters(); }
});

$('cert-search').addEventListener('input', (e) => { state.query = e.target.value; applyFilters(); });
$('cert-sort').addEventListener('change', (e) => { state.sort = e.target.value; applyFilters(); });

$('viewer-close').addEventListener('click', () => viewer.close());
$('viewer-prev').addEventListener('click', () => step(-1));
$('viewer-next').addEventListener('click', () => step(1));
viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});

/* ---------- Init ---------- */
renderStats();
renderFeatured();
renderFilters();
applyFilters();
renderBundles();
renderBadges();
observeReveals();

// Deep link: certificates.html#amazon-ec2 opens that certificate
const deep = decodeURIComponent(location.hash.slice(1));
if (deep && certificates.some((c) => c.slug === deep)) openViewer(deep);
