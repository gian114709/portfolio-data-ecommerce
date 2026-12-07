'use strict';
let sales=[], filtered=[], page=0; const size=8;
const $=id=>document.getElementById(id);
const money=cents=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(cents/100);
const number=n=>new Intl.NumberFormat('es-AR').format(n);
const sum=(rows,key)=>rows.reduce((a,r)=>a+r[key],0);
function selectRows(){const country=$('country').value,channel=$('channel').value,from=$('from').value,to=$('to').value;return sales.filter(r=>(!country||r.country===country)&&(!channel||r.channel===channel)&&(!from||r.date>=from)&&(!to||r.date<=to));}
function render(){
 filtered=selectRows();page=0;const ok=filtered.filter(r=>r.status==='Completada'),net=sum(ok,'net_cents'),margin=sum(ok,'contribution_cents');
 $('status').textContent=$('from').value>$('to').value?'Revisá el período: la fecha inicial debe ser anterior a la final.':`${number(filtered.length)} pedidos en selección · ${number(filtered.length-ok.length)} cancelados · Datos ficticios`;
 const items=[['Ventas netas',money(net),'USD de demostración'],['Pedidos completados',number(ok.length),`${number(sum(ok,'units'))} unidades vendidas`],['Ticket promedio',ok.length?money(net/ok.length):'—','Por pedido completado'],['Contribución',money(margin),net?`${(margin/net*100).toFixed(1)}% de las ventas netas`:'Sin ventas en el período']];
 $('kpis').innerHTML=items.map(([a,b,c])=>`<div class="kpi"><span>${a}</span><strong>${b}</strong><small>${c}</small></div>`).join('');
 const months=Array.from({length:6},(_,i)=>({name:['Ene','Feb','Mar','Abr','May','Jun'][i],value:sum(ok.filter(r=>Number(r.date.slice(5,7))===i+1),'net_cents')}));
 const max=Math.max(1,...months.map(m=>m.value));
 $('trend').innerHTML=ok.length?`<div class="month-chart" role="img" aria-label="Ventas netas mensuales: ${months.map(m=>m.name+' '+money(m.value)).join(', ')}">${months.map(m=>`<div class="month"><b>${money(m.value)}</b><div class="bar" style="height:${m.value/max*165}px"></div><small>${m.name}</small></div>`).join('')}</div>`:'<p class="empty">No hay ventas completadas para estos filtros.</p>';
 const products=Object.entries(ok.reduce((a,r)=>{a[r.product]=(a[r.product]||0)+r.net_cents;return a;},{})).sort((a,b)=>b[1]-a[1]);
 $('products').innerHTML=products.length?products.map(([name,v])=>`<div class="product-row"><div class="product-label"><span>${name}</span><b>${money(v)}</b></div><div class="track"><span style="width:${v/products[0][1]*100}%"></span></div></div>`).join(''):'<p class="empty">No hay productos en esta selección.</p>';
 filtered.sort((a,b)=>b.date.localeCompare(a.date)||b.order_id.localeCompare(a.order_id));$('export').disabled=!filtered.length;renderTable();
}
function renderTable(){const rows=filtered.slice(page*size,(page+1)*size);$('orders').innerHTML=rows.length?rows.map(r=>`<tr><td>${r.order_id}</td><td>${r.date.split('-').reverse().join('/')}</td><td>${r.country}</td><td>${r.channel}</td><td>${r.product}</td><td><span class="badge ${r.status==='Cancelada'?'cancel':''}">${r.status}</span></td><td class="num">${r.status==='Cancelada'?'—':money(r.net_cents)}</td></tr>`).join(''):'<tr><td colspan="7">No hay pedidos para esta selección.</td></tr>';$('page-info').textContent=filtered.length?`${page*size+1}–${Math.min((page+1)*size,filtered.length)} de ${number(filtered.length)} pedidos`:'0 pedidos';$('prev').disabled=page===0;$('next').disabled=(page+1)*size>=filtered.length;}
['country','channel','from','to'].forEach(id=>$(id).addEventListener('change',render));
$('reset').onclick=()=>{$('country').value='';$('channel').value='';$('from').value='2026-01-01';$('to').value='2026-06-30';render();};
$('prev').onclick=()=>{if(page>0){page--;renderTable();}};$('next').onclick=()=>{if((page+1)*size<filtered.length){page++;renderTable();}};
$('export').onclick=()=>{if(!filtered.length)return;const keys=Object.keys(filtered[0]);const quote=v=>'"'+String(v).replaceAll('"','""')+'"';const csv='\uFEFF'+[keys.join(','),...filtered.map(r=>keys.map(k=>quote(r[k])).join(','))].join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download='ventas-sinteticas-filtradas.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
fetch('data/sales.json').then(r=>{if(!r.ok)throw Error('datos');return r.json();}).then(data=>{if(!data.synthetic)throw Error('origen');sales=data.rows;render();}).catch(()=>{$('status').textContent='No se pudieron cargar los datos. Recargá la página para volver a intentar.';});
