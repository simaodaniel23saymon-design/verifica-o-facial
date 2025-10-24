const DB_NAME = 'mbulo-db', STORE = 'videos';
function openDB(){ return new Promise((res,rej)=>{ const r=indexedDB.open(DB_NAME,1); r.onupgradeneeded = ()=> r.result.createObjectStore(STORE,{keyPath:'id',autoIncrement:true}); r.onsuccess = ()=> res(r.result); r.onerror = ()=> rej(r.error); });}
async function saveBlob(file){ const db = await openDB(); return new Promise((res,rej)=>{ const tx = db.transaction(STORE,'readwrite'); const store = tx.objectStore(STORE); const reader = new FileReader(); reader.onload = ()=>{ const data = {name:file.name,type:file.type,size:file.size,ts:Date.now(),blob:reader.result}; store.add(data).onsuccess = ()=> res(true); }; reader.onerror = ()=> rej(reader.error); reader.readAsArrayBuffer(file); });}
async function getLast(){ const db=await openDB(); return new Promise((res,rej)=>{ const tx=db.transaction(STORE,'readonly'); const store=tx.objectStore(STORE); const req=store.openCursor(null,'prev'); req.onsuccess=(e)=>{ const cur=e.target.result; if(cur) res(cur.value); else res(null); }; req.onerror=()=>rej(req.error); });}
const fileInput = document.getElementById('fileInput');
const meta = document.getElementById('meta');
const player = document.getElementById('player');
const status = document.getElementById('status');
const controls = document.getElementById('controls');
const playBtn = document.getElementById('playBtn');
fileInput.addEventListener('change', async (e)=>{ const f = e.target.files[0]; if(!f) return; meta.textContent = `${f.name} — ${(f.size/1024/1024).toFixed(2)} MB`; status.textContent = 'Guardando localmente...'; try{ await saveBlob(f); status.textContent = 'Vídeo guardado localmente ✅'; const last = await getLast(); if(last){ const blob = new Blob([last.blob], {type:last.type}); player.src = URL.createObjectURL(blob); player.style.display = 'block'; controls.style.display = 'block'; } }catch(err){ console.error(err); status.textContent = 'Erro ao guardar localmente'; } });
playBtn.addEventListener('click', ()=>{ if(player.src) player.play(); });
(async ()=>{ const last=await getLast(); if(last){ meta.textContent = `${last.name} — ${(last.size/1024/1024).toFixed(2)} MB (último carregado)`; player.src = URL.createObjectURL(new Blob([last.blob],{type:last.type})); player.style.display='block'; controls.style.display='block'; } })();