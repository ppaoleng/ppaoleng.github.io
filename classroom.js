(() => {
  'use strict';
  const area = document.getElementById('classroom');
  const cards = [...area.querySelectorAll('.course')];

  // Links shared from the earlier version (index.html#course-x) now open the course page
  function openFromLink() {
    const card = cards.find(c => '#' + c.id === location.hash);
    if (card) location.replace(card.querySelector('h3 a').getAttribute('href'));
  }
  openFromLink();
  addEventListener('hashchange', openFromLink);

  const groups = [...area.querySelectorAll('.groups button')];
  const keyword = document.getElementById('find');
  const count = area.querySelector('.count');
  const empty = area.querySelector('.empty');
  const menu = document.querySelector('.class-nav');
  const clean = s => s.normalize('NFC').toLowerCase().replace(/[\s.&–-]+/g, '');
  const terms = cards.map(card => clean(card.querySelector('h3').textContent + ' ' +
    card.querySelector('[lang=en]').textContent + ' ' + card.dataset.key + ' ' + card.querySelector('.cover span').textContent));
  let current = 'all';

  cards.forEach(card => {
    const peek = document.createElement('b');
    peek.className = 'peek';
    peek.textContent = card.querySelector('.intro strong').textContent;
    card.querySelector('.cover').append(peek);
  });

  function filter() {
    const query = clean(keyword.value);
    let n = 0;
    cards.forEach((card, i) => {
      card.hidden = !(current === 'all' || card.dataset.group === current) || !terms[i].includes(query);
      if (!card.hidden) n++;
    });
    count.textContent = n === cards.length ? n + ' รายวิชา' : n + ' จาก ' + cards.length + ' รายวิชา';
    empty.hidden = n !== 0;
  }
  function setGroup(value) {
    current = value;
    groups.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.group === current)));
    filter();
  }
  groups.forEach(btn => btn.addEventListener('click', () => setGroup(btn.dataset.group)));
  keyword.addEventListener('input', filter);
  empty.querySelector('button').addEventListener('click', () => {
    keyword.value = '';
    setGroup('all');
    keyword.focus();
  });
  area.classList.add('ready');
  filter();

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) menu.setAttribute('aria-current', 'location');
      else menu.removeAttribute('aria-current');
    }, {rootMargin: '-16% 0px -50% 0px'});
    observer.observe(area);
  }
})();
