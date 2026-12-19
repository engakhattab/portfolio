// One request, checked step by step: used by checkout and by publishing to Facebook.
// Which step stops it comes from tools/projects/content/models.json, which follows the real code.
import { calm, ease } from './motion.js';
import { clearScreen, createSim, label, land, middle, place, rebound } from './sim.js';

const DEVICE = -2;
const ENTRY = -1;
const UNKNOWN = -1;

const root = document.querySelector('[data-flow]');
const data = JSON.parse(document.querySelector('#flow-data').textContent);
const one = (selector) => root.querySelector(selector);
const all = (selector) => [...root.querySelectorAll(selector)];
const stage = one('[data-stage]');
const device = one('[data-device]');
const packet = one('[data-packet]');
const wire = one('[data-wire]');
const rail = one('[data-rail]');
const entry = one('[data-entry]');
const server = one('[data-server]');
const outside = one('[data-outside]');
const checks = all('[data-check]');
const gate = (i) => checks[i].querySelector('.port');
let chosen;
let sim;

const runsDown = () => { const box = wire.getBoundingClientRect(); return box.height > box.width; };
// The way in is one straight line: out of the screen's edge and into the server's first gate.
const at = (i) => {
  const area = stage.getBoundingClientRect();
  const door = middle(entry);
  let point = door;
  if (i === DEVICE) {
    const box = device.getBoundingClientRect();
    point = runsDown() ? { x: door.x, y: box.bottom } : { x: door.x > box.right ? box.right : box.left, y: door.y };
  } else if (i === 'outside') point = middle(outside.querySelector('.port'));
  else if (i !== ENTRY) point = middle(gate(i));
  return { x: point.x - area.left, y: point.y - area.top };
};
const depth = (i) => {
  if (i === ENTRY) return 'scaleY(0)';
  const line = rail.getBoundingClientRect();
  const y = middle(i === 'outside' ? outside.querySelector('.port') : gate(i)).y;
  return `scaleY(${Math.min(1, Math.max(0, (y - line.top) / line.height))})`;
};
const go = (run, ...stops) => run.move(packet, stops.map((stop) => ({ transform: place(at(stop)) })), { duration: stops.length > 2 ? 900 : 520, easing: ease.go });

async function down(run, from, to, duration = 230) {
  if (calm.matches) await run.wait(140);
  await Promise.all([
    run.aside(run.move(packet, [{ transform: place(at(from)) }, { transform: place(at(to)) }], { duration, easing: ease.go })),
    run.aside(run.move(rail.firstElementChild, [{ transform: depth(from) }, { transform: depth(to) }], { duration, easing: ease.go })),
  ]);
}

function mark(i, state) {
  checks[i].className = state;
  checks[i].querySelector('em').textContent = state === 'wait' ? '' : data.states[state];
}

async function send(run) {
  sim.sending();
  device.dataset.result = 'sent';
  label(packet, data.packet);
  packet.style.transform = place(at(DEVICE));
  await run.move(packet, [{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
}

// The answer travels back the way the request came, then the screen changes.
async function answer(run, from, text) {
  label(packet, text);
  await run.wait(300);
  await go(run, from, ENTRY, DEVICE);
  land(device, chosen.id, chosen.stop === 0 && !chosen.bad ? 'good' : 'bad');
  await run.move(packet, [{ opacity: 1 }, { opacity: 0 }], { duration: 140 });
}

// The line breaks on the way. Nobody on this side can tell what the server did.
async function lose(run) {
  const start = at(DEVICE);
  const end = at(ENTRY);
  const half = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
  await run.move(packet, [{ transform: place(start) }, { transform: place(half) }], { duration: 420, easing: ease.go });
  stage.classList.add('cut');
  packet.classList.add('stop');
  label(packet, '?');
  await rebound(run, packet, half, runsDown());
  await run.move(packet, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 });
  for (let i = 0; i < checks.length; i += 1) { mark(i, 'unknown'); await run.wait(70); }
  await run.wait(500);
  land(device, chosen.id, chosen.stop === 0 && !chosen.bad ? 'good' : 'bad');
}

async function check(run, i) {
  const last = i === checks.length - 1;
  const stops = chosen.stop === i + 1;
  if (last && outside) {
    // Out to Facebook. The reply either comes back with a post ID, or never comes.
    await down(run, i - 1, 'outside', 620);
    outside.classList.add('busy');
    mark(i, 'asking');
    await run.move(packet, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 });
    await run.move(one('[data-patience]'), [{ transform: 'scaleX(1)' }, { transform: `scaleX(${stops ? 0 : 0.45})` }], { duration: stops ? 1900 : 900, easing: 'linear' });
    if (calm.matches) await run.wait(700);
    outside.classList.remove('busy');
    if (!stops) {
      outside.classList.add('ok');
      label(packet, 'ID');
      await run.move(packet, [{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
      await go(run, 'outside', i);
    } else {
      packet.style.transform = place(at(i));
      packet.style.opacity = 1;
    }
  } else {
    await down(run, i - 1, i);
    checks[i].classList.add('busy');
    await run.wait(130);
  }
  mark(i, stops ? 'stopped' : 'passed');
  gate(i).classList.add(stops ? 'stop' : 'ok');
  if (stops) {
    packet.classList.add('stop');
    server.classList.add('halt');
    await rebound(run, packet, at(i), true);
  }
  return stops;
}

sim = createSim(root, {
  words: data.words,
  watch: stage,
  onChoose(id) {
    chosen = data.cases.find((c) => c.id === id);
    all('[data-why]').forEach((why) => why.classList.toggle('on', why.dataset.why === id));
  },
  rest() {
    clearScreen(device);
    stage.classList.remove('cut');
    server.classList.remove('halt', 'busy');
    outside?.classList.remove('busy', 'ok');
    one('[data-patience]')?.removeAttribute('style');
    checks.forEach((_, i) => { mark(i, 'wait'); gate(i).classList.remove('ok', 'stop'); });
    entry.classList.remove('ok');
    wire.classList.remove('on');
    packet.classList.remove('stop');
    for (const part of [packet, rail.firstElementChild]) part.removeAttribute('style');
  },
  async perform(run) {
    await send(run);
    if (chosen.stop === UNKNOWN) { await lose(run); return; }
    await go(run, DEVICE, ENTRY);
    if (calm.matches) await run.wait(200);
    entry.classList.add('ok');
    wire.classList.add('on');
    let stopped = checks.length - 1;
    for (let i = 0; i < checks.length; i += 1) {
      if (await check(run, i)) {
        for (let n = i + 1; n < checks.length; n += 1) mark(n, 'later');
        stopped = i;
        break;
      }
    }
    await run.wait(200);
    await answer(run, stopped, chosen.packet);
  },
  say: () => one(`[data-why=${chosen.id}]`).dataset.say,
});
