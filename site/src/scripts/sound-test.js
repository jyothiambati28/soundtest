// Homepage test: plays two short beeps on one channel and records where you heard them.
const $ = (id) => document.getElementById(id);
const FAULTS = [...document.querySelectorAll('.fr')].map((r) => r.id.slice(3));

function openRow(k, scroll) {
  const r = $('fr-' + k);
  if (!r) return;
  r.classList.add('open');
  r.querySelector('button').setAttribute('aria-expanded', 'true');
  if (scroll) r.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
document.querySelectorAll('.fr>button').forEach((b) => (b.onclick = () => {
  const r = b.parentNode, o = !r.classList.contains('open');
  r.classList.toggle('open', o); b.setAttribute('aria-expanded', String(o));
}));
document.querySelectorAll('[data-open],[data-row]').forEach((a) => (a.onclick = (e) => {
  e.preventDefault(); openRow(a.dataset.open || a.dataset.row, true);
}));

// Links such as /#fr-nosound open that row.
if (location.hash.startsWith('#fr-')) openRow(location.hash.slice(4), true);

let ac,cur=null,heard={},res={L:null,R:null,B:null},faults=new Set(),why={},tm;
const label={L:'left speaker',R:'right speaker',B:'both speakers'},Nm={L:'Left',R:'Right',B:'Both'};
function quiet(){clearTimeout(tm);if(ac){ac.close();ac=null}$('sL').classList.remove('play');$('sR').classList.remove('play');$('chip').classList.remove('live');$('chipT').textContent=cur?'Waiting for your answer':'Not started';}
function play(p){quiet();cur=p;ac=new AudioContext();const v=$('vol').value/100*.4;
 [0,.45].forEach(t=>{const o=ac.createOscillator(),g=ac.createGain(),pn=ac.createStereoPanner();o.frequency.value=880;pn.pan.value=p==='L'?-1:p==='R'?1:0;g.gain.setValueAtTime(0,ac.currentTime+t);g.gain.linearRampToValueAtTime(v,ac.currentTime+t+.02);g.gain.linearRampToValueAtTime(0,ac.currentTime+t+.3);o.connect(g).connect(pn).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.32)});
 if(p!=='R')$('sL').classList.add('play');if(p!=='L')$('sR').classList.add('play');
 $('chip').classList.add('live');$('chipT').textContent='Playing';
 $('msg').innerHTML='Playing the <b>'+label[p]+'</b>. Where did you hear it?';
 document.querySelectorAll('.pick button').forEach(b=>b.classList.toggle('on',b.dataset.p===p));
 $('q').textContent='Where did you hear it?';document.querySelectorAll('.ans button').forEach(b=>b.disabled=false);
 tm=setTimeout(()=>{$('sL').classList.remove('play');$('sR').classList.remove('play');$('chip').classList.remove('live');$('chipT').textContent='Waiting for your answer'},900);}
function markFaults(){const any=Object.values(res).every(x=>x!==null);
 FAULTS.forEach(k=>{const c=$('sc-'+k);c.className='stc';c.textContent='Not tested';if(faults.has(k)){c.className='stc you';c.textContent='Your result'}else if(any&&['silent','swapped','mono','nosound'].includes(k)){c.className='stc none';c.textContent='Not found'}});}
function answer(a){if(!cur)return;const ok=a===cur;res[cur]=ok;heard[cur]=a;delete why[cur];let w='Works';
 if(!ok){if(a==='N'){w='Silent';why[cur]=(cur==='B'?'nosound':'silent')}else if(cur!=='B'&&a!=='B'){w='Swapped';why[cur]=('swapped')}else if(cur!=='B'&&a==='B'){w='Both sides';why[cur]=('mono')}else{w='One side';why[cur]=('silent')}}
 // Read the answers together: silent on every side is no sound, and all sound from one side is a silent side.
 if(heard.L==='N'&&heard.R==='N'){why.L=why.R='nosound'}else ['L','R'].forEach(k=>{if(heard[k]==='N')why[k]='silent'});
 const one=(heard.L==='R'&&heard.R==='R')||(heard.L==='L'&&heard.R==='L');
 ['L','R'].forEach(k=>{if(heard[k]&&heard[k]!=='N'&&heard[k]!=='B'&&heard[k]!==k){why[k]=one?'silent':'swapped';if(k!==cur){$('r'+k).textContent=$('st'+k).textContent=one?'Wrong side':'Swapped'}else w=one?'Wrong side':'Swapped'}});
 faults=new Set(Object.values(why));
 const r=$('r'+cur);r.textContent=w;r.className=ok?'ok':'bad';
 if(cur!=='B'){$('st'+cur).textContent=w;$('st'+cur).className='st '+(ok?'ok':'bad')}
 const done=Object.values(res).filter(x=>x!==null).length;$('cnt').textContent=done+' of 3';
 const next=['L','R','B'].find(k=>res[k]===null),bad=faults.size>0;
 $('res').hidden=!bad&&!!next;$('res').innerHTML=bad?'<b>Something is wrong</b><a href="#fix" id="seeFix">See the fix ↓</a>':next?'<b>Next: '+Nm[next]+'</b>Press it in the test.':'<b>Your speakers work</b>Left, right and both are fine.';
 if(bad)$('seeFix').onclick=e=>{e.preventDefault();openRow([...faults][0],true)};
 $('msg').innerHTML=next?'Now press <b>'+Nm[next]+'</b>.':'All done.';
 markFaults();cur=null;document.querySelectorAll('.ans button').forEach(b=>b.disabled=true);$('q').textContent='Play a sound first, then tell us where you heard it.';document.querySelectorAll('.pick button').forEach(b=>b.classList.remove('on'));quiet();}
document.querySelectorAll('.pick button').forEach(b=>b.onclick=()=>play(b.dataset.p));
document.querySelectorAll('.ans button').forEach(b=>b.onclick=()=>answer(b.dataset.a));
$('reset').onclick=()=>{cur=null;heard={};quiet();res={L:null,R:null,B:null};why={};faults.clear();markFaults();['L','R','B'].forEach(k=>{$('r'+k).textContent='Not tested';$('r'+k).className=''});['L','R'].forEach(k=>{$('st'+k).textContent='Not played';$('st'+k).className='st'});$('cnt').textContent='0 of 3';$('res').hidden=true;$('msg').innerHTML='Start with <b>Left</b>. You\'ll hear two beeps · about 30 s in all.'};
$('vol').oninput=e=>$('vv').textContent=e.target.value+'%';
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest?.('[role=tab]')||$('test').getBoundingClientRect().bottom<80)return;if(e.key==='ArrowLeft')play('L');else if(e.key==='ArrowRight')play('R');else if(e.key===' '&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='SUMMARY'&&e.target.tagName!=='A'){e.preventDefault();play('B')}else if(e.key==='Escape')quiet()});

// Hick's Law: one bright action at a time. Runs after each press and sets what stands out or shows.
const hk = $('hk'), order = ['L', 'R', 'B'];
let played = false;
$('hkFix').onclick = () => openRow([...faults][0], true);
function sync() {
  const asking = cur !== null, next = asking ? '' : order.find((k) => res[k] === null) || '';
  const bad = faults.size > 0, done = !asking && !next;
  Object.entries({ asking, played, 'done-ok': done && !bad, 'done-bad': done && bad }).forEach(([c, on]) => hk.classList.toggle(c, on));
  document.querySelectorAll('.pick button').forEach((b) => b.classList.toggle('go', played && b.dataset.p === next));
  ['L', 'R'].forEach((k) => $('s' + k).classList.toggle('next', played && (next === k || next === 'B')));
  document.querySelector('.more-t p').textContent = done && !bad ? 'Next: pick another test' : 'More tests';
  $('hkFix').disabled = false;
  if (!asking) {
    $('q').textContent = done ? (bad ? 'Something is wrong.' : 'Your speakers work.') : 'Your answer goes here after the beeps.';
    $('chipT').textContent = done ? 'Done' : 'Step ' + (order.indexOf(next) + 1) + ' of 3';
  }
  if ($('res').hidden) { $('res').hidden = false; $('res').innerHTML = '<b>Next: Left</b>Press it in the test.'; }
}
addEventListener('click', (e) => { if (e.target.closest('.pick button')) played = true; if (e.target.closest('#reset')) played = false; sync(); });
addEventListener('keydown', () => { if (cur !== null) played = true; sync(); });
sync();
