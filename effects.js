(() => {
  'use strict';
  const root = document.documentElement;
  const header = document.querySelector('header.top');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Colour look, remembered across pages
  const switcher = document.querySelector('.palette');
  function paint() {
    const next = root.dataset.look === 'navy' ? 'โทนสว่าง' : 'โทนน้ำเงิน';
    switcher.querySelector('span').textContent = next;
    switcher.setAttribute('aria-label', 'เปลี่ยนเป็น' + next);
    switcher.title = 'เปลี่ยนเป็น' + next;
  }
  if (switcher) {
    switcher.addEventListener('click', () => {
      root.dataset.look = root.dataset.look === 'navy' ? 'paper' : 'navy';
      try { localStorage.setItem('prp-look', root.dataset.look); } catch {}
      paint();
    });
    paint();
  }

  // Reading progress, header shadow, back to top
  const progress = document.createElement('div');
  progress.className = 'progress';
  progress.setAttribute('aria-hidden', 'true');
  const toTop = document.createElement('a');
  toTop.href = '#top';
  toTop.className = 'to-top';
  toTop.setAttribute('aria-label', 'กลับขึ้นด้านบน');
  toTop.textContent = '↑';
  document.body.append(progress, toTop);
  function onScroll() {
    const max = root.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
    if (header) header.classList.toggle('scrolled', scrollY > 8);
    toTop.classList.toggle('show', scrollY > 700);
  }
  addEventListener('scroll', onScroll, {passive: true});
  addEventListener('resize', onScroll);
  onScroll();

  // Videos load only when pressed. A plain link remains if scripts are off or the page is a local file.
  document.addEventListener('click', e => {
    const link = e.target.closest('a.yt');
    if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (location.protocol === 'file:') return;
    e.preventDefault();
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + link.dataset.id + '?autoplay=1&rel=0';
    frame.title = link.dataset.title;
    frame.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    link.replaceWith(frame);
    frame.focus();
  });

  // Lesson index follows the reader
  const chips = [...document.querySelectorAll('.lessonbar a')];
  if (chips.length && 'IntersectionObserver' in window) {
    const list = chips[0].closest('ol');
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        chips.forEach(chip => {
          const on = chip.hash === '#' + entry.target.id;
          if (on) {
            chip.setAttribute('aria-current', 'true');
            const item = chip.parentElement;
            list.scrollTo({left: item.offsetLeft - list.clientWidth / 2 + item.clientWidth / 2, behavior: calm ? 'auto' : 'smooth'});
          } else chip.removeAttribute('aria-current');
        });
      });
    }, {rootMargin: '-30% 0px -60% 0px'});
    chips.forEach(chip => {
      const target = document.getElementById(chip.hash.slice(1));
      if (target) spy.observe(target);
    });
  }

  if (calm) return;

  // Scroll reveal, only for content that starts below the screen
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('in');
        reveal.unobserve(el);
        const wait = 700 + parseFloat(el.style.getPropertyValue('--d') || 0) * 1000;
        setTimeout(() => { el.classList.remove('reveal', 'in'); el.style.removeProperty('--d'); }, wait);
      });
    }, {rootMargin: '0px 0px -6% 0px'});
    const selector = '.course, .card, .award, .timeline li, .pubs li, .contact, .facts li, .headline, .block h2, .ep, .tile, .step, .about, .teaser, .pager a, .old-room, .break';
    document.querySelectorAll(selector).forEach(el => {
      if (el.getBoundingClientRect().top <= innerHeight) return;
      const siblings = [...el.parentElement.children];
      el.style.setProperty('--d', (siblings.indexOf(el) % 4) * 0.08 + 's');
      el.classList.add('reveal');
      reveal.observe(el);
    });
  }

  // Ripple on buttons
  document.addEventListener('pointerdown', e => {
    const button = e.target.closest('.btn, .btn-gold, .btn-line, .groups button, .doc');
    if (!button) return;
    const box = button.getBoundingClientRect();
    if (getComputedStyle(button).position === 'static') button.style.position = 'relative';
    button.style.overflow = 'hidden';
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.style.left = e.clientX - box.left + 'px';
    dot.style.top = e.clientY - box.top + 'px';
    button.append(dot);
    setTimeout(() => dot.remove(), 700);
  });

  if (!finePointer) return;

  // Card tilt
  document.querySelectorAll('.course').forEach(card => {
    card.addEventListener('pointermove', e => {
      const box = card.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width;
      const y = (e.clientY - box.top) / box.height;
      card.classList.add('tilting');
      card.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y) * 7).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 9).toFixed(2) + 'deg) translateY(-6px)';
      card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    card.addEventListener('pointerleave', () => {
      card.classList.remove('tilting');
      card.style.transform = '';
    });
  });

  // Soft light that follows the pointer on the dark hero
  document.querySelectorAll('.hero, .course-hero').forEach(hero => {
    hero.addEventListener('pointermove', e => {
      const box = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (e.clientX - box.left) + 'px');
      hero.style.setProperty('--my', (e.clientY - box.top) + 'px');
    });
  });
})();
