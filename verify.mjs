import assert from 'node:assert/strict'
import {serveShop,hash,secret} from './server/shop.mjs'
import {localDB} from './server/sqlite.mjs'
const adminKey=secret(),buyerKey=secret()
const env={DB:localDB(),FORM_ADMIN_HASH:await hash(adminKey),FORM_CLIENTE_HASH:await hash(buyerKey)}
let checks=0
async function call(op,data={},status=200,who='a'){
 const r=await serveShop(new Request('https://local.test/api/shop',{method:'POST',headers:{'X-Form':'01','Content-Type':'application/json'},body:JSON.stringify({op,...data})}),env,who)
 const out=await r.json()
 assert.equal(r.status,status,op+': '+(out.error||r.status))
 checks++
 return out
}
const login=async(username,password)=>(await call('login',{username,password})).token
await call('data',{},401)
await call('login',{username:'admin',password:'admin-local'},403)
const admin={token:await login('admin',adminKey)},buyer={token:await login('cliente',buyerKey)}
await call('data',admin,401,'different')
await call('invite',{...buyer,username:'f@test.invalid'},403)
await call('settings',buyer,403)
await call('variant',buyer,403)
const data=await call('data',buyer)
assert.equal(Object.keys(data.variants).length,74)
assert.equal(data.admin,false)
const user='nuevo@example.invalid'
const invite=await call('invite',{...admin,username:user})
const other={token:await login(user,invite.key)}
const bagOne={cart:[{sku:'0-1-4',q:2}],favorites:[1,3],revision:0}
const bagTwo={cart:[{sku:'4-0-0',q:1}],favorites:[4],revision:0}
await call('profile',{...other,name:'Socio dos',email:user,phone:'988000000',district:'Distrito',address:'Dirección secundaria'})
await call('shelf',{...buyer,...bagOne})
await call('shelf',{...other,...bagTwo})
await call('shelf',{...buyer,...bagTwo},409)
await call('shelf',{...buyer,...bagTwo,username:user},403)
await call('shelf',{...admin,...bagTwo},403)
await call('shelf',{...buyer,...bagOne,revision:1,cart:[{sku:'0-1-4',q:200}]},400)
await call('shelf',{...buyer,...bagOne,revision:1,favorites:[9]},400)
await call('shelf',{...buyer,...bagOne,revision:1,cart:[{sku:'99-4-4',q:3}]},400)
const buyer2={token:await login('cliente',buyerKey)}
const privateBuyer=await call('data',buyer2)
assert.deepEqual(privateBuyer.shelf,{...bagOne,revision:1})
assert.equal(privateBuyer.clients.length,0)
assert.deepEqual((await call('data',other)).shelf,{...bagTwo,revision:1})
const allClients=(await call('data',admin)).clients
assert.equal(allClients.length,2)
assert.equal(allClients.find(c=>c.username===user).profile.name,'Socio dos')
assert.deepEqual(allClients.find(c=>c.username===user).shelf.cart,bagTwo.cart)
assert.deepEqual(allClients.find(c=>c.username==='cliente').shelf.favorites,[1,3])
assert.equal('pass' in allClients[0],false)
assert.equal(privateBuyer.profile.address,undefined)
await call('message',{...buyer,body:'Me interesa la casaca',contact:'f@test.invalid'})
const info=await call('data',admin)
await call('reply',{...admin,id:info.messages[0].id,reply:'Respuesta privada'})
assert.equal((await call('data',buyer)).messages[0].reply,'Respuesta privada')
assert.equal((await call('data',other)).messages.length,0)
let v=data.variants['0-1-4']
await call('variant',{...admin,before:v,variant:{...v,price:44000,stock:2,width:68}})
const contact={name:'Comprador local',phone:'999000000',email:user,district:'Lima',address:'Calle Central 123'}
const order={...buyer,id:'0011223344556677',live:false,lines:[{sku:v.sku,price:44000,q:2}],delivery:'delivery',method:'yape',total:89200,contact}
await call('purchase',{...order,total:1},409)
await call('purchase',{...order,lines:[{...order.lines[0],q:-1}]},400)
await call('purchase',{...order,revision:0},409)
await call('purchase',{...order,revision:1})
await call('purchase',{...order,revision:1})
assert.deepEqual((await call('data',buyer2)).shelf,{cart:[],favorites:[1,3],revision:2})
assert.deepEqual((await call('data',other)).shelf.cart,bagTwo.cart)
const another={...other,id:'ABCD123414145500',live:false,lines:[{sku:'4-0-0',price:data.variants['4-0-0'].price,q:1}],revision:1,method:'bank',delivery:'pickup',total:data.variants['4-0-0'].price,contact:{...contact,name:'Socio dos'}}
await call('purchase',another)
const ordersAdmin=await call('data',admin)
assert.equal(ordersAdmin.orders.length,2)
assert.equal(ordersAdmin.orders.find(x=>x.id===another.id).username,user)
assert.equal((await call('data',other)).profile.address,'Dirección secundaria')
assert.equal((await call('data',buyer)).orders.length,1)
await call('status',{...buyer,id:another.id,status:5},403)
await call('purchase',{...order,id:'0011223344556678'},409)
assert.deepEqual((await call('data',other)).orders.map(x=>x.id),[another.id])
await call('operation',{...other,id:order.id,code:'FALSA'},403)
await call('operation',{...buyer,id:order.id,code:'F01-001122'})
await call('status',{...buyer,id:order.id,status:2},403)
for(let status of [2,3,4])await call('status',{...admin,id:order.id,status})
await call('status',{...admin,id:order.id,status:5},403)
assert.equal((await call('data',admin)).orders.find(x=>x.id===order.id).status,4)
assert.equal((await call('data',buyer)).variants[v.sku].stock,0)
v=data.variants['5-0-0']
const second={...order,id:'1234567890ABCDEF',method:'bank',delivery:'pickup',lines:[{sku:v.sku,q:2,price:v.price}],total:v.price*2}
await call('purchase',second)
await call('status',{...buyer,id:second.id,status:5})
assert.equal((await call('data',buyer)).variants[v.sku].stock,v.stock)
await call('settings',{...admin,...info.store,live:true},400)
await call('settings',{...admin,...info.store,live:true,bank:'Banco local',holder:'FORM',wa:'999000000',policy:'Condiciones',legal:'Tienda',email:user})
assert.equal((await call('data',admin)).variants['0-1-4'].stock,2)
await call('purchase',{...second,id:'1234567890ABCDE1'},409)
const live={...order,id:'0000AAAABBBBCCCC',live:true,method:'bank'}
await call('purchase',live)
await call('operation',{...buyer,id:live.id,code:'ABC0101'})
await call('status',{...admin,id:live.id,status:2})
const placed=(await call('data',buyer)).orders.find(o=>o.id===live.id)
assert.equal(placed.notification,'Sin autorización')
assert.equal(placed.sandbox,0)
assert.equal(placed.status,2)
await call('client',{...admin,username:user,active:false})
await call('data',other,401)
await call('logout',buyer)
await call('data',buyer,401)
env.DB.close()
console.log(checks+' solicitudes verificadas en SQLite en memoria.')
