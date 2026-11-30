const $ = id => document.getElementById(id);
const icons = {download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',pencil:'m4 16-1 5 5-1L20 8l-4-4ZM14 6l4 4',arrow:'M4 12h15m-6-6 6 6-6 6',spark:'m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z',shuffle:'M3 6h3c5 0 6 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 3-2 4-4m3-5c2-3 3-3 5-3h3m-4-4 4 4-4 4',link:'m9 15 6-6m-5 6-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 5-1m2 3 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-5 1'};
document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML='<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[el.dataset.icon]+'"/></svg>';});
let room, timer, promptIndex=0, pending, base;
let pen=localStorage.getItem('yesand.pen')||'Guest writer';
const draftKey=()=> 'yesand.draft.'+room.id;
const recent=()=>JSON.parse(localStorage.getItem('yesand.rooms')||'[]');
function notice(s){$('notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',4800);}
function node(tag,cls,value){const el=document.createElement(tag);el.className=cls;el.textContent=value;return el;}
function initials(s){return s.split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase();}
function identity(){ $('byline').textContent=pen;$('profile').textContent=pen==='Guest writer'?'Y':initials(pen); }
async function api(url,data){const r=await fetch('/api/rooms'+url,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'});const out=await r.json();if(!r.ok)throw Object.assign(new Error(out.error),{status:r.status});return out;}
function render(next){
  if(room?.id===next.id && next.turns.length < room.turns.length)return;
  room=next;$('title').textContent=room.title;document.title=room.title+' — Yes, and…';$('genre').textContent=room.genre;$('count').textContent=room.turns.length+' paragraph'+(room.turns.length===1?'':'s');
  const isOpening = room.turns.length === 0;
  $('paragraphLabel').textContent = isOpening ? 'Opening paragraph' : 'Paragraph ' + (room.turns.length + 1);
  $('draft').placeholder = isOpening ? 'Write the opening paragraph…' : 'Continue the story…';
  $('export').disabled = isOpening;
  const colors=[['#e1e8dc','#445744'],['#efddcf','#764936'],['#dce5ed','#41556c']];
  const authors=[...new Set(room.turns.map(t=>t.author))];
  $('turns').replaceChildren(...room.turns.map((t,i)=>{
    const turn=node('article','turn',''),head=node('div','author',''),av=node('span','avatar',initials(t.author)),info=node('div','','');
    const [bg,fg]=colors[authors.indexOf(t.author)%colors.length];av.style.background=bg;av.style.color=fg;
    info.append(node('strong','',t.author),node('div','turnno','Turn '+String(i+1).padStart(2,'0')+(i===0?' · Opening paragraph':'')));head.append(av,info);turn.append(head,node('p','',t.text));return turn;
  }));
}
function enter(next){pending=null;render(next);history.replaceState({},'', '?room='+room.id);localStorage.setItem('yesand.rooms',JSON.stringify([{id:room.id,title:room.title},...recent().filter(r=>r.id!==room.id)].slice(0,60)));$('draft').value=localStorage.getItem(draftKey())||'';$('chars').textContent=$('draft').value.length;base=(room.turns.at(-1)?.id ?? null);}
function modal(title){if($('modal').open)$('modal').close();$('dialogtitle').textContent=title;$('dialogbody').replaceChildren();$('modal').showModal();return $('dialogbody');}
$('close').onclick=()=>$('modal').close();
function input(form,label,tag,name,max,value=''){const wrap=node('label','',label),el=document.createElement(tag);el.name=name;el.required=true;el.maxLength=max;el.value=value;wrap.append(el);form.append(wrap);return el;}
function action(label,fn){const b=node('button','primary',label);if(fn){b.type='button';b.onclick=fn;}return b;}
function editPen(){const box=modal('Your pen name'),f=node('form','dialogform',''),el=input(f,'Name shown on your turns','input','name',40,pen);f.append(action('Save name'));box.append(f);el.focus();el.select();f.onsubmit=e=>{e.preventDefault();if(!el.value.trim())return;pen=el.value.trim();localStorage.setItem('yesand.pen',pen);identity();$('modal').close();};}
$('byline').onclick=$('profile').onclick=editPen;
function newStory(){
  const box=modal('Start a story'),f=node('form','dialogform','');
  input(f,'Story title','input','title',90);input(f,'Genre','input','genre',40,'Fiction');
  const submit=action('Create writing room');f.append(submit);box.append(f);
  f.onsubmit=async e=>{e.preventDefault();submit.disabled=true;try{enter(await api('',{...Object.fromEntries(new FormData(f)),author:pen}));$('modal').close();}catch(err){notice(err.message);}finally{submit.disabled=false;}};
}
$('stories').onclick=()=>{const box=modal('My stories'),list=node('div','rooms','');recent().forEach(r=>{const b=node('button','roomlink',r.title);b.onclick=()=>location.assign('?room='+r.id);list.append(b);});box.append(list,action('Start a new story',newStory));};
$('current').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
$('draft').oninput=()=>{if(!room)return;if(!$('draft').value||!localStorage.getItem(draftKey()))base=(room.turns.at(-1)?.id ?? null);localStorage.setItem(draftKey(),$('draft').value);$('chars').textContent=$('draft').value.length;pending=null;};
async function refresh(){if(!room)return;const id=room.id;const next=await api('/'+id);if(room.id===id && next.turns.length>room.turns.length){render(next);if(!$('draft').value)base=next.turns.at(-1).id;}}
$('write').onsubmit=async e=>{
  e.preventDefault();const text=$('draft').value.trim();if(!room||!text)return;
  const id=room.id;pending=pending||{id:Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),after:base,text,author:pen};
  $('add').disabled=true;$('draft').readOnly=true;
  try{const next=await api('/'+id+'/turns',pending);localStorage.removeItem('yesand.draft.'+id);if(room.id===id){render(next);$('draft').value='';$('chars').textContent='0';base=(room.turns.at(-1)?.id ?? null);}pending=null;notice('Paragraph saved. Ready for the next writer.');}
  catch(err){if(err.status===409){await refresh();base=(room.turns.at(-1)?.id ?? null);pending=null;}notice(err.message);}
  finally{$('add').disabled=false;$('draft').readOnly=false;}
};
const hints=[$('hint').textContent,'What small promise could become difficult to keep?','Let an object from the previous turn change hands.','What sound interrupts the scene?','Give the last line a second meaning.','What would your character risk to keep this secret?'];
$('shuffle').onclick=()=>{$('hint').textContent=hints[++promptIndex%hints.length];};
$('invite').onclick=()=>{if(!room)return;const box=modal('Invite a writer');box.append(node('p','dialogcopy','Anyone who can reach this room link can read the story and add a turn.'));const link=document.createElement('input');link.value=location.href;link.readOnly=true;link.setAttribute('aria-label','Room link');box.append(link,action('Copy room link',async()=>{try{await navigator.clipboard.writeText(link.value);notice('Room link copied.');$('modal').close();}catch{link.select();notice('Select and copy the room link.');}}));};
$('export').onclick=()=>{if(!room)return;const text=room.title+'\n\n'+room.turns.map((t,i)=>'Turn '+(i+1)+' · '+t.author+'\n'+t.text).join('\n\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download=room.title.replace(/[^\p{L}\p{N} -]/gu,'')+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
async function start(){identity();try{const id=new URLSearchParams(location.search).get('room')||recent()[0]?.id;enter(id?await api('/'+encodeURIComponent(id)):await api('',{}));setInterval(()=>refresh().catch(()=>{}),2500);}catch(err){const box=modal('Room unavailable');box.append(node('p','dialogcopy',err.message),action('Start a new story',newStory));}}
start();

