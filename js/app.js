// Router, button actions, startup.
function go(keep){
 $('dt').textContent=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
 $('syb').hidden=!user;
 if(!user){$('nav').innerHTML='';$('m').className='';$('m').innerHTML=loginV();return}
 var N=[['home','🏠','Home'],['cust','👥','Customers'],['sup','🚚','Suppliers'],['stk','📦','Stock'],['more','☰','More']];
 $('nav').innerHTML=N.map(t=>'<button class="'+(tab==t[0]?'on':'')+'" data-a="tab" data-id="'+t[0]+'"><div style="font-size:20px">'+t[1]+'</div>'+t[2]+'</button>').join('');
 var v={home:home,cust:cust,sup:sup,stk:stk,more:more}[tab]();$('m').innerHTML=v;$('m').className=(tab=='home'&&!sel)?'ov':'';if(!keep)window.scrollTo(0,0)}
function loginV(){return '<div class="card login"><h2 style="margin-top:0">Sign in</h2><div class="lbl">Email</div><input id="em" type="email" autocomplete="username"><div class="lbl">Password</div><input id="pw" type="password" autocomplete="current-password"><button class="full" data-a="login">Sign in</button><div class="acts"><button class="g s" data-a="forgot">Forgot password?</button></div></div>'}
var acts={
 tab:id=>{tab=id;sub=null;sel=null;q='';go()},sub:async id=>{sub=id;q='';go();if(id=='log'){await load(['lg']);go()}},back:()=>{if(sel)sel=null;else sub=null;q='';go()},
 goc:id=>{tab='cust';sub=null;sel=id;go()},gos:id=>{tab='sup';sub=null;sel=id;go()},setr:id=>{rng=id;go()},
 sync:async()=>{await load(DATA);go();toast('Refreshed')},
 login:async()=>{var r=await sb.auth.signInWithPassword({email:$('em').value.trim(),password:$('pw').value});if(r.error){toast(r.error.message);return}user=r.data.user;await start()},
 forgot:async()=>{var e=$('em').value.trim();if(!e){toast('Type your email first');return}var r=await sb.auth.resetPasswordForEmail(e,{redirectTo:location.href.split('#')[0]});toast(r.error?r.error.message:'Reset link sent. Check your email.')},
 logout:async()=>{await sb.auth.signOut();sb.removeAllChannels();rtOn=false;user=null;started=false;D={c:[],ct:[],s:[],st:[],i:[],ds:[],lg:[],mem:[]};go()},
 chpw:()=>askPw(),
 newc:()=>ask('New customer',[{l:'Name'},{l:'Phone (optional)',t:'tel'}],async v=>{if(!v[0])return false;var r=await ins('c',{name:v[0],phone:v[1].replace(/\D/g,'')||null});if(!r)return false;sel=r.id}),
 addt:(id,k)=>ask(k=='udhar'?'Udhar given':'Payment received',[{l:'Amount (₹)',t:'number'},{l:'Date',t:'date',v:today()},{l:'Note (optional)'}],async v=>{var a=nz(v[0]);if(!(a>0))return false;return !!(await ins('ct',{customer_id:id,kind:k,amount:a,txn_date:v[1]||today(),note:v[2]||null}))}),
 delt:id=>msg('Move this entry to Deleted records? You can restore it later.','Delete',()=>del('ct',id)),
 delc:id=>msg('Move this customer to Deleted records? You can restore it later.','Delete',async()=>{await del('c',id);sel=null}),
 remind:id=>{var c=D.c.find(x=>x.id==id),p=c.phone.length==10?'91'+c.phone:c.phone;window.open('https://wa.me/'+p+'?text='+encodeURIComponent('Namaste '+c.name+', your pending balance at Vathare Kirana is '+rs(bal(c))+'. Please pay when you can. Thank you!'),'_blank')},
 news:()=>ask('New supplier',[{l:'Name / company'},{l:'Phone (optional)',t:'tel'}],async v=>{if(!v[0])return false;var r=await ins('s',{name:v[0],phone:v[1].replace(/\D/g,'')||null});if(!r)return false;sel=r.id}),
 adds:(id,k)=>{var f=[{l:k=='purchase'?'What stock? (e.g. Basmati 10 bags)':'Note (optional)'},{l:'Amount (₹)',t:'number'},{l:'Date',t:'date',v:today()}];if(k=='purchase')f.push({l:'Pay by (optional)',t:'date'});
  ask(k=='purchase'?'Stock bought':'Payment made',f,async v=>{var a=nz(v[1]);if(!(a>0))return false;return !!(await ins('st',{supplier_id:id,kind:k,amount:a,txn_date:v[2]||today(),due_date:v[3]||null,note:v[0]||null}))})},
 delst:id=>msg('Move this entry to Deleted records? You can restore it later.','Delete',()=>del('st',id)),
 dels:id=>msg('Move this supplier to Deleted records? You can restore it later.','Delete',async()=>{await del('s',id);sel=null}),
 newi:()=>ask('New stock item',[{l:'Item name'},{l:'Unit (kg, bag, packet…)',v:'pcs'},{l:'Quantity now',t:'number',v:'0'},{l:'Alert when at or below',t:'number',v:'5'}],async v=>{if(!v[0])return false;return !!(await ins('i',{name:v[0],unit:v[1]||'pcs',qty:nz(v[2])||0,min_qty:nz(v[3])||0}))}),
 adj:async(id,x)=>{await stockAdj(id,Number(x));go()},
 seti:id=>{var i=D.i.find(y=>y.id==id);ask(i.name,[{l:'Quantity ('+i.unit+')',t:'number',v:i.qty},{l:'Alert at or below',t:'number',v:i.min_qty}],v=>upd('i',id,{qty:nz(v[0])||0,min_qty:nz(v[1])||0},i.updated_at))},
 newsale:()=>ask('Daily sales',[{l:'Date',t:'date',v:today()},{l:'Total sales (₹)',t:'number'},{l:'Cash (optional)',t:'number'},{l:'UPI (optional)',t:'number'},{l:'Note (optional)'}],async v=>{var t=nz(v[1]);if(t==null||t<0)return false;return !!(await ins('ds',{sale_date:v[0]||today(),total:t,cash:nz(v[2]),upi:nz(v[3]),note:v[4]||null}))}),
 editsale:id=>{var x=D.ds.find(y=>y.id==id);ask('Sales '+nice(x.sale_date)+' · '+x.ref,[{l:'Total sales (₹)',t:'number',v:x.total},{l:'Cash (optional)',t:'number',v:x.cash==null?'':x.cash},{l:'UPI (optional)',t:'number',v:x.upi==null?'':x.upi},{l:'Note',v:x.note||''}],v=>{var t=nz(v[0]);if(t==null||t<0)return false;return upd('ds',id,{total:t,cash:nz(v[1]),upi:nz(v[2]),note:v[3]||null},x.updated_at)})},
 delsale:id=>msg('Move this sales entry to Deleted records?','Delete',()=>del('ds',id)),
 restore:async(id,k)=>{var x=D[k].find(y=>y.id==id);await upd(k,id,{deleted_at:null},x&&x.updated_at);go()},
 imp:()=>ask('Import old backup',[{l:'Paste the backup text from the old app'}],async v=>{try{var S=JSON.parse(v[0]);if(!S.c||!S.s||!S.i)throw Error('Not a valid backup');
  for(var c of S.c){var r=await sb.from('customers').insert({name:c.n,phone:c.p||null}).select().single();if(r.error)throw r.error;
   if(c.t.length){var e=await sb.from('customer_txns').insert(c.t.map(x=>({customer_id:r.data.id,kind:x.k=='u'?'udhar':'payment',amount:x.a,txn_date:x.d,note:x.n||null})));if(e.error)throw e.error}}
  for(var s of S.s){var r2=await sb.from('suppliers').insert({name:s.n}).select().single();if(r2.error)throw r2.error;
   if(s.t.length){var e2=await sb.from('supplier_txns').insert(s.t.map(x=>({supplier_id:r2.data.id,kind:x.k=='b'?'purchase':'payment',amount:x.a,txn_date:x.d,due_date:x.due||null,note:x.n||null})));if(e2.error)throw e2.error}}
  if(S.i.length){var e3=await sb.from('stock_items').insert(S.i.map(x=>({name:x.n,unit:x.u||'pcs',qty:x.q||0,min_qty:x.m||0})));if(e3.error)throw e3.error}
  await load(DATA);toast('Imported ✓')}catch(e){toast(e.message||'Import failed');return false}},'Import')
};
function askPw(){ask('Set new password',[{l:'New password (8+ characters)',t:'password'}],async v=>{if(v[0].length<8){toast('Use at least 8 characters');return false}var r=await sb.auth.updateUser({password:v[0]});if(r.error){toast(r.error.message);return false}toast('Password changed ✓')})}
document.addEventListener('click',e=>{var t=e.target.closest('[data-a]');if(t&&acts[t.dataset.a])acts[t.dataset.a](t.dataset.id,t.dataset.x)});
async function start(){started=true;$('m').innerHTML='<div class="card"><div class="empty">Loading…</div></div>';await load(DATA);
 if(!D.mem.some(m=>m.user_id==user.id&&m.active)){$('m').innerHTML='<div class="card"><b>No access</b><div class="lbl">This login is not allowed to use the shop data.</div><div class="acts"><button class="g" data-a="logout">Sign out</button></div></div>';return}if(!rtOn){rtOn=true;rt()}go()}
sb.auth.onAuthStateChange((ev,ses)=>{if(ev=='PASSWORD_RECOVERY'&&ses){user=ses.user;start().then(askPw)}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&user&&started&&!$('sh').innerHTML)load(DATA).then(()=>go(true))});
(async()=>{go();var s=await sb.auth.getSession();if(s.data.session&&!started){user=s.data.session.user;await start()}})();
