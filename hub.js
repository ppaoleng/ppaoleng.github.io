/* hub.js: ภาษา โหมดสว่าง/มืด เมนูรวม ค้นหาทั้งเว็บ ตัวกรอง และเอฟเฟกต์เลื่อน
   ไม่เก็บข้อมูลผู้ใช้ จำเฉพาะภาษาและโหมดไว้ในเครื่องของผู้เปิด */
(() => {
  'use strict';
  const root = document.documentElement;
  const ROOT = new URL('./', document.currentScript.src).href;
  const V = new URL(document.currentScript.src).search;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const en = () => root.dataset.lang === 'en';
  const L = (th, e) => en() ? e : th;
  const norm = s => (s || '').toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim();
  const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const PRP = window.PRP = {L, en, norm, make, ROOT, onLang: []};

  /* ---------- ภาษา ---------- */
  const saved = new WeakMap();
  const rules = [
    [/^วิชาที่ (\d+)$/, 'Course $1'], [/^(\d+) ตอน$/, '$1 episodes'], [/^(\d+) บท$/, '$1 chapters'], [/^(\d+) สัปดาห์$/, '$1 weeks'],
    [/^(\d+) ปฏิบัติการ$/, '$1 labs'], [/^(\d+) วิดีโอ$/, '$1 videos'], [/^รหัสวิชา (\d+)$/, 'Course code $1'],
    [/^สัปดาห์ (\d+)$/, 'Week $1'], [/^บทที่ (\d+)$/, 'Chapter $1'], [/^ปฏิบัติการ (\d+)$/, 'Lab $1'],
    [/^บทเรียนสัปดาห์ที่ (\d+)$/, 'Lesson, week $1'], [/^เอกสาร EP (\d+)$/, 'Handout EP $1'], [/^เอกสารประกอบ EP (\d+)$/, 'Handout EP $1'],
    [/^เอกสารสัปดาห์ที่ (\d+)$/, 'Handout, week $1'], [/^สไลด์สัปดาห์ที่ (\d+)$/, 'Slides, week $1'], [/^บันทึกการสอน EP (\d+)$/, 'Class recording EP $1'],
    [/^ไฟล์เดิมเปิดไม่ได้ (\d+) รายการ$/, '$1 original file cannot be opened'], [/^เอกสาร (\d+) รายการยังไม่เปิดสาธารณะ$/, '$1 handout(s) not public yet'],
    [/^ปฏิบัติการ ([\d.–]+) · คลิปเสริมจากช่อง (.+)$/, 'Lab $1 · extra clip from $2'], [/^ความถ่วงจำเพาะ · คลิปเสริมจากช่อง (.+)$/, 'Specific gravity · extra clip from $1'],
    [/^ตัวอย่างที่ (\d+) · คลิปเสริมจากช่อง (.+)$/, 'Example $1 · extra clip from $2'], [/^การไหลแผ่ · คลิปเสริมจากช่อง (.+)$/, 'Flow test · extra clip from $1'],
    [/^ผ่านมาแล้ว (\d+) จาก (\d+) ขั้นตอน$/, '$1 of $2 steps done'], [/^ครบทั้ง (\d+) ขั้นตอนแล้ว$/, 'All $1 steps done'],
    [/^ขั้นตอนถัดไป · อีก (\d+) วัน$/, 'Next step · in $1 days'], [/^ขั้นตอนถัดไป · วันนี้$/, 'Next step · today'], [/^ขั้นตอนถัดไป · พรุ่งนี้$/, 'Next step · tomorrow'],
    [/^เล่นวิดีโอ: (.+)$/, 'Play video: $1'], [/^ทบทวน: (.+)$/, 'Review: $1'],
  ];
  function translate(text) {
    const d = window.PRP_I18N || {}, t = text.replace(/\s+/g, ' ').trim();
    if (d[t]) return text.replace(text.trim(), () => d[t]);
    const next = /^ถัดไป: (.+?)(?: \((วันนี้|พรุ่งนี้|อีก (\d+) วัน)\))?$/.exec(t);
    if (next) return 'Next: ' + (d[next[1]] || next[1]) + (next[2] ? ' (' + (next[3] ? 'in ' + next[3] + ' days' : next[2] === 'วันนี้' ? 'today' : 'tomorrow') + ')' : '');
    for (const [re, to] of rules) if (re.test(t)) { const r = t.replace(re, to), p = /^(Play video|Review): (.+)$/.exec(r); return p ? p[1] + ': ' + (d[p[2]] || p[2]) : r; }
    if (t.startsWith('© 2026')) return '© 2026 Asst. Prof. Dr. Piyarat Paoleng ';
    return text;
  }
  function translateOld() {
    if (!window.PRP_I18N) return;
    const w = document.createTreeWalker($('main') || document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (w.nextNode()) if (/[\u0E00-\u0E7F]/.test(w.currentNode.data) || saved.has(w.currentNode)) nodes.push(w.currentNode);
    nodes.forEach(n => {
      if (n.parentElement.closest('.lt,.le,script,style')) return;
      if (!saved.has(n)) saved.set(n, n.data);
      n.data = en() ? translate(saved.get(n)) : saved.get(n);
    });
    $$('main [aria-label]').forEach(e => {
      if (e.dataset.labelTh === undefined) { if (!/[\u0E00-\u0E7F]/.test(e.getAttribute('aria-label'))) return; e.dataset.labelTh = e.getAttribute('aria-label'); }
      e.setAttribute('aria-label', en() ? translate(e.dataset.labelTh) : e.dataset.labelTh);
    });
  }
  const titleTh = document.title, titleEn = root.dataset.titleEn;
  function applyLang() {
    root.lang = en() ? 'en' : 'th';
    if (titleEn) document.title = en() ? titleEn : titleTh;
    translateOld();
    $$('[data-ph-th]').forEach(e => e.placeholder = en() ? e.dataset.phEn : e.dataset.phTh);
    $$('[data-al-th]').forEach(e => e.setAttribute('aria-label', en() ? e.dataset.alEn : e.dataset.alTh));
    $$('option[data-th]').forEach(e => e.textContent = en() ? e.dataset.en : e.dataset.th);
    const b = $('.hb-lang');
    if (b) { b.textContent = en() ? 'ไทย' : 'EN'; b.lang = en() ? 'th' : 'en'; b.setAttribute('aria-label', en() ? 'เปลี่ยนเป็นภาษาไทย' : 'Switch to English'); }
    paintTheme();
    PRP.onLang.forEach(f => f());
  }

  /* ---------- โหมดสว่าง/มืด ---------- */
  function paintTheme() {
    const b = $('.hb-theme'); if (!b) return;
    const dark = root.dataset.theme === 'dark', t = dark ? L('เปลี่ยนเป็นโหมดสว่าง', 'Switch to light mode') : L('เปลี่ยนเป็นโหมดมืด', 'Switch to dark mode');
    b.setAttribute('aria-label', t); b.title = t;
  }
  addEventListener('click', e => {
    const b = e.target.closest?.('.hb-theme,.hb-lang,.hb-menu,.hb-find');
    if (!b) return;
    if (b.matches('.hb-theme')) {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.look = 'navy';
      store('prp-theme', root.dataset.theme); paintTheme();
    } else if (b.matches('.hb-lang')) { root.dataset.lang = en() ? 'th' : 'en'; store('prp-lang', root.dataset.lang); applyLang(); }
    else if (b.matches('.hb-menu')) openMenu();
    else openSearch();
  });

  /* ---------- หน้าต่างเต็มจอ ---------- */
  function dialog(cls, th, e) {
    const d = make('dialog', {className: 'hb-dlg ' + cls});
    const box = make('div', {className: 'hb-dlg-in'});
    const close = make('button', {type: 'button', className: 'hb-close', innerHTML: '<span class="lt">ปิด</span><span class="le">Close</span>'});
    close.onclick = () => d.close();
    box.append(make('div', {className: 'hb-dlg-top'}, make('strong', {innerHTML: `<span class="lt">${th}</span><span class="le">${e}</span>`}), close));
    d.append(box); document.body.append(d);
    d.addEventListener('close', () => root.style.overflow = '');
    d.addEventListener('click', ev => { if (ev.target.closest('a[href]')) d.close(); });
    d.box = box;
    d.open_ = () => { if (!d.open) { d.showModal(); root.style.overflow = 'hidden'; } };
    return d;
  }
  let menu, find;
  function openMenu() {
    if (!menu) {
      menu = dialog('m', 'เมนูทั้งหมด', 'All pages');
      const map = $('.hb-foot .hb-cols'); if (map) menu.box.append(map.cloneNode(true));
    }
    menu.open_();
  }

  /* ---------- ค้นหาทั้งเว็บ ---------- */
  const load = src => new Promise((ok, no) => document.head.append(make('script', {src, onload: ok, onerror: no})));
  let indexReady;
  PRP.index = () => indexReady ||= load(ROOT + 'hub-index.js' + V).then(() => window.PRP_INDEX);
  const KINDS = [['course', 'รายวิชา', 'Courses'], ['page', 'หน้าเว็บ', 'Pages'], ['pub', 'Research and Articles', 'Research and Articles'], ['video', 'วิดีโอ', 'Videos'], ['doc', 'เอกสาร', 'Documents'], ['poster', 'โปสเตอร์สหกิจ', 'Co-op posters']];
  PRP.match = (q, text) => q.split(' ').every(w => text.includes(w));
  function openSearch(q) {
    if (!find) {
      find = dialog('f', 'ค้นหาในเว็บ', 'Search this site');
      const input = make('input', {type: 'search', className: 'hb-search-in', autocomplete: 'off'});
      Object.assign(input.dataset, {phTh: 'ชื่อวิชา วิดีโอ เอกสาร หรืองานวิจัย', phEn: 'Course, video, document or research', alTh: 'คำค้น', alEn: 'Search words'});
      input.placeholder = L(input.dataset.phTh, input.dataset.phEn); input.setAttribute('aria-label', L('คำค้น', 'Search words'));
      const out = make('div', {className: 'hb-res'}), hint = make('p', {className: 'hb-hint'}); hint.setAttribute('role', 'status');
      find.box.append(input, hint, out);
      let data = null, failed = false;
      const run = () => {
        out.textContent = '';
        const s = norm(input.value);
        if (failed) return hint.textContent = L('โหลดรายการค้นหาไม่สำเร็จ ลองเปิดหน้านี้ใหม่', 'The search list did not load. Reload this page.');
        if (!data) return hint.textContent = L('กำลังโหลด', 'Loading');
        if (s.length < 2) return hint.textContent = L('พิมพ์อย่างน้อย 2 ตัวอักษร', 'Type at least 2 letters');
        const hit = data.filter(x => PRP.match(s, x.h));
        hint.textContent = hit.length ? L(`พบ ${hit.length} รายการ`, `${hit.length} results`) : L('ไม่พบ ลองใช้คำสั้นลง', 'No results. Try a shorter word.');
        KINDS.forEach(([k, th, e]) => {
          const g = hit.filter(x => x.t === k); if (!g.length) return;
          const ul = make('ul');
          g.slice(0, 12).forEach(x => {
            const a = make('a', {href: /^https?:/.test(x.u) ? x.u : ROOT + x.u}, L(x.th, x.en || x.th));
            if (/^https?:/.test(x.u)) { a.target = '_blank'; a.rel = 'noopener'; }
            const sub = L(x.s, x.se || x.s); if (sub) a.append(make('small', {}, sub));
            ul.append(make('li', {}, a));
          });
          out.append(make('h2', {}, L(th, e) + ' (' + g.length + ')'), ul);
          if (g.length > 12) out.append(make('p', {className: 'hb-hint'}, L(`อีก ${g.length - 12} รายการ พิมพ์คำเพิ่มเพื่อให้แคบลง`, `${g.length - 12} more. Add a word to narrow the list.`)));
        });
      };
      input.addEventListener('input', run);
      PRP.onLang.push(run);
      const hay = x => ({...x, h: norm([x.th, x.en, x.s, x.se, x.k].join(' '))});
      PRP.index().then(list => {
        data = list.map(hay); run();
        load('/coop/data.js').then(() => {
          data.push(...(window.POSTERS || []).map(p => hay({t: 'poster', th: p.title, s: 'ปีการศึกษา ' + p.coop, se: 'Academic year ' + (p.coop - 543), u: 'course-coop/coop/?q=' + encodeURIComponent(p.title)})));
          run();
        }).catch(() => {});
      }).catch(() => { failed = true; run(); });
      find.input = input; run();
    }
    if (typeof q === 'string') { find.input.value = q; find.input.dispatchEvent(new Event('input')); }
    find.open_(); find.input.focus();
  }
  addEventListener('keydown', e => {
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input,textarea,select,[contenteditable]') && !$('dialog[open]')) { e.preventDefault(); openSearch(); }
  });

  /* ---------- ตัวกรองทั่วไปของหน้าแรก ---------- */
  $$('[data-filter]').forEach(bar => {
    const items = $$(bar.dataset.filter), box = $('input', bar), n = $('.n', bar), none = document.getElementById(bar.dataset.none);
    const count = c => { if (n) n.textContent = (bar.hasAttribute('data-only-en') ? (a, b) => b : L)(`${c} รายการ`, `${c} ${c === 1 ? 'item' : 'items'}`); };
    let group = 'all';
    const run = () => {
      const q = norm(box?.value); let c = 0;
      items.forEach(i => { const ok = (group === 'all' || i.dataset.group === group) && (!q || PRP.match(q, norm(i.dataset.key + ' ' + i.textContent))); i.hidden = !ok; if (ok) { c++; i.classList.remove('rv'); } });
      count(c);
      if (none) none.hidden = c > 0;
    };
    $$('button', bar).forEach(b => b.onclick = () => { group = b.value; $$('button', bar).forEach(x => x.setAttribute('aria-pressed', x === b)); run(); });
    box?.addEventListener('input', run);
    PRP.onLang.push(() => count(items.filter(i => !i.hidden).length));
  });

  /* ---------- เลื่อนหน้า ---------- */
  const top = $('.hb-top');
  if (top) {
    const bar = make('div', {className: 'hb-progress'}); bar.setAttribute('aria-hidden', 'true'); top.append(bar);
    let wait = false;
    const move = () => { wait = false; const m = root.scrollHeight - innerHeight; bar.style.transform = `scaleX(${m > 0 ? Math.min(1, scrollY / m) : 0})`; };
    const ask = () => { if (!wait) { wait = true; requestAnimationFrame(move); } };
    addEventListener('scroll', ask, {passive: true}); addEventListener('resize', ask); move();
  }
  if (!calm && 'IntersectionObserver' in window && $('body.hb')) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target); e.target.classList.add('in');
      setTimeout(() => { e.target.classList.remove('rv', 'in'); e.target.style.removeProperty('--d'); }, 1100);
    }), {rootMargin: '0px 0px -5% 0px'});
    $$('.cc,.pj article,.pl li,.rows li,.sh,.feat>*,.st li,.srv li').forEach(el => {
      if (el.getBoundingClientRect().top <= innerHeight) return;
      el.style.setProperty('--d', [...el.parentElement.children].indexOf(el) % 4 * .07 + 's');
      el.classList.add('rv'); io.observe(el);
    });
    addEventListener('beforeprint', () => $$('.rv').forEach(e => e.classList.remove('rv')));
  }

  /* ลิงก์เก่า index.html#course-xxx เปิดหน้าวิชาโดยตรงเหมือนเดิม */
  const old = $('body[data-home]') && /^#course-([a-z0-9-]+)$/.exec(location.hash);
  if (old && document.getElementById('course-' + old[1])) location.replace(ROOT + 'course-' + old[1] + '.html');

  PRP.ready = new Promise(ok => { if (document.readyState === 'complete') { applyLang(); ok(); } else addEventListener('DOMContentLoaded', () => { applyLang(); ok(); }); });
})();
