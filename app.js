'use strict'
const $=s=>document.querySelector(s),modal=$('dialog'),key='mahaliana:riz:v1',previousKey=key+':old',demo=false
const blank=()=>({version:'riz1',lots:[],ops:[],rules:[],done:{}})
const day=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
const add=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10),gap=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000)
const fmt=(d,long=false)=>new Date(d+'T12:00').toLocaleDateString('fr-FR',{weekday:long?'long':undefined,day:'numeric',month:long?'long':'short',year:'numeric'})
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const num=x=>x.toLocaleString('fr-FR',{maximumFractionDigits:4}),ar=x=>num(x)+' Ar',uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8)
const btn=(t,a,c='')=>'<button type="button" class="'+c+'" onclick="'+esc(a)+'">'+t+'</button>',small=t=>'<small>'+t+'</small>',row=(...x)=>'<div class="row">'+x.join('')+'</div>',card=(t,c='')=>'<div class="card '+c+'">'+t+'</div>',h=t=>'<h2>'+t+'</h2>',tag=t=>'<span class="chip">'+t+'</span>',metric=t=>'<strong class="metric">'+t+'</strong>'
function field(t,k,v='',type='text',a='required'){return '<label>'+t+'<input type="'+type+'" name="'+k+'" value="'+esc(v)+'" '+(type==='date'?'min="1900-01-01" max="2200-12-31" ':type==='number'?'step="any" ':'maxlength="180" ')+a+'></label>'}
const number=(t,k,v,a='required min="0"')=>field(t,k,v,'number',a),select=(t,k,opts,val)=>'<label>'+t+'<select required name="'+k+'">'+opts.map(([id,n])=>'<option value="'+esc(id)+'" '+(id==val?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'
const isDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&add(d,0)===d&&d>='1900-01-01'&&d<='2200-12-31'
function valid(d){
 const ok=x=>Number.isFinite(x)&&x>=0&&x<=1e12,txt=x=>typeof x==='string'&&x.length<=180
 return d?.version==='riz1'&&['lots','ops','rules'].every(k=>Array.isArray(d[k])&&d[k].every(o=>o&&/^[a-z0-9]{1,32}$/.test(o.id)&&txt(o.name)&&o.name.trim()&&(k==='lots'||(d.lots.some(p=>p.id===o.lot)&&isDate(o.date)))))&&d.lots.every(p=>isDate(p.start)&&txt(p.variety)&&[p.area,p.cycle,p.kg,p.rate,p.white,p.gain].every(ok)&&p.area>0&&Number.isInteger(p.cycle)&&p.cycle<=365&&p.white<=p.kg&&p.rate<=100&&(!p.end||isDate(p.end)&&p.end>=p.start))&&d.ops.every(o=>ok(o.amount)&&['culture','moulin'].includes(o.type)&&txt(o.cat))&&d.rules.every(o=>Number.isInteger(o.repeat)&&o.repeat>=0&&o.repeat<=365&&(!o.until||isDate(o.until)&&o.until>=o.date))&&d.done&&typeof d.done==='object'&&!Array.isArray(d.done)&&Object.values(d.done).every(isDate)
}
let raw=localStorage.getItem(key),data=raw?JSON.parse(raw):blank(),lotFilter='',tab=0,date=day(),clock=day()
if(!valid(data))throw Error('Sauvegarde incompatible')
const lot=id=>data.lots.find(p=>p.id===id),chosen=()=>lot(lotFilter)||data.lots[0],summaryOf=d=>d.lots.length+' parcelle(s) · '+d.ops.length+' dépense(s) · '+d.rules.length+' rappel(s) personnel(s)'
function save(fn){
 if(localStorage.getItem(key)!==raw)return alert('Autre onglet modifié. Rechargez la page.')
 let d=structuredClone(data);fn(d)
 if(!valid(d))return alert('Vérifiez les dates, les montants et les poids.')
 let s=JSON.stringify(d)
 try{localStorage.setItem(key,s)}catch{return alert('Stockage plein. Exportez vos données avant de continuer.')}
 data=d;raw=s;modal.close();render();pump()
}
function show(title,body,submit){
 const f=$('dialog form')
 f.innerHTML=row(h(title),btn('✕','modal.close()','link'))+body+(submit?'<button class="primary">Enregistrer</button>':'')
 f.onsubmit=e=>{e.preventDefault();if(submit)submit(Object.fromEntries(new FormData(f)))}
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function put(k,id,v){save(d=>{let i=d[k].findIndex(x=>x.id===id);if(i<0)d[k].unshift(v);else d[k][i]=v})}
function del(k,id){
 if(!confirm(k==='lots'?'Supprimer cette parcelle, ses dépenses et ses rappels ?':'Supprimer cette ligne ?'))return
 save(d=>{d[k]=d[k].filter(x=>x.id!==id);if(k==='lots'){for(let t of ['ops','rules'])d[t]=d[t].filter(o=>o.lot!==id);lotFilter=''}
 for(let j of Object.keys(d.done))if(j.startsWith(id+'-')||j.includes('-'+id+'-'))delete d.done[j]})
}
const removeBtn=(k,id)=>id?btn('Supprimer','del("'+k+'","'+id+'")','red'):''
function edit(id){
 let p=lot(id)||{start:day(),gain:20,rate:0}
 show(id?'Ma parcelle':'Nouvelle parcelle',tag('Riz pluvial · Vary an-tanety')+field('Nom de la terre','name',p.name,'text','required placeholder="Ex. Mahitsy Nord"')+number('Surface en m² · 1 ha = 10 000 m²','area',p.area,'required min="0.01"')+field('Variété (facultatif)','variety',p.variety,'text','placeholder="Ex. FOFIFA 201"')+field('Date de semis prévue ou réelle','start',p.start,'date')+field('Cycle du semis à maturité, en jours','cycle',p.cycle||'','number','min="1" max="365" step="1" placeholder="Facultatif"')+small('Demandez la durée adaptée à votre altitude au fournisseur de semences. Sans cycle, seuls les rappels de fin de culture estimée manquent.')+number('Paddy sec vendable estimé ou pesé (kg)','kg',p.kg||'','min="0" placeholder="À compléter plus tard"')+number('Gain souhaité sur les dépenses (%)','gain',p.gain)+small('20 % signifie gagner 20 Ar pour 100 Ar dépensés. Vous pouvez modifier ce taux dans Prix.')+(id?field('Récolte réelle · laisser vide si en cours','end',p.end,'date','')+small('La récolte arrête les visites quotidiennes. Pour une nouvelle saison, créez une nouvelle fiche.')+removeBtn('lots',id):''),v=>{
 if(v.end&&(v.end>day()||v.end<v.start))return alert('Vérifiez la date de récolte.')
 if(+v.kg<(p.white||0))return alert('Corrigez d’abord le poids blanc dans Prix.')
 if(id&&v.start!==p.start&&Object.keys(data.done).some(k=>k.startsWith(id+'-auto'))&&!confirm('Recalculer les étapes automatiques et effacer leurs coches ?'))return
 let x={...p,...v,id:id||uid(),area:+v.area,kg:+v.kg,cycle:+v.cycle,gain:+v.gain,white:p.white||0}
 lotFilter=x.id
 save(d=>{if(id){d.lots[d.lots.findIndex(l=>l.id===id)]=x;if(v.start!==p.start)for(let k in d.done)if(k.startsWith(id+'-auto'))delete d.done[k]}else d.lots.unshift(x)})
 })
}
const picker=(id)=>select('Parcelle','lot',data.lots.map(p=>[p.id,p.name]),id||chosen().id)
function cost(id,pid){
 let o=data.ops.find(x=>x.id===id)||{date:day(),lot:pid}
 show(id?'Modifier la dépense':'Nouvelle dépense',picker(o.lot)+field('Date','date',o.date,'date')+select('Catégorie','cat',['Semences','Main-d’œuvre','Préparation du sol','Engrais','Sarclage','Transport','Récolte','Séchage','Décorticage','Autre'].map(a=>[a,a]),o.cat)+field('Détail (facultatif)','name',o.name,'text','')+number('Montant total payé (Ar)','amount',o.amount,'required min="1" step="1"')+select('Inclure cette dépense dans','type',[['culture','Paddy et riz blanc'],['moulin','Riz blanc uniquement']],o.type)+small('Pour le décorticage, saisissez le coût total du lot une seule fois.')+removeBtn('ops',id),v=>put('ops',id,{...v,id:id||uid(),name:v.name.trim()||v.cat,amount:+v.amount}))
 $('select[name=cat]').onchange=e=>$('select[name=type]').value=e.target.value==='Décorticage'?'moulin':'culture'
}
function rule(id){
 let a=data.rules.find(r=>r.id===id)||{date,repeat:0}
 show('Rappel personnel',picker(a.lot)+field('Travail à faire','name',a.name)+field('Première date','date',a.date,'date')+number('Répéter tous les combien de jours ?','repeat',a.repeat,'required min="0" max="365" step="1"')+small('0 = une seule fois. 1 = chaque jour. 7 = chaque semaine.')+field('Dernière date (facultatif)','until',a.until,'date','')+small('Un rappel personnel continue après la récolte si vous ne fixez pas de fin.')+removeBtn('rules',id),v=>put('rules',id,{...v,id:id||uid(),repeat:+v.repeat}))
}
function plan(p,from,to,daily=true){
 let items=[],s=p.start,j=p.id+'-auto-',end=p.end
 function task(d,k,t,n,r='',after=false){
 if(d>=from&&d<=to&&(!end||d<end||after))items.push({d,k,t,n,p,r,done:data.done[k]})
 }
 const step=(i,k,t,n)=>task(add(s,i),j+k,t,n)
 step(-14,'prep','Choisir la semence','Confirmez la variété et sa durée à votre altitude. Vérifiez la disponibilité des semences et consultez le calendrier régional.')
 step(-7,'land','Préparer la terre','Retirez les herbes, repérez les zones de ruissellement et préservez les protections contre l’érosion. Préparez les outils et organisez la main-d’œuvre.')
 step(-1,'rain','Vérifier la pluie et le sol','Regardez si le sol est humide sous la surface. Si les pluies ne sont pas installées, demandez conseil localement et ajustez la date de semis.')
 step(0,'seed','Semis direct','Si les conditions sont bonnes, semez en lignes selon la fiche de la variété. Notez le poids de semences et corrigez la date de semis si nécessaire.')
 step(7,'lift','Contrôler la levée','Les jeunes pousses sortent-elles de façon régulière ? Repérez les manques, contrôlez l’humidité et faites vérifier la cause avant de ressemer.')
 step(15,'first','Premier sarclage','Entre J+10 et J+20, distinguez le riz des herbes, retirez les mauvaises herbes autour des plants sans déraciner le riz. Cochez à la date réelle.')
 const first=data.done[j+'first']
 task(add(first||add(s,15),23),j+'second','Deuxième sarclage','Retirez les repousses. Repère du guide FOFIFA : dans les 30 jours après le premier passage. '+(first?'Premier passage enregistré le '+fmt(first):'Date provisoire, à ajuster après le premier passage.'))
 step(28,'till','Observer les nouvelles tiges','Regardez si plusieurs tiges sortent au pied du riz. Comparez les zones de la parcelle et faites valider les besoins de fertilisation selon le sol et la pluie.')
 step(49,'weed','Vérifier les repousses','Si le riz commence à allonger ses tiges, demandez conseil avant un troisième sarclage. Vérifiez aussi les traces d’érosion.')
 if(p.cycle&&!end){
 if(p.cycle>20)step(p.cycle-20,'bags','Préparer la récolte','Réservez les sacs, une bâche propre et le transport. Demandez le tarif du décorticage pour comparer les deux prix.')
 step(p.cycle,'ripe','Vérifier la maturité','Examinez les panicules en plusieurs endroits. Les grains sont-ils majoritairement jaunes et fermes ? Faites confirmer le moment de récolter. Enregistrez ensuite la date réelle dans Terres.')
 }
 if(end){
 task(end,j+'dry','Sécher et trier','Étalez sans attendre sur une surface propre, protégez de la pluie et faites vérifier l’humidité avant de stocker.', '',true)
 task(add(end,2),j+'weigh','Peser et calculer le prix','Une fois sec, pesez le paddy vendable. Dans Prix, renseignez les kilos et le poids blanc obtenu pour le même lot.', '',true)
 }
 if(daily)for(let d=from;d<=to;d=add(d,1)){
 let a=gap(d,s)
 if(end&&d>=end||a< -14)continue
 let tip=a<0?'Vérifiez les prévisions locales et la préparation du terrain.':a<10?'Repérez les lignes qui lèvent, la terre desséchée ou les graines emportées par la pluie.':a<35?'Comparez les pousses et les herbes dans plusieurs zones. Repérez les espaces vides.':p.cycle&&a>=p.cycle-15?'Comparez la couleur et la fermeté des grains. Surveillez les pertes liées aux oiseaux.':'Observez le pied, les feuilles et les épis. Notez la présence de fleurs, de grains, de taches ou de feuilles enroulées.'
 task(d,j+'visit-'+d,'Tour de parcelle',tip+' Notez tout écart. En cas de dégâts, demandez un diagnostic local.')
 }
 for(let r of data.rules.filter(o=>o.lot===p.id)){
 let d=r.repeat?add(r.date,Math.max(0,Math.ceil(gap(from,r.date)/r.repeat))*r.repeat):r.date
 for(;d<=to&&(!r.until||d<=r.until);d=add(d,r.repeat)){
 task(d,p.id+'-'+r.id+'-'+d,r.name,'Rappel personnel',r.id,true);if(!r.repeat)break
 }}
 return items.sort((a,b)=>a.d.localeCompare(b.d))
}
function mark(k,d){
 if(data.done[k])return save(b=>delete b.done[k])
 show('Marquer comme fait',field('Travail réalisé le','actual',d>day()?day():d,'date','required')+small('Pour le premier sarclage, cette date décale le rappel du deuxième passage.'),v=>{
 if(v.actual>day()||k.endsWith('-first')&&v.actual<lot(k.split('-')[0]).start)return alert('Vérifiez la date réelle.')
 save(b=>b.done[k]=v.actual)})
}
function line(x){
 return '<div class="line">'+row(tag(esc(x.p.name)),small(fmt(x.d)))+'<h3 class="space">'+esc(x.t)+'</h3>'+small(esc(x.n))+'<div class="tabs">'+btn(x.done?'✓ Fait le '+fmt(x.done)+' · Annuler':'Fait','mark("'+x.k+'","'+x.d+'")',x.done?'link':'')+(x.r?btn('Modifier','rule("'+x.r+'")','link'):'')+'</div></div>'
}
function agenda(){
 let ps=data.lots.filter(p=>!lotFilter||p.id===lotFilter)
 let now=ps.flatMap(p=>plan(p,date,date)),past=ps.flatMap(p=>plan(p,add(day(),-60),add(day(),-1),false)).filter(x=>!x.done),future=ps.flatMap(p=>plan(p,add(date,1),add(date,60),false)).sort((a,b)=>a.d.localeCompare(b.d))
 return '<div class="tabs">'+[0,1,7].map((i,k)=>btn(['Aujourd’hui','Demain','Dans 7 jours'][k],'when('+i+')',date===add(day(),i)?'primary':'')).join('')+'</div>'+row(h(fmt(date,true)), '<input aria-label="Autre date" type="date" min="1900-01-01" max="2200-12-31" value="'+date+'" onchange="if(isDate(this.value)){date=this.value;render()}">')+(now.map(line).join('')||'<p class="space">Aucun travail prévu ce jour.</p>')+(past.length&&date===day()?'<details><summary>À vérifier · '+past.length+' tâche(s) non cochée(s) sur 60 jours</summary>'+small('Vérifiez ce qui a déjà été fait avant de rattraper un travail.')+past.map(line).join('')+'</details>':'')+'<div class="line">'+h('Prochaines étapes')+small('Sur 60 jours, hors tours quotidiens.')+(future.slice(0,8).map(x=>'<div class="line">'+row('<b>'+esc(x.t)+'</b>',btn(fmt(x.d),'date="'+x.d+'";render()','link'))+small(esc(x.p.name))+'</div>').join('')||'<p>Aucune étape prévue.</p>')+'</div>'
}
function when(n){date=add(day(),n);render()}
function calc(p){
 let base=0,extra=0
 for(let o of data.ops)if(o.lot===p.id){if(o.type==='culture')base+=o.amount;else extra+=o.amount}
 let white=p.white||p.kg*p.rate/100
 const prices=(amount,w)=>{let min=amount/w,goal=min*(100+p.gain)/100;return amount>0&&w>0?{min:Math.ceil(min-1e-9),goal:Math.ceil(goal-1e-9)}:null}
 return {base,extra,white,paddy:prices(base,p.kg),rice:prices(base+extra,white)}
}
function results(p){
 let x=calc(p),out=(label,v,amt,w,c)=>card('<div class="cap">'+label+'</div>'+metric(v?ar(v.goal)+' / kg':'À compléter')+small(v?'Minimum sans bénéfice · '+ar(v.min)+' / kg':'Saisissez le poids et les dépenses.')+'<div class="line">'+num(w)+' kg · '+ar(amt)+'</div>'+(v?small('Gain si tout est vendu · '+ar(Math.round(v.goal*w-amt))):''),c)
 return h('Prix visés · + '+num(p.gain)+' %')+out('Paddy · vary akotry',x.paddy,x.base,p.kg,'soft')+out('Riz blanc · vary voatoto',x.rice,x.base+x.extra,x.white,'dark')+small('Deux choix pour la totalité du même lot. Prix arrondis à l’ariary supérieur, selon les frais saisis à ce jour. Ce ne sont pas des cours du marché.')+ '<details><summary>Comprendre le calcul</summary><p>Prix minimum = total des frais ÷ kg vendables. Prix visé = coût exact par kg × (1 + gain ÷ 100). Pour le riz blanc, ajoutez aux frais de culture les frais spécifiques de transformation.</p><p>Le gain est une majoration du coût. Les sous-produits, pertes futures et ventes partielles ne sont pas déduits automatiquement.</p></details>'
}
function pricePage(p){
 return '<div class="grid">'+card(h(esc(p.name))+'<form id="prices">'+number('Paddy sec vendable (kg)','kg',p.kg||'','required min="0.001"')+small('Estimez avant récolte, puis remplacez par la pesée.')+number('Gain sur le coût (%)','gain',p.gain)+number('Riz blanc obtenu sur ce même lot (kg)','white',p.white||'','min="0"')+number('Ou rendement du moulin (%)','rate',p.rate||'','min="0" max="100"')+small('Exemple fictif : 65 kg blancs pour 100 kg de paddy = 65 %. Si les deux cases sont remplies, le poids en kg est prioritaire.')+'<p class="space" id="yield"></p><button class="primary">Enregistrer</button></form><div class="line">Frais de riz blanc · '+ar(calc(p).extra)+'</div>'+btn('+ Frais de décorticage','mill()','link'))+card('<div id="output">'+results(p)+'</div>')+'</div>'
}
function mill(){if($('#prices')?.dirty){if(!$('#prices').reportValidity())return;if(!confirm('Enregistrer les quantités et le gain avant d’ajouter les frais ?'))return;$('#prices').requestSubmit();if($('#prices').dirty)return}cost(null,chosen().id);$('select[name=cat]').value='Décorticage';$('select[name=type]').value='moulin'}
function bindPrice(p){
 let f=$('#prices')
 function preview(){
 let a=new FormData(f),x={...p};for(let k of ['kg','white','rate','gain'])x[k]=+a.get(k)
 $('#yield').textContent=x.kg?'Rendement paddy · '+num(Math.round(x.kg*10000/p.area))+' kg/ha':''
 $('#output').innerHTML=x.white>x.kg?'Le poids blanc dépasse le paddy.':f.checkValidity()?results(x):'Vérifiez les quantités.'
 return x}
 f.oninput=()=>{f.dirty=true;preview()};f.onsubmit=e=>{e.preventDefault();let x=preview();if(x.white>x.kg)return alert('Poids blanc trop élevé.');put('lots',p.id,x);alert('Prix enregistrés.')};preview()
}
function tile(p){
 let x=calc(p),n=gap(day(),p.start)
 return card(row('<h2>'+esc(p.name)+'</h2>',tag(p.end?'Récolté':n<0?'Semis dans '+(-n)+' j':'J+'+n))+small([esc(p.variety),num(p.area)+' m²','Semis le '+fmt(p.start)].filter(Boolean).join(' · '))+(p.end?small('Récolté le '+fmt(p.end)):p.cycle?'<progress max="'+p.cycle+'" value="'+Math.max(0,n)+'"></progress>'+small('Maturité estimée vers le '+fmt(add(p.start,p.cycle))):'')+'<div class="line pair"><div>'+small('Dépenses')+metric(ar(x.base+x.extra))+'</div><div>'+small('Paddy · + '+num(p.gain)+' %')+metric(x.paddy?ar(x.paddy.goal)+'/kg':'—')+'</div></div><div class="tabs">'+btn('+ Dépense','cost(null,"'+p.id+'")','primary')+btn('Prix / kg','go(4,"'+p.id+'")')+btn('Modifier','edit("'+p.id+'")','link')+'</div>')
}
function go(i,id=''){if(!data.lots.length&&i)return i===4?example():edit();tab=i;lotFilter=id;date=day();render();scrollTo(0,0)}
const icons=['M3 10L12 3 21 10V21H15V14H9V21H3Z','M2 8L12 3 22 8 12 13Z M2 12L12 17 22 12 M2 16L12 21 22 16','M3 5H21V21H3Z M3 10H21 M8 3V7 M16 3V7 M8 15L11 18 16 13','M20 8V4L3 6V21H21V9H3 M21 13H15V17H21','M3 3H12L22 13 13 22 3 12Z M8 8H8.5']
function render(){
 let p=chosen(),total=data.ops.reduce((s,o)=>s+o.amount,0),all=data.lots
 $('nav').innerHTML=['Accueil','Terres','Agenda','Dépenses','Prix'].map((t,i)=>btn('<svg viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>'+t,'go('+i+')',i===tab?'':'link')).join('')
 let hero='<div class="hero"><div class="cap">Vary an-tanety · '+fmt(day())+'</div><h1>Mon riz pluvial</h1>'+btn(all.length?'+ Dépense':'+ Ma première parcelle',all.length?'cost()':'edit()','primary')+' '+btn(all.length?'Agenda':'Guide pratique',all.length?'go(2)':'guide()')+'</div>'
 let filter='<select aria-label="Filtrer par terre" onchange="lotFilter=this.value;render()">'+(tab===4?'':'<option value="">Toutes les terres</option>')+all.map(a=>'<option '+(a.id===(tab===4?p?.id:lotFilter)?'selected':'')+' value="'+a.id+'">'+esc(a.name)+'</option>').join('')+'</select>'
 let html=''
 if(!p)html=hero+'<div class="grid">'+card(tag('01 · Terres')+'<h2 class="space">Quand avez-vous semé ?</h2><p>Indiquez la surface et la date de semis, même si la culture a déjà commencé. Chaque terre aura son calendrier.</p>'+btn('Ajouter une terre','edit()','primary'))+card(tag('02 · Agenda')+'<h2 class="space">Que faire aujourd’hui ?</h2><p>Retrouvez les gestes du jour, du lendemain et les travaux à prévoir. Ajoutez aussi vos propres rappels.</p>'+tag('03 · Prix')+'<h2 class="space">Paddy ou riz blanc ?</h2><p>Comparez les prix au kilo selon vos frais et votre objectif de gain.</p>'+btn('Essayer avec un exemple','example()'))+'</div>'
 else if(!tab)html=hero+'<div class="grid"><div>'+card(row(h('Travaux prévus'),btn('+ Rappel','rule()'))+agenda())+'</div><div>'+card(small(all.length+' parcelle(s) · dépenses cumulées')+metric(ar(total))+row(btn('Toutes mes terres','go(1)'),btn('+ Terre','edit()','gold')),'dark')+all.map(tile).join('')+'</div></div>'
 else if(tab===1)html=row('<h1>Mes terres</h1>',btn('+ Terre','edit()','primary'))+'<p>Une fiche par parcelle et par campagne. Pour noter la récolte, cliquez sur Modifier.</p><div class="grid">'+all.map(tile).join('')+'</div>'
 else if(tab===2)html=row('<h1>Agenda</h1>',filter)+'<div class="tabs">'+btn('+ Rappel','rule()','primary')+btn('Exporter le calendrier','ics()')+btn('Guide pratique','guide()')+'</div>'+card(agenda())+card(h('Mes rappels personnels')+data.rules.filter(r=>!lotFilter||lotFilter===r.lot).map(r=>row(esc(r.name)+' · '+esc(lot(r.lot).name),btn('Modifier','rule("'+r.id+'")','link'))).join(''))
 else if(tab===3){
 let o=data.ops.filter(a=>!lotFilter||a.lot===lotFilter).sort((a,b)=>b.date.localeCompare(a.date))
 html=row('<h1>Dépenses</h1>',filter)+card(row(metric(ar(o.reduce((s,a)=>s+a.amount,0))),btn('+ Dépense','cost()','gold'))+small('Total des dépenses affichées · toutes dates'),'dark')+card(o.map(a=>'<div class="line">'+row('<b>'+esc(a.name)+'</b>',btn(ar(a.amount)+' ✎','cost("'+a.id+'")'))+small(fmt(a.date)+' · '+esc(lot(a.lot).name)+' · '+esc(a.cat)+(a.type==='moulin'?' · Riz blanc uniquement':''))+'</div>').join('')||'Aucune dépense enregistrée.')
 }else html=row('<h1>Prix de vente</h1>',filter)+'<br>'+pricePage(p)
 $('main').innerHTML=html+row(btn('Guide et sources','guide()','link'),small('Mahaliana Riz · 1.0'),btn('Sauvegarde','toolsMenu()','link'))
 if(tab===4&&p)bindPrice(p)
 badgeCloud()
}
function example(){show('Exemple fictif',small('Sans modifier vos données. 1 000 kg de paddy, 650 kg blancs, 1 000 000 Ar de frais, 100 000 Ar de décorticage et 20 % de gain.')+'<br>'+results({id:'',kg:1000,white:650,gain:20})+btn('Créer ma parcelle','edit()','primary'))}
function guide(){
 show('Guide du riz pluvial','<p><b>1. Terres</b> — Notez le semis direct. J+15 signifie quinze jours après le semis. La pluie, l’altitude et la variété modifient les dates. Le calendrier est indicatif, sans météo en direct.</p><p><b>2. Agenda</b> — Observez les pousses, puis les tiges et les épis. Indiquez le vrai jour du premier sarclage avec Fait. Le suivant est proposé 23 jours après. Si vous commencez tard, ouvrez les tâches non cochées ou sélectionnez une ancienne date.</p><p><b>3. Dépenses</b> — Ajoutez les montants totaux payés, salaires inclus. Répartissez les frais communs entre les terres sans les compter deux fois.</p><p><b>4. Prix</b> — Pour comparer, utilisez le même lot de paddy sec et le riz blanc vendable correspondant. Modifiez la fiche de terre pour clôturer la culture.</p><p><b>Rappels</b> — Ouvrez l’application chaque jour ou importez le calendrier exporté dans votre agenda. Vérifiez les alertes de cet agenda. L’export est une copie fixe.</p><h3>Repères agricoles</h3><p><a target="_blank" rel="noopener" href="https://www.fofifa.mg/wp-content/uploads/2025/01/Livre-Riz-2024-2025.pdf#page=4">FOFIFA · repères de sarclage</a> — J+10 à J+20 puis dans les 30 jours suivant le premier passage.</p><p><a target="_blank" rel="noopener" href="https://www.fofifa.mg/wp-content/uploads/2026/10/LIVRE_riz-_2026-2027-VM.pdf">Calendrier régional 2026–2027 en malgache</a></p><p><a target="_blank" rel="noopener" href="https://www.fofifa.mg/wp/wp-content/uploads/2026/02/FOFIFA-201-Soary.pdf">FOFIFA 201 · exemple de durée selon le site</a></p>'+small('Les autres dates sont des rendez-vous de contrôle proposés par Mahaliana. Adaptez les interventions au stade observé avec un technicien local.'))
}
function download(filename,text,type){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function backup(){download('Mahaliana-Riz-'+day()+'.json',localFarm(),'application/json')}
function toolsMenu(){
 show('Outils',small(summaryOf(data))+btn('Exporter ma sauvegarde','backup()','primary')+'<label>Restaurer un fichier Mahaliana Riz<input type="file" accept=".json" onchange="restore(this.files[0])"></label>'+btn('Synchronisation','syncMenu()')+btn('Guide et sources','guide()')+btn('Fermer','modal.close()','link'))
}
async function restore(file){
 if(!file)return
 try{let d=JSON.parse(await file.text());if(!valid(d))throw Error()
 if(confirm(summaryOf(d)+' — Remplacer les données actuelles ? Si la synchronisation est active, la copie en ligne sera aussi modifiée.')){backup();lotFilter='';save(b=>Object.assign(b,d))}}catch{alert('Fichier incompatible. Choisissez une sauvegarde Mahaliana Riz.')}
}
function ics(){
 let out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mahaliana//Riz//FR','CALSCALE:GREGORIAN']
 let clean=s=>s.replace(/([\\,;])/g,'\\$1').replace(/[\r\n]+/g,' ')
 for(let p of data.lots.filter(a=>!lotFilter||a.id===lotFilter))for(let x of plan(p,day(),add(day(),180),false))if(!x.done)out.push('BEGIN:VEVENT','UID:'+x.k+'@mahaliana-riz','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART:'+x.d.replaceAll('-','')+'T070000','DURATION:PT30M','SUMMARY:'+clean(p.name+' · '+x.t),'DESCRIPTION:'+clean(x.n),'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:Travail rizicole','END:VALARM','END:VEVENT')
 if(out.length===4)return alert('Aucune étape à exporter sur les 180 prochains jours.')
 download('Agenda-Riz.ics',[...out,'END:VCALENDAR',''].map(l=>l.match(/.{1,24}/gu)?.join('\r\n ')||'').join('\r\n'),'text/calendar')
 alert('Étapes et rappels des 180 prochains jours à 7 h, hors visites quotidiennes. Importez le fichier dans un agenda dédié. Vérifiez les alertes. Remplacez cet agenda en cas de changement de dates.')
}
const cfgKey=key+':firebase-v5',baseKey=key+':base-v5'
let config=null,base=null,remote=null,authSDK,fireSDK,fa,storeDB,refFarm,userCloud,stopCloud
let activePush=false,netOK=false,warning='',loadingCloud=false,linking=false
try{config=JSON.parse(localStorage.getItem(cfgKey));base=JSON.parse(localStorage.getItem(baseKey))}catch{}
function parseConfig(text){
 if(/private_key|service_account|BEGIN PRIVATE/i.test(text))throw Error()
 const c={}
 for(const k of ['apiKey','projectId','appId']){
 let m=text.match(new RegExp('["\x27]?'+k+'["\x27]?\\s*:\\s*["\x27]([^"\x27]+)["\x27]'))
 if(!m)throw Error()
 c[k]=m[1]
 }
 if(!/^[a-z][a-z0-9-]{4,29}$/.test(c.projectId)||!/^[A-Za-z0-9_-]{20,100}$/.test(c.apiKey)||!/^1:[0-9]+:web:[a-z0-9]+$/i.test(c.appId))throw Error()
 return c
}
function compactConfig(){return JSON.stringify({apiKey:config.apiKey,projectId:config.projectId,appId:config.appId})}
function localFarm(){return raw||JSON.stringify(blank())}
function syncPlan(local,anchor,cloud){
 if(!cloud)return 'wait'
 if(!anchor)return 'first'
 if(!cloud.rev&&anchor.rev>0)return 'conflict'
 if(local===cloud.json)return 'equal'
 if(local===anchor.json&&cloud.rev>anchor.rev)return 'receive'
 if(cloud.rev===anchor.rev&&cloud.json===anchor.json)return 'send'
 return 'conflict'
}
function modeSync(){return syncPlan(localFarm(),base,remote)}
function syncLabel(){
 if(!config)return 'Activer la synchronisation'
 if(!navigator.onLine)return 'Hors connexion · copie locale'
 if(warning)return warning
 if(loadingCloud)return 'Connexion…'
 if(!userCloud)return 'Se connecter'
 if(!remote||!netOK)return 'Connexion en attente'
 if(activePush)return 'Envoi en cours…'
 return {first:'Choisir la première copie',conflict:'Deux copies à comparer',send:'Modifications en attente',receive:'Mise à jour en attente',equal:'Synchronisé',wait:'Vérification…'}[modeSync()]
}
function badgeCloud(){
 if(demo)return
 let b=$('#banner')
 if(b){b.style.cssText='display:flex;justify-content:center;padding:6px;background:#f6f7f1';b.innerHTML=btn('☁  '+esc(syncLabel()),'syncMenu()',syncLabel()==='Synchronisé'?'link':'active')}
}
function errorCloud(e){
 const code=e?.code||''
 warning=code==='permission-denied'?'Vérifier les règles Firestore':code.startsWith('auth/')?'Vérifier le compte et le projet':code==='resource-exhausted'?'Quota atteint':code==='size'?'Copie trop volumineuse':code==='local'?'Autre onglet actif · recharger':code==='invalid'?'Format en ligne incompatible':'Synchronisation interrompue'
 badgeCloud()
}
function syncMenu(){
 if(demo)return alert('Quittez la démo avant de vous connecter.')
 const help='<p class="muted">Sur vos appareils personnels uniquement. Les données de la ferme restent accessibles dans ce navigateur. Gardez une sauvegarde JSON.</p>'
 if(!config){
 show('Synchronisation',help+'<p class="space">Commencez sur l’ordinateur contenant vos données. Vous pouvez coller le code du deuxième appareil de Mahaliana Avicole et utiliser votre compte existant. Les données de riz sont séparées.</p><label>Collez le bloc firebaseConfig de votre application Web ou le code du premier appareil<textarea name="cfg" required rows="5" placeholder="const firebaseConfig = { … }"></textarea></label>'+small('Aucune clé privée ni mot de passe ici. La configuration est enregistrée sur cet appareil.'),v=>{
 try{const c=parseConfig(v.cfg);localStorage.setItem(cfgKey,JSON.stringify(c));config=c;modal.close();startLink(true)}
 catch{alert('Bloc non reconnu. Copiez le bloc Web firebaseConfig avec apiKey, projectId et appId.')}});return
 }
 const c=small('Projet · '+esc(config.projectId))+'<p class="space">'+esc(syncLabel())+'</p>'
 if(!userCloud){
 if(loadingCloud)return show('Synchronisation',c)
 show('Se connecter',c+'<label>Adresse e-mail<input type="email" name="email" required autocomplete="username"></label><label>Mot de passe du compte de la ferme<input type="password" name="password" required autocomplete="current-password"></label>'+small('Utilisez le compte créé dans Firebase Authentication. Le bouton Enregistrer ouvre la session.')+btn('Changer de projet','unlinkCloud()','link'),v=>loginFarm(v.email,v.password));return
 }
 let p=modeSync(),html=c+small(esc(userCloud.email))+'<p class="space">Cet appareil</p>'+small(esc(summaryOf(data)))+btn('Exporter cette copie','backup()','active')
 if(remote&&remote.rev)html+='<p class="space">En ligne · version '+remote.rev+'</p>'+small(esc(summaryOf(JSON.parse(remote.json))))+btn('Exporter la copie en ligne','downloadRemote()','active')
 if(remote&&netOK&&!activePush&&(p==='first'||p==='conflict')){
 const rev=remote.rev
 if(p==='conflict'||rev&&localFarm()!==remote.json&&raw)html+='<p class="red">Les copies diffèrent. Exportez les deux avant de choisir. Aucune fusion automatique.</p>'
 if(rev)html+=btn('Utiliser la copie en ligne','chooseCopy(false,'+rev+')','primary')
 if(!rev||raw&&localFarm()!==remote.json)html+=btn(rev?'Remplacer la copie en ligne':'Envoyer mes terres en ligne','chooseCopy(true,'+rev+')',rev?'red':'primary')
 }
 html+=btn('Code du deuxième appareil','pairCode()','link')+btn('Règles Firestore','showRules()','link')+
 btn('Réessayer','location.reload()','link')+btn('Déconnecter cet appareil','unlinkCloud()','red')+help
 show('<span id="syncTitle">Synchronisation</span>',html)
}
function downloadRemote(){if(remote?.rev)download('Mahaliana-Riz-en-ligne-'+day()+'.json',remote.json,'application/json')}
function copyDialog(title,txt,note){
 show(title,small(note)+'<textarea readonly rows="7" id="copyCloud">'+esc(txt)+'</textarea>'+btn('Copier','copyCloudText()','primary')+btn('Retour','syncMenu()','link'))
}
async function copyCloudText(){
 let area=$('#copyCloud');area.select()
 try{await navigator.clipboard.writeText(area.value);alert('Copié.')}catch{alert('Copiez le texte sélectionné.')}
}
function pairCode(){copyDialog('Deuxième appareil',compactConfig(),'Transmettez ce bloc à votre téléphone, puis collez-le dans Synchronisation. Il ne contient ni mot de passe ni données de ferme. Utilisez le même compte.')}
function ruleText(uid){
 if(!/^[a-zA-Z0-9_-]{1,128}$/.test(uid))throw Error()
 return ["rules_version = '2';","service cloud.firestore {"," match /databases/{database}/documents {","  match /riz/"+uid+" {","   function moi() { return request.auth != null && request.auth.uid == '"+uid+"'; }","   function correct() {","    return request.resource.data.keys().hasOnly(['rev','json'])","     && request.resource.data.rev is int","     && request.resource.data.json is string","     && request.resource.data.json.size() <= 850000;","   }","   allow get: if moi();","   allow create: if moi() && correct() && request.resource.data.rev == 1;","   allow update: if moi() && correct() && request.resource.data.rev == resource.data.rev + 1;","  }"," }","}"].join('\n')
}
function showRules(){copyDialog('Règles Firestore',ruleText(userCloud.uid).split('\n').slice(3,-2).join('\n'),'Dans Firestore → Règles, ajoutez uniquement ce bloc juste AVANT la ligne match /fermes/… à l’intérieur de match /databases/{database}/documents. Conservez les règles avicoles. Publiez, puis revenez et cliquez sur Réessayer.')}
async function unlinkCloud(){
 if(activePush||loadingCloud)return alert('Attendez la fin de la connexion ou de l’envoi.')
 if(!confirm('Arrêter la synchronisation ? Vos données restent sur cet appareil. Les modifications en attente ne seront plus envoyées.'))return
 stopCloud?.();if(fa)await authSDK.signOut(fa)
 localStorage.removeItem(cfgKey);localStorage.removeItem(baseKey);location.reload()
}
async function startLink(prompt=false){
 if(!config||loadingCloud||fa||!navigator.onLine)return
 loadingCloud=true;warning='';badgeCloud()
 try{
 const root='https://www.gstatic.com/firebasejs/13.4.0/'
 const [app,a,f]=await Promise.all(['app','auth','firestore'].map(k=>import(root+'firebase-'+k+'.js')))
 authSDK=a;fireSDK=f
 const project=app.initializeApp({apiKey:config.apiKey,appId:config.appId,projectId:config.projectId,authDomain:config.projectId+'.firebaseapp.com'},'mahaliana-riz-'+config.projectId)
 fa=a.getAuth(project);storeDB=f.getFirestore(project)
 await fa.authStateReady()
 loadingCloud=false
 if(fa.currentUser&&config.owner===fa.currentUser.uid)watchFarm(fa.currentUser)
 else if(prompt)syncMenu()
 }catch(e){loadingCloud=false;errorCloud(e)}
 badgeCloud()
}
async function loginFarm(email,password){
 if(linking)return
 linking=true
 try{
 if(!fa)await startLink()
 if(!fa)throw Error()
 let result=await authSDK.signInWithEmailAndPassword(fa,email.trim(),password)
 if(config.owner&&config.owner!==result.user.uid){await authSDK.signOut(fa);return alert('Utilisez le même compte que lors de la première connexion.')}
 config.owner=result.user.uid;localStorage.setItem(cfgKey,JSON.stringify(config))
 watchFarm(result.user);syncMenu()
 }catch(e){errorCloud(e);alert('Connexion impossible. Vérifiez le réseau, le projet et vos identifiants.')}
 finally{linking=false}
}
function assertCloud(x){
 if(!Number.isSafeInteger(x.rev)||x.rev<0||!valid(JSON.parse(x.json)))throw {code:'invalid'}
 return x
}
function watchFarm(user){
 userCloud=user;warning=''
 if(base&&(base.uid!==user.uid||base.projectId!==config.projectId))base=null
 refFarm=fireSDK.doc(storeDB,'riz',user.uid)
 stopCloud?.()
 stopCloud=fireSDK.onSnapshot(refFarm,{includeMetadataChanges:true},snap=>{
 if(snap.metadata.hasPendingWrites)return
 if(snap.metadata.fromCache){netOK=false;badgeCloud();return}
 try{
 let x=snap.exists()?assertCloud(snap.data()):{rev:0,json:JSON.stringify(blank())}
 remote=x
 netOK=true;warning='';pump()
 if(modal.open&&$('#syncTitle'))syncMenu()
 }catch(e){errorCloud(e)}
 },e=>{netOK=false;errorCloud(e);if(modal.open&&$('#syncTitle'))syncMenu()})
 badgeCloud()
}
function anchor(x){
 const b={...x,uid:userCloud.uid,projectId:config.projectId}
 localStorage.setItem(baseKey,JSON.stringify(b));base=b
}
function requireFresh(){
 if(localStorage.getItem(key)!==raw||localStorage.getItem(cfgKey)!==JSON.stringify(config))throw {code:'local'}
}
function pullFarm(x,backupOld=false){
 requireFresh()
 if(backupOld&&raw)localStorage.setItem(previousKey,raw)
 const d=JSON.parse(x.json)
 localStorage.setItem(key,x.json);raw=x.json;data=d;anchor(x)
 if(lotFilter&&!lot(lotFilter))lotFilter=''
 render()
}
function chooseCopy(send,rev){
 if(demo||activePush||!remote||remote.rev!==rev||!netOK||!navigator.onLine)return alert('La copie a changé ou la connexion est interrompue. Rouvrez Synchronisation.')
 if(!confirm(send?(rev?'Remplacer les données en ligne par celles de cet appareil ?':'Envoyer cette ferme dans votre projet Firebase ?'):'Remplacer les données de cet appareil par la copie en ligne ?'))return
 try{
 requireFresh();modal.close()
 if(send){anchor(remote);pushFarm(true)}
 else pullFarm(remote,true)
 badgeCloud()
 }catch(e){errorCloud(e)}
}
async function commitFarm(sent,expected){
 return fireSDK.runTransaction(storeDB,async tx=>{
 const snap=await tx.get(refFarm)
 const before=snap.exists()?assertCloud(snap.data()):{rev:0,json:JSON.stringify(blank())}
 if(before.rev&&before.json===sent)return before
 if(before.rev!==expected.rev||before.json!==expected.json)return before
 const next={rev:before.rev+1,json:sent}
 tx.set(refFarm,next);return next
 })
}
async function pushFarm(force=false){
 if(activePush||!base||!remote||!netOK||!navigator.onLine||demo)return
 const sent=localFarm()
 if(!force&&modeSync()!=='send')return
 if(!valid(JSON.parse(sent)))return errorCloud({code:'invalid'})
 if(new Blob([sent]).size>850000)return errorCloud({code:'size'})
 activePush=true;badgeCloud()
 try{
 requireFresh()
 const result=await commitFarm(sent,base)
 requireFresh()
 if(!remote||result.rev>=remote.rev)remote=result
 if(result.rev&&result.json===sent)anchor(result)
 warning=''
 }catch(e){errorCloud(e)}
 finally{activePush=false;badgeCloud()}
 if(!warning&&modeSync()!=='conflict')setTimeout(pump,0)
}
function pump(){
 if(!config||demo)return
 try{
 if(remote&&netOK&&navigator.onLine&&!activePush&&base){
 requireFresh()
 let mode=modeSync()
 if(mode==='equal'&&remote.rev!==base.rev)anchor(remote)
 if(mode==='receive'&&!modal.open&&!$('#prices')?.dirty)pullFarm(remote)
 if(mode==='send'&&!warning)pushFarm()
 }}catch(e){errorCloud(e)}
 badgeCloud()
}
function initLink(){
 badgeCloud()
 if(typeof window==='undefined')return
 modal.addEventListener('close',pump)
 window.addEventListener('online',()=>{warning='';if(!fa&&warning!=='Vérifier le compte et le projet')startLink();else pump()})
 window.addEventListener('offline',badgeCloud)
 window.addEventListener('storage',e=>{if([key,cfgKey,baseKey].includes(e.key)){warning='Autre onglet actif · recharger';badgeCloud()}})
 setInterval(()=>{if(config&&!demo&&!document.hidden&&navigator.onLine){
 if(warning==='Synchronisation interrompue')warning=''
 if(!fa&&warning!=='Vérifier le compte et le projet')startLink();else pump()
 }},20000)
 startLink()
}

render()
initLink()
setInterval(()=>{if(clock!==day()){clock=day();render()}},30000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!modal.open&&!$('#prices')?.dirty){render();pump()}})
if('serviceWorker' in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>console.warn('Mode hors ligne indisponible'))
