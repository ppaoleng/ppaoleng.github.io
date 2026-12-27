/* library.js: คลังวิดีโอและเอกสาร สร้างจาก hub-index.js ซึ่งดึงมาจากหน้าวิชาทั้ง 8 หน้า */
(() => {
  'use strict';
  const {L, norm, make, match, ROOT} = window.PRP;
  const bar = document.getElementById('lbar'), box = bar.querySelector('input'), sel = bar.querySelector('select'), num = bar.querySelector('.n');
  const vs = document.getElementById('vids'), ds = document.getElementById('docs'), none = document.getElementById('lnone'), fail = document.getElementById('lfail');
  let data = [], kind = 'all', limit = 24;
  const more = document.getElementById('more');
  function video(x) {
    const pic = make('a', {className: 'pic', href: 'https://youtu.be/' + x.id, target: '_blank', rel: 'noopener'}, make('img', {src: `https://i.ytimg.com/vi/${x.id}/mqdefault.jpg`, alt: '', loading: 'lazy', width: 320, height: 180}));
    pic.setAttribute('aria-label', L('เล่นวิดีโอ: ', 'Play video: ') + x.th);
    pic.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || location.protocol === 'file:') return;
      e.preventDefault();
      const f = make('iframe', {src: `https://www.youtube-nocookie.com/embed/${x.id}?autoplay=1&rel=0`, title: x.th, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', referrerPolicy: 'strict-origin-when-cross-origin'});
      pic.replaceWith(f); f.focus();
    };
    return make('div', {className: 'v'}, pic, make('a', {className: 'c', href: ROOT + x.u}, x.th), make('small', {}, L(x.s, x.se)));
  }
  function draw() {
    const q = norm(box.value), c = sel.value;
    const ok = data.filter(x => (c === 'all' || x.c === c) && (!q || match(q, x.h)));
    const v = kind === 'doc' ? [] : ok.filter(x => x.t === 'video'), d = kind === 'video' ? [] : ok.filter(x => x.t === 'doc');
    vs.replaceChildren(...v.slice(0, limit).map(video));
    ds.replaceChildren(...d.map(x => make('li', {}, make('a', {href: x.u, target: '_blank', rel: 'noopener'}, L(x.th, x.en || x.th), make('small', {}, L(x.s, x.se))))));
    vs.parentElement.hidden = !v.length; ds.parentElement.hidden = !d.length; none.hidden = v.length + d.length > 0;
    more.hidden = v.length <= limit; more.textContent = L(`ดูวิดีโออีก ${v.length - limit} รายการ`, `Show ${v.length - limit} more videos`);
    num.textContent = L(`${v.length} วิดีโอ ${d.length} เอกสาร`, `${v.length} videos, ${d.length} documents`);
  }
  more.onclick = () => { limit = 999; draw(); };
  const kinds = bar.querySelectorAll('button');
  kinds.forEach(b => b.onclick = () => { kind = b.value; kinds.forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  box.addEventListener('input', draw); sel.addEventListener('input', draw);
  window.PRP.index().then(a => {
    data = a.filter(x => x.t === 'video' || x.t === 'doc').map(x => ({...x, h: norm([x.th, x.en, x.s, x.se].join(' '))}));
    const p = new URLSearchParams(location.search); if (p.get('course') && [...sel.options].some(o => o.value === p.get('course'))) sel.value = p.get('course');
    window.PRP.onLang.push(draw); draw();
  }).catch(() => { fail.hidden = false; });
})();
