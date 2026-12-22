'use strict';
(()=>{
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)], form=$('#plan'),kind=document.body.dataset.kind, select=$('#choice'), dialog=$('#review'), message=$('#message'),files=$$('.thumbpic').map(t=>t.getAttribute('src'));
let slide=0;
function show(n){
 slide=(n+3)%3;
 $('.mainpic').src=files[slide];$('.mainpic').alt=$$('.thumbpic')[slide].alt;if($('.insetpic'))$('.insetpic').alt=$$('.thumbpic')[(slide+1)%3].alt;
 if($('.insetpic'))$('.insetpic').src=files[(slide+1)%3];
 $('#position').textContent='0'+(slide+1)+' / 03';
}
$$('[data-slide]').forEach(b=>b.addEventListener('click',()=>show(slide+Number(b.dataset.slide))));
$$('img').forEach(im=>im.addEventListener('error',()=>{if(im.id==="bigimage")return;if(im.dataset.tried!==im.getAttribute('src')){im.dataset.tried=im.getAttribute('src');const fallback=files.find(f=>f!==im.getAttribute('src'));if(fallback&&!im.dataset.switched){im.dataset.switched='yes';im.src=fallback}}}));
function synced(){const n=select.selectedIndex;
if(kind==='container'){
 const a=$('#f0'),b=$('#f1');a.value=n===1?0:Math.max(1,+a.value);b.value=n===0?0:Math.max(1,+b.value)
}
if(kind==='camp'){
 const a=$('#f4'),b=$('#f5'),c=$('#f7');
 a.value=n===0?0:Math.max(1,+a.value);b.value=n===1?0:Math.max(1,+b.value);
 if(n===1)c.selectedIndex=3;else if(c.selectedIndex===3)c.selectedIndex=0;
}
$$('.option').forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));$('.sidepic').src=files[n];$('.sidepic').alt=$$('.thumbpic')[n].alt}
$$('.option').forEach((b,i)=>b.addEventListener('click',()=>{select.selectedIndex=i;synced();calc();$('#planner').scrollIntoView({block:'start'})}));
select.onchange=()=>{synced();calc()};
const date=(delta=0)=>new Date(Date.now()+7200000+86400000*delta).toISOString().slice(0,10);
$$('[data-date]').forEach(t=>{t.min=date();t.defaultValue=t.value=date(t.dataset.date==='D'?7:t.dataset.date==='E'?10:14)});
const lines=$('#lines'),solar=kind==='solar';
let seq=0;
function addline(what='',v='',w='',focus=false){
 const id=++seq, div=document.createElement('div');div.className='line';
 const labels=solar?['Appliance','Total watts','Hours / day']:['Room','Width (cm)','Drop (cm)'];
 for(let i=0;i<3;i++){const label=document.createElement('label');label.textContent=labels[i];
 const el=document.createElement('input');el.type=i?'number':'text';el.name=labels[i]+' '+id;el.defaultValue=el.value=[what,v,w][i];el.required=true;
 if(i){el.min='0.01';el.max=solar&&i===2?'24':solar?'999999':'5000';el.step='any';el.inputMode='decimal'}else{el.maxLength=40;el.placeholder=solar?'Appliance':'Room name'}
 label.append(el);div.append(label)}
 const rm=document.createElement('button');rm.type='button';rm.textContent='×';rm.setAttribute('aria-label','Remove row '+id);
 rm.onclick=()=>{if(lines.children.length>1){div.remove();lock();calc()}};div.append(rm);lines.append(div);lock();if(focus)div.querySelector('input').focus();
}
function lock(){const items=$$('.line button');items.forEach(b=>b.disabled=items.length<2);$('#addline').disabled=items.length>=12}
if(lines){
 (solar?[['Lights',40,5],['Router',12,8],['Television',80,3]]:[['Lounge',180,200],['Bedroom',140,150]]).forEach(a=>addline(...a));
 $('#addline').onclick=()=>{addline('','','',true);calc()}
}
const inputs=$$('#inputs input,#inputs select'),val=i=>inputs[i].value,N=i=>Number(val(i)||0),time=i=>{const [h,m]=val(i).split(':').map(Number);return h*60+m},duration=(a,b)=>{const t=(time(b)-time(a)+1440)%1440;return Math.floor(t/60)+'h '+(t%60?t%60+'min':'')},fmt=n=>Number(n.toFixed(2)).toLocaleString('en-US');
function calc(){
 for(let el of form.elements)el.setCustomValidity('');
 let r='',bad='';
 const sum=(...ix)=>ix.reduce((s,i)=>s+N(i),0);
 function error(i,reason){bad=reason;inputs[i].setCustomValidity(reason)}
 switch(kind){
 case 'car':{const t=(Date.parse(val(2))-Date.parse(val(0)))/60000+time(3)-time(1);if(t<=0)error(2,'Choose a return after pickup.');else r=Math.floor(t/1440)+'d '+Math.floor(t%1440/60)+'h '+(t%60?t%60+'min':'');break}
 case 'stay':{const n=(Date.parse(val(1))-Date.parse(val(0)))/86400000;if(n<1)error(1,'Check-out must follow check-in.');else r=n+' night'+(n>1?'s':'')+' · '+n*N(4)+' room-night'+(n*N(4)>1?'s':'');break}
 case 'clean':r=fmt(N(2)*N(3))+' m² across '+N(3)+' visits';break;
 case 'wash':r=sum(0,1,2,3)+' pieces';if(!sum(0,1,2,3))error(0,'Include at least one piece.');break;
 case 'soft':r=N(0)+' seats · '+sum(1,2,3)+' other items';if(!sum(0,1,2,3))error(0,'Include at least one item.');break;
 case 'event':r=Math.ceil(N(0)/N(1))+' tables · '+sum(0,2)+' chairs · '+N(0)+' settings';break;
 case 'sound':r=duration(4,5);if(val(4)===val(5))error(5,'Choose a different finish time.');break;
 case 'cater':r=sum(0,1)+' people · '+(sum(0,1)-N(2))+' standard meals';if(N(2)>sum(0,1))error(2,'Special meals cannot exceed the guest count.');break;
 case 'print':r=fmt(N(0)*N(1))+(N(0)*N(1)===1?' unit':' units');break;
 case 'spa':r=N(0)+' guest'+(N(0)>1?'s':'')+' · '+val(3)+' available';break;
 case 'solar':case 'blinds':{let n=0;for(let l of $$('.line')){const [a,b,c]=l.querySelectorAll('input');n+=Number(b.value)*Number(c.value)}
 r=solar?(n/1000).toFixed(3)+' kWh / day':lines.children.length+' windows · '+fmt(n/10000)+' m²';break}
 case 'courier':r=fmt(N(2)*N(3))+' kg · '+(N(2)*N(4)*N(5)*N(6)/1e6).toFixed(3)+' m³';break;
 case 'move':r=N(2)+' boxes · '+sum(3,4,5)+' large items';if(!sum(2,3,4,5))error(2,'Add at least one item.');break;
 case 'tyre':r=N(0)+'/'+N(1)+' R'+N(2)+' × '+N(3);break;
 case 'photo':r=duration(2,3);if(val(2)===val(3))error(3,'Select a different end time.');break;
 case 'tour':r=sum(0,1)+' visitors · '+duration(3,4);if(time(3)>=time(4))error(4,'Choose a departure later that day.');break;
 case 'cruise':r=sum(0,1)+(sum(0,1)===1?' place':' places')+' · '+(val(5)==='Request pickup'?'pickup requested':'own transport');break;
 case 'flower':r='$'+fmt(N(0)*N(1))+' for '+N(0)+(N(0)===1?' arrangement':' arrangements');break;
 case 'garden':r=fmt(N(0)*N(1))+' m² · '+N(2)+(N(2)===1?' visit':' visits')+' / month';break;
 case 'garage':r=(val(0).trim()||'Vehicle')+' · '+val(2);break;
 case 'valet':r=sum(0,1,2)+(sum(0,1,2)===1?' vehicle':' vehicles')+' · '+val(3);if(!sum(0,1,2))error(0,'Add at least one vehicle.');break;
 case 'washrate':{const price=[10,15,30][select.selectedIndex];r='$'+fmt(price*N(0))+' · '+N(0)+' × $'+price;break}
 case 'inspect':r=sum(0,1)+(sum(0,1)===1?' area':' areas')+' · '+val(2);if(!sum(0,1))error(0,'Include at least one area.');break;
 case 'camp':{const n=(Date.parse(val(1))-Date.parse(val(0)))/86400000;if(n<1)error(1,'Check-out must follow check-in.');else if(!sum(4,5))error(4,'Add at least one room or camping unit.');else if(N(5)&&val(7)==='No camping')error(7,'Select the type of camping setup.');else r=n+(n===1?' night':' nights')+' · '+[N(4)&&fmt(N(4)*n)+' room-nights',N(5)&&fmt(N(5)*n)+' camping unit-nights'].filter(Boolean).join(' · ');break}
 case 'gift':r=fmt(sum(0,1))+' kits · '+fmt(sum(0,1)*N(2))+' pieces';break;
 case 'boat':case 'safari':case 'retreat':case 'trailer':{
 const n=(Date.parse(val(1))-Date.parse(val(0)))/86400000;
 if(!Number.isFinite(n)||n<1)error(1,'Select a later return or departure.');else {
 const nights=n+(n===1?' night':' nights');
 if(kind==='trailer')r=fmt(N(2)*N(3)*N(4)/1e6)+' m³ · '+N(5)+' kg · '+nights;
 else if(kind==='safari')r=sum(2,3)+' guests · '+nights+' · '+N(5)+(N(5)===1?' outing':' outings');
 else if(kind==='boat')r=sum(2,3)+' guests · '+nights+' · '+N(4)+(N(4)===1?' cabin':' cabins');
 else r=nights+' · '+fmt(n*sum(2,3))+' guest-nights';
 }break}
 case 'desk':if(time(3)<=time(2))error(3,'Choose a finish later that day.');else r=fmt(N(0)*N(1)*(time(3)-time(2))/60)+' seat-hours · '+N(0)+' seats';break;
 case 'nursery':{const each=Math.floor(100*N(1)/N(2)+1e-9);if(each<1)error(2,'Shorten the spacing or increase row length.');else r=fmt(N(0)*each+N(3))+' plants · '+fmt(each)+' per row + '+N(3)+' spare';break}
 case 'trees':{const each=inputs[3].selectedIndex===0?Math.ceil(N(0)/N(1)-1e-9)+1:Math.floor(N(0)/N(1)+1e-9);r=fmt(each*N(2))+' trees · '+fmt(each)+' per line';if(each===0)error(1,'Spacing exceeds the available length.');break}
 case 'freight':r=fmt(N(2)*N(3)/1000)+' tonnes · '+(N(2)*N(4)*N(5)*N(6)/1e6).toLocaleString('en-US',{maximumFractionDigits:4})+' m³';break;
 case 'mart':{let i=select.selectedIndex;const mo=[250,300,400][i]*N(0);r='$'+fmt(mo*N(1))+' total · $'+fmt(mo)+'/month · '+fmt([18,24,16.5][i]*N(0))+' m²';break}
 case 'container':{let mo=125*N(0)+200*N(1);if(!mo)error(0,'Choose at least one container.');else r='$'+fmt(mo*N(2))+' total · $'+fmt(mo)+'/month';break}
 case 'storage':r=(N(0)*N(1)*N(2)*N(3)/1e6).toFixed(3)+' m³ · '+N(4)+(N(4)===1?' month':' months');break;
 case 'lesson':{const n=N(1)*N(2);r=fmt(n)+(n===1?' session':' sessions')+' · '+fmt(n*N(0))+' participant places';break}
 case 'river':if(val(0)===val(1))error(1,'Choose a different backup date.');else r=N(2)+(N(2)===1?' paddler':' paddlers')+' · '+val(5);break;
 case 'fleet':{let n=sum(0,1,2);if(!n)error(0,'Include a vehicle.');else r=n+(n===1?' vehicle':' vehicles')+' · up to '+Math.ceil(n/N(3))+' per day';break}
 case 'uniform':{let n=sum(0,1,2,3,4);if(!n)error(0,'Include at least one wearer.');else r=fmt(n*N(5))+' pieces · '+['S','M','L','XL','Other'].map((a,i)=>a+' '+fmt(N(i)*N(5))).join(' / ');break}
 case 'coach':if(Date.parse(val(6))<Date.parse(val(5)))error(6,'Return cannot be before departure.');else r=sum(0,1)+' seats · '+N(2)+' bags';break;
 case 'gear':{const a=Math.max(0,Math.ceil(N(0)/N(1))-N(3)),b=Math.max(0,N(0)-N(2));r=fmt(a)+(a===1?' tent':' tents')+' · '+fmt(b)+(b===1?' chair':' chairs');break}
 case 'tent':r=fmt(N(0)*N(1))+' m² · '+N(2)+' guests';break;
 case 'water':{const n=N(0)*N(1);if(N(2)>=100)error(2,'The tank is full. Enter a level below 100%.');else r=fmt(Math.round(n*(100-N(2))/100))+' L · '+fmt(n)+' L capacity';break}
 case 'fit':{
 let [w,d,a,b]=[0,1,2,3].map(N),ok=a<=w&&b<=d,turn=b<=w&&a<=d;
 const view=$('#footprint');view.hidden=![w,d,a,b].every(v=>v>0&&Number.isFinite(v));
 if(!view.hidden){
 if(!ok&&turn)[a,b]=[b,a];
 r=(ok&&turn?'Fits either way':ok?'Fits straight':turn?'Fits turned 90°':'Too large in both directions')+((ok||turn)?' · '+fmt(w-a)+' × '+fmt(d-b)+' cm remaining':'');
 const scale=215/Math.max(w,d,a,b),X=v=>130-scale*v/2,Y=v=>121-scale*v/2;
 for(const [id,u,v] of [['space',w,d],['piece',a,b]]){let rect=$('#'+id);for(let [k,m] of [['width',u*scale],['height',v*scale],['x',X(u)],['y',Y(v)]])rect.setAttribute(k,m)}
 $('#piece').setAttribute('fill',ok||turn?'#37947e':'#c85437');$('#fitcaption').textContent=(ok||turn?'Fits':'Exceeds the space')+' · '+fmt(a)+' × '+fmt(b)+' cm';
 }break}
 case 'park':r=sum(0,1)+' visitors';break;
 case 'gym':r=4*N(0)+' visits · '+fmt(N(0)*4*N(1)/60)+' hours';break;
 case 'ride':r=N(2)+(N(2)===1?' passenger':' passengers')+' · '+N(3)+(N(3)===1?' bag':' bags');break;
 case 'cake':r=sum(0,1)+' servings';break;
 case 'venue':r=N(2)+' guests · '+duration(4,5);if(val(4)===val(5))error(5,'Select a different end time.');if(val(0)===val(1))error(1,'Choose a different backup date.');break;
 case 'learn':{let w=Math.ceil(N(0)/N(1));r=w+' week'+(w===1?'':'')+' of lessons';break}
 }
 const invalid=[...form.elements].some(el=>el.willValidate&&!el.validity.valid);
 $('#result').textContent=bad||(invalid||/NaN|Infinity/.test(r)?'Check the details above':r.trim());
}
form.oninput=e=>{
 if((kind==='camp'&&['f4','f5'].includes(e.target?.id))||(kind==='container'&&['f0','f1'].includes(e.target?.id))){
 const a=kind==='camp'?N(4):N(0),b=kind==='camp'?N(5):N(1);
 if(a||b){
  const n=a&&b?2:kind==='camp'?(b?0:1):(a?0:1);
  select.selectedIndex=n;
  if(kind==='camp'){if(!b)inputs[7].selectedIndex=3;else if(inputs[7].selectedIndex===3)inputs[7].selectedIndex=0}
  $$('.option').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(n===i)));$('.sidepic').src=files[n];$('.sidepic').alt=$$('.thumbpic')[n].alt;
 }
 }
 calc()
};form.onchange=calc;calc();
function updateLink(){
 const number=document.body.dataset.wa;$('#send').href='https://wa.me/'+number+'?text='+encodeURIComponent(message.value.trim());
 $('#send').setAttribute('aria-disabled',String(!message.value.trim()));
}
form.onsubmit=ev=>{
 ev.preventDefault();calc();if(!form.reportValidity())return;
 const out=['Hello '+document.body.dataset.brand+', could you confirm availability and pricing for '+select.value.toLowerCase()+'?',''];
 for(let el of inputs)if(el.value.trim())out.push(el.name+' — '+el.value.trim());
 for(let line of $$('.line')){const [client,amount,extra]=[...line.querySelectorAll('input')].map(n=>n.value);out.push(client+' — '+amount+(solar?' W × ':' × ')+extra+(solar?' hours/day':' cm'))}
 out.push('',$('.total span').textContent+' — '+$('#result').textContent);
 const wanted=interests();if(wanted.length)out.push('Please also confirm '+wanted.map(t=>t.charAt(0).toLowerCase()+t.slice(1)).join(', ')+'.');
 if(form.elements.Notes.value.trim())out.push(form.elements.Notes.value.trim());out.push('Thank you.');
 message.value=out.join('\n');updateLink();$('#status').textContent='Nothing has been sent.';dialog.showModal();dialog.scrollTop=0;
};
message.oninput=updateLink;
$('#send').onclick=ev=>{if(!message.value.trim())ev.preventDefault()};
$('#edit').onclick=$('.close').onclick=()=>dialog.close();
$('#copy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(message.value);ok=true}catch{message.focus();message.select();try{ok=document.execCommand('copy')}catch{}}
 $('#status').textContent=ok?'Copied. Nothing has been sent.':'Select the message above and copy it.'};

// Branch-specific examples and draft tools.
const navtoggle=$('#navtoggle'),fly=$('#fly');
function menu(open){fly.hidden=!open;navtoggle.setAttribute('aria-expanded',String(open))}
navtoggle.onclick=()=>menu(fly.hidden);
fly.onclick=()=>menu(false);
document.addEventListener('click',e=>{if(!e.target.closest('header')&&!fly.hidden)menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!fly.hidden){menu(false);navtoggle.focus()}});
matchMedia('(min-width:1101px)').addEventListener('change',()=>menu(false));
const copyPhone=$('[data-num]');
copyPhone.onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(copyPhone.dataset.num);ok=true}catch{
 const t=document.createElement('textarea');t.value=copyPhone.dataset.num;document.body.append(t);t.focus();t.select();try{ok=document.execCommand('copy')}catch{}t.remove()}
 if(!ok)window.prompt('Copy number',copyPhone.dataset.num);
 copyPhone.textContent=ok?'Copied ✓':'Copy number';setTimeout(()=>copyPhone.textContent='Copy number',2200)
};
function interests(){return $$('.topic[aria-pressed=true]').map(el=>el.dataset.value)}
function summarize(){
 const a=interests(),note=$('#included');note.replaceChildren();note.hidden=!a.length;
 if(a.length){let item=document.createElement('b');item.textContent='Ask about';note.append(item)}
 for(let question of a){
  let btn=document.createElement('button');btn.type='button';btn.textContent=question+' ×';btn.setAttribute('aria-label','Remove '+question);btn.onclick=()=>{$$('.topic').find(b=>b.dataset.value===question).click()};note.append(btn)
 }
 $('#goquestions').firstChild.textContent=a.length?'Include '+a.length+' question'+(a.length===1?'':'s')+' ':'Continue to request ';
}
$$('.topic').forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));summarize()});
const light=$('#light'),shots=$$('.shot'),big=$('#bigimage');let still=0,previous=null;
function viewpic(i){
 still=(i+shots.length)%shots.length;const im=shots[still].querySelector('img');big.src=im.src;big.alt=im.alt;
 $('#caption').textContent=(still+1)+' / '+shots.length+'   ·   '+im.alt;
}
for(const b of shots)b.onclick=()=>{previous=b;viewpic(+b.dataset.number);light.showModal()};
$('#prevpic').onclick=()=>viewpic(still-1);$('#nextpic').onclick=()=>viewpic(still+1);
$('#shut').onclick=()=>light.close();light.onclose=()=>previous?.focus({preventScroll:true});
light.addEventListener('keydown',ev=>{if(ev.key==='ArrowLeft')viewpic(still-1);if(ev.key==='ArrowRight')viewpic(still+1)});
function swipe(el,cb){
 let pos=null;
 el.addEventListener('touchstart',e=>{pos=e.touches.length===1?e.touches[0]:null},{passive:true});
 el.addEventListener('touchend',e=>{if(!pos)return;const dx=e.changedTouches[0].clientX-pos.clientX,dy=e.changedTouches[0].clientY-pos.clientY;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.65)cb(dx>0?-1:1);pos=null},{passive:true})
}
swipe(big,delta=>viewpic(still+delta));swipe($('.mainpic'),delta=>show(slide+delta));
const demo=$('#quick'),scale=$('#range'),action=$('#apply'),params=demo.dataset;
const decimals=v=>parseFloat(v.toFixed(3)).toLocaleString('en-US',{maximumFractionDigits:3});
function drawfigure(mode,t,n){
 const opaque='fill="currentColor" stroke="none"',path=s=>'<path d="'+s+'"/>',round=(x,y,r,f='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+f+'/>',loop=(len,cb)=>Array.from({length:len},(_,i)=>cb(i)).join(''),rot=(x,a,cx=60,cy=55)=>'<g transform="rotate('+a+' '+cx+' '+cy+')">'+x+'</g>';
 let svg='';
 switch(mode){
 case 'road':{
  let x=18+84*t,y=88-66*t;
  svg=path('M18 88 Q 9 54 57 55 T102 22')+round(18,88,5)+round(102,22,5);
  const k=96*t;let h=(t<.5?2*t:2*t-1);
  x=t<.5?18*(1-h)**2+18*h*(1-h)+57*h*h:57*(1-h)**2+210*h*(1-h)+102*h*h;
  y=t<.5?88*(1-h)**2+108*h*(1-h)+55*h*h:55*(1-h)**2+112*h*(1-h)+22*h*h;
  svg+=round(x,y,6,opaque)+round(x,y,12)+path('M13 22h27M13 29h16M80 88h26M90 81h16');break}
 case 'wave':svg=loop(18,i=>{let h=5+(8+32*t)*(.5+.5*Math.sin(i*.82+t*5));return path('M'+(9+i*6)+' '+(55-h)+'v'+(2*h))});break;
 case 'sun':svg=round(60,55,17+t*9)+loop(20,i=>rot(path('M60 23V'+(16-10*t)),i*18+30*t));break;
 case 'moon':svg=path('M85 86A37 37 0 1 1 48 20A45 45 0 0 0 85 86Z')+loop(Math.max(1,Math.round(8*t)),i=>{let x=[73,91,63,100,85,75,99,66][i],y=[27,42,56,65,14,68,25,41][i];return path('M'+(x-3)+' '+y+'h6M'+x+' '+(y-3)+'v6')});break;
 case 'water':{
  let line=91-t*72;svg='<rect x="25" y="12" width="70" height="86" rx="12"/>'+loop(6,i=>path('M25 '+(25+12*i)+'h8'))+path('M38 12V6h43v6')+'<path d="M29 '+line+'q14 -5 30 0t32 0V88q0 6 -8 6H37q-8 0 -8 -6Z" fill="currentColor" opacity=".45"/>';break}
 case 'window':svg=path('M9 20H111V88H9ZM9 96v6m102-6v6M9 99h102')+'<rect x="15" y="33" width="'+(23+67*t)+'" height="47" fill="currentColor" fill-opacity=".22"/>'+path('M15 26v-2m90 2v-2');break;
 case 'table':svg=round(60,55,32)+loop(8,i=>rot('<rect x="52" y="8" width="16" height="9" rx="2" '+(i<Math.ceil(8*(.1+.9*t))?opaque:'')+'/>',45*i))+round(60,55,9);break;
 case 'tyre':svg=round(60,55,45)+round(60,55,30)+round(60,55,7)+loop(6,i=>rot(path('M60 47V25'),i*60+85*t))+loop(28,i=>rot(path('M53 16l8 -4'),i*360/28+85*t));break;
 case 'pile':svg=loop(3+Math.round(t*5),i=>'<g transform="translate(0,'+(-i*7)+')">'+path('M14 75 60 54 106 75 60 96Z')+'</g>');break;
 case 'flower':svg=loop(7,i=>rot('<ellipse cx="60" cy="31" rx="'+(6+t*6)+'" ry="22"/>',360*i/7+30*t))+round(60,55,8,opaque);break;
 default:{let cols=mode==='week'?7:5,rows=4,gap=mode==='week'?14:20;
 svg=loop(cols*rows,i=>{const f=mode==='week'?i%7<n:i<1+Math.round((cols*rows-1)*t);return '<rect x="'+(12+(i%cols)*gap)+'" y="'+(17+21*Math.floor(i/cols))+'" width="'+(gap-5)+'" height="15" rx="2" '+(f?opaque:'')+'/>'})}
 }
 $('.figure').innerHTML='<svg viewBox="0 0 120 110" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+svg+'</svg>';
}
function quickresult(){
 const n=+scale.value,op=params.operation,t=(n-scale.min)/(scale.max-scale.min);
 let result=op==='gap'?260-n:op==='litres'?50*(100-n):op==='ends'?n/5+1:op==='inv10'?Math.ceil(10/n):op[0]==='/'?Math.ceil(n/+op.slice(1)):op[0]==='+'?n+Number(op):n*Number(op);
 const suffix=$('.resulttext>span');suffix.textContent=op==='gap'&&result<0?'cm too wide':suffix.dataset.unit;
 if(result===1)suffix.textContent=suffix.textContent.replace(/^(hours|garments|seats|tables|minutes|pieces|visitors|weeks|places|plants|trees|sessions|cars|guests|vehicles|tyres|desks|boxes|participants|adult guests|medium garments|two-person tents)\b/,s=>s==='boxes'?'box':s.slice(0,-1));
 $('#quickout').textContent=decimals(Math.abs(result));$('#level').textContent=decimals(n);
 demo.style.setProperty('--range',100*t+'%');drawfigure(params.mode,t,n);return result;
}
scale.oninput=quickresult;quickresult();
const setup={
 clean:{2:100},event:{1:8},cater:{1:0,2:0},print:{1:2},stay:{2:4,3:0,4:2},spa:{3:'60 min'},courier:{3:2},park:{1:4},cake:{1:2},learn:{0:10},cruise:{1:1},flower:{0:3},garden:{1:10},valet:{1:1,2:0},inspect:{1:2},camp:{2:4,3:0,4:0,5:2},gift:{1:0,2:3},boat:{2:6,3:0},retreat:{2:4,3:0},safari:{2:2,3:0},desk:{1:1,2:'10:00',3:'16:00'},nursery:{1:4,2:30,3:0},trees:{1:5,2:1,3:'One at each end'},freight:{3:300},mart:{0:1},container:{0:1,1:0},storage:{1:50,2:40,3:40},lesson:{0:1,2:4},fleet:{1:0,2:0,3:2},uniform:{0:0,2:0,3:0,4:0,5:2},coach:{0:4},gear:{1:2,2:0,3:0},tent:{1:8},water:{0:5000,1:1},fit:{0:260,1:210,3:90,4:'Sofa'},trailer:{3:100,4:100}};
function linesState(){return $$('.line').map(row=>[...row.querySelectorAll('input')].map(el=>el.value))}
function snapshot(){return {choice:select.selectedIndex,values:inputs.map(v=>v.value),notes:form.elements.Notes.value,rows:linesState(),wants:interests(),label:select.value,result:$('#result').textContent}}
function restore(s){
 select.selectedIndex=s.choice;inputs.forEach((el,i)=>el.value=s.values[i]);form.elements.Notes.value=s.notes;
 if(lines){lines.replaceChildren();seq=0;s.rows.forEach(row=>addline(...row))}
 $$('.topic').forEach(b=>b.setAttribute('aria-pressed',String(s.wants.includes(b.dataset.value))));summarize();
 synced();calc();$('#applied').hidden=true;$('#planner').scrollIntoView({block:'start'})
}
let undo=null;action.onclick=()=>{
 const n=+scale.value,r=quickresult(),field=params.field;
 if(lines&&lines.children.length>=12){$('#applied').textContent='The list is full. Remove a row to add this example.';$('#applied').hidden=false;$('#planner').scrollIntoView();return}
 undo=snapshot();
 if(['mart','container','camp','washrate'].includes(kind))select.selectedIndex=0;
 if(kind==='fit')select.selectedIndex=0;
 for(const [i,v] of Object.entries(setup[kind]||{}))inputs[i].value=v;
 if(field==='load')addline('Example appliance',60,n);
 else if(field==='opening')addline('Extra window',n,150);
 else if(field.startsWith('period>')){
  const base=val(0)||date(7);inputs[0].value=base;inputs[+field.split('>')[1]].value=new Date(Date.parse(base)+n*86400000).toISOString().slice(0,10);
  if(kind==='car')inputs[3].value=inputs[1].value;
 }else if(field.startsWith('time>')){
  const j=+field.split('>')[1],h=kind==='sound'?18:10;inputs[j-1].value=h+':00';inputs[j].value=String((h+n)%24).padStart(2,'0')+':00';
 }else if(field.startsWith('*'))inputs[+field.slice(1)].value=r;
 else inputs[+field].value=n;
 if(kind==='ride')inputs[3].value=n;
 synced();calc();
 const msg=$('#applied'),back=document.createElement('button');back.type='button';back.textContent='Undo';back.onclick=()=>restore(undo);
 msg.replaceChildren(document.createTextNode('Example applied. You can edit the details. '),back);msg.hidden=false;
 $('#planner').scrollIntoView({block:'start'});
};
let versions=[];
function displayCurrent(){
 const title=$('#liveplan');title.textContent=select.value;$('#livecount').textContent=$('#result').textContent;
}
const el=(tag,txt)=>{const node=document.createElement(tag);node.textContent=txt;return node};
function displaySaved(){
 const parent=$('#memories');parent.replaceChildren();
 if(!versions.length){parent.append(el('p','Save your first version to compare the totals here.'));return}
 versions.forEach((s,i)=>{
  const entry=document.createElement('div');entry.className='planbox';
  const top=el('span','Saved '+(i+1));top.className='fine';entry.append(top,el('b',s.label),el('span',s.result));
  const fields=document.createElement('details');fields.append(el('summary','See details'));
  const list=document.createElement('ul');s.values.forEach((value,j)=>{if(value)list.append(el('li',inputs[j].name+' · '+value))});
  for(const row of s.rows)list.append(el('li',row.join(' · ')));
  if(s.wants.length)list.append(el('li',s.wants.join(', ')));if(s.notes)list.append(el('li',s.notes));fields.append(list);
  const use=el('button','Use saved version'),remove=el('button','Remove');use.type=remove.type='button';
  use.onclick=()=>restore(s);remove.onclick=()=>{versions.splice(i,1);displaySaved()};
  const actions=el('div','');actions.className='duo';actions.append(use,remove);entry.append(fields,actions);parent.append(entry)
 });
}
function savePlan(){
 calc();if(!form.reportValidity())return;
 const s=snapshot();let message='Version saved.';
 if(versions.some(t=>JSON.stringify(t)===JSON.stringify(s)))message='This version is already saved.';
 else if(versions.length===2)message='Two versions saved. Remove one to keep another.';
 else versions.push(s);
 displaySaved();$('.savedstatus').textContent=message;$('#compare').scrollIntoView({block:'start'});
}
$('#keep').onclick=$('.remember').onclick=savePlan;
new MutationObserver(displayCurrent).observe($('#result'),{childList:true,subtree:true,characterData:true});
displayCurrent();displaySaved();
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const reveal=new IntersectionObserver(events=>events.forEach(ev=>{if(ev.isIntersecting){ev.target.classList.add('arrived');reveal.unobserve(ev.target)}}),{rootMargin:'40px 0px'});
 $$('.space h2,.feature-image,.mosaic,.choices .option').forEach(e=>reveal.observe(e))
}

})();