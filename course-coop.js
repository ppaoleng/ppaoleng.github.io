/* course-coop.js: ทำให้กำหนดการปีการศึกษารู้ว่าวันนี้อยู่ขั้นตอนไหน
   - ใช้วันที่ตามเวลาประเทศไทย (UTC+7) ไม่ขึ้นกับเขตเวลาของเครื่องผู้เปิดหน้า
   - ไม่มีการเก็บข้อมูล ไม่เรียกเครือข่าย ถ้า JavaScript ไม่ทำงาน หน้าจะเป็นรายการธรรมดาเหมือนเดิม
   - ทดสอบ: เติม ?today=YYYY-MM-DD ท้าย URL เพื่อจำลองวันที่ */
(function(){
  'use strict';
  var list=document.getElementById('timeline');
  if(!list)return;
  var items=[].slice.call(list.querySelectorAll('.step[data-date]'));
  if(!items.length)return;

  function bangkokToday(){
    var q=/[?&]today=(\d{4}-\d{2}-\d{2})(?:&|$)/.exec(location.search);
    if(q&&!isNaN(Date.parse(q[1])))return q[1];
    return new Date(Date.now()+7*3600*1000).toISOString().slice(0,10);
  }
  function dayNum(s){var p=s.split('-');return Math.round(Date.UTC(+p[0],+p[1]-1,+p[2])/86400000)}

  var today=dayNum(bangkokToday());
  var done=0,next=null,tl=items.length;

  items.forEach(function(li){
    var d=dayNum(li.getAttribute('data-date'));
    li.__days=d-today;
    if(d<today){li.classList.add('is-done');done++}
    else if(!next){next=li;li.classList.add('is-next');li.setAttribute('aria-current','step')}
  });
  list.classList.add('tl-on');

  function tag(li,cls,text){
    var b=li.querySelector('b');if(!b)return;
    var e=document.createElement('em');e.className='tl-tag '+cls;e.textContent=text;b.appendChild(e);
  }
  items.forEach(function(li){if(li.classList.contains('is-done'))tag(li,'done','✓ ผ่านแล้ว')});

  var exact=next&&!next.hasAttribute('data-approx');
  function when(n){return n===0?'วันนี้':n===1?'พรุ่งนี้':'อีก '+n+' วัน'}
  if(next)tag(next,'next',exact?'ขั้นตอนถัดไป · '+when(next.__days):'ขั้นตอนถัดไป');

  // สรุปความคืบหน้า
  var sum=document.createElement('div');sum.className='tl-summary';
  var head=done===tl?'ครบทั้ง '+tl+' ขั้นตอนแล้ว':done===0?(next&&next.__days===0?'วันนี้เป็นขั้นตอนแรก':'ยังไม่ถึงขั้นตอนแรก'):'ผ่านมาแล้ว '+done+' จาก '+tl+' ขั้นตอน';
  var sub='';
  if(next){
    var nb=next.querySelector('b');
    var label=nb?nb.firstChild.textContent.trim():'';
    sub='ถัดไป: '+label+(exact?' ('+when(next.__days)+')':'');
  }else sub='กำหนดการปีการศึกษา 2569 เสร็จสิ้นแล้ว';
  var t=document.createElement('div');t.className='tl-text';
  var s1=document.createElement('strong');s1.textContent=head;
  var s2=document.createElement('span');s2.textContent=sub;
  t.appendChild(s1);t.appendChild(s2);
  var bar=document.createElement('div');bar.className='tl-bar';
  bar.setAttribute('role','progressbar');bar.setAttribute('aria-label','ความคืบหน้ากำหนดการ');
  bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax',String(tl));bar.setAttribute('aria-valuenow',String(done));
  var fillBar=document.createElement('i');fillBar.style.width=Math.round(done/tl*100)+'%';bar.appendChild(fillBar);
  sum.appendChild(t);sum.appendChild(bar);
  list.parentNode.insertBefore(sum,list);

  // เส้นสีทองไปถึงจุดของขั้นตอนถัดไป (หรือสุดเส้นเมื่อครบแล้ว)
  function fill(){
    var h=0;
    if(done===tl)h=list.offsetHeight;
    else if(done>0&&next)h=next.offsetTop+23.5;
    list.style.setProperty('--tl-fill',Math.max(0,Math.round(h))+'px');
  }
  fill();
  if(window.ResizeObserver)new ResizeObserver(fill).observe(list);
  else window.addEventListener('resize',fill);
  window.addEventListener('load',fill);
})();
