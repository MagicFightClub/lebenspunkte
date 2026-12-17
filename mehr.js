'use strict';
// Zusatzfunktionen: Zug-Anzeige, Verlauf, Statistik, Tag/Nacht, Storm, Lifelink/Infect, Planechase, Spielrunden, Zahlenfeld
const KURVE=['#338ced','#e76624','#00a888','#d28e05','#e24d8b','#0aac23'];
const uhrText=s=>(s>=3600?Math.floor(s/3600)+':'+String(Math.floor(s/60)%60).padStart(2,'0'):Math.floor(s/60))+':'+String(s%60).padStart(2,'0');
const plusMinus=d=>(d<0?'−':'+')+Math.abs(d);
// ---------- Verlauf ----------
function notiz(a,i,d,k){const g=S.g,L=g.log=g.log||[],t=Date.now(),z=L[L.length-1],l=g.l.slice(0,S.n);
 if(z&&'lczasd'.includes(a)&&z.a===a&&z.i===i&&z.k===k&&t-z.t<3000&&(z.d<0)===(d<0)){z.d+=d;z.t=t;z.l=l;return}
 L.push({t,a,i,d,k,l});if(L.length>500)L.shift()}
const gespielt=()=>(S.g.log||[]).some(e=>'lcasxdg'.includes(e.a));
function satz(e){const n=i=>nam(i),p=plusMinus(e.d);switch(e.a){
 case'l':return`${n(e.i)} ${p}`;case'x':{const m=/^auf (\d+) gesetzt$/.exec(e.k);return`${n(e.i)} ${m?T('auf {0} gesetzt',m[1]):T(e.k)} (${p})`}
 case'c':return e.d>0?T('{0} −{1} durch {2}',n(e.i),e.d,n(parseInt(e.k))+(/b$/.test(e.k)?' (Partner)':'')):T('{0}: Schaden von {1} um {2} verringert',n(e.i),n(parseInt(e.k)),-e.d);
 case'd':return T(/G/.test(e.k)?'{0}: Gift +{1} durch {2}':'{0} −{1} durch {2}',n(e.i),e.d,n(parseInt(e.k))+(/L/.test(e.k)?' (Lifelink)':''));
 case'z':return`${n(e.i)}: ${T(ZAEHLER[e.k]).replace(/ \(.*/,'')} ${p}`;case'a':return T('Alle −{0}',e.d);case's':return T('{0}, alle anderen −{1}',`${n(e.i)} ${p}`,e.k);case'g':return T('{0}: jeder Gegner −1',n(e.i));
 case'm':{const s=`${n(e.i)}: ${e.k==='segen'?'City’s Blessing':EINMAL[e.k]}`;return e.d?s:T('{0} verloren',s)}case't':return e.k==='tag'?T('Es wird Tag'):T('Es wird Nacht');case'e':return T('Neue Ebene: {0}',e.k);case'r':return T('Runde {0} – {1}',e.d,n(e.i));case'v':return T('{0} betritt {1}',n(e.i),e.k)}return''}
function verlaufMenu(){const k=karte(T('Verlauf'),menu),L=S.g.log||[];if(!L.length){k.append(el('p','leise',T('Noch nichts passiert.')));return}
 const t0=L[0].t;if(L.some(e=>e.a!=='r'))kurve(k,L);
 ueb(k,T('Was passiert ist'));L.slice(-200).reverse().forEach(e=>{const z=el('div',e.a==='r'?'ereignis runde':'ereignis','<small>'+uhrText(Math.round((e.t-t0)/1000))+'</small><span>'+esc(satz(e))+'</span>'+('lcsxd'.includes(e.a)&&e.l[e.i]!==undefined?'<b>'+e.l[e.i]+'</b>':''));k.append(z)})}
function kurve(k,L){const n=Math.min(S.n,...L.map(e=>e.l.length)),t0=L[0].t,t1=Math.max(t0+1000,L[L.length-1].t),anf=S.g.anf||S.start,P=[{t:t0,l:Array(n).fill(anf)},...L],W=360,H=170,l=30,r=8,o=8,u=20;
 const alleW=P.flatMap(e=>e.l.slice(0,n)),hoch=Math.max(10,...alleW),tief=Math.min(0,...alleW),sch=[5,10,20,50,100,200,500,1000].find(s=>(hoch-tief)/s<=5)||5000,y1=Math.ceil(hoch/sch)*sch,y0=Math.floor(tief/sch)*sch;
 const x=t=>l+(W-l-r)*(t-t0)/(t1-t0),y=v=>o+(H-o-u)*(y1-v)/(y1-y0);let s='';
 for(let v=y0;v<=y1;v+=sch)s+=`<line x1="${l}" x2="${W-r}" y1="${y(v)}" y2="${y(v)}" stroke="${v===0?'#6a6a72':'#34343b'}"/><text x="${l-6}" y="${y(v)+3.5}" text-anchor="end">${v}</text>`;
 for(let i=0;i<n;i++){let d='';P.forEach((e,j)=>{d+=j?`H${x(e.t).toFixed(1)}V${y(e.l[i]).toFixed(1)}`:`M${x(e.t)} ${y(e.l[i])}`});s+=`<path d="${d}" fill="none" stroke="${KURVE[i]}" stroke-width="2" stroke-linejoin="round"/><circle cx="${x(t1)}" cy="${y(P[P.length-1].l[i])}" r="4" fill="${KURVE[i]}" stroke="#1b1b20" stroke-width="2"/>`}
 s+=`<text x="${l}" y="${H-4}">0:00</text><text x="${W-r}" y="${H-4}" text-anchor="end">${uhrText(Math.round((t1-t0)/1000))}</text><line class="faden" y1="${o}" y2="${H-u}" stroke="#fff" opacity="0"/>`;
 const b=el('div','kurve',`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T('Lebenspunkte im Verlauf')}">${s}</svg>`),g=el('div','legende');const zeig=e=>{g.innerHTML='';for(let i=0;i<n;i++)g.append(el('span','',`<i style="background:${KURVE[i]}"></i>${esc(nam(i))} <b>${e.l[i]}</b>`))};zeig(P[P.length-1]);
 const v=b.firstChild,f=v.querySelector('.faden'),da=ev=>{const R=v.getBoundingClientRect(),q=(ev.clientX-R.left)/R.width*W,t=Math.max(t0,Math.min(t1,t0+(q-l)/(W-l-r)*(t1-t0)));let e=P[0];for(const c of P)if(c.t<=t)e=c;f.setAttribute('x1',x(t));f.setAttribute('x2',x(t));f.setAttribute('opacity','.6');zeig(e)},weg=()=>{f.setAttribute('opacity','0');zeig(P[P.length-1])};
 v.addEventListener('pointerdown',da);v.addEventListener('pointermove',da);for(const a of['pointerup','pointerleave','pointercancel'])v.addEventListener(a,weg);k.append(b,g)}
// ---------- Commander-Schaden mit Lifelink und Infect ----------
function cmdSchaden(i,k,nv,wahl){const g=S.g,d=nv-(g.c[i][k]||0);if(!d)return;g.c[i][k]=nv;const j=parseInt(k),p=S.sp[j],x=/b$/.test(k)?'2':'',an=S.opt.cmdx,inf=wahl?wahl.inf:an&&p['inf'+x],ll=wahl?wahl.ll:an&&p['ll'+x];
 if(inf){S.opt.gift=true;g.z[i].gift=Math.max(0,(g.z[i].gift||0)+d)}else{g.l[i]-=d;if(felder[i])zeigDelta(felder[i],-d)}
 if(ll&&j!==i){g.l[j]+=d;if(felder[j])zeigDelta(felder[j],d)}notiz('c',i,d,k)}
// ---------- Zug-Anzeige ----------
let gewarnt=0,ton=null;
const zugSek=()=>{const z=S.g.zug;return!z?0:z.pause!=null?z.pause:Math.max(0,Math.floor((Date.now()-z.t)/1000))},zugDa=()=>S.opt.zug&&S.g.zug&&S.g.st==null;
function zugStart(i){S.g.zug={wer:i,start:i,runde:1,t:Date.now(),ges:Array(6).fill(0)};notiz('r',i,1)}
function zugBuchen(){const z=S.g.zug;z.ges[z.wer]+=zugSek();z.t=Date.now();delete z.pause;S.g.storm=0;if(S.g.eb)S.g.eb.w=0}
function zugWeiter(){const z=S.g.zug;if(!z)return;merke();zugBuchen();let x=z.wer;for(let k=0;k<S.n;k++){x=(x+1)%S.n;if(x===z.start)z.runde++;if(lebt(x))break}z.wer=x;notiz('r',x,z.runde);if(S.opt.ini&&S.g.e.ini===x){gross=null;dung={i:x,ini:1,hin:T('Zugbeginn mit Initiative: nächsten Raum antippen')};const s=dgVon(x);if(!s.d||dgFertig(s)){dung.hin=T('Zugbeginn mit Initiative: Undercity betreten');betreten(x,'unter','a',1);return}}neu()}
function zugText(){const z=S.g.zug;return S.opt.zeit?`R${z.runde} · ${z.pause!=null?T('Pause'):uhrText(zugSek())}`:T('Runde {0}',z.runde)}
function zugPause(){const z=S.g.zug;if(z.pause!=null){z.t=Date.now()-z.pause*1000;delete z.pause}else z.pause=zugSek()}
function zugMenu(zur){aktiv=null;const g=S.g,z=g.zug,k=karte(z?T('Runde {0}',z.runde):T('Wer ist dran?'),typeof zur==='function'?zur:null),noch=()=>zugMenu(zur);
 if(z)knoepfe(k,[...(S.opt.zeit?[[z.pause!=null?T('Weiter'):T('Pause'),()=>{zugPause();noch()},z.pause!=null?'blau':'']]:[]),[T('Ausblenden'),()=>{merke();g.zug=null;zu()}]]);
 ueb(k,z?T(S.opt.zeit?'Wer ist dran? (dahinter: bisherige Zeit)':T('Wer ist dran?')):T('Antippen startet die Zug-Anzeige'));for(let i=0;i<S.n;i++){const b=el('button','zeile'+(z&&z.wer===i?' dran':''),'<span>'+esc(nam(i))+'</span><b>'+(z&&S.opt.zeit?uhrText(z.ges[i]+(z.wer===i?zugSek():0)):'')+'</b>');druck(b,()=>{merke();S.opt.zug=true;if(!z)zugStart(i);else if(z.wer!==i){zugBuchen();z.wer=i;notiz('r',i,z.runde)}g.st=null;zu()});k.append(b)}
 ueb(k,'');schalter(k,T('Rundendauer anzeigen'),'',S.opt.zeit,v=>{S.opt.zeit=v;if(z&&v){z.t=Date.now();delete z.pause}sichern();noch()});if(S.opt.zeit)signalWahl(k,noch)}
function signalWahl(k,noch){ueb(k,T('Signal bei langem Zug'));knoepfe(k,[0,3,5,10].map(m=>[m?m+' min':T('aus'),()=>{S.opt.uhr=m;sichern();noch()},S.opt.uhr===m?'an':'']))}
function piep(){try{if(!ton)return;[0,.22].forEach(v=>{const o=ton.createOscillator(),g=ton.createGain(),t=ton.currentTime+v;o.frequency.value=880;g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g).connect(ton.destination);o.start(t);o.stop(t+.2)})}catch(e){}}
document.addEventListener('pointerdown',()=>{if(!S.opt.uhr)return;try{ton=ton||new(window.AudioContext||window.webkitAudioContext)();if(ton.state==='suspended')ton.resume()}catch(e){}},true);
const zuSpaet=()=>S.opt.zeit&&S.opt.uhr>0&&zugSek()>=S.opt.uhr*60;
setInterval(()=>{if(!zugDa())return;const e=document.querySelector('.zugpille');if(!e)return;e.firstChild.textContent=zugText();const s=zuSpaet();e.classList.toggle('spaet',s);if(s&&gewarnt!==S.g.zug.t&&S.g.zug.pause==null){gewarnt=S.g.zug.t;piep()}},1000);
// ---------- Kreise neben der Mitte: nur was gerade gebraucht wird ----------
function kreise(){const g=S.g,o=S.opt,L=[];
 if(o.rueck)L.push({kl:'rueck'+(zurueck.length?'':' leer'),h:svg('pfeil'),t:T('Rückgängig, lange drücken: Wiederholen'),k:rueck,l:wieder});
 if(o.tag&&g.tag)L.push({kl:'kreis '+g.tag,h:svg(g.tag),t:g.tag==='tag'?T('Tag, antippen für Nacht'):T('Nacht, antippen für Tag'),k:tagWechsel,l:tagWechsel});
 if(o.plane&&g.eb)L.push({kl:'kreis ebk',h:svg('ebene'),t:T('Ebene ansehen'),k:ebeneZeigen,l:ebeneZeigen});
 if(o.storm&&g.storm>0)L.push({kl:'kreis storm',h:svg('storm')+'<em>'+g.storm+'</em>',t:T('Storm {0}, lange drücken: zurücksetzen',g.storm),k:()=>{merke();g.storm++;neu()},l:()=>{merke();g.storm=0;neu()}});return L.slice(0,M.sl.length)}
function tagWechsel(){merke();S.g.tag=S.g.tag==='tag'?'nacht':'tag';notiz('t',-1,0,S.g.tag);neu()}
// ---------- Zahlenfeld ----------
let block=null;
function blockAuf(i){block={i,s:'',akt:aktiv?Object.assign({},aktiv):null};neu()}
function blockBau(D,w,v){const b=block,i=b.i,F=felder[i],g=S.g,z=parseInt(b.s||'0'),a=b.akt&&(b.akt.art==='z'?b.akt.i===i:b.akt.i!==i)?b.akt:null,B=el('div','block'+(w>v?' quer':'')),ko=el('div','dk','<b>'+g.l[i]+'</b><span>'+esc(a?(a.art==='c'?T('Commander-Schaden von {0}',nam(a.i)):T(ZAEHLER[a.k])):nam(i))+'</span>'),x=el('button','zu',T('✕&nbsp; Schließen'));druck(x,()=>{block=null;neu()});ko.append(x);D.append(ko);
 const mach=f=>()=>{block=null;aktiv=a;f();aktiv=null;neu()},setz=(d,t)=>{merke();g.l[i]+=d;zeigDelta(F,d);notiz('x',i,d,t)};
 const Z=el('div','bz'),A=el('div','ba');Z.append(el('div','banz',b.s||'0'));for(const t of['1','2','3','4','5','6','7','8','9','C','0','⌫']){const q=el('button','',t);druck(q,()=>{b.s=t==='C'?'':t==='⌫'?b.s.slice(0,-1):(b.s+t).replace(/^0+(?=\d)/,'').slice(0,4);neu()});Z.append(q)}
 const kn=(t,f,kl,aus)=>{const q=el('button',kl||'',t);q.disabled=!!aus;druck(q,mach(f));A.append(q)};kn('− '+(z||''),()=>tipp(F,-z),'minusk',!z);kn('+ '+(z||''),()=>tipp(F,z),'plusk',!z);
 if(!a){kn('= '+(b.s||''),()=>setz(z-g.l[i],'auf '+z+' gesetzt'),'',b.s===''||z===g.l[i]);kn('× 2',()=>setz(g.l[i],'verdoppelt'),'',!g.l[i]);kn('½',()=>setz(-Math.ceil(g.l[i]/2),'halbiert'),'',g.l[i]<=0)}B.append(Z,A);D.append(B)}
// ---------- Statistik ----------
const statLesen=()=>{try{return JSON.parse(localStorage.lebenstat||'[]')}catch(e){return[]}},statSchreiben=L=>{try{localStorage.lebenstat=JSON.stringify(L.slice(-1000))}catch(e){}};
const cmdName=i=>{const p=S.sp[i];return[p.bild?p.cname:'',p.partner?p.cname2:''].filter(Boolean).join(' & ')},eigen=i=>S.sp[i].wer||'';
function werten(w){const g=S.g,L=g.log||[],A=statLesen();A.push({t:Date.now(),d:L.length?Math.round((L[L.length-1].t-L[0].t)/1000):0,n:S.n,r:g.zug?g.zug.runde:0,w,sp:Array.from({length:S.n},(_,i)=>({n:eigen(i),c:cmdName(i)}))});statSchreiben(A);for(let i=0;i<S.n;i++){const e=S.namen.find(e=>e.n===S.sp[i].wer);if(e){e.z++;e.t=Date.now()}}}
function siegerMenu(zur){aktiv=null;const k=karte(T('Wer hat gewonnen?'),typeof zur==='function'?zur:null),D=felder.filter(F=>lebt(F.i)).map(F=>F.i);for(let i=0;i<S.n;i++){const b=el('button','zeile'+(D.length===1&&D[0]===i?' dran':''),'<span>'+esc(nam(i))+(D.length===1&&D[0]===i?'<small>'+T('als Letzter im Spiel')+'</small>':'')+'</span><b>'+S.g.l[i]+'</b>');druck(b,()=>{werten(i);neuesSpiel()});if(eigen(i))k.append(b);else{const z=el('div','zeile'),x=el('button','knopf klein','Name?');b.classList.add('rname');druck(x,()=>personMenu(i,()=>siegerMenu(zur)));z.append(b,x);k.append(z)}}if(Array.from({length:S.n},(_,i)=>eigen(i)).some(n=>!n))k.append(el('p','leise',T('Nur Plätze mit Spielernamen zählen in der Statistik.')));
 const w=el('div');w.style.height='12px';k.append(w);knoepfe(k,[[T('Unentschieden'),()=>{werten(-1);neuesSpiel()}],[T('Ohne Wertung'),neuesSpiel]]);k.append(el('p','leise',T('Danach beginnt ein neues Spiel. Namen und Bilder bleiben.')))}
function siegPruefen(){const g=S.g;if(!S.opt.statistik||!S.opt.ko||g.fertig||S.n<2||!gespielt())return;const D=felder.filter(F=>lebt(F.i));if(D.length!==1)return;g.fertig=true;setTimeout(()=>toast(T('{0} gewinnt!',nam(D[0].i)),T('Abschließen'),()=>siegerMenu()),50)}
function statMenu(){const k=karte(T('Statistik'),menu),A=statLesen();if(!A.length){k.append(el('p','leise',T('Noch keine gewerteten Spiele. Bei „Neues Spiel“ wirst du gefragt, wer gewonnen hat.')));return}
 const D=A.filter(a=>a.d>60),d=D.length?Math.round(D.reduce((s,a)=>s+a.d,0)/D.length/60):0,R=A.filter(a=>a.r>1),r=R.length?(R.reduce((s,a)=>s+a.r,0)/R.length).toFixed(1).replace('.',S.lang==='en'?'.':','):'';
 k.append(el('div','kacheln',`<div><b>${A.length}</b><span>${T(A.length===1?'Partie':'Spiele')}</span></div>`+(d?`<div><b>${d} min</b><span>${T('Dauer im Schnitt')}</span></div>`:'')+(r?`<div><b>${r}</b><span>${T('Runden im Schnitt')}</span></div>`:'')));
 const M=statZaehl(A,p=>p.n);if(M.length)ueb(k,T('Spieler (antippen für mehr)'));else k.append(el('p','leise',T('Noch keine Spielernamen eingetragen. Dafür im Spiel lange auf das Namensfeld drücken.')));for(const[n,[s,g]]of M){const b=el('button','zeile',statZeile(n,s,g));druck(b,()=>statSpieler(n));k.append(b)}ueb(k,'');knoepfe(k,[[T('Letztes Spiel streichen'),()=>{A.pop();statSchreiben(A);statMenu()}],[T('Alles löschen'),()=>{const q=karte(T('Statistik löschen?'),statMenu);q.append(el('p','leise',T('Alle gewerteten Spiele werden gelöscht. Das lässt sich nicht rückgängig machen.')));knoepfe(q,[[T('Abbrechen'),statMenu],[T('Löschen'),()=>{statSchreiben([]);statMenu()},'rot']])},'rot']])}
// ---------- Planechase ----------
let EB=null,ebLaeuft=false;try{EB=JSON.parse(localStorage.ebenen||'null')}catch(e){}
async function ebenenLaden(){if(EB||ebLaeuft)return;ebLaeuft=true;try{let u='https://api.scryfall.com/cards/search?unique=cards&q='+encodeURIComponent('(t:plane or t:phenomenon) -is:funny -is:digital'),L=[];while(u){const r=await(await fetch(u)).json();for(const c of r.data)if(c.image_uris)L.push([c.name,c.type_line,c.oracle_text||'',c.image_uris.large]);u=r.has_more?r.next_page:null}if(!L.length)throw 0;EB=L;try{localStorage.ebenen=JSON.stringify(L)}catch(e){}neu()}catch(e){toast(T('Ebenenkarten brauchen einmal Internet'))}ebLaeuft=false}
function ebenePruefen(){if(!S.opt.plane||S.g.eb)return;if(!EB){ebenenLaden();return}const d=EB.map((_,i)=>i);for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}S.g.eb={d:d.slice(0,60),p:0,w:0}}
const ebJetzt=()=>EB&&EB[S.g.eb.d[S.g.eb.p]]||['?','','',''];
function wandeln(){const e=S.g.eb;e.p=(e.p+1)%e.d.length;notiz('e',-1,0,ebJetzt()[0])}
function ebeneZeigen(erg){const e=S.g.eb;if(!e)return;const[n,ty,tx,u]=ebJetzt(),k=karte(n,null);if(typeof erg==='string')k.append(el('div','wurferg',erg));
 const b=el('img','ebild');b.alt=n;b.draggable=false;b.onerror=()=>b.remove();b.src=u;k.append(b);const w=el('div');w.style.height='10px';k.append(w);
 knoepfe(k,[[T('Weltenwürfel')+(zugDa()?`<small>${T('kostet {0}',e.w)}</small>`:''),()=>{merke();e.w++;const z=Math.floor(Math.random()*6);if(z===0)wandeln();sichern();ebeneZeigen(z===0?T('Weltenwandeln! Neue Ebene'):z===1?'Chaos!':T('Nichts passiert'))},'blau'],[T('Weiterwandeln'),()=>{merke();wandeln();sichern();ebeneZeigen()}]]);
 k.append(el('p','leise',esc(ty)),el('p','etext',esc(tx).replace(/\n/g,'<br>')));const f=EB&&EB[e.d[(e.p+1)%e.d.length]];if(f)new Image().src=f[3]}
// ---------- Spielrunden ----------
function rundenBlock(k,noch){const L=S.runden=S.runden||[];ueb(k,T('Feste Spielrunden'));L.forEach((r,j)=>{const z=el('div','zeile'),b=el('button','rname','<span>'+esc(r.name)+'<small>'+T('{0} Spieler, {1} Leben',r.n,r.start)+'</small></span>'),x=el('button','rweg','✕');x.setAttribute('aria-label',T('Runde löschen'));druck(b,()=>{merke();const neuN=r.n!==S.n;S.n=r.n;S.sp=JSON.parse(JSON.stringify(r.sp));if(S.start!==r.start||neuN){S.start=r.start;if(!gespielt())S.g=leer()}sichern();bau();zu();toast(T('„{0}“ geladen',r.name))});druck(x,()=>{const q=karte(T('Runde löschen?'),noch);q.append(el('p','leise',T('„{0}“ wird aus der Liste entfernt.',esc(r.name))));knoepfe(q,[[T('Abbrechen'),noch],[T('Löschen'),()=>{L.splice(j,1);sichern();noch()},'rot']])});z.append(b,x);k.append(z)});
 knoepfe(k,[[T('Jetzige Runde speichern'),()=>{const q=karte(T('Runde speichern'),noch),i=el('input');i.type='text';i.maxLength=40;i.value=Array.from({length:S.n},(_,j)=>eigen(j)).filter(Boolean).join(', ').slice(0,40)||(S.lang==='en'?'Playgroup ':'Runde ')+(L.length+1);q.append(el('p','leise',T('Merkt sich Namen, Farben, Bilder und Lebenspunkte.')),i);const w=el('div');w.style.height='12px';q.append(w);knoepfe(q,[[T('Abbrechen'),noch],[T('Speichern'),()=>{const n=i.value.trim()||(S.lang==='en'?'Playgroup ':'Runde ')+(L.length+1),e={name:n,n:S.n,start:S.start,sp:JSON.parse(JSON.stringify(S.sp))},a=L.findIndex(r=>r.name===n);if(a<0)L.push(e);else L[a]=e;sichern();noch()},'blau']])}]])}
function statZaehl(A,f){const m=new Map();A.forEach(a=>a.sp.forEach((p,i)=>{const n=f(p);if(!n)return;const e=m.get(n)||[0,0];e[0]++;if(a.w===i)e[1]++;m.set(n,e)}));return[...m].sort((a,b)=>b[1][1]-a[1][1]||a[1][0]-b[1][0])}
const statZeile=(n,s,g)=>`<span>${esc(n)}<small>${s} ${T(s===1?'Partie':'Spiele')}</small></span><b>${g} ${T(g===1?'Sieg':'Siege')} · ${Math.round(g/s*100)} %</b>`;
function statSpieler(n){const k=karte(n,statMenu),A=statLesen(),C=statZaehl(A,p=>p.n===n?p.c||T('ohne Commander-Angabe'):'');for(const[c,[s,g]]of C)k.append(el('div','zeile',statZeile(c,s,g)));ueb(k,T('Name ändern'));const i=el('input');i.type='text';i.maxLength=18;i.value=n;k.append(i);const w=el('div');w.style.height='10px';k.append(w);
 knoepfe(k,[[T('Umbenennen'),()=>{const x=i.value.trim();if(!x||x===n)return;if(S.namen.some(e=>e.n!==n&&e.n.toLowerCase()===x.toLowerCase())){toastKarte(k,T('Diesen Namen gibt es schon.'));return}A.forEach(a=>a.sp.forEach(p=>{if(p.n===n)p.n=x}));statSchreiben(A);for(const e of S.namen)if(e.n===n)e.n=x;for(const p of[...S.sp,...(S.runden||[]).flatMap(r=>r.sp)])if(p.wer===n)p.wer=x;sichern();statSpieler(x)},'blau']])}
const toastKarte=(k,t)=>{let e=k.querySelector('.warnung');if(!e){e=el('p','leise warnung');k.append(e)}e.textContent=t};
// ---------- Spielernamen ----------
const breite=(()=>{let c;return(t,fs)=>{c=c||document.createElement('canvas').getContext('2d');c.font=`600 ${fs}px -apple-system,"SF Pro Rounded","Segoe UI",system-ui,sans-serif`;return c.measureText(t).width}})();
const ohneVokale=n=>n.split(/\s+/).map(w=>w[0]+w.slice(1).replace(/[aeiouyäöüáàâéèêíóôú]/gi,'')).join(' ');
function initial(i){const n=S.sp[i].wer,A=S.sp.slice(0,S.n).filter((p,j)=>j!==i&&p.wer).map(p=>p.wer.toLowerCase());for(let l=1;l<n.length;l++)if(!A.some(a=>a.startsWith(n.slice(0,l).toLowerCase())))return n.slice(0,l);return n}
// erst den Spielernamen kuerzen, den Commander nur wenn es gar nicht anders geht
function schild(i,px,fs,cmd){const w=S.sp[i].wer,c=cmd===undefined?cmdKurz(i):cmd,ok=t=>breite(t,fs)<=px,V=w?[w,ohneVokale(w),initial(i)].sort((a,b)=>b.length-a.length):[String(i+1)];if(!c)return w?V.find(ok)||V[V.length-1]:nam(i);for(const v of V)if(ok(v+' - '+c))return v+' - '+c;
 const v=V[V.length-1],e=c.split(/[ ,&]/)[0];for(const x of[e,ohneVokale(c),ohneVokale(e)])if(ok(v+' - '+x))return v+' - '+x;for(const x of[c,e,ohneVokale(e)])if(ok(v+' '+x))return v+' '+x;return v+' '+ohneVokale(e)}
function nameSetzen(i,n){const alt=S.sp[i].wer,j=S.sp.findIndex((p,x)=>x!==i&&x<S.n&&n&&p.wer===n);if(j>=0)S.sp[j].wer=alt;S.sp[i].wer=n;if(n){let e=S.namen.find(e=>e.n===n);if(!e)S.namen.push(e={n,z:0,t:0});e.t=Date.now()}sichern();neu()}
function namenTeil(k,i,noch){const p=S.sp[i];ueb(k,T('Spielername'));const f=el('input');f.type='text';f.maxLength=18;f.autocomplete='off';f.autocapitalize='words';f.spellcheck=false;f.value=p.wer;f.placeholder=T('Name suchen oder neu eintragen');const L=el('div','namen');k.append(f,L);
 const nimm=n=>{nameSetzen(i,n);noch()},zeig=()=>{L.innerHTML='';const q=f.value.trim().replace(/\s+/g,' '),u=q.toLowerCase(),tipp=q&&q!==p.wer,N=S.namen,nl=[...N].sort((a,b)=>b.t-a.t),nh=[...N].sort((a,b)=>b.z-a.z||b.t-a.t);let A;
  if(tipp)A=nh.filter(e=>e.n.toLowerCase().includes(u)).sort((a,b)=>b.n.toLowerCase().startsWith(u)-a.n.toLowerCase().startsWith(u));else A=[...new Set([...nh.slice(0,6),...nl.slice(0,6)])];
  for(const e of A){const s=S.sp.findIndex((x,j)=>j<S.n&&x.wer===e.n),b=el('button','nchip'+(s===i?' an':''),esc(e.n)+(s>=0&&s!==i?`<small>${T('Platz {0}, tauschen',s+1)}</small>`:''));druck(b,()=>nimm(e.n));L.append(b)}
  if(tipp&&!N.some(e=>e.n.toLowerCase()===u)){const b=el('button','nchip neu',T('+ Neu: {0}',esc(q)));druck(b,()=>nimm(q));L.append(b)}if(!tipp&&p.wer){const b=el('button','nchip weg',T('Kein Name'));druck(b,()=>nimm(''));L.append(b)}};
 f.addEventListener('focus',()=>{f.select()});f.oninput=zeig;f.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const q=f.value.trim().replace(/\s+/g,' ');if(!q)return;const x=S.namen.find(e=>e.n.toLowerCase()===q.toLowerCase());nimm(x?x.n:q)});zeig()}
function personMenu(i,zur){aktiv=null;const k=karte(T('Platz {0}',i+1),typeof zur==='function'?zur:null),noch=()=>personMenu(i,zur),p=S.sp[i];namenTeil(k,i,noch);ueb(k,'Commander'+(p.bild?p.cname?': '+p.cname:'':S.opt.std?': '+STDC[i]+' '+T('(Standard)'):''));bildTeil(k,i,0,noch);ueb(k,'');knoepfe(k,[[T('Partner, Farbe und mehr ›'),()=>spielerMenu(i,noch)],[T('Fertig'),typeof zur==='function'?zur:zu,'an']])}
// Namensfeld: einzeilig; muesste dafuer der Commander gekuerzt werden, lieber zweizeilig
function schildFeld(nm,i,px,eng){const fs=eng?12:13,e=schild(i,px-(eng?18:24),fs),c=cmdKurz(i);if(!c||e.endsWith(c)){nm.textContent=e;nm.classList.remove('zwei');return}
 const b=px-12,w=S.sp[i].wer,V=w?[w,ohneVokale(w),initial(i)].sort((a,b)=>b.length-a.length):[String(i+1)],erste=c.split(/[ ,&]/)[0],C=[c,erste,ohneVokale(c),ohneVokale(erste)],o=V.find(v=>breite(v,11)<=b)||V[V.length-1],fit=C.find(x=>breite(x,10.5)<=b)||C[3];nm.classList.add('zwei');nm.innerHTML=esc(o)+'<br>'+esc(fit)}
// ---------- Sicherung: alles in eine Datei, z. B. fuer den Umzug auf eine andere Adresse ----------
const alsText=b=>new Promise((ok,nein)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>nein(r.error);r.readAsDataURL(b)});
async function sicherungBauen(){const K=new Set([...(S.lib||[]).map(e=>e.k),...[...S.sp,...(S.runden||[]).flatMap(r=>r.sp)].flatMap(p=>[p.bild,p.bild2])].filter(k=>k&&!/^https/.test(k))),B={};for(const k of K){const b=await dbTu('readonly',s=>s.get(k));if(b)B[k]=await alsText(b)}return JSON.stringify({app:'lebenspunkte',v:1,S,stat:statLesen(),bilder:B})}
async function sicherungLesen(t){const j=JSON.parse(t);if(j.app!=='lebenspunkte'||!j.S||!Array.isArray(j.S.sp)||!j.S.g)throw Error('falsche Datei');for(const k in j.bilder||{}){const b=await(await fetch(j.bilder[k])).blob();await dbTu('readwrite',s=>s.put(b,k))}const std=S.std;localStorage.leben=JSON.stringify(Object.assign(j.S,{std}));statSchreiben(Array.isArray(j.stat)?j.stat:[])}
function sicherungBlock(k){ueb(k,T('Sicherung'));const z=t=>toastKarte(k,t);knoepfe(k,[[T('Sicherung speichern'),async()=>{try{const f=new File([await sicherungBauen()],'Lebenspunkte-Sicherung.json',{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}const a=el('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();z(T('Die Sicherung liegt jetzt bei deinen Downloads.'))}catch(e){if(e.name!=='AbortError')z(T('Das Speichern hat nicht geklappt.'))}}],
 [T('Sicherung laden'),()=>{const i=el('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>{const f=i.files[0];if(!f)return;const q=karte(T('Sicherung laden?'),einrichten);q.append(el('p','leise',T('Spieler, Statistik, Bilder und der laufende Spielstand auf diesem Gerät werden durch die Sicherung ersetzt.')));knoepfe(q,[[T('Abbrechen'),einrichten],[T('Laden'),async()=>{try{await sicherungLesen(await f.text());location.reload()}catch(e){toastKarte(q,T('Das ist keine gültige Sicherung.'))}},'rot']])};i.click()}]])}
// ---------- Angriff: vom eigenen Feld zu einem Gegner wischen ----------
let angriff=null;
const feldBei=(x,y,ohne)=>felder.find(F=>{if(F.i===ohne)return false;const r=F.f.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom})||null;
// Angriffs-Pfeil beim Wischen (15.12., 2. Fassung): breiter, gebogener Comic-Pfeil in Spielerfarbe –
// gefüllte Form, die zur Spitze hin breiter wird, dicke leicht unruhige Kontur (Skizzen-Doppellinie), Glanzstreifen, dunkle 3D-Kante; pulsiert über einem Ziel
function wischBild(F,z,ev){let s=$('#faden');felder.forEach(Q=>Q.f.classList.toggle('getroffen',!!(ev&&z.ziel===Q)));if(!ev){if(s)s.remove();return}
 if(!s){s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.id='faden';s.innerHTML='<g class="g"><path class="sch"/><path class="kor"/><path class="gl"/><path class="ra"/><path class="ra2"/></g>';document.body.append(s)}
 const x0=z.x,y0=z.y,x1=ev.clientX,y1=ev.clientY,L=Math.hypot(x1-x0,y1-y0)||1,b=Math.min(L*.2,80),cx=(x0+x1)/2-(y1-y0)/L*b,cy=(y0+y1)/2+(x1-x0)/L*b;
 const P=t=>[(1-t)*(1-t)*x0+2*(1-t)*t*cx+t*t*x1,(1-t)*(1-t)*y0+2*(1-t)*t*cy+t*t*y1],N=t=>{const dx=2*(1-t)*(cx-x0)+2*t*(x1-cx),dy=2*(1-t)*(cy-y0)+2*t*(y1-cy),l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l,dx/l,dy/l]};
 const H=Math.min(72,L*.45),tb=Math.max(.08,1-H/(L*1.06)),ws=Math.min(19,5+L*.04),wh=ws*2.2,w=t=>(ws*.42+ws*.62*t/tb)*(1+.07*Math.sin(t*29)+.05*Math.sin(t*11+1)),f=v=>v.toFixed(1);
 const li=[],re=[],gl=[],m=N(tb*.5),sg=(m[0]*-.6+m[1]*-.8)>0?1:-1;
 for(let k=0;k<=22;k++){const t=tb*k/22,p=P(t),n=N(t),r=w(t);li.push([p[0]+n[0]*r,p[1]+n[1]*r]);re.push([p[0]-n[0]*r,p[1]-n[1]*r]);if(t>tb*.1&&t<tb*.9)gl.push([p[0]+sg*n[0]*r*.5,p[1]+sg*n[1]*r*.5])}
 const B=P(tb),n=N(tb),hb=[B[0]-n[2]*H*.14,B[1]-n[3]*H*.14],W1=[hb[0]+n[0]*wh,hb[1]+n[1]*wh],W2=[hb[0]-n[0]*wh,hb[1]-n[1]*wh];
 const pk=a=>a.map(q=>f(q[0])+' '+f(q[1])).join('L'),d='M'+pk(li)+'L'+pk([W1,[x1,y1],W2])+'L'+pk(re.reverse())+'Z';
 for(const c of['sch','kor','ra','ra2'])s.querySelector('.'+c).setAttribute('d',d);s.querySelector('.gl').setAttribute('d',gl.length>1?'M'+pk(gl):'');
 const g=s.querySelector('.g');g.style.transformOrigin=`${f(x1)}px ${f(y1)}px`;s.style.setProperty('--c',F.sf||S.sp[F.i].farbe);s.classList.toggle('anvisiert',!!z.ziel)}
function angriffArt(art){const x=angriff,p=S.sp[x.a],s=art==='cb'?'2':'',c=art[0]==='c';x.art=art;x.ll=c&&S.opt.cmdx&&!!p['ll'+s];x.inf=c&&S.opt.cmdx&&!!p['inf'+s];x.nimm=c;if(c)x.alle=false}
function angriffAuf(a,z){aktiv=null;angriff={a,z,n:'',alle:false,plus:0};angriffArt(S.opt.cmd?'c':'n');neu()}
const angriffZiele=()=>angriff.alle?felder.filter(F=>F.i!==angriff.a&&lebt(F.i)).map(F=>F.i):[angriff.z],beute=()=>Object.keys(EINMAL).filter(k=>S.g.e[k]===angriff.z);
function angriffTun(){const x=angriff,g=S.g,n=parseInt(x.n||'0');if(!n)return;const Z=angriffZiele(),N=beute(),alt=Z.map(i=>g.l[i]);merke();let plus=0;for(const i of Z){if(x.art[0]==='c'){const k=x.a+(x.art==='cb'?'b':'');cmdSchaden(i,k,(g.c[i][k]||0)+n,{ll:x.ll,inf:x.inf});continue}
  const gift=x.art==='g'||x.inf,ll=x.art==='n'&&x.ll;if(gift){S.opt.gift=true;g.z[i].gift=(g.z[i].gift||0)+n}else{g.l[i]-=n;zeigDelta(felder[i],-n)}if(ll){g.l[x.a]+=n;plus+=n}notiz('d',i,n,x.a+(ll?'L':'')+(gift?'G':''))}
 if(plus)zeigDelta(felder[x.a],plus);if(x.nimm&&x.art!=='g')for(const k of N){g.e[k]=x.a;notiz('m',x.a,1,k)}angriff=null;if(S.opt.effekt)Z.forEach((i,j)=>treffer(felder[i],alt[j],n,x.art==='g'||x.inf,x.art[0]==='c'));neu()}
// Zahl schickt sofort ab; "10+X" sammelt Zehner und wartet 5 s auf die letzte Ziffer, dann drueckt sich die 0 von selbst
const WARTEN=5000;let angriffT=0;
function angriffWarten(){const x=angriff;clearTimeout(angriffT);if(!x||!x.plus)return;x.seit=Date.now();angriffT=setTimeout(()=>{if(angriff!==x)return;x.null0=true;neu();angriffT=setTimeout(()=>{if(angriff===x)angriffZahl(0)},450)},WARTEN)}
function angriffZahl(n){const x=angriff;clearTimeout(angriffT);x.n=String(x.plus+n);angriffTun()}
function angriffBau(D,w,v){const x=angriff,g=S.g,p=S.sp[x.a],ko=el('div','dk','<b>'+g.l[x.z]+'</b><span>'+esc(nam(x.a))+' <i>'+T('greift an:')+'</i> '+esc(x.alle?T('alle Gegner'):nam(x.z))+'</span>'),zu=el('button','zu',T('✕&nbsp; Schließen'));druck(zu,()=>{clearTimeout(angriffT);angriff=null;neu()});ko.append(zu);D.append(ko);
 const B=el('div','block ang'+(w>v?' quer':'')),Z=el('div','bz'),A=el('div','aa');const taste=(t,f,kl,aus)=>{const b=el('button',kl||'',t);b.disabled=!!aus;druck(b,f);Z.append(b);return b},info=el('div','banz');Z.append(info);for(let n=1;n<10;n++)taste(String(n),()=>angriffZahl(n));
 const o=taste('0',()=>angriffZahl(0),'null'+(x.plus?' wartet':'')+(x.null0?' selbst':''),!x.plus);if(x.plus&&!x.null0)o.style.setProperty('--ab',(x.seit-Date.now())+'ms');taste('10',()=>angriffZahl(10),'',x.plus);const zp=taste(x.plus?'+10':'10+X',()=>{if(x.null0||x.plus>=990)return;x.plus+=10;angriffWarten();neu()},'zehn'+(x.plus?' an':''));zp.setAttribute('aria-label','10 plus X');
 const reihe=kl=>{const r=el('div','ar '+kl);A.append(r);return r},R=reihe('arten'),art=(a,t,sym,bild)=>{const b=el('button','art'+(x.art===a?' an':''),(bild?'':svg(sym))+'<span>'+esc(t)+'</span>');if(bild)b.style.cssText=hg(bild);druck(b,()=>{angriffArt(a);angriffWarten();neu()});R.append(b)};
 if(S.opt.cmd){art('c',p.partner?kurz(p.bild?p.cname:S.opt.std?STDC[x.a]:'')||'Commander':'Commander','krone',bildVon(x.a,0));if(p.partner)art('cb',kurz(p.cname2)||'Partner','krone',bildVon(x.a,1))}art('n',T('Schaden'),'schwert');art('g',T('Gift'),'gift');
 const TZ=reihe('dazu'),an=(t,f)=>{const b=el('button','dz'+(x[f]?' an':''),t);b.setAttribute('aria-pressed',!!x[f]);druck(b,()=>{x[f]=!x[f];angriffWarten();neu()});TZ.append(b)};if(x.art!=='g'){an('Lifelink','ll');an('Infect','inf')}if(x.art[0]!=='c'&&S.n>2)an(T('Alle Gegner'),'alle');const N=beute();if(N.length&&x.art!=='g')an(T('{0} nehmen',N.map(k=>EINMAL[k]).join(' + ')),'nimm');
 const gift=x.art==='g'||x.inf,za=angriffZiele().length,X=x.plus?x.plus+(x.null0?'':'+X'):'X',was=[(x.alle?T('Alle Gegner'):nam(x.z))+(gift?': '+T('Gift')+' +':' −')+X];if(x.ll&&x.art!=='g')was.push(nam(x.a)+' +'+(za>1?za+'×'+(x.plus&&!x.null0?'('+X+')':X):X));info.innerHTML='<div>'+was.map(esc).join('<br>')+'</div>';B.append(Z,A);D.append(B)}
// ---------- Wuerfel ----------
function wuerfelMenu(s){const W=S.wuerfel=S.wuerfel||{s:20,n:1};if(s)W.s=s;const k=karte(T('Würfeln'),menu),noch=()=>{sichern();wuerfelMenu()},feld=(text,wert,min,max,f)=>{const i=el('input'),w=el('div');w.style.height='8px';i.type='number';i.inputMode='numeric';i.placeholder=text;if(wert)i.value=wert;i.onchange=()=>{const v=parseInt(i.value);if(v>=min&&v<=max){f(v);noch()}else toastKarte(k,T('Bitte eine Zahl von {0} bis {1} eingeben.',min,max))};k.append(w,i)};
 const erg=el('div','wurf');erg.innerHTML='<b>'+(W.n>1?W.n:'')+T('W{0}',W.s)+'</b><span>&nbsp;</span>';k.append(erg);const S1=[4,6,8,10,12,20,100],N1=[1,2,3,4,5,6];
 const los=()=>{let c=0;clearInterval(wuerfelMenu.t);wuerfelMenu.t=setInterval(()=>{const E=Array.from({length:W.n},()=>1+Math.floor(Math.random()*W.s));erg.innerHTML='<b>'+E.reduce((a,b)=>a+b,0)+'</b><span>'+(W.n>1?E.join(' + '):'&nbsp;')+'</span>';if(++c>9)clearInterval(wuerfelMenu.t)},65)};
 knoepfe(k,[[T('Würfeln'),los,'blau']]);ueb(k,T('Augen'));knoepfe(k,S1.map(n=>[T('W{0}',n),()=>{W.s=n;noch()},W.s===n?'an schmal':'schmal']));feld(T('eigene Augenzahl'),S1.includes(W.s)?'':W.s,2,1000,v=>W.s=v);
 ueb(k,T('Anzahl Würfel'));knoepfe(k,N1.map(n=>[n,()=>{W.n=n;noch()},W.n===n?'an schmal':'schmal']));feld(T('eigene Anzahl'),N1.includes(W.n)?'':W.n,1,50,v=>W.n=v)}
// ---------- Bedienungsanleitung ----------
function anleitung(zur){const k=karte(T('Bedienungsanleitung'),zur);for(const[t,x]of ANLEITUNG[S.lang]){ueb(k,t);const l=el('ul','anl');x.forEach(s=>l.append(el('li','',s)));k.append(l)}ueb(k,'');if(S.anlWeg)knoepfe(k,[[T('Schließen'),zur,'an'],[T('Wieder im Menü zeigen'),()=>{S.anlWeg=false;sichern();menu()}]]);
 else{knoepfe(k,[[T('Schließen'),zur,'an'],[T('Für immer ausblenden'),()=>{S.anlWeg=true;sichern();menu()}]]);k.append(el('p','leise',T('Ausgeblendet findest du sie weiterhin ganz unten in „Spiel einrichten“.')))}}
// ---------- Treffer-Effekt: 1/4 s alter Stand, dann "-X", zusammen hoechstens 1 s ----------
function treffer(F,alt,n,gift,cmd){if(!F)return;F.f.querySelectorAll('.blitz').forEach(e=>e.remove());F.n.querySelectorAll('.treffer').forEach(e=>e.remove());clearTimeout(F.dt);F.dw=0;F.n.querySelector('.delta').classList.remove('da');
 if(!gift){F.alt=alt;F.altBis=Date.now()+230;setTimeout(()=>{F.altBis=0;neu();const z=F.n.querySelector('.zahl');z.classList.add('ruck');setTimeout(()=>z.classList.remove('ruck'),320)},235)}
 const e=el('div','treffer'+(gift?' gift':''),(gift?'+':'−')+n+(gift?svg('gift'):''));e.style.fontSize=Math.max(40,F.gr*.72)+'px';F.n.append(e);let b=null;if(gift||cmd){b=el('div','blitz'+(gift?' gift':''));F.f.append(b)}setTimeout(()=>{e.remove();if(b)b.remove()},1000)}
// ---------- Plus ueber und Minus unter der Zahl, gleicher Abstand ----------
const ziffer=(()=>{let r;return()=>{if(r)return r;const c=document.createElement('canvas').getContext('2d');c.font='800 100px -apple-system,"SF Pro Rounded","Segoe UI",system-ui,sans-serif';const m=c.measureText('0'),b=(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/200;return r=b>0?{o:m.actualBoundingBoxAscent/100-b,u:b+m.actualBoundingBoxDescent/100}:{o:.36,u:.36}}})();
function zeichenLegen(F,n){const q=ziffer(),o=F.v/2-F.gr*q.o,u=F.v/2+F.gr*q.u,kl=F.w<340||F.mitt&&F.v<240,g=kl?18:26,ab=kl?(F.mitt?3:5):8,balken=ab+(kl?6.5:10),h=kl?5:6;F.f.classList.toggle('kl',kl);F.py=o-ab-g/2;F.my2=u+balken+h/2;F.zb=g/2;n.querySelector('.pl').style.top=o-ab-g+'px';n.querySelector('.min').style.top=u+balken+'px';
 F.unten=F.my2+h/2+3>F.v-(F.w<340?44:57);const y=Math.max(F.mitt?40:4,o-30)+'px';n.querySelector('.hinweis').style.top=n.querySelector('.beginn').style.top=y}
// ---------- Dungeons (Venture into the Dungeon) und Initiative ----------
// Räume je Reihe: [Kennung, Name, deutsch, englisch, Kennungen der nächsten Räume]
const DUNGEONS={
 mine:{n:'Lost Mine of Phandelver',r:[
  [['a','Cave Entrance','Hellsicht 1.','Scry 1.','bc']],
  [['b','Goblin Lair','Erzeuge einen 1/1 roten Goblin.','Create a 1/1 red Goblin creature token.','de'],['c','Mine Tunnels','Erzeuge einen Schatz.','Create a Treasure token.','ef']],
  [['d','Storeroom','Lege eine +1/+1-Marke auf eine Kreatur.','Put a +1/+1 counter on target creature.','g'],['e','Dark Pool','Jeder Gegner verliert 1 Leben, du erhältst 1 Leben.','Each opponent loses 1 life and you gain 1 life.','g'],['f','Fungi Cavern','Eine Kreatur erhält −4/−0 bis zu deinem nächsten Zug.','Target creature gets −4/−0 until your next turn.','g']],
  [['g','Temple of Dumathoin','Ziehe eine Karte.','Draw a card.','']]]},
 tomb:{n:'Tomb of Annihilation',r:[
  [['a','Trapped Entry','Jeder Spieler verliert 1 Leben.','Each player loses 1 life.','bc']],
  [['b','Veils of Fear','Jeder Spieler verliert 2 Leben, außer er wirft eine Karte ab.','Each player loses 2 life unless they discard a card.','d'],['c','Oubliette','Wirf eine Karte ab und opfere ein Artefakt, eine Kreatur und ein Land.','Discard a card and sacrifice an artifact, a creature, and a land.','e']],
  [['d','Sandfall Cell','Jeder Spieler verliert 2 Leben, außer er opfert ein Artefakt, eine Kreatur oder ein Land.','Each player loses 2 life unless they sacrifice an artifact, a creature, or a land.','e']],
  [['e','Cradle of the Death God','Erzeuge einen 4/4 schwarzen Gott-Schrecken mit Todesberührung.','Create a 4/4 black God Horror creature token with deathtouch.','']]]},
 mage:{n:'Dungeon of the Mad Mage',r:[
  [['a','Yawning Portal','Du erhältst 1 Leben.','You gain 1 life.','b']],
  [['b','Dungeon Level','Hellsicht 1.','Scry 1.','cd']],
  [['c','Goblin Bazaar','Erzeuge einen Schatz.','Create a Treasure token.','e'],['d','Twisted Caverns','Eine Kreatur kann bis zu deinem nächsten Zug nicht angreifen.',"Target creature can't attack until your next turn.",'e']],
  [['e','Lost Level','Hellsicht 2.','Scry 2.','fg']],
  [['f','Runestone Caverns','Schicke die obersten zwei Karten deiner Bibliothek ins Exil. Du darfst sie spielen.','Exile the top two cards of your library. You may play them.','h'],['g',"Muiral's Graveyard",'Erzeuge zwei 1/1 schwarze Skelette.','Create two 1/1 black Skeleton creature tokens.','h']],
  [['h','Deep Mines','Hellsicht 3.','Scry 3.','i']],
  [['i',"Mad Wizard's Lair",'Ziehe drei Karten und zeige sie. Du darfst eine davon kostenlos wirken.','Draw three cards and reveal them. You may cast one of them without paying its mana cost.','']]]},
 unter:{n:'Undercity',r:[
  [['a','Secret Entrance','Suche ein Standardland, zeige es offen vor und nimm es auf die Hand. Dann mischen.','Search your library for a basic land card, reveal it, put it into your hand, then shuffle.','bc']],
  [['b','Forge','Lege zwei +1/+1-Marken auf eine Kreatur.','Put two +1/+1 counters on target creature.','de'],['c','Lost Well','Hellsicht 2.','Scry 2.','ef']],
  [['d','Trap!','Ein Spieler deiner Wahl verliert 5 Leben.','Target player loses 5 life.','g'],['e','Arena','Stachle eine Kreatur auf (Goad).','Goad target creature.','gh'],['f','Stash','Erzeuge einen Schatz.','Create a Treasure token.','h']],
  [['g','Archives','Ziehe eine Karte.','Draw a card.','i'],['h','Catacombs','Erzeuge ein 4/1 schwarzes Skelett mit Bedrohlichkeit.','Create a 4/1 black Skeleton creature token with menace.','i']],
  [['i','Throne of the Dead Three','Oberste 10 Karten aufdecken. Eine Kreatur davon mit drei +1/+1-Marken ins Spiel, Fluchsicher bis zu deinem nächsten Zug. Dann mischen.','Reveal the top ten cards. Put a creature among them onto the battlefield with three +1/+1 counters; it gains hexproof until your next turn. Shuffle.','']]]}};
let dung=null; // offene Dungeon-Ansicht: {i, ini, wahl, hin}
const raumVon=(d,id)=>{for(const[j,R]of DUNGEONS[d].r.entries())for(const q of R)if(q[0]===id)return{q,j}};
const dgVon=i=>{const g=S.g;g.dg=g.dg||{};return g.dg[i]=g.dg[i]||{d:null,w:[],n:0}};
const dgFertig=s=>!s.d||!raumVon(s.d,s.w[s.w.length-1]).q[4];
function betreten(i,d,id,ohne){const s=dgVon(i);if(!ohne)merke();if(s.d!==d||dgFertig(s)){s.d=d;s.w=[]}s.w.push(id);S.opt.dungeon=true;const{q}=raumVon(d,id);notiz('v',i,0,q[1]+' ('+DUNGEONS[d].n+')');if(!q[4]){s.n++;toast(T('{0}: {1} abgeschlossen',nam(i),DUNGEONS[d].n))}neu()}
function dungAuf(i,ini){gross=null;dung={i,ini:!!ini,wahl:false,hin:''};neu()}
function initiativeNehmen(i){gross=null;const s=dgVon(i);dung={i,ini:1,hin:T('Initiative: nächsten Raum antippen')};if(!s.d||dgFertig(s)){dung.hin=T('Initiative: Undercity betreten');betreten(i,'unter','a',1)}else neu()}
function dungBau(D,w,v){const i=dung.i,s=dgVon(i),g=S.g,en=S.lang==='en';
 const ko=el('div','dk','<b>'+g.l[i]+'</b><span>'+esc(nam(i))+'</span>'),ru=el('button','',svg('pfeil')),x=el('button','zu',T('✕&nbsp; Schließen'));ru.setAttribute('aria-label',T('Rückgängig'));druck(ru,()=>rueck());druck(x,()=>{dung=null;neu()});if(zurueck.length)ko.append(ru);ko.append(x);D.append(ko);
 const fuss=(t,f)=>{const u=el('div','dgfuss','<span>'+esc(T('Abgeschlossene Dungeons: {0}',s.n))+'</span>');const b=el('button','',t);druck(b,f);u.append(b);D.append(u)};
 if(dung.wahl||!s.d){D.append(el('h4','dgh',esc(T('Welchen Dungeon betrittst du?'))));const L=el('div','dgw');for(const d in DUNGEONS){const b=el('button','dgk'+(d==='unter'?' unter':'')+(d==='unter'&&dung.ini?' kann':''),svg('dungeon')+'<b>'+esc(DUNGEONS[d].n)+'</b><span>'+esc(d==='unter'?T('nur mit Initiative'):T('{0} Räume',DUNGEONS[d].r.flat().length))+'</span>');druck(b,()=>{dung.wahl=false;dung.hin='';betreten(i,d,'a')});L.append(b)}D.append(L);if(s.d)fuss(T('Zurück'),()=>{dung.wahl=false;neu()});else fuss(T('Schließen'),()=>{dung=null;neu()});return}
 const G=DUNGEONS[s.d],hier=s.w[s.w.length-1],fertig=dgFertig(s),nx=fertig?'':raumVon(s.d,hier).q[4];
 D.append(el('h4','dgh','<b>'+esc(G.n)+'</b> · '+esc(dung.hin||(fertig?T('Abgeschlossen ✓'):T('Weitergehen: nächsten Raum antippen')))));
 const K=el('div','dgkarte');D.append(K);fuss(T('Neuer Dungeon'),()=>{dung.wahl=true;neu()});
 // hochkant: Reihen von oben nach unten; flache Fläche (seitlich sitzende Spieler): Reihen als Spalten von links nach rechts
 const W=K.clientWidth,H=K.clientHeight,R=G.r.length,quer=W>H*1.25,lang=(quer?W:H)/R,kurz=quer?H:W,ab=Math.min(quer?22:26,Math.max(12,lang*(quer?.17:.22))),tief=lang-ab,P={},N='http://www.w3.org/2000/svg',L=document.createElementNS(N,'svg');L.setAttribute('class','linien');L.setAttribute('width',W);L.setAttribute('height',H);K.append(L);
 G.r.forEach((row,j)=>{const k=row.length,breit=Math.min((kurz-(k-1)*8)/k,k===1?kurz*(quer?.94:.72):kurz);row.forEach((q,m)=>{const mitte=kurz/2+(m-(k-1)/2)*(breit+8),an=j*lang+ab/2,[x,y,bw,bh]=quer?[an,mitte-breit/2,tief,breit]:[mitte-breit/2,an,breit,tief],war=s.w.includes(q[0]),ist=q[0]===hier,kann=nx.includes(q[0]),fn=Math.max(10.5,Math.min(17,bh*.2,bw*.105)),ft=Math.max(9,Math.min(13.5,bh*.15,bw*.085));P[q[0]]={x,y,bw,bh};const b=el(kann?'button':'div','raum'+(war?' war':'')+(ist?' hier':'')+(kann?' kann':''),'<b style="font-size:'+fn+'px">'+esc(q[1])+'</b>'+(bh>34&&bw>70?'<span style="font-size:'+ft+'px">'+esc(en?q[3]:q[2])+'</span>':''));b.style.cssText+=`left:${x}px;top:${y}px;width:${bw}px;height:${bh}px`;if(kann){b.setAttribute('aria-label',T('Weiter in {0}',q[1]));druck(b,()=>{dung.hin='';betreten(i,s.d,q[0])})}else druck(b,()=>toast(q[1]+': '+(en?q[3]:q[2])));K.append(b)})});
 for(const row of G.r)for(const q of row)for(const n of q[4]){const a=P[q[0]],b=P[n],p=document.createElementNS(N,'path'),wi=s.w.indexOf(q[0]),weg=wi>=0&&s.w[wi+1]===n,kann=q[0]===hier&&!fertig;let d;if(quer){const x1=a.x+a.bw,y1=a.y+a.bh/2,x2=b.x,y2=b.y+b.bh/2,h=(x2-x1)/2;d=`M${x1} ${y1}C${x1+h} ${y1} ${x2-h} ${y2} ${x2} ${y2}`}else{const x1=a.x+a.bw/2,y1=a.y+a.bh,x2=b.x+b.bw/2,y2=b.y,h=(y2-y1)/2;d=`M${x1} ${y1}C${x1} ${y1+h} ${x2} ${y2-h} ${x2} ${y2}`}p.setAttribute('d',d);if(weg)p.setAttribute('class','weg');else if(kann)p.setAttribute('class','kann');L.append(p)}}
