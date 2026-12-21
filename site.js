const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
function updateNav() {
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atEnd ? sections.at(-1) :
    sections.filter(section => section.getBoundingClientRect().top <= innerHeight * .33).at(-1) || sections[0];
  links.forEach(link => {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateNav, {passive: true});
window.addEventListener('resize', updateNav);
updateNav();

const filters = document.querySelectorAll('[data-filter]');
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
  document.querySelectorAll('[data-campus]').forEach(person => {
    person.hidden = button.dataset.filter !== 'all' && person.dataset.campus !== button.dataset.filter;
  });
  document.querySelectorAll('#people .people').forEach(group => {
    group.hidden = !group.querySelector('[data-campus]:not([hidden])');
  });
}));

const gallery = document.getElementById('gallery');
document.querySelectorAll('[data-gallery]').forEach(button => button.addEventListener('click', () => {
  showSlide(Number(button.dataset.gallery));
  gallery.showModal();
}));
const slides = [...gallery.querySelectorAll('figure')];
let index = 0;
function showSlide(n) {
  index = (n + slides.length) % slides.length;
  slides.forEach((slide, i) => { slide.hidden = i !== index; });
  const source = gallery.querySelector('.controls a');
  if (!source.dataset.original) source.dataset.original = source.getAttribute('href');
  const screenshot = slides[index].classList.contains('screen-shot');
  source.href = screenshot ? slides[index].querySelector('img, iframe').src : source.dataset.original;
  source.textContent = screenshot ? 'Open full size' : 'University of Auckland';
  source.target = screenshot ? '_blank' : '_self';
  source.rel = 'noopener';
  gallery.scrollTop = 0;
  gallery.querySelector('output').textContent = (index + 1) + ' / ' + slides.length;
}
gallery.querySelector('.prev').onclick = () => showSlide(index - 1);
gallery.querySelector('.next').onclick = () => showSlide(index + 1);
gallery.querySelector('.close').onclick = () => gallery.close();
gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showSlide(index - 1);
  if (event.key === 'ArrowRight') showSlide(index + 1);
});
gallery.addEventListener('click', event => { if (event.target === gallery) gallery.close(); });

// All citations remain visible without JavaScript.
const library = document.querySelector('#publication-list');
const publications = [...library.querySelectorAll('a')];
const searchPapers = document.querySelector('#paper-search');
const paperYear = document.querySelector('#paper-year');
const paperCount = document.querySelector('#paper-count');
const showPapers = document.querySelector('#show-papers');
const resetPapers = document.querySelector('#clear-papers');
const previewSize = 6;
const normalise = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const citations = publications.map(link => ({
  link,
  text: normalise(link.textContent),
  year: link.querySelector('span').textContent
}));

function listPapers(expanded = false) {
  const terms = normalise(searchPapers.value).split(' ');
  const matches = citations.filter(item =>
    (!paperYear.value || item.year === paperYear.value) &&
    terms.every(term => item.text.includes(term))
  );
  const filtered = Boolean(searchPapers.value.trim() || paperYear.value);
  const visible = expanded || filtered ? matches : matches.slice(0, previewSize);
  citations.forEach(item => { item.link.hidden = !visible.includes(item); });
  paperCount.textContent = !visible.length ? 'No matching publications' :
    visible.length === publications.length ? publications.length + ' publications' :
    visible.length + ' of ' + publications.length + ' publications';
  resetPapers.hidden = !filtered;
  showPapers.hidden = filtered || matches.length <= previewSize;
  showPapers.textContent = expanded ? 'Show fewer publications' : 'Show all ' + publications.length + ' publications';
  showPapers.setAttribute('aria-expanded', String(expanded));
  updateNav();
}
searchPapers.addEventListener('input', () => listPapers());
paperYear.addEventListener('change', () => listPapers());
resetPapers.addEventListener('click', () => {
  searchPapers.value = '';
  paperYear.value = '';
  listPapers();
  searchPapers.focus();
});
showPapers.addEventListener('click', () => {
  const expand = showPapers.getAttribute('aria-expanded') !== 'true';
  listPapers(expand);
  if (expand) publications[previewSize].focus({preventScroll: true});
  else {
    document.querySelector('#publications').scrollIntoView();
    searchPapers.focus({preventScroll: true});
  }
});
document.querySelector('.paper-tools').hidden = false;
listPapers();
