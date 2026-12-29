/* hero.js: ภาพเคลื่อนไหวของหน้าปก เขียนเองทั้งหมด ไม่ใช้ไลบรารี
   1) แสงออโรราด้วย WebGL ความละเอียดต่ำ  2) คลื่นการสั่นของคานบน canvas  3) รถไฟวิ่งบนสะพานตามทัศนมิติ
   4) ฉากขยับตามเมาส์  5) ตัวเลขนับขึ้น   หยุดเองเมื่อเลื่อนพ้นจอ สลับแท็บ หรือกดปุ่มหยุด */
(() => {
  'use strict';
  const hero = document.querySelector('.hm'); if (!hero) return;
  const root = document.documentElement, $ = s => hero.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let dark = root.dataset.theme === 'dark' ? 1 : 0, mix = dark;

  /* ---------- 1) ออโรรา ---------- */
  const aur = $('.hm-aur');
  const gl = aur.getContext('webgl', {alpha: true, antialias: false, depth: false, powerPreference: 'low-power'});
  let U = null;
  function setupGL() {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;
uniform vec2 r,m;uniform float t,d;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){return .5+.25*(sin(p.x*2.1+1.4*sin(p.y*1.7+.6))+sin(p.y*2.3+1.3*sin(p.x*1.9+2.1)));}   /* ลายนุ่มจากคลื่นไซน์ ไม่มีรอยต่อ */
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=mat2(.8,.6,-.6,.8)*p*2.03+vec2(7.1,3.7);a*=.5;}return v;}
float curtain(vec2 p,float y,float w,float s){           /* ม่านแสงหนึ่งผืน พับไปมาช้า ๆ */
  float c=y+(fbm(vec2(p.x*1.25+s*3.,t*.055+s))-.5)*.62+.05*sin(p.x*2.6+t*.16+s*5.);
  float e=p.y-c;float up=exp(-max(e,0.)/w)*smoothstep(-.05,.012,e);
  float ray=.35+.9*fbm(vec2(p.x*5.+s*9.+e*.5,t*.14+s))*fbm(vec2(p.x*11.-t*.05,s));
  return up*ray;}
void main(){
  vec2 u=gl_FragCoord.xy/r;vec2 p=vec2(u.x*r.x/r.y,u.y);
  float left=mix(.34,1.,smoothstep(.12,.62,u.x));
  if(r.x<r.y)left=mix(.5,1.,smoothstep(.62,.35,u.y));
  vec3 teal=vec3(.10,.62,.66),blue=vec3(.16,.42,.92),gold=vec3(.96,.68,.28),vio=vec3(.36,.33,.86);
  vec3 c=vec3(0.);
  c+=teal*curtain(p,.56,.20,1.)*1.25;
  c+=blue*curtain(p,.40,.26,2.3)*1.0;
  c+=vio*curtain(p,.74,.15,4.1)*.6;
  c+=gold*curtain(p,.24,.15,6.2)*mix(.95,.6,d)*smoothstep(.35,1.,u.x);
  c*=left;
  vec2 q=(u-m)*vec2(r.x/r.y,1.);
  c+=mix(teal,gold,.35)*exp(-dot(q,q)*9.)*.20;           /* แสงตามเมาส์ */
  c*=mix(1.,.82,d);
  c=1.-exp(-c*1.25);
  c+=(h(gl_FragCoord.xy+t)-.5)/160.;
  float a=clamp(max(c.r,max(c.g,c.b)),0.,1.);
  gl_FragColor=vec4(clamp(c,0.,a),a*.46);
}`));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const o = {}; for (const k of ['r', 'm', 't', 'd']) o[k] = gl.getUniformLocation(p, k);
    return o;
  }
  if (gl) {
    U = setupGL();
    aur.addEventListener('webglcontextlost', e => { e.preventDefault(); U = null; aur.style.visibility = 'hidden'; });
    aur.addEventListener('webglcontextrestored', () => { U = setupGL(); aur.style.visibility = ''; size(); });
  }

  /* ---------- 2) คลื่น: รูปแบบการสั่นของคานช่วงเดียว y = A sin(nπx/L) cos(ωt) ---------- */
  const wv = $('.hm-wave'), cx = wv.getContext('2d');
  let W = 0, H = 0, small = false, grad;
  function size() {
    const b = hero.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = b.width; H = b.height; small = W <= 860;
    wv.width = Math.round(W * dpr); wv.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const k = Math.min(1, 640 / Math.max(W, H)); aur.width = Math.round(W * k); aur.height = Math.round(H * k);
    if (gl) gl.viewport(0, 0, aur.width, aur.height);
    grad = cx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, 'rgba(120,205,255,0)'); grad.addColorStop(.18, 'rgba(120,205,255,.55)');
    grad.addColorStop(.55, 'rgba(150,225,235,.75)'); grad.addColorStop(.8, 'rgba(255,214,140,.85)'); grad.addColorStop(1, 'rgba(255,214,140,.15)');
  }
  function waves(t) {
    cx.clearRect(0, 0, W, H); cx.strokeStyle = grad; cx.lineJoin = 'round';
    const N = small ? 12 : 20, seg = small ? 44 : 84, y0 = H * (small ? .74 : .77), amp = small ? 46 : 84;
    for (let i = 0; i < N; i++) {
      const f = i / (N - 1), g = f - .5;
      cx.globalAlpha = .2 + .62 * Math.pow(1 - Math.abs(g) * 2, 1.4); cx.lineWidth = i % 5 === 2 ? 1.9 : .9;
      cx.beginPath();
      for (let s = 0; s <= seg; s++) {
        const x = s / seg, e = Math.PI * x;
        const y = y0 + g * 38 + amp * (.62 * Math.sin(2 * e + g * .9) * Math.cos(t * .42 + g * 1.7)
          + .40 * Math.sin(3 * e) * Math.cos(t * .61 + g * 2.6 + 1) + .20 * Math.sin(5 * e) * Math.cos(t * .83 + g * 3.4 + 2));
        s ? cx.lineTo(x * W, y) : cx.moveTo(0, y);
      }
      cx.stroke();
    }
    cx.globalAlpha = 1;
  }

  /* ---------- 3) รถไฟ: พิกัดเดียวกับ hero_scene.py ---------- */
  const tr = $('.tr'), P = (x, y, z) => (620 + x / z).toFixed(1) + ' ' + (650 - y / z).toFixed(1);
  const TX = 609, T0 = 96, T1 = 115, CARS = 5, LEN = .105, NEAR = .6;
  const NS = 'http://www.w3.org/2000/svg', part = {};
  if (!calm) { tr.textContent = ''; for (const c of ['tb', 'tf', 'tg', 'tw', 'lgt']) { const e = document.createElementNS(NS, c === 'lgt' ? 'circle' : 'path'); e.setAttribute('class', c); tr.append(e); part[c] = e; } part.lgt.style.fill = 'url(#hmL)'; }
  const quad = (x, y0, y1, a, b) => 'M' + P(x, y0, a) + 'L' + P(x, y1, a) + 'L' + P(x, y1, b) + 'L' + P(x, y0, b) + 'Z';
  const RUN = 13, REST = 3;
  function train(t) {
    const c = (t + 7.2) % (2 * (RUN + REST)), out = c < RUN, back = c >= RUN + REST && c < 2 * RUN + REST;
    if (!out && !back) { tr.style.display = 'none'; return; }
    tr.style.display = '';
    const k = out ? c / RUN : (c - RUN - REST) / RUN, z0 = out ? 4.6 - 4.5 * k : .1 + 4.5 * k;
    let b = '', g = '', w = '';
    for (let i = 0; i < CARS; i++) {
      let a = z0 + i * LEN, e = a + LEN * .955; if (e <= NEAR) continue;
      const s = Math.max(a, NEAR);
      b += quad(TX, T0, T1, s, e); g += quad(TX, T0 + 4, T0 + 6.5, s, e);
      for (let j = 0; j < 5; j++) { const p = a + (e - a) * (j + .14) / 5, q = a + (e - a) * (j + .86) / 5; if (p > NEAR) w += quad(TX, T0 + 9.5, T0 + 15.5, p, q); }
    }
    const f = z0 > NEAR ? 'M' + P(TX, T0, z0) + 'L' + P(TX, T1, z0) + 'L' + P(TX + 26, T1, z0) + 'L' + P(TX + 26, T0, z0) + 'Z' : '';
    part.tb.setAttribute('d', b); part.tg.setAttribute('d', g); part.tw.setAttribute('d', w); part.tf.setAttribute('d', f);
    const lit = f && out; part.lgt.style.display = lit ? '' : 'none';
    if (lit) { const [x, y] = P(TX + 10, T0 + 7, z0).split(' '); part.lgt.setAttribute('cx', x); part.lgt.setAttribute('cy', y); part.lgt.setAttribute('r', (30 / z0).toFixed(1)); }
  }

  /* ---------- 4) ฉากขยับตามเมาส์ ---------- */
  const deep = [...hero.querySelectorAll('[data-depth]')].map(e => [e, +e.dataset.depth]);
  let mx = 0, my = 0, tx = 0, ty = 0;
  if (fine && !calm) {
    hero.addEventListener('pointermove', e => { const b = hero.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width - .5; ty = (e.clientY - b.top) / b.height - .5; }, {passive: true});
    hero.addEventListener('pointerleave', () => { tx = ty = 0; });
  }
  function parallax() {
    mx += (tx - mx) * .06; my += (ty - my) * .06;
    if (fine) for (const [e, d] of deep) e.style.translate = (-mx * d).toFixed(2) + 'px ' + (-my * d * .5).toFixed(2) + 'px';
  }

  /* ---------- วงรอบการวาด: ไม่เกิน 40 ภาพต่อวินาที ---------- */
  let T = 6, last = 0, id = 0, seen = true, still = false;
  function draw() {
    mix += (dark - mix) * .06;
    if (U) { gl.uniform2f(U.r, aur.width, aur.height); gl.uniform2f(U.m, fine ? mx + .5 : .72, fine ? .5 - my : .4); gl.uniform1f(U.t, T); gl.uniform1f(U.d, mix); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    waves(T);
    if (!calm) train(T);
  }
  function loop(now) {
    id = requestAnimationFrame(loop);
    const dt = now - last; if (dt < 24) return;
    last = now; T += Math.min(dt, 60) / 1000; parallax(); draw();
  }
  function run() {
    const go = !calm && !still && seen && !document.hidden;
    hero.classList.toggle('away', !go); hero.classList.toggle('still', still);
    if (go && !id) { last = performance.now(); id = requestAnimationFrame(loop); }
    if (!go && id) { cancelAnimationFrame(id); id = 0; }
  }
  const btn = $('.hm-pause');
  const label = () => { const e = root.dataset.lang === 'en', s = still ? (e ? 'Play animation' : 'เล่นภาพเคลื่อนไหว') : (e ? 'Pause animation' : 'หยุดภาพเคลื่อนไหว'); btn.setAttribute('aria-label', s); btn.title = s; };
  if (!calm) {
    btn.hidden = false;
    try { still = localStorage.getItem('prp-still') === '1'; } catch {}
    btn.addEventListener('click', () => { still = !still; try { localStorage.setItem('prp-still', still ? '1' : '0'); } catch {} label(); run(); });
  }
  new MutationObserver(() => { dark = root.dataset.theme === 'dark' ? 1 : 0; label(); if (!id) { mix = dark; draw(); } }).observe(root, {attributes: true, attributeFilter: ['data-theme', 'data-lang']});
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; run(); }).observe(hero);
  document.addEventListener('visibilitychange', run);
  new ResizeObserver(() => { size(); if (!id) draw(); }).observe(hero);
  size(); label(); draw(); run();

  /* ---------- 5) ตัวเลขจริงของเว็บ นับขึ้นครั้งเดียว ---------- */
  if (!calm && !still) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const el = e.target, end = +el.textContent; if (!Number.isInteger(end)) return;
      const t0 = performance.now(), step = n => { const k = Math.min(1, (n - t0) / 1300); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step); setTimeout(() => { el.textContent = end; }, 1700);
    }), {threshold: .6});
    document.querySelectorAll('.nums dd').forEach(d => io.observe(d));
  }
})();
