// Kitchen timer for the cooking page. The count starts only when the cook says so ("תפעיל טיימר").
(()=>{
// joins the page's own voice code as it loads, so cook.js and main.js stay as they are
const F=window.fetch.bind(window),put=(t,a,b)=>{if(t.split(a).length!==2){console.warn('timer patch missed: '+a.slice(0,40));return t}return t.replace(a,()=>b)};
window.fetch=async(u,o)=>{const r=await F(u,o),n=String(u&&u.url||u);
 if(/(^|\/)recipes\/[a-z0-9-]+\.json$/.test(n)){try{window.LCCFG=await r.clone().json()}catch(e){}return r}
 if(!/(^|\/)main\.js$/.test(n)||!r.ok)return r;let t=await r.text();
 t=put(t,'if(act(fresh)){','if((!window.LCREC&&window.LCTIMER.hear(fresh))||act(fresh)){');
 t=put(t,'function stopAudio(){','function stopAudio(){window.LCRUN=runTo>i+1;');
 t=put(t,"checked)){sp=false;hot=0;buf=[];pre=[];return}","checked)){sp=false;hot=0;buf=[];pre=[];return}if(window.LCMUTE){sp=false;hot=0;buf=[];pre=[];return}");
 return new Response(t,{headers:{'Content-Type':'text/javascript'}})};
const PROMPT='https://elevenlabsusercontent.com/database/workspace/450d2c04fed94cdfb340c5a9495778dd/content_generation/xz5FPBQFB2OSs3JQ927s/QtpT6CJMF0xtbgYkZOHa/content.mp3?Expires=1798567200&KeyName=assets-cdn-key-1&Signature=gBi55nH3MM2uiqfneHkqjyMfELk='/* temporary link, valid until 2026-12-29 18:00 UTC: replace with app/timer.mp3 */;
const W={'חצי':.5,'דקה':1,'אחת':1,'שתי':2,'שתים':2,'שנים':2,'שתיים':2,'שניים':2,'שלוש':3,'ארבע':4,'חמש':5,'שש':6,'שבע':7,'שמונה':8,'תשע':9,'עשר':10,'עשרה':10,'עשרים':20,'שלושים':30,'ארבעים':40};
// minutes said in a sentence, 0 when there are none
const mins=s=>{s=String(s||'').replace(/[.,!?:;"״]/g,' ').replace(/\s+/g,' ');
 if(/חצי דקה/.test(s)&&!/ו?דקה וחצי|דקות וחצי/.test(s))return .5;let h=/דקה וחצי|דקות וחצי/.test(s)?.5:0;
 if(/רבע שעה/.test(s))return 15;if(/חצי שעה/.test(s))return 30;
 let m=s.match(/(\d+)\s*(?:דקות|דקה|דק)/);if(m)return +m[1]+h;m=s.match(/(\d+)\s*שניות/);if(m)return m[1]/60;
 m=s.match(/((?:\S+\s+){0,2}\S+)\s+דקות/);if(m){let t=0;for(let w of m[1].split(' ')){const v=W[w]||W[w.replace(/^[ולבה]/,'')];if(v)t+=v}if(t)return t+h}
 if(/(^|\s)[לוב]?שעה(\s|$)/.test(s))return 60;return /(^|\s)[לוב]?דקה(\s|$)/.test(s)?1+h:0};
const TW=/(^|\s)[הולב]*(טיימר|טימר|טיימרים|תיימר|טיימה|טיימ|timer)(\s|$)/i;
let list=[],id=0,cur=-1,at=-1,ac=null,pr=null,ringT=null;
const items=()=>(window.LCCFG&&window.LCCFG.items)||[];
// time of a step: written in the recipe file, otherwise read from the step's own words
const stepOf=k=>{const c=window.LCCFG||{},t=c.timers&&c.timers[k];if(t)return t;const it=items()[k];if(!it||it[0]!==2)return null;
 const m=it[1].match(/(\d+)(?:\s*(?:עד|-|–)\s*(\d+))?\s*(?:דקות|דקה)/);if(!m)return null;const u=it[1].match(/עד (ש[^.,]+)/);return {min:+m[1],max:m[2]?+m[2]:0,name:'השלב הזה',done:u?'בודקים: עד '+u[1]:''}};
const $=i=>document.getElementById(i),say=t=>setTimeout(()=>{const h=$('heard');if(h)h.textContent=t},30);
const lab=m=>m===.5?'חצי דקה':m<1?Math.round(m*60)+' שניות':m===1?'דקה':m===2?'שתי דקות':(m%1?String(m).replace('.5',' וחצי'):m)+' דקות';
const clock=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const mute=(on)=>{window.LCMUTE=on};
const beep=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();mute(true);[0,.22,.44].forEach(d=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+d;o.frequency.value=988;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.2)});setTimeout(()=>{if(!pr)mute(false)},850)}catch(e){mute(false)}};
const ringing=()=>list.filter(t=>t.rang);
const ring=()=>{clearInterval(ringT);let n=0;beep();ringT=setInterval(()=>{if(!ringing().length||++n>12){clearInterval(ringT);ringT=null;return}beep()},3500);try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}};
const start=(m,s)=>{list=list.filter(t=>!t.rang);const nm=s?s.name:lab(m),old=s&&list.find(t=>t.k===at);if(old)list=list.filter(t=>t!==old);
 list.push({id:++id,k:s?at:-1,name:nm,end:Date.now()+m*60000,done:s&&s.done||'',max:s&&s.max||0,rang:false});say('הטיימר התחיל: '+nm+(s?', '+lab(m):''));draw();return true};
const drop=t=>{list=list.filter(x=>x!==t);if(!ringing().length){clearInterval(ringT);ringT=null}draw()};
const soon=()=>[...list].sort((a,b)=>a.end-b.end)[0];
const byName=s=>list.find(t=>t.name.split(' ').some(w=>w.length>2&&s.includes(w.replace(/^ה/,''))))||null;
function hear(s){s=String(s||'').trim();const tw=TW.test(s),n=s.split(/\s+/).length;if(n>12)return false;
 if(ringing().length&&/עצור|מספיק|בסדר|אוקיי|שמעתי|תודה|די(\s|$)|כן/.test(s)&&n<=4){ringing().forEach(drop);say('הטיימר נעצר.');return true}
 if(tw&&/עצור|בטל|תכבה|כבה|להפסיק|תפסיק|מחק|תוריד/.test(s)){const t=byName(s)||ringing()[0]||soon();if(t){drop(t);say('הטיימר נעצר: '+t.name)}else say('אין טיימר פועל.');return true}
 if(/כמה( עוד)?( זמן)? (נשאר|נותר)|כמה זמן עוד/.test(s)){if(!list.length){if(!tw)return false;say('אין טיימר פועל.');return true}say(list.map(t=>t.name+': '+(t.rang?'הזמן עבר':'נשארו '+clock(t.end-Date.now()))).join(' · '));return true}
 const add=/(^|\s)(עוד|תוסיף|הוסף|להוסיף|תוסיפי)(\s|$)/.test(s)&&/דק|שני/.test(s);
 if(add&&list.length&&n<=6){const m=mins(s)||1,t=byName(s)||ringing()[0]||soon();t.end=(t.rang?Date.now():t.end)+m*60000;t.rang=false;if(!ringing().length)clearInterval(ringT);say(t.name+': הוספתי '+lab(m));draw();return true}
 if(!tw)return false;
 const m=mins(s);if(!m&&/^(מה|איך|למה|מתי)(\s|$)/.test(s))return false;at=stepOf(cur)?cur:cur-1;const st=stepOf(at);if(m)return start(m,null);if(st)return start(st.min,st);
 say('לכמה זמן? אמרו, למשל: "טיימר שתי דקות".');return true}
// ---- screen ----
const css=document.createElement('style');css.textContent='#lctm{position:sticky;top:6px;z-index:12;display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}#lctm:empty{display:none}.lct{flex:1 1 240px;display:flex;align-items:center;gap:10px;background:#fff;border:2px solid #C64012;border-radius:18px;padding:8px 12px;box-shadow:0 6px 18px rgba(43,33,28,.18)}.lct b{font-size:30px;font-weight:800;color:#C64012;font-variant-numeric:tabular-nums;direction:ltr}.lct span{flex:1;font-size:16px;font-weight:600;line-height:1.35}.lct small{display:block;font-weight:400;color:#6E625B;font-size:14px}.lct button{min-height:44px!important;padding:6px 12px}.lct.rang{background:#C64012;color:#fff;animation:lctp 1s ease-in-out infinite}.lct.rang b,.lct.rang small{color:#fff}@keyframes lctp{50%{box-shadow:0 0 0 7px rgba(198,64,18,.28)}}@media (prefers-reduced-motion:reduce){.lct.rang{animation:none}}#lctgo{margin-top:12px;width:100%;background:#FDE7D9!important;color:#8A2E0C!important;font-weight:700}';document.head.appendChild(css);
function draw(){let b=$('lctm');if(!b){const c=document.querySelector('.cols');if(!c)return;b=document.createElement('div');b.id='lctm';b.setAttribute('role','timer');c.parentNode.insertBefore(b,c)}b.textContent='';
 list.forEach(t=>{const d=document.createElement('div');d.className='lct'+(t.rang?' rang':'');const c=document.createElement('b');c.textContent=clock(t.end-Date.now());c.dataset.t=t.id;const s=document.createElement('span');s.textContent=t.rang?t.name+': הזמן עבר':t.name;
  const sub=t.rang?t.done:(t.max?'בודקים, ואם צריך ממשיכים עד '+t.max+' דקות':'');if(sub){const m=document.createElement('small');m.textContent=sub;s.appendChild(m)}
  const p=document.createElement('button');p.type='button';p.textContent='+ דקה';p.onclick=()=>{t.end=(t.rang?Date.now():t.end)+60000;t.rang=false;draw()};const x=document.createElement('button');x.type='button';x.textContent=t.rang?'בסדר':'✕';x.setAttribute('aria-label','לעצור את הטיימר: '+t.name);x.onclick=()=>drop(t);d.append(c,s,p,x);b.appendChild(d)})}
function btn(){const c=document.querySelector('.cols .card'),tx=$('text');if(!c||!tx)return;let b=$('lctgo');if(!b){b=document.createElement('button');b.type='button';b.id='lctgo';($('lcdots')||tx).insertAdjacentElement('afterend',b);b.onclick=()=>{const s=stepOf(cur);if(s){at=cur;start(s.min,s)}}}
 const s=stepOf(cur);b.hidden=!s;if(s)b.textContent='⏱ תפעיל טיימר: '+lab(s.min)}
setInterval(()=>{let hit=false;list.forEach(t=>{if(!t.rang&&Date.now()>=t.end){t.rang=true;hit=true}});if(hit){draw();ring()}else list.forEach(t=>{const e=document.querySelector('[data-t="'+t.id+'"]');if(e)e.textContent=clock(t.end-Date.now())})},250);
// ---- Ben's line at the end of a step that has a time. The microphone is closed while it plays, so he does not start the timer himself ----
const quiet=()=>{if(pr){pr.onended=pr.onerror=null;try{pr.pause()}catch(e){}pr=null;mute(false)}};
const prompt=(k,cont)=>{if(window.LCRUN||!stepOf(k)||list.some(t=>t.k===k&&!t.rang)){cont();return}quiet();const a=new Audio(PROMPT);pr=a;mute(true);let end=false;const fin=()=>{if(end||pr!==a)return;end=true;pr=null;setTimeout(()=>{if(!pr)mute(false)},250);cont()};const no=()=>{say('כשאתם מוכנים, אמרו: "תפעיל טיימר"');fin()};a.onended=fin;a.onerror=no;a.play().catch(no);say('כשאתם מוכנים, אמרו: "תפעיל טיימר"')};
const hook=setInterval(()=>{const o=window.LCAFTER;if(!o||o.__t)return;clearInterval(hook);const w=(k,cont)=>{if(o(k,()=>prompt(k,cont)))return true;if(!stepOf(k))return false;prompt(k,cont);return true};w.__t=1;window.LCAFTER=w},50);
window.addEventListener('lcitem',e=>{quiet();cur=e.detail;btn()});
document.addEventListener('pointerdown',()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}},{once:true});
const hp=setInterval(()=>{const u=document.querySelector('#lchelp ul');if(!u)return;clearInterval(hp);u.insertAdjacentHTML('beforeend','<li><q>תפעיל טיימר</q>, כשיש בשלב זמן, או <q>טיימר שתי דקות</q></li><li><q>כמה נשאר</q>, <q>עוד דקה</q> או <q>עצור טיימר</q></li>')},300);
window.LCTIMER={hear,mins,list:()=>list,stepOf,_end:ms=>{const t=soon();if(t)t.end=Date.now()+ms}};
})();
