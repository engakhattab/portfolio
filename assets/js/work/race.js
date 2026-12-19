// Two couriers claim one delivery. The order of events comes from shared.js, which follows the
// real code: each request carries the row version it read, and SQL Server compares it on save.
import { calm, ease } from './motion.js';
import { clearScreen, createSim, label, land, middle, place, rebound, rtl } from './sim.js';

const PHONE = -1;
const API = 0;
const DOMAIN = 1;
const DATABASE = 2;

function startRace(root) {
  const data = JSON.parse(document.querySelector('#race-data').textContent);
  const one = (selector) => root.querySelector(selector);
  const all = (selector) => [...root.querySelectorAll(selector)];
  const stage = one('[data-stage]');
  const record = one('[data-record]');
  const log = one('[data-log]');
  const phone = (who) => one(`[data-phone=${who}]`);
  const packet = (who) => one(`[data-packet=${who}]`);
  const rail = (who) => one(`[data-rail=${who}]`);
  const port = (who, i) => one(`[data-port="${who}-${i}"]`);
  const station = (i) => one(`[data-station="${i}"]`);
  let chosen;
  let sim;

  const runsDown = () => { const box = rail('you').getBoundingClientRect(); return box.height > box.width; };
  const at = (who, i) => {
    const area = stage.getBoundingClientRect();
    const point = middle(i === PHONE ? phone(who) : port(who, i));
    if (i === PHONE && runsDown()) { point.x = middle(port(who, API)).x; point.y = phone(who).getBoundingClientRect().bottom; }
    return { x: point.x - area.left, y: point.y - area.top };
  };
  const fill = (who, i) => {
    const line = rail(who).getBoundingClientRect();
    const down = runsDown();
    let part = 0;
    if (i !== PHONE) {
      const point = middle(port(who, i));
      part = down ? (point.y - line.top) / line.height : (point.x - line.left) / line.width;
      if (!down && rtl) part = 1 - part;
    }
    return `scale${down ? 'Y' : 'X'}(${Math.min(1, Math.max(0, part))})`;
  };

  async function travel(run, who, from, to) {
    const time = { duration: 520, easing: ease.go };
    if (calm.matches) await run.wait(280);
    await Promise.all([
      run.aside(run.move(packet(who), [{ transform: place(at(who, from)) }, { transform: place(at(who, to)) }], time)),
      run.aside(run.move(rail(who).firstElementChild, [{ transform: fill(who, from) }, { transform: fill(who, to) }], time)),
    ]);
  }

  // Work at a station: it lights up, then the gate shows the result.
  async function pass(run, who, i) {
    station(i).classList.add('busy');
    await run.wait(240);
    station(i).classList.remove('busy');
    port(who, i).classList.add('ok');
  }

  async function send(run, who) {
    const button = phone(who).querySelector('.claim');
    button.classList.add('press');
    phone(who).dataset.result = 'sent';
    if (who === 'you') sim.sending();
    label(packet(who), 'POST');
    packet(who).style.transform = place(at(who, PHONE));
    await run.move(packet(who), [{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
    button.classList.remove('press');
    await travel(run, who, PHONE, API);
    await pass(run, who, API);
    await travel(run, who, API, DOMAIN);
  }

  async function refuse(run, who, i) {
    station(i).classList.add('halt');
    for (const part of [port(who, i), rail(who), packet(who)]) part.classList.add('stop');
    await rebound(run, packet(who), at(who, i), runsDown());
  }

  // The answer goes home past every gate, and the phone shows it.
  async function answer(run, who, from, outcome) {
    const { code, status } = data.phones[outcome];
    label(packet(who), code.split(' ')[0]);
    await run.wait(280);
    await run.move(packet(who), [{ transform: place(at(who, from)) }, { transform: place(at(who, PHONE)) }], { duration: 820, easing: ease.go });
    phone(who).querySelector('[data-state]').textContent = status;
    land(phone(who), outcome, outcome === 'won' ? 'good' : 'bad');
    await run.move(packet(who), [{ opacity: 1 }, { opacity: 0 }], { duration: 140 });
  }

  function write(run, row) {
    const part = (tag, text) => { const element = document.createElement(tag); element.textContent = text; return element; };
    const line = document.createElement('li');
    line.className = `${row.state} new`;
    const time = part('time', row.state === 'later' ? '' : run.elapsed());
    time.dir = 'ltr';
    const text = part('span', data.acts[row.act]);
    const ending = { passed: data.saved, stopped: data.stopped, later: data.later }[row.state];
    if (ending) text.append(' ', part('em', ending));
    line.append(time, part('b', data[row.who]), text);
    log.append(line);
  }

  function setRecord(version, owner) {
    record.dataset.v = version;
    record.querySelector('[data-owner]').textContent = owner;
    record.querySelector('[data-lock]').setAttribute('aria-hidden', String(version === 1));
    [...record.querySelector('[data-version]').children].forEach((digit, i) => digit.setAttribute('aria-hidden', String(i + 1 !== version)));
  }

  // One function per kind of event in shared.js.
  const steps = {
    async reads(run, row) {
      await send(run, row.who);
      label(packet(row.who), `v${row.version}`);
      write(run, row);
      await pass(run, row.who, DOMAIN);
    },
    async taken(run, row) {
      await send(run, row.who);
      label(packet(row.who), `v${row.version}`);
      await run.wait(260);
      write(run, row);
      await refuse(run, row.who, DOMAIN);
      await answer(run, row.who, DOMAIN, chosen[row.who]);
    },
    async saves(run, row, answers) {
      await travel(run, row.who, DOMAIN, DATABASE);
      await pass(run, row.who, DATABASE);
      setRecord(2, data[row.who]);
      write(run, row);
      await run.wait(350);
      answers.push(run.aside(answer(run, row.who, DATABASE, 'won')));
    },
    async stale(run, row) {
      await travel(run, row.who, DOMAIN, DATABASE);
      await run.wait(260);
      write(run, row);
      await refuse(run, row.who, DATABASE);
      await answer(run, row.who, DATABASE, chosen[row.who]);
    },
    async never(run, row) { write(run, row); },
  };

  // Two reads travel side by side, and a late request sets off while the winner is saving.
  const overlaps = (a, b) => (a?.act === 'reads' && b?.act === 'reads') || (a?.act === 'saves' && b?.act === 'taken');

  sim = createSim(root, {
    words: { action: data.claim, sent: data.sent, again: data.again },
    watch: stage,
    param: 'race',
    onChoose(id) {
      chosen = data.cases.find((c) => c.id === id);
      all('[data-why]').forEach((why) => why.classList.toggle('on', why.dataset.why === id));
    },
    rest() {
      for (const who of ['you', 'other']) {
        clearScreen(phone(who));
        phone(who).querySelector('[data-state]').textContent = data.phones.lost.status;
        phone(who).querySelector('.claim').classList.remove('press');
        for (const part of [rail(who), packet(who)]) part.classList.remove('stop');
        for (const part of [rail(who).firstElementChild, packet(who)]) part.removeAttribute('style');
      }
      all('.port').forEach((gate) => gate.classList.remove('ok', 'stop'));
      all('.station').forEach((spot) => spot.classList.remove('busy', 'halt'));
      log.replaceChildren();
      setRecord(1, data.nobody);
    },
    async perform(run) {
      const answers = [];
      const { rows } = chosen;
      for (let i = 0; i < rows.length; i += 1) {
        const first = run.aside(steps[rows[i].act](run, rows[i], answers));
        if (overlaps(rows[i], rows[i + 1])) {
          await run.wait(260);
          i += 1;
          await Promise.all([first, run.aside(steps[rows[i].act](run, rows[i], answers))]);
        } else {
          await first;
        }
      }
      await Promise.all(answers);
    },
    say: () => `${data.labels[chosen.id].label}. ${data.you}: ${data.phones[chosen.you].code}. ${data.other}: ${data.phones[chosen.other].code}. ${data.phones[chosen.you].title}`,
  });
}

startRace(document.querySelector('[data-race]'));
