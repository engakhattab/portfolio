// What every live example shares: the action button, the timer, Replay, the scenario switch,
// the address of each scenario, and runs that a newer click can always replace.
import { calm, ease, play } from './motion.js';

const REPLACED = Symbol('replaced by a newer run');
export const rtl = document.documentElement.dir === 'rtl';
export const pause = (ms) => new Promise((done) => { setTimeout(done, ms); });

// rest() puts the example back to its start. perform(run) plays it. say() describes the result.
// words holds the button texts: action, sent and again. input is the address part it owns.
export function createSim(root, { words, rest, perform, say, onChoose, watch, param = 'case' }) {
  const one = (selector) => root.querySelector(selector);
  const action = one('[data-action]');
  const replay = one('[data-replay]');
  const clock = one('[data-clock]');
  const thumb = one('.thumb');
  const modes = [...root.querySelectorAll('.modes button')];
  const isPressed = (mode) => mode.getAttribute('aria-pressed') === 'true';
  const params = new URLSearchParams(location.search);
  let current = 0;
  let started = 0;

  const runFor = (id) => {
    const check = () => { if (id !== current) throw REPLACED; };
    return {
      async wait(ms) { await pause(ms); check(); },
      async move(element, frames, options) {
        try { await play(element, frames, options); } catch { throw REPLACED; }
        check();
      },
      // Lets several things happen at once without an error when a newer run replaces them.
      aside(promise) { promise.catch(() => {}); return promise; },
      elapsed: () => ((performance.now() - started) / 1000).toFixed(1),
    };
  };

  function reset() {
    current += 1;
    root.getAnimations({ subtree: true }).forEach((animation) => {
      if (!(animation instanceof CSSTransition)) animation.cancel();
    });
    root.classList.remove('ran', 'done');
    clock.textContent = '0.0';
    action.textContent = words.action;
    action.setAttribute('aria-disabled', 'false');
    replay.disabled = true;
    rest();
    return current;
  }

  async function start() {
    const id = reset();
    started = performance.now();
    root.classList.add('ran');
    action.setAttribute('aria-disabled', 'true');
    replay.disabled = false;
    const tick = () => {
      if (id !== current || root.classList.contains('done')) return;
      clock.textContent = ((performance.now() - started) / 1000).toFixed(1);
      requestAnimationFrame(tick);
    };
    tick();
    try {
      await perform(runFor(id));
    } catch (reason) {
      if (reason === REPLACED) return;
      throw reason;
    }
    root.classList.add('done');
    action.textContent = words.again;
    action.setAttribute('aria-disabled', 'false');
    one('[data-said]').textContent = say();
  }

  function remember(name, value) {
    const params = new URLSearchParams(location.search);
    params.set(name, value);
    history.replaceState(null, '', `?${params}${location.hash}`);
  }

  function slide() {
    if (!thumb) return;
    const mode = modes.find(isPressed);
    thumb.style.setProperty('--x', `${mode.offsetLeft}px`);
    thumb.style.setProperty('--w', `${mode.offsetWidth}px`);
  }
  function choose(id) {
    modes.forEach((mode) => mode.setAttribute('aria-pressed', String(mode.dataset.case === id)));
    onChoose(id);
    slide();
  }

  if (modes.length) {
    const wanted = modes.find((mode) => mode.dataset.case === params.get(param)) ?? modes.find(isPressed);
    modes.forEach((mode) => mode.addEventListener('click', () => {
      choose(mode.dataset.case);
      remember(param, mode.dataset.case);
      start();
    }));
    choose(wanted.dataset.case);
    document.fonts.ready.then(slide);
  }
  action.addEventListener('click', () => { if (action.getAttribute('aria-disabled') !== 'true') start(); });
  replay.addEventListener('click', start);

  // Places change with the width, so a resize during a run puts everything back to rest.
  let width = watch.clientWidth;
  new ResizeObserver(() => {
    if (watch.clientWidth === width) return;
    width = watch.clientWidth;
    slide();
    if (root.classList.contains('ran') && !root.classList.contains('done')) reset();
  }).observe(watch);

  reset();
  return { reset, start, remember, params, sending: () => { action.textContent = words.sent; } };
}

// Places are measured, not written down, so one script serves both directions and every layout.
export const middle = (element) => {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};
export const place = ({ x, y }) => `translate(${x}px,${y}px)`;

// A packet's text changes with a small pop.
export function label(packet, text) {
  packet.textContent = text;
  if (!calm.matches) packet.animate([{ scale: 1 }, { scale: 1.3 }, { scale: 1 }], { duration: 280, easing: ease.out });
}

// Stopped: it hits the gate and rebounds along the way it came.
export function rebound(run, packet, { x, y }, down) {
  const back = (n) => place(down ? { x, y: y - n } : { x: x + (rtl ? n : -n), y });
  return run.move(packet, [0, 16, -5, 8, 0].map((n) => ({ transform: back(n) })), { duration: 420, easing: ease.out });
}

// The result lands on a screen like a stamp. tone colours the screen's edge.
const show = (screen, view) => screen.querySelectorAll('[data-view]').forEach((one) => one.classList.toggle('on', one.dataset.view === view));
export function land(screen, result, tone = '') {
  screen.dataset.result = result;
  screen.dataset.tone = tone;
  show(screen, result);
  screen.querySelector(`[data-view=${result}] .stamp`)?.classList.add('fresh');
  screen.classList.add('fresh');
}
export function clearScreen(screen) {
  screen.dataset.result = 'idle';
  screen.dataset.tone = '';
  show(screen, 'idle');
  screen.classList.remove('fresh');
  screen.querySelectorAll('.fresh').forEach((stamp) => stamp.classList.remove('fresh'));
}
