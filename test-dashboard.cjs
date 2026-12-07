const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const payload=JSON.parse(fs.readFileSync('dist/data/sales.json','utf8'));
const elements={};
const el=id=>elements[id]??=( {value:id==='from'?'2026-01-01':id==='to'?'2026-06-30':'',innerHTML:'',textContent:'',disabled:false,addEventListener(){}} );
const context={document:{getElementById:el},Intl,console,setTimeout,fetch:async()=>({ok:true,json:async()=>payload})};
vm.createContext(context);vm.runInContext(fs.readFileSync('dist/app.js','utf8'),context);
setImmediate(()=>{
 assert.match(el('status').textContent,/2.249 pedidos/);
 el('country').value='Argentina';el('channel').value='Marketplace';vm.runInContext('render()',context);
 const count=payload.rows.filter(r=>r.country==='Argentina'&&r.channel==='Marketplace').length;
 assert.ok(el('status').textContent.startsWith(String(count)+' pedidos'));
 assert.match(el('orders').innerHTML,/Argentina/);
 el('from').value='2026-06-30';el('to').value='2026-01-01';vm.runInContext('render()',context);
 assert.match(el('status').textContent,/Revisá/);assert.equal(el('export').disabled,true);
 el('reset').onclick();assert.match(el('status').textContent,/2.249 pedidos/);
 el('next').onclick();assert.match(el('page-info').textContent,/9–16/);
 console.log('OK: carga, filtros combinados, rango inválido, estado vacío, reset y paginación.');
});
