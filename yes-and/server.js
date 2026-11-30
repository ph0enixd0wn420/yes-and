const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID, createHash } = require('node:crypto');
const db = path.join(__dirname, '.rooms.json');
let rooms = fs.existsSync(db) ? JSON.parse(fs.readFileSync(db,'utf8')) : {};
const files = {'/':'index.html','/app.js':'app.js','/art.js':'art.js','/style.css':'style.css'};
const mime = {html:'text/html',js:'text/javascript',css:'text/css'};
function fail(status, message) { throw Object.assign(new Error(message), {status}); }
function field(value, limit) {
  if(typeof value !== 'string' || !value.trim() || value.trim().length > limit) fail(400,'Please check the length of your entry.');
  return value.trim();
}
function save(room) {
  const next = {...rooms,[room.id]:room};
  fs.writeFileSync(path.join(__dirname,'.rooms.tmp'),JSON.stringify(next));
  fs.renameSync(path.join(__dirname,'.rooms.tmp'),db);
  rooms = next;
}
// Earlier versions inserted the same two sample turns in automatically created rooms.
// Match both authors and both paragraphs before removing only that generated prefix.
for (const room of Object.values(rooms)) {
  if (room.title !== 'The Last Lighthouse' || room.turns.length < 2) continue;
  const prefix = room.turns.slice(0, 2).map(turn => [turn.author, turn.text]);
  const fingerprint = createHash('sha256').update(JSON.stringify(prefix)).digest('hex');
  if (fingerprint === '6091f872b2f617d24bc7b7749749a9e70a1b1c9c65cf85bfe26c51bd980df28a') {
    save({...room, title: 'Untitled story', genre: 'Fiction', turns: room.turns.slice(2)});
  }
}
async function body(req) {
  let chunks = [], bytes = 0;
  for await (const chunk of req) { bytes += chunk.length; if(bytes > 24000) fail(413,'Entry too long.'); chunks.push(chunk); }
  try { return JSON.parse(Buffer.concat(chunks).toString()) || {}; } catch { fail(400,'Invalid entry.'); }
}
const server = http.createServer(async (req,res) => {
  function send(status,obj) { res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'}); res.end(JSON.stringify(obj)); }
  try {
    const url = new URL(req.url,'http://localhost').pathname;
    if(req.method === 'GET' && Object.hasOwn(files,url)) {
      const f = files[url]; res.writeHead(200,{'Content-Type':mime[f.split('.').pop()]+'; charset=utf-8'}); return res.end(fs.readFileSync(path.join(__dirname,'public',f)));
    }
    if(req.method === 'POST' && url === '/api/rooms') {
      const data = await body(req);
      const room = {id:randomUUID(),title:field(data.title ?? 'Untitled story',90),genre:field(data.genre ?? 'Fiction',40),turns:[],created:Date.now()};
      save(room); return send(201,room);
    }
    const match = url.match(/^\/api\/rooms\/([a-f0-9-]+)(\/turns)?$/);
    if(match && rooms[match[1]]) {
      if(req.method === 'GET' && !match[2]) return send(200,rooms[match[1]]);
      if(req.method === 'POST' && match[2]) {
        const data = await body(req), room = rooms[match[1]];
        if(room.turns.some(t=>t.id===data.id)) return send(200,room);
        if(data.after!==(room.turns.at(-1)?.id ?? null)) fail(409,'Another writer added a turn. Read it, then send yours again.');
        const turn = {author:field(data.author,40),text:field(data.text,1500),id:field(data.id,80)};
        const updated = {...room,turns:[...room.turns,turn]}; save(updated); return send(201,updated);
      }
    }
    send(404,{error:'This story room could not be found.'});
  } catch(e) { send(e.status||500,{error:e.status?e.message:'The story could not be saved. Please try again.'}); }
});
server.listen(Number(process.env.PORT || 4173),'0.0.0.0',()=>console.log('Writing room listening on '+server.address().port));

