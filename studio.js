// All demo data and object URLs live only for the lifetime of this page.
(() => {
  const dialog = document.querySelector('#creator-studio');
  const root = dialog.firstElementChild.attachShadow({ mode: 'open' });
  const find = selector => root.querySelector(selector);
  const asset = 'assets/studio/';
  const mark = asset + 'dfe816c73464ca5d.svg';
  const escape = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;')
    .replaceAll('>','&gt;').replaceAll('"','&quot;');
  const rp = value => 'Rp ' + Number(value).toLocaleString('id-ID');
  const short = n => n >= 1000000 ? 'Rp ' + (n / 1000000).toLocaleString('id-ID') + ' jt' : rp(n);
  const button = (label, action, style = '') =>
    `<button type="button" class="${style}" data-action="${action}">${label}</button>`;
  const studioIcon = (path, label = '') =>
    `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-.14em;pointer-events:none" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><path d="${path}"/></svg>`;
  const rightArrow = studioIcon('M3 12h18m-7-7 7 7-7 7');
  const addIcon = studioIcon('M12 4v16M4 12h16');
  const closeIcon = studioIcon('M5 5l14 14M19 5 5 19');
  const resetIcon = studioIcon('M3 4v6h6 M3.5 10a9 9 0 1 1 1 7');
  const primary = (label, action) => button(label, action, 'primary');
  const link = (label, action) => button(label, action, 'link');
  const submit = label => `<button class="primary" type="submit">${label}</button>`;
  const actions = (...items) => `<div class="actions">${items.join('')}</div>`;
  const pair = (a,b) => `<div class="pair">${a}${b}</div>`;
  const row = (a,b) => `<div class="row">${a}${b}</div>`;
  const card = content => `<section class="card stack">${content}</section>`;
  const split = (body, side) => `<div class="split">${card(body)}${card(side)}</div>`;
  const tag = (label, color = '') => `<span class="tag ${color}">${label}</span>`;
  const status = label => tag(label, ({
    Active:'green', Published:'green', Complete:'green', Approved:'green', Paid:'green',
    Released:'blue', Rejected:'red', 'Needs revision':'red'
  })[label]);
  const detail = (title, note) => `<div><b>${title}</b><small>${note}</small></div>`;
  const item = (title, note, end, start = '') =>
    `<div class="row item">${start}${detail(title,note)}${end}</div>`;
  const number = (n, done) => `<span class="number" style="background:var(--${done?'green':'purple'})">${n}</span>`;
  const bar = (pct, color = 'purple') =>
    `<div class="track"><div style="width:${Math.min(100,pct)}%;background:var(--${color})"></div></div>`;
  const title = (name, sub = '', action = '') =>
    row(`<div><h1 tabindex="-1">${name}</h1>${sub ? `<p>${sub}</p>` : ''}</div>`,action);
  const stats = (data, separate = false) =>
    `<div class="four ${separate?'':'card kpis'}">${data.map(([label,value,note]) =>
      `<div class="stack ${separate?'card':''}"><p>${label}</p><strong>${value}</strong><small>${note}</small></div>`).join('')}</div>`;
  const table = (cols, rows) => `<table><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(cells=>`<tr>${cells.map((cell,i)=>`<td data-label="${cols[i]}">${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const field = (label, key, value, type = 'text', attrs = '') =>
    `<label>${label}<input name="${key}" type="${type}" value="${escape(value)}" required
      ${type==='number'?'min="1" max="999999999999"':'maxlength="120"'} ${attrs}></label>`;
  const notes = (label, key, value) =>
    `<label>${label}<textarea rows="3" maxlength="3000" required name="${key}">${escape(value)}</textarea></label>`;
  const select = (label, key, value, options) =>
    `<label>${label}<select name="${key}">${options.map(o=>`<option ${o===value?'selected':''}>${escape(o)}</option>`).join('')}</select></label>`;
  const check = (label,key,checked,toggle=false) => `<label class="${toggle?'row':'inline'}">
    ${toggle?label:''}<input type="checkbox" name="${key}" ${checked?'checked':''} class="${toggle?'switch':''}">${toggle?'':label}</label>`;
  const upload = (label, data, accept = 'image/png,image/jpeg,video/mp4') =>
    `<label class="upload">${label}<small data-file>${escape(data.file || (accept ? 'PNG, JPG or MP4 · drag and drop here' : 'Choose a local file'))}</small>
      <input type="file" accept="${accept}"></label>`;
  const form = (action, body) => `<form class="stack" data-submit="${action}">${body}</form>`;
  const media = (data, fallback) => data.image ? `<img class="art" alt="Preview" src="${data.image}">` :
    data.video ? `<video controls src="${data.video}"></video>` : fallback;

  const categories = ['Game development','Independent film','Illustration','Music','Publishing','Other'];
  const steps = ['Basics','Funding','Rewards','Timeline'];
  const stages = ['Concept','Alpha','Beta','Release'];
  let projects = [
    {name:'The Person I Desired to Be',category:categories[0],raised:36000000,goal:50000000,
      support:96,stage:'Beta',status:'Active',views:12400,followers:480,logo:true,
      description:'Carena wakes up without any recollection of who she once was. Taking on the name Neptune, she attempts to rebuild her life.'},
    {name:'Lentera Kota',category:categories[1],raised:12500000,goal:25000000,support:152,
      stage:'Alpha',status:'Active',views:8600,followers:290,description:'An independent film about life in the city.'},
    {name:'Aksara Poster',category:categories[2],raised:8200000,goal:8200000,support:64,
      stage:'Release',status:'Released',views:5300,followers:180,description:'A collection of typographic illustrations.'}
  ];
  let products = [
    {name:'Lentera Kota Poster',project:projects[1],price:75000,sold:84,status:'Published',
      info:'Official artwork from the team.',image:asset+'127e951ef7e7a8cc.png'},
    {name:'Aksara Digital Pack',project:projects[2],price:50000,sold:32,status:'Published',info:'A collection of digital illustrations.'},
    {name:'Aksara — Art Print Collection',project:projects[2],price:125000,sold:0,status:'In review',info:'A collection of three typographic art prints.'},
    {name:'Classroom concept pack',project:projects[0],price:45000,sold:0,status:'Needs revision',info:'Concept artwork from the classroom.'}
  ];
  function newDraft() {
    return {
      name:'',category:'',summary:'',description:'',goal:'',min:'',max:'',days:'',start:'',end:'',
      status:'Draft',stage:'Concept',raised:0,support:0,views:0,followers:0,rewards:[],milestones:[]
    };
  }
  const example = {
      name:'Ruang Rimba',category:categories[0],summary:'An Indonesian forest adventure game',
      description:'Explore an Indonesian forest and uncover its stories.',goal:50000000,min:10000,max:5000000,
      days:90,start:'2026-12-02',
      rewards:[
        {name:'Forest wallpaper pack',info:'Three high-resolution forest illustrations for desktop and mobile.',amount:20000,file:'forest-wallpapers.zip',type:'Digital download',enabled:true},
        {name:'Behind-the-scenes episode',info:'An exclusive 15-minute development documentary for all funders.',percent:50,file:'rimba-dev-diary-01.mp4',type:'Video',enabled:true},
        {name:'Digital supporter badge',info:'A digital badge and share card for supporters.',file:'rimba-supporter-card.png',type:'Supporter badge',enabled:true,hide:true},
        {name:'Supporter Story',headline:'I helped bring {project_name} to life.',color:'#321a50',layout:'Bold story',format:'Instagram Story · 9:16',enabled:true,
          count:true,milestones:true,since:true,community:true}
      ]
  };
  function afterDays(start, days) {
    const end = new Date(Date.parse(start)+days*86400000);
    return end.getUTCFullYear()<=9999 ? end.toISOString().slice(0,10) : '';
  }
  function exampleTimeline() {
    return stages.map((name,i)=>({
      name, date:afterDays(draft.start,Math.round(draft.days*[0,41/90,75/90,1][i])),
      info:['Research and direction','Playable prototype','Playtest and refinement','Publish final build'][i]
    }));
  }
  // Clone both lists together to preserve each product's link to its project.
  const initialData = {projects, products};
  const previewUrls = new Set();
  let game, film, poster, draft, project, product, edit, rewardIndex, milestoneIndex;
  let screen, filter, query, user, toastTimer;
  function resetState() {
    for (const url of previewUrls) URL.revokeObjectURL(url);
    previewUrls.clear();
    ({projects, products} = structuredClone(initialData));
    [game, film, poster] = projects;
    project = game;
    draft = newDraft();
    product = edit = rewardIndex = milestoneIndex = undefined;
    screen = 'overview';
    filter = 'All projects';
    query = '';
    user = 'Ari Rahman';
  }
  resetState();
  const navigation = {overview:'Overview',basics:'Create project',projects:'Project Management',
    products:'Product Management',settings:'Settings',help:'Help & support'};
  const pct = p => Math.round(p.raised / p.goal * 100);
  const isLive = p => ['Active','Released'].includes(p.status);
  const openProject = p => 'open:' + projects.indexOf(p);
  const dateLabel = date => new Date(date+'T00:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
  const projectCell = p => detail(link(escape(p.name),openProject(p)),escape(p.category));
  const badge = p => {
    const logo = `url(${asset}e30d53c170763334.png),url(${asset}057dd0b102ca9035.png)`;
    const bg = p.logo ? logo : p.image ? `url(${p.image})` : p.milestones ? '#253b32' : 'var(--purple)';
    return `<span class="thumb" style="background-image:${p.logo||p.image?bg:'none'};background-color:${p.logo||p.image?'#fff':bg}">${p.logo||p.image?'':escape(p.name.split(' ').map(w=>w[0]).join('').slice(0,2))}</span>`;
  };
  function events(upcoming = false) {
    const data = upcoming ? [
      ['12 Des','Beta prototype',game.name,openProject(game),'purple'],
      ['15 Des','Weekly update',film.name,openProject(film),'blue'],
      ['20 Des','Release preview',poster.name,openProject(poster),'orange']
    ] : [
      ['03 Des','Weekly progress update',game.name+' · due tomorrow','weekly','orange'],
      ['05 Des','Financial report','Quarterly disbursement','report','blue'],
      ['08 Des','Product verification','Poster collection · in review','transactions','purple']
    ];
    return data.map(([date,name,note,action,color])=>`<button class="event" style="--stripe:var(--${color})" data-action="${action}">
      <small>${date}</small>${detail(name,escape(note))}</button>`).join('');
  }
  function overview() {
    const live = projects.filter(isLive);
    const active = live.filter(p=>p.status==='Active');
    const sum = key => active.reduce((n,p)=>n+p[key],0);
    const revenue = products.reduce((n,p)=>n+p.price*p.sold,0);
    const chart = card(row('<div><h3>Funding performance</h3><small>Contribution history · last 12 weeks</small></div>',tag('Last 12 weeks','gray'))+
      `<strong>${rp(sum('raised'))}</strong>
      <figure class="chart"><div><span>50 jt</span><span>35 jt</span><span>20 jt</span><span>5 jt</span></div>
      <img src="${asset}8695a27fa5fc8061.svg" alt="Example funding trend from September through December">
      <div class="row"><span>Sep</span><span>Okt</span><span>Nov</span><span>Des</span></div></figure>`);
    return title('Overview','Wednesday, 2 December 2026 · Scroll for audience & sales',primary(addIcon+' Create project','basics'))+
      `<div class="grid">${chart}${card(row('<h3>Needs attention</h3>',tag(3,'orange'))+events()+link('View all activity '+rightArrow,'activity'))}</div>`+
      stats([['Active campaign funding',short(sum('raised')),'+12% vs last month'],
        ['Projects',live.length,active.length+' active · '+(live.length-active.length)+' released'],
        ['Campaign supporters',sum('support'),'+18 this week'],['Project progress',pct(game)+'%',escape(game.name)+' · '+game.stage]])+
      `<div class="grid">${card(row('<h3>Your projects</h3>',link('View all projects '+rightArrow,'projects'))+
        table(['Project','Raised','Funding','Status',''],live.map(p=>[projectCell(p),rp(p.raised),
          `<div><small>${pct(p)}%</small>${bar(pct(p))}</div>`,
          `<small><img src="${asset}${p.status==='Active'?'d65c5378ee282e71':'17b29ae28ec58da6'}.svg" alt="">${p.status}</small>`,link(studioIcon('M9 5l7 7-7 7','Open project'),openProject(p))])))}
        ${card('<h3>Upcoming milestones</h3>'+events(true)+link('Open timeline '+rightArrow,'schedule'))}</div>`+
      card('<h3>Project interest</h3><small>Audience engagement · last 30 days · sample data</small>'+
        table(['Project','Project views','Followers','Supporters','Interest by views'],live.map(p=>[projectCell(p),p.views,p.followers,p.support,bar(p.views/124)])))+
      stats([['Marketplace revenue',short(revenue),'Gross sales · last 30 days'],['Products sold',products.reduce((n,p)=>n+p.sold,0),'Units sold · last 30 days'],
        ['Published products',countProducts('Published'),'Available in marketplace'],['Product views','3.240','Last 30 days']],true)+
      card(row('<h3>Marketplace performance</h3>',link('View all products '+rightArrow,'products'))+
        table(['Product','Project','Units sold','Gross sales','Status'],products.map(p=>[escape(p.name),escape(p.project.name),p.sold,rp(p.sold*p.price),status(p.status)])))+
      '<small>Illustrative dashboard data for prototype purposes. Funding and marketplace sales are shown separately.</small>';
  }

  const rewardNames = ['Individual donation tier','Collective funding milestone','Supporter badge & share card','Supporter Wrapped'];
  const rewardInfo = ['Exclusive content for funders who meet a donation amount.',
    'Unlock content for everyone who has backed the project once a shared target is reached.',
    'Let verified funders celebrate and share their support.','Create a personalised recap template for funders to share on social media.'];
  const preview = html => `<div class="stack" id="preview">${html}</div>`;
  function basicPreview() {
    const cover = draft.name ? `<div class="cover">${escape(draft.name).replace(' ','\n')}<small>${draft.name===example.name?'An Indonesian adventure':escape(draft.category)}</small></div>` :
      '<div class="empty-cover">Your cover will appear here</div>';
    return '<h3>Project preview</h3>'+media(draft,cover)+(draft.category?tag(draft.category,'blue'):'')+
      `<h2>${escape(draft.name)||'Project name'}</h2><p>${escape(draft.summary)||'Short description'}</p>`+bar(0)+'<small>Rp 0 raised · Draft</small>';
  }
  function fundingPreview() {
    return `<h3>Funding summary</h3><strong class="violet">${draft.goal?rp(draft.goal):'Rp —'}</strong><hr>`+
      item('Minimum donation','Per supporter',tag(draft.min?short(draft.min):'—'))+
      item('Maximum donation','Per supporter',tag(draft.max?short(draft.max):'—'))+
      item('Duration','Funding period',tag(draft.days?draft.days+' days':'—'))+tag('Verified disbursement','green');
  }
  const lock = studioIcon('M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 15v2');
  const demoHint = '<div class="notice row demo-hint"><span>Click an empty field to try the demo.</span>'+
    link('Fill example','fill')+'</div>';
  function stepTabs(current) {
    return '<div class="tabs steps">'+steps.map((label,i)=>{
      const text = '0'+(i+1)+' '+label;
      if (i<current) return button(text,'step:'+i);
      if (i===current) return `<button type="button" class="selected" aria-current="step" disabled>${text}</button>`;
      return `<button type="button" disabled title="Complete ${steps[i-1]} first">${lock} ${text}</button>`;
    }).join('')+'</div>';
  }
  function createProject() {
    const i = steps.findIndex(step=>step.toLowerCase()===screen);
    const top = title(['Create a project','Funding setup','Set rewards','Plan your timeline'][i],
      ['Turn your idea into something people can support.','Set a realistic goal and define how people can contribute.',
        'Create individual rewards, shared funding milestones and optional social perks.','Define the milestones your supporters can follow.'][i])+
      stepTabs(i);
    if (i===0) return top + split(form('funding','<h2>Project information</h2>'+demoHint+
      field('Project name','name',draft.name)+
      `<label>Category<select name="category" required><option value="">Choose a category</option>${categories.map(c=>`<option ${c===draft.category?'selected':''}>${c}</option>`).join('')}</select></label>`+
      field('Short description','summary',draft.summary)+notes('Project description','description',draft.description)+
      '<b>Cover image / trailer</b>'+upload('Upload media',draft)+actions(button('Save draft','save'),submit('Continue to funding'))),preview(basicPreview()));
    if (i===1) return top + split(form('rewards','<h2>Funding details</h2>'+demoHint+
      field('Funding target (IDR)','goal',draft.goal,'number')+
      pair(field('Minimum donation','min',draft.min,'number'),field('Maximum donation','max',draft.max,'number'))+
      field('Funding duration (days)','days',draft.days,'number')+
      pair(field('Start date','start',draft.start,'date'),field('End date','end',draft.end,'date'))+
      '<h3>Disbursement</h3><p>Funds are released every three months after progress verification.</p>'+
      actions(button('Back','basics'),submit('Continue to rewards'))),preview(fundingPreview()));
    if (i===2) {
      if (!draft.rewards.length) return top+split('<h3>Milestone-based rewards</h3>'+
        '<p>Start with a donation tier, a collective milestone and two social rewards. You can edit each one.</p>'+
        primary('Use example rewards','fillRewards'),
        '<h3>Funder preview</h3><p>Add rewards to see what supporters will receive.</p>')+
        row(button('Back','funding'),'<button type="button" disabled>Continue to timeline</button>');
      const [tier,group,social,wrapped] = draft.rewards;
      const rules = [rp(tier.amount)+' minimum',group.percent+'% of campaign goal','Any confirmed donation','Any confirmed donation'];
      return top+split('<h3>Milestone-based rewards</h3>'+draft.rewards.map((r,j)=>
        (j===2?'<hr><h3>Social rewards</h3>':'')+item(rewardNames[j],rewardInfo[j]+
        `<br><br>${tag(rules[j],['','blue','green',''][j])} &nbsp; ${escape(r.name)}`,button('Edit','reward:'+j))).join(''),
        `<h3>Funder preview</h3><small>Example campaign · ${rp(draft.goal)} goal</small>
        <div class="notice">INDIVIDUAL REWARD<h2>${escape(tier.name)}</h2></div>`+
        row('Minimum support',rp(tier.amount))+'<hr>'+tag('COLLECTIVE UNLOCK<h2>'+escape(group.name)+'</h2>','blue')+
        bar(25)+row('Example progress · 25%','Unlocks at '+group.percent+'%')+
        '<small>All confirmed funders can access the reward once it unlocks.</small><hr>'+
        detail('Social reward · '+escape(social.name),'Optional sharing, no additional payment.')+'<hr>'+
        detail('Supporter Wrapped',wrapped.enabled?escape(wrapped.format):'Disabled'))+
        row(button('Back','funding'),primary('Continue to timeline','timeline'));
    }
    const ready = draft.milestones.length>0;
    return top+split('<h2>Project roadmap</h2>'+(ready?roadmap(draft,true):
      '<p>Generate a roadmap from your funding dates or add your first milestone.</p>'+primary('Generate timeline','fillTimeline'))+
      row(button(addIcon+' Add milestone','milestone:-1'),'')+actions(button('Back','rewards'),ready?primary('Submit for verification','verify'):'<button type="button" disabled>Submit for verification</button>'),
      '<h3>Before you submit</h3>'+['Project name, description, category','Target and duration','4 reward types',draft.milestones.length+' milestones']
        .map((note,j)=>item(j===0?'Project information':steps[j],note,j===3&&!ready?tag('Pending','gray'):tag('Ready'))).join('')+
        '<div class="notice">Crowdfunding opens only after project approval.</div>');
  }
  function roadmap(p,editable) {
    return p.milestones.map((m,i)=>item(editable?link(escape(m.name),'milestone:'+i):escape(m.name),
      dateLabel(m.date)+' · '+escape(m.info),status(i?'Planned':'Complete'),number(i+1,!i))).join('');
  }
  function milestoneForm() {
    return button('Back to timeline','timeline')+title(milestoneIndex<0?'Add milestone':'Edit milestone')+
      card(form('saveMilestone',field('Milestone','name',edit.name)+field('Date','date',edit.date,'date')+
        field('Deliverable','info',edit.info)+actions(milestoneIndex>=0 && draft.milestones.length>1?button('Remove','removeMilestone'):'',submit('Save milestone'))));
  }
  const personalize = {count:'Number of contributions',milestones:'Milestones supported',since:'Supporter since',
    community:'Community funder count',amountOpt:'Total amount donated (opt-in)',display:'Funder display name (opt-in)'};
  function rewardPreview() {
    const r = edit;
    if (rewardIndex===3) return row('<h3>Funder preview</h3>',tag('Sample data'))+
      `<small>Preview as Dinda · ${r.format}</small>
      <div class="story" style="background:${r.layout==='Minimal recap'?'#f2effa;color:#321a50':r.color};min-height:${r.format.includes('9:16')?384:216}px">
        ${row(`<img src="${mark}" width="18" alt="">`,'KREATIFAN')}
        <div>${r.display?'DINDA · ':''}YOUR SUPPORTER STORY</div>
        <h2>${escape(r.headline.replaceAll('{project_name}',()=>draft.name))}</h2>
        <div class="pair">${r.count?'<div><strong>03</strong><br>Contributions</div>':''}${r.milestones?'<div><strong>02</strong><br>Milestones</div>':''}</div>
        ${r.community?'Part of a community of 96 funders.':''} ${r.since?'Supporting since Nov 2026':''} ${r.amountOpt?'Rp 150.000':''}
        ${row('<span>'+escape(draft.name)+' / 2026</span>','<span>01 / 01</span>')}
      </div><hr><b>Funder sharing options</b><div>${tag('Instagram Story')} ${tag('Download PNG','blue')}</div>
      <small>Personal statistics are generated from confirmed contributions. Sharing is always optional.</small>`;
    return `<h3>Funder preview</h3><div class="notice">${r.type.toUpperCase()}<h2>${escape(r.name)}</h2></div>`+
      [`<strong>${rp(r.amount)}</strong><small>Minimum total contribution</small>`,
        `<strong>Locked until ${r.percent}%</strong>${bar(25)}<small>Unlock at ${rp(draft.goal*r.percent/100)}</small>`,
        '<small>Available after any confirmed donation.</small>'][rewardIndex]+
      `<p>${escape(r.info)}</p><hr>`+row('Access',rewardIndex?'All confirmed funders':'Eligible funders')+
      tag(r.enabled?['Ready to unlock','Notify on unlock','Sharing enabled'][rewardIndex]:'Manual delivery', 'green');
  }
  function rewardForm() {
    const i = rewardIndex, r = edit;
    const swatches = ['73cba72b08edde14','87856775272b6e5e','5ac5334957691648','1f83b3ebf2894aef'];
    const body = i===3 ? '<h3>Template settings</h3>'+
      pair(field('Template name','name',r.name),select('Release','release',r.release,['After campaign ends','Immediately']))+
      `<label>Choose a layout</label><div class="pair">${['Bold story','Minimal recap'].map(layout=>
        `<label class="inline card"><input type="radio" name="layout" value="${layout}" ${r.layout===layout?'checked':''}>
        ${tag('Aa',layout==='Bold story'?'':'blue')} ${layout}<img src="${asset}34a18aa1f1c3646b.svg" alt="" ${r.layout!==layout?'hidden':''}></label>`).join('')}</div>`+
      pair(`<label>Brand colours<span class="inline">${swatches.map(s=>`<img src="${asset}${s}.svg" alt="">`).join('')}
        <input type="color" name="color" value="${r.color}"> Change colour</span></label>`,
        select('Format','format',r.format,['Instagram Story · 9:16','Square · 1:1']))+
      field('Headline template','headline',r.headline)+'<hr><h4>Personalise with funder data</h4><div class="pair">'+
      Object.entries(personalize).map(([k,v])=>check(v,k,r[k])).join('')+'</div><hr>'+check('Make available to all confirmed funders','enabled',r.enabled,true)
      : '<h3>Reward details</h3>'+field('Reward title','name',r.name)+notes('Description','info',r.info)+
      [field('Minimum donation (IDR)','amount',r.amount,'number'),field('Unlock at (% of target)','percent',r.percent,'number'),
        '<p>Eligibility · Any confirmed donation</p>'][i]+
      '<hr><h4>Reward content</h4>'+select('Content type','type',r.type,['Digital download','Video','Supporter badge','Share card'])+
      upload('Replace',r,'')+check(['Release automatically','Notify all funders on unlock','Enable social sharing'][i],'enabled',r.enabled,true)+
      (i===2?check('Hide donation amount by default','hide',r.hide,true):'');
    return row(button('Back to rewards','rewards'),tag('Step 3 of 4'))+
      title('Edit '+['individual donation tier','collective funding milestone','social reward','Supporter Wrapped'][i],rewardInfo[i])+
      split(form('saveReward',body+actions(submit('Save '+['donation tier','milestone','social reward','template'][i]))),preview(rewardPreview()));
  }
  function verification() {
    const state = project.status;
    const review = state==='In review', rejected = state==='Rejected', approved = state==='Approved';
    const headline = review?title('Project verification','Track the review of your project before accepting donations.'):
      rejected?title('Revision required','Your project needs changes before crowdfunding can open.',primary('Revise project','revise')):
      approved?title('Project approved','Funding is not open yet.',primary('Launch crowdfunding','launch')):
      title('Campaign launched','Your campaign is live in the demo.',primary('Open project management','projects'));
    return (review||approved?row(button('Back to timeline','reviseTimeline'),''):'')+headline+
      split(`<h2>${escape(project.name)}</h2>${status(state)}<p>Submitted for initial project review</p><hr>`+
        item('Project submitted','Project details, funding, rewards and timeline received.',status('Complete'),number(1,true))+
        item(review?'Review in progress':'Review completed','The team reviews feasibility, budget and milestones.',tag(review?'In review':'Reviewed'),number(2,!review))+
        item('Verification result','Crowdfunding unlocks only after approval.',status(review?'Pending':rejected?'Rejected':'Approved'),number(3,!review&&!rejected))+
        '<hr><h3>Submission checklist</h3>'+item('Project information & funding',rp(project.goal),tag('Submitted'))+
        item('Rewards & timeline',project.milestones.length+' milestones',tag('Submitted'))+
        '<details><summary>Review submitted timeline</summary>'+roadmap(project,false)+'</details>',
        '<h3>Verification outcome</h3>'+(review?tag('If approved','green')+'<p>You may launch your crowdfunding campaign.</p><hr>'+
          tag('If rejected','red')+'<p>Revise your project and submit it again.</p>':
        rejected?tag('Funding locked','red')+'<p>Clarify your budget and milestone deliverables.</p>'+button('Edit funding setup','reviseFunding'):
        approved?tag('Ready to launch','green')+'<p>Launch your campaign to start accepting contributions.</p>':
          tag('Campaign active','green')+'<p>Keep your project updated and report fund usage during development.</p>'));
  }

  function projectRows() {
    const matches = projects.filter(p=>(filter==='All projects'||p.status===filter)&&p.name.toLowerCase().includes(query.trim().toLowerCase()));
    return matches.length ? table(['Project','Funds raised','Funding','Status','Action'],matches.map(p=>[
      `<div class="inline">${badge(p)}${projectCell(p)}</div>`,
      isLive(p)?detail(rp(p.raised),'of '+rp(p.goal)):'–',
      isLive(p)?`<div>${pct(p)}% funded${bar(pct(p))}</div>`:'–',
      status(p.status)+`<small>${isLive(p)?p.stage:({Approved:'Ready to launch',Rejected:'Revision required'})[p.status]||'Awaiting approval'}</small>`,
      button(isLive(p)?'Open project':'Check verification',openProject(p))
    ])) : '<p>No matching projects.</p>';
  }
  function projectList() {
    return title('Project Management','Select a project to open its management workspace.',primary(addIcon+' Create project','basics'))+
      card(row(`<input type="search" aria-label="Search projects" placeholder="Search projects..." value="${escape(query)}" style="max-width:360px">`,
      '<div class="tabs">'+['All projects','Active','Released'].map(f=>button(f+' ('+projects.filter(p=>p.status===f||f==='All projects').length+')','filter:'+f,filter===f?'selected':'')).join('')+'</div>')+
      '<div id="results">'+projectRows()+'</div>')+'<small>Each project has its own crowdfunding, progress updates and management tools.</small>';
  }
  const back = () => row(button('Back to project','workspace'),tag(escape(project.name)));
  function workspace() {
    const p = project;
    return row(button('Back to projects','projects'),tag('Selected project'))+
      `<div class="inline">${badge(p)}${title(escape(p.name),p.category+' '+status(p.status))}</div>`+
      stats([['Funding raised',rp(p.raised),'Goal '+rp(p.goal)],['Funders',p.support,'Confirmed supporters'],
        ['Funding progress',pct(p)+'%','Of campaign goal'],['Current stage',p.stage,'Project development']])+
      '<h3>Project workspace</h3><div class="three">'+[
        ['Edit project','Manage project details, status, milestones and analytics.','Current stage · '+p.stage,'Edit project','editProject','orange'],
        ['Crowdfunding','Monitor funding, manage balances and access financial transparency.','Funding progress · '+pct(p)+'%','Open crowdfunding','crowd','purple'],
        ['Progress updates','Publish development updates and track verification.','View and create project updates','Update Progress','update','blue']
      ].map(([label,sub,note,action,id,color])=>card(`<h3 style="border-left:4px solid var(--${color});padding:4px 10px">${label}</h3>
        <p>${sub}</p><hr><b>${note}</b>`+actions(button(action,id)))).join('')+'</div>'+
      card(row('<h3>Progress Activity</h3>','<small>Recent activity</small>')+'<hr>'+
        (p.sent?link(escape(p.sent.name)+' · Submitted for verification','progress'):
        p.raised?link(p.stage+' prototype · Progress update submitted for verification','progress'):'<p>No updates yet.</p>')+
        (p.milestones?'<details><summary>Project roadmap</summary>'+roadmap(p,false)+'</details>':''));
  }
  function projectEditor() {
    const p = project;
    return back()+title('Edit project','Edit the selected project’s information, development status and timeline.')+
      split(form('saveProject','<h3>Project information</h3>'+field('Project title','name',p.name)+
        select('Category','category',p.category,categories)+notes('Description','description',p.description)+
        pair(select('Project status','status',p.status,['Active','Released']),select('Development stage','stage',p.stage,stages))+
        '<hr><h3>Project milestones</h3>'+field('Next milestone','next',p.next||'Release preview · 02 Mar 2027')+
        actions(button('Cancel','workspace'),submit('Save changes'))),
        `<h3>Project analytics</h3><strong>${rp(p.raised)}</strong><small>Funding raised</small>${bar(pct(p))}
        <p>${pct(p)}% of campaign goal</p><hr><h2>${p.support} funders</h2><small>Confirmed supporters</small>`);
  }
  function crowd() {
    const p = project, available = Math.floor(p.raised/3);
    return back()+title('Crowdfunding','Monitor contributions and manage your funding balance.')+
      stats([['Raised to date',short(p.raised),pct(p)+'% of goal'],['Available balance',short(available),'Verified funds'],
        ['Pending release',short(p.raised-available),'Next quarter'],['Supporters',p.support,'Confirmed donations']],true)+
      split(`<h3>${escape(p.name)} · funding goal</h3><strong>${rp(p.raised)} / ${rp(p.goal)}</strong>${bar(pct(p))}
        <p>${pct(p)}% funded · ${p.days||61} days remaining</p><hr><h3>Fund allocation</h3>`+
        ['Art & design','Development','Production'].map((label,i)=>{
          const share = [45,35,20][i];
          return row(label,short(p.raised*share/100))+bar(share,['purple','blue','orange'][i]);
        }).join(''),
        '<h3>Disbursement schedule</h3>'+tag('Pending verification')+
        '<h2>'+dateLabel(p.end||'2027-03-02')+'</h2><p>Funds are released every three months after verification.</p><hr>'+
        item('Balance update','Last updated today',tag('Synced'))+item('Financial report','Required before release',tag('Pending'))+
        primary('Open financial transparency','finance'));
  }
  const expenses = () => project.raised ? [['Concept artwork','01 Dec',2000000,'Verified'],['Game assets','02 Dec',1250000,'Pending'],['Sound design','02 Dec',750000,'Draft']] : [];
  function finance() {
    const used = expenses().reduce((n,r)=>n+r[2],0), total = project.raised;
    return row(button('Back to crowdfunding','crowd'),'')+title('Financial transparency','Review expenses and share verified reports with your supporters.')+
      split('<h2>Fund usage</h2><div>'+tag(escape(project.name))+' '+tag('Dec 2026','blue')+'</div>'+
        (used?table(['Expense','Date','Amount','Status'],expenses().map(([n,d,a,s])=>[n,d,rp(a),s]))+button('Download Receipt','receipt'):'<p>No expenses yet.</p>'),
        `<h3>Funding allocation</h3><strong>${rp(total)}</strong><p>Total funds received</p><hr>
        <b>Used · ${rp(used)}</b>${bar(total?100*used/total:0,'orange')}
        <b>Remaining · ${rp(total-used)}</b>${bar(total?100*(total-used)/total:0,'blue')}
        <div class="notice">Reports are visible to funders after verification.</div>`);
  }
  function updateForm() {
    const u = project.update ??= {name:project.stage+' prototype is ready for playtesting',info:'We completed the first level and improved the movement system.',stage:project.stage};
    return back()+title('Progress update','Share weekly development progress with your funders.')+
      split(form('confirm','<h2>Create an update</h2>'+detail('Project',escape(project.name))+
        field('Update title','name',u.name)+notes('Development notes','info',u.info)+
        '<b>Photo / video attachments</b>'+upload('Add photo or video',u)+select('Milestone','stage',u.stage,stages)+
        actions(button('Save draft','save'),submit('Submit for verification'))),
        '<h3>Verification</h3>'+tag('Draft')+'<p>Your update will be reviewed before publication.</p>'+
        item('Weekly update','Due 03 Dec 2026',tag('Due soon'))+(project.sent?link('View previous update','progress'):''));
  }
  function confirmation() {
    const u = project.update;
    return title('Submit this update?','Review your progress update before sending it to the Kreatifan team.')+
      card('<h2>Review before submitting</h2>'+item(escape(u.name),escape(project.name)+' · Weekly update',tag('Draft · not submitted'))+
        detail('Development notes',escape(u.info))+row('Milestone',u.stage)+row('Attachments',escape(u.file||'None attached'))+
        media(u,'')+'<div class="notice">Once submitted, your update will be reviewed before publication.</div>'+
        actions(button('Back to edit','update'),primary('Yes, submit update','send')));
  }
  function submitted(isProduct) {
    const noun = isProduct?'Product':'Update';
    return title(noun+(isProduct?' submitted':' sent'),'Your '+noun.toLowerCase()+' has been submitted for verification.')+
      card('<h2>'+noun+' submitted successfully</h2>'+item(escape(isProduct?product.name:project.sent.name),
        isProduct?escape(product.project.name)+' · '+rp(product.price):escape(project.name)+' · '+project.sent.stage,tag('Awaiting verification'))+
        '<hr><h3>What happens next?</h3><p>In the full app, the Kreatifan team reviews your submission before publication. This demo stays in your browser.</p>'+
        item('Received','Awaiting review',tag('Pending'))+actions(isProduct?button('Back to products','products'):button('Back to project','workspace'),
          primary('View verification status',isProduct?'transactions':'progress')));
  }
  function progress() {
    const u = project.sent || {name:project.stage+' prototype is ready',info:'Development milestone reached.'};
    return back()+title('Progress verification','Follow your submitted updates and review feedback.',primary(addIcon+' New update','update'))+
      split('<h2>'+escape(u.name)+'</h2>'+tag('Submitted · In review')+'<p>'+escape(u.info)+'</p>'+media(u,'')+
        item('Update submitted','Your content and media have been received.',status('Complete'),number(1,true))+
        item('Review in progress','The team checks project progress and evidence.',tag('In review'),number(2))+
        item('Verification result','Approved updates will be published.',tag('Pending'),number(3)),
        '<h3>Review history</h3>'+item('Level preview','25 Nov · Notification sent',status('Approved'))+
        item('Character design v1','18 Nov · Revision requested',status('Rejected'))+
        '<hr><h3>Outcome notifications</h3><p>Review feedback, revise the update and submit it again.</p>'+button('Edit rejected update','retry'));
  }

  const countProducts = state => products.filter(p=>p.status===state).length;
  function productList() {
    return title('Product Management','View, add and update creative products in your marketplace.',primary(addIcon+' Add product','addProduct'))+
      stats([['Total products',products.length,'Across '+new Set(products.map(p=>p.project)).size+' projects'],
        ['Published',countProducts('Published'),'Available in marketplace'],['In review',countProducts('In review'),'Waiting for approval'],
        ['Needs revision',countProducts('Needs revision'),'Update and resubmit']],true)+
      card('<h3>Your products</h3><small>All products · including unpublished submissions</small>'+
        table(['Product','Price','Sold','Status','Actions'],products.map((p,i)=>[detail(escape(p.name),escape(p.project.name)),rp(p.price),p.sold,
          status(p.status),button(p.status==='In review'?'View status':p.status==='Published'?'View / edit':'Revise product','product:'+i)])))+
      '<small>Products are visible to funders only after successful verification.</small>';
  }
  function productPreview() {
    return '<h3>Product preview</h3>'+media(edit,`<div class="cover" style="background:var(--purple)">${escape(edit.project.name.split(' ')[0])}<small>Art prints · Vol. 01</small></div>`)+
      `<h3>${escape(edit.name)}</h3><h2 class="violet">${rp(edit.price)}</h2>${status(edit.status)}
      <div class="notice">Products appear in the public marketplace after approval.</div>`;
  }
  const backProducts = () => row(button('Back to products','products'),'');
  function productEditor() {
    return backProducts()+title(!product?'Publish a product':product.status==='Published'?'Update product':'Revise product',
      'Edit information, pricing and artwork for this product.')+
      split(form('submitProduct','<h2>Product details</h2><label>Project<select name="project">'+projects.map((p,i)=>
        isLive(p)?`<option value="${i}" ${p===edit.project?'selected':''}>${escape(p.name)}</option>`:'').join('')+'</select></label>'+
        field('Product name','name',edit.name)+field('Product information','info',edit.info)+field('Price (IDR)','price',edit.price,'number')+
        '<b>Final artwork / product photos</b>'+upload('Upload final artwork',edit,'')+
        actions(submit(product?'Submit changes for verification':'Submit product for verification'))),preview(productPreview()));
  }
  function transactions() {
    return backProducts()+title('Product verification & transactions','Track product verification, funding and marketplace receipts.')+
      split('<h3>Product verification</h3>'+products.map(p=>item(escape(p.name),escape(p.project.name),status(p.status))).join(''),
        '<h3>Verification notification</h3>'+tag('Approved','green')+'<p>Product published to marketplace.</p>'+tag('Rejected','red')+'<p>Review feedback and resubmit.</p>')+
      card('<h3>Recent transactions</h3>'+table(['Transaction','Type','Date','Amount','Status'],[
        ['KF-1206','Donation','02 Dec',rp(150000),status('Paid')],['KF-1205','Product purchase','02 Dec',rp(75000),status('Paid')],
        ['KF-1204','Donation','01 Dec',rp(50000),status('Paid')]]));
  }

  const screens = {
    overview, basics:createProject, funding:createProject, rewards:createProject, timeline:createProject,
    reward:rewardForm, milestone:milestoneForm, verification, projects:projectList, workspace, editProject:projectEditor,
    crowd, finance, update:updateForm, confirm:confirmation, sent:()=>submitted(false), progress,
    products:productList, product:productEditor, productSent:()=>submitted(true), transactions,
    activity:()=>title('Notifications')+card(events()),
    schedule:()=>title('Upcoming milestones')+card(events(true)+projects.filter(p=>p.milestones&&isLive(p)).map(p=>
      '<h3>'+escape(p.name)+'</h3>'+roadmap(p,false)).join('')),
    settings:()=>title('Settings')+card(form('profile',field('Display name','user',user)+actions(submit('Save changes')))),
    help:()=>title('Help & support')+card('<h3>Try Creator Studio</h3><p>Start with the sample project or replace its details. Set your goal, edit rewards and submit the timeline. Preview approval to launch the campaign, or try a rejection and revise the project.</p><p>This is a simulation. Files and edits stay on this page and reset on refresh. No payments or submissions are made.</p>'+actions(primary('Create project','basics')))
  };
  root.innerHTML = `<link rel="stylesheet" href="studio.css">
    <div class="studio-window">
    <aside class="stack"><div class="brand"><img src="${mark}" alt=""> Kreatifan
      <button class="menu" aria-label="Close menu" data-action="dismiss">${closeIcon}</button></div>
      ${tag('CREATOR STUDIO')}<small>WORKSPACE</small>
      ${Object.entries(navigation).map(([id,label])=>(id==='settings'?'<hr><small>ACCOUNT</small>':'')+button(label,id)).join('')}
      <div class="notice">From idea to release.<small>Your next idea starts here.</small></div>
    </aside><div class="shade" data-action="dismiss"></div>
    <main><header class="row">${button(studioIcon('M3 5h18M3 12h18M3 19h18'),'menu','menu')}<span class="crumb"></span>
      <div class="inline">${button('Search','search','plain')} · ${button('Notifications (3)','activity','plain')}
      <span class="name"></span>
      <button type="button" class="reset" data-action="reset" aria-label="Reset demo" title="Reset demo" aria-haspopup="dialog">${resetIcon}<span>Reset demo</span></button>
      ${button(closeIcon,'close','close')}</div></header>
      <div class="view stack"></div>
    </main><output hidden></output>
    </div>
    <section class="demo-controls" lang="id" aria-labelledby="demo-title" hidden>
      <div id="demo-title"><b>DEMO</b> Simulasikan hasil verifikasi</div>
      ${button(studioIcon('M4 12l5 5L20 6')+' Disetujui','approve')}
      ${button(closeIcon+' Ditolak','reject')}
    </section>
    <dialog class="reset-dialog" lang="id" aria-labelledby="reset-title" aria-describedby="reset-description">
      <h2 id="reset-title">Reset demo?</h2>
      <p id="reset-description">Semua draf dan perubahan selama demo akan dihapus. Creator Studio akan kembali ke halaman Overview dengan data awal.</p>
      <div class="actions">
        <button type="button" data-action="cancelReset" autofocus>Batal</button>
        ${primary('Reset demo','confirmReset')}
      </div>
    </dialog>`;
  const resetDialog = find('.reset-dialog');
  const demoControls = find('.demo-controls');
  const menuButton = find('header .menu');
  menuButton.setAttribute('aria-label','Workspace menu');
  matchMedia('(max-width:1050px)').addEventListener('change',()=>menu(false));
  find('.close').setAttribute('aria-label','Tutup Creator Studio');
  function toast(message) {
    const output = find('output');
    clearTimeout(toastTimer);
    output.textContent = message;
    output.hidden = false;
    toastTimer = setTimeout(()=>output.hidden=true,2600);
  }
  function menu(show) {
    find('aside').classList.toggle('open',show);
    menuButton.setAttribute('aria-expanded',String(show));
    find('main').inert = show;
    demoControls.inert = show;
    if (show) find('aside button').focus();
  }
  function render(next) {
    screen = next;
    demoControls.hidden = screen!=='verification' || project.status!=='In review';
    menu(false);
    find('output').hidden = true;
    const section = navigation[screen]?screen:
      ['funding','rewards','timeline','reward','milestone','verification'].includes(screen)?'basics':
      ['product','productSent','transactions'].includes(screen)?'products':
      ['activity','schedule'].includes(screen)?'overview':'projects';
    root.querySelectorAll('aside button').forEach(b=>{
      b.classList.toggle('selected',b.dataset.action===section);
      if (b.dataset.action===section) b.setAttribute('aria-current','page');
      else b.removeAttribute('aria-current');
    });
    const view = find('.view');
    view.innerHTML = screens[screen]();
    const heading = find('h1');
    find('.crumb').textContent = screen==='overview'?'Workspace / Overview':
      section==='basics'?'Create Project / '+(steps.find(s=>s.toLowerCase()===screen)||heading.textContent):
      navigation[section]+(section===screen?'':' / '+heading.textContent);
    find('.name').textContent = '· '+user;
    find('main').classList.toggle('white',screen==='basics');
    find('main').scrollTop = 0;
    if (find('[name=percent]')) find('[name=percent]').max = 100;
    if (find('[name=days]')) find('[name=days]').max = 3650;
    if (screen==='basics'||screen==='funding') syncStep();
    if (dialog.open) heading.focus({preventScroll:true});
  }

  // Keep the preview in sync without replacing focused fields.
  function currentData() {
    if (screen==='basics'||screen==='funding') return draft;
    if (screen==='update') return project.update;
    if (screen==='settings') return null;
    return edit;
  }
  function validateFunding() {
    const fields = find('form').elements;
    fields.max.setCustomValidity(draft.max < draft.min ? 'Maximum donation must cover the minimum.' : '');
    fields.min.setCustomValidity(draft.min > draft.goal ? 'Minimum donation exceeds the target.' : '');
    fields.end.setCustomValidity(draft.end && draft.start && draft.end<=draft.start?'End date must follow the start date.':'');
    fields.days.setCustomValidity(draft.start && draft.end && Date.parse(draft.end)-Date.parse(draft.start)!==draft.days*86400000 ?
      'Check the funding period and dates.' : '');
  }
  function syncStep() {
    const form = find('form');
    if (screen==='funding') validateFunding();
    const required = [...form.querySelectorAll('[required]')];
    const empty = required.some(input=>!input.value.trim());
    find('.demo-hint').hidden = !empty;
    find('.demo-hint span').textContent = required.some(input=>input.value.trim()) ?
      'Fill the remaining fields or use the example.' : 'Click an empty field to try the demo.';
    find('button[type=submit]').disabled = empty;
    if (screen==='basics') find('[data-action=save]').disabled = !draft.name.trim();
  }
  function fillExample() {
    if (screen!=='basics' && screen!=='funding') return;
    const form = find('form');
    for (const input of form.querySelectorAll('[required]')) {
      if (input.value.trim() || input.name==='end') continue;
      const key = input.name;
      draft[key] = example[key];
      input.value = draft[key];
      input.setCustomValidity('');
    }
    if (screen==='funding' && draft.days>0 && draft.days<=3650) {
      if (draft.end) {
        draft.days = (Date.parse(draft.end)-Date.parse(draft.start))/86400000;
        form.elements.days.value = draft.days;
      } else {
        draft.end = afterDays(draft.start,draft.days);
        form.elements.end.value = draft.end;
      }
    }
    syncStep();
    find('#preview').innerHTML = screen==='basics'?basicPreview():fundingPreview();
    toast('Example filled. You can edit the details.');
  }
  root.addEventListener('input',event=>{
    const input = event.target;
    if (input.type==='search') {
      query = input.value;
      find('#results').innerHTML = projectRows();
      return;
    }
    if (['text','textarea'].includes(input.type)) input.setCustomValidity(input.value.trim()?'':'Enter a value.');
    const data = currentData();
    if (!data) return;
    const key = input.name;
    if (input.type==='file') {
      const file = input.files[0];
      if (!file) return;
      data.file = file.name;
      find('[data-file]').textContent = file.name;
      data.image = data.video = '';
      if (['image/png','image/jpeg','image/webp'].includes(file.type)) data.image = URL.createObjectURL(file);
      if (file.type==='video/mp4') data.video = URL.createObjectURL(file);
      if (data.image || data.video) previewUrls.add(data.image || data.video);
    } else if (key==='project') data.project = projects[input.value];
    else if (input.type==='checkbox') data[key] = input.checked;
    else if (input.type==='number') data[key] = input.value===''?'':Number(input.value);
    else data[key] = input.value;
    if (screen==='funding') {
      if (key==='end'&&draft.start&&draft.end) {
        draft.days = (Date.parse(draft.end)-Date.parse(draft.start))/86400000;
        find('[name=days]').value = draft.days;
      } else if (['days','start'].includes(key)&&draft.start&&draft.days>0&&draft.days<=3650) {
        draft.end = afterDays(draft.start,draft.days);
        find('[name=end]').value = draft.end;
      }
    }
    if (screen==='basics'||screen==='funding') syncStep();
    if (key==='layout') root.querySelectorAll('[name=layout]').forEach(r=>r.parentElement.querySelector('img').hidden=!r.checked);
    const previews = {basics:basicPreview,funding:fundingPreview,reward:rewardPreview,product:productPreview};
    if (previews[screen]) find('#preview').innerHTML = previews[screen]();
  });
  root.addEventListener('submit',event=>{
    event.preventDefault();
    const task = event.target.dataset.submit;
    switch (task) {
      case 'funding':
      case 'rewards':
        if (checkStep()) render(task);
        return;
      case 'saveReward':
        draft.rewards[rewardIndex] = edit;
        return render('rewards');
      case 'saveMilestone':
        if (milestoneIndex<0) draft.milestones.push(edit);
        else draft.milestones[milestoneIndex] = edit;
        draft.milestones.sort((a,b)=>a.date.localeCompare(b.date));
        return render('timeline');
      case 'saveProject':
        Object.assign(project,edit);
        render('workspace');
        return toast('Project saved');
      case 'submitProduct':
        if (product) Object.assign(product,edit);
        else { product = edit; products.push(product); }
        product.status = 'In review';
        return render('productSent');
      case 'profile':
        user = event.target.elements.user.value;
        render('settings');
        return toast('Changes saved');
      default: render(task);
    }
  });
  function checkStep() {
    if (screen==='funding') validateFunding();
    return !find('form') || find('form').reportValidity();
  }
  function submitDraft() {
    if (screen!=='timeline'||!draft.milestones.length||!draft.rewards.length) return;
    if (draft.original) project = draft.original;
    else { project = {}; projects.unshift(project); }
    delete draft.original;
    Object.assign(project,draft,{status:'In review'});
    draft = newDraft();
    render('verification');
  }
  function navigate(action) {
    const [id,param] = action.split(':');
    const idx = Number(param);
    switch (id) {
      case 'close': return dialog.close();
      case 'reset': return resetDialog.showModal();
      case 'cancelReset': return resetDialog.close();
      case 'confirmReset':
        resetDialog.close();
        resetState();
        render('overview');
        return toast('Demo kembali ke kondisi awal.');
      case 'menu': return menu(true);
      case 'dismiss': menu(false); return menuButton.focus();
      case 'search':
      case 'projects':
        filter = 'All projects';
        query = '';
        render('projects');
        if (id==='search') find('[type=search]').focus();
        return;
      case 'filter': filter = param; return render('projects');
      case 'open':
      case 'workspace':
        if (param) project = projects[idx];
        return render(isLive(project)?'workspace':'verification');
      case 'editProject': edit = {...project}; return render(id);
      case 'weekly':
      case 'report': project = game; return render(id==='weekly'?'update':'finance');
      case 'step':
        if (idx>=0 && idx<steps.findIndex(s=>s.toLowerCase()===screen)) render(steps[idx].toLowerCase());
        return;
      case 'fill': return fillExample();
      case 'fillRewards':
        if (screen!=='rewards'||draft.rewards.length) return;
        draft.rewards = structuredClone(example.rewards);
        return render('rewards');
      case 'fillTimeline':
        if (screen!=='timeline'||draft.milestones.length) return;
        draft.milestones = exampleTimeline();
        return render('timeline');
      case 'timeline':
        if (screen==='milestone'||(screen==='rewards'&&draft.rewards.length)) render('timeline');
        return;
      case 'save': return toast('Draft saved for this page session');
      case 'reward':
        rewardIndex = idx;
        edit = {...draft.rewards[idx]};
        return render('reward');
      case 'milestone':
        milestoneIndex = idx;
        edit = idx<0 ? {name:'',date:draft.end,info:''} : {...draft.milestones[idx]};
        return render(id);
      case 'removeMilestone': draft.milestones.splice(milestoneIndex,1); return render('timeline');
      case 'verify': return submitDraft();
      case 'approve':
      case 'reject':
      case 'launch':
        if (screen!=='verification'||project.status!==(id==='launch'?'Approved':'In review')) return;
        project.status = {approve:'Approved',reject:'Rejected',launch:'Active'}[id];
        if (draft.original===project) draft = newDraft();
        return render('verification');
      case 'revise':
      case 'reviseTimeline':
      case 'reviseFunding':
        draft = {...structuredClone(project),original:project};
        return render(id==='revise'?'basics':id==='reviseFunding'?'funding':'timeline');
      case 'retry':
        project.update = {name:'Character design v1',info:'Revised character illustrations.',stage:project.stage};
        return render('update');
      case 'send':
        project.sent = project.update;
        delete project.update;
        return render('sent');
      case 'receipt': {
        const a = document.createElement('a');
        a.download = 'kreatifan-demo.csv';
        a.href = 'data:text/csv;charset=utf-8,'+encodeURIComponent('Expense,Date,IDR,Status\n'+expenses().map(r=>r.join(',')).join('\n'));
        return a.click();
      }
      case 'addProduct':
        product = null;
        edit = {...products[2],status:'Draft',sold:0,name:'Aksara — Art Print Collection'};
        return render('product');
      case 'product':
        product = products[idx];
        edit = {...product};
        return render(product.status==='In review'?'transactions':'product');
      default: render(id);
    }
  }
  root.addEventListener('click',event=>{
    if ((screen==='basics'||screen==='funding') && event.target.matches('form [required]') &&
        !event.target.value && [...find('form').querySelectorAll('[required]')].every(input=>!input.value)) {
      fillExample();
      if (event.target.type==='text'||event.target.type==='textarea') event.target.select();
      return;
    }
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action) navigate(action);
  });
  dialog.addEventListener('cancel',event=>{
    if (find('aside').classList.contains('open')) {
      event.preventDefault();
      menu(false);
      menuButton.focus();
    }
  });
  dialog.addEventListener('click',event=>{
    if (event.target===dialog) dialog.close();
  });
  dialog.addEventListener('close',()=>menu(false));
  function openStudio() {
    if (!find('h1')) render('overview');
    dialog.showModal();
    find('h1').focus({preventScroll:true});
  }
  document.querySelectorAll('#coba, .studio-preview').forEach(trigger=>{
    trigger.addEventListener('click',openStudio);
  });
})();
