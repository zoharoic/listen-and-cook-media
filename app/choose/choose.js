// Voice recipe picker (trial). Listening runs on the device; nothing said here is sent to a server.
import {D,LABEL,list,parse,blank} from './core.js';
const css=`:root{--brand:#C64012;--bg:#FFF8F0;--ink:#2B211C;--muted:#6E625B;--peach:#FDE7D9;--olive:#56732A}
*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;background:var(--bg);color:var(--ink);font-family:Rubik,"Noto Sans Hebrew",system-ui,sans-serif}
button{font:inherit;cursor:pointer}button:focus-visible,input:focus-visible{outline:3px solid #2B211C;outline-offset:2px}
.top{background:linear-gradient(135deg,#9E2F0A,var(--brand));color:#fff;padding:16px 16px 18px;border-radius:0 0 26px 26px}
.in{max-width:1080px;margin:0 auto}.top a{color:#fff;font-weight:700;font-size:15px;text-decoration:none}h1{font-size:28px;font-weight:800;margin:4px 0 12px}
#mic{border:0;border-radius:18px;background:#fff;color:var(--brand);font-weight:800;font-size:20px;padding:14px 22px;min-height:56px}
#mic.live{background:var(--olive);color:#fff}
#st{margin:12px 0 0;font-size:17px;font-weight:500;min-height:26px;line-height:1.5}
.bar{position:sticky;top:0;z-index:5;background:var(--bg);padding:12px 16px 10px;border-bottom:1px solid #F0DDCD}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#cnt{font-size:20px;font-weight:800;margin-inline-end:6px}
.f{border:0;background:var(--brand);color:#fff;border-radius:999px;padding:8px 14px;font-weight:700;font-size:16px;min-height:40px}.f.x{background:#fff;color:var(--brand);box-shadow:inset 0 0 0 2px var(--brand)}
main{max-width:1080px;margin:0 auto;padding:14px 16px 50px}
.say{background:#fff;border-radius:18px;padding:14px 16px;margin-bottom:14px}.say b{display:block;margin-bottom:8px}.say button{border:0;background:var(--peach);color:#8A2E0C;border-radius:12px;padding:9px 13px;font-weight:500;font-size:16px}
form{display:flex;gap:8px;margin-top:10px}input{flex:1;min-width:0;font:inherit;font-size:16px;padding:10px 14px;border:2px solid #F0DDCD;border-radius:12px;background:#fff;color:var(--ink)}form button{border-radius:12px!important}
#g{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px}
.d{display:flex;gap:12px;text-align:right;border:0;background:#fff;border-radius:20px;padding:12px;color:var(--ink);box-shadow:0 4px 14px rgba(43,33,28,.1);align-items:flex-start}
.n{flex:0 0 58px;height:58px;border-radius:16px;background:var(--peach);color:var(--brand);font-size:30px;font-weight:800;display:flex;align-items:center;justify-content:center}
.d h2{font-size:19px;margin:0 0 6px;font-weight:700;line-height:1.3}.ch{display:flex;flex-wrap:wrap;gap:5px}.ch span{background:var(--peach);color:#7A2A0A;border-radius:8px;padding:3px 8px;font-size:14px}.ch .g{background:#E9F0DC;color:#3D541B}.ad{margin:7px 0 0;font-size:15px;font-weight:500;color:#3D541B}
.e{background:#fff;border-radius:18px;padding:22px;font-size:18px;line-height:1.6;text-align:center}
#o{position:fixed;inset:0;z-index:20;background:var(--bg);overflow:auto;padding:20px 16px 40px}#o .in{max-width:700px}#o h2{font-size:32px;margin:14px 0 10px}#o h3{font-size:19px;margin:20px 0 6px}#o p{font-size:18px;line-height:1.6;margin:0}
.go{display:inline-block;background:var(--brand);color:#fff;border:0;border-radius:16px;padding:14px 24px;font-weight:800;font-size:20px;text-decoration:none;margin-top:22px}
details{margin-top:22px;color:var(--muted);font-size:14px}.foot{color:var(--muted);font-size:14px;line-height:1.6;margin-top:22px}
@media(max-width:430px){h1{font-size:24px}#g{grid-template-columns:1fr}}`;
document.head.append(Object.assign(document.createElement('style'),{textContent:css}));
document.body.innerHTML=`<header class="top"><div class="in"><a href="/shelf.html">Listen &amp; Cook</a><h1>מה מבשלים היום?</h1><button id="mic">🎙 מתחילים להקשיב</button><p id="st" role="status" aria-live="polite">הקשה אחת, ומכאן בוחרים בקול.</p></div></header>
<div class="bar"><div class="in row"><span id="cnt"></span><span id="fs" class="row"></span></div></div>
<main><section class="say"><b>אפשר להגיד, למשל:</b><div class="row" id="ex"></div><form id="fm"><input id="q" aria-label="לכתוב במקום לדבר" placeholder="או לכתוב כאן"><button class="f">חיפוש</button></form></section><div id="g"></div>
<p class="foot">גרסת ניסיון. רק השקשוקה מוכנה לבישול. שאר המתכונים עוד לא נכתבו, והסימונים והמרכיבים שלהם הם לפי המתכון המוכר, לפני בדיקה. במקרה של אלרגיה לא להסתמך עליהם.</p><details><summary>מה המכשיר שמע</summary><div id="log"></div></details></main><div id="o" role="dialog" aria-modal="true" hidden></div>`;
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let st=blank(),cur=[],open=null;
const tags=d=>[['g',d.veg==='vg'?'🌱 טבעוני':d.veg==='v'?'🥕 צמחוני':''],['',d.kids?'🧒 אהוב על ילדים':''],['',d.frz===2?'❄️ מתאים להקפאה':'']].filter(x=>x[1]).map(x=>`<span class="${x[0]}">${x[1]}</span>`).join('');
const say=t=>{$('st').textContent=t};
function draw(){cur=list(st);const ad=cur.filter(x=>x.ad).length;$('cnt').textContent=(cur.length===1?'מנה אחת':cur.length+' מנות')+(ad?', '+(ad===1?'אחת':ad)+' בגרסה מותאמת':'');
 const f=[...st.on.map(k=>['on',k,LABEL[k]]),...(st.cuisine?[['cuisine','',st.cuisine]]:[]),...(st.kind?[['kind','',st.kind]]:[]),...st.yes.map(v=>['yes',v,'עם '+v]),...st.no.map(v=>['no',v,'בלי '+v])];
 $('fs').innerHTML=f.map((x,i)=>`<button class="f" data-i="${i}" aria-label="להוריד: ${esc(x[2])}">${esc(x[2])} ✕</button>`).join('')+(f.length?'<button class="f x" data-i="all">להראות הכול</button>':'');
 $('fs').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.i==='all')st=blank();else{const [k,v]=f[+b.dataset.i];if(Array.isArray(st[k]))st[k]=st[k].filter(y=>y!==v);else st[k]=''}draw()});
 document.querySelector('.say>b').hidden=$('ex').hidden=f.length>0;
 $('g').innerHTML=cur.length?cur.map((x,i)=>`<button class="d" data-i="${i}"><span class="n">${i+1}</span><span><h2>${x.d.em} ${esc(x.d.name)}</h2><span class="ch">${tags(x.d)}</span>${x.ad?`<p class="ad">✓ בגרסה מותאמת: ${esc(x.ad)}</p>`:''}</span></button>`).join(''):`<p class="e" style="grid-column:1/-1">אין מנה שמתאימה לכל הסינונים יחד.<br>${f.length?'אפשר להגיד "תוריד '+esc(f[f.length-1][2])+'", או "תראה הכול".':''}</p>`;
 $('g').querySelectorAll('.d').forEach(b=>b.onclick=()=>show(cur[+b.dataset.i]))}
function show(x){open=x;const d=x.d,r=d.id==='shakshuka';$('o').innerHTML=`<div class="in"><button class="f x" id="cl">✕ סגור</button><h2>${d.em} ${esc(d.name)}</h2><div class="ch">${tags(d)}</div>${x.ad?`<h3>הגרסה שלכם</h3><p>${esc(x.ad)}</p>`:''}<h3>מרכיבים עיקריים${x.ad?' במתכון הרגיל':''}</h3><p>${esc(d.ing.join(', '))}</p>${d.tip?`<h3>❄️ טיפ להקפאה</h3><p>${esc(d.tip)}</p>`:''}${r?'<a class="go" id="go" href="/cook.html?r=shakshuka">מתחילים לבשל</a>':'<h3>המתכון בהכנה</h3><p>הוא עוד לא נכתב ולא הוקלט.</p>'}<p class="foot">בקול: "סגור"${r?' או "מתחילים"':', או מספר של מנה אחרת'}</p></div>`;$('o').hidden=false;$('o').scrollTop=0;$('cl').onclick=close;$('cl').focus({preventScroll:true})}
function close(){open=null;$('o').hidden=true}
function heard(t){const p=parse(t,st,!!open);const l=document.createElement('div');l.textContent=t+(p?' ✓':' (לא הובן)');$('log').prepend(l);
 if(!p){say('שמעתי: "'+t+'". לא הבנתי, אפשר לנסות במילים אחרות.');return}
 say('שמעתי: "'+t+'"');
 if(p.a==='set'){st=p.st;close();draw();scrollTo({top:0});if(p.cert)say('שמעתי: "'+t+'". הסינון עוזר לבחור, והוא לא תעודת כשרות או חלאל.')}
 else if(p.a==='all'){st=blank();close();draw()}
 else if(p.a==='open'){const x=cur[p.n-1];x?show(x):say('יש ברשימה רק '+cur.length+' מנות.')}
 else if(p.a==='dish'){show(cur.find(x=>x.d.id===p.id)||{d:D.find(d=>d.id===p.id),ad:''});if(!cur.some(x=>x.d.id===p.id))$('o').querySelector('h2').insertAdjacentHTML('afterend','<p class="ad" style="color:#8A2E0C">שימו לב: המנה הזאת לא מתאימה לסינון שבחרתם.</p>')}
 else if(p.a==='close')close();else if(p.a==='start'){const g=$('go');g?location.href=g.href:say('המתכון הזה עוד לא מוכן.')}
 else scrollBy({top:(p.a==='down'?1:-1)*innerHeight*.75,behavior:'smooth'})}
window.LCHEARD=heard;
$('ex').innerHTML=['תראה לי מנות צמחוניות','מנות שלא מערבות בשר וחלב','משהו צמחוני לילדים','מה אפשר להקפיא?','בלי חצילים','מספר שתיים'].map(t=>`<button type="button">${t}</button>`).join('');
$('ex').querySelectorAll('button').forEach(b=>b.onclick=()=>heard(b.textContent));
$('fm').onsubmit=e=>{e.preventDefault();const v=$('q').value.trim();$('q').value='';if(v)heard(v)};
draw();
// ---- continuous on-device listening: same engine as the cooking page ----
const GEN={decoder_input_ids:[1],max_new_tokens:64};let pipe=null,stream=null,ctx=null,on=false,queue=[],busy=false;
async function model(){const T=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');const fl={};
 const progress_callback=p=>{if(p.status==='progress'&&p.total){fl[p.file]=[p.loaded,p.total];let a=0,b=0;for(const k in fl){a+=fl[k][0];b+=fl[k][1]}if(b>5e6)say('מוריד את מנוע ההקשבה, רק בפעם הראשונה: '+Math.round(a/1e6)+' מתוך '+Math.round(b/1e6)+' מגה')}};
 const tries=navigator.gpu?[['webgpu','fp16']]:[];tries.push(['wasm','fp16'],['wasm','fp32']);
 for(const [device,enc] of tries){try{const p=await T.pipeline('automatic-speech-recognition','itayinbar/Ozen-v1',{device,dtype:{encoder_model:enc,decoder_model_merged:'fp32'},progress_callback});await p(new Float32Array(16000),GEN);return p}catch(e){console.log('model',device,enc,e)}}
 throw new Error('no_model')}
async function work(){if(busy||!queue.length)return;busy=true;try{const r=await pipe(queue.shift(),GEN);const t=String(r&&r.text||'').replace(/[.,!?:;"״]/g,' ').replace(/\s+/g,' ').trim();if(t&&on)heard(t)}catch(e){console.log(e)}busy=false;work()}
async function mic(){stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});
 ctx=new (window.AudioContext||window.webkitAudioContext)({sampleRate:16000});await ctx.resume();const s=ctx.createMediaStreamSource(stream),p=ctx.createScriptProcessor(2048,1,1),m=ctx.createGain();m.gain.value=0;s.connect(p);p.connect(m);m.connect(ctx.destination);
 const sr=ctx.sampleRate,F=2048/sr;let noise=.004,sp=false,hot=0,quiet=0,buf=[],pre=[];
 p.onaudioprocess=e=>{if(!on)return;const d=new Float32Array(e.inputBuffer.getChannelData(0));let q=0;for(const v of d)q+=v*v;const rms=Math.sqrt(q/d.length),th=Math.max(.012,noise*3.5);
  if(!sp){if(rms<th)noise=noise*.95+rms*.05;pre.push(d);if(pre.length>3)pre.shift();hot=rms>th?hot+1:0;if(hot>=2){sp=true;quiet=0;buf=pre;pre=[]}return}
  buf.push(d);quiet=rms<th?quiet+1:0;const len=buf.length*F;if(quiet*F<.7&&len<10)return;sp=false;hot=0;
  if(len-quiet*F>=.25){const L=buf.reduce((a,b)=>a+b.length,0);let a=new Float32Array(L),o=0;for(const b of buf){a.set(b,o);o+=b.length}
   if(sr!==16000){const n=Math.round(L*16000/sr),r=new Float32Array(n);for(let k=0;k<n;k++)r[k]=a[Math.min(L-1,Math.round(k*sr/16000))];a=r}queue.push(a);work()}buf=[]}}
function stop(){on=false;queue=[];if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;if(ctx)ctx.close().catch(()=>{});ctx=null;$('mic').className='';$('mic').textContent='🎙 מתחילים להקשיב'}
$('mic').onclick=async()=>{if(on){stop();say('ההקשבה נעצרה.');return}const b=$('mic');b.disabled=true;b.textContent='רגע, מתכוננים…';
 try{if(!navigator.mediaDevices)throw {name:'NoMic'};if(!stream)await mic();if(!pipe){say('טוען את מנוע ההקשבה…');pipe=await model()}on=true;b.className='live';b.textContent='● מקשיב. הקשה עוצרת';say('מקשיב. מה בא לכם לבשל?');try{await navigator.wakeLock.request('screen')}catch(e){}}
 catch(e){stop();say(e&&e.name==='NotAllowedError'?'המיקרופון לא אושר. אפשר להקיש על הדוגמאות או לכתוב.':'ההקשבה לא נטענה. אפשר להקיש על הדוגמאות או לכתוב.')}b.disabled=false};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&on){stop();say('ההקשבה נעצרה כשעזבתם את הדף.')}});
