/** Kilizu, Linden Street. Start with `node start.mjs`, then edit city.js. */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('.',import.meta.url));
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',glb:'model/gltf-binary'};
let lastLog='';
const server=createServer(async (req,res)=>{
  const base='http://127.0.0.1:'+server.address().port;
  if(req.headers.host!=='127.0.0.1:'+server.address().port || req.headers.origin && req.headers.origin!==base){
    res.writeHead(403).end();return;
  }
  const url=new URL(req.url,base);
  if(url.pathname==='/result' && req.method==='POST'){
    const xs=(url.searchParams.get('x')||'').split(',').filter(x=>x!=='').map(Number);
    if(xs.length<=30&&xs.every(Number.isFinite)){
      const message=xs.map((x,i)=>'House '+(i+1)+'   x = '+x+' m').join('\n');
      if(message!==lastLog)console.log('\n'+(message||'The street is empty.'));
      lastLog=message;
    }
    res.writeHead(204).end();return;
  }
  const p=url.pathname==='/'?'index.html':url.pathname.slice(1);
  if(req.method!=='GET'||!(/^(?:city\.js|index\.html|street\.js|measure\.js|weather\.js|distance\.js|assets\/[a-z]+\.glb|vendor\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+(?:\.[a-z]+)*\.js)$/.test(p))){
    res.writeHead(404).end();return;
  }
  try{
    const bytes=await readFile(join(root,p));
    res.writeHead(200,{'Content-Type':types[p.split('.').pop()],'Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin'});
    res.end(bytes);
  }catch{res.writeHead(404).end()}
});
server.on('error',e=>{
  if(e.code==='EADDRINUSE')server.listen(0,'127.0.0.1');
  else throw e;
});
server.listen(5173,'127.0.0.1',()=>{
  console.log('Open http://127.0.0.1:'+server.address().port+'/');
  console.log('Save city.js to update your street. Press Control+C here to stop.');
});
