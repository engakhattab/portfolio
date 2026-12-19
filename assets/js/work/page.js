// Shared by every project page: theme, header state and sections that arrive once.
import { calm, onArrive } from './motion.js';

const root = document.documentElement;
const toggle = document.querySelector('#theme-toggle');

toggle.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  const apply = () => { root.dataset.theme = next; };
  try { localStorage.setItem('theme', next); } catch { /* private mode */ }
  if (!document.startViewTransition || calm.matches) { apply(); return; }
  const box = toggle.getBoundingClientRect();
  root.style.setProperty('--vx', `${box.left + box.width / 2}px`);
  root.style.setProperty('--vy', `${box.top + box.height / 2}px`);
  root.classList.add('theme-wipe');
  const clear = () => root.classList.remove('theme-wipe');
  document.startViewTransition(apply).finished.then(clear, clear);
});

const nav = document.querySelector('#nav');
const edge = () => nav.classList.toggle('scrolled', scrollY > 20);
addEventListener('scroll', edge, { passive: true });
edge();

// On phones the project list scrolls sideways, so bring the current one into view.
const here = document.querySelector('.work-nav [aria-current]');
here.parentElement.scrollLeft = here.offsetLeft - (here.parentElement.clientWidth - here.offsetWidth) / 2;

onArrive([...document.querySelectorAll('.reveal, .arrive')], (element) => element.classList.add('in'));
