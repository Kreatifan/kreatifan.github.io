// Local prototype. No payment service, account or network submission.
(() => {
  const dialog = document.createElement('dialog');
  dialog.id = 'funder-demo';
  dialog.setAttribute('aria-label','Prototipe aplikasi pendukung');
  const host = document.createElement('div');
  host.lang = 'en';
  dialog.append(host);
  document.body.append(dialog);
  const root = host.attachShadow({mode:'open'});
  const $ = selector => root.querySelector(selector);
  const esc = v => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const money = n => 'Rp '+n.toLocaleString('id-ID');
  const compact = n => n>=1000000 ? 'Rp'+(n/1000000).toLocaleString('id-ID')+' jt' : 'Rp'+(n/1000).toLocaleString('id-ID')+'k';
  const btn = (action,label,style='link',extra='') =>
    `<button type="button" data-do="${action}" class="${style}" ${extra}>${label}</button>`;
  const primary = (action,label) => btn(action,label,'primary');
  const secondary = (action,label) => btn(action,label,'secondary');
  const row = (a,b) => `<div class="row">${a}${b}</div>`;
  const detail = (a,b) => `<div class="grow stack tight"><b>${a}</b><small>${b}</small></div>`;
  const entry = (action,a,b,end='›') => btn(action,detail(a,b)+`<span class="link">${end}</span>`,'entry');
  const title = (a,b='') => `<div class="stack tight"><h1>${a}</h1>${b?`<p class="muted">${b}</p>`:''}</div>`;
  const info = (a,b) => row(`<span class="muted">${a}</span>`,`<b>${b}</b>`);
  const card = body => `<section class="card stack">${body}</section>`;
  const note = (label,style='') => `<div class="note ${style}">${label}</div>`;
  const bar = (percent,color='var(--purple)') => `<div class="bar"><div style="width:${Math.min(100,percent)}%;background:${color}"></div></div>`;
  const stats = items => `<div class="stats">${items.map(([value,label])=>`<div class="stack tight"><strong>${value}</strong><small>${label}</small></div>`).join('')}</div>`;
  const tabs = items => `<div class="tabs">${items.map(([action,label,active])=>btn(action,label,active?'active':'')).join('')}</div>`;
  const initials = name => name.split(' ').map(word=>word[0]).join('').slice(0,2);
  const avatar = name => `<span class="avatar">${esc(initials(name))}</span>`;
  const pct = p => Math.round(100*p.raised/p.goal);
  const navItems = [
    ['home','Home','85288c8634a0f28a','7ca328ac93b5c16e'],
    ['funded','Funded','994aff0324352add','dc578f64acfa0a42'],
    ['shop','Shop','1e13981196e857f2','3cca13f3296cba2b'],
    ['profile','Profile','890d1d1581e3bcd7','69b2d58ec07f6aaa']
  ];
  const nav = current => '<nav aria-label="Main">'+navItems.map(([id,label,off,on])=>
    btn(id,`<img alt="" src="assets/funder/${current===id?on:off}.svg">${label}`,'',current===id?'aria-current="page"':'')).join('')+'</nav>';
  root.innerHTML = `<link rel="stylesheet" href="funder.css?v=2">
    <div class="controls" lang="id"><b>DEMO</b><strong class="grow">Aplikasi pendukung</strong>
      ${btn('reset','Reset demo','', 'aria-haspopup="dialog"')}
      ${btn('close','<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18"><path d="M3 3L15 15M3 15L15 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>','','aria-label="Tutup prototipe"')}</div>
    <div class="phone">
      <div class="system row" aria-hidden="true">9:41<span>5G</span></div>
      <header></header><main></main><footer></footer><div class="handle"></div>
      <output hidden></output>
    </div>
    <section class="outcome" lang="id" hidden><b>DEMO</b> Hasil pembayaran ${btn('paid','✓ Berhasil','')}${btn('failed','× Gagal','')}</section>
    <dialog class="reset" lang="id" aria-labelledby="reset-funder"><div class="stack"><h2 id="reset-funder">Reset demo?</h2>
      <p>Semua perubahan, percakapan, dan transaksi simulasi akan dihapus. Aplikasi kembali ke beranda.</p>
      <div class="actions">${btn('cancel','Batal','secondary','autofocus')}${primary('restart','Reset demo')}</div>
    </div></dialog>`;

  // The mobile story starts with an existing contribution to Lentera Kota.
  const examples = [
    {name:'Ruang Rimba',category:'Games',studio:'Studio Rimba',creator:'Ari Rahman',stage:'Beta',goal:50000000,raised:36000000,days:61,funders:96,
      description:'Explore a vibrant Indonesian forest through an independent adventure game.',update:'The forest level is complete. We improved movement and are preparing the next playtest.',reward:'Forest wallpaper pack',pledge:0},
    {name:'Lentera Kota',category:'Film',studio:'Studio Lentera',creator:'Studio Lentera',stage:'Concept',goal:25000000,raised:12500000,days:34,funders:152,
      description:'An independent short film about the people who keep a city awake.',update:'The first storyboard is ready. Location scouting starts this week.',reward:'Digital film poster',pledge:150000},
    {name:'Aksara Poster',category:'Art',studio:'Studio Aksara',creator:'Studio Aksara',stage:'Release',goal:8200000,raised:8200000,days:0,funders:64,
      description:'A collection of typographic illustrations inspired by Indonesian visual culture.',update:'The final prints are now available in the shop.',reward:'Art print',pledge:0},
    {name:'The Person I Desired to Be',category:'Games',studio:'Omenveil',creator:'Omenveil',stage:'Beta',goal:50000000,raised:36000000,days:61,funders:96,
      description:'A psychological narrative game about Neptune, a student trying to rebuild her life after losing her memories.',update:'The next playable build is ready for testing.',reward:'Digital wallpaper pack',pledge:0},
    {name:'Motopedia',category:'IP',studio:'Motopedia',creator:'Motopedia',stage:'Concept',goal:20000000,raised:8000000,days:45,funders:80,
      description:'An automotive IP project. Funding figures and rewards are simulated for this demo.',update:'The Motopedia logo is ready.',reward:'Digital wallpaper',pledge:0},
    {name:'Studio Days',category:'Comics',studio:'Studio Days',creator:'Studio Days',stage:'Concept',goal:15000000,raised:9000000,days:30,funders:90,
      description:'A comic series featuring a cast of illustrated characters. Funding figures and rewards are simulated for this demo.',update:'Meet the cast in the Studio Days cover illustration.',reward:'Digital comic preview',pledge:0}
  ];
  const art = [
    ['','RUANG\nRIMBA','An Indonesian adventure'],['film','Lentera\nKota','Independent film'],
    ['art','AKSARA','Art print collection'],['game','',''],['motopedia'],['studio-days']
  ];
  const products = [
    {name:'Aksara — Art Print Collection',project:2,type:'Digital print',price:125000,format:'PDF / PNG',description:'Three typographic art prints inspired by Indonesian visual culture.'},
    {name:'Lentera Kota Poster',project:1,type:'Film merchandise',price:75000,format:'PDF / PNG',description:'A digital edition of the official Lentera Kota poster.'},
    {name:'Ruang Rimba Artbook',project:0,type:'Game concept artwork',price:95000,format:'PDF',description:'A digital collection of forest illustrations and early character studies.'}
  ];
  const methods = ['QRIS','Bank transfer','E-wallet'];
  let projects, user, cart, purchases, receipt, checkout, payment, amount, reward, method, quantity;
  let screen, projectId, productId, history, feed, query, category, latest, mediaFilter, timer, toastTimer;
  function reset() {
    projects = structuredClone(examples);
    user = {name:'Dinda Pratama',email:'dinda@example.com'};
    cart = {};
    purchases = [];
    receipt = checkout = payment = null;
    history = [];
    projectId = productId = 0;
    feed = 'For you';
    query = '';
    category = 'All';
    latest = false;
    mediaFilter = 'All';
    quantity = 1;
    method = 0;
    amount = 50000;
    reward = 0;
    screen = 'home';
  }
  reset();
  const current = () => projects[projectId];
  const cover = (id,style='') => {
    const [theme,word,caption] = art[id];
    if (theme==='motopedia' || theme==='studio-days') {
      return `<img class="cover ${theme} ${style}" src="assets/${theme}.png" alt="${projects[id].name}">`;
    }
    return `<div class="cover ${theme} ${style}">${!word||style==='thumb'?word:
      `<span>${caption}</span><strong>${word}</strong><span>Independent project</span>`}</div>`;
  };
  function toast(message) {
    clearTimeout(toastTimer);
    $('output').textContent = message;
    $('output').hidden = false;
    toastTimer = setTimeout(()=>$('output').hidden=true,2300);
  }
  function page(label,body,footer='',action='',back=true) {
    $('header').innerHTML = (back?btn('back','‹','back','aria-label="Back"'):'')+
      `<h2 tabindex="-1">${label}</h2>`+action;
    $('main').innerHTML = `<div class="stack">${body}</div>`;
    $('footer').innerHTML = footer;
  }
  function rememberPage() {
    history.push({screen,projectId,productId,mediaFilter,feed,scroll:$('main').scrollTop});
  }
  function go(next,remember=true) {
    if (remember) rememberPage();
    screen = next;
    render();
  }
  function back() {
    const prev = history.pop();
    if (!prev) return homeTab('home');
    ({screen,projectId,productId,mediaFilter,feed}=prev);
    render();
    $('main').scrollTop = prev.scroll;
  }
  function homeTab(next) {
    history = [];
    query = '';
    category = 'All';
    latest = false;
    feed = 'For you';
    if (next==='funded'&&!current().pledge) projectId = projects.findIndex(p=>p.pledge);
    go(next,false);
  }
  const feature = id => {
    const p = projects[id];
    return btn('project:'+id,cover(id)+
      `<small>${p.category==='Games'?'GAME DEVELOPMENT':p.category.toUpperCase()} · ${p.studio}</small>
      <strong>${p.name}</strong>${bar(pct(p))}`+row(`<b>${compact(p.raised)} raised · ${pct(p)}%</b>`,
        `<small>${p.days?p.days+' days left':'Released'}</small>`),'stack feature');
  };
  function projectCard(id,backed=false) {
    const p = projects[id];
    return btn((backed?'monitor:':'project:')+id,cover(id,'thumb')+
      `<div class="stack tight grow"><h3>${p.name}</h3><small>${backed?p.stage+' · '+money(p.pledge)+' contributed':p.category+' · '+pct(p)+'% funded'}</small>
      ${bar(pct(p))}<small>${backed?pct(p)+'% funded':compact(p.raised)+' raised'}</small></div>`,'entry');
  }
  const searchBox = shop => btn(shop?'shopSearch':'search',shop?'Search creative products':'Search projects or creators','search');
  const feedTabs = () => tabs(['For you','Following','Trending'].map(name=>['feed:'+name,name,feed===name]));
  function home() {
    const following = feed==='Following';
    let ids = projects.map((_,id)=>id);
    if (following) ids = ids.filter(id=>projects[id].follow);
    if (feed==='Trending') ids.sort((a,b)=>projects[b].funders-projects[a].funders);
    const first = ids[0];
    page('<span class="group brand"><img src="assets/studio/dfe816c73464ca5d.svg" alt="">Kreatifan</span>',
      searchBox(false)+feedTabs()+(ids.length?
        row('<h2>'+(following?'Followed projects':'Featured projects')+'</h2>',btn('video:'+first,'Short videos'))+
        feature(first)+'<hr>'+row('<h2>'+(following?'Latest project updates':'More to discover')+'</h2>',btn('search','See all'))+
        (following?ids.map(id=>entry('update:'+id,projects[id].name,projects[id].stage+' · New update','Read →')).join(''):
        projectCard(ids[1])):
        note('Follow a creator from their project page to see updates here.')+secondary('search','Find creators')),
      nav('home'),btn('search','Search'),false);
  }
  const chips = shop => '<div class="group categories">'+(shop?['All','Art','Games','Film']:['All','Games','Comics','Film','IP','Art']).map(c=>
    btn('category:'+c,c,'chip'+(category===c?' selected':''))).join('')+'</div>';
  const cartLink = () => btn('cart','Cart'+(Object.keys(cart).length?' ('+Object.values(cart).reduce((a,b)=>a+b,0)+')':''));
  function results(shop) {
    const items = shop?products:projects;
    const ids = items.map((_,id)=>id).filter(id=>{
      const p = shop?projects[items[id].project]:items[id];
      return (category==='All'||p.category===category)&&[items[id].name,p.studio,p.creator,p.category].join(' ').toLowerCase().includes(query.toLowerCase().trim());
    });
    if (latest) ids.reverse();
    if (!ids.length) return note('No matches. Try another name or category.');
    const [id,...others] = ids;
    const p = items[id];
    if (shop) return btn('product:'+id,cover(p.project,'shop')+`<strong>${p.name}</strong>
      <p class="muted">${projects[p.project].studio} · ${p.type}</p><h2>${money(p.price)}</h2>`,'feature stack')+
      (others.length?'<hr>':'')+others.map(n=>entry('product:'+n,items[n].name,items[n].type,compact(items[n].price))).join('');
    return feature(id)+'<hr>'+entry('creator:'+id,p.studio,'Creator · '+p.funders+' supporters','View →')+
      others.map(n=>'<hr>'+entry('project:'+n,items[n].name,items[n].category+' · '+pct(items[n])+'% funded')).join('');
  }
  function directory(shop) {
    const search = screen!=='shop';
    page(search?(shop?'Search products':'Search'):'Marketplace',
      (search?`<input class="search" type="search" aria-label="Search" placeholder="Search ${shop?'products':'projects'} or creators" value="${esc(query)}">`:searchBox(true))+
      chips(shop)+row('<h2>'+(search?'Search results':'Featured products')+'</h2>',btn('sort',latest?'Latest':search?'Most popular':'Sort',search?'chip':'link'))+
      '<div class="stack" id="results">'+results(shop)+'</div>',nav(shop?'shop':'home'),shop?cartLink():btn('sort','Filters'),false);
  }
  const follow = () => btn('follow',current().follow?'Following':'Follow creator','mini tint');
  const share = () => btn('share','Share');
  const donateButton = () => current().days ? primary('donate','Donate to this project'):primary('shop','Explore released products');
  function projectPage(p) {
    page('Project','<div class="stack tight">'+cover(projectId,'detail')+
      `<small class="blue">${p.category==='Games'?'GAME DEVELOPMENT':p.category.toUpperCase()} · ${p.days?'ACTIVE':'RELEASED'}</small><h1>${p.name}</h1>`+
      row('<span class="muted">by '+p.studio+'</span>',btn('creator','Creator profile'))+
      `<div class="group">${follow()}${btn('save',p.saved?'Saved ✓':'Save project','mini')}</div></div>
      <div class="stack tight"><h1>${money(p.raised)}</h1><p class="muted">of ${money(p.goal)} goal</p>${bar(pct(p))}`+
      stats([[pct(p)+'%','Funded'],[p.funders,'Funders'],[p.days,'Days left']])+'</div>'+
      tabs([['about','About',true],['updates','Updates'],['members','Funders'],['chat','Chat']])+
      '<p>'+p.description+'</p>'+row(btn('video','Watch trailer'),btn('media','Screenshots')),donateButton(),share());
  }
  function creator(p) {
    page('Creator profile',`<div class="entry">${avatar(p.creator)}<div class="stack tight"><h2>${p.creator}</h2>
      <p class="muted">Independent ${p.category.toLowerCase()} creator</p><small class="blue">Verified creator</small></div></div>`+
      stats([[3,'Projects'],[p.follow?'1,201':'1.2k','Followers'],[p.funders,'Funders']])+secondary('follow',p.follow?'Following':'Follow creator')+
      '<hr>'+row('<h2>Portfolio</h2>',btn('search','View all'))+feature(projectId),'',share());
  }

  const validAmount = () => Number.isInteger(amount)&&amount>=10000&&amount<=5000000;
  const rewardName = () => reward===1?'Beta access':reward===0?current().reward:'No reward';
  function choice(action,label,note,active,disabled=false) {
    return btn(action,detail(label,note),'choice'+(active?' selected':''),`aria-pressed="${active}" ${disabled?'disabled':''}`);
  }
  function donation(p) {
    page('Support project',title('Choose your donation','Support '+p.name+' and choose your reward.')+
      '<div class="group amounts">'+[25000,50000,100000].map(v=>btn('amount:'+v,compact(v),'secondary')).join('')+'</div>'+
      `<label>Custom amount (Rp)<input id="amount" type="text" inputmode="numeric" value="${amount.toLocaleString('id-ID')}"></label>
      <small id="limits">Minimum donation Rp 10.000 · maximum Rp 5.000.000</small><hr>
      <h2>Choose your reward</h2><div id="rewards" class="stack"></div>`+
      note('Collective milestones and social rewards are available to confirmed funders.','tint'),
      primary('donationMethod','Continue'));
    syncDonation();
  }
  function syncDonation() {
    if (amount<20000) reward = -1;
    else if (reward<0 || (reward===1&&amount<150000)) reward = 0;
    root.querySelectorAll('.amounts button').forEach(b=>b.classList.toggle('selected',b.dataset.do==='amount:'+amount));
    $('#rewards').innerHTML = choice('reward:0',current().reward,'Digital download · minimum Rp20.000',reward===0,amount<20000)+
      choice('reward:1','Beta access','Available from Rp150.000',reward===1,amount<150000);
    $('#limits').style.color = validAmount()?'':'#b12d3b';
    $('footer button').disabled = !validAmount();
    $('footer button').textContent = 'Continue · '+money(amount);
  }
  function paymentMethod() {
    const shop = !!checkout;
    page('Payment method',title('Choose payment method',shop?'Choose how to pay for your order.':'Your donation is a one-time contribution.')+
      card((shop?orderSummary(checkout.lines):info('Project',current().name)+info('Reward',rewardName()))+
        '<hr>'+info(shop?'Total purchase':'Total donation',money(shop?checkout.total:amount)))+
      '<h2>Payment methods</h2>'+methods.map((m,i)=>choice('method:'+i,m,['Scan with any supported payment app','Virtual account','Supported digital wallet'][i],i===method)).join('')+
      note('Demo only. No money will be transferred. A sample receipt will be available after confirmation.'),primary('code','Generate payment code'));
  }
  function paymentCode() {
    page(payment.method+' payment','<small class="blue">AWAITING PAYMENT</small><div class="big">'+money(payment.total)+'</div>'+
      '<p class="muted">Choose a simulated payment result below the app.</p>'+
      card(`<div class="payment stack"><h1>${payment.method}</h1><small>Payment code placeholder</small>
      <small class="purple">DEMO · NOT SCANNABLE</small></div>`+info('Expires in','<span id="countdown">14:59</span>'))+
      note('No real payment is required. You can try both success and failure in this demo.')+
      btn('back','Change payment method'),primary('check','Check payment status'));
    const tick = ()=>{
      const left = Math.max(0,Math.floor((payment.expires-Date.now())/1000));
      $('#countdown').textContent = [Math.floor(left/60),left%60].map(n=>String(n).padStart(2,'0')).join(':');
      if (!left) finishPayment(false);
    };
    timer = setInterval(tick,1000);
    tick();
  }
  function finishPayment(success) {
    if (!payment || screen!=='payment') return;
    const tx = payment;
    payment = null;
    if (!success||Date.now()>=tx.expires) return go('failure',false);
    const p = current();
    receipt = {...tx,id:'KF-'+(1206+purchases.length+projects.reduce((sum,v)=>sum+(v.receipts?.length||0),0))};
    if (tx.lines) {
      purchases.push(receipt);
      if (checkout.fromCart) cart = {};
    } else {
      if (!p.pledge) p.funders++;
      p.pledge += tx.total;
      p.raised += tx.total;
      (p.receipts??=[]).push(receipt);
    }
    checkout = null;
    history = [];
    go('receipt',false);
  }
  function failure() {
    page('Payment status','<div class="result failed">!</div>'+title('Payment not verified','We couldn’t confirm your payment yet.')+
      card((checkout?orderSummary(checkout.lines):info('Project',current().name))+info('Total',money(checkout?checkout.total:amount))+
        '<b style="color:#a4203c">Verification unsuccessful</b>')+note('Your demo balance has not changed.')+
      secondary('return',checkout?'Return to checkout':'Return to project'),primary('back','Retry payment'));
  }
  function download(filename,text) {
    const a = document.createElement('a');
    a.download = filename+'.txt';
    a.href = 'data:text/plain;charset=utf-8,'+encodeURIComponent('Kreatifan · SIMULASI / DEMO\n'+text);
    a.click();
  }
  function receiptPage() {
    const order = !!receipt.lines;
    page(order?'Order complete':'Donation receipt','<div class="result">✓</div>'+
      title(order?'Order confirmed':'Donation confirmed','Thank you for supporting '+(order?'independent work':receipt.name)+'.')+
      card('<h2>'+(order?'Purchase receipt':'Payment details')+'</h2>'+
        (order?orderSummary(receipt.lines):info('Project',receipt.name)+info('Reward',receipt.reward))+
        info('Transaction',receipt.id)+info('Method',receipt.method)+info('Date','02 Dec 2026')+'<hr>'+
        info('Total paid',money(receipt.total))+'<small class="green">Payment verified · Demo</small>')+
      secondary('download','Download receipt')+(order?secondary('shop','Back to marketplace'):''),
      order?primary('access','Access your purchase'):primary('funded','Open Funder Dashboard'));
  }

  function dashboard(profile) {
    const backed = projects.filter(p=>p.pledge);
    const saved = projects.filter(p=>p.saved);
    const sum = backed.reduce((n,p)=>n+p.pledge,0);
    page(profile?'Profile':'My funding',(profile?title(esc(user.name),esc(user.email)):title('Your support','Track the projects you’ve backed.'))+
      `<div class="card stack tint"><small class="purple">${profile?'YOUR CONTRIBUTIONS':'TOTAL CONTRIBUTED'}</small>
      <strong class="big" style="color:var(--ink)">${money(sum)}</strong><p class="muted">${backed.length} backed project${backed.length===1?'':'s'}</p></div>
      <h2>${profile?'Funded':'Backed'} projects</h2>`+
      backed.map(p=>projectCard(projects.indexOf(p),true)).join('<hr>')+'<hr>'+
      (profile?(saved.length?'<h2>Saved projects</h2>'+saved.map(p=>projectCard(projects.indexOf(p))).join(''):'')+
        (purchases.length?'<h2>My purchases</h2>'+purchases.map((tx,i)=>entry('order:'+i,tx.id,money(tx.total),'View →')).join(''):''):
        '<h2>Project tools</h2>'+entry('crowd','Crowdfunding','Funding progress and contribution','View →')+
        entry('finance','Financial transparency','View fund usage and allocation','View →')),
      nav(profile?'profile':'funded'),profile?btn('edit','Edit profile'):btn('monitor','Monitoring')+btn('chat','Chat'),false);
  }
  function monitoring(p) {
    page('Project monitoring',`<div class="entry">${cover(projectId,'thumb')}<div class="stack tight"><h2>${p.name}</h2>
      <p class="muted">${p.studio} · ${p.stage}</p><b class="purple">Your support: ${money(p.pledge)}</b></div></div>`+
      info('Funding progress',pct(p)+'%')+bar(pct(p))+`<small>${compact(p.raised)} of ${compact(p.goal)} · ${p.days} days left</small><hr><h2>Project activity</h2>`+
      [entry('finance','Financial transparency','Fund allocation and expense reports'),entry('updates','Progress updates','Development notes, photos and videos'),
        entry('timeline','Project timeline','Milestones and overall progress'),entry('chat','Discussion chat','Talk with the project community')].join('<hr>')+
      btn('project','View public project'),'',share());
  }
  function funding(p,finance) {
    const used = p.goal===50000000?4000000:Math.round(p.raised*.1);
    const percent = finance?Math.round(100*used/p.raised):pct(p);
    const tx = p.receipts?.at(-1);
    page(finance?'Financial transparency':'Crowdfunding',
      title(finance?'Funding breakdown':'Funding overview',p.name+(finance?' · Verified report':' · Active campaign'))+
      `<small>${finance?'TOTAL FUNDING RECEIVED':'TOTAL CROWDFUNDING'}</small><strong class="big">${money(p.raised)}</strong>`+
      stats([[compact(finance?used:p.raised),(finance?'Used':'Raised')+' · '+percent+'%'],
        [compact(finance?p.raised-used:p.goal-p.raised),(finance?'Remaining':'To goal')+' · '+(100-percent)+'%']])+
      bar(percent,finance?'#ff9d50':'var(--purple)')+'<hr><h2>Funding allocation</h2>'+
      ['Art & design','Development','Production'].map((label,i)=>info(label,[45,35,20][i]+'%')+bar([45,35,20][i],['var(--purple)','var(--blue)','#ff9d50'][i])).join('')+
      '<hr>'+(finance?'<h2>Latest reports</h2>'+['November 2026 report','Concept artwork'].map((name,i)=>
        `<details><summary>${name}</summary>${note(i?'Expense · '+money(used/2):'Verified · 01 Dec 2026 · '+money(used)+' used')}</details>`).join(''):
        '<h2>Funding activity</h2>'+entry('project','Target '+money(p.goal),percent+'% of goal · '+p.days+' days left','View →')+
        entry(tx?'lastReceipt':'monitor','Your contribution',money(p.pledge)+' · '+(tx?.method||'QRIS'),'View →')));
  }
  function timeline(p) {
    const stages = ['Concept','Alpha','Beta','Release'];
    const stage = stages.indexOf(p.stage);
    page('Project timeline',title('Project milestones',p.name+' · Development roadmap')+info('Overall progress',pct(p)+'%')+
      bar(pct(p))+'<small>Current stage · '+p.stage+'</small><hr>'+
      stages.map((s,i)=>{
        const done = i<stage||stage===3;
        return `<div class="entry"><b class="avatar">0${i+1}</b>${detail(s,['Research & art direction','First prototype','Playtest & refinement','Final build'][i])}
          <small class="${done?'green':'purple'}">${done?'Complete':i===stage?'In progress':'Upcoming'}</small></div>`;
      }).join('<hr>')+btn('updates','View progress updates'));
  }
  function members(p) {
    const list = [['Nadia P.','Early supporter',500000],['Raka A.','Beta access',300000],['Anonymous','Supporter',150000]];
    if (p.pledge) list.push([user.name,'Your contribution',p.pledge]);
    page('Supporters',title('Project supporters',p.funders+' people are backing '+p.name+'.')+
      stats([[p.funders,'Funders'],[compact(p.raised),'Total raised']])+'<hr><h2>Top supporters</h2>'+
      list.sort((a,b)=>b[2]-a[2]).map(([name,role,n],i)=>`<div class="entry">0${i+1}${avatar(name)}${detail(esc(name),role)}<b>${compact(n)}</b></div>`).join('<hr>')+
      note('Amounts are illustrative. Supporters can keep their contributions private.'),primary('chat','Join project discussion'));
  }
  function discussion(p) {
    page('Discussion',`<div class="entry">${avatar(p.name)}${detail(p.name+' community',p.funders+' members · Project discussion')}</div>
      <hr><small>TODAY · 2 DECEMBER</small>
      <div class="bubble stack tight"><small>${p.creator} · Creator</small>${p.update}<small>10:24</small></div>
      <div class="bubble stack tight"><small>Nadia P.</small>Thanks for the update! What’s coming next?<small>10:27</small></div>`+
      (p.messages||[]).map(m=>`<div class="bubble mine stack tight"><small class="purple">You</small>${esc(m)}<small>Sent · Demo</small></div>`).join(''),
      '<form id="chat" class="group"><input name="message" placeholder="Write a message…" aria-label="Message" required maxlength="500"><button class="link">Send</button></form>',btn('members','Members'));
  }
  function updates(p,media) {
    const filters = media?['All','Screenshots','Trailer']:['All','Photos','Videos'];
    const video = mediaFilter===filters[2];
    page(media?'Project media':'Progress updates',title(media?'Screenshots':'Project updates',p.name)+
      tabs(filters.map(f=>['filter:'+f,f,mediaFilter===f]))+
      row('<small class="green">'+(media?'PROJECT PREVIEW':'VERIFIED UPDATE')+'</small>','<small>02 Dec 2026</small>')+
      btn(video?'video':media?'project':'media',cover(projectId,'media'),'feature')+
      '<h2>'+(video?'Behind the scenes':p.stage+' preview')+'</h2><p>'+p.update+'</p>'+
      row(btn(media||video?'video':'media',media||video?'Watch trailer':'View media'),media?btn('project','View project'):btn('report','Download progress'))+
      '<hr><details><summary>Concept preview · 25 Nov</summary><p>'+p.description+'</p></details>'+
      '<details><summary>First look · 18 Nov</summary>'+cover(projectId,'media')+'</details>'+
      (media?btn('project','Back to project'):btn('timeline','View project timeline')));
  }
  function videoPage(p) {
    page('Short videos',tabs([['videoForYou','For you',feed!=='Following'],['videoFollowing','Following',feed==='Following']])+
      `<div class="clip stack"><div>CREATOR UPDATE · <span id="elapsed">0:00</span> / 0:58</div>
      <div class="stack">${btn('play','▶','play','aria-label="Play preview"')}<strong id="scene" class="big">${projectId===0?'THE FOREST COMES ALIVE':p.name.toUpperCase()}</strong>
      <span>${p.stage} · Behind the scenes</span></div>${row('<h3>'+p.name+'</h3>',btn('like',p.liked?'♥ 1,201':'♡ 1.2k',''))}</div>`+
      '<small>'+p.creator+' · 2 hours ago</small><p>'+p.update+'</p>'+bar(pct(p))+info('Funding progress',pct(p)+'%')+
      btn('project','View project details →'),donateButton(),btn('project','Project'));
  }

  function counter(id,count) {
    return `<div class="group qty">${btn('minus:'+id,'−','','aria-label="Decrease quantity"')}${count}${btn('plus:'+id,'+','','aria-label="Increase quantity"')}</div>`;
  }
  function productPage(p) {
    page('Product',cover(p.project,'product')+'<small class="blue">'+p.type.toUpperCase()+'</small>'+
      title(p.name,'by '+projects[p.project].studio)+'<h1>'+money(p.price)+'</h1><p>'+p.description+'</p><hr>'+
      info('Format',p.format)+row('Quantity',counter(productId,quantity))+secondary('buy','Buy now'),
      primary('add','Add to cart'),share());
  }
  const orderTotal = lines => Object.entries(lines).reduce((total,[id,n])=>total+products[id].price*n,0);
  const orderSummary = lines => Object.entries(lines).map(([id,n])=>info(products[id].name+' × '+n,money(n*products[id].price))).join('');
  function cartPage() {
    const ids = Object.keys(cart);
    if (!ids.length) return page('Your cart',title('Your cart is empty','Discover creative products from independent creators.'),primary('shop','Continue shopping'));
    page('Your cart',title('Your cart',ids.length+' creative product'+(ids.length===1?'':'s'))+
      ids.map(id=>{
        const p = products[id];
        return `<div class="entry">${cover(p.project,'thumb')}<div class="stack tight grow">${detail(p.name,projects[p.project].studio+' · '+p.type)}
          <b>${money(p.price*cart[id])}</b>${row(counter(id,cart[id]),btn('remove:'+id,'Remove'))}</div></div>`;
      }).join('<hr>')+'<hr><h2>Order summary</h2>'+info('Subtotal',money(orderTotal(cart)))+info('Service fee','Rp 0')+
      '<hr>'+row('<b>Total</b>','<h2>'+money(orderTotal(cart))+'</h2>')+secondary('shop','Continue shopping'),primary('checkout','Proceed to checkout'));
  }
  function checkoutPage(editing) {
    const data = editing?user:checkout;
    page(editing?'Edit profile':'Checkout',title(editing?'Your profile':'Complete your order')+
      `<form id="customer" autocomplete="off" class="stack">
        <label>${editing?'Full name':'Customer name'}<input name="fullName" value="${esc(data.name)}" maxlength="60" required pattern=".*\\S.*"></label>
        <label>Email address<input type="email" name="email" value="${esc(data.email)}" maxlength="120" required></label>
      </form>`+note('Use the sample details. No personal information is needed.')+
      (editing?'':'<hr><h2>Order summary</h2>'+orderSummary(data.lines)+info('Total',money(data.total))+'<hr>'),
      `<button class="primary" form="customer">${editing?'Save changes':'Choose payment method'}</button>`);
  }
  function access() {
    page('Your purchase',title('Purchase preview',receipt.id)+Object.keys(receipt.lines).map(id=>
      cover(products[id].project)+detail(products[id].name,products[id].format)).join('<hr>')+
      note('Preview only. Digital files are not distributed in this demo.'),primary('shop','Back to marketplace'));
  }

  const screens = {
    home, search:()=>directory(false), project:projectPage, creator, donate:donation,
    method:paymentMethod, payment:paymentCode, failure, receipt:receiptPage,
    funded:()=>dashboard(false), monitor:monitoring, finance:p=>funding(p,true), crowd:p=>funding(p,false),
    timeline, members, chat:discussion, updates:p=>updates(p,false), media:p=>updates(p,true), video:videoPage,
    shop:()=>directory(true), shopSearch:()=>directory(true), product:()=>productPage(products[productId]),
    cart:cartPage, checkout:()=>checkoutPage(false), access, profile:()=>dashboard(true), edit:()=>checkoutPage(true)
  };
  function render() {
    clearInterval(timer);
    timer = null;
    $('output').hidden = true;
    $('.outcome').hidden = screen!=='payment';
    screens[screen](current());
    $('main').scrollTop = 0;
    if (dialog.open) $('header h2').focus({preventScroll:true});
  }
  function playClip() {
    const control = $('.play');
    if (timer) {
      clearInterval(timer);
      timer = null;
      control.textContent = '▶';
      control.setAttribute('aria-label','Play preview');
      return;
    }
    const p = current();
    const scenes = [$('#scene').textContent,p.description,p.update,'Thank you for supporting '+p.name+'!'];
    if (!control.dataset.first) control.dataset.first = scenes[0];
    scenes[0] = control.dataset.first;
    let elapsed = Number(control.dataset.time||0);
    control.textContent = 'Ⅱ';
    control.setAttribute('aria-label','Pause preview');
    timer = setInterval(()=>{
      elapsed = (elapsed+1)%59;
      control.dataset.time = elapsed;
      $('#elapsed').textContent = '0:'+String(elapsed).padStart(2,'0');
      $('#scene').textContent = scenes[Math.floor(elapsed/15)];
      if (!elapsed) playClip();
    },1000);
  }
  function startCheckout(fromCart) {
    const lines = fromCart?{...cart}:{[productId]:quantity};
    if (!Object.keys(lines).length) return;
    checkout = {...user,lines,total:orderTotal(lines),fromCart};
    go('checkout');
  }
  function run(action) {
    const [id,value] = action.split(':');
    const index = Number(value);
    const p = current();
    switch (id) {
      case 'close': return dialog.close();
      case 'reset': return $('.reset').showModal();
      case 'cancel': return $('.reset').close();
      case 'restart':
        $('.reset').close();
        reset();
        render();
        return toast('Demo kembali ke kondisi awal.');
      case 'home': case 'shop': case 'profile': case 'funded': return homeTab(id);
      case 'back':
        if (screen==='receipt'&&!history.length) return homeTab(receipt.lines?'shop':'funded');
        if (screen==='payment') payment = null;
        return back();
      case 'search': case 'shopSearch':
        query = '';
        if (id==='search') category = 'All';
        latest = false;
        go(id);
        return $('input.search').focus();
      case 'sort': latest = !latest; return render();
      case 'category': category = value; return render();
      case 'feed': feed = value; return render();
      case 'project': case 'creator': case 'video': case 'monitor': case 'update': case 'product': {
        if (id==='product') quantity = 1;
        rememberPage();
        mediaFilter = 'All';
        if (id==='product') productId = index;
        else if (value!==undefined) projectId = index;
        return go(id==='update'?'updates':id,false);
      }
      case 'save': case 'follow': {
        const scroll = $('main').scrollTop;
        const key = id==='save'?'saved':'follow';
        p[key] = !p[key];
        render();
        $('main').scrollTop = scroll;
        return;
      }
      case 'about': return $('main').scrollTo(0,$('main').scrollHeight);
      case 'filter': mediaFilter = value; return render();
      case 'updates': case 'media':
        rememberPage();
        mediaFilter = 'All';
        return go(id,false);
      case 'videoFollowing':
        if (!projects.some(item=>item.follow)) return toast('Follow a creator to see their videos.');
        projectId = projects.findIndex(item=>item.follow);
        feed = 'Following';
        return render();
      case 'videoForYou': feed = 'For you'; projectId = 0; return render();
      case 'play': return playClip();
      case 'like':
        p.liked = !p.liked;
        $('[data-do=like]').textContent = p.liked?'♥ 1,201':'♡ 1.2k';
        return;
      case 'share': {
        const url = new URL('pendukung.html',location.href);
        url.hash = screen==='product'?'product-'+productId:'project-'+projectId;
        const text = location.protocol==='file:'?(screen==='product'?products[productId].name:p.name)+' · Kreatifan':url.href;
        if (!navigator.clipboard) return toast(text);
        return navigator.clipboard.writeText(text).then(()=>toast('Copied to clipboard'),()=>toast(text));
      }
      case 'donate':
        if (!p.days) return;
        checkout = null;
        amount = 50000;
        reward = method = 0;
        return go('donate');
      case 'amount': amount = index; $('#amount').value = amount.toLocaleString('id-ID'); return syncDonation();
      case 'reward': reward = index; return syncDonation();
      case 'donationMethod':
        if (validAmount()) go('method');
        return;
      case 'method': method = index; return render();
      case 'code':
        payment = {method:methods[method],expires:Date.now()+900000,
          ...(checkout?{lines:checkout.lines,total:checkout.total}:{name:p.name,total:amount,reward:rewardName()})};
        return go('payment');
      case 'check':
        $('.outcome button').focus();
        return toast('Pilih Berhasil atau Gagal di panel DEMO.');
      case 'paid': case 'failed': return finishPayment(id==='paid');
      case 'return':
        while (history.length && history.at(-1).screen!==(checkout?'checkout':'project')) history.pop();
        return back();
      case 'download':
        return download(receipt.id,[receipt.id,receipt.method,'02 Dec 2026',receipt.lines?
          Object.entries(receipt.lines).map(([i,n])=>products[i].name+' × '+n).join('\n'):receipt.name+' · '+receipt.reward,money(receipt.total)].join('\n'));
      case 'report': return download('progress',[p.name,p.stage,p.update].join('\n'));
      case 'order': receipt = purchases[index]; return go('receipt');
      case 'lastReceipt': receipt = p.receipts.at(-1); return go('receipt');
      case 'plus': case 'minus': {
        const delta = id==='plus'?1:-1;
        const limit = n => Math.min(99,Math.max(1,n+delta));
        if (screen==='product') quantity = limit(quantity);
        else cart[index] = limit(cart[index]);
        const scroll = $('main').scrollTop;
        render();
        $('main').scrollTop = scroll;
        return;
      }
      case 'remove': delete cart[index]; return render();
      case 'add':
        cart[productId] = Math.min(99,(cart[productId]||0)+quantity);
        return go('cart');
      case 'buy': case 'checkout': return startCheckout(id==='checkout');
      default: go(id);
    }
  }
  root.addEventListener('click',event=>{
    const control = event.target.closest('[data-do]');
    if (control && !control.disabled) run(control.dataset.do);
  });
  root.addEventListener('input',event=>{
    const input = event.target;
    if (input.matches('input.search')) {
      query = input.value;
      $('#results').innerHTML = results(screen==='shopSearch');
    }
    if (input.id==='amount') {
      const digits = input.value.replace(/\D/g,'').slice(0,10);
      amount = Number(digits);
      input.value = digits?amount.toLocaleString('id-ID'):'';
      syncDonation();
    }
  });
  root.addEventListener('submit',event=>{
    event.preventDefault();
    const fields = new FormData(event.target);
    if (event.target.id==='chat') {
      const message = fields.get('message').trim();
      if (!message) return;
      (current().messages??=[]).push(message);
      render();
      $('main').scrollTop = $('main').scrollHeight;
      return $('#chat input').focus();
    }
    const data = {name:fields.get('fullName').trim(),email:fields.get('email').trim()};
    if (screen==='edit') {
      user = data;
      back();
      toast('Profile saved');
    } else {
      Object.assign(checkout,data);
      method = 0;
      go('method');
    }
  });
  function open(id,product=false) {
    if (id!==undefined) {
      homeTab(product?'shop':'home');
      run((product?'product:':'project:')+id);
    } else if (screen==='payment'||!$('header h2')) render();
    dialog.showModal();
    $('header h2').focus({preventScroll:true});
  }
  document.querySelector('[aria-controls="funder-demo"]')?.addEventListener('click',()=>open());
  document.querySelectorAll('[data-project]').forEach(button=>{
    const id = examples.findIndex(p=>p.name===button.dataset.project);
    if (id<0) return;
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-controls','funder-demo');
    button.addEventListener('click',()=>open(id));
  });
  dialog.addEventListener('click',event=>{ if (event.target===dialog) dialog.close(); });
  dialog.addEventListener('close',()=>{
    if (screen==='video' && timer) playClip();
    else clearInterval(timer);
  });
  const shared = location.hash.match(/^#(project|product)-(\d+)$/);
  if (shared && Number(shared[2])<(shared[1]==='product'?products:projects).length) open(Number(shared[2]),shared[1]==='product');
})();
