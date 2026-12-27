/* posters.js: โปสเตอร์ใช้ข้อมูลและรูปชุดเดียวกับ /coop/ (แก้ที่ /coop/data.js ที่เดียว สองหน้าเปลี่ยนตาม) */
(() => {
  'use strict';
  const {L, norm, make, match} = window.PRP, SRC = '/coop/';
  const grid = document.getElementById('posters'), bar = document.getElementById('pbar'), box = bar.querySelector('input'), num = bar.querySelector('.n');
  const none = document.getElementById('pnone'), fail = document.getElementById('pfail');
  let all = [], shown = [], year = 'all', view, at = 0;
  const yr = p => L('ปีการศึกษา ' + p.coop, 'Academic year ' + (p.coop - 543));

  function draw() {
    const q = norm(box.value);
    shown = all.filter(p => (year === 'all' || String(p.coop) === year) && (!q || match(q, p.h)));
    grid.textContent = '';
    shown.forEach((p, i) => {
      const img = make('img', {src: SRC + p.thumb, alt: '', loading: i < 8 ? 'eager' : 'lazy', decoding: 'async'});
      const b = make('button', {type: 'button', className: 'pc'}, make('span', {className: 'im'}, img), make('b', {}, p.title), make('span', {className: 'nm'}, p.name + ' · ' + yr(p)));
      b.onclick = () => open(i);
      grid.append(b);
    });
    num.textContent = L(`${shown.length} โปสเตอร์`, `${shown.length} posters`);
    none.hidden = shown.length > 0;
  }
  function build() {
    view = make('dialog', {className: 'hb-dlg vw'});
    view.innerHTML = '<div class="grid"><div class="im"><img alt=""></div><div class="side"><h2></h2><p></p><div class="ctl"><button type="button" data-a="prev"></button><button type="button" data-a="next"></button><button type="button" data-a="zoom"></button><a target="_blank" rel="noopener"></a><button type="button" data-a="close"></button></div><p class="pos" role="status"></p></div></div>';
    document.body.append(view);
    const im = view.querySelector('.im');
    const act = a => { if (a === 'close') view.close(); else if (a === 'zoom') { im.classList.toggle('z'); label(); } else { at = (at + (a === 'next' ? 1 : -1) + shown.length) % shown.length; paint(); } };
    view.addEventListener('click', e => { const b = e.target.closest('button'); if (b) act(b.dataset.a); else if (e.target.tagName === 'IMG') act('zoom'); });
    view.addEventListener('keydown', e => { if (e.key === 'ArrowRight') act('next'); if (e.key === 'ArrowLeft') act('prev'); });
    let x = null;
    im.addEventListener('touchstart', e => x = e.touches.length === 1 && !im.classList.contains('z') ? e.touches[0].clientX : null, {passive: true});
    im.addEventListener('touchend', e => { if (x === null) return; const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 60) act(d < 0 ? 'next' : 'prev'); x = null; }, {passive: true});
    view.addEventListener('close', () => { document.documentElement.style.overflow = ''; grid.children[at]?.focus(); });
  }
  function label() {
    const [p, n, z, c] = view.querySelectorAll('button');
    p.textContent = L('← ก่อนหน้า', '← Previous'); n.textContent = L('ถัดไป →', 'Next →'); c.textContent = L('ปิด', 'Close');
    z.textContent = view.querySelector('.im').classList.contains('z') ? L('พอดีจอ', 'Fit screen') : L('ขยาย', 'Zoom in');
    view.querySelector('a').textContent = L('เปิดภาพเต็ม', 'Open full image');
  }
  function paint() {
    const p = shown[at], im = view.querySelector('.im');
    im.classList.remove('z'); im.scrollTo(0, 0);
    const i = im.querySelector('img'); i.src = SRC + p.img; i.alt = L('โปสเตอร์: ', 'Poster: ') + p.title;
    view.querySelector('h2').textContent = p.title;
    view.querySelector('p').textContent = p.name + ' · ' + yr(p);
    view.querySelector('a').href = SRC + p.img;
    view.querySelector('.pos').textContent = `${at + 1} / ${shown.length}`;
    label();
  }
  function open(i) { if (!view) build(); at = i; paint(); view.showModal(); document.documentElement.style.overflow = 'hidden'; }

  const s = make('script', {src: SRC + 'data.js'});
  s.onerror = () => { fail.hidden = false; bar.hidden = true; };
  s.onload = () => {
    all = (window.POSTERS || []).map(p => ({...p, h: norm([p.title, p.name, p.id, p.coop].join(' '))}));
    if (!all.length) return s.onerror();
    const mk = (v, th, en) => { const b = make('button', {type: 'button', value: v}); b.append(make('span', {className: 'lt'}, th), make('span', {className: 'le'}, en)); b.setAttribute('aria-pressed', v === 'all'); b.onclick = () => { year = v; bar.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }; return b; };
    const ys = [...new Set(all.map(p => p.coop))].sort((a, b) => b - a);
    num.before(mk('all', 'ทุกปี', 'All years'), ...ys.map(y => mk(String(y), `ปี ${y} (${all.filter(p => p.coop === y).length})`, `${y - 543} (${all.filter(p => p.coop === y).length})`)));
    box.value = new URLSearchParams(location.search).get('q') || '';
    box.addEventListener('input', draw); window.PRP.onLang.push(() => { draw(); if (view?.open) paint(); }); draw();
  };
  document.head.append(s);
})();
