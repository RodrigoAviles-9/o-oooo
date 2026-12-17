import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {join,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {serveShop,secret,hash} from './server/shop.mjs'
import {localDB} from './server/sqlite.mjs'
const root=fileURLToPath(new URL('./public/',import.meta.url))
const DB=localDB(fileURLToPath(new URL('./local.sqlite',import.meta.url)))
const env={DB}
for(const username of ['admin','cliente']){
 if(!DB.prepare('SELECT 1 FROM members WHERE username=?').bind(username).first()){
  const key=secret()
  DB.prepare('INSERT INTO members(username,role,pass,created) VALUES(?,?,?,?)').bind(username,username==='admin'?'admin':'client',await hash(key),Date.now()).run()
  console.log('Guarda tu acceso local. Usuario '+username+' / clave '+key)
 }
}
const html='<!doctype html><html lang="es-PE"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/store.css"><title>FORM / 01 · Local</title><div id="app"><div class="loading">FORM / 01</div></div><script src="/store.js"></script></html>'
const origin='http://127.0.0.1:3041'
const mime={'.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg'}
http.createServer(async(req,res)=>{
 try{
 const path=new URL(req.url,origin).pathname
 if(req.headers.host!=='127.0.0.1:3041'||req.headers.origin&&req.headers.origin!==origin){res.writeHead(403).end();return}
 if(path==='/api/shop'&&req.method==='POST'){
  let data=Buffer.alloc(0)
  for await(const chunk of req){data=Buffer.concat([data,chunk]);if(data.length>96000){res.writeHead(413).end();return}}
  const result=await serveShop(new Request(origin+path,{method:'POST',headers:req.headers,body:data}),env,'local-machine')
  res.writeHead(result.status,Object.fromEntries(result.headers));res.end(await result.text());return
 }
 if(path==='/'){res.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end(html);return}
 if(!/^\/(media\/(flux\/)?)?[\w-]+\.[a-z]+$/.test(path)||!mime[extname(path)])throw Error()
 const file=await readFile(join(root,path));res.writeHead(200,{'content-type':mime[extname(path)]});res.end(file)
 }catch{res.writeHead(404).end()}
}).listen(3041,'127.0.0.1',()=>console.log('Abre '+origin+' en tu navegador. Deja esta ventana abierta.'))
