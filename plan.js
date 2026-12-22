'use strict';
(()=>{
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)], form=$('#plan'),kind=document.body.dataset.kind, select=$('#choice'), dialog=$('#review'), message=$('#message'),files=$$('.thumbpic').map(t=>t.getAttribute('src'));
let slide=0;
function show(n){
 slide=(n+3)%3;
 $('.mainpic').src=files[slide];
 if($('.insetpic'))$('.insetpic').src=files[(slide+1)%3];
 $('#position').textContent='0'+(slide+1)+' / 03';
}
$$('[data-slide]').forEach(b=>b.addEventListener('click',()=>show(slide+Number(b.dataset.slide))));
$$('img').forEach(im=>im.addEventListener('error',()=>{if(im.dataset.tried!==im.getAttribute('src')){im.dataset.tried=im.getAttribute('src');const fallback=files.find(f=>f!==im.getAttribute('src'));if(fallback&&!im.dataset.switched){im.dataset.switched='yes';im.src=fallback}}}));
function synced(){const n=select.selectedIndex;
if(kind==='container'){
 const a=$('#f0'),b=$('#f1');a.value=n===1?0:Math.max(1,+a.value);b.value=n===0?0:Math.max(1,+b.value)
}
if(kind==='camp'){
 const a=$('#f4'),b=$('#f5'),c=$('#f7');
 a.value=n===0?0:Math.max(1,+a.value);b.value=n===1?0:Math.max(1,+b.value);
 if(n===1)c.selectedIndex=3;else if(c.selectedIndex===3)c.selectedIndex=0;
}
$$('.option').forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));$('.sidepic').src=files[n]}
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
 case 'print':r=fmt(N(0)*N(1))+' units';break;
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
 case 'ride':r=N(2)+' passengers · '+N(3)+' bags';break;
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
  $$('.option').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(n===i)));$('.sidepic').src=files[n];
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
 if(form.elements.Notes.value.trim())out.push(form.elements.Notes.value.trim());out.push('Thank you.');
 message.value=out.join('\n');updateLink();$('#status').textContent='Nothing has been sent.';dialog.showModal();dialog.scrollTop=0;
};
message.oninput=updateLink;
$('#send').onclick=ev=>{if(!message.value.trim())ev.preventDefault()};
$('#edit').onclick=$('.close').onclick=()=>dialog.close();
$('#copy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(message.value);ok=true}catch{message.focus();message.select();try{ok=document.execCommand('copy')}catch{}}
 $('#status').textContent=ok?'Copied. Nothing has been sent.':'Select the message above and copy it.'};
})();
