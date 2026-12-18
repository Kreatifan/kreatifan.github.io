(()=>{'use strict';const $=(s)=>document.querySelector(s), $$=(s)=>[...document.querySelectorAll(s)];const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;const menu=$('.menu'),nav=$('#nav');
if(menu && nav){
  function setMenu(open){
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
  }
  menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && nav.classList.contains('open')){
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('click',event=>{
    if(!menu.contains(event.target))setMenu(false);
  });
  document.addEventListener('focusin',event=>{
    if(!event.target.closest('.navwrap'))setMenu(false);
  });
  matchMedia('(max-width:860px)').addEventListener('change',()=>setMenu(false));
}
function showLogoReveal(){
  const key='kreatifan.logoSeen';
  try {
    if(sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key,'1');
  } catch { /* Storage may be disabled. */ }
  if(reduce) return;

  const overlay=document.createElement('div');
  overlay.className='logo-reveal';
  overlay.setAttribute('aria-hidden','true');
  const logo=new Image();
  logo.alt='';
  const fallback=setTimeout(()=>overlay.remove(),2500);
  logo.onerror=()=>overlay.remove();
  logo.onload=()=>{
    clearTimeout(fallback);
    // Match the single playback of the animated WebP.
    setTimeout(()=>{
      overlay.classList.add('done');
      setTimeout(()=>overlay.remove(),180);
    },1854);
  };
  overlay.append(logo);
  document.body.prepend(overlay);
  window.addEventListener('pagehide',()=>overlay.remove(),{once:true});
  logo.src='assets/logoreveal.webp';
}
showLogoReveal();
const app=$('#app-content'), appScreens=[`<div class="app-search">⌕ Cari proyek atau kreator</div><h3>Proyek pilihan</h3><div class="art tpidtb" role="img" aria-label="OMENVEIL — The Person I Desired to Be"></div><h3>The Person I Desired to Be</h3><p>Game naratif psikologis</p><div class="bar"><i style="width:72%"></i></div><b>Rp36 jt · 72%</b><span class="app-cta">Lihat proyek</span>`,`<h3>Dukung The Person I Desired to Be</h3><div class="art tpidtb" role="img" aria-label="OMENVEIL — The Person I Desired to Be"></div><p>Target Rp50.000.000</p><div class="bar"><i style="width:72%"></i></div><h3>Nominal dukungan</h3><div class="app-search">Rp 500.000</div><p>QRIS · Transfer · E-wallet</p><span class="app-cta">Lanjut pembayaran</span>`,`<h3>Proyek yang kamu dukung</h3><div class="art tpidtb" role="img" aria-label="OMENVEIL — The Person I Desired to Be"></div><h3>Prototipe beta</h3><p>✓ Progres terverifikasi</p><div class="bar"><i style="width:72%"></i></div><p>Jadwal · Laporan dana</p><span class="app-cta">Lihat perkembangan</span>`,`<h3>Marketplace</h3><div class="art aksara"><b>AKSARA<br>ART PRINTS</b></div><h3>Aksara Poster</h3><p>Karya kreatif terverifikasi</p><b>Rp125.000</b><span class="app-cta">Lihat produk</span>`];const captions=['Temukan proyek kreatif yang sesuai dengan minatmu.','Beri dukungan melalui metode pembayaran yang tersedia.','Cek tahap yang sudah selesai dan laporan penggunaan dana.','Temukan produk kreatif setelah karya dirilis.'];let current=-1;function tour(i){i=Math.max(0,Math.min(3,i));if(i===current)return;current=i;if(app)app.innerHTML=appScreens[i];const c=$('#tour-caption');if(c)c.textContent=captions[i];
  $$('.tour-message').forEach((message,index)=>message.classList.toggle('active',index===i));
  $$('[data-tour]').forEach(b=>{b.classList.toggle('selected',+b.dataset.tour===i);b.setAttribute('aria-pressed',String(+b.dataset.tour===i))})}tour(0);
const hero=$('.hero-scroll');
const milestones=[0,.36,.62,.82];
const clamp=value=>Math.max(0,Math.min(1,value));
const money=new Intl.NumberFormat('id-ID',{maximumFractionDigits:1});
let amount=0, target=0, fundingFrame=0, lastTime=0;
function paintFunding(){
  const percent=Math.round(amount);
  const width=amount+'%';
  hero.querySelector('.float-info .bar i').style.width=width;
  hero.querySelector('.float-info strong').textContent=percent+'% terkumpul';
  const fill=app.querySelector('.bar i');
  if(fill) fill.style.width=width;
  if(current===0) app.querySelector('b').textContent='Rp'+money.format(percent/2)+' jt · '+percent+'%';
}
function animateFunding(now){
  const elapsed=Math.max(0,now-lastTime);
  lastTime=now;
  amount+=(target-amount)*(1-Math.exp(-elapsed/140));
  if(Math.abs(target-amount)<.02) amount=target;
  paintFunding();
  fundingFrame=amount===target ? 0 : requestAnimationFrame(animateFunding);
}
function fund(value){
  target=value;
  if(reduce) amount=target;
  paintFunding();
  if(!fundingFrame && amount!==target){
    lastTime=performance.now();
    fundingFrame=requestAnimationFrame(animateFunding);
  }
}
function tourDistance(){
  return Math.max(1,hero.offsetHeight-hero.querySelector('.hero-stage').offsetHeight);
}
$$('[data-tour]').forEach(button=>button.addEventListener('click',()=>{
  const step=Number(button.dataset.tour);
  if(innerWidth<=760 || reduce){
    tour(step);
    fund(step===0 ? 72 : 73);
    return;
  }
  const stops=[0,.54,.71,.9];
  window.scrollTo({top:hero.offsetTop-$('.header').offsetHeight+tourDistance()*stops[step],behavior:'smooth'});
}));
function updateTour(){
  if(reduce){fund(current===0 ? 72 : 73);return}
  if(innerWidth<=760){
    const card=hero.querySelector('.float-info');
    const distance=Math.max(1,card.getBoundingClientRect().top+scrollY-innerHeight*.75);
    fund(current===0 ? 72*clamp(scrollY/distance) : 73);
    return;
  }
  const p=clamp(($('.header').offsetHeight-hero.getBoundingClientRect().top)/tourDistance());
  const phone=hero.querySelector('.phone');
  phone.style.setProperty('--ry',(-24+48*p)+'deg');
  phone.style.setProperty('--rz',(9-16*p)+'deg');
  phone.style.setProperty('--ty',(Math.sin(p*Math.PI)*-20)+'px');
  tour(milestones.filter(point=>p>=point).length-1);
  // Hold at 72% briefly before the support step adds Rp500,000.
  fund(72*clamp(p/.32)+clamp((p-milestones[1])/.14));
}



if (hero) {
  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; updateTour(); });
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  updateTour();
}
let filter='all';function search(){const q=($('#search')?.value||'').trim().toLowerCase();let n=0;$$('.project').forEach(c=>{const show=(filter==='all'||c.dataset.cat===filter)&&c.textContent.toLowerCase().includes(q);c.hidden=!show;if(show)n++});if($('#no-results'))$('#no-results').hidden=!!n}$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;$$('[data-filter]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))});search()}));$('#search')?.addEventListener('input',search);if($('[data-project]')){const d=document.createElement('dialog');d.innerHTML='<h2 id="project-title"></h2><p>Contoh proyek dalam prototipe akademik Kreatifan. Informasi ini merupakan simulasi dan tidak menerima donasi sungguhan.</p><p>Untuk melihat alur aplikasi, buka desain Public & Funder.</p><a class="button" href="https://www.figma.com/design/LPyFyeY8WvoqHnljBjCaF3?node-id=4-252">Lihat prototipe</a> <button class="button outline" id="close-dialog">Tutup</button>';d.setAttribute('aria-labelledby','project-title');document.body.append(d);$$('[data-project]').forEach(b=>b.addEventListener('click',()=>{$('#project-title').textContent=b.dataset.project;d.showModal()}));$('#close-dialog').addEventListener('click',()=>d.close())}})();
