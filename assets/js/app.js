const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');

const planets = {
  earth: {name: 'Tierra', alt: 'La Tierra vista desde el espacio'},
  moon: {name: 'Luna', alt: 'La Luna vista desde el espacio'},
  mars: {name: 'Marte', alt: 'Marte visto desde el espacio'}
};
const planetImage = document.querySelector('#planet-image');
const planetStage = planetImage.closest('.planet-stage');
const planetName = planetStage.querySelector('.planet-name');
const tabs = [...document.querySelectorAll('.planet-tabs [role="tab"]')];
let activePlanet = 'earth';
let planetAnimation;
let planetRequest = 0;

function setParam(name, value) {
  const url = new URL(location.href);
  url.searchParams.set(name, value);
  history.replaceState(history.state, '', url);
}

function selectPlanet(key, { focus = false, updateURL = false, animate = false } = {}) {
  if (!Object.hasOwn(planets, key)) return;
  const tab = document.querySelector('#tab-' + key);
  for (const item of tabs) {
    const selected = item === tab;
    item.setAttribute('aria-selected', selected);
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  }
  if (focus) tab.focus();
  if (updateURL) setParam('destino', key);
  if (key === activePlanet) return;
  const direction = Object.keys(planets).indexOf(key) > Object.keys(planets).indexOf(activePlanet) ? 1 : -1;
  activePlanet = key;
  const request = ++planetRequest;
  const planet = planets[key];
  const picture = new Image();
  picture.src = 'assets/images/' + key + '.webp';
  picture.decode().catch(() => {}).then(() => {
    if (request !== planetRequest) return;
    planetAnimation?.cancel();
    planetImage.src = picture.src;
    planetImage.alt = planet.alt;
    planetStage.dataset.destination = key;
    planetName.textContent = planet.name;
    if (!animate || motionPreference.matches || !planetImage.animate) return;
    planetAnimation = planetImage.animate([
      { opacity: .55, transform: 'translateX(' + direction * 16 + 'px) rotate(' + direction * 6 + 'deg) scale(.96)' },
      { opacity: 1, transform: 'none' }
    ], { duration: 230, easing: 'cubic-bezier(.2,.85,.25,1)' });
  });
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', event => selectPlanet(tab.id.slice(4), { updateURL: true, animate: event.detail > 0 }));
  tab.addEventListener('keydown', event => {
    const indices = { ArrowLeft: (index - 1 + tabs.length) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 };
    if (!Object.hasOwn(indices, event.key)) return;
    event.preventDefault();
    selectPlanet(tabs[indices[event.key]].id.slice(4), { focus: true, updateURL: true });
  });
});
selectPlanet(new URLSearchParams(location.search).get('destino') || 'earth');

// Profiles contain only supplied identities and contributions. Empty data keeps the collective credits.
function safeURL(value) {
  if(!value) return null;
  try { const url = new URL(value, location.href); return ['https:','http:'].includes(url.protocol)?url.href:null; } catch { return null; }
}
function el(tag,className,text) {
  const node=document.createElement(tag);if(className)node.className=className;if(text)node.textContent=text;return node;
}
async function renderTeam() {
  try {
    const response=await fetch('data/equipo.json'); if(!response.ok)return;
    const data=await response.json(); const people=[data.director,...(data.estudiantes||[])].filter(person=>person?.nombre);
    if(!people.length)return;
    const grid=document.querySelector('#people-grid');
    for(const person of people) {
      const card=el('article','person crew-card');
      const avatar=el('div','person-avatar');
      const photo=safeURL(person.foto);
      if(photo){const img=el('img');img.src=photo;img.alt=`Retrato de ${person.nombre}`;img.loading='lazy';img.width=58;img.height=58;avatar.append(img);}
      else {avatar.textContent=person.nombre.split(/\s+/).filter(Boolean).slice(0,2).map(part=>part[0]).join('');avatar.setAttribute('aria-hidden','true');}
      card.append(avatar,el('h3',null,person.nombre),el('p','person-role',person.rol),el('p',null,person.aporte));
      const links=el('div','person-links');
      for(const [key,label] of [['linkedin','LinkedIn'],['portafolio','Portafolio'],['github','GitHub']]) {
        const url=safeURL(person[key]);if(!url)continue;
        const link=el('a',null,label);link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label',`${label} de ${person.nombre}`);links.append(link);
      }
      if(links.childElementCount)card.append(links);grid.append(card);
    }
    document.querySelector('#team-intro').hidden=true;grid.hidden=false;document.querySelector('#equipo').classList.add('has-people');
  } catch(error) {console.warn('No fue posible cargar los perfiles del equipo.',error);}
}
renderTeam();

const header = document.querySelector('.nav');
const menuToggle = header.querySelector('.nav__toggle');
const navLinks = [...header.querySelectorAll('.nav__link')];
const menuDestinations = [...navLinks, header.querySelector('.nav-gameplay')];
const mobileMenu = matchMedia('(max-width: 850px)');
header.classList.add('is-enhanced');

function setMenu(open, restoreFocus = false) {
  header.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', open);
  menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  if (open) navLinks[0]?.focus();
  if (restoreFocus) menuToggle.focus();
}

menuToggle.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));
mobileMenu.addEventListener('change', () => setMenu(false));
header.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('is-open')) setMenu(false, true);
});
document.addEventListener('pointerdown', event => {
  if (!header.contains(event.target)) setMenu(false);
});
for (const link of menuDestinations) {
  link.addEventListener('click', () => {
    if (!header.classList.contains('is-open')) return;
    setMenu(false);
    const heading = document.querySelector(link.hash + ' h2, ' + link.hash + ' h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  });
}

const navObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    for (const link of navLinks) {
      if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
}, { rootMargin: '-15% 0px -55% 0px' });
document.querySelectorAll('main > section[id]').forEach(section => navObserver.observe(section));

const backdrop = document.querySelector('.gameplay-background');
let sceneVisible = false;

function updateBackdrop() {
  if (!sceneVisible || document.hidden || motionPreference.matches) {
    backdrop.pause();
    return;
  }
  if (!backdrop.hasAttribute('src')) backdrop.src = backdrop.dataset.src;
  backdrop.play().catch(() => {});
}

new IntersectionObserver(([entry]) => {
  sceneVisible = entry.isIntersecting;
  updateBackdrop();
}, { threshold: .12 }).observe(document.querySelector('.gameplay-scene'));
motionPreference.addEventListener('change', updateBackdrop);
document.addEventListener('visibilitychange', updateBackdrop);

const space = document.querySelector('.space-hero');
const starfield = space.querySelector('.starfield');
const stars = starfield.getContext('2d');
const orbit = space.querySelector('.orbit-art');
const finePointer = matchMedia('(pointer: fine)');
let pointerX = 0;
let pointerY = 0;
let frame = 0;

function drawSpace() {
  frame = 0;
  orbit.style.setProperty('--drift-x', -pointerX * .042 + 'px');
  orbit.style.setProperty('--drift-y', -pointerY * .042 + 'px');
  if (!stars) return;
  const width = starfield.clientWidth;
  const height = starfield.clientHeight;
  const scale = Math.min(devicePixelRatio || 1, 2);
  if (starfield.width !== Math.floor(width * scale) || starfield.height !== Math.floor(height * scale)) {
    starfield.width = Math.floor(width * scale);
    starfield.height = Math.floor(height * scale);
  }
  stars.setTransform(scale, 0, 0, scale, 0, 0);
  stars.clearRect(0, 0, width, height);
  for (let i = 1; i <= 120; i++) {
    const depth = (i % 5 + 1) / 5;
    const x = ((i * .61803398875) % 1) * width + pointerX * depth * .045;
    const y = ((i * .41421356237) % 1) * height + pointerY * depth * .045;
    stars.globalAlpha = .22 + depth * .46;
    stars.fillStyle = i % 7 === 0 ? '#f4ed73' : '#e8dbff';
    stars.beginPath();
    stars.arc(x, y, .45 + depth * .85, 0, 2 * Math.PI);
    stars.fill();
  }
}
function queueSpace() {
  if (!frame) frame = requestAnimationFrame(drawSpace);
}
new ResizeObserver(queueSpace).observe(space);

space.addEventListener('pointermove', event => {
  if (!finePointer.matches || event.pointerType !== 'mouse' || motionPreference.matches) return;
  const bounds = space.getBoundingClientRect();
  pointerX = event.clientX - bounds.left - bounds.width / 2;
  pointerY = event.clientY - bounds.top - bounds.height / 2;
  queueSpace();
});

function resetSpacePointer() {
  pointerX = 0;
  pointerY = 0;
  queueSpace();
}

space.addEventListener('pointerleave', resetSpacePointer);
finePointer.addEventListener('change', resetSpacePointer);
motionPreference.addEventListener('change', resetSpacePointer);

const teamStack = document.querySelector('#team-intro');
const teamCards = [...teamStack.querySelectorAll('.crew-card')];
const mobileStack = matchMedia('(max-width: 600px) and (prefers-reduced-motion: no-preference)');
let stackFrame = 0;

function updateTeamStack() {
  stackFrame = 0;
  const enabled = mobileStack.matches;
  const viewportHeight = document.documentElement.clientHeight;
  const stackBounds = teamStack.getBoundingClientRect();
  const travel = Math.max(1, stackBounds.height - viewportHeight + 78);
  const progress = Math.min(1, Math.max(0, (78 - stackBounds.top) / travel));
  const heights = enabled ? teamCards.map(card => card.offsetHeight) : [];

  teamCards.forEach((card, index) => {
    const offset = 78 + Math.min(index, 5) * 8;
    const top = Math.min(offset, viewportHeight - heights[index] - 12);
    card.style.setProperty('--stack-top', enabled ? top + 'px' : '');
    const start = index / teamCards.length;
    const phase = Math.max(0, (progress - start) / (1 - start));
    const depth = Math.min(teamCards.length - 1 - index, 5) * .018;
    card.style.transform = enabled ? 'scale(' + (1 - depth * phase) + ')' : '';
  });
}

function queueTeamStack() {
  if (!stackFrame) stackFrame = requestAnimationFrame(updateTeamStack);
}

window.addEventListener('scroll', () => {
  if (mobileStack.matches) queueTeamStack();
}, { passive: true });
window.addEventListener('resize', queueTeamStack);
mobileStack.addEventListener('change', queueTeamStack);
const stackResize = new ResizeObserver(queueTeamStack);
teamCards.forEach(card => stackResize.observe(card));
queueTeamStack();
