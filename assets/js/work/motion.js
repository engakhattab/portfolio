// Small motion helpers on top of the browser's own animation engine.
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const ease = { out: 'cubic-bezier(.22,1,.36,1)', go: 'cubic-bezier(.5,0,.2,1)', land: 'cubic-bezier(.34,1.56,.64,1)' };

// Plays, then leaves the element where the last frame put it. With reduced motion it lands there at once.
export async function play(element, frames, options) {
  if (!calm.matches) await element.animate(frames, { fill: 'backwards', ...options }).finished;
  for (const [name, value] of Object.entries(frames.at(-1))) {
    if (name !== 'offset' && name !== 'easing') element.style[name] = value;
  }
}

// Calls back once, the first time each element is properly on screen.
export function onArrive(elements, callback, margin = '0px 0px -12% 0px') {
  const watcher = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      watcher.unobserve(target);
      callback(target);
    }
  }, { rootMargin: margin });
  elements.forEach((element) => watcher.observe(element));
}
