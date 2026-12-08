// Data layer: login client, loading, saving, live updates, balance helpers.
var sb=supabase.createClient(SB_URL,SB_KEY);
var T={c:'customers',ct:'customer_txns',s:'suppliers',st:'supplier_txns',i:'stock_items',ds:'daily_sales',lg:'activity_log',mem:'members'};
var D={c:[],ct:[],s:[],st:[],i:[],ds:[],lg:[],mem:[]},user=null,tab='home',sub=null,sel=null,q='',rng='m',started=false,busy=false;
function A(k){return D[k].filter(x=>!x.deleted_at)}
function nm(u){var m=D.mem.find(x=>x.user_id==u);return m?m.name:'Unknown'}
async function loadOne(k){var rows=[],from=0,ord=k=='lg'?'id':k=='mem'?'user_id':'created_at';
 while(true){var r=await sb.from(T[k]).select('*').order(ord,{ascending:false}).range(from,from+999);
  if(r.error){toast(r.error.message);break}rows=rows.concat(r.data);if(r.data.length<1000||(k=='lg'&&rows.length>=300))break;from+=1000}
 D[k]=rows}
function load(keys){return Promise.all(keys.map(loadOne))}
var DATA=['mem','c','ct','s','st','i','ds'],rtOn=false,rtT=null;
function merge(k,row){var i=D[k].findIndex(x=>x.id==row.id);if(i>=0)D[k][i]=row;else D[k].unshift(row)}
async function ins(k,row){var r=await sb.from(T[k]).insert(row).select().single();
 if(r.error){toast(r.error.message.indexOf('one_sale_per_day')>=0?'Sales for that date are already entered':r.error.message);return false}
 merge(k,r.data);return r.data}
async function upd(k,id,p,ver){var q=sb.from(T[k]).update(p).eq('id',id);if(ver)q=q.eq('updated_at',ver);var r=await q.select();
 if(r.error){toast(r.error.message);return false}
 if(!r.data.length){toast('Someone else just changed this record. The latest version is loaded, please try again.');await loadOne(k);return false}
 merge(k,r.data[0]);return true}
async function stockAdj(id,d){var r=await sb.rpc('change_stock',{item_id:id,delta:d});if(r.error){toast(r.error.message);return false}
 var row=Array.isArray(r.data)?r.data[0]:r.data;if(row)merge('i',row);return true}
function rt(){sb.channel('shop').on('postgres_changes',{event:'*',schema:'public'},p=>{
 var k=Object.keys(T).find(x=>T[x]==p.table);if(!k||k=='lg'||k=='mem'||!p.new||!p.new.id)return;merge(k,p.new);
 clearTimeout(rtT);rtT=setTimeout(()=>{if(user&&!(document.activeElement&&document.activeElement.tagName=='INPUT'))go(true)},300)}).subscribe()}
function del(k,id){var x=D[k].find(y=>y.id==id);return upd(k,id,{deleted_at:new Date().toISOString()},x&&x.updated_at)}
function cts(c){return A('ct').filter(x=>x.customer_id==c.id)}
function bal(c){return cts(c).reduce((a,x)=>a+(x.kind=='udhar'?1:-1)*Number(x.amount),0)}
function since(c){var t=cts(c),p=t.filter(x=>x.kind=='payment').map(x=>x.txn_date).sort().pop();if(p)return days(p);var u=t.map(x=>x.txn_date).sort()[0];return u?days(u):0}
function sts(s){return A('st').filter(x=>x.supplier_id==s.id)}
function owe(s){return sts(s).reduce((a,x)=>a+(x.kind=='purchase'?1:-1)*Number(x.amount),0)}
function nextDue(s){return sts(s).filter(x=>x.kind=='purchase'&&x.due_date).map(x=>x.due_date).sort()[0]}
function ctAll(){var ids=new Set(A('c').map(x=>x.id));return A('ct').filter(x=>ids.has(x.customer_id))}
function stAll(){var ids=new Set(A('s').map(x=>x.id));return A('st').filter(x=>ids.has(x.supplier_id))}
