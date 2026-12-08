// Shared helpers: formatting, popups, row builder.
function $(i){return document.getElementById(i)}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function dstr(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function today(){return dstr(new Date())}
function dAgo(n){var d=new Date();d.setDate(d.getDate()-n);return dstr(d)}
function days(d){return Math.max(0,Math.round((new Date(today())-new Date(d))/864e5))}
function rs(n){return '₹'+Number(n||0).toLocaleString('en-IN')}
function nice(d){return d?new Date(d+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'2-digit'}):''}
function when(t){return new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}
function sum(a,f){f=f||'amount';return a.reduce((s,x)=>s+Number(x[f]||0),0)}
function nz(v){return v===''?null:parseFloat(v)}
function toast(t){var e=document.createElement('div');e.className='toast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),3500)}
function ask(title,f,cb,label){var h='<div class="sheetbg"><div class="sheet"><h2 style="margin-top:0">'+esc(title)+'</h2>';
 f.forEach((x,i)=>{h+='<div class="lbl">'+x.l+'</div><input id="f'+i+'" type="'+(x.t||'text')+'"'+(x.t=='number'?' inputmode="decimal" step="any"':'')+' value="'+esc(x.v==null?'':x.v)+'">'});
 h+='<div class="acts"><button class="g" id="cx">Cancel</button><button id="ok">'+(label||'Save')+'</button></div></div></div>';
 $('sh').innerHTML=h;$('cx').onclick=()=>{$('sh').innerHTML=''};
 $('ok').onclick=async()=>{if(busy)return;busy=true;$('ok').textContent='Saving…';var r=await cb(f.map((x,i)=>$('f'+i).value.trim()));busy=false;
  if(r===false){$('ok').textContent=label||'Save'}else{$('sh').innerHTML='';go()}}}
function msg(t,label,cb){$('sh').innerHTML='<div class="sheetbg"><div class="sheet"><p>'+esc(t)+'</p><div class="acts"><button class="g" id="cx">Cancel</button><button class="r" id="ok">'+label+'</button></div></div></div>';
 $('cx').onclick=()=>{$('sh').innerHTML=''};$('ok').onclick=async()=>{$('sh').innerHTML='';await cb();go()}}
function row(av,t,s,r,a,id,x){return '<div class="row"'+(a?' data-a="'+a+'" data-id="'+id+'"'+(x!=null?' data-x="'+x+'"':''):'')+'>'+(av?'<div class="av">'+esc(av)+'</div>':'')+'<div><b>'+t+'</b><small>'+s+'</small></div>'+(r?'<div>'+r+'</div>':'')+'</div>'}
function who(x){return esc(nm(x.created_by))}
function lab(n){return esc(n.name||(n.kind?n.kind+' '+rs(n.amount):n.total!=null?'Sales '+rs(n.total):''))}
