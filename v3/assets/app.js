'use strict';
(() => {
const LEGACY='https://script.google.com/macros/s/AKfycbw16uIy7XnpAQ6TLs86Ws-hB9075-vcNuf8lKqvA7qSEgbzf0yfRx0gpLp2SI_S8pA5/exec';
const root=document.querySelector('#main'), top=document.querySelector('#topnav'), cache=new Map();
let profiles=[], serial=0, view='grid', search='', neighborhood='';
const labels={'little-things':'the little things','playlist':'on repeat','superlatives':'the trophy cabinet','by-the-numbers':'by the numbers','travel':'places & postcards','personality':'personality','lifestyle':'lifestyle','interview':'the interview','scrapbook':'the scrapbook','current-era':'current era'};
const e=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==''&&text!=null)n.textContent=tag==='option'?String(text).toLowerCase():String(text);return n;};
const add=(p,...n)=>{p.append(...n.filter(Boolean));return p;};
const link=(text,href,cls='')=>{const n=e('a',cls,text);n.href=href;return n;};
const button=(text,fn,cls='')=>{const n=e('button',cls,text);n.type='button';n.onclick=fn;return n;};
const path=(id,section='overview',collection='')=>`#/muse/${encodeURIComponent(id)}/${section}${collection?'/'+encodeURIComponent(collection):''}`;
const legacy=(id='',section='')=>{const u=new URL(LEGACY);if(id){u.searchParams.set('page','biography');u.searchParams.set('character',id);if(section)u.searchParams.set('section',section);}return u.href;};
const livePage=page=>{const u=new URL(LEGACY);u.searchParams.set('page',page);return u.href;};
const opportunity=(id,section,item,plot='')=>{const u=new URL(legacy(id,section));u.searchParams.set('opportunity',item);if(plot)u.searchParams.set('plot',plot);return u.href;};
const safeUrl=v=>{try{const u=new URL(v);return u.protocol==='https:'?u.href:'';}catch{return '';}};
const palette=(n,p)=>{for(const k of ['primary','light','dark'])if(/^#[0-9a-f]{6}$/i.test(p[k]||''))n.style.setProperty('--'+k,p[k]);return n;};
const portrait=(p)=>{const fallback=()=>e('div','portrait placeholder',p.name.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase());const u=safeUrl(p.portrait);if(!u)return fallback();const img=e('img','portrait');img.src=u;img.alt=p.name;img.loading='lazy';img.decoding='async';img.onerror=()=>img.replaceWith(fallback());return img;};
const age=d=>{const m=String(d||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return '';const n=new Date();return n.getFullYear()-Number(m[1])-(n.getMonth()+1<Number(m[2])||n.getMonth()+1===Number(m[2])&&n.getDate()<Number(m[3])?1:0);};
const date=d=>{const m=String(d||'').match(/^\d{4}-\d{2}-\d{2}$/);return m?new Intl.DateTimeFormat('en-US',{dateStyle:'long',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z')).toLowerCase():d;};
async function get(file){if(!cache.has(file)){cache.set(file,fetch('data/'+file,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('Data unavailable ('+r.status+')');return r.json();}).catch(err=>{cache.delete(file);throw err;}));}return cache.get(file);}
const file=(id,f)=>get('characters/'+encodeURIComponent(id)+'/'+f);
const optional=async(id,f)=>{try{return await file(id,f);}catch{return null;}};
const fact=(k,v)=>v?add(e('div','fact'),e('strong','',k),e('p','',v)):null;
const panel=(title,...children)=>add(e('section','panel'),title?e('h2','',title):null,...children);
const shortcut=(title,desc,href)=>add(link('',href,'shortcut'),e('strong','',title),e('p','muted',desc));
const title=(text,sub='')=>add(e('div','intro'),add(e('div'),e('h1','',text),sub?e('p','',sub):null));
const notice=(text)=>e('p','notice',text);
const prose=(blocks=[])=>{const n=e('div','prose');let ul=null;for(const b of blocks){if(!b.text)continue;if(b.kind==='bullet'){if(!ul){ul=e('ul');n.append(ul);}const li=e('li','',b.text);li.style.marginLeft=Math.min(Number(b.level)||0,3)*18+'px';ul.append(li);}else{ul=null;n.append(e(b.kind==='heading'?'h3':'p','',b.text));}}return n;};
const factsFrom=(blocks=[])=>{const result=[];let current=null;for(const b of blocks){if(Number(b.level)===0){current=[String(b.text||'').replace(/:$/,''),''];result.push(current);}else if(current){current[1]+=(current[1]?'\n':'')+b.text;}}return result;};
// Keep the existing Apps Script request handlers inside their own origin.
function liveWritingPanel(host,caption,url,auto=false){
 const area=panel(caption,notice('live availability and submissions are handled by the existing muse hub.'));
 const controls=e('div','controls'), slot=e('div'); let frame=null;
 const fallback=link('open in a separate tab ↗',url,'button'); fallback.target='_blank'; fallback.rel='noopener noreferrer';
 const status=e('p','muted','');status.setAttribute('role','status');
 const toggle=button('open live panel',()=>{if(frame){frame.remove();frame=null;toggle.textContent='open live panel';toggle.setAttribute('aria-expanded','false');status.textContent='';}else open(url);},'primary');toggle.setAttribute('aria-expanded','false');
 function open(next){if(frame)frame.remove(); frame=e('iframe');frame.title=caption;frame.referrerPolicy='strict-origin-when-cross-origin';frame.style.cssText='width:100%;height:850px;min-height:500px;border:1px solid var(--border,#ddd7d0);border-radius:6px;background:white';frame.src=next;slot.replaceChildren(frame);fallback.href=next;toggle.textContent='close live panel';toggle.setAttribute('aria-expanded','true');status.textContent='if the live panel is blank or fails to load, use the separate-tab link.';}
 controls.append(toggle,fallback);area.append(controls,status,slot);host.append(area);if(auto)open(url);
 return {open(next){open(next);area.scrollIntoView({block:'start',behavior:'smooth'});}};
}

function weekIndex(){const d=new Date(),m=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));m.setUTCDate(m.getUTCDate()-((m.getUTCDay()+6)%7));return Math.floor(m.getTime()/604800000);}
function directory(){root.append(title('muse directory.','a collection of lives, stories & everything in between.'));if(profiles.length){const p=profiles[((weekIndex()%profiles.length)+profiles.length)%profiles.length];const spot=palette(e('section','spot'),p);spot.append(portrait(p),add(e('div','spot-body'),e('span','eyebrow','this week’s muse spotlight'),e('h2','',p.name+'.'),e('p','',p.tagline||[p.occupation,p.neighborhood].filter(Boolean).join(' · ')),link('explore their story →',path(p.id),'button primary')));root.append(spot);}
const controls=e('div','controls'), input=e('input');input.type='search';input.placeholder='find a character…';input.setAttribute('aria-label','search characters');input.value=search;
const sel=e('select');sel.setAttribute('aria-label','filter by neighborhood');for(const val of ['',...new Set(profiles.map(p=>p.neighborhood).filter(Boolean).sort())]){const o=e('option','',val||'all neighborhoods');o.value=val;sel.append(o);}sel.value=neighborhood;
const grid=e('div','directory'), count=e('p','count');count.setAttribute('aria-live','polite');const toggle=e('div','toggle');const gb=button('grid',()=>{view='grid';paint();}),lb=button('list',()=>{view='list';paint();});toggle.append(gb,lb);controls.append(input,sel,toggle);root.append(add(e('div','intro'),e('h2','','all muses.'),count),controls,grid);
function paint(){gb.setAttribute('aria-pressed',String(view==='grid'));lb.setAttribute('aria-pressed',String(view==='list'));grid.className='directory '+view;grid.replaceChildren();const q=search.trim().toLowerCase();const found=profiles.filter(p=>(!neighborhood||p.neighborhood===neighborhood)&&[p.name,p.faceclaim,p.occupation,p.neighborhood,p.relationship].join(' ').toLowerCase().includes(q));count.textContent=`${found.length} of ${profiles.length} muses`;for(const p of found){const c=palette(e('article','muse-card'),p);const blog=safeUrl(p.blog||p.blogUrl||p.tumblr);const shortcuts=add(e('div','card-links'),link('profile',path(p.id)),link('connections',path(p.id,'connections')),blog?link('blog ↗',blog):null);c.append(add(link('',path(p.id),'portrait-link'),portrait(p)),add(e('div','card-copy'),add(e('h3'),link(p.name+'.',path(p.id))),e('p','',[age(p.birthday)!==''?age(p.birthday)+' years old':'',p.neighborhood].filter(Boolean).join(' · ')),e('p','',p.occupation||''),shortcuts));grid.append(c);}if(!found.length)grid.append(notice('no muses match these filters.'));}input.oninput=()=>{search=input.value;paint();};sel.onchange=()=>{neighborhood=sel.value;paint();};paint();}
function sidebar(p,section,nav){const aside=e('aside','sidebar'), body=e('div','sidebar-body'), head=add(e('div','sidebar-head'),portrait(p),add(e('div'),e('h2','',p.name+'.'),e('small','',[age(p.birthday)!==''?age(p.birthday)+' years old':'',p.neighborhood].filter(Boolean).join(' · '))));const btn=button('menu',()=>{body.hidden=!body.hidden;btn.setAttribute('aria-expanded',String(!body.hidden));},'mobile-toggle');btn.setAttribute('aria-expanded','false');head.append(btn);aside.append(head,body);body.hidden=matchMedia('(max-width:650px)').matches;const mq=matchMedia('(max-width:650px)');const adjust=()=>{body.hidden=mq.matches;btn.setAttribute('aria-expanded',String(!body.hidden));};mq.addEventListener('change',adjust,{once:true});const n=e('nav');n.setAttribute('aria-label','character navigation');const groups=[['the character',[['overview','overview'],['biography','biography'],['headcanons','headcanons'],['timeline','timeline'],['family','family dynamics'],...(nav.collections?.length?[['beyond-the-bio','beyond the bio']]:[])]],['connections & writing',[['connections','connections'],['starters','starter ideas']]]];for(const [label,items] of groups){n.append(e('p','eyebrow',label));for(const [s,t] of items){const a=link(t,path(p.id,s),s===section?'active':'');if(s===section)a.setAttribute('aria-current','page');n.append(a);}}body.append(n);const sw=e('div','switch'),select=e('select');select.setAttribute('aria-label','switch character');for(const x of profiles){const o=e('option','',x.name);o.value=x.id;select.append(o);}select.value=p.id;select.onchange=()=>location.hash=path(select.value);const i=profiles.findIndex(x=>x.id===p.id);sw.append(e('span','eyebrow','switch character'),select,add(e('div','switch-row'),i>0?link('← previous',path(profiles[i-1].id)):e('span','muted','← previous'),i<profiles.length-1?link('next →',path(profiles[i+1].id)):e('span','muted','next →')),link('← all muses','#/muses'));body.append(sw);return aside;}
function detailValue(k,v){const dd=e('dd');const lines=String(v??'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(lines.length>1){const list=e('ul','profile-list');for(const line of lines){const item=e('li');const m=line.match(/^(.+?)\s*\((.*)\)$/);if(m)item.append(e('strong','',m[1]),e('span','list-secondary',m[2]));else item.append(e('span','',line));list.append(item);}dd.append(list);}else dd.textContent=String(v??'');return dd;}
// Parse familiar comma-delimited pet records and parenthesized family details without changing source text.
function familyCardParts(line,key){
 const raw=String(line).trim();let name=raw,detail='',birthday='',years='';
 const par=raw.match(/^(.+?)\s*\((.*)\)$/);
 if(par){name=par[1];detail=par[2];}
 else if(key==='pet(s)'||key==='child(ren)'){const comma=raw.indexOf(',');if(comma>0){name=raw.slice(0,comma).trim();detail=raw.slice(comma+1).trim();}}
 const b=detail.match(key==='child(ren)'?/(?:^|[,;·]\s*)(?:born\s+)?([a-z]+\s+\d{1,2},\s*\d{4}|\d{4}-\d{2}-\d{2})(?=$|[,;·])/i:/(?:^|[,;·]\s*)born\s+([a-z]+\s+\d{1,2},\s*\d{4}|\d{4}-\d{2}-\d{2})(?=$|[,;·])/i);
 if(b){birthday=b[1];detail=(detail.slice(0,b.index)+detail.slice(b.index+b[0].length)).replace(/^[,;·\s]+|[,;·\s]+$/g,'');const dt=new Date(/^\d{4}-/.test(birthday)?birthday+'T00:00:00Z':birthday+' UTC');if(!isNaN(dt.getTime())){const iso=/^\d{4}-/.test(birthday)?birthday:dt.toISOString().slice(0,10);const a=age(iso);if(a!==''&&a>=0)years=a;birthday=date(iso);}}
 detail=detail.replace(/†\s*/g,'† ').replace(/,\s*/g,', ');if(key==='child(ren)'&&!detail&&birthday)detail='child';
 return {name,detail,birthday,years};
}
async function overview(p,nav,content,run){
 const [bio,era,little]=await Promise.all([optional(p.id,'biography.json'),(nav.collections||[]).some(c=>c.slug==='current-era')?optional(p.id,'beyond-the-bio/current-era.json'):null,(nav.collections||[]).some(c=>c.slug==='little-things')?optional(p.id,'beyond-the-bio/little-things.json'):null]);if(run!==serial)return;
 const sections=bio?.sections||{},pairs=factsFrom(sections.glance||[]),values=new Map(pairs.map(([k,v])=>[k.toLowerCase(),v])),used=new Set();const take=k=>{used.add(k);return values.get(k)||'';};
 const name=take('full name')||p.name,pron=take('pronouns'),sexual=take('sexuality'),birthday=take('birthday')||date(p.birthday),zodiac=take('zodiac sign');
 const hero=add(e('section','profile-hero'),e('span','eyebrow','the essentials'),e('h1','',name+'.'),e('p','',[pron,sexual].filter(Boolean).join(' · ')),add(e('div','card-links'),link('connections',path(p.id,'connections')),link('starter ideas',path(p.id,'starters'))));content.append(hero);
 const stats=e('div','stats-grid');for(const [k,v] of [['years old',age(p.birthday)],['birthday',birthday],['zodiac sign',zodiac]])if(v!==''&&v!=null)stats.append(add(e('div','stat'),e('h2','',v),e('span','',k)));content.append(stats);
 const highlights=e('div','editorial-grid');for(const [k,v,extra] of [['where i call home',take('residential location')||p.neighborhood,take('living with')],['what i do',take('occupation')||p.occupation,''],['relationship',take('relationship status')||p.relationship,''],['education',take('education')||p.education,'']])if(v)highlights.append(add(e('section','highlight'),e('span','eyebrow',k),add(e('div','highlight-value'),...String(v).split(/\r?\n/).map(x=>e('p','',x))),extra?e('p','highlight-extra',extra):null));content.append(highlights);
 const groups=[['identity',['nickname(s)','place of birth','language(s)','time in kismet harbor','other living locations']],['appearance',['faceclaim','height & weight']],['lifestyle',['vehicle']],['family',['parent(s)','sibling(s)','child(ren)','extended family','pet(s)']],['community',['town activities']]];
 const details=panel('the finer details.');details.classList.add('finer-details');
 const peopleKeys=new Set(['child(ren)','pet(s)','parent(s)','sibling(s)','extended family']);
 const friendlyLabels={'child(ren)':'children','pet(s)':'pets','parent(s)':'parents','sibling(s)':'siblings'};
 function detailGroup(label,items,i){
  items=items.filter(([k,v])=>!peopleKeys.has(k.toLowerCase())||String(v).split(/\r?\n/).some(x=>x.trim()&&!/^(none|n\/a|not applicable|unknown|—)$/i.test(x.trim())));
  if(!items.length)return;
  const group=add(e('section','detail-group'),add(e('div','detail-group-head'),e('span','detail-index',String(i+1).padStart(2,'0')),e('h3','',label+'.')));
  let basic=null;
  for(const [k,v] of items){
   const key=k.toLowerCase(),lines=String(v).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
   if((peopleKeys.has(key)||key==='town activities')&&lines.some(x=>! /^(none|n\/a|not applicable|unknown|—)$/i.test(x))){
    basic=null;
    const sub=add(e('div','detail-subgroup'),e('h4','',(friendlyLabels[key]||k)+'.'));
    const list=e('ul',key==='town activities'?'detail-tags':'detail-people');
    for(const line of lines){
     if(/^(none|n\/a|not applicable|unknown|—)$/i.test(line))continue;
     const li=e('li');
     if(key==='town activities')li.textContent=line;
     else {const item=familyCardParts(line,key);li.append(e('strong','',item.name));if(item.detail)li.append(e('span','list-secondary',item.detail));if(item.birthday)li.append(e('span','list-secondary', 'born '+item.birthday+(item.years!==''?' · '+item.years+' years old':'')));}
     list.append(li);
    }
    sub.append(list);group.append(sub);
   }else{
    if(!basic){basic=e('dl','detail-list');group.append(basic);}
    basic.append(e('dt','',friendlyLabels[key]||k),detailValue(k,v));
   }
  }
  details.append(group);
 }
 for(const [i,[label,keys]] of groups.entries())detailGroup(label,keys.map(k=>[k,take(k)]).filter(x=>String(x[1]).trim()),i);
 detailGroup('other details',pairs.filter(([k,v])=>!used.has(k.toLowerCase())&&String(v).trim()),groups.length);
 if(details.childElementCount>1)content.append(details);
 const current=era?.entries?.find(x=>x.type==='Era'&&x.Current);if(current)content.append(add(e('section','profile-era'),e('span','eyebrow','in my current era'),e('h2','',current.Title),e('p','',current.Tagline),current.song?e('p','song','♫ '+current.song):null,link('explore this chapter →',path(p.id,'beyond-the-bio','current-era'),'button')));
 if(sections.personality?.length){const g=e('div','editorial-grid');sections.personality.forEach((b,i)=>g.append(add(e('section','personality-copy'),e('h3','',i===0?'strengths.':i===1?'rougher edges.':'personality.'),e('p','',b.text))));content.append(e('h2','group-title','personality.'),g);}
 if(sections.feelings?.length){const f=factsFrom(sections.feelings);const g=e('div','feeling-list');for(const [k,v] of f)g.append(add(e('div','feeling-row'),e('strong','',k),v?e('p','',v):null));content.append(panel('what makes them…',g));}
 const links=(bio?.links||[]).filter(l=>safeUrl(l.url));if(links.length)content.append(panel('important links.',add(e('div','card-links'),...links.map(l=>link(l.label,safeUrl(l.url))))));
 const items=(little?.entries||[]).filter(x=>x.Title&&(x.Content||x.Answer));if(items.length){let i=Math.floor(Math.random()*items.length);const text=e('div');const paint=()=>{const x=items[i];text.replaceChildren(e('strong','',x.Title),e('p','',x.Content||x.Answer));};paint();content.append(panel('something about me.',add(e('div','discovery'),text,items.length>1?button('shuffle ↻',()=>{i=(i+1+Math.floor(Math.random()*(items.length-1)))%items.length;paint();}):null),link('the little things →',path(p.id,'beyond-the-bio','little-things'),'button')));}
}
function editorialWriting(host,p,d,section){const starter=section==='starters',id=p.id,all=d.entries||[];host.append(title(starter?'starter ideas.':'connections.'));if(starter)starterAvailability(host,p);let tab='established',cat='';const tabs=e('div','controls'),filters=e('div','controls'),grid=e('div','editorial-grid writing-grid');host.append(tabs,filters,grid);function paint(){tabs.replaceChildren();if(!starter)for(const t of ['established','wanted']){const b=button(t+' · '+all.filter(r=>String(r.kind).toLowerCase()===t).length,()=>{tab=t;cat='';paint();});b.setAttribute('aria-pressed',String(tab===t));tabs.append(b);}const subset=all.filter(r=>starter||String(r.kind).toLowerCase()===tab);filters.replaceChildren();for(const k of ['',...new Set(subset.map(r=>r.category).filter(Boolean))]){const b=button(k||'all',()=>{cat=k;paint();});b.setAttribute('aria-pressed',String(cat===k));filters.append(b);}grid.replaceChildren();for(const r of subset.filter(r=>!cat||r.category===cat)){const card=add(e('section','writing-card'),e('span','eyebrow',r.category||''),e('h2','',r.title),e('p','',r.description||''));if(r.plots?.length){const g=e('div','plots');for(const plot of r.plots)g.append(add(e('details'),e('summary','',plot.title),e('p','',plot.description),button('request this plot',()=>openConnectionDialog(p,r,plot))));card.append(g);}const href=starter?opportunity(id,'starters',r.id):tab==='wanted'?opportunity(id,'open-connections',r.id):legacy(id,'established-connections');const request=button(starter?'request this starter':tab==='wanted'?'request connection':'suggest a change',()=>starter?openStarterDialog(p,r.id):openConnectionDialog(p,r,null),'primary');if(starter){request.classList.add('starter-request');if(host.dataset.starterOpen==='false'){request.disabled=true;request.textContent='requests closed';}}card.append(request); grid.append(card);}if(!grid.childElementCount)grid.append(notice('no published entries.'));}paint();}
const lastCollection=new Map(),littleTabMemory=new Map();
function uniqueWarnings(raw){const seen=new Set(),out=[];for(const entry of Array.isArray(raw)?raw:[]){for(let part of String(entry||'').replace(/^\s*(?:trigger|content)\s+warning(?:\(s\)|s)?\s*:\s*/i,'').split(/[,;\n]|\s+&\s+/)){part=part.trim().replace(/\s+tw$/i,'').replace(/[.]+$/,'').trim();const key=part.toLowerCase().replace(/\s+/g,' ');if(key&&!/^(none|n\/a|no warnings)$/.test(key)&&!seen.has(key)){seen.add(key);out.push(part);}}}return out;}
async function collectionMenu(p,nav,host,initial,run){
 const groups=[['01','a little more about me',[['little-things','heart','the everyday details'],['personality','star','the inner workings'],['by-the-numbers','clock','life in digits']]],['02','the life i live',[['current-era','flower','life lately'],['lifestyle','palette','behind closed doors'],['travel','pin','here, there & everywhere']]],['03','the personal collection',[['playlist','music','a personal soundtrack'],['superlatives','star','little accomplishments'],['interview','book','in my own words'],['scrapbook','film','moments worth keeping']]]];
 const available=new Map((nav.collections||[]).filter(c=>c.slug&&Number(c.count)>0).map(c=>[c.slug,c]));const known=new Set(groups.flatMap(g=>g[2].map(x=>x[0])));const extra=[...available.keys()].filter(k=>!known.has(k));if(extra.length)groups.push(['04','more to explore',extra.map(k=>[k,'star','discover more'])]);
 host.append(title('beyond the bio.','because there’s always more to the story.'));const menu=e('div','btb-menu');host.append(menu);const buttons=new Map(),panels=new Map(),rendered=new Map();let active='',ticket=0;
 async function open(slug,update=true,scroll=false){const token=++ticket;active=slug; if(slug)lastCollection.set(p.id,slug);else lastCollection.delete(p.id);for(const [k,b] of buttons){b.setAttribute('aria-expanded',String(k===slug));b.classList.toggle('btb-active',k===slug);b.querySelector('.btb-chevron').textContent=k===slug?'⌃':'⌄';}for(const [k,h] of panels)h.hidden=k!==slug;if(update)history.pushState(null,'',path(p.id,'beyond-the-bio',slug));if(!slug)return;const panel=panels.get(slug);if(!panel)return;if(scroll)buttons.get(slug).scrollIntoView({block:'nearest',behavior:'smooth'});if(rendered.has(slug))return;const body=panel.querySelector('.btb-collection-body');body.replaceChildren(e('p','muted','loading collection…'));try{const data=await file(p.id,'beyond-the-bio/'+slug+'.json');if(run!==serial||token!==ticket)return;body.replaceChildren();renderCollection(slug,data.entries||[],body);rendered.set(slug,true);}catch(err){if(run!==serial||token!==ticket)return;body.replaceChildren(e('p','error','unable to load this collection.'),button('try again',()=>open(slug,false)));}}
 for(const [number,heading,items] of groups){const visible=items.filter(x=>available.has(x[0]));if(!visible.length)continue;const group=e('section','btb-group');group.append(add(e('h2','btb-group-heading'),e('span','btb-number',number),e('span','',heading+'.')));for(let i=0;i<visible.length;i+=2){const row=e('div','btb-row');const pair=visible.slice(i,i+2);for(const [slug,icon,desc] of pair){const label=labels[slug]||available.get(slug).name;const b=button('',()=>open(active===slug?'':slug,true,true),'btb-tile');b.classList.toggle('btb-tinted',(i+pair.indexOf(pair.find(x=>x[0]===slug)))%2===0);b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','btb-panel-'+slug);b.append(add(e('span','btb-tile-top'),favoriteIcon(icon),e('span','btb-chevron','⌄')),add(e('span','btb-tile-copy'),e('strong','',label+'.'),e('span','btb-description',desc)));buttons.set(slug,b);row.append(b);}group.append(row);for(const [slug] of pair){const panel=e('section','btb-expanded');panel.id='btb-panel-'+slug;panel.hidden=true;const close=()=>{open('',true);buttons.get(slug).focus();buttons.get(slug).scrollIntoView({block:'nearest'});};panel.append(add(e('div','btb-panel-head'),e('h2','',(labels[slug]||available.get(slug).name)+'.'),button('close ×',close)),e('div','btb-collection-body stack'),button('close collection ↑',close,'btb-close'));panels.set(slug,panel);group.append(panel);}}menu.append(group);}
 if(!available.size){menu.append(notice('no published collections yet.'));return;}const selected=initial||lastCollection.get(p.id);if(selected&&available.has(selected))await open(selected,false);else if(initial)menu.append(notice('this collection is unavailable.'));
}

async function character(id,section,collection,run){const p=profiles.find(x=>x.id===id);if(!p){root.append(title('character unavailable.'),link('return to all muses','#/muses','button'));return;}const nav=await file(id,'navigation.json');if(run!==serial)return;const layout=palette(e('div','layout'),p),content=e('article','content stack');layout.append(sidebar(p,section,nav),content);root.append(layout);content.append(add(e('div','crumb'),link('all muses','#/muses'),document.createTextNode(' / '),link(p.name,path(id)),section==='overview'?null:document.createTextNode(' / '+section.replaceAll('-',' '))));if(section==='overview'){await overview(p,nav,content,run);return;}
if(section==='threads'){location.hash='#/writing';return;}
if(section==='beyond-the-bio'){await collectionMenu(p,nav,content,collection,run);return;}
if(section==='narrative'||section==='biography'){content.append(title('biography.'));const meta=await optional(id,'biography.json');if(run!==serial)return;const warnings=uniqueWarnings(meta?.warnings);if(warnings.length)content.append(panel('content warnings.',e('p','',warnings.join(' · '))));const d=await optional(id,'narrative.json');if(run!==serial)return;if(d?.blocks?.length)content.append(panel('',prose(d.blocks)));else content.append(notice('the published narrative is not available yet.'),link('read the current biography →',legacy(id,'biography'),'button'));return;}
const pages={biography:'biography.json',headcanons:'headcanons.json',timeline:'timeline.json',family:'family.json',connections:'connections.json',starters:'starters.json'};if(!pages[section]){content.append(notice('this page is not available.'),link('return to overview',path(id)));return;}const d=await file(id,pages[section]);if(run!==serial)return;
if(section==='biography'){content.append(title('biography.'));if(d.warnings?.length)content.append(panel('content warnings.',e('p','',d.warnings.join(' · '))));const s=d.sections||{};if(s.glance?.length)content.append(panel('at a glance.',add(e('div','facts'),...factsFrom(s.glance).map(([k,v])=>fact(k,v)))));if(s.personality?.length)content.append(panel('personality.',prose(s.personality)));if(s.feelings?.length)content.append(panel('what makes them…',add(e('div','facts'),...factsFrom(s.feelings).map(([k,v])=>fact(k,v)))));for(const l of d.links||[]){const u=safeUrl(l.url);if(u)content.append(link(l.label,u,'button'));}if(nav.hasNarrative)content.append(shortcut('the full story','read the narrative biography',path(id,'narrative')));}
if(section==='headcanons'){content.append(title('headcanons.'),d.blocks?.length?add(e('div','note-grid'),...d.blocks.map((b,i)=>add(e('div','note-card'),e('span','eyebrow',String(i+1).padStart(2,'0')+' / headcanon'),e('p','',b.text)))):notice('no published headcanons.'));}
if(section==='timeline'||section==='family'){content.append(title(section==='family'?'family dynamics.':'timeline.'));const list=d.events||d.entries||[],g=e('div',section==='timeline'?'timeline':'stack');for(const x of list)g.append(panel(x.title,prose(x.blocks)));content.append(list.length?g:notice('no published entries.'));}
if(section==='connections'||section==='starters'){editorialWriting(content,p,d,section);}
}

// Collection images share a consistent frame; original images remain unchanged.
function openImage(u,label){
 const dialog=e('dialog','image-viewer'), heading=e('h2','',label||'image'), close=button('close ×',()=>dialog.close()), photo=e('img','image-viewer-photo');
 dialog.setAttribute('aria-label',label||'image preview');photo.alt=label||'collection image';photo.decoding='async';photo.src=u;
 const original=link('open original image ↗',u,'button');original.target='_blank';original.rel='noopener noreferrer';
 dialog.append(add(e('div','image-viewer-head'),heading,close),photo,original);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.addEventListener('click',ev=>{if(ev.target===dialog)dialog.close();});document.body.append(dialog);if(typeof dialog.showModal==='function')dialog.showModal();else{dialog.remove();window.open(u,'_blank','noopener,noreferrer');}
}
function imagesFor(r,context=''){
 const kind=String(context||r.collection||'').toLowerCase();const ratios={home:'landscape',garage:'landscape',pets:'square',wardrobe:'outfit',travel:'postcard',scrapbook:'square','current-era':'wide',interview:'interview'};
 const g=e('div','media-gallery media-'+(ratios[kind]||'landscape'));
 const floor=safeUrl(r['Floor Plan URL']);const seen=new Set();
 for(const raw of (Array.isArray(r.images)?r.images:[])){const u=safeUrl(raw);if(!u||seen.has(u))continue;seen.add(u);const label=r.Title||'collection image';const img=e('img');img.alt=label;img.loading='lazy';img.decoding='async';const frame=link('',u,'media-frame');frame.target='_blank';frame.rel='noopener noreferrer';frame.setAttribute('aria-label','enlarge '+label);if(floor&&u===floor)frame.classList.add('media-floor');frame.append(img);frame.addEventListener('click',ev=>{if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;ev.preventDefault();openImage(u,label);});img.addEventListener('error',()=>{frame.remove();if(!g.childElementCount)g.remove();else g.classList.toggle('media-single',g.childElementCount===1);},{once:true});g.append(frame);img.src=u;}
 g.classList.toggle('media-single',g.childElementCount===1);return g.childElementCount?g:null;
}
function lifestyleFields(raw){const r={...raw},aliases={Home:{'residents':'Residents','living with':'Residents','moved in':'Moved In','architecture':'Architecture','ownership':'Ownership','bedrooms':'Bedrooms','bathrooms':'Bathrooms','stories':'Stories','color palette':'Color Palette','outdoor space':'Outdoor Space','favorite room':'Favorite Room','favorite spot':'Favorite Spot','favorite home feature':'Favorite Home Feature','personal touches':'Personal Touches','future home project':'Future Home Project','household pets':'Household Pets'},Garage:{status:'Vehicle Status',interior:'Vehicle Interior','vehicle personality':'Vehicle Personality','usual contents':'Usual Contents'},Pets:{personality:'Pet Personality',nicknames:'Nicknames','favorite things':'Favorite Things','funny habit':'Funny Habit'}};const map=aliases[r.collection]||{},rest=[];for(const line of String(r.Description||'').split(/\r?\n/)){const m=line.match(/^([^:]{1,50}):\s*(.+)$/),key=m&&map[m[1].trim().toLowerCase()];if(!key){rest.push(line);continue;}if(!String(r[key]||'').trim())r[key]=m[2].trim();else if(String(r[key]).trim()!==m[2].trim())rest.push(line);}r.Description=rest.join('\n').trim();return r;}
function renderLifestyle(rows,host){
 const kinds=['Home','Wardrobe','Garage','Pets'];const nav=e('div','controls lifestyle-nav'),tabs=[];host.append(nav);for(const kind of kinds){const list=rows.filter(r=>r.collection===kind).map(lifestyleFields);if(!list.length)continue;const section=e('section','lifestyle-section');section.id='life-'+kind.toLowerCase();const tab=button(kind.toLowerCase(),()=>select(kind));tabs.push({kind,tab,section});nav.append(tab);section.append(e('h2','group-title',kind.toLowerCase()+'.'));const cards=e('div',kind==='Home'?'stack':kind==='Pets'?'pet-grid':kind==='Wardrobe'?'wardrobe-grid':'editorial-grid');
 const dataRows=(r,keys)=>{const dl=e('dl','life-details');for(const [k,label] of keys){if(r[k]!==''&&r[k]!=null)dl.append(e('dt','',label),detailValue(k,/Birthday|Date/.test(k)?date(r[k]):r[k]));}return dl.childElementCount?dl:null;};
 const tiles=(r,keys)=>{const g=e('div','life-tiles');for(const [k,label] of keys)if(r[k]!==''&&r[k]!=null)g.append(add(e('div','life-tile'),e('strong','',r[k]),e('span','',label)));return g.childElementCount?g:null;};
 const notes=(r,keys)=>{const g=e('div','life-notes');for(const [k,label] of keys)if(r[k])g.append(add(e('div','life-note'),e('h3','',label),e('p','',r[k])));return g.childElementCount?g:null;};
 for(const r of list){const c=e('article','life-card life-'+kind.toLowerCase());const head=add(e('header','life-head'),e('h3','',r.Title||kind.toLowerCase()));if(kind==='Home'){head.append(e('p','',[r.Architecture,r['Property Type'],r.Ownership].filter(Boolean).join(' · ')));c.append(head);const gallery=imagesFor(r,kind);if(gallery)c.append(gallery);const body=e('div','life-body');body.append(...[tiles(r,[['Bedrooms','bedrooms'],['Bathrooms','bathrooms'],['Stories','stories']]),dataRows(r,[['Neighborhood','neighborhood'],['Residents','residents'],['Moved In','moved in'],['Interior Style','interior style'],['Outdoor Space','outdoor space'],['Household Pets','household pets']]),notes(r,[['Color Palette','interior palette'],['Favorite Room','favorite room'],['Favorite Spot','favorite spot'],['Favorite Home Feature','favorite feature'],['Personal Touches','personal touches'],['Future Home Project','future project']])].filter(Boolean));c.append(body);}
 else if(kind==='Pets'){head.append(e('p','',[r.Breed||r.Species,r.age!=null?r.age+' years old':'',r.Sex].filter(Boolean).join(' · ')));if(r.Nicknames)head.append(e('p','pet-nick','also known as '+r.Nicknames));const gallery=imagesFor(r,kind);if(gallery)c.append(gallery);c.append(head);const body=e('div','life-body');body.append(...[dataRows(r,[['Species','species'],['Birthday','birthday'],['Adoption Date','adoption date']]),notes(r,[['Pet Personality','personality'],['Favorite Things','favorite things'],['Funny Habit','funny habit']])].filter(Boolean));c.append(body);}
 else if(kind==='Garage'){if(r['Vehicle Status'])head.append(e('p','',r['Vehicle Status']));c.append(head);const gallery=imagesFor(r,kind);if(gallery)c.append(gallery);const body=e('div','life-body');body.append(...[tiles(r,[['Year','year'],['Color','exterior'],['Vehicle Interior','interior']]),dataRows(r,[['Make / Model','make / model']]),notes(r,[['Vehicle Personality','personality'],['Usual Contents','usually carrying']])].filter(Boolean));c.append(body);}
 else {if(r.Category)head.prepend(e('span','wardrobe-category',String(r.Category).toLowerCase()));c.append(head);const gallery=imagesFor(r,kind);if(gallery)c.append(gallery);const details=dataRows(r,[['Event Name','event'],['Date Label','date'],['Style','style'],['Color Palette','color palette']]);if(details)c.append(add(e('div','life-body'),details));}
 if(r.Description)c.append(e('p','life-description',r.Description));const floor=safeUrl(r['Floor Plan URL']);if(floor){const floorLink=link('view floor plan →',floor,'button');floorLink.target='_blank';floorLink.rel='noopener noreferrer';c.append(floorLink);}cards.append(c);}section.append(cards);host.append(section);}function select(kind){for(const x of tabs){x.section.hidden=x.kind!==kind;x.tab.setAttribute('aria-pressed',String(x.kind===kind));}}if(tabs.length)select(tabs[0].kind);}
function favoriteIcon(kind){
 const paths={utensils:'M4 3v7a3 3 0 0 0 6 0V3 M7 3v18 M17 3c-3 4-3 8 0 10h3V3h-3 M20 13v8',cup:'M3 7h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z M17 8h2a3 3 0 0 1 0 6h-2 M2 21h18 M7 2v2 M12 2v2',cake:'M3 13h18v8H3z M3 13l3-4h12l3 4 M12 9V5 M12 2l1 2-1 1-1-1z M3 17h18',paw:'M5 10c-4 0-4 6 0 6 3 0 3-6 0-6 M9 3c-4 0-4 7 0 7 3 0 3-7 0-7 M15 3c-4 0-4 7 0 7 3 0 3-7 0-7 M19 10c-3 0-3 6 0 6 4 0 4-6 0-6 M7 19c0-3 3-7 5-7s5 4 5 7c0 3-3 3-5 1-2 2-5 2-5-1',leaf:'M20 3C9 3 3 8 5 15c2 7 15 5 15-12Z M3 21l12-12',heart:'M12 21 3.5 12.5C-2 6 7 0 12 7c5-7 14-1 8.5 5.5Z',flower:'M12 9c-8-9-13 5-3 4-6 9 8 12 6 2 10 3 10-11 2-7 0-10-10-9-5 1Z M12 12h.01',music:'M9 18V5l12-3v13 M9 18c0 4-7 4-7 0s7-4 7 0 M21 15c0 4-7 4-7 0s7-4 7 0',film:'M3 3h18v18H3z M7 3v18 M17 3v18 M3 8h4 M3 16h4 M17 8h4 M17 16h4',book:'M12 5C8 2 4 2 2 4v16c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-2-6-2-10 1Z M12 5v16',palette:'M12 3a9 9 0 1 0 0 18c3 0 1-4 4-4h2c6-1 4-14-6-14Z M7 9h.01 M12 6h.01 M17 9h.01 M6 14h.01',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 7v5l4 2',pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Z M12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z'};
 const wrap=e('span','favorite-icon');wrap.setAttribute('aria-hidden','true');const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.5');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',paths[kind]||paths.star);svg.append(path);wrap.append(svg);return wrap;
}
function editorialCollection(slug,rows,host){
 const grid=(cls,items)=>add(e('div',cls),...items);const val=r=>r.Content||r.Answer||r.Description||r.Value||'';const clean=t=>String(t||'').replace(/^(favorite|currently)\s+/i,'');
 const group=(label,items,cls)=>{if(items.length)host.append(e('h2','group-title',label.toLowerCase()+'.'),grid(cls,items));};
 if(slug==='by-the-numbers'){host.append(grid('stats-grid',rows.map(r=>add(e('div','stat'),e('h2','',String(r.Value??'')),e('p','',r.Title)))));return true;}
 if(slug==='playlist'){const featured=rows.find(r=>r.Featured===true||/^(true|yes)$/i.test(String(r.Featured)));if(featured)host.append(add(e('section','profile-hero'),e('span','eyebrow','featured song'),e('h1','',featured.Title),e('p','',featured.Content)));host.append(grid('track-list',rows.map((r,i)=>add(e('div','track'),e('span','detail-index',String(i+1).padStart(2,'0')),add(e('div'),e('strong','',r.Title),e('p','muted',r.Content)),e('span','track-note','♫')))));return true;}
 if(slug==='superlatives'){host.append(grid('award-grid',rows.map(r=>add(e('section','award'),e('span','award-icon','✦'),e('h3','',r.Title),e('p','',val(r))))));return true;}
 if(slug==='travel'){const groups=new Map();for(const r of rows){const k=r.Category||'places';if(!groups.has(k))groups.set(k,[]);const place=r.Title||[r.City,r['State / Region']].filter(Boolean).join(', ');groups.get(k).push(add(e('section','postcard'),imagesFor(r,'travel'),e('span','eyebrow',r.Country||''),e('h3','',place),e('p','muted',r['Date Label']||[date(r['Start Date']),date(r['End Date'])].filter(Boolean).join(' — ')),r.Description?e('p','',r.Description):null));}for(const [k,v] of groups)group(k,v,'editorial-grid');return true;}
 if(slug==='personality'){const compass=[],choices=[];for(const r of rows){const a=String(r.Answer||'').toLowerCase();if(r.collection==='Compass'){const bar=e('div','spectrum');for(let i=1;i<=5;i++)bar.append(e('span',Number(a)===i?'selected':''));const c=add(e('div','spectrum-card'),add(e('div','spectrum-label'),e('span','',r.Title),e('span','',r['Second Option'])),bar);bar.setAttribute('aria-label','position '+a+' of 5');compass.push(c);}else if(r.collection==='This or That'){const selected=(side)=>a==='both'||a===side||a===String(side==='a'?r.Title:r['Second Option']).toLowerCase();const choice=add(e('div','choice-card'),add(e('div','choice-pair'),add(e('span',selected('a')?'selected':'',r.Title),selected('a')?e('b','choice-mark','✓'):null),e('span','choice-vs','/'),add(e('span',selected('b')?'selected':'',r['Second Option']),selected('b')?e('b','choice-mark','✓'):null)));choice.setAttribute('aria-label',r.Title+' or '+r['Second Option']+': '+(a==='both'||a==='neither'?a:selected('a')?r.Title:selected('b')?r['Second Option']:a));if(a==='both'||a==='neither')choice.append(e('small','choice-state',a));choices.push(choice);}}group('compass',compass,'editorial-grid');if(choices.length){host.append(e('h2','group-title','this or that.'));const list=e('div','choice-list'),more=button('show more',()=>{limit+=18;paint();}),count=e('p','muted choice-count');let limit=18;function paint(){list.replaceChildren(...choices.slice(0,limit));count.textContent='showing '+Math.min(limit,choices.length)+' of '+choices.length;more.hidden=limit>=choices.length;}host.append(list,count,more);paint();}return true;}
 if(slug==='current-era'||slug==='interview'){const parent=slug==='interview'?'Edition':'Era';for(const r of rows.filter(x=>x.type===parent)){const c=e('section','feature');c.append(add(e('header','feature-head'),e('span','eyebrow',r['Date Label']||''),e('h2','',r.Title),e('p','feature-tagline',r.Tagline||''),imagesFor(r,slug)));if(r.Description)c.append(e('p','feature-copy',r.Description));if(r.song)c.append(e('p','feature-song','♫ '+r.song));const q=rows.filter(x=>x['Group ID']===r.id&&x.Answer);c.append(grid(slug==='interview'?'interview-list':'editorial-grid',q.map((x,i)=>add(e('div',slug==='interview'?'interview-item':'current-item',),slug==='interview'?e('span','detail-index',String(i+1).padStart(2,'0')):null,add(e('div'),e('strong','',clean(x.Title)),e('p','',x.Answer))))));host.append(c);}return true;}
 if(slug==='little-things'){
 const tabs=[['favorites','favorites'],['everyday','everyday me'],['preferences','preferences'],['interests','interests'],['odds','odds & ends']];
 const buckets=new Map(tabs.map(([k])=>[k,[]]));
 const category=r=>String(r.Category||r.collection||'entries').trim();
 const classify=k=>/favorite/i.test(k)?'favorites':/everyday|daily|routine/i.test(k)?'everyday':/^(likes?|dislikes?|pet peeves?)$/i.test(k)?'preferences':/interest|hobb/i.test(k)?'interests':'odds';
 for(const r of rows)buckets.get(classify(category(r))).push(r);
 const available=tabs.filter(([k])=>buckets.get(k).length),nav=e('div','controls little-tabs'),body=e('div','little-tab-body');host.append(nav,body);
 const memoryKey=location.hash.split('/').slice(0,3).join('/');let selected=littleTabMemory.get(memoryKey);if(!available.some(([k])=>k===selected))selected=available[0]?.[0];
 const buttons=new Map();for(const [k,label] of available){const b=button(label,()=>paint(k));buttons.set(k,b);nav.append(b);}
 function paint(k){if(!k)return;littleTabMemory.set(memoryKey,k);for(const [id,b] of buttons)b.setAttribute('aria-pressed',String(id===k));body.replaceChildren();const items=buckets.get(k);const groups=new Map();
 for(const r of items){const cat=category(r),name=clean(r.Title||r.Label),value=val(r);const sub=k==='preferences'?(/^dislike/i.test(cat)?'dislikes':/^pet peeve/i.test(cat)?'pet peeves':'likes'):cat;if(!groups.has(sub))groups.set(sub,[]);groups.get(sub).push({r,name,value});}
 if(k==='favorites'){for(const [cat,entries] of groups){const g=e('div','little-grid');for(const {name,value} of entries){const icons=[[/food|meal|breakfast|dinner|snack|cuisine|restaurant/,'utensils'],[/drink|coffee|tea|beverage|cocktail|wine/,'cup'],[/dessert|cake|sweet|ice cream/,'cake'],[/animal|pet/,'paw'],[/season|weather|outdoor/,'leaf'],[/holiday|romance/,'heart'],[/scent|flower|plant/,'flower'],[/music|song|artist|band/,'music'],[/movie|film|tv|show/,'film'],[/book|author|reading/,'book'],[/color|colour/,'palette'],[/time|day|month/,'clock'],[/place|destination|travel|city/,'pin']];const kind=icons.find(([re])=>re.test(name.toLowerCase()))?.[1]||'star';g.append(add(e('div','little-item favorite-item'),favoriteIcon(kind),add(e('div','favorite-copy'),e('strong','',name),value&&value!==name?e('p','',value):null)));}body.append(g);}return;}
 if(k==='preferences'){const g=e('div','little-preferences');for(const cat of ['likes','dislikes','pet peeves']){const entries=groups.get(cat)||[];if(!entries.length)continue;const list=e('ul','little-bullets');for(const {name,value} of entries){const placeholder=/^(?:like|dislike|pet peeve)s?\s*#?\d+$/i.test(name);list.append(e('li','',value&&name&&value!==name&&!placeholder?name+': '+value:value||name));}g.append(add(e('section','little-pref-card'),e('h3','',cat+'.'),list));}body.append(g);return;}
 for(const [cat,entries] of groups){const g=e('div',k==='interests'?'little-interest-grid':'little-qa-grid');if(groups.size>1)body.append(e('h3','group-title',cat.toLowerCase()+'.'));for(const {name,value} of entries){const plain=k==='interests'&&(!value||value===name||/^(interest|hobby)\s*\d+$/i.test(name));if(plain)g.append(e('span','little-interest',value||name));else g.append(add(e('div','little-qa'),e('strong','',name),value&&value!==name?e('p','',value):null));}body.append(g);}
 }paint(selected);return true;
 }

 if(slug==='lifestyle'){renderLifestyle(rows,host);return true;}
 return false;
}

function renderCollection(slug,rows,host){
 host.classList.add("collection-"+slug);if(editorialCollection(slug,rows,host))return;
 const clean=t=>String(t||'').replace(/^(favorite|currently)\s+/i,'');
 const grid=()=>e('div','facts');
 const group=(name,items)=>{if(!items.length)return;const g=grid();g.append(...items.filter(Boolean));if(g.childElementCount)host.append(e('h2','group-title',name.toLowerCase()+'.'),g);};
 const card=(r,fields)=>{const g=grid();for(const [k,v] of fields){if(v!==''&&v!=null)g.append(fact(k,String(v)));}return panel(r.Title||'',imagesFor(r,slug),g.childElementCount?g:null);};
 if(slug==='current-era'||slug==='interview'){const parent=slug==='interview'?'Edition':'Era';for(const r of rows.filter(x=>x.type===parent)){const c=panel(r.Title,e('p','muted',r['Date Label']||''),r.Tagline?e('p','',r.Tagline):null,r.Description?e('p','',r.Description):null,r.song?e('p','song','♫ '+r.song):null,imagesFor(r,slug));const g=grid();for(const q of rows.filter(x=>x['Group ID']===r.id))if(q.Answer)g.append(fact(clean(q.Title),q.Answer));c.append(g);host.append(c);}return;}
 if(slug==='lifestyle'){for(const kind of ['Home','Wardrobe','Garage','Pets']){const list=rows.filter(r=>r.collection===kind);if(!list.length)continue;host.append(e('h2','group-title',kind.toLowerCase()+'.'));for(const r of list){const fields=[];const keys={'Neighborhood':'neighborhood','Property Type':'property type','Interior Style':'interior style','Make / Model':'make / model','Year':'year','Color':'exterior color','Species':'species','Breed':'breed','Sex':'sex','Birthday':'birthday','Adoption Date':'adoption date','Event Name':'event','Date Label':'date','Category':'category'};Object.assign(keys,{"Residents": "residents", "Moved In": "moved in", "Architecture": "architecture", "Ownership": "ownership", "Bedrooms": "bedrooms", "Bathrooms": "bathrooms", "Stories": "stories", "Color Palette": "color palette", "Outdoor Space": "outdoor space", "Favorite Room": "favorite room", "Favorite Spot": "favorite spot", "Favorite Home Feature": "favorite home feature", "Personal Touches": "personal touches", "Future Home Project": "future home project", "Household Pets": "household pets", "Vehicle Status": "vehicle status", "Vehicle Interior": "vehicle interior", "Vehicle Personality": "vehicle personality", "Usual Contents": "usual contents", "Pet Personality": "pet personality", "Nicknames": "nicknames", "Favorite Things": "favorite things", "Funny Habit": "funny habit"});for(const [k,label] of Object.entries(keys))if(r[k])fields.push([label,/Date|Birthday/.test(k)?date(r[k]):r[k]]);if(r.age!=null)fields.push(['age',r.age+' years']);const extra=[];for(const line of String(r.Description||'').split('\n')){const m=line.match(/^([^:]{1,45}):\s*(.+)$/);if(m)fields.push([m[1],m[2]]);else if(line.trim())extra.push(line);}const c=card(r,fields);if(extra.length)c.append(e('p','',extra.join('\n')));const floor=safeUrl(r['Floor Plan URL']);if(floor){const floorLink=link('view floor plan →',floor,'button');floorLink.target='_blank';floorLink.rel='noopener noreferrer';c.append(floorLink);}host.append(c);}}return;}
 if(slug==='travel'){const groups=new Map();for(const r of rows){const k=r.Category||'places';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(card(r,[['location',[r.City,r['State / Region'],r.Country].filter(Boolean).join(', ')],['dates',r['Date Label']||[date(r['Start Date']),date(r['End Date'])].filter(Boolean).join(' — ')]]));}for(const [k,v] of groups)group(k,v);return;}
 if(slug==='personality'){for(const kind of ['Compass','This or That']){const cards=rows.filter(r=>r.collection===kind).map(r=>{const a=String(r.Answer||'');const label=r.Title+' / '+r['Second Option'];if(kind==='Compass'&&/^[1-5]$/.test(a)){const c=fact(label,a+' / 5');const bar=e('div');bar.style.cssText='display:flex;gap:5px;margin-top:10px';for(let i=1;i<=5;i++){const dot=e('span');dot.style.cssText='flex:1;height:8px;border-radius:4px;background:'+(i===Number(a)?'var(--dark)':'var(--light)');bar.append(dot);}c.append(bar);return c;}return fact(label,a==='A'?r.Title:a==='B'?r['Second Option']:a);});group(kind,cards);}return;}
 if(slug==='playlist'){const list=e('div','stack');for(const r of rows)list.append(panel(r.Title,e('p','',r.Content||''),r.Featured?e('span','eyebrow','featured song'):null));host.append(list);return;}
 if(slug==='by-the-numbers'){group('by the numbers',rows.map(r=>{const c=e('div','fact');c.append(e('h2','',String(r.Value??'')),e('p','',r.Title));return c;}));return;}
 if(slug==='scrapbook'){for(const r of rows){host.append(panel(r.Title||'',imagesFor(r,'scrapbook'),e('p','muted',[r['Date Label'],r.Location].filter(Boolean).join(' · ')),e('p','',r.Content||r.Description||r.Caption||'')));}return;}
 const groups=new Map();for(const r of rows){const k=r.Category||r.collection||'entries';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(fact(clean(r.Title||r.Label),r.Content||r.Answer||r.Description||r.Value));}for(const [k,v] of groups)group(k,v);
}
function roulette(run){
 root.append(title('plot roulette.','find your next plotting match.'));
 const controls=e('div','controls roulette-controls'),muse=e('select'),kind=e('select'),keyword=e('input'),slot=e('div','stack'),short=e('details','panel roulette-shortlist');
 keyword.placeholder='keyword (optional)';keyword.setAttribute('aria-label','keyword');muse.setAttribute('aria-label','muse');kind.setAttribute('aria-label','connection category');
 const option=(select,v,t)=>{const o=e('option','',t);o.value=v;select.append(o);};
 option(muse,'','any muse');option(kind,'','any connection type');
 const norm=v=>String(v??'').trim().toLowerCase();
 const available=r=>r&&r.id&&r.title&&r.open!==false&&r.published!==false&&!/^(closed|unavailable|claimed|filled|taken|draft|private|unpublished|archived|inactive|false|no)$/.test(norm(r.availability))&&!/^(closed|unavailable|claimed|filled|taken|draft|private|unpublished|archived|inactive|false|no)$/.test(norm(r.status))&&!/^(false|no|draft|private|unpublished)$/.test(norm(r.published));
 let pool=[],last='',savedKeys=[],ready=false;
 const summary=e('summary'),savedList=e('div','stack');short.append(summary,savedList);
 function store(){try{localStorage.setItem('kh-v3-connection-shortlist',JSON.stringify(savedKeys));}catch{}}
 function showSaved(){summary.textContent='my plotting shortlist ('+savedKeys.length+')';savedList.replaceChildren();if(!savedKeys.length)savedList.append(e('p','muted','no saved connections yet.'));for(const key of savedKeys){const x=pool.find(x=>x.key===key);if(!x)continue;const {p,r}=x;const item=palette(e('div','roulette-saved'),p);item.append(portrait(p),add(e('div','roulette-saved-text'),e('strong','',p.name),e('p','',r.title),e('small','muted',r.category||'wanted connection')),add(e('div','roulette-actions'),button('view match',()=>{show(x);slot.scrollIntoView({block:'nearest'});}),button('remove',()=>{savedKeys=savedKeys.filter(k=>k!==key);store();showSaved();if(last===key)show(x);})));savedList.append(item);}}
 function show(x){const {p,r,plots,key}=x;last=key;const card=palette(e('article','roulette-match'),p),header=e('div','roulette-match-header'),meta=[age(p.birthday)!==''?age(p.birthday)+' years old':'',p.neighborhood].filter(Boolean).join(' · ');header.append(portrait(p),add(e('div','roulette-match-identity'),e('span','eyebrow','your plotting match.'),e('h2','',p.name+'.'),meta?e('p','',meta):null,link('view character profile →',path(p.id))));
 const body=e('div','roulette-match-body'),tags=e('div','roulette-tags');tags.append(e('span','','wanted connection'));if(r.category)tags.append(e('span','',norm(r.category)));body.append(tags,e('h3','',r.title),e('p','roulette-description',r.description||''));
 if(plots.length){const directions=e('div','roulette-directions');directions.append(e('h3','','potential plot directions.'));for(const plot of plots){const d=e('details','roulette-direction');d.append(e('summary','',plot.title),e('p','',plot.description||''),button('request this plot',()=>openConnectionDialog(p,{...r,plots},plot),'primary'));directions.append(d);}body.append(directions);}
 const save=button(savedKeys.includes(key)?'remove from shortlist':'save to shortlist',()=>{savedKeys=savedKeys.includes(key)?savedKeys.filter(k=>k!==key):[...savedKeys,key];store();showSaved();save.textContent=savedKeys.includes(key)?'remove from shortlist':'save to shortlist';});body.append(add(e('div','roulette-actions'),save,button('request connection',()=>openConnectionDialog(p,{...r,plots}),'primary')));card.append(header,body);slot.replaceChildren(card);
 }
 function choose(){if(!ready)return;const q=norm(keyword.value),matches=pool.filter(({p,r,plots})=>(!muse.value||p.id===muse.value)&&(!kind.value||norm(r.category)===kind.value)&&(!q||norm([p.name,r.title,r.description,r.category,...plots.flatMap(t=>[t.title,t.description])].join(' ')).includes(q)));const alternatives=matches.filter(x=>x.key!==last),choices=alternatives.length?alternatives:matches;if(!choices.length){slot.replaceChildren(notice('no matching connections. try different filters.'));return;}show(choices[Math.floor(Math.random()*choices.length)]);}
 const roll=button('find another plot',choose,'primary');roll.disabled=true;muse.disabled=kind.disabled=true;controls.append(muse,kind,keyword,roll);root.append(controls,slot,short);slot.append(notice('finding available plotting matches…'));summary.textContent='my plotting shortlist';
 muse.onchange=kind.onchange=choose;keyword.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();choose();}});
 (async()=>{let cursor=0,failed=0;const found=[];await Promise.all(Array.from({length:Math.min(6,profiles.length)},async()=>{while(cursor<profiles.length&&run===serial){const p=profiles[cursor++];try{const data=await file(p.id,'connections.json');for(const r of data.entries||[]){if(norm(r.kind)!=='wanted'||!available(r))continue;const plots=(r.plots||[]).filter(available);found.push({p,r,plots,key:p.id+'/'+r.id});}}catch{failed++;}}}));if(run!==serial)return;pool=found;const eligible=new Set(pool.map(x=>x.p.id));for(const p of profiles)if(eligible.has(p.id))option(muse,p.id,p.name);const categories=[...new Set(pool.map(x=>norm(x.r.category)).filter(Boolean))].sort((a,b)=>a.localeCompare(b));for(const c of categories)option(kind,c,c);
 try{const newer=localStorage.getItem('kh-v3-connection-shortlist');const old=JSON.parse(localStorage.getItem('kh-v3-shortlist')||'[]');const raw=newer!==null?JSON.parse(newer):(Array.isArray(old)?old.filter(x=>x.type==='connection'||x.type==='plot').map(x=>String(x.key).split('/').slice(0,2).join('/')):[]);savedKeys=[...new Set(Array.isArray(raw)?raw:[])].filter(k=>pool.some(x=>x.key===k));}catch{}showSaved();ready=true;roll.disabled=muse.disabled=kind.disabled=false;choose();if(failed)controls.after(e('p','muted','some connection files could not be loaded. refresh to try again.'));})();
}


let liveBridge=null;
function liveRPC(method,payload){if(!liveBridge)liveBridge=connectLiveBridge();return liveBridge.then(b=>b.call(method,payload));}
function connectLiveBridge(){return new Promise((resolve,reject)=>{const nonce=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');const iframe=e('iframe');iframe.title='live writing service';iframe.hidden=true;const u=new URL(LEGACY);u.searchParams.set('page','v3-bridge');u.searchParams.set('nonce',nonce);const pending=new Map();let seq=0,peer=null,origin='';const timeout=setTimeout(()=>{window.removeEventListener('message',listen);iframe.remove();liveBridge=null;reject(new Error('live writing service unavailable. confirm bridge deployment.'));},20000);function listen(ev){const d=ev.data;if(!d||d.channel!=='kh-v3-live'||d.nonce!==nonce||!/^https:\/\/(?:[a-z0-9-]+[.-])?script\.googleusercontent\.com$/.test(ev.origin))return;if(d.type==='ready'&&!peer){peer=ev.source;origin=ev.origin;clearTimeout(timeout);resolve({call(method,payload){return new Promise((ok,bad)=>{const id=String(++seq),timer=setTimeout(()=>{pending.delete(id);bad(new Error('live request timed out; check before resubmitting.'));},65000);pending.set(id,{ok,bad,timer});peer.postMessage({channel:'kh-v3-live',nonce,type:'call',id,method,payload},origin);});}});return;}if(ev.source!==peer||ev.origin!==origin||d.type!=='result')return;const task=pending.get(d.id);if(!task)return;clearTimeout(task.timer);pending.delete(d.id);if(d.ok)task.ok(d.value);else task.bad(new Error(d.error||'request failed'));}window.addEventListener('message',listen);iframe.src=u.href;document.body.append(iframe);});}
// Local compatibility adapter for the existing tracker renderer, not a general-purpose RPC proxy.
const google={script:{run:{withSuccessHandler(ok){return{withFailureHandler(bad){return new Proxy({}, {get(_target,method){return (...args)=>liveRPC(String(method),args[0]).then(ok,bad);}});}};}}}};
function liveField(form,label,tag='input'){const input=e(tag);form.append(add(e('label','live-field'),e('span','',label),input));return input;}
function whoField(form){const sel=liveField(form,'who starts?','select');for(const [v,t] of [['undecided','we can decide together'],['requester',"i’ll write the starter"],['owner','you write the starter']]){const opt=e('option','',t);opt.value=v;sel.append(opt);}return sel;}
function starterNotes(who,notes){const label={undecided:'we can decide together',requester:'requesting writer',owner:'muse owner'}[who]||'we can decide together';return 'who starts: '+label+'\n'+notes;}
function liveDialog(p,heading){const dialog=palette(e('dialog','live-dialog'),p);const content=e('div','live-dialog-content');dialog.append(add(e('div','live-dialog-head'),e('h2','',heading),button('close',()=>dialog.close())),content);dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);dialog.showModal();return content;}
function submitLive(form,method,payload){const submit=e('button','primary','submit request'),status=e('p','muted');submit.type='submit';status.setAttribute('role','status');form.append(submit,status);form.onsubmit=async ev=>{ev.preventDefault();if(!form.reportValidity())return;submit.disabled=true;status.textContent='submitting…';try{const r=await liveRPC(method,payload());if(r?.ok===false||r?.success===false)throw Error(r.message||'request not accepted');status.textContent=r?.message||'request received';}catch(err){status.textContent=err.message;submit.disabled=false;}};}
function identityFields(form){const writer=liveField(form,'writer name'),character=liveField(form,'your character');for(const x of [writer,character]){x.required=true;x.maxLength=100;}const hp=liveField(form,'website');hp.parentElement.hidden=true;hp.tabIndex=-1;return{writer,character,hp};}
function openConnectionDialog(p,r,plot){const established=String(r.kind).toLowerCase()==='established',host=liveDialog(p,established?'suggest a change.':'request a connection.');host.append(e('p','',r.title));const form=e('form','live-form');host.append(form);const {writer,character,hp}=identityFields(form);let select=null;if(!established&&r.plots?.length){select=liveField(form,'plot direction','select');for(const [v,t] of [['','other / custom idea'],...r.plots.map(x=>[x.id,x.title])]){const o=e('option','',t);o.value=v;select.append(o);}select.value=plot?.id||'';}const notes=liveField(form,established?'proposed changes':'notes / custom plot idea','textarea');notes.required=established||!select||!select.value;if(select)select.onchange=()=>notes.required=!select.value;notes.maxLength=established?2500:1500;submitLive(form,established?'kh2RestoredEstablishedChange':'kh2RestoredClaimRequest',()=>established?{characterId:p.id,establishedName:r.title,writerName:writer.value,characterName:character.value,proposedChanges:notes.value,website:hp.value}:{connectionId:r.id,characterId:p.id,writerName:writer.value,characterName:character.value,miniPlotId:select?.value||'',notes:notes.value,website:hp.value});}
async function openStarterDialog(p,starterId=''){const host=liveDialog(p,'request a starter.');host.append(e('p','muted','checking current availability…'));try{const state=await liveRPC('kh2RestoredStarterAvailability',p.id);if(!host.isConnected)return;host.replaceChildren();if(!state?.open||Number(state.remaining)<=0){host.append(notice('starter requests are currently closed or full.'));return;}host.append(e('p','',state.remaining+' starter spots available'),state.note?e('p','muted',state.note):e('span'));const form=e('form','live-form');host.append(form);const {writer,character,hp}=identityFields(form),chooser=kh13StarterChoice(form,p.id,'individual',[],starterId),who=whoField(form),notes=liveField(form,'additional notes (optional)','textarea');notes.maxLength=1200;submitLive(form,'khTDRequestStarter',()=>({museId:p.id,writer:writer.value,character:character.value,...chooser.values(),notes:starterNotes(who.value,notes.value),website:hp.value}));const send=form.querySelector('button[type=submit]');const original=form.onsubmit;form.onsubmit=ev=>{if(!chooser.valid()){ev.preventDefault();return;}original(ev);};}catch(err){host.replaceChildren(notice(err.message),link('open current starter requests',legacy(p.id,'starters'),'button'));}}
async function starterAvailability(host,p){const strip=add(e('section','availability-strip'),e('strong','','checking starter availability…'),link('thread tracker →','#/writing','button'));host.append(strip);try{const state=await liveRPC('kh2RestoredStarterAvailability',p.id);if(!strip.isConnected)return;const open=!!state?.open&&Number(state.remaining)>0;host.dataset.starterOpen=String(open);host.querySelectorAll('.starter-request').forEach(b=>{b.disabled=!open;b.textContent=open?'request this starter':'requests closed';});strip.replaceChildren(add(e('div','availability-copy'),e('span','eyebrow','starter availability'),e('strong','',open?state.remaining+' starter '+(Number(state.remaining)===1?'spot':'spots')+' open':state.state==='closed'||state.enabled===false?'currently closed':'all starter spots filled'),open&&state.note?e('p','',state.note):null),open?button('request a starter',()=>openStarterDialog(p),'primary'):null,link('thread tracker →','#/writing','button'));}catch(err){if(strip.isConnected)strip.replaceChildren(e('strong','','live availability unavailable'),link('check current availability',legacy(p.id,'starters'),'button'));}}

const el=e;
function kh13StarterChoice(form,museId,channel,initialRows,preferredId=''){
 const group=el('fieldset','kh13-choice');group.append(el('legend','','starter preference'));
 const radios={};[['surprise','surprise me / no preference'],['specific','choose an existing starter idea'],['custom','suggest my own idea']].forEach(([v,t])=>{const label=el('label','kh13-radio'),r=el('input');r.type='radio';r.name='starterPreference';r.value=v;r.checked=v===(preferredId?'specific':'surprise');radios[v]=r;label.append(r,document.createTextNode(t));group.append(label);});form.append(group);
 const specifics=el('div','kh13-specific'),label=el('label','','available starter ideas'),select=el('select'),preview=el('div','kh13-preview'),message=el('p','kh13-message');label.append(select);specifics.append(label,message,preview);form.append(specifics);
 const customWrap=el('label','kh13-custom','your starter idea'),custom=el('textarea');custom.maxLength=2000;custom.rows=4;customWrap.append(custom);form.append(customWrap);
 let rows=[],loaded=false,loading=false;
 const mode=()=>Object.keys(radios).find(k=>radios[k].checked)||'surprise';
 function paint(){preview.replaceChildren();const r=rows.find(x=>x.id===select.value);preview.hidden=!r;if(r){preview.append(el('small','','selected starter idea'),el('strong','',r.title));if(r.category)preview.append(el('span','kh13-category',r.category));if(r.description)preview.append(el('p','',r.description));}}
 function populate(data){rows=(data||[]).filter(r=>r.id&&r.title&&r.open!==false&&!/closed|claimed/i.test(r.availability||''));loaded=true;loading=false;select.replaceChildren();const blank=el('option','','select a starter idea');blank.value='';select.append(blank);const groups=new Map();rows.forEach(r=>{const c=r.category||'everyday';if(!groups.has(c)){const g=el('optgroup');g.label=String(c).toLowerCase();groups.set(c,g);select.append(g);}const o=el('option','',r.title+' ('+c+')');o.value=r.id;groups.get(c).append(o);});if(preferredId&&rows.some(r=>r.id===preferredId))select.value=preferredId;message.textContent=rows.length?'':'no available ideas — choose another preference';select.disabled=!rows.length;paint();update();}
 function fetchRows(){if(loaded||loading)return;loading=true;message.textContent='loading available starter ideas…';select.disabled=true;if(channel==='event'){populate(initialRows);return;}google.script.run.withSuccessHandler(populate).withFailureHandler(e=>{loading=false;message.textContent='unable to load ideas: '+(e.message||String(e));const retry=el('button','kh-button','retry');retry.type='button';retry.onclick=fetchRows;message.append(document.createTextNode(' '),retry);}).kh13PublicStarterIdeas(museId);}
 function update(){const v=mode();specifics.hidden=v!=='specific';customWrap.hidden=v!=='custom';select.required=v==='specific';custom.required=v==='custom';if(v==='specific'){if(!loaded&&!loading)fetchRows();} }
 Object.values(radios).forEach(r=>r.onchange=update);select.onchange=paint;update();
 return {values:()=>({choice:mode(),starterId:mode()==='specific'?select.value:'',idea:mode()==='custom'?custom.value:''}),valid:()=>{if(mode()==='specific'&&(!loaded||!rows.some(r=>r.id===select.value))){message.textContent='choose an available starter idea or another preference';return false;}return true;}};
}

function renderTracker(run){
 root.append(title('thread tracker.'));
 const stage=el('div');stage.append(el('p','muted','loading current threads…'));root.append(stage);
 const state={muse:'all',q:'',status:'all',type:'all',panel:'',thread:null,addMuse:'',openOnly:false};
 function fail(err){if(run!==serial)return;stage.replaceChildren(el('p','khtd-error',err.message||String(err)),link('open current thread tracker',livePage('threads'),'button'));}
 function load(){google.script.run.withSuccessHandler(draw).withFailureHandler(fail).khTDPublicDirectory();}
 function setOptions(sel,options,value){sel.replaceChildren();options.forEach(([v,text])=>{const o=el('option','',text);o.value=v;sel.append(o)});sel.value=value;}
 function formField(form,title,element){const label=el('label');label.append(el('span','',title),element);form.append(label);return element;}
 function submission(form,method,payload,after,validate){const action=el('button','khtd-control khtd-primary','submit');action.type='submit';const result=el('div','khtd-muted');form.append(action,result);form.onsubmit=e=>{e.preventDefault();if(validate&&!validate())return;action.disabled=true;result.textContent='submitting…';google.script.run.withSuccessHandler(r=>{if(r?.ok===false||r?.success===false){result.textContent=r.message||'request not accepted';action.disabled=false;return;}result.textContent=r?.message||'saved';if(after)after()}).withFailureHandler(err=>{action.disabled=false;result.textContent=err.message||String(err);result.className='khtd-error'})[method](payload());};}
 function draw(data){if(run!==serial)return;stage.replaceChildren();const muses=data.muses||[],threads=data.threads||[];const byId=new Map(muses.map(m=>[m.id,m]));
  const counts=el('div','khtd-stats');[['current threads',threads.length],['muses',muses.length],['open starter spots',muses.reduce((n,m)=>n+(m.starter?.remaining||0),0)]].forEach(([label,num])=>{const box=el('div','khtd-stat');box.append(el('strong','',String(num)),el('span','khtd-muted',label));counts.append(box)});stage.append(counts);
  // Starter requests now live within each muse section, not in a global
  // form or a separate page-bottom gallery. No changes to the Writing Queue API.
  function addForm(host,m){
   host.replaceChildren();
   const form=el('form','khtd-form');
   form.append(el('strong','','request a thread / starter with '+m.name));if(m.starter?.note?.trim())form.append(el('p','khtd-call-note',m.starter.note));
   const writer=formField(form,'your writer name',el('input'));
   writer.required=true;writer.maxLength=100;
   const character=formField(form,'your character',el('input'));
   character.required=true;character.maxLength=100;
   const chooser=kh13StarterChoice(form,m.id,'individual',[]);
   const who=whoField(form);const notes=formField(form,'additional notes (optional)',el('textarea'));
   notes.maxLength=1200;
   const hp=el('input');hp.name='website';hp.tabIndex=-1;hp.style.display='none';form.append(hp);
   form.append(el('p','khtd-muted','your request will be saved as pending in writing queue. the owner adds approved threads to all threads manually.'));
   submission(form,'khTDRequestStarter',()=>({museId:m.id,writer:writer.value,character:character.value,...chooser.values(),notes:starterNotes(who.value,notes.value),website:hp.value}),()=>load(),chooser.valid);
   const cancel=el('button','khtd-control','cancel');cancel.type='button';cancel.style.marginLeft='8px';cancel.onclick=()=>host.replaceChildren();
   form.append(cancel);host.append(form);
   form.scrollIntoView({block:'nearest',behavior:'smooth'});
  }
  const toolbar=el('div','khtd-toolbar'),search=el('input'),museFilter=el('select'),statusFilter=el('select'),typeFilter=el('select');search.placeholder='search writer or character…';search.value=state.q;
  setOptions(museFilter,[['all','all muses'],...muses.map(m=>[m.id,m.name])],state.muse);
  setOptions(statusFilter,[['all','all statuses'],...Array.from(new Set(threads.map(t=>t.status).filter(Boolean))).sort().map(x=>[x,x])],state.status);
  setOptions(typeFilter,[['all','all types'],...Array.from(new Set(threads.map(t=>t.type).filter(Boolean))).sort().map(x=>[x,x])],state.type);
  const only=el('input');only.type='checkbox';only.checked=state.openOnly;const onlyLabel=el('label','khtd-open-filter');onlyLabel.append(only,document.createTextNode('accepting starter calls only'));only.onchange=()=>{state.openOnly=only.checked;render()};toolbar.append(search,museFilter,statusFilter,typeFilter,onlyLabel);stage.append(toolbar);const entriesArea=el('div');stage.append(entriesArea);
  function discuss(formParent,t){formParent.replaceChildren();const form=el('form','khtd-form');form.append(el('strong','','discuss thread with '+t.character));
    const name=formField(form,'your writer name',el('input'));name.required=true;name.maxLength=100;
    const action=formField(form,'what would you like to suggest?',el('select'));setOptions(action,[['wrap','start wrapping up'],['end','end this thread'],['pause','pause temporarily'],['continue','keep writing'],['other','other']],'wrap');
    const closing=formField(form,'who should write the closing reply?',el('select'));setOptions(closing,[['discuss','discuss together'],['me','i will write it'],['owner','muse owner will write it']],'discuss');
    const notes=formField(form,'notes (optional)',el('textarea'));notes.maxLength=1500;
    const hp=el('input');hp.tabIndex=-1;hp.style.display='none';form.append(hp);
    form.append(el('p','khtd-muted','this creates a pending request in thread updates; it does not change all threads.'));
    submission(form,'khTDRequestUpdate',()=>({threadId:t.id,writer:name.value,action:action.value,closing:closing.value,notes:notes.value,website:hp.value}),()=>form.replaceChildren(el('p','', 'suggestion received.')));
    formParent.append(form);
  }
  function render(){entriesArea.replaceChildren();const q=state.q.toLowerCase();let matched=0;
   muses.filter(m=>(state.muse==='all'||m.id===state.muse)&&(!state.openOnly||m.starter?.open)).forEach(m=>{const rows=threads.filter(t=>t.museId===m.id&&(state.status==='all'||t.status===state.status)&&(state.type==='all'||t.type===state.type)&&(!q||[m.name,t.writer,t.character,t.type].join(' ').toLowerCase().includes(q)));
    if(q&&!rows.length||state.status!=='all'&&!rows.length||state.type!=='all'&&!rows.length)return;matched+=rows.length;
    const section=el('section','khtd-muse');section.style.setProperty('--td-primary',m.primary);section.style.setProperty('--td-text',m.contrast);section.style.setProperty('--td-dark',m.dark||'#4d3530');section.style.setProperty('--td-light',m.light||'#f7f2ee');
    const head=el('div','khtd-muse-head');
    // Keep the thread count directly under the muse name. Two actions only.
    // Two-column header: muse name + thread count LEFT, both buttons RIGHT.
    // Keep the two sides in the same row even if the buttons need to wrap
    // inside their own right-hand column on narrow screens.
    head.style.display='grid';head.style.gridTemplateColumns='minmax(0, 1fr) auto';
    head.style.alignItems='center';head.style.columnGap='16px';head.style.rowGap='8px';
    head.style.width='100%';head.style.boxSizing='border-box';
    const heading=el('div');heading.style.display='flex';heading.style.flexDirection='column';
    heading.style.alignItems='flex-start';heading.style.gap='3px';heading.style.minWidth='0';
    const threadCount=el('span','',rows.length+' thread'+(rows.length===1?'':'s'));
    threadCount.style.fontSize='13px';threadCount.style.opacity='.9';
    heading.append(el('strong','',m.name),threadCount);
    const actions=el('div');actions.style.display='flex';actions.style.alignItems='center';
    actions.style.justifyContent='flex-end';actions.style.justifySelf='end';
    actions.style.flexWrap='wrap';actions.style.gap='8px';actions.style.minWidth='0';
    const call=m.starter||{};
    const isOpen=!!call.open&&Number(call.remaining)>0;
    const body=el('div','khtd-muse-body');const profile=link('view character profile',path(m.id));
    profile.className='khtd-muted';body.append(profile);
    const requestSpace=el('div');body.append(requestSpace);
    const buttonStyle=button=>{
      button.style.display='inline-flex';button.style.alignItems='center';button.style.justifyContent='center';
      button.style.minHeight='36px';button.style.boxSizing='border-box';
      button.style.padding='7px 12px';button.style.borderRadius='8px';
      button.style.fontSize='13px';button.style.fontWeight='700';
      button.style.textDecoration='none';button.style.lineHeight='1.25';
      button.style.background='#fffaf5';button.style.color='#45302c';
      button.style.border='1px solid rgba(60,40,40,.22)';
    };
    const callButton=el('button','khtd-control',isOpen?'request a starter':call.enabled?'starter calls full':'starter calls closed');
    callButton.type='button';buttonStyle(callButton);
    if(isOpen){
      callButton.title=call.remaining+' of '+call.capacity+' starter spots available';
      callButton.onclick=()=>{
        if(requestSpace.childNodes.length){requestSpace.replaceChildren();callButton.textContent='request a starter';}
        else {addForm(requestSpace,m);callButton.textContent='hide request form';}
      };
    }else{
      callButton.disabled=true;
      callButton.style.opacity='.72';callButton.style.cursor='not-allowed';
      callButton.setAttribute('aria-label',call.enabled?'starter calls full':'starter calls closed');
    }
    const starterLink=link('view thread ideas',path(m.id,'starters'));
    starterLink.className='khtd-control';buttonStyle(starterLink);
    if(!call.enabled)actions.append(callButton);actions.append(starterLink);
    const strip=el('div','khtd-call-strip');if(call.enabled){const info=el('div','khtd-call-info');const line=el('div','khtd-call-count');line.append(el('span','khtd-call-dot'+(isOpen?' is-open':'')),el('strong','',isOpen?call.remaining+' starter '+(call.remaining===1?'spot':'spots')+' available':'all starter spots filled'));info.append(line);if(isOpen&&call.note?.trim())info.append(el('div','khtd-call-note',call.note));strip.append(info,callButton);}
    head.append(heading,actions);
    if(!rows.length)body.append(el('p','khtd-muted','no current threads yet. new requests are accepted only when starter spots are available.'));
    rows.forEach(t=>{
      const wrap=el('div','khtd-entry khtd-hybrid');
      const title=el('div','khtd-hybrid-title');
      const writer=el('div','khtd-hybrid-writer');writer.append(document.createTextNode('written by '),el('strong','',t.writer));
      title.append(el('b','',t.character),writer);
      const details=el('div','khtd-hybrid-details');
      function field(label,value){const f=el('div','khtd-hybrid-field');f.append(el('span','khtd-hybrid-label',label),el('span','khtd-hybrid-value',value));return f;}
      details.append(field('last update',t.updated||'not recorded'));
      const right=el('div','khtd-status-actions');
      const statusKey=String(t.status||'').trim().toLowerCase().replace(/[_\s]+/g,'-');
      const statusClass=['drafted','replied','to-receive','to-start'].includes(statusKey)?' khtd-status--'+statusKey:'';
      const statusField=el('div','khtd-hybrid-action');statusField.append(el('span','khtd-hybrid-label','status'),el('span','khtd-badge'+statusClass,t.status||'current'));
      const discussField=el('div','khtd-hybrid-action');const btn=el('button','khtd-control','discuss');btn.type='button';
      const panel=el('div');btn.setAttribute('aria-expanded','false');btn.onclick=()=>{if(panel.childNodes.length){panel.replaceChildren();btn.setAttribute('aria-expanded','false');}else{discuss(panel,t);btn.setAttribute('aria-expanded','true');}};
      discussField.append(btn);right.append(statusField,discussField);details.append(right);wrap.append(title,details);
      const container=el('div');container.append(wrap,panel);body.append(container);
    });
    section.append(head);if(call.enabled)section.append(strip);section.append(body);entriesArea.append(section)});
   if(!entriesArea.childNodes.length)entriesArea.append(el('p','muted','no matching threads.'));
  }
  search.oninput=()=>{state.q=search.value;render()};museFilter.onchange=()=>{state.muse=museFilter.value;render()};statusFilter.onchange=()=>{state.status=statusFilter.value;render()};typeFilter.onchange=()=>{state.type=typeFilter.value;render()};render();

 }
 load();
}

function topnav(active){top.replaceChildren();for(const [key,label] of [['muses','muse directory'],['writing','thread tracker'],['roulette','plot roulette']]){const a=link(label,'#/'+key,active===key?'active':'');if(active===key)a.setAttribute('aria-current','page');top.append(a);}}
async function about(run){
  root.append(title('about & guidelines.'));
  try {
    const response=await fetch('data/about.json',{cache:'no-cache'});
    if(!response.ok)throw new Error('Guidelines file unavailable');
    const data=await response.json();
    if(run!==serial)return;
    const stack=e('div','stack');
    for(const section of (Array.isArray(data.sections)?data.sections:[])){
      const paragraphs=(Array.isArray(section.paragraphs)?section.paragraphs:[]).filter(v=>typeof v==='string'&&v.trim());
      if(!paragraphs.length)continue;
      const panel=e('section','panel');panel.append(e('h2','group-title',String(section.heading||'')));
      for(const p of paragraphs)panel.append(e('p','',p));
      stack.append(panel);
    }
    if(!stack.childElementCount)stack.append(notice('guidelines are coming soon.'));
    root.append(stack);
  }catch(err){if(run!==serial)return;root.append(notice('guidelines are currently unavailable.'));}
  if(run===serial)root.append(link('open current Muse Hub →',LEGACY,'button'));
}
async function route(){const run=++serial;root.replaceChildren();const loading=e('p','loading','loading…');loading.setAttribute('role','status');root.append(loading);let parts;try{parts=(location.hash.slice(2)||'muses').split('/').map(decodeURIComponent);}catch{parts=['muses'];}const page=parts[0]==='about'?'muses':parts[0]==='threads'?'writing':parts[0];topnav(page==='muse'?'muses':page);try{if(!profiles.length){const d=await get('directory.json');profiles=(d.profiles||[]).filter(p=>p.id&&p.name).sort((a,b)=>(a.order||0)-(b.order||0)||a.name.localeCompare(b.name));}if(run!==serial)return;root.replaceChildren();if(page==='muse')await character(parts[1],parts[2]||'overview',parts[3]||'',run);else if(page==='writing'){renderTracker(run);}else if(page==='roulette'){roulette(run);}else if(page==='about'){await about(run);}else directory();}catch(err){if(run!==serial)return;root.replaceChildren(title('unable to load this page.'),e('p','error',err.message),button('try again',()=>{cache.clear();profiles=[];route();}),link('open current Muse Hub',LEGACY,'button'));}if(run===serial){window.scrollTo(0,0);root.focus({preventScroll:true});}}
window.addEventListener('hashchange',route);route();
})();
