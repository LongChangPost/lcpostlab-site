/* Static product walkthrough. All values are synthetic. This page has no login, API or payment integration. */
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
let zh = new URLSearchParams(location.search).get('lang')==='zh';
const l = (en,cn)=>zh?cn:en;
const icon = n=>'<svg class="ic i-'+n+'" aria-hidden="true"><use href="#i-'+n+'"></use></svg>';
const topnav=$('#links'), menu=$('#menu'), lang=$('#language'), layers=$('.layers');
const tabs=$$('.audience button'), info=$('#work'), demo=$('#sample'), reach=$('#reach');
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const translations=$$('[data-zh]').map(el=>[el,el.textContent,el.dataset.zh]);
const labels=$$('[data-aria-zh]').map(el=>[el,el.getAttribute('aria-label'),el.dataset.ariaZh]);
const entryRole=tabs.findIndex(t=>location.hash==='#'+t.id);
let role=Math.max(0,entryRole);
const fresh=()=>({service:0,stage:0,provider:0,issue:false,corrected:false,slot:0,scheduled:false});
let order=fresh();
const services=()=>[
  [l('Teammate booking','组队陪练'),l('Practice with a teammate for 60 minutes.','约一位队友，一起练习 60 分钟。'),'gamepad-2'],
  [l('Coaching','教练指导'),l('60 minutes of focused practice.','和教练练习指定技巧，时长 60 分钟。'),'users'],
  [l('Match review','对局复盘'),l('60 minutes of replay analysis.','分析对局录像，梳理练习要点，共 60 分钟。'),'chart-no-axes-combined']
];
const titles=()=>[
  [l('From booking to the final check.','从预约到确认，进度随时可查。'),l('Choose a service and follow the same booking through the shop and studio. Check the result or flag a problem before settlement.','选一项服务，看看店铺如何派单、工作室如何履约。确认前有疑问，可以直接反馈。')],
  [l('One place for every channel order.','不同渠道的订单，一处接单派单。'),l('Bring requests from partner channels into one queue. Check what the player asked for, assign an approved studio and follow delivery without chasing updates in chat.','把各个渠道的订单汇到一处。店铺核对玩家需求、接单，再派给通过线下筛选的工作室。进度跟着订单走，不必来回发消息确认。')],
  [l('From scheduling to settlement.','从排班到结算。'),l('Choose a time for the session, record how long it lasted and send the details to the player. If the player reports a problem, settlement waits until the studio resolves it and the player confirms.','工作室排好班，服务结束后把实际时长交给玩家核对。玩家提出异议时，先暂停结算。工作室处理完毕、玩家确认后，再与店铺结算。')]
];
function updateLocale(){
  document.documentElement.lang=zh?'zh-CN':'en';
  document.title=l('LC Post Lab — Game services, all in one place','LC Post Lab · 一站式游戏服务平台');
  translations.forEach(([el,en,cn])=>{el.textContent=l(en,cn)});
  labels.forEach(([el,en,cn])=>el.setAttribute('aria-label',l(en,cn)));
  lang.setAttribute('aria-label',l('切换到中文','Switch to English'));
  lang.querySelector('span').lang=l('zh-CN','en');
  lang.querySelector('span').textContent=l('中文','EN');
  updateLayers();
  render();
}
function updateLayers(){
  const open=$('.art').classList.contains('separated');
  layers.setAttribute('aria-pressed',String(open));
  layers.setAttribute('aria-label',l('Separate the LC logo layers','拆分 LC 标志图层'));
  layers.querySelector('span').textContent=open?l('Reassemble','重新组合'):l('View layers','分层查看');
}
const art=$('.art');
layers.addEventListener('click',()=>{art.classList.toggle('separated');updateLayers()});

function trackLogo(){
  const model=art.querySelector('.model');
  const turn=art.querySelector('.turn');
  const clamp=value=>Math.max(-1,Math.min(1,value));
  let gesture=null,blocked=false,returnTimer=0,tapSide=1;
  // Reuse the local face texture for the reflection, including in the offline page.
  model.querySelector('.glint').style.maskImage='url("'+model.querySelector('.face').src+'")';
  let x=0,y=0,goalX=0,goalY=0,frame=0,last=0;
  function draw(now){
    const elapsed=last?Math.min(64,now-last):16;
    const response=gesture?.dragging?32:(goalX===0 && goalY===0?112:78);
    const amount=1-Math.exp(-elapsed/response);
    x+=(goalX-x)*amount;
    y+=(goalY-y)*amount;
    const settled=Math.max(Math.abs(goalX-x),Math.abs(goalY-y))<.001;
    if(settled){x=goalX;y=goalY}
    model.style.setProperty('--mx',x.toFixed(4));
    model.style.setProperty('--my',y.toFixed(4));
    last=settled?0:now;
    frame=settled?0:requestAnimationFrame(draw);
  }
  function aim(u,v){
    goalX=u;goalY=v;
    if(!frame && (x!==u || y!==v))frame=requestAnimationFrame(draw);
  }
  function follow(event){
    if(event.pointerType!=='mouse' || reduce.matches || gesture || returnTimer)return;
    model.classList.add('lit');
    // Measure the fixed area so the moving artwork cannot move its own hit target.
    const rect=art.getBoundingClientRect();
    const axis=value=>clamp((value-.5)*2.4);
    aim(axis((event.clientX-rect.left)/rect.width),axis((event.clientY-rect.top)/rect.height));
  }
  function cancelReturn(){
    clearTimeout(returnTimer);
    returnTimer=0;
  }
  function center(){
    cancelReturn();
    if(gesture)blocked=true;
    gesture=null;
    model.classList.remove('lit');
    aim(0,0);
  }
  function reset(){
    center();
    cancelAnimationFrame(frame);
    frame=last=x=y=goalX=goalY=0;
    model.style.removeProperty('--mx');
    model.style.removeProperty('--my');
  }
  // Keep the hit area fixed. Native vertical scrolling and pinch zoom stay available.
  turn.hidden=false;
  turn.addEventListener('pointerdown',event=>{
    if(reduce.matches || !event.isPrimary || event.button!==0)return;
    cancelReturn();
    blocked=false;
    gesture={id:event.pointerId,left:event.clientX,top:event.clientY,
      startX:x,startY:y,travel:Math.min(112,turn.clientWidth*.27),dragging:false};
    turn.setPointerCapture(event.pointerId);
  });
  function drag(event){
    const g=gesture;
    if(!g || g.id!==event.pointerId)return;
    const dx=event.clientX-g.left,dy=event.clientY-g.top;
    if(!g.dragging){
      if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
      if(Math.abs(dy)>=Math.abs(dx)){center();return}
      g.dragging=true;
      blocked=true;
      model.classList.add('lit');
    }
    aim(clamp(g.startX+dx/g.travel),clamp(g.startY+dy/g.travel*.75));
  }
  turn.addEventListener('pointermove',drag);
  turn.addEventListener('pointerup',event=>{
    if(gesture?.id!==event.pointerId)return;
    drag(event);
    if(!gesture)return;
    // Let even a short flick reach its angle before easing back.
    const wasDragging=gesture.dragging;
    gesture=null;
    if(wasDragging)returnTimer=setTimeout(center,85);
    else center();
  });
  function interrupt(event){
    if(gesture?.id===event.pointerId)center();
  }
  turn.addEventListener('pointercancel',interrupt);
  turn.addEventListener('lostpointercapture',interrupt);
  window.addEventListener('pointerdown',event=>{
    if(gesture && gesture.id!==event.pointerId)center();
  },{capture:true,passive:true});
  turn.addEventListener('click',event=>{
    if(reduce.matches || (event.detail && blocked))return;
    cancelReturn();
    model.classList.add('lit');
    aim(tapSide,-.56);
    tapSide*=-1;
    returnTimer=setTimeout(center,310);
  });
  art.addEventListener('pointerenter',follow);
  art.addEventListener('pointermove',follow);
  art.addEventListener('pointerleave',event=>{
    if(event.pointerType==='mouse' && !gesture && !returnTimer)center();
  });
  art.addEventListener('pointercancel',event=>{
    if(event.pointerType==='mouse')center();
  });
  window.addEventListener('blur',center);
  window.addEventListener('resize',center);
  window.addEventListener('scroll',center,{passive:true});
  document.addEventListener('visibilitychange',reset);
  reduce.addEventListener('change',reset);
}
trackLogo();
function menuOpen(on){
  menu.setAttribute('aria-expanded',String(on));topnav.classList.toggle('open',on);
}
menu.addEventListener('click',()=>menuOpen(!topnav.classList.contains('open')));
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuOpen(false)});
document.addEventListener('focusin',e=>{if(!topnav.contains(e.target)&&!menu.contains(e.target))menuOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&topnav.classList.contains('open')){menuOpen(false);menu.focus()}});
function saveUrl(hash){
  try{
    const url=new URL(location.href);
    url.searchParams.set('lang',l('en','zh'));
    if(hash)url.hash=hash;
    history.replaceState(null,'',url);
  }catch{ /* file previews can restrict URL changes */ }
}
lang.addEventListener('click',()=>{zh=!zh;updateLocale();saveUrl()});
function selectRole(r,move){
  role=r;render();saveUrl(tabs[role].id);
  if(move)$('#platform').scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
}
tabs.forEach((t,r)=>{
  t.addEventListener('click',()=>selectRole(r,true));
  t.addEventListener('keydown',e=>{
    const index={ArrowRight:(r+1)%3,ArrowLeft:(r+2)%3,Home:0,End:2}[e.key];
    if(index===undefined)return;
    e.preventDefault();selectRole(index,false);tabs[index].focus();
  });
});
window.addEventListener('hashchange',()=>{
  const r=tabs.findIndex(t=>location.hash==='#'+t.id);
  if(r>=0){role=r;render()}
});
function action(id,label,style='primary'){
  return '<button type="button" data-act="'+id+'" class="'+(style==='ghost'?'ghost':'button '+style)+'">'+label+(style==='primary'?icon('arrow-right'):'')+'</button>';
}
const title=(a,b='')=>'<h3 tabindex="-1">'+a+'</h3>'+(b?'<p>'+b+'</p>':'');
const hint=s=>'<p class="hint">'+icon('badge-check')+'<span>'+s+'</span></p>';
const alertText=s=>'<p role="alert" class="hint warn">'+s+'</p>';
const bar=s=>'<div class="flow">'+s+'</div>';
const record=rows=>'<div class="record">'+rows.map(([a,b])=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>').join('')+'</div>';
const pick=(act,arr,selected,blocked=-1)=>'<div class="choices">'+arr.map(([a,b,ic],i)=>
  '<button type="button" data-act="'+act+i+'" class="choice" aria-pressed="'+(selected===i)+'"'+(blocked===i?' aria-disabled="true" aria-describedby="hold"':'')+'>'+icon(ic)+'<span>'+a+'<small>'+b+'</small></span>'+icon(blocked===i?'lock-keyhole':'check')+'</button>'
).join('')+'</div>';
const slots=['19:00–20:00','20:00–21:00'];
function render(){
  $('#role-tag').textContent=[l('Player demo','玩家演示'),l('Shop demo','店铺演示'),l('Studio demo','工作室演示')][role];
  const [head,desc]=titles()[role],service=services()[order.service][0];
  $('#role-title').textContent=head;$('#role-text').textContent=desc;
  info.setAttribute('aria-labelledby',tabs[role].id);
  tabs.forEach((t,i)=>{t.tabIndex=i===role?0:-1;t.setAttribute('aria-selected',String(i===role))});
  const level=order.stage;
  const studio=l('Studio ','工作室 ')+(order.provider===0?'A':'B');
  const states=[l('Not booked','待预约'),l('Shop review','店铺待接单'),l('Assign a studio','待派单'),order.scheduled?l('Scheduled','已排班'):l('Awaiting scheduling','待排班'),l('Session in progress','服务中'),l('Awaiting confirmation','待玩家确认'),l('Settled','已结算')];
  const status=order.issue?l('Needs review','待复核'):states[level];
  const current=level>=6?4:level>=5?3:level>=3?2:level>=1?1:0;
  $$('.track i').forEach((el,i)=>el.classList.toggle('reached',i<=current));
  const fields=[[l('Service','预约项目'),service],[l('Shop','合作店铺'),l('Shop 01','示例店铺 01')]];
  if(level>0)fields.push([l('Booked','约定时长'),l('60 min','60 分钟')]);
  if(level>=3)fields.push([l('Provider','服务商'),studio]);
  if(order.scheduled)fields.push([l('Time slot','预约时段'),slots[order.slot]]);
  if(order.issue){
    fields.push([l('Player reports','玩家反馈'),l('45 min delivered','已服务 45 分钟')],[l('Time to make up','需补足'),l('15 min','15 分钟')]);
  }else if(level>=5)fields.push([l('Delivered','完成时长'),order.corrected?l('45 + 15 min','45 + 15 分钟'):l('60 min','60 分钟')]);
  fields.push([l('Order status','订单状态'),status]);
  let html='',next='',notes='';
  const request=()=>action('example',l('Load a sample request','载入模拟订单'));
  const switchTo=r=>action('switch'+r,[l('View as player','切换到玩家'),l('View as shop','切换到店铺'),l('View as studio','切换到工作室')][r]);
  if(level===6){
    html=title(l('One completed order.','本单已完成。'),l('The player confirmed delivery. The shop and studio can now see the same settlement record.','玩家已确认服务完成，店铺和工作室查看的是同一笔结算记录。'))+record(fields);
    notes=hint(l('Player, shop and studio records agree.','玩家、店铺与工作室的记录一致。'));
    next=action('again',l('Try another service','再试一项服务'));
  }else if(role===0){
    if(level===0){
      html=title(l('Choose a service','你想体验什么服务？'),l('Choose one to start a sample order.','任选一项，体验一笔订单怎样完成。'))+pick('service',services(),order.service);
      notes=hint(l('Shop 01 passed the sample on-site review of staff and service standards.','示例店铺 01 已通过模拟线下筛选，服务人员和交付标准已核验。'));
      next=action('book',l('Book in demo','模拟预约'));
    }else if(level===5){
      html=title(l('Check your session','核对本次服务'),order.corrected?l('The studio added the missing 15 minutes. Check the updated record.','工作室已补足 15 分钟，请再次核对。'):l('Check the service before the shop and studio settle this order.','请先核对服务，确认后店铺才会和工作室结算。'))+record(fields);
      next=action('confirm',l('Confirm delivery','确认完成'))+action('flag',l('Report only 45 min received','反馈只服务了 45 分钟'),'ghost');
    }else{
      html=title(l('Your booking','我的预约'))+record(fields);
      notes=order.issue?alertText(l('Settlement paused. The studio needs to check the session record.','结算已暂停，等待工作室复核服务记录。')):hint(l('Booking received. You can follow the next step in the other view.','预约已收到，切换视角查看下一步。'));
      next=switchTo(level<3?1:2);
    }
  }else if(role===1){
    if(level===2){
      html=title(l('Assign a screened studio','选择已通过筛选的工作室'),service)+pick('provider',[
        [l('Studio A','工作室 A'),l('Screened on site · Evening slots','线下筛选通过 · 晚间可约'),'badge-check'],
        [l('Studio B','工作室 B'),l('Screened on site · By appointment','线下筛选通过 · 可预约时段'),'badge-check'],
        [l('Studio C','工作室 C'),l('On-site check pending','等待线下筛选'),'lock-keyhole']
      ],order.provider,2);
      notes='<p class="hint" id="hold">'+l('Pending providers are hidden from players and cannot receive orders.','待筛选商家不向玩家展示，无法派单。')+'</p>';
      next=action('dispatch',l('Assign to ','派给')+studio);
    }else if(!level){
      html=title(l('Channel orders','渠道接单'),l('Load a sample request or create one in the player view.','可直接载入一笔示例，也可到玩家端模拟预约。'))+record(fields.slice(0,2));
      next=request()+action('switch0',l('Start as player','从玩家端开始'),'ghost');
    }else{
      html=title(level===1?l('Incoming request','待处理订单'):l('Order progress','订单进度'))+record(fields);
      if(order.issue)notes=alertText(l('A player requested a review. Settlement is on hold.','玩家反馈了问题，结算已暂停。'));
      next=level===1?action('accept',l('Accept order','接单')):switchTo(level===5?0:2);
    }
  }else{
    html=title(l('Studio desk','工作室订单'),!level?l('Load an assigned example or follow a booking from the start.','可载入一笔已派单的示例，或从玩家端开始。'):'')+record(!level?fields.slice(0,2):fields);
    if(!level)next=request()+action('switch0',l('Start as player','从玩家端开始'),'ghost');
    if(level===1||level===2)next=switchTo(1);
    if(level===3){
      if(order.scheduled){
        next=action('start',l('Start session','开始服务'));
      }else{
        html=title(l('Schedule the session','安排服务时段'),studio+' · '+service)+
          pick('slot',slots.map(time=>[time,l('60 min · Available','60 分钟 · 可排班'),'users']),order.slot);
        notes=hint(l('The player and shop will see the confirmed time on this order.','确认排班后，玩家和店铺都能在这笔订单里看到时段。'));
        next=action('schedule',l('Confirm time','确认排班'));
      }
    }
    if(level===4){
      notes=order.issue?alertText(l('Settlement paused. Check the session with the player and provide the missing time.','结算已暂停。请和玩家核对时长，补完剩余服务后重新提交。')):hint(l('Attach the session record for player confirmation.','结单时附上服务记录，交由玩家确认。'));
      next=action('finish',order.issue?l('Make up 15 min and resubmit','补足 15 分钟并重新提交'):l('Send completion record','结单并提交记录'));
    }
    if(level===5)next=switchTo(0);
  }
  demo.innerHTML='<div class="demo-body">'+html+notes+bar(next)+'</div>';
}
function focusDemo(){
  const heading=demo.querySelector('h3');
  heading.focus({preventScroll:true});
  let box=$('.demo').getBoundingClientRect();
  const barHeight=$('header').getBoundingClientRect().height;
  if(box.top<barHeight||box.bottom>innerHeight) $('.demo').scrollIntoView({block:'start',behavior:'instant'});
}
demo.addEventListener('click',event=>{
  const button=event.target.closest('[data-act]');if(!button)return;
  const act=button.dataset.act;
  if(button.getAttribute('aria-disabled')==='true'){
    const hold=$('#hold');
    hold.textContent=l('Studio C is still awaiting its visit. Choose Studio A or B.','工作室 C 尚未通过线下筛选，请选择工作室 A 或 B。');
    hold.classList.add('warn');$('#updates').textContent=hold.textContent;return;
  }
  const choice=/^(service|provider|slot)(\d+)$/.exec(act);
  if(choice){
    order[choice[1]]=Number(choice[2]);
    render();
    demo.querySelector('[data-act="'+act+'"]').focus({preventScroll:true});return;
  }
  if(act.startsWith('switch'))role=Number(act.at(-1));
  else switch(act){
    case 'example':order.stage=role===1?1:3;break;
    case 'book':order.stage=1;role=1;break;
    case 'accept':order.stage=2;break;
    case 'dispatch':if(order.provider>1)return;order.stage=3;role=2;break;
    case 'schedule':order.scheduled=true;break;
    case 'start':if(!order.scheduled)return;order.stage=4;break;
    case 'finish':order.stage=5;role=0;order.corrected=order.issue;order.issue=false;break;
    case 'flag':order.stage=4;role=2;order.issue=true;break;
    case 'confirm':order.stage=6;break;
    case 'again':order=fresh();role=0;break;
    default:return;
  }
  selectRole(role,false);focusDemo();
  $('#updates').textContent=tabs[role].querySelector('strong').textContent+' · '+demo.querySelector('h3').textContent;
});
$('#reset').addEventListener('click',()=>{order=fresh();selectRole(0,false);focusDemo();$('#updates').textContent=l('Demo reset','演示已重置')});
function openContact(kind){
  const partner=kind==='partner';
  $('#dialog-title').textContent=partner?l('Partner with us','洽谈合作'):l('Contact LC Post Lab','联系 LC Post Lab');
  $('#dialog-copy').textContent=partner?l('Tell us about your shop or studio, the games you cover and the services you offer. An email starts a conversation. Providers still need an on-site review.','请简单介绍你的店铺或工作室、游戏品类和可提供的服务。邮件用于前期沟通，正式入驻前仍需通过线下筛选。'):l('What service would you like to see? The platform is in development. Please leave out passwords, game account details and payment information.','想在平台上找到什么服务？欢迎告诉我们。平台仍在开发中，请勿发送账号、口令或支付信息。');
  $('.copy-status').textContent='';
  $('#compose').href=$('#address').getAttribute('href')+'?subject='+encodeURIComponent(partner?l('LC Post Lab partnership','LC Post Lab 合作咨询'):l('A question for LC Post Lab','LC Post Lab 服务咨询'));
  reach.showModal();
}
$$('[data-contact]').forEach(el=>el.addEventListener('click',e=>{
  if(!reach.showModal||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();openContact(el.dataset.contact);
}));
$('#close-dialog').addEventListener('click',()=>reach.close());
reach.querySelector('.brand').addEventListener('click',()=>reach.close());
reach.addEventListener('click',e=>{
  if(e.target!==reach)return;
  let box=reach.getBoundingClientRect();
  if(e.clientX<box.x||e.clientX>box.right||e.clientY<box.y||e.clientY>box.bottom)reach.close();
});
$('#copy').addEventListener('click',async()=>{
  const status=$('.copy-status');
  try{
    await navigator.clipboard.writeText($('#address').textContent);
    status.textContent=l('Email address copied.','邮箱地址已复制。');
  }catch{
    const range=document.createRange();
    range.selectNodeContents($('#address'));getSelection().removeAllRanges();getSelection().addRange(range);
    status.textContent=l('Address selected. Use your device’s Copy command.','已选中邮箱地址，请手动复制。');
  }
});
[lang,menu,layers].forEach(el=>el.hidden=false);
updateLocale();
