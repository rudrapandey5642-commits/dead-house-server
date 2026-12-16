// Small room-code matchmaking service for DEAD HOUSE.
// Node.js 18+; no third-party packages required.
// For production, use a persistent database, HTTPS, rate limits and authentication.
const http = require('node:http');
const crypto = require('node:crypto');
const rooms = new Map();
const PORT = process.env.PORT || 8080;
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function code() { let s=''; for(let i=0;i<6;i++) s += alphabet[crypto.randomInt(alphabet.length)]; return s; }
function send(res, status, data) { res.writeHead(status, {'content-type':'application/json','access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type'}); res.end(JSON.stringify(data)); }
function publicRoom(r) { return {code:r.code, leader_id:r.leader_id, max_players:r.max_players, difficulty:r.difficulty, started:r.started, players:r.players.map(p=>({id:p.id,name:p.name}))}; }
const server = http.createServer((req,res) => {
  if(req.method==='OPTIONS') return send(res,204,{});
  const url = new URL(req.url, `http://${req.headers.host}`);
  let raw=''; req.on('data',c=>raw+=c); req.on('end',()=>{
    let data={}; try { data = raw ? JSON.parse(raw) : {}; } catch { return send(res,400,{error:'Invalid JSON'}); }
    if(req.method==='GET' && url.pathname==='/health') return send(res,200,{ok:true});
    if(req.method==='POST' && url.pathname==='/api/rooms') {
      const id=String(data.player_id||''); const name=String(data.name||'Player').slice(0,20); const max=Number(data.max_players||4); const diff=String(data.difficulty||'Normal');
      if(!id || ![1,2,3,4].includes(max) || !['Easy','Normal','Hard','Extreme'].includes(diff)) return send(res,400,{error:'Invalid party settings'});
      let c; do { c=code(); } while(rooms.has(c));
      const r={code:c,leader_id:id,max_players:max,difficulty:diff,started:false,created:Date.now(),players:[{id,name}]}; rooms.set(c,r);
      return send(res,201,{room:publicRoom(r)});
    }
    if(req.method==='POST' && url.pathname==='/api/rooms/join') {
      const c=String(data.code||'').toUpperCase(); const r=rooms.get(c); const id=String(data.player_id||'');
      if(!r) return send(res,404,{error:'Room code not found'});
      if(r.started) return send(res,409,{error:'This game has already started'});
      if(!id) return send(res,400,{error:'Player ID is required'});
      if(r.players.some(p=>p.id===id)) return send(res,200,{room:publicRoom(r)});
      if(r.players.length>=r.max_players) return send(res,409,{error:'This party is full'});
      r.players.push({id,name:String(data.name||'Player').slice(0,20)});
      return send(res,200,{room:publicRoom(r)});
    }
    const match=url.pathname.match(/^\/api\/rooms\/([A-Z0-9]+)$/);
    if(req.method==='GET' && match) {
      const r=rooms.get(match[1]); if(!r) return send(res,404,{error:'Room code not found'});
      return send(res,200,{room:publicRoom(r)});
    }
    if(req.method==='POST' && url.pathname==='/api/rooms/start') {
      const r=rooms.get(String(data.code||'').toUpperCase()); if(!r) return send(res,404,{error:'Room code not found'});
      if(String(data.player_id||'')!==r.leader_id) return send(res,403,{error:'Only the party leader can start'});
      r.started=true; return send(res,200,{room:publicRoom(r)});
    }
    return send(res,404,{error:'Not found'});
  });
});
server.listen(PORT,()=>console.log(`DEAD HOUSE lobby server listening on ${PORT}`));
