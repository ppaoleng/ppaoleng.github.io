/* companies.js: อ่านทะเบียนจาก /coop/companies/ โดยตรง จึงแก้ข้อมูลที่หน้าเดิมที่เดียว
   แสดงเฉพาะช่องที่หน้าเดิมเปิดเผยอยู่แล้ว ไม่แสดงชื่อผู้ติดต่อหรือเบอร์โทร */
(() => {
  'use strict';
  const {L, norm, make, match} = window.PRP, SRC = '/coop/companies/';
  const list = document.getElementById('colist'), ov = document.getElementById('coov'), bar = document.getElementById('cbar'), box = bar.querySelector('input');
  const S = bar.querySelectorAll('select'), sel = S[0], sort = S[S.length - 1], num = bar.querySelector('.n'), none = document.getElementById('cnone'), fail = document.getElementById('cfail');
  const ST = {confirmed: ['ยืนยันแล้ว', 'Confirmed'], pending: ['รอจำนวนรับ', 'Places pending'], unknown: ['รอยืนยัน', 'To be confirmed'], archive: ['ประกาศเดิม', 'Earlier notice']};
  let items = [];
  const tel = s => String(s || '').replace(/0\d[\d\s-]{7,}\d/g, '');
  const seats = c => c.quota === null || c.quota === undefined ? (c.status === 'archive' ? '–' : L('ยังไม่ระบุ', 'Not set')) : L(c.quota + ' คน', c.quota + (c.quota === 1 ? ' place' : ' places'));
  const year = y => L('ปี ' + y, String(y - 543));

  function row(c) {
    const d = make('details'), s = make('summary');
    s.append(make('span', {}, make('b', {}, c.name), make('span', {className: 'wk'}, c.work || '')),
      make('span', {className: 'sv'}, make('span', {className: 'pill ' + c.status}, L(...ST[c.status] || ['–', '–'])), make('i', {}, seats(c))),
      make('span', {className: 'sv'}, make('i', {}, L('อาจารย์ผู้รับผิดชอบ', 'Lecturer')), c.advisor || '–'));
    const dt = make('div', {className: 'dt'});
    const part = (h, body) => dt.append(make('div', {}, make('h3', {}, h), body));
    const ul = a => { const u = make('ul'); a.forEach(x => u.append(make('li', {}, x))); return u; };
    if (c.alias) part(L('ชื่ออื่น', 'Also known as'), make('p', {}, c.alias));
    if (c.history?.length) part(L('ประกาศที่ผ่านมา', 'Earlier notices'), ul(c.history.map(h => year(h.year) + ': ' + (h.name || c.name) + (h.seats ? ' · ' + L('รับ ', 'places: ') + h.seats : ''))));
    if (c.note) part(L('หมายเหตุ', 'Note'), make('p', {}, tel(c.note)));
    if (c.links?.length) part(L('แหล่งข้อมูล', 'Sources'), ul(c.links.filter(l => /^https?:/.test(l[1])).map(l => make('a', {href: l[1], target: '_blank', rel: 'noopener'}, l[0]))));
    if (c.origin) part(L('ที่มา', 'Origin'), make('p', {}, c.origin));
    d.append(s, dt); return d;
  }
  function draw() {
    const q = norm(box.value), v = sel.value;
    let a = items.filter(c => (v === 'all' || (v === 'now' ? c.status !== 'archive' : c.status === v)) && (!q || match(q, c.h)));
    if (sort.value === 'name') a = a.slice().sort((x, y) => x.name.localeCompare(y.name, 'th'));
    if (sort.value === 'seats') a = a.slice().sort((x, y) => (y.quota ?? -1) - (x.quota ?? -1));
    list.textContent = ''; a.forEach(c => { const li = make('li'); li.append(row(c)); list.append(li); });
    num.textContent = L(`${a.length} แห่ง`, `${a.length} companies`); none.hidden = a.length > 0;
  }
  function overview() {
    ov.textContent = '';
    const now = items.filter(c => c.status !== 'archive');
    [...new Set(now.map(c => c.advisor).filter(Boolean))].forEach(n => {
      const mine = now.filter(c => c.advisor === n), sum = mine.reduce((t, c) => t + (c.quota || 0), 0), ul = make('ul');
      mine.forEach(c => ul.append(make('li', {}, make('span', {}, c.name), make('span', {}, seats(c)))));
      ov.append(make('article', {}, make('h3', {}, n), make('p', {className: 'muted'}, L(`${mine.length} แห่ง ระบุจำนวนแล้ว ${sum} คน`, `${mine.length} companies, ${sum} places set`)), ul));
    });
  }
  fetch(SRC, {credentials: 'same-origin'}).then(r => { if (!r.ok) throw r.status; return r.text(); }).then(t => {
    const seed = JSON.parse(new DOMParser().parseFromString(t, 'text/html').getElementById('seed').textContent);
    if (seed.public !== true) throw 'not public';
    items = seed.items.map(c => ({...c, h: norm([c.name, c.alias, c.work, c.advisor, c.co].join(' '))}));
    [box, ...S].forEach(e => e.addEventListener('input', draw));
    const all = () => { overview(); draw(); };
    window.PRP.onLang.push(all); all();
  }).catch(() => { fail.hidden = false; bar.hidden = true; ov.hidden = true; });
})();
