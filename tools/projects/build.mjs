// Writes the project pages (work/… and ar/work/…) from the text in content/.
// No packages needed. After editing content/*.json or this file, run:
//   node tools/projects/build.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { score } from '../../assets/js/work/score.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../..');
const read = (name) => JSON.parse(readFileSync(join(here, 'content', `${name}.json`), 'utf8'));
const { proof, models } = read('models');
const copy = { en: read('en'), ar: read('ar') };
const SITE = 'https://abdelrahmankhattab.online';

// The order here is also the order of "Next project".
const pages = [
  { key: 'platform', slug: 'food-delivery', icon: 'fa-motorcycle', parts: ['race', 'flow:checkout'] },
  { key: 'busmora', slug: 'busmora', icon: 'fa-bullhorn', parts: ['flow:publish'] },
  { key: 'care', slug: 'care-for-you', icon: 'fa-heart-pulse', parts: ['evidence'] },
  { key: 'hr', slug: 'hr-system', icon: 'fa-people-group', parts: ['flow:leave'] },
  { key: 'ip', slug: 'ip-blocker', icon: 'fa-earth-africa', parts: ['flow:country'] },
];
const address = (page, lang) => `${lang === 'ar' ? '/ar' : ''}/work/${page.slug}/`;

/* ---------- Small pieces ---------- */
const each = (list, write) => list.map(write).join('');
const plain = (html) => String(html).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/"/g, '&quot;');
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const data = (id, value) => `<script type="application/json" id="${id}">${JSON.stringify(value).replace(/</g, '\\u003c')}</script>`;
const svg = (name, shape) => `<svg class="i i-${name}" viewBox="0 0 24 24" aria-hidden="true">${shape}</svg>`;
const icon = {
  check: svg('check', '<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  go: svg('go', '<path d="M5 12h14M13 6l6 6-6 6"/>'),
  replay: svg('replay', '<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/>'),
  lock: '<svg class="i i-lock" viewBox="0 0 24 24" aria-hidden="true"><path class="shackle" d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="5" y="11" width="14" height="9" rx="2.5"/></svg>',
  stop: '<svg class="mark" viewBox="0 0 20 20" aria-hidden="true"><path d="M11.500 0 20 8.500 8.500 20 0 11.500Z"/></svg>',
};
const link = (key) => {
  if (!proof[key]) throw new Error(`Unknown proof link "${key}"`);
  return proof[key];
};
const links = (t, pairs) => `<ul class="links">${each(pairs, ([label, key]) => `<li><a href="${link(key)}">${label}${link(key).includes('github.com') ? `<span class="sr"> (${t.ui.newSite})</span>` : ''}</a></li>`)}</ul>`;
const zip = (labels, keys) => {
  if (labels.length !== keys.length) throw new Error(`Labels and links do not match: ${labels.join(', ')}`);
  return labels.map((label, i) => [label, keys[i]]);
};
const port = (state = '', extra = '') => `<span${extra} class="port${{ passed: ' ok', stopped: ' stop' }[state] ?? ''}" aria-hidden="true">${icon.check}${icon.stop}</span>`;
const items = (list, total) => `<ul class="items">${each(list, (item) => `<li${item[2] ? ' class="gone"' : ''}><span>${item[0]}</span><span>${item[1]}</span></li>`)}${total ? `<li class="total"><span>${total[0]}</span><span>${total[1]}</span></li>` : ''}</ul>`;

/* ---------- Live examples: the page holds a finished run, the script plays it ---------- */
const bar = (t, d, model) => `<div class="bar">
    ${model ? `<div class="modes" role="group" aria-label="${d.pick}"><i class="thumb" aria-hidden="true"></i>${each(model.cases, (c) => `<button type="button" data-case="${c.id}" aria-pressed="${c.id === model.start}">${d.cases[c.id].label}</button>`)}</div>` : `<p class="bar-title">${d.pick}</p>`}
    <p class="clock" aria-hidden="true"><bdi lang="en" dir="ltr" data-clock>0.0</bdi> ${t.live.seconds}<span>${t.live.clock}</span></p>
    <button class="replay" type="button" data-replay disabled>${icon.replay}${t.live.replay}</button>
  </div>`;
const head = (d, intro) => `<div class="live-head"><h2 id="${d.id}-t">${d.title}</h2><p class="lead">${intro}</p></div>`;

// stop: the step that ended the request. 0 means none did; -1 means nobody can tell.
const stepState = (step, stop) => {
  if (stop === -1) return 'unknown';
  if (stop === 0 || step < stop) return 'passed';
  return step === stop ? 'stopped' : 'later';
};

function flow(t, name) {
  const [d, l] = t.flows[name];
  const model = models[name];
  const start = model.cases.find((c) => c.id === model.start);
  const good = (c) => c.stop === 0 && !c.bad;
  const post = Object.values(d.cases)[0].screen.post;
  const view = (c) => {
    const s = d.cases[c.id].screen;
    return `<div class="ph-view${c === start ? ' on' : ''}" data-view="${c.id}"><div class="stamp notice ${good(c) ? 'ok' : 'stop'}">${good(c) ? icon.check : icon.stop}<p>${s.badge ? `<b>${s.badge}</b>` : ''}${s.title}</p></div>${s.body ? `<p class="body">${s.body}</p>` : ''}${s.post ? `<p class="post">${s.post}</p>` : ''}${s.items && !s.body ? items(s.items, s.total) : ''}${s.action ? `<p class="mock">${s.action}</p>` : ''}</div>`;
  };
  const why = (c) => {
    const w = d.cases[c.id];
    const ending = { 0: t.ui.allPassed, '-1': `${t.ui.noAnswer}.` }[c.stop] ?? `${t.ui.stoppedAt}${d.steps[c.stop - 1]}.`;
    return `<div class="why-one after${c === start ? ' on' : ''}" data-why="${c.id}" data-say="${plain(`${w.label}. ${ending} ${w.screen.title}`)}">
        <div class="log late"><h3>${t.ui.json}</h3><p class="http ${good(c) ? 'ok' : 'stop'}">${c.http ? `<bdi lang="en">${c.http}</bdi>` : t.ui.noAnswer}</p>${c.json ? `<pre lang="en" dir="ltr" tabindex="0" role="region" aria-label="${t.ui.json}">${escape(c.json)}</pre>` : ''}</div>
        <div><h3>${t.ui.proof}</h3>${links(t, zip(w.proof, c.proof))}<p class="why">${w.why}</p></div>
      </div>`;
  };
  return `<section id="${d.id}" class="live" aria-labelledby="${d.id}-t"><div class="wrap">
  ${head(d, l.intro)}
  <div class="console reveal" data-flow>
  ${bar(t, d, model)}
    <div class="stage flow" data-stage>
      <section class="device" data-device data-result="${start.id}" data-tone="${good(start) ? 'good' : 'bad'}">
        <h3>${d.sees}</h3>
        <p class="ph-top"><b>${d.app}</b></p>
        <div class="ph-body">
          <div class="ph-view" data-view="idle">${post ? `<p class="stamp quiet">${l.ready}</p><p class="post">${post}</p>` : items(l.idle)}</div>
          ${each(model.cases, view)}
        </div>
        <button class="claim act" type="button" data-action>${l.action}</button>
      </section>
      <i class="wire" data-wire aria-hidden="true"></i>
      <section class="server" data-server>
        <div class="entry-row">${port('passed', ' data-entry')}<h3>${l.server}</h3><p class="req" lang="en" dir="ltr">${model.request}</p></div>
        <i class="down" data-rail aria-hidden="true"><i></i></i>
        <ol class="checks">${each(d.steps, (step, i) => { const state = stepState(i + 1, start.stop); return `<li class="${state}" data-check>${port(state)}<span>${step}</span><em>${t.ui[state]}</em></li>`; })}</ol>
        ${l.outside ? `<div class="outside" data-outside>${port()}<b>${l.outside}</b><span class="patience" aria-hidden="true"><i data-patience></i></span></div>` : ''}
      </section>
      <span class="packet" data-packet aria-hidden="true" lang="en" dir="ltr"></span>
    </div>
    <div class="whys">${each(model.cases, why)}</div>
    <p class="sr" role="status" data-said></p>
  </div>
  <p class="model">${d.note}</p>
</div></section>
${data('flow-data', { cases: model.cases.map(({ id, stop, packet, bad }) => ({ id, stop, packet, bad })), packet: model.request.startsWith('GET') ? 'GET' : 'POST', words: { action: l.action, sent: l.sent, again: l.again }, states: { passed: t.ui.passed, stopped: t.ui.stopped, later: t.ui.later, unknown: t.ui.unknown, asking: l.asking ?? '' } })}`;
}

function race(t) {
  const d = t.race;
  const l = t.live;
  const model = models.race;
  const start = model.cases.find((c) => c.id === model.start);
  const phone = (who) => `<section class="phone" data-phone="${who}" data-result="${start[who]}" data-tone="${start[who] === 'won' ? 'good' : 'bad'}">
        <p class="ph-top"><b>${d[who]}</b><span class="ph-state" data-state>${d.phones[start[who]].status}</span></p>
        <div class="ph-body">
          <div class="ph-view" data-view="idle"><p class="ph-order">${l.order}</p><p>${l.ready}</p></div>
          ${each(Object.entries(d.phones), ([key, p]) => `<div class="ph-view${key === start[who] ? ' on' : ''}" data-view="${key}"><p class="stamp ${key === 'won' ? 'ok' : 'stop'}">${key === 'won' ? icon.check : icon.stop}<bdi lang="en">${p.code}</bdi></p><p>${p.title}</p></div>`)}
        </div>
        ${who === 'you' ? `<button class="claim act" type="button" data-action>${l.claim}</button>` : `<span class="claim act fake" aria-hidden="true">${l.claim}</span>`}
      </section>`;
  const record = `<dl class="record" data-record data-v="2"><div class="r-title"><dt>${l.order}</dt><dd class="lock" data-lock>${icon.lock}<span>${l.locked}</span></dd></div><div><dt>${l.assigned}</dt><dd data-owner>${d.other}</dd></div><div><dt>${d.version}</dt><dd class="digits" data-version><span aria-hidden="true">1</span><span>2</span></dd></div></dl>`;
  return `<section id="${d.id}" class="live" aria-labelledby="${d.id}-t"><div class="wrap">
  ${head(d, l.intro)}
  <div class="console reveal" data-race>
  ${bar(t, d, model)}
    <div class="stage" data-stage>
      ${phone('you')}${phone('other')}
      ${each(l.stations, ([name, job], i) => `<div class="station s${i + 1}" data-station="${i}"><p><b>${name}</b><span>${job}</span></p>${i === 2 ? record : ''}</div>`)}
      ${each(['you', 'other'], (who) => `<i class="rail ${who}" data-rail="${who}"><i></i></i>${each([0, 1, 2], (i) => port('', ` data-port="${who}-${i}"`).replace('class="port', `class="port ${who} s${i + 1}`))}`)}
      <span class="packet" data-packet="you" aria-hidden="true" lang="en" dir="ltr"></span><span class="packet" data-packet="other" aria-hidden="true" lang="en" dir="ltr"></span>
    </div>
    <div class="after">
      <div class="log"><h3>${l.log}</h3><p class="log-idle">${l.idle}</p><ol data-log>${each(start.rows, (r) => `<li class="${r.state}"><b>${d[r.who]}</b><span>${d.acts[r.act]}</span></li>`)}</ol></div>
      <div class="whys">${each(model.cases, (c) => `<div class="why-one${c === start ? ' on' : ''}" data-why="${c.id}"><h3>${t.ui.proof}</h3>${links(t, zip(d.cases[c.id].proof, c.proof))}<p class="why">${d.cases[c.id].why}</p></div>`)}</div>
    </div>
    <p class="sr" role="status" data-said></p>
  </div>
  <p class="model">${d.note}</p>
</div></section>
${data('race-data', { cases: model.cases.map(({ id, you, other, rows }) => ({ id, you, other, rows })), acts: d.acts, you: d.you, other: d.other, labels: Object.fromEntries(Object.entries(d.cases).map(([k, c]) => [k, { label: c.label }])), phones: d.phones, saved: t.ui.saved, stopped: t.ui.stopped, later: t.ui.later, claim: l.claim, again: d.again, sent: l.sent, nobody: l.nobody })}`;
}

function evidence(t) {
  const d = t.evidence;
  const l = t.liveEvidence;
  const w = d.words;
  const model = models.evidence;
  const cited = model.passages.filter((p) => model.start.includes(p.id));
  const { earned, value } = score(cited.map((p) => p.verdict));
  return `<section id="${d.id}" class="live" aria-labelledby="${d.id}-t"><div class="wrap">
  ${head(d, l.intro)}<noscript><p class="lead">${d.noscript}</p></noscript>
  <div class="console reveal" data-evidence>
  ${bar(t, d, null)}
    <div class="stage weigh" data-stage>
      <fieldset class="passages"><legend class="sr">${d.pick}</legend>
        ${each(model.passages, (p) => { const on = cited.includes(p); return `<label${on ? ` class="${p.verdict}"` : ''} data-passage="${p.id}"><input type="checkbox" name="cite" value="${p.id}" data-verdict="${p.verdict}"${on ? ' checked' : ''}><span class="tick" aria-hidden="true">${icon.check}</span><span class="quote">${d.passages[p.id].text}</span><em data-verdict-word>${on ? w[p.verdict] : w.notCited}</em><span class="port" aria-hidden="true">${icon.check}${icon.stop}<b>–</b></span></label>`; })}
      </fieldset>
      <section class="scale"><h3>${d.score}</h3>
        <p class="sum"><bdi lang="en" dir="ltr" data-sum>${earned} ÷ ${cited.length} = ${value.toFixed(2)}</bdi></p>
        <div class="meter" aria-hidden="true"><span data-fill style="transform:scaleX(${value})"></span><i></i></div>
        <p class="fine" data-fine>${w.needs}</p>
        <p class="verdict stop" data-gate>${icon.stop}${icon.check}<b>${w.no}</b><em>${w.noDo}</em></p>
        <button class="claim act" type="button" data-action>${l.action}</button>
      </section>
      <section class="device chat"><h3>${d.sees}</h3><p class="ph-top"><b>${d.app}</b><span class="ph-state">${d.view}</span></p>
        <p class="ask">${d.question}</p><div class="reply" data-reply data-state="stop"><p>${w.refuse}</p><p></p></div></section>
      <span class="packet" data-packet aria-hidden="true" lang="en" dir="ltr"></span>
    </div>
    <div class="after"><div class="log"><h3>${t.ui.proof}</h3>${links(t, zip(d.proof, model.proof))}</div><div><p class="why" data-reason>${w.whyWeak}</p></div></div>
    <p class="sr" role="status" data-said></p>
  </div>
  <p class="model">${d.note}</p>
</div></section>
${data('evidence-data', { ...w, action: l.action, sent: l.sent, again: l.again, waiting: l.waiting, draft: l.draft })}`;
}

/* ---------- Sections under the example ---------- */
const split = (id, title, intro, body) => `<section class="split" aria-labelledby="${id}-t"><div class="wrap"><div class="split-head reveal"><h2 id="${id}-t">${title}</h2>${intro ? `<p>${intro}</p>` : ''}</div><div class="split-body">${body}</div></div></section>`;
const named = (label, name) => `${label}<span class="sr">: ${name}</span>`;
const path = (t, list) => `<ol class="path arrive">${each(list, ([name, job, key], i) => `<li style="--i:${i}"><i class="thread" aria-hidden="true"></i><span class="node" aria-hidden="true">${i === list.length - 1 ? icon.stop : ''}</span><div><h3>${name}</h3><p>${job}</p></div>${key ? links(t, [[named(t.ui.code, name), key]]) : ''}</li>`)}</ol>`;
const sections = {
  layers: (t, s) => split('layers', s.title, s.intro, path(t, s.items)),
  path: (t, s) => split('path', s.title, s.intro, path(t, s.items) + links(t, s.proof)),
  order: (t, s) => `<section class="order" aria-labelledby="order-t"><div class="wrap">
  <div class="reveal"><h2 id="order-t">${s.title}</h2><p class="lead">${s.intro}</p></div>
  <ol class="chain arrive">${each(s.steps, (step, i) => `<li style="--i:${i}"><span class="node" aria-hidden="true">${i === s.steps.length - 1 ? icon.stop : ''}</span>${step}</li>`)}</ol>
  <p>${s.ends}</p>${links(t, s.proof)}
</div></section>`,
  signin: (t, s) => split('signin', s.title, '', `<p class="prose reveal">${s.text}</p>${links(t, s.proof)}`),
  decisions: (t, s) => split('decisions', s.title, '', `<ul class="decisions">${each(s.items, ([name, choice, cost, key]) => `<li class="reveal"><h3>${name}</h3><dl><div><dt>${s.choice}</dt><dd>${choice}</dd></div><div><dt>${s.cost}</dt><dd>${cost}</dd></div></dl>${links(t, [[named(t.ui.proof, name), key]])}</li>`)}</ul>`),
  today: (t, s) => `<section class="today" aria-labelledby="today-t"><div class="wrap"><h2 id="today-t" class="reveal">${s.title}</h2>
  <div class="three">${each(s.groups, ([name, list], i) => `<div class="g${i + 1} reveal" style="--i:${i}"><h3>${name}</h3><ul>${each(list, (item) => `<li>${icon.check}${icon.stop}<span>${item}</span></li>`)}</ul></div>`)}</div>
</div></section>`,
  open: (t, s) => split('open', s.title, '', `<ul class="open-list reveal">${each(s.items, (item) => `<li>${icon.stop}<span>${item}</span></li>`)}</ul>${s.proof.length ? links(t, s.proof) : ''}`),
};

/* ---------- The page ---------- */
function write(page, lang) {
  const t = copy[lang];
  const c = t.pages[page.key];
  const meta = t.meta[page.key];
  const other = lang === 'ar' ? 'en' : 'ar';
  const next = pages[(pages.indexOf(page) + 1) % pages.length];
  const parts = each(page.parts, (part) => {
    const [kind, name] = part.split(':');
    return { race, evidence, flow: () => flow(t, name) }[kind](t);
  });
  const scripts = ['page', ...new Set(page.parts.map((part) => part.split(':')[0]))];
  const html = `<!DOCTYPE html>
<!-- Written by tools/projects/build.mjs. Edit the text in tools/projects/content, then run it again. -->
<html lang="${lang}" dir="${t.dir}" data-theme="dark">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${plain(meta.title)}</title>
<meta name="description" content="${plain(meta.description)}">
<link rel="canonical" href="${SITE}${address(page, lang)}">
<link rel="alternate" hreflang="en" href="${SITE}${address(page, 'en')}">
<link rel="alternate" hreflang="ar" href="${SITE}${address(page, 'ar')}">
<meta property="og:type" content="article">
<meta property="og:title" content="${plain(meta.title)}">
<meta property="og:description" content="${plain(meta.description)}">
<meta property="og:url" content="${SITE}${address(page, lang)}">
<meta property="og:locale" content="${t.locale}">
<meta property="og:image" content="${SITE}/assets/imgs/personal.jpeg">
<script>
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  try {
    localStorage.setItem('lang', '${lang}');
    root.setAttribute('data-theme', localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  } catch (e) { }
})();
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Space+Grotesk:wght@500;600;700&family=Cairo:wght@600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer">
<link rel="icon" type="image/png" href="/assets/imgs/favicon.png">
<link rel="stylesheet" href="/assets/css/main.css">
<link rel="stylesheet" href="/assets/css/project.css">
</head>
<body class="work">
<a href="#main" class="skip-link">${t.site.skip}</a>
<div class="bg-aurora" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span><div class="bg-grid"></div></div>
<header class="nav" id="nav"><div class="container nav-inner">
  <a href="/" class="logo" aria-label="${t.site.home}"><span class="logo-mark">AK</span><span class="logo-text">AbdElrahman<span class="dot">.</span></span></a>
  <nav class="work-nav" aria-label="${t.site.nav}">${each(pages, (p) => `<a href="${address(p, lang)}"${p === page ? ' aria-current="page"' : ''}>${t.short[p.key]}</a>`)}</nav>
  <div class="nav-actions">
    <a class="icon-btn lang-btn" href="${address(page, other)}" lang="${other}" hreflang="${other}" aria-label="${t.site.otherLabel}"><span class="lang-label">${t.site.other}</span></a>
    <button class="icon-btn" id="theme-toggle" type="button" aria-label="${t.site.theme}"><i class="fa-solid fa-moon icon-moon" aria-hidden="true"></i><i class="fa-solid fa-sun icon-sun" aria-hidden="true"></i></button>
    <a class="btn btn-sm btn-primary nav-cta" href="/#contact">${t.site.talk}</a>
  </div>
</div></header>
<main id="main">
<section class="case-head"><div class="wrap">
  <div><a class="back" href="/#projects">${icon.go}${t.site.back}</a>
  <h1>${c.name}</h1><p class="lead">${c.lead}</p>
  <p class="actions">${each(c.links, ([label, key], i) => `<a class="btn ${i ? 'btn-ghost' : 'btn-primary'}" href="${link(key)}">${link(key).includes('github.com') ? '<i class="fa-brands fa-github" aria-hidden="true"></i>' : '<i class="fa-solid fa-globe" aria-hidden="true"></i>'}<span>${label}</span></a>`)}</p></div>
  <dl class="facts facts-card">${each(c.facts, ([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`)}</dl>
</div></section>
${parts}
${each(Object.keys(c).filter((key) => sections[key]), (key) => sections[key](t, c[key]))}
<section class="onward"><div class="wrap"><a class="on-card reveal" href="${address(next, lang)}"><span class="on-icon"><i class="fa-solid ${next.icon}" aria-hidden="true"></i></span><span class="on-text"><span class="on-label">${t.site.next}</span><span class="on-name">${t.short[next.key]}${icon.go}</span><span class="on-lead">${t.pages[next.key].lead}</span></span></a></div></section>
</main>
<footer class="footer"><div class="container footer-inner"><p>© ${new Date().getFullYear()} ${t.site.me} · ${t.site.made}</p><a href="/#projects" class="link-arrow">${t.site.projects}</a></div></footer>
${each(scripts, (name) => `<script type="module" src="/assets/js/work/${name}.js"></script>\n`)}</body>
</html>
`;
  const dir = join(root, address(page, lang));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
}

for (const page of pages) for (const lang of ['en', 'ar']) write(page, lang);
console.log(`Wrote ${pages.length * 2} pages.`);
