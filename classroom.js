(() => {
  'use strict';
  const area = document.getElementById('classroom');
  const cards = [...area.querySelectorAll('.course')];
  const groups = [...area.querySelectorAll('.groups button')];
  const keyword = document.getElementById('find');
  const count = area.querySelector('.count');
  const empty = area.querySelector('.empty');
  const info = document.getElementById('info');
  const copy = info.querySelector('.copy');
  const share = document.getElementById('share-url');
  const menu = document.querySelector('.class-nav');
  const clean = s => s.normalize('NFC').toLowerCase().replace(/[\s.&–-]+/g, '');
  const terms = cards.map(card => clean(card.querySelector('h3').textContent+' '+
    card.querySelector('[lang=en]').textContent+' '+card.dataset.key+' '+card.querySelector('.cover').textContent));
  let current = 'all', selected = null;
  if (!info.showModal) return;

  function filter() {
    const query = clean(keyword.value);
    let n = 0;
    cards.forEach((card,i) => {
      card.hidden = !(current === 'all' || card.dataset.group === current) || !terms[i].includes(query);
      if (!card.hidden) n++;
    });
    count.textContent = n === cards.length ? n+' รายวิชา' : n+' จาก '+cards.length+' รายวิชา';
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
  function show(card) {
    selected = card;
    info.style.setProperty('--x', card.style.getPropertyValue('--x'));
    info.style.setProperty('--y', card.style.getPropertyValue('--y'));
    info.querySelector('h3').textContent = card.querySelector('h3').textContent;
    info.querySelector('.en').textContent = card.querySelector('[lang=en]').textContent;
    const sample = card.querySelector('.intro').cloneNode(true);
    info.querySelector('#summary').replaceChildren(...sample.childNodes);
    share.hidden = true;
    share.value = location.href.split('#')[0]+'#'+card.id;
    copy.querySelector('span').textContent = 'คัดลอกลิงก์';
    info.querySelector('.copy-result').textContent = '';
    if (!info.open) info.showModal();
    info.scrollTop = 0;
  }
  cards.forEach(card => {
    const a = card.querySelector('a');
    a.setAttribute('aria-haspopup','dialog');
    a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      show(card);
    });
  });
  function openFromLink() {
    const card = cards.find(c => '#'+c.id === location.hash);
    if (!card) {
      if (info.open) info.close();
      return;
    }
    if (card.hidden) {
      keyword.value = '';
      setGroup('all');
    }
    show(card);
  }
  info.addEventListener('click', e => {
    if (e.target.closest('.close,.back')) info.close();
    else if (e.target === info) {
      const r = info.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) info.close();
    }
  });
  info.addEventListener('close', () => {
    if (!selected || info.open) return;
    if (location.hash === '#'+selected.id) {
      try {history.replaceState(null, '', '#classroom');} catch {}
      selected.scrollIntoView({block:'center',behavior:'instant'});
    }
    selected.querySelector('a').focus({preventScroll:true});
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(share.value);
      copy.querySelector('span').textContent = 'คัดลอกแล้ว';
      info.querySelector('.copy-result').textContent = 'คัดลอกลิงก์แล้ว';
    } catch {
      share.hidden = false;
      share.select();
      copy.querySelector('span').textContent = 'เลือกลิงก์ด้านล่าง';
    }
  });
  area.classList.add('ready');
  if(location.protocol === 'file:') copy.hidden = true;
  filter();
  window.addEventListener('hashchange', openFromLink);
  openFromLink();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) menu.setAttribute('aria-current','location');
      else menu.removeAttribute('aria-current');
    }, {rootMargin:'-16% 0px -50% 0px'});
    observer.observe(area);
  }
})();
