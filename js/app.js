/* Digital Diario v2.0 — tutto resta nel browser (localStorage). Nessun server. 4 lingue. */
{
const LANGS = window.DD_LANGS;
const KEY = 'digitalDiario.v1';
const LKEY = 'digitalDiario.lang';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const pad = n => String(n).padStart(2, '0');
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dateOf = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => keyOf(new Date());
const addDays = (k, n) => { const d = dateOf(k); d.setDate(d.getDate() + n); return keyOf(d); };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- lingua ---------- */
function pickLang() {
  try { const l = localStorage.getItem(LKEY); if (l && LANGS[l]) return l; } catch (e) {}
  const nav = (navigator.languages || [navigator.language || 'it']).map(x => x.slice(0, 2).toLowerCase());
  return nav.find(x => LANGS[x]) || 'it';
}
let lang = pickLang(), L = LANGS[lang], D = L.data;
function setLang(l) {
  if (!LANGS[l]) return;
  lang = l; L = LANGS[l]; D = L.data;
  try { localStorage.setItem(LKEY, l); } catch (e) {}
  applyChrome(); render();
}
function t(k, v) {
  let s = L.ui[k] ?? LANGS.it.ui[k] ?? k;
  if (v) for (const [a, b] of Object.entries(v)) s = s.split('{' + a + '}').join(b);
  return s;
}
const fmt = (k, o) => new Intl.DateTimeFormat(L.locale, o).format(dateOf(k));
const longDate = k => cap(fmt(k, { weekday: 'long', day: 'numeric', month: 'long' }));
const shortDate = k => fmt(k, { day: 'numeric', month: 'short', year: 'numeric' });
const monthTitle = (y, m) => cap(new Intl.DateTimeFormat(L.locale, { month: 'long', year: 'numeric' }).format(new Date(y, m - 1, 1)));
const weekdays = () => [...Array(7)].map((_, i) => cap(new Intl.DateTimeFormat(L.locale, { weekday: 'short' }).format(new Date(2024, 0, 1 + i))).replace('.', ''));

const ICON = {
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  l: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
  r: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
  tick: '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>'
};

/* ---------- stato ---------- */
let S = null;
let cur = today();
let calMonth = today().slice(0, 7);
let openIdeas = {};

function blank() {
  return { v: 1, name: '', created: today(),
    questions: D.defaultQuestions.map(q => ({ id: uid(), t: q })),
    habits: [], days: {}, tutto: {}, custom: [], mantras: [], read: {} };
}
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return normalize(JSON.parse(raw)); } catch (e) { console.warn(e); }
  return null;
}
function normalize(o) {
  if (!o || typeof o !== 'object') return null;
  const b = blank();
  for (const k of Object.keys(b)) if (o[k] === undefined) o[k] = b[k];
  return o;
}
let saveTimer, storageOk = true;
function save(now) {
  clearTimeout(saveTimer);
  const go = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); storageOk = true; markDirty(); } catch (e) { storageOk = false; toast(t('saveFail')); } };
  now ? go() : (saveTimer = setTimeout(go, 300));
}
function snapshot() { return JSON.stringify(S); }
function undoable(msg, snap) { toast(msg, t('undo'), () => { S = JSON.parse(snap); save(true); render(); }); }

/* ---------- toast & modale ---------- */
let toastTimer;
function toast(msg, act, fn) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>${act ? `<button type="button">${esc(act)}</button>` : ''}`;
  el.hidden = false;
  if (act) el.querySelector('button').onclick = () => { el.hidden = true; fn(); };
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.hidden = true, act ? 6000 : 2800);
}
function modal(html, bind) {
  const m = $('#modal');
  m.innerHTML = `<div class="box2" role="dialog" aria-modal="true">${html}</div>`;
  m.hidden = false;
  m.onclick = e => { if (e.target === m || e.target.closest('[data-close]')) m.hidden = true; };
  bind && bind(m);
}

/* ---------- abitudini e statistiche ---------- */
const day = k => (S.days[k] ||= { a: {}, h: {}, x: [], f: '' });
const peekDay = k => S.days[k];
const activeHabits = k => S.habits.filter(h => h.from <= k && (!h.to || k < h.to));
function dayScore(k) {
  const hs = activeHabits(k), d = peekDay(k);
  const ex = d?.x || [];
  const total = hs.length + ex.length;
  if (!total) return null;
  const done = hs.filter(h => d?.h?.[h.id]).length + ex.filter(x => x.d).length;
  return { done, total, pct: Math.round(done / total * 100) };
}
function rangePct(from, to) {
  let done = 0, total = 0;
  for (let k = from; k <= to; k = addDays(k, 1)) { const s = dayScore(k); if (s) { done += s.done; total += s.total; } }
  return total ? Math.round(done / total * 100) : null;
}
function habitStreak(h) {
  let k = today();
  if (!peekDay(k)?.h?.[h.id]) k = addDays(k, -1);
  let n = 0;
  while (k >= h.from && peekDay(k)?.h?.[h.id]) { n++; k = addDays(k, -1); }
  return n;
}
function bestDayStreak() {
  let k = today(); const ok = x => { const s = dayScore(x); return s && s.pct >= 80; };
  if (!ok(k)) k = addDays(k, -1);
  let n = 0; while (ok(k)) { n++; k = addDays(k, -1); }
  return n;
}
const hasWriting = d => d && (d.f?.trim() || Object.values(d.a || {}).some(v => v && v.trim()));
const level = p => p == null ? '' : p === 0 ? '' : p < 34 ? 'l1' : p < 67 ? 'l2' : p < 100 ? 'l3' : 'l4';
const isReadHabit = name => Object.values(LANGS).some(l => new RegExp(l.data.readWord, 'i').test(name));

/* ---------- tutto ---------- */
const sections = () => [...D.tuttoSections, ...S.custom.map(c => ({ ...c, type: 'list', custom: true }))];
const T = id => (S.tutto[id] ||= { items: [], text: '' });
function ideasFor(sec) {
  if (sec.ideas === 'qualities') return D.qualities;
  if (sec.ideas === 'values') return D.values;
  if (sec.ideas === 'phrases') return D.phrases;
  return sec.ideas || [];
}
function addItem(secId, txt, g) {
  txt = txt.trim(); if (!txt) return false;
  T(secId).items.push({ id: uid(), t: txt, g: g || '' });
  save(); return true;
}

/* ---------- testata e router ---------- */
function applyChrome() {
  document.documentElement.lang = lang;
  document.title = t('appName');
  $$('#tabs a').forEach(a => { a.querySelector('span').textContent = t('tab_' + a.dataset.v); });
  const sel = $('#langSel');
  sel.innerHTML = Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === lang ? 'selected' : ''}>${esc(v.short)}</option>`).join('');
  sel.setAttribute('aria-label', t('language'));
  $('.brand').setAttribute('aria-label', t('appName'));
}
const VIEWS = { oggi: vOggi, calendario: vCal, tutto: vTutto, mantra: vMantra, personalizza: vPers, benvenuto: vWelcome };
function route() {
  let v = location.hash.slice(1);
  if (!S) v = 'benvenuto';
  else if (!VIEWS[v] || v === 'benvenuto') v = 'oggi';
  return v;
}
function render() {
  const v = route();
  $$('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.v === v));
  $('#tabs').style.visibility = S ? '' : 'hidden';
  VIEWS[v]();
  paintCloud();
}
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });

/* ================= OGGI ================= */
function vOggi() {
  const k = cur, d = peekDay(k) || { a: {}, h: {}, x: [], f: '' };
  const sc = dayScore(k), pct = sc ? sc.pct : 0;
  const hs = activeHabits(k);
  const C = 2 * Math.PI * 46;
  const frasi = T('frasi').items.length ? T('frasi').items.map(i => i.t) : D.phrases;
  const seed = [...k].reduce((a, c) => a + c.charCodeAt(0), 0);
  const frase = frasi[seed % frasi.length];
  const isToday = k === today();
  app.innerHTML = `
  <div class="dayhead">
    <div>
      <div class="kicker">${isToday ? (S.name ? t('helloName', { name: esc(S.name) }) : t('hello')) : k < today() ? t('viewing') : t('futurePage')}</div>
      <h1>${esc(longDate(k))}</h1>
      <div class="datenav">
        <button class="icon" data-nav="-1" aria-label="${t('prevDay')}">${ICON.l}</button>
        <input type="date" id="pick" value="${k}" aria-label="${t('pickDay')}" style="width:auto">
        <button class="icon" data-nav="1" aria-label="${t('nextDay')}">${ICON.r}</button>
        ${isToday ? '' : `<button class="btn sm" data-nav="0">${t('backToday')}</button>`}
      </div>
    </div>
    <div class="ring" title="${t('habitsDone')}">
      <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="var(--h0)" stroke-width="8"/>
      <circle cx="50" cy="50" r="46" fill="none" stroke="var(--red)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}" style="transition:stroke-dashoffset .4s"/></svg>
      <div class="val"><div>${sc ? pct + '%' : '–'}<small>${sc ? t('xOfY', { x: sc.done, y: sc.total }) : t('habitsLower')}</small></div></div>
    </div>
  </div>

  <div class="quote">
    <div class="hand">“${esc(frase)}”</div>
    <button class="btn pri" id="readBtn">${S.read[k] ? t('rereadTutto') : t('readTutto')}</button>
  </div>

  <div class="sec-title"><h2>${t('dailyQuestions')}</h2><a class="small mute" href="#personalizza">${t('changeQuestions')}</a></div>
  ${S.questions.length ? `<div class="qgrid">${S.questions.map(q => `
    <div class="q"><label for="q_${q.id}">${esc(q.t)}</label>
    <textarea id="q_${q.id}" data-q="${q.id}" rows="3">${esc(d.a?.[q.id] || '')}</textarea></div>`).join('')}</div>`
    : `<p class="empty">${t('noQuestions')} <a href="#personalizza">${t('addSome')}</a>.</p>`}

  <div class="lower">
    <section>
      <div class="sec-title"><h2>${t('habits')}</h2><a class="small mute" href="#personalizza">${t('manageHabits')}</a></div>
      ${hs.length ? `<div class="habits">${hs.map(h => {
        const st = habitStreak(h);
        return `<label class="hab"><input type="checkbox" data-h="${h.id}" ${d.h?.[h.id] ? 'checked' : ''}><span class="box">${ICON.tick}</span><span class="hn">${esc(h.name)}</span>${st > 1 ? `<span class="streak" title="${t('inARowTitle')}">${t('inARow', { n: st })}</span>` : ''}</label>`;
      }).join('')}</div>` : `<p class="empty">${t('noHabits')} <a href="#personalizza">${t('pickSome')}</a></p>`}
      <h3 style="margin-top:20px">${t('onlyToday')}</h3>
      <div class="habits">${(d.x || []).map(x => `
        <label class="hab"><input type="checkbox" data-x="${x.id}" ${x.d ? 'checked' : ''}><span class="box">${ICON.tick}</span><span class="hn">${esc(x.t)}</span>
        <button class="icon" data-delx="${x.id}" aria-label="${t('remove')} ${esc(x.t)}">${ICON.x}</button></label>`).join('')}</div>
      <form class="addline" id="addX"><input id="xIn" placeholder="${t('onlyTodayPh')}" aria-label="${t('onlyToday')}"><button class="btn">${t('add')}</button></form>
    </section>
    <section class="free">
      <h3>${t('freeThoughts')}</h3>
      <textarea id="free" aria-label="${t('freeThoughts')}" placeholder="${t('freePh')}">${esc(d.f || '')}</textarea>
      <div class="saved" id="saved"></div>
    </section>
  </div>
  <div class="row" style="margin-top:26px">
    <button class="btn" id="printDay">${t('printThis')}</button>
    <button class="btn ghost" id="printBlank">${t('printBlank')}</button>
  </div>`;

  const grow = el => { el.style.height = 'auto'; el.style.height = Math.max(96, el.scrollHeight) + 'px'; };
  $$('.q textarea').forEach(el => { grow(el); el.oninput = () => { day(k).a[el.dataset.q] = el.value; grow(el); save(); flash(); }; });
  $('#free').oninput = e => { day(k).f = e.target.value; save(); flash(); };
  $$('[data-h]').forEach(c => c.onchange = () => { const dd = day(k); c.checked ? dd.h[c.dataset.h] = 1 : delete dd.h[c.dataset.h]; save(); rerenderKeep(); });
  $$('[data-x]').forEach(c => c.onchange = () => { const x = day(k).x.find(x => x.id === c.dataset.x); x.d = c.checked; save(); rerenderKeep(); });
  $$('[data-delx]').forEach(b => b.onclick = e => { e.preventDefault(); const sn = snapshot(); day(k).x = day(k).x.filter(x => x.id !== b.dataset.delx); save(); render(); undoable(t('taskRemoved'), sn); });
  $('#addX').onsubmit = e => { e.preventDefault(); const v = $('#xIn').value.trim(); if (!v) return; day(k).x.push({ id: uid(), t: v, d: false }); save(); render(); $('#xIn').focus(); };
  $$('[data-nav]').forEach(b => b.onclick = () => { const n = +b.dataset.nav; cur = n === 0 ? today() : addDays(cur, n); render(); });
  $('#pick').onchange = e => { if (e.target.value) { cur = e.target.value; render(); } };
  $('#readBtn').onclick = () => openReader(k);
  $('#printDay').onclick = () => doPrint(printDay(k, true));
  $('#printBlank').onclick = () => printBlankDialog();
}
let flashT;
function flash() { const s = $('#saved'); if (!s) return; s.textContent = t('saved'); clearTimeout(flashT); flashT = setTimeout(() => s.textContent = '', 1500); }
function rerenderKeep() { const y = scrollY; render(); scrollTo(0, y); }

/* ---------- lettura mattutina ---------- */
function tuttoHTML() {
  const out = [];
  for (const sec of sections()) {
    if (sec.id === 'raggiunto') {
      const it = T('raggiunto').items; if (!it.length) continue;
      out.push(`<h2>${esc(sec.title)}</h2><ul>${it.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(i => `<li>${esc(i.t)}${i.date ? ` <span class="mute">· ${esc(shortDate(i.date))}</span>` : ''}</li>`).join('')}</ul>`);
      continue;
    }
    const tt = T(sec.id);
    if (sec.type === 'text') { if (tt.text.trim()) out.push(`<h2>${esc(sec.title)}</h2>${tt.text.trim().split(/\n+/).map(p => `<p>${esc(p)}</p>`).join('')}`); continue; }
    if (!tt.items.length) continue;
    out.push(`<h2>${esc(sec.title)}</h2>`);
    if (sec.type === 'grouped') {
      const groups = [...new Set(tt.items.map(i => i.g || ''))];
      for (const g of groups) out.push(`${g ? `<h3>${esc(g)}</h3>` : ''}<ul>${tt.items.filter(i => (i.g || '') === g).map(i => `<li>${esc(i.t)}</li>`).join('')}</ul>`);
    } else out.push(`<ul>${tt.items.map((i, n) => `<li>${sec.numbered ? (n + 1) + ') ' : ''}${esc(i.t)}</li>`).join('')}</ul>`);
  }
  for (const m of S.mantras) if (m.p.length) out.push(`<h2>${t('mantraPrefix')} · ${esc(m.s)}</h2><ul>${m.p.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`);
  return out.join('') || `<p class="mute">${t('tuttoEmpty')}</p>`;
}
function openReader(k) {
  const r = document.createElement('div');
  r.className = 'reader';
  r.innerHTML = `<button class="btn close" data-close>${t('close')}</button><div class="inner">
    <h1>${t('myTutto')}</h1><p class="mute">${S.name ? esc(S.name) + ' · ' : ''}${esc(longDate(k))}. ${t('readerIntro')}</p>
    ${tuttoHTML()}
    <div class="row" style="margin-top:40px"><button class="btn pri" id="didRead">${t('didRead')}</button><button class="btn" data-close>${t('close')}</button></div></div>`;
  document.body.appendChild(r);
  document.body.style.overflow = 'hidden';
  const onKey = e => { if (e.key === 'Escape') close(); };
  const close = () => { r.remove(); document.body.style.overflow = ''; removeEventListener('keydown', onKey); render(); };
  r.addEventListener('click', e => { if (e.target.closest('[data-close]')) close(); });
  addEventListener('keydown', onKey);
  $('#didRead', r).onclick = () => {
    S.read[k] = 1;
    const h = activeHabits(k).find(h => isReadHabit(h.name));
    if (h) day(k).h[h.id] = 1;
    save(true); close(); toast(h ? t('readTicked', { name: h.name }) : t('goodStart'));
  };
}

/* ================= CALENDARIO ================= */
function vCal() {
  const [y, m] = calMonth.split('-').map(Number);
  const first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate();
  const offset = (first.getDay() + 6) % 7;
  const td = today();
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push('<div class="cell out"></div>');
  for (let n = 1; n <= days; n++) {
    const k = `${y}-${pad(m)}-${pad(n)}`, fut = k > td, sc = fut ? null : dayScore(k), d = peekDay(k);
    cells.push(`<button class="cell ${level(sc?.pct)} ${fut ? 'fut' : ''} ${k === td ? 'today' : ''}" data-k="${k}" ${fut ? 'disabled' : ''} aria-label="${esc(longDate(k))}${sc ? ', ' + sc.pct + '%' : ''}">
      ${n}${sc ? `<span class="p">${sc.pct}%</span>` : ''}${hasWriting(d) ? `<span class="dot" title="${t('youWrote')}"></span>` : ''}</button>`);
  }
  const monthEnd = `${y}-${pad(m)}-${pad(days)}`;
  const mPct = rangePct(`${y}-${pad(m)}-01`, monthEnd < td ? monthEnd : td);
  const wPct = rangePct(addDays(td, -6), td);
  const sc = dayScore(td);
  const written = Object.keys(S.days).filter(k => hasWriting(S.days[k])).length;
  const hs = S.habits.filter(h => !h.to);
  const from30 = addDays(td, -29);
  const P = v => v == null ? '–' : v + '%';
  app.innerHTML = `
  <div class="calhead">
    <h1>${esc(monthTitle(y, m))}</h1>
    <button class="icon" data-m="-1" aria-label="${t('prevMonth')}">${ICON.l}</button>
    <button class="btn sm" data-m="0">${t('today')}</button>
    <button class="icon" data-m="1" aria-label="${t('nextMonth')}">${ICON.r}</button>
  </div>
  <div class="stats">
    <div class="stat"><b>${P(sc?.pct)}</b><span>${t('statToday')}</span></div>
    <div class="stat"><b>${P(wPct)}</b><span>${t('stat7')}</span></div>
    <div class="stat"><b>${P(mPct)}</b><span>${t('statMonth')}</span></div>
    <div class="stat"><b>${bestDayStreak()}</b><span>${t('stat80')}</span></div>
  </div>
  <div class="cal">${weekdays().map(x => `<div class="dow">${esc(x)}</div>`).join('')}${cells.join('')}</div>
  <div class="legend">${t('less')} <i style="background:var(--h0)"></i><i style="background:var(--h1)"></i><i style="background:var(--h2)"></i><i style="background:var(--h3)"></i><i style="background:var(--h4)"></i> ${t('more')} &nbsp;·&nbsp; <i style="background:var(--pen);width:8px;height:8px;border-radius:50%"></i> ${t('youWrote')} &nbsp;·&nbsp; ${t('pagesWritten', { n: written })}</div>

  <div class="sec-title"><h2>${t('last30')}</h2></div>
  ${hs.length ? `<table class="htable"><tbody>${hs.map(h => {
    let done = 0, tot = 0, strip = '';
    for (let k = from30; k <= td; k = addDays(k, 1)) {
      const act = h.from <= k; const y2 = act && peekDay(k)?.h?.[h.id];
      if (act) { tot++; if (y2) done++; }
      strip += `<i class="${!act ? 'na' : y2 ? 'y' : ''}" title="${esc(shortDate(k))}"></i>`;
    }
    return `<tr><td class="n">${esc(h.name)}</td><td class="st"><div class="strip">${strip}</div></td><td class="num">${tot ? Math.round(done / tot * 100) + '%' : '–'}</td><td class="num">${t('inARow', { n: habitStreak(h) })}</td></tr>`;
  }).join('')}</tbody></table>` : `<p class="empty">${t('noHabitsStats')}</p>`}`;
  $$('[data-m]').forEach(b => b.onclick = () => {
    const n = +b.dataset.m;
    if (n === 0) calMonth = td.slice(0, 7); else { const d = new Date(y, m - 1 + n, 1); calMonth = keyOf(d).slice(0, 7); }
    render();
  });
  $$('.cell[data-k]').forEach(c => c.onclick = () => { cur = c.dataset.k; location.hash = 'oggi'; });
}

/* ================= TUTTO ================= */
function vTutto() {
  const secs = sections();
  app.innerHTML = `
  <div class="spread"><h1>${t('myTutto')}</h1><div class="row"><button class="btn pri" id="readT">${t('readingMode')}</button><button class="btn" id="printT">${t('print')}</button></div></div>
  <p class="lead mute">${t('tuttoLead')}</p>
  <nav class="toc" aria-label="${t('sections')}">${secs.map(s => `<a href="#tutto" data-go="${s.id}">${esc(s.short || s.title)}</a>`).join('')}<a href="#tutto" data-go="nuova">+ ${t('newSection')}</a></nav>
  ${secs.map(secHTML).join('')}
  <section class="tsec" id="s_nuova"><h2>${t('addOwnSection')}</h2>
    <p class="mute small">${t('addOwnSectionHint')}</p>
    <form class="addrow" id="newSec" style="grid-template-columns:minmax(0,1fr) auto"><input id="newSecIn" placeholder="${t('newSectionPh')}" aria-label="${t('newSectionPh')}"><button class="btn pri">${t('create')}</button></form>
  </section>`;
  bindTutto();
}
function secHTML(sec) {
  const tt = T(sec.id);
  const head = `<h2>${esc(sec.title)}${sec.type !== 'text' ? ` <span class="count">${tt.items.length}${sec.max ? '/' + sec.max : ''}</span>` : ''}</h2>
    ${sec.hint ? `<details class="how"><summary>${t('howTo')}</summary><p>${esc(sec.hint)}</p></details>` : ''}`;
  const delSec = sec.custom ? `<button class="btn sm ghost" data-delsec="${sec.id}">${t('deleteSection')}</button>` : '';
  if (sec.type === 'text') {
    return `<section class="tsec" id="s_${sec.id}">${head}<textarea class="big" data-text="${sec.id}" aria-label="${esc(sec.title)}" placeholder="${t('purposePh')}">${esc(tt.text)}</textarea>
      ${ideasBlock(sec, true)}</section>`;
  }
  if (sec.type === 'done') {
    const it = tt.items.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    return `<section class="tsec" id="s_${sec.id}">${head}
      ${it.length ? `<ul class="items one">${it.map(i => `<li><span class="t" contenteditable="true" data-edit="${sec.id}:${i.id}">${esc(i.t)}</span><span class="d">${i.date ? esc(shortDate(i.date)) : ''}</span>
        <button class="icon" data-undone="${i.id}" aria-label="${t('backToWants')}" title="${t('backToWants')}">${ICON.back}</button>
        <button class="icon" data-del="${sec.id}:${i.id}" aria-label="${t('delete')}">${ICON.x}</button></li>`).join('')}</ul>` : `<p class="empty">${t('doneEmpty')}</p>`}
      <form class="addrow" data-add="${sec.id}"><input placeholder="${t('doneAddPh')}" aria-label="${t('doneAddPh')}"><button class="btn">${t('add')}</button></form></section>`;
  }
  let body;
  if (sec.type === 'grouped') {
    const groups = [...new Set([...tt.items.map(i => i.g || ''), ...(sec.groups || [])])].filter(g => g !== '' || tt.items.some(i => !i.g));
    const used = groups.filter(g => tt.items.some(i => (i.g || '') === g));
    body = used.length ? used.map(g => `<div class="grp"><h3>${esc(g || t('general'))}</h3>${itemsList(sec, tt.items.filter(i => (i.g || '') === g))}</div>`).join('') : `<p class="empty">${t('sectionEmpty')}</p>`;
    body += `<form class="addrow g" data-add="${sec.id}"><input placeholder="${t('addPh')}" aria-label="${esc(sec.title)}">
      <select aria-label="${t('category')}">${groups.filter(Boolean).map(g => `<option>${esc(g)}</option>`).join('')}<option value="__new">+ ${t('newCategory')}…</option></select>
      <button class="btn">${t('add')}</button><button type="button" class="btn ghost" data-ideas="${sec.id}">${t('ideas')}</button></form>`;
  } else {
    body = tt.items.length ? itemsList(sec, tt.items) : `<p class="empty">${t('sectionEmpty')}</p>`;
    body += `<form class="addrow" data-add="${sec.id}"><input placeholder="${sec.type === 'wants' ? t('wantsPh') : t('addPh')}" aria-label="${esc(sec.title)}">
      <button class="btn">${t('add')}</button>${ideasFor(sec).length ? `<button type="button" class="btn ghost" data-ideas="${sec.id}">${t('ideas')}</button>` : ''}</form>`;
  }
  return `<section class="tsec" id="s_${sec.id}">${head}${body}${ideasBlock(sec)}${delSec}</section>`;
}
function itemsList(sec, items) {
  return `<ul class="items ${sec.type === 'wants' || sec.id === 'frasi' || sec.id === 'viaggi' ? 'one' : ''} ${sec.numbered ? 'num' : ''}">${items.map(i => `<li>
    ${sec.type === 'wants' ? `<input type="checkbox" class="check" data-done="${i.id}" aria-label="${t('reached')}">` : ''}
    <span class="t" contenteditable="true" data-edit="${sec.id}:${i.id}">${esc(i.t)}</span>
    <button class="icon" data-del="${sec.id}:${i.id}" aria-label="${t('delete')}">${ICON.x}</button></li>`).join('')}</ul>`;
}
function ideasBlock(sec, always) {
  const list = ideasFor(sec);
  if (!list.length) return '';
  if (always) return `<details class="how"${openIdeas[sec.id] ? ' open' : ''}><summary>${t('ideasToStart')}</summary><div class="chips" style="margin-top:8px">${list.map(x => `<button class="chip" data-addtext="${sec.id}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></details>`;
  if (!openIdeas[sec.id]) return '';
  const have = new Set(T(sec.id).items.map(i => i.t.toLowerCase()));
  return `<div class="ideas"><h4>${sec.type === 'grouped' ? t('ideasHintGrouped') : t('ideasHint')}</h4><div class="chips">${list.map(x => `<button class="chip ${have.has(x.toLowerCase()) ? 'on' : ''}" data-chip="${sec.id}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`;
}
function bindTutto() {
  const keepY = () => { const y = scrollY; render(); scrollTo(0, y); };
  $('#readT').onclick = () => openReader(today());
  $('#printT').onclick = () => doPrint(`<div class="pt"><h1>${t('myTutto')}</h1>${tuttoHTML()}</div>`);
  $$('[data-go]').forEach(a => a.onclick = e => { e.preventDefault(); $('#s_' + a.dataset.go)?.scrollIntoView({ behavior: 'smooth' }); });
  $$('form[data-add]').forEach(f => {
    const sel = f.querySelector('select');
    if (sel) sel.onchange = () => {
      if (sel.value !== '__new') return;
      modal(`<h2>${t('newCategory')}</h2><form id="ncat" class="addline" style="margin-top:14px"><input id="ncatIn" placeholder="${t('newCategoryPh')}" aria-label="${t('newCategory')}"><button class="btn pri">${t('create')}</button></form>`, m => {
        $('#ncatIn', m).focus();
        $('#ncat', m).onsubmit = e => { e.preventDefault(); const v = $('#ncatIn', m).value.trim(); if (!v) return; const o = document.createElement('option'); o.textContent = v; sel.insertBefore(o, sel.lastElementChild); sel.value = v; m.hidden = true; f.querySelector('input').focus(); };
      });
      sel.value = sel.options[0]?.value || '';
    };
    f.onsubmit = e => {
      e.preventDefault(); const inp = f.querySelector('input'); const id = f.dataset.add;
      const sec = sections().find(s => s.id === id);
      if (sec?.max && T(id).items.length >= sec.max) { toast(t('maxN', { n: sec.max })); return; }
      const g = sel && sel.value !== '__new' ? sel.value : '';
      if (id === 'raggiunto') { if (inp.value.trim()) { T(id).items.push({ id: uid(), t: inp.value.trim(), date: today() }); save(); } }
      else addItem(id, inp.value, g);
      keepY();
      const again = $(`form[data-add="${id}"]`); again?.querySelector('input').focus();
      if (sel && g) { const s2 = again?.querySelector('select'); if (s2) s2.value = g; }
    };
  });
  $$('[data-ideas]').forEach(b => b.onclick = () => { openIdeas[b.dataset.ideas] = !openIdeas[b.dataset.ideas]; keepY(); });
  $$('[data-chip]').forEach(c => c.onclick = () => {
    const id = c.dataset.chip, v = c.dataset.v, sec = sections().find(s => s.id === id), tt = T(id);
    const ex = tt.items.find(i => i.t.toLowerCase() === v.toLowerCase());
    if (ex) { tt.items = tt.items.filter(i => i !== ex); save(); keepY(); return; }
    if (sec.max && tt.items.length >= sec.max) { toast(t('maxN', { n: sec.max })); return; }
    const sel = $(`form[data-add="${id}"] select`);
    addItem(id, v, sel && sel.value !== '__new' ? sel.value : (sec.groups?.[0] || ''));
    const g = sel?.value; keepY();
    const s2 = $(`form[data-add="${id}"] select`); if (s2 && g) s2.value = g;
  });
  $$('[data-addtext]').forEach(c => c.onclick = () => { const id = c.dataset.addtext; const tt = T(id); openIdeas[id] = true; tt.text = (tt.text.trim() ? tt.text.trim() + '\n' : '') + c.dataset.v; save(); keepY(); });
  $$('[data-text]').forEach(ta => ta.oninput = () => { T(ta.dataset.text).text = ta.value; save(); });
  $$('[data-edit]').forEach(el => {
    el.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } };
    el.onblur = () => {
      const [sid, iid] = el.dataset.edit.split(':'); const it = T(sid).items.find(i => i.id === iid); if (!it) return;
      const v = el.textContent.trim();
      if (!v) { const sn = snapshot(); T(sid).items = T(sid).items.filter(i => i.id !== iid); save(); keepY(); undoable(t('itemDeleted'), sn); }
      else if (v !== it.t) { it.t = v; save(); }
    };
  });
  $$('[data-del]').forEach(b => b.onclick = () => { const [sid, iid] = b.dataset.del.split(':'); const sn = snapshot(); T(sid).items = T(sid).items.filter(i => i.id !== iid); save(); keepY(); undoable(t('itemDeleted'), sn); });
  $$('[data-done]').forEach(c => c.onchange = () => {
    const it = T('voglio').items.find(i => i.id === c.dataset.done); if (!it) return;
    const sn = snapshot();
    T('voglio').items = T('voglio').items.filter(i => i !== it);
    T('raggiunto').items.push({ id: it.id, t: it.t, date: today() });
    save(); keepY(); undoable(t('reachedToast'), sn);
  });
  $$('[data-undone]').forEach(b => b.onclick = () => {
    const it = T('raggiunto').items.find(i => i.id === b.dataset.undone); if (!it) return;
    T('raggiunto').items = T('raggiunto').items.filter(i => i !== it);
    T('voglio').items.push({ id: it.id, t: it.t }); save(); keepY();
  });
  $('#newSec').onsubmit = e => { e.preventDefault(); const v = $('#newSecIn').value.trim(); if (!v) return; const id = 'c_' + uid(); S.custom.push({ id, title: v, hint: '' }); save(); render(); $('#s_' + id)?.scrollIntoView(); };
  $$('[data-delsec]').forEach(b => b.onclick = () => { const sn = snapshot(); S.custom = S.custom.filter(c => c.id !== b.dataset.delsec); delete S.tutto[b.dataset.delsec]; save(); render(); undoable(t('sectionDeleted'), sn); });
}

/* ================= MANTRA ================= */
function mantraKey(m) {
  if (m.k && D.mantraIdeas[m.k]) return m.k;
  for (const l of Object.values(LANGS)) for (const [k, v] of Object.entries(l.data.mantraIdeas)) if (v.label.toLowerCase() === m.s.toLowerCase()) return k;
  return null;
}
function vMantra() {
  const usedKeys = new Set(S.mantras.map(mantraKey));
  const states = Object.entries(D.mantraIdeas).filter(([k]) => !usedKeys.has(k));
  app.innerHTML = `
  <h1>${t('tab_mantra')}</h1>
  <p class="lead mute">${t('mantraLead')}</p>
  <h2 style="margin-top:24px">${t('howFeel')}</h2>
  ${S.mantras.some(m => m.p.length) ? `<div class="feel">${S.mantras.filter(m => m.p.length).map(m => `<button data-sos="${m.id}">${esc(m.s)}</button>`).join('')}</div>` : `<p class="empty">${t('mantraEmpty')}</p>`}
  ${S.mantras.map(m => {
    const k = mantraKey(m); const ideas = k ? D.mantraIdeas[k].p : [];
    return `<section class="mcard" id="m_${m.id}">
      <div class="spread"><h2 contenteditable="true" data-mname="${m.id}">${esc(m.s)}</h2><button class="btn sm ghost" data-mdel="${m.id}">${t('delete')}</button></div>
      ${m.p.length ? `<ul class="items one">${m.p.map((p, n) => `<li><span class="t" contenteditable="true" data-medit="${m.id}:${n}">${esc(p)}</span><button class="icon" data-mpdel="${m.id}:${n}" aria-label="${t('delete')}">${ICON.x}</button></li>`).join('')}</ul>` : `<p class="empty">${t('noPhrases')}</p>`}
      <form class="addrow" data-madd="${m.id}"><input placeholder="${t('mantraPh')}" aria-label="${t('mantraPh')}"><button class="btn">${t('add')}</button>${ideas.length ? `<button type="button" class="btn ghost" data-mideas="${m.id}">${t('ideas')}</button>` : ''}</form>
      ${openIdeas['m' + m.id] && ideas.length ? `<div class="ideas"><h4>${t('tapToAdd')}</h4><div class="chips">${ideas.map(x => `<button class="chip ${m.p.includes(x) ? 'on' : ''}" data-mchip="${m.id}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>` : ''}
    </section>`;
  }).join('')}
  <section class="mcard">
    <h2>${t('newMantra')}</h2>
    <p class="mute small">${t('newMantraHint')}</p>
    <div class="chips" style="margin:10px 0">${states.map(([k, v]) => `<button class="chip" data-mnew="${k}">${esc(v.label)}</button>`).join('')}</div>
    <form class="addline" id="mNew"><input id="mNewIn" placeholder="${t('newMantraPh')}" aria-label="${t('newMantra')}"><button class="btn pri">${t('create')}</button></form>
  </section>`;
  const keepY = () => { const y = scrollY; render(); scrollTo(0, y); };
  const M = id => S.mantras.find(m => m.id === id);
  const create = (s, k) => { const m = { id: uid(), s, p: [] }; if (k) m.k = k; S.mantras.push(m); openIdeas['m' + m.id] = true; save(); render(); $('#m_' + m.id)?.scrollIntoView({ behavior: 'smooth' }); };
  $$('[data-mnew]').forEach(b => b.onclick = () => create(D.mantraIdeas[b.dataset.mnew].label, b.dataset.mnew));
  $('#mNew').onsubmit = e => { e.preventDefault(); const v = $('#mNewIn').value.trim(); if (v) create(v); };
  $$('[data-madd]').forEach(f => f.onsubmit = e => { e.preventDefault(); const v = f.querySelector('input').value.trim(); if (!v) return; M(f.dataset.madd).p.push(v); save(); keepY(); $(`form[data-madd="${f.dataset.madd}"] input`)?.focus(); });
  $$('[data-mideas]').forEach(b => b.onclick = () => { const k = 'm' + b.dataset.mideas; openIdeas[k] = !openIdeas[k]; keepY(); });
  $$('[data-mchip]').forEach(c => c.onclick = () => { const m = M(c.dataset.mchip), v = c.dataset.v; m.p.includes(v) ? m.p = m.p.filter(x => x !== v) : m.p.push(v); save(); keepY(); });
  $$('[data-mpdel]').forEach(b => b.onclick = () => { const [id, n] = b.dataset.mpdel.split(':'); const sn = snapshot(); M(id).p.splice(+n, 1); save(); keepY(); undoable(t('phraseDeleted'), sn); });
  $$('[data-medit]').forEach(el => { el.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } }; el.onblur = () => { const [id, n] = el.dataset.medit.split(':'); const v = el.textContent.trim(); const m = M(id); if (!v) { m.p.splice(+n, 1); save(); keepY(); } else { m.p[+n] = v; save(); } }; });
  $$('[data-mname]').forEach(el => { el.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } }; el.onblur = () => { const v = el.textContent.trim(); if (v) { M(el.dataset.mname).s = v; save(); } else el.textContent = M(el.dataset.mname).s; }; });
  $$('[data-mdel]').forEach(b => b.onclick = () => { const sn = snapshot(); S.mantras = S.mantras.filter(m => m.id !== b.dataset.mdel); save(); render(); undoable(t('mantraDeleted'), sn); });
  $$('[data-sos]').forEach(b => b.onclick = () => sos(M(b.dataset.sos)));
}
function sos(m) {
  let i = 0;
  const el = document.createElement('div'); el.className = 'sos'; el.setAttribute('role', 'dialog');
  const draw = () => {
    el.innerHTML = `<div class="st">${esc(m.s)} · ${t('xOfY', { x: i + 1, y: m.p.length })}</div><div class="ph">${esc(m.p[i])}</div>
      <div class="row"><button class="btn" data-a="next">${i < m.p.length - 1 ? t('nextPhrase') : t('restart')}</button><button class="btn ghost" data-a="close">${t('feelBetter')}</button></div>
      <p class="small" style="opacity:.8;margin-top:22px">${t('sosHint')}</p>`;
  };
  draw(); document.body.appendChild(el);
  const onKey = e => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next(); } };
  const close = () => { el.remove(); removeEventListener('keydown', onKey); };
  const next = () => { i = (i + 1) % m.p.length; draw(); };
  el.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'next') next(); if (a === 'close') close(); };
  addEventListener('keydown', onKey);
}

/* ================= PERSONALIZZA ================= */
function vPers() {
  const act = S.habits.filter(h => !h.to), arch = S.habits.filter(h => h.to);
  const haveQ = new Set(S.questions.map(q => q.t.toLowerCase()));
  const haveH = new Set(act.map(h => h.name.toLowerCase()));
  app.innerHTML = `
  <h1>${t('tab_personalizza')}</h1>
  <p class="lead mute">${t('persLead')}</p>
  <section class="panel"><h2>${t('language')}</h2>
    <div class="chips" style="margin-top:10px">${Object.entries(LANGS).map(([k, v]) => `<button class="chip ${k === lang ? 'on' : ''}" data-lang="${k}">${esc(v.name)}</button>`).join('')}</div>
    <p class="mute small" style="margin-top:8px">${t('languageHint')}</p></section>
  ${cloudPanel()}
  <section class="panel"><h2>${t('yourName')}</h2><form class="addline" id="nameF"><input id="nameIn" value="${esc(S.name)}" placeholder="${t('namePh')}" aria-label="${t('yourName')}"><button class="btn">${t('save')}</button></form></section>

  <section class="panel" id="p_abitudini">
    <h2>${t('habitsToTrack')} <span class="count" style="font-size:13px;color:var(--mute)">${act.length}</span></h2>
    <p class="mute small">${t('habitsHint')}</p>
    <ul class="plist">${act.map((h, n) => `<li><span class="t" contenteditable="true" data-hedit="${h.id}">${esc(h.name)}</span>
      <button class="icon" data-hmove="${h.id}:-1" aria-label="${t('moveUp')}" ${n === 0 ? 'disabled' : ''}>${ICON.up}</button>
      <button class="icon" data-hmove="${h.id}:1" aria-label="${t('moveDown')}" ${n === act.length - 1 ? 'disabled' : ''}>${ICON.down}</button>
      <button class="icon" data-hdel="${h.id}" aria-label="${t('remove')} ${esc(h.name)}">${ICON.x}</button></li>`).join('') || `<li class="empty">${t('noHabitsYet')}</li>`}</ul>
    <form class="addline" id="hAdd"><input id="hIn" placeholder="${t('newHabitPh')}" aria-label="${t('newHabitPh')}"><button class="btn pri">${t('add')}</button></form>
    <div class="ideas">${Object.entries(D.habitIdeas).map(([c, l]) => `<h4>${esc(c)}</h4><div class="chips">${l.map(x => `<button class="chip ${haveH.has(x.toLowerCase()) ? 'on' : ''}" data-hchip="${esc(x)}">${esc(x)}</button>`).join('')}</div>`).join('')}</div>
    ${arch.length ? `<details class="how" style="margin-top:14px"><summary>${t('removedHabits', { n: arch.length })}</summary><ul class="plist">${arch.map(h => `<li><span class="t mute">${esc(h.name)} <span class="small">· ${t('removedOn', { d: esc(shortDate(h.to)) })}</span></span><button class="btn sm" data-hres="${h.id}">${t('restore')}</button></li>`).join('')}</ul></details>` : ''}
  </section>

  <section class="panel" id="p_domande">
    <h2>${t('dailyQuestions')} <span class="count" style="font-size:13px;color:var(--mute)">${S.questions.length}</span></h2>
    <p class="mute small">${t('questionsHint')}</p>
    <ul class="plist">${S.questions.map((q, n) => `<li><span class="t" contenteditable="true" data-qedit="${q.id}">${esc(q.t)}</span>
      <button class="icon" data-qmove="${q.id}:-1" aria-label="${t('moveUp')}" ${n === 0 ? 'disabled' : ''}>${ICON.up}</button>
      <button class="icon" data-qmove="${q.id}:1" aria-label="${t('moveDown')}" ${n === S.questions.length - 1 ? 'disabled' : ''}>${ICON.down}</button>
      <button class="icon" data-qdel="${q.id}" aria-label="${t('remove')}">${ICON.x}</button></li>`).join('')}</ul>
    <form class="addline" id="qAdd"><input id="qIn" placeholder="${t('newQuestionPh')}" aria-label="${t('newQuestionPh')}"><button class="btn pri">${t('add')}</button></form>
    <div class="ideas"><h4>${t('methodQuestions')}</h4><div class="chips">${D.defaultQuestions.map(x => `<button class="chip ${haveQ.has(x.toLowerCase()) ? 'on' : ''}" data-qchip="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    ${Object.entries(D.questionIdeas).map(([c, l]) => `<h4>${esc(c)}</h4><div class="chips">${l.map(x => `<button class="chip ${haveQ.has(x.toLowerCase()) ? 'on' : ''}" data-qchip="${esc(x)}">${esc(x)}</button>`).join('')}</div>`).join('')}</div>
  </section>

  <section class="panel">
    <h2>${t('print')}</h2>
    <p class="mute small">${t('printHint')}</p>
    <div class="row" style="margin-top:10px"><button class="btn" id="pBlank">${t('blankDaily')}</button><button class="btn" id="pTutto">${t('myTutto')}</button></div>
  </section>

  <section class="panel">
    <h2>${t('backupPrivacy')}</h2>
    <p class="mute small">${t('privacyHint')}</p>
    ${storageOk ? '' : `<p style="color:var(--red);font-weight:700">${t('notSaving')}</p>`}
    <div class="row" style="margin-top:10px">
      <button class="btn pri" id="exp">${t('exportBackup')}</button>
      <label class="btn" for="impIn">${t('importBackup')}</label><input type="file" id="impIn" accept=".json,application/json" hidden>
      <button class="btn ghost" id="wipe">${t('deleteAll')}</button>
    </div>
  </section>
  <p class="small mute">${t('footer')}</p>`;

  const keepY = () => { const y = scrollY; render(); scrollTo(0, y); };
  const H = id => S.habits.find(h => h.id === id);
  const addHabit = name => { name = name.trim(); if (!name) return; const old = S.habits.find(h => h.to && h.name.toLowerCase() === name.toLowerCase()); if (old) old.to = null; else S.habits.push({ id: uid(), name, from: today(), to: null }); save(); };
  const removeHabit = id => { const h = H(id); const td = today(); const used = Object.values(S.days).some(d => d.h?.[id]); if (!used || h.from >= td) S.habits = S.habits.filter(x => x.id !== id); else h.to = td; save(); };
  $$('[data-lang]').forEach(b => b.onclick = () => setLang(b.dataset.lang));
  bindCloudPanel();
  $('#nameF').onsubmit = e => { e.preventDefault(); S.name = $('#nameIn').value.trim(); save(); toast(t('saved')); };
  $('#hAdd').onsubmit = e => { e.preventDefault(); addHabit($('#hIn').value); keepY(); $('#hIn').focus(); };
  $$('[data-hchip]').forEach(c => c.onclick = () => { const v = c.dataset.hchip; const ex = S.habits.find(h => !h.to && h.name.toLowerCase() === v.toLowerCase()); ex ? removeHabit(ex.id) : addHabit(v); keepY(); });
  $$('[data-hdel]').forEach(b => b.onclick = () => { const sn = snapshot(); removeHabit(b.dataset.hdel); keepY(); undoable(t('habitRemoved'), sn); });
  $$('[data-hres]').forEach(b => b.onclick = () => { H(b.dataset.hres).to = null; save(); keepY(); });
  $$('[data-hmove]').forEach(b => b.onclick = () => { const [id, d] = b.dataset.hmove.split(':'); const list = S.habits; const a = list.filter(h => !h.to); const i = a.findIndex(h => h.id === id), j = i + +d; if (j < 0 || j >= a.length) return; const ia = list.indexOf(a[i]), ib = list.indexOf(a[j]); [list[ia], list[ib]] = [list[ib], list[ia]]; save(); keepY(); });
  $$('[data-hedit]').forEach(el => { el.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } }; el.onblur = () => { const v = el.textContent.trim(); const h = H(el.dataset.hedit); if (v) { h.name = v; save(); } else el.textContent = h.name; }; });
  const Q = id => S.questions.find(q => q.id === id);
  $('#qAdd').onsubmit = e => { e.preventDefault(); const v = $('#qIn').value.trim(); if (!v) return; S.questions.push({ id: uid(), t: v }); save(); keepY(); $('#qIn').focus(); };
  $$('[data-qchip]').forEach(c => c.onclick = () => { const v = c.dataset.qchip; const ex = S.questions.find(q => q.t.toLowerCase() === v.toLowerCase()); if (ex) S.questions = S.questions.filter(q => q !== ex); else S.questions.push({ id: uid(), t: v }); save(); keepY(); });
  $$('[data-qdel]').forEach(b => b.onclick = () => { const sn = snapshot(); S.questions = S.questions.filter(q => q.id !== b.dataset.qdel); save(); keepY(); undoable(t('questionRemoved'), sn); });
  $$('[data-qmove]').forEach(b => b.onclick = () => { const [id, d] = b.dataset.qmove.split(':'); const i = S.questions.findIndex(q => q.id === id), j = i + +d; if (j < 0 || j >= S.questions.length) return; [S.questions[i], S.questions[j]] = [S.questions[j], S.questions[i]]; save(); keepY(); });
  $$('[data-qedit]').forEach(el => { el.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } }; el.onblur = () => { const v = el.textContent.trim(); const q = Q(el.dataset.qedit); if (v) { q.t = v; save(); } else el.textContent = q.t; }; });
  $('#pBlank').onclick = printBlankDialog;
  $('#pTutto').onclick = () => doPrint(`<div class="pt"><h1>${t('myTutto')}</h1>${tuttoHTML()}</div>`);
  $('#exp').onclick = exportData;
  $('#impIn').onchange = e => importFile(e.target.files[0]);
  $('#wipe').onclick = () => modal(`<h2>${t('wipeTitle')}</h2><p>${t('wipeText')}</p>
    <div class="row" style="margin-top:16px"><button class="btn" id="wExp">${t('exportFirst')}</button><button class="btn pri" id="wGo">${t('yesDelete')}</button><button class="btn ghost" data-close>${t('cancel')}</button></div>`, m => {
      $('#wExp', m).onclick = exportData;
      $('#wGo', m).onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} S = null; m.hidden = true; location.hash = 'benvenuto'; render(); };
    });
}

/* ---------- backup ---------- */
function exportData() {
  const json = JSON.stringify(S, null, 1);
  const name = `digital-diario-backup-${today()}.json`;
  let ok = false;
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove(); ok = true;
  } catch (e) { ok = false; }
  modal(`<h2>${t('backup')}</h2><p class="small mute">${ok ? t('backupDownloaded', { name: `<b>${esc(name)}</b>` }) + ' ' : ''}${t('backupCopyHint')}</p>
    <textarea readonly id="expTa" aria-label="${t('backup')}">${esc(json)}</textarea>
    <div class="row" style="margin-top:12px"><button class="btn pri" id="cp">${t('copy')}</button><button class="btn ghost" data-close>${t('close')}</button></div>`, m => {
    $('#cp', m).onclick = async () => { try { await navigator.clipboard.writeText(json); toast(t('copied')); } catch (e) { $('#expTa', m).select(); toast(t('copyManual')); } };
  });
}
function importFile(f) {
  if (!f) return;
  const r = new FileReader();
  r.onload = () => importText(r.result);
  r.readAsText(f);
}
function importText(txt) {
  let o; try { o = JSON.parse(txt); } catch (e) { toast(t('invalidFile')); return; }
  if (!o || typeof o !== 'object' || !Array.isArray(o.questions)) { toast(t('notBackup')); return; }
  const sn = S ? snapshot() : null;
  S = normalize(o); save(true); location.hash = 'oggi'; render();
  sn ? undoable(t('imported'), sn) : toast(t('imported'));
}

/* ---------- stampa ---------- */
function printDay(k, withData) {
  const d = withData ? (peekDay(k) || {}) : {};
  const hs = k ? activeHabits(k) : S.habits.filter(h => !h.to);
  const half = Math.ceil((hs.length + 1) / 2);
  const left = hs.slice(0, half), right = hs.slice(half);
  const box = h => withData && d.h?.[h.id] ? '✓' : '';
  const lines = q => { const txt = (d.a?.[q.id] || '').split('\n'); return [0, 1, 2].map(i => `<div class="ln">${esc(txt[i] || '')}</div>`).join(''); };
  return `<div class="pp">
    <div class="pdate">${k ? esc(longDate(k)) : '. . . . . . . . . . . . . . . . . . . .'}</div>
    <div class="pq">${S.questions.map(q => `<div><b>${esc(q.t)}</b>${lines(q)}</div>`).join('')}</div>
    <div class="pl">
      <div>${left.map(h => `<div class="ph"><span>${esc(h.name)}</span><span class="pb">${box(h)}</span></div>`).join('')}<div class="ph"><span style="flex:1;border-bottom:1px solid #000">&nbsp;</span><span class="pb"></span></div></div>
      <div class="pdiary"><b>${t('freeThoughts')}</b>${esc(d.f || '')}</div>
      <div class="r">${right.map(h => `<div class="ph"><span class="pb">${box(h)}</span><span>${esc(h.name)}</span></div>`).join('')}<div class="ph"><span class="pb"></span><span style="flex:1;border-bottom:1px solid #000">&nbsp;</span></div></div>
    </div></div>`;
}
function printBlankDialog() {
  modal(`<h2>${t('printDailyTitle')}</h2><p class="small mute">${t('printDailyHint')}</p>
    <form id="pbF" style="display:grid;gap:12px;margin-top:12px">
      <label><input type="radio" name="pm" value="dated" checked> ${t('withDate')}</label>
      <label><input type="radio" name="pm" value="blank"> ${t('noDate')}</label>
      <label>${t('howMany')} <input type="number" id="pbN" min="1" max="120" value="7" style="width:100px;min-height:44px;padding:8px;border:1.5px solid var(--line);border-radius:10px;background:var(--paper)"></label>
      <div class="row"><button class="btn pri">${t('print')}</button><button type="button" class="btn ghost" data-close>${t('cancel')}</button></div>
    </form>`, m => {
    $('#pbF', m).onsubmit = e => {
      e.preventDefault(); const n = Math.min(120, Math.max(1, +$('#pbN', m).value || 1));
      const dated = $('input[name=pm]:checked', m).value === 'dated';
      let html = ''; for (let i = 0; i < n; i++) html += printDay(dated ? addDays(today(), i + 1) : null, false);
      m.hidden = true; doPrint(html);
    };
  });
}
function doPrint(html) {
  $('#print').innerHTML = html;
  try { window.print(); } catch (e) { toast(t('printUnavailable')); }
}

/* ================= BENVENUTO ================= */
let wiz = null;
function freshWiz() { return { lang, step: 0, name: wiz?.name || '', q: new Set(D.defaultQuestions), h: new Set(D.wizardHabits), io: new Set(), val: new Set() }; }
function vWelcome() {
  if (!wiz || wiz.lang !== lang) wiz = freshWiz();
  const st = wiz.step;
  const dots = `<div class="steps">${[0, 1, 2, 3].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>`;
  const allHabitIdeas = Object.values(D.habitIdeas).flat();
  let body = '';
  if (st === 0) body = `
    <div class="chips" style="margin-bottom:18px">${Object.entries(LANGS).map(([k, v]) => `<button class="chip ${k === lang ? 'on' : ''}" data-lang="${k}">${esc(v.name)}</button>`).join('')}</div>
    <h1>${t('w0Title')}</h1>
    <p class="lead" style="margin-top:12px">${t('w0Lead')}</p>
    ${accountCard()}
    <div class="parts">
      <div class="part"><b>${t('part', { n: 1 })}</b><h3>${t('p1Title')}</h3><p>${t('p1Text')}</p></div>
      <div class="part"><b>${t('part', { n: 2 })}</b><h3>${t('p2Title')}</h3><p>${t('p2Text')}</p></div>
      <div class="part"><b>${t('part', { n: 3 })}</b><h3>${t('p3Title')}</h3><p>${t('p3Text')}</p></div>
      <div class="part"><b>${t('part', { n: 4 })}</b><h3>${t('p4Title')}</h3><p>${t('p4Text')}</p></div>
    </div>
    <label for="wName"><b>${t('whatName')}</b></label>
    <input id="wName" value="${esc(wiz.name)}" placeholder="${t('namePh')}" style="max-width:360px;margin-top:6px;display:block">
    <div class="row" style="margin-top:22px"><button class="btn pri" data-w="1">${t('start3')}</button><button class="btn" id="demo">${t('seeExample')}</button>
<label class="btn ghost" for="wImp">${t('haveBackup')}</label><input type="file" id="wImp" accept=".json,application/json" hidden></div>
    <p class="small mute" style="margin-top:18px">${cloudOn() && auth ? t('cloudOnHint') : t('localOnly')}</p>`;
  if (st === 1) body = `
    <h1>${t('w1Title')}</h1>
    <p class="lead mute">${t('w1Lead')}</p>
    <div class="chips" style="margin-top:16px">${[...new Set([...D.defaultQuestions, ...wiz.q])].map(x => `<button class="chip ${wiz.q.has(x) ? 'on' : ''}" data-wq="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    <details class="how" style="margin-top:14px"><summary>${t('moreQuestionIdeas')}</summary><div class="ideas">${Object.entries(D.questionIdeas).map(([c, l]) => `<h4>${esc(c)}</h4><div class="chips">${l.map(x => `<button class="chip ${wiz.q.has(x) ? 'on' : ''}" data-wq="${esc(x)}">${esc(x)}</button>`).join('')}</div>`).join('')}</div></details>
    ${navBtns(st)}`;
  if (st === 2) body = `
    <h1>${t('w2Title')}</h1>
    <p class="lead mute">${t('w2Lead')}</p>
    <div class="ideas" style="margin-top:16px">${Object.entries(D.habitIdeas).map(([c, l]) => `<h4>${esc(c)}</h4><div class="chips">${l.map(x => `<button class="chip ${wiz.h.has(x) ? 'on' : ''}" data-wh="${esc(x)}">${esc(x)}</button>`).join('')}</div>`).join('')}
    ${[...wiz.h].filter(x => !allHabitIdeas.includes(x)).length ? `<h4>${t('yours')}</h4><div class="chips">${[...wiz.h].filter(x => !allHabitIdeas.includes(x)).map(x => `<button class="chip on" data-wh="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}</div>
    <form class="addline" id="wHf"><input id="wHi" placeholder="${t('addOwnHabit')}" aria-label="${t('addOwnHabit')}"><button class="btn">${t('add')}</button></form>
    <p class="small mute">${t('nChosen', { n: wiz.h.size })}</p>${navBtns(st)}`;
  if (st === 3) body = `
    <h1>${t('w3Title')}</h1>
    <p class="lead mute">${t('w3Lead')}</p>
    <h2 style="margin-top:18px">${esc(D.tuttoSections.find(s => s.id === 'iosono').title)} <span class="count small mute">${wiz.io.size}</span></h2>
    <div class="chips" style="margin-top:10px">${D.qualities.map(x => `<button class="chip ${wiz.io.has(x) ? 'on' : ''}" data-wio="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    <h2 style="margin-top:24px">${esc(D.tuttoSections.find(s => s.id === 'valori').title)} <span class="count small mute">${wiz.val.size}/5</span></h2>
    <div class="chips" style="margin-top:10px">${D.values.map(x => `<button class="chip ${wiz.val.has(x) ? 'on' : ''}" data-wv="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    ${navBtns(st, t('openDiary'))}`;
  app.innerHTML = `<div class="wiz">${dots}${body}</div>`;
  const y = scrollY;
  const re = () => { render(); scrollTo(0, y); };
  $$('[data-lang]').forEach(b => b.onclick = () => { wiz.name = $('#wName')?.value.trim() || wiz.name; setLang(b.dataset.lang); });
  $$('[data-w]').forEach(b => b.onclick = () => {
    if ($('#wName')) wiz.name = $('#wName').value.trim();
    const n = +b.dataset.w;
    if (n === 4) return finishWizard();
    wiz.step = n; render(); scrollTo(0, 0);
  });
  $$('[data-wq]').forEach(c => c.onclick = () => { const v = c.dataset.wq; wiz.q.has(v) ? wiz.q.delete(v) : wiz.q.add(v); re(); });
  $$('[data-wh]').forEach(c => c.onclick = () => { const v = c.dataset.wh; wiz.h.has(v) ? wiz.h.delete(v) : wiz.h.add(v); re(); });
  $$('[data-wio]').forEach(c => c.onclick = () => { const v = c.dataset.wio; wiz.io.has(v) ? wiz.io.delete(v) : wiz.io.add(v); re(); });
  $$('[data-wv]').forEach(c => c.onclick = () => { const v = c.dataset.wv; if (wiz.val.has(v)) wiz.val.delete(v); else if (wiz.val.size < 5) wiz.val.add(v); else toast(t('max5')); re(); });
  if ($('#wHf')) $('#wHf').onsubmit = e => { e.preventDefault(); const v = $('#wHi').value.trim(); if (v) { wiz.h.add(v); re(); } };
  if ($('#demo')) $('#demo').onclick = loadDemo;
  bindAccountCard();
  if ($('#wImp')) $('#wImp').onchange = e => importFile(e.target.files[0]);
}
const navBtns = (st, last) => `<div class="row" style="margin-top:26px"><button class="btn" data-w="${st - 1}">${t('back')}</button><button class="btn pri" data-w="${st + 1}">${last || t('next')}</button></div>`;
function finishWizard() {
  S = blank();
  S.name = wiz.name;
  const allQ = [...D.defaultQuestions, ...Object.values(D.questionIdeas).flat()];
  S.questions = [...wiz.q].sort((a, b) => allQ.indexOf(a) - allQ.indexOf(b)).map(q => ({ id: uid(), t: q }));
  S.habits = [...wiz.h].map(name => ({ id: uid(), name, from: today(), to: null }));
  wiz.io.forEach(q => T('iosono').items.push({ id: uid(), t: q, g: '' }));
  wiz.val.forEach(v => T('valori').items.push({ id: uid(), t: v, g: '' }));
  save(true); cur = today(); location.hash = 'oggi'; render();
  toast(t('diaryReady'));
}

/* ---------- esempio ---------- */
function loadDemo() {
  const X = D.demo;
  S = blank(); S.name = X.name;
  const td = today();
  S.habits = X.habits.map(name => ({ id: uid(), name, from: addDays(td, -60), to: null }));
  let rnd = 7; const r = () => (rnd = (rnd * 9301 + 49297) % 233280) / 233280;
  for (let i = 60; i >= 1; i--) {
    const k = addDays(td, -i), dd = day(k), bias = 0.45 + (60 - i) / 150;
    S.habits.forEach(h => { if (r() < bias) dd.h[h.id] = 1; });
    if (r() < 0.6) { dd.a[S.questions[3].id] = X.goals[Math.floor(r() * X.goals.length)]; dd.f = r() < 0.4 ? X.free : ''; }
  }
  for (const [sec, groups] of Object.entries(X.tutto)) {
    if (typeof groups === 'string') { T(sec).text = groups; continue; }
    for (const [g, list] of Object.entries(groups)) list.forEach(x => T(sec).items.push({ id: uid(), t: x, g: g === '_' ? '' : g }));
  }
  X.done.forEach(([txt, ago]) => T('raggiunto').items.push({ id: uid(), t: txt, date: addDays(td, -ago) }));
  S.mantras = [['stress', 4], ['sport', 5], ['rumination', 4]].map(([k, n]) => ({ id: uid(), k, s: D.mantraIdeas[k].label, p: D.mantraIdeas[k].p.slice(0, n) }));
  S.demo = true;
  save(true); cur = td; location.hash = 'oggi'; render();
  toast(t('demoLoaded'));
}

/* ================= CLOUD (v2): account + sincronizzazione con Supabase =================
   Funziona solo se js/config.js contiene URL e chiave pubblica di Supabase.
   Il diario resta sempre anche nel browser (offline-first); il cloud ne tiene una copia. */
const CFG = window.DD_CONFIG || {};
const AKEY = 'digitalDiario.auth', SKEY = 'digitalDiario.sync';
const cloudOn = () => !!(CFG.supabaseUrl && CFG.supabaseKey);
const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let auth = lsGet(AKEY);              // { access_token, refresh_token, expires_at, user:{id,email} }
let sync = lsGet(SKEY) || {};        // { remoteAt, dirty, last }
let syncState = 'idle';              // idle | syncing | error | offline
let pushTimer = null;
const setSync = o => { sync = { ...sync, ...o }; lsSet(SKEY, sync); };

async function api(path, { method = 'GET', body, token, headers = {} } = {}) {
  const h = { apikey: CFG.supabaseKey, 'Content-Type': 'application/json', ...headers };
  if (token) h.Authorization = 'Bearer ' + token;
  const r = await fetch(CFG.supabaseUrl.replace(/\/$/, '') + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text(); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) {}
  if (!r.ok) { const msg = j?.error_description || j?.msg || j?.message || j?.error || ('HTTP ' + r.status); const err = new Error(msg); err.status = r.status; err.code = j?.error_code || j?.code; throw err; }
  return j;
}
function storeSession(s) {
  if (!s?.access_token) return;
  auth = { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || (Math.floor(Date.now() / 1000) + (+s.expires_in || 3600)), user: s.user ? { id: s.user.id, email: s.user.email } : auth?.user };
  lsSet(AKEY, auth);
}
async function token() {
  if (!auth) return null;
  if (auth.expires_at - 60 > Date.now() / 1000) return auth.access_token;
  try { storeSession(await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: auth.refresh_token } })); return auth.access_token; }
  catch (e) { if (e.status === 400 || e.status === 401) { auth = null; lsSet(AKEY, null); } throw e; }
}
function authError(e) {
  const m = (e.code || e.message || '').toLowerCase();
  if (m.includes('invalid') && (m.includes('credential') || m.includes('grant') || m.includes('login'))) return t('errCredentials');
  if (m.includes('not_confirmed') || m.includes('not confirmed')) return t('errNotConfirmed');
  if (m.includes('already') || m.includes('exists')) return t('errExists');
  if (m.includes('weak') || m.includes('password should')) return t('errWeak');
  if (e instanceof TypeError) return t('errNetwork');
  return e.message;
}
async function signIn(email, password) { storeSession(await api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } })); }
async function signUp(email, password) {
  const r = await api('/auth/v1/signup', { method: 'POST', body: { email, password } });
  if (r?.access_token) { storeSession(r); return 'in'; }
  return 'confirm';
}
async function recover(email) { await api('/auth/v1/recover', { method: 'POST', body: { email } }); }
async function signOut(wipeLocal) {
  try { const tk = await token(); if (tk) await api('/auth/v1/logout', { method: 'POST', token: tk }); } catch (e) {}
  auth = null; lsSet(AKEY, null); lsSet(SKEY, null); sync = {};
  if (wipeLocal) { try { localStorage.removeItem(KEY); } catch (e) {} S = null; location.hash = 'benvenuto'; }
  render();
}
async function pullRemote() {
  const tk = await token(); if (!tk) return null;
  const rows = await api(`/rest/v1/diari?select=data,updated_at&user_id=eq.${auth.user.id}`, { token: tk });
  return rows && rows[0] ? rows[0] : null;
}
async function pushRemote() {
  const tk = await token(); if (!tk || !S) return;
  const at = new Date().toISOString();
  await api('/rest/v1/diari?on_conflict=user_id', { method: 'POST', token: tk, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: { user_id: auth.user.id, data: S, updated_at: at } });
  setSync({ remoteAt: at, dirty: false, last: Date.now() });
}
function markDirty() {
  if (!cloudOn() || !auth) return;
  setSync({ dirty: true });
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => syncNow(), 2500);
}
let syncing = null;
function syncNow(opts = {}) {
  if (!cloudOn() || !auth) return Promise.resolve();
  if (syncing) return syncing;
  syncState = 'syncing'; paintCloud();
  syncing = (async () => {
    try {
      const remote = await pullRemote();
      const remoteNewer = remote && (!sync.remoteAt || remote.updated_at > sync.remoteAt);
      if (!remote) { if (S) await pushRemote(); }
      else if (!S) { S = normalize(remote.data); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} setSync({ remoteAt: remote.updated_at, dirty: false, last: Date.now() }); location.hash = 'oggi'; render(); }
      else if (remoteNewer && sync.dirty && !opts.forceLocal) { syncState = 'idle'; paintCloud(); conflict(remote); return; }
      else if (remoteNewer && !opts.forceLocal) { S = normalize(remote.data); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} setSync({ remoteAt: remote.updated_at, dirty: false, last: Date.now() }); rerenderKeep(); }
      else if (sync.dirty || opts.forceLocal) await pushRemote();
      else setSync({ last: Date.now() });
      syncState = 'idle';
    } catch (e) {
      syncState = e instanceof TypeError ? 'offline' : 'error';
      console.warn('sync', e);
      if (!auth) render();
    } finally { syncing = null; paintCloud(); }
  })();
  return syncing;
}
function conflict(remote) {
  modal(`<h2>${t('conflictTitle')}</h2><p>${t('conflictText', { d: esc(new Date(remote.updated_at).toLocaleString(L.locale)) })}</p>
    <div class="row" style="margin-top:16px"><button class="btn pri" id="cfCloud">${t('useCloud')}</button><button class="btn" id="cfLocal">${t('useDevice')}</button></div>`, m => {
    $('#cfCloud', m).onclick = () => { m.hidden = true; S = normalize(remote.data); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} setSync({ remoteAt: remote.updated_at, dirty: false, last: Date.now() }); render(); toast(t('synced')); };
    $('#cfLocal', m).onclick = () => { m.hidden = true; setSync({ remoteAt: remote.updated_at }); syncNow({ forceLocal: true }).then(() => toast(t('synced'))); };
  });
}
function cloudLabel() {
  if (!auth) return '';
  if (syncState === 'syncing') return t('syncing');
  if (syncState === 'offline') return t('offlineSaved');
  if (syncState === 'error') return t('syncError');
  if (sync.dirty) return t('syncPending');
  return sync.last ? t('syncedAt', { d: new Date(sync.last).toLocaleTimeString(L.locale, { hour: '2-digit', minute: '2-digit' }) }) : t('synced');
}
function paintCloud() {
  const b = $('#cloudBadge'); if (!b) return;
  b.hidden = !(cloudOn() && auth);
  b.textContent = cloudLabel();
  b.dataset.state = syncState;
  const p = $('#cloudStatus'); if (p) p.textContent = cloudLabel();
}
function authModal(mode = 'in') {
  if (!cloudOn()) return;
  const titles = { in: t('signIn'), up: t('signUp'), rec: t('forgot') };
  modal(`<h2>${titles[mode]}</h2>
    <p class="small mute" style="margin-top:6px">${mode === 'rec' ? t('recoverHint') : t('accountHint')}</p>
    ${mode === 'rec' ? '' : socialButtons() + (providers().length ? `<div class="or"><span>${t('orEmail')}</span></div>` : '')}
    <form id="authF" style="display:grid;gap:10px;margin-top:12px">
      <input type="email" id="aEmail" autocomplete="email" required placeholder="${t('email')}" aria-label="${t('email')}" value="${esc(auth?.user?.email || '')}">
      ${mode === 'rec' ? '' : `<input type="password" id="aPass" minlength="6" required autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}" placeholder="${t('password')}" aria-label="${t('password')}">`}
      <p id="aErr" class="small" style="color:var(--red);min-height:1.2em;margin:0"></p>
      <div class="row"><button class="btn pri" id="aGo">${titles[mode]}</button><button type="button" class="btn ghost" data-close>${t('cancel')}</button></div>
    </form>
    <p class="small" style="margin-top:12px">${mode === 'in' ? `<a href="#" data-am="up">${t('noAccount')}</a> · <a href="#" data-am="rec">${t('forgot')}</a>` : `<a href="#" data-am="in">${t('haveAccount')}</a>`}</p>`, m => {
    bindSocial(m);
    $$('[data-am]', m).forEach(a => a.onclick = e => { e.preventDefault(); authModal(a.dataset.am); });
    $('#aEmail', m).focus();
    $('#authF', m).onsubmit = async e => {
      e.preventDefault();
      const email = $('#aEmail', m).value.trim(), pass = $('#aPass', m)?.value || '';
      const btn = $('#aGo', m); btn.disabled = true; $('#aErr', m).textContent = '';
      try {
        if (mode === 'rec') { await recover(email); m.hidden = true; toast(t('recoverSent')); return; }
        if (mode === 'up') { const r = await signUp(email, pass); if (r === 'confirm') { m.hidden = true; modal(`<h2>${t('checkEmail')}</h2><p>${t('confirmSent', { email: esc(email) })}</p><div class="row" style="margin-top:14px"><button class="btn pri" data-close>${t('close')}</button></div>`); return; } }
        else await signIn(email, pass);
        m.hidden = true; setSync({ remoteAt: null, dirty: !!S });
        await syncNow(); render(); toast(t('welcomeBack', { email: esc(email) }));
      } catch (err) { $('#aErr', m).textContent = authError(err); btn.disabled = false; }
    };
  });
}
function newPasswordModal() {
  modal(`<h2>${t('newPassword')}</h2><form id="npF" style="display:grid;gap:10px;margin-top:12px"><input type="password" id="np" minlength="6" required autocomplete="new-password" placeholder="${t('password')}" aria-label="${t('password')}"><p id="npErr" class="small" style="color:var(--red);margin:0"></p><button class="btn pri">${t('save')}</button></form>`, m => {
    $('#npF', m).onsubmit = async e => { e.preventDefault(); try { await api('/auth/v1/user', { method: 'PUT', token: await token(), body: { password: $('#np', m).value } }); m.hidden = true; toast(t('saved')); } catch (err) { $('#npErr', m).textContent = authError(err); } };
  });
}
const PROVIDERS = { google: 'Google', facebook: 'Facebook', apple: 'Apple', 'custom:yahoo': 'Yahoo', azure: 'Microsoft', github: 'GitHub', twitter: 'X' };
const providers = () => (CFG.providers || []).filter(p => PROVIDERS[p] || p.startsWith('custom:'));
const provClass = p => 'soc-' + p.split(':').pop();
function oauth(p) {
  const back = location.origin + location.pathname;
  location.href = CFG.supabaseUrl.replace(/\/$/, '') + '/auth/v1/authorize?provider=' + encodeURIComponent(p) + '&redirect_to=' + encodeURIComponent(back);
}
const socialButtons = () => providers().length ? `<div class="social">${providers().map(p => `<button type="button" class="btn soc ${provClass(p)}" data-oauth="${esc(p)}">${t('continueWith', { p: esc(PROVIDERS[p] || p.split(':').pop()) })}</button>`).join('')}</div>` : '';
function bindSocial(root = document) { $$('[data-oauth]', root).forEach(b => b.onclick = () => oauth(b.dataset.oauth)); }
function accountCard() {
  if (!cloudOn()) return '';
  if (auth) return `<div class="acct"><h2>${t('signedInAs', { email: esc(auth.user?.email || '') })}</h2><p class="mute" style="margin:6px 0 0">${t('signedInNoDiary')}</p></div>`;
  return `<div class="acct">
    <h2>${t('cloudCardTitle')}</h2><p class="mute" style="margin:6px 0 14px">${t('cloudCardText')}</p>
    ${socialButtons()}
    ${providers().length ? `<div class="or"><span>${t('orEmail')}</span></div>` : ''}
    <div class="row"><button class="btn pri" data-auth="up">${t('signUp')}</button><button class="btn" data-auth="in">${t('signIn')}</button></div>
    <p class="small mute" style="margin:14px 0 0">${t('startWithout')}</p></div>`;
}
function bindAccountCard() { $$('[data-auth]').forEach(b => b.onclick = () => authModal(b.dataset.auth)); bindSocial(); }
function cloudPanel() {
  if (!cloudOn()) return '';
  if (!auth) return `<section class="panel"><h2>${t('accountSync')}</h2><p class="mute small">${t('accountPitch')}</p>
    <div style="margin-top:12px">${socialButtons()}</div>
    <div class="row" style="margin-top:10px"><button class="btn pri" data-auth="up">${t('signUp')}</button><button class="btn" data-auth="in">${t('signIn')}</button></div></section>`;
  return `<section class="panel"><h2>${t('accountSync')}</h2>
    <p>${t('signedInAs', { email: `<b>${esc(auth.user?.email || '')}</b>` })}</p>
    <p class="small mute" id="cloudStatus">${esc(cloudLabel())}</p>
    <div class="row" style="margin-top:10px"><button class="btn pri" id="syncBtn">${t('syncNow')}</button><button class="btn" id="outBtn">${t('signOut')}</button><button class="btn ghost" id="delCloud">${t('deleteCloud')}</button></div></section>`;
}
function bindCloudPanel() {
  $$('[data-auth]').forEach(b => b.onclick = () => authModal(b.dataset.auth));
  bindSocial();
  if ($('#syncBtn')) $('#syncBtn').onclick = () => syncNow().then(() => toast(syncState === 'idle' ? t('synced') : cloudLabel()));
  if ($('#outBtn')) $('#outBtn').onclick = () => modal(`<h2>${t('signOut')}</h2><p>${t('signOutText')}</p>
    <div class="row" style="margin-top:16px"><button class="btn pri" id="soKeep">${t('keepHere')}</button><button class="btn" id="soWipe">${t('wipeHere')}</button><button class="btn ghost" data-close>${t('cancel')}</button></div>`, m => {
      $('#soKeep', m).onclick = () => { m.hidden = true; signOut(false); };
      $('#soWipe', m).onclick = async () => { m.hidden = true; if (sync.dirty) await syncNow(); signOut(true); };
    });
  if ($('#delCloud')) $('#delCloud').onclick = () => modal(`<h2>${t('deleteCloud')}?</h2><p>${t('deleteCloudText')}</p>
    <div class="row" style="margin-top:16px"><button class="btn pri" id="dcGo">${t('yesDelete')}</button><button class="btn ghost" data-close>${t('cancel')}</button></div>`, m => {
      $('#dcGo', m).onclick = async () => { try { await api(`/rest/v1/diari?user_id=eq.${auth.user.id}`, { method: 'DELETE', token: await token() }); m.hidden = true; signOut(false); toast(t('cloudDeleted')); } catch (e) { toast(authError(e)); } };
    });
}
async function handleAuthRedirect() {
  // link da email (conferma account o recupero password): #access_token=...&type=...
  const h = location.hash.slice(1);
  if (!h.includes('access_token=') && !h.includes('error_description=')) return;
  const p = new URLSearchParams(h);
  history.replaceState(null, '', location.pathname + location.search + '#oggi');
  if (p.get('error_description')) { toast(p.get('error_description')); return; }
  storeSession({ access_token: p.get('access_token'), refresh_token: p.get('refresh_token'), expires_at: +p.get('expires_at') || 0, expires_in: p.get('expires_in') });
  try { const u = await api('/auth/v1/user', { token: auth.access_token }); auth.user = { id: u.id, email: u.email }; lsSet(AKEY, auth); } catch (e) {}
  setSync({ remoteAt: null, dirty: !!S });
  await syncNow(); render();
  if (p.get('type') === 'recovery') newPasswordModal(); else toast(t('welcomeBack', { email: esc(auth?.user?.email || '') }));
}

/* ---------- avvio ---------- */
$('#langSel').onchange = e => setLang(e.target.value);
S = load();
applyChrome();
render();
if (cloudOn()) {
  handleAuthRedirect().then(() => { if (auth) syncNow(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && auth) syncNow(); });
  addEventListener('online', () => { if (auth) syncNow(); });
}
if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.endsWith('claude.ai') && !location.hostname.includes('claudeusercontent')) {
  try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
}
}
