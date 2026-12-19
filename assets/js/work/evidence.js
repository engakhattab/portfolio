// Care for You: choose the passages an answer cites, then watch each one being judged.
import { calm, ease } from './motion.js';
import { confidence, LIMIT, score, WEIGHT } from './score.js';
import { createSim, label, middle, place, rebound } from './sim.js';

const root = document.querySelector('[data-evidence]');
const words = JSON.parse(document.querySelector('#evidence-data').textContent);
const one = (selector) => root.querySelector(selector);
const all = (selector) => [...root.querySelectorAll(selector)];
const stage = one('[data-stage]');
const boxes = all('input[name=cite]');
const row = (box) => box.closest('[data-passage]');
const packet = one('[data-packet]');
const reply = one('[data-reply]');
const gate = one('[data-gate]');
const meter = one('[data-fill]');
const sum = one('[data-sum]');
const why = one('[data-reason]');
const sign = (value) => (value < 0 ? `−${-value}` : `${value}`);
let sim;
let result;

const at = (element) => {
  const area = stage.getBoundingClientRect();
  const point = middle(element);
  return { x: point.x - area.left, y: point.y - area.top };
};

function reason(verdicts, answers) {
  if (answers) return words.whyOk;
  if (!verdicts.length) return words.whyNone;
  if (verdicts.includes('contradicts')) return words.whyContra;
  return verdicts.includes('supports') ? words.whyWeak : words.whyVague;
}

async function judge(run, box, earned) {
  const passage = row(box);
  const verdict = box.dataset.verdict;
  const stamp = passage.querySelector('[data-verdict-word]');
  passage.classList.add('busy');
  if (calm.matches) await run.wait(200);
  await run.move(packet, [{ transform: packet.style.transform || place(at(passage.querySelector('.port'))) }, { transform: place(at(passage.querySelector('.port'))) }], { duration: 380, easing: ease.go });
  await run.wait(300);
  passage.classList.remove('busy');
  passage.classList.add(verdict);
  stamp.textContent = words[verdict];
  stamp.classList.add('fresh');
  earned.push(sign(WEIGHT[verdict]));
  sum.textContent = earned.join(' + ').replaceAll('+ −', '− ');
  label(packet, sign(WEIGHT[verdict]));
  await run.wait(260);
}

sim = createSim(root, {
  words: { action: words.action, sent: words.sent, again: words.again },
  watch: stage,
  rest() {
    all('[data-passage]').forEach((passage) => {
      passage.className = passage.querySelector('input').checked ? 'cited' : '';
      const stamp = passage.querySelector('[data-verdict-word]');
      stamp.textContent = passage.querySelector('input').checked ? '' : words.notCited;
      stamp.classList.remove('fresh');
    });
    for (const part of [packet, meter]) part.removeAttribute('style');
    packet.classList.remove('stop');
    sum.textContent = '0.00';
    gate.className = 'verdict';
    gate.querySelector('b').textContent = words.waiting;
    gate.querySelector('em').textContent = '';
    reply.dataset.state = 'idle';
    reply.querySelector('p').textContent = words.draft;
    reply.querySelector('p + p').textContent = '';
    why.textContent = '';
    one('[data-fine]').textContent = words.needs;
  },
  async perform(run) {
    const cited = boxes.filter((box) => box.checked);
    const verdicts = cited.map((box) => box.dataset.verdict);
    result = { ...score(verdicts), verdicts };
    const { value, raw, earned, answers } = result;
    sim.sending();
    reply.dataset.state = 'checking';
    if (cited.length) {
      packet.style.transform = place(at(row(cited[0]).querySelector('.port')));
      label(packet, '…');
      await run.move(packet, [{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
      const terms = [];
      for (const box of cited) await judge(run, box, terms);
    } else await run.wait(500);

    // The total goes to the meter. It either reaches the limit or stops short of it.
    const shown = value.toFixed(2);
    await run.move(packet, [{ transform: packet.style.transform || place(at(sum)) }, { transform: place(at(one('.meter'))) }], { duration: 420, easing: ease.go });
    await run.move(packet, [{ opacity: packet.style.opacity || 0 }, { opacity: 0 }], { duration: 120 });
    sum.textContent = verdicts.length ? `${sign(earned)} ÷ ${verdicts.length} = ${shown}` : shown;
    meter.classList.toggle('ok', answers);
    await run.move(meter, [{ transform: 'scaleX(0)' }, { transform: `scaleX(${value})` }], { duration: 750, easing: ease.out });
    if (calm.matches) await run.wait(300);
    if (raw < 0) one('[data-fine]').textContent = words.floor;
    else if (verdicts.length === 1 && value >= LIMIT) one('[data-fine]').textContent = words.cap;

    gate.className = `verdict ${answers ? 'ok' : 'stop'} fresh`;
    gate.querySelector('b').textContent = answers ? words.yes : words.no;
    gate.querySelector('em').textContent = answers ? words.yesDo : words.noDo;
    if (!answers) await rebound(run, gate, { x: 0, y: 0 }, false);
    await run.wait(420);

    reply.dataset.state = answers ? 'ok' : 'stop';
    const [line, sources] = reply.querySelectorAll('p');
    const text = answers ? words.answer : words.refuse;
    line.textContent = text;
    if (answers && !calm.matches) {
      // An answer is written word by word; a refusal comes at once.
      line.replaceChildren(...text.split(' ').flatMap((word, i) => {
        const span = document.createElement('span');
        span.textContent = word;
        span.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: i * 55, fill: 'backwards' });
        return [span, ' '];
      }));
      await run.wait(text.split(' ').length * 55 + 150);
    }
    sources.textContent = answers ? words[confidence(value)] + words.sep + words.sources + verdicts.length : '';
    why.textContent = reason(verdicts, answers);
  },
  say: () => `${result.answers ? words.yes : words.no}. ${result.value.toFixed(2)}. ${reason(result.verdicts, result.answers)}`,
});

if (sim.params.has('cite')) {
  boxes.forEach((box) => { box.checked = sim.params.get('cite').includes(box.value); });
  sim.reset();
}
// A new choice clears the old result, so a score never stands beside passages it was not made from.
root.addEventListener('change', ({ target }) => {
  if (target.name !== 'cite') return;
  sim.remember('cite', boxes.filter((box) => box.checked).map((box) => box.value).join(''));
  sim.reset();
});
