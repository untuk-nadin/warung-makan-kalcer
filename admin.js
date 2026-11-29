(function(){
const $=id=>document.getElementById(id),rp=n=>'Rp'+Math.round(n||0).toLocaleString('id-ID');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ST=['baru','diproses','dikirim','selesai','batal'];
function toast(s){const t=$('toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2500)}
function beep(){try{const a=new(window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator();o.connect(a.destination);o.frequency.value=880;o.start();setTimeout(()=>o.stop(),200)}catch(e){}}
if(!window.FB_OK){$('login').innerHTML='<h2>Firebase belum diatur</h2><p class="small">Isi <b>firebase-config.js</b> sesuai README, lalu deploy ulang.</p>';return}

let unsubs=[];const stop=()=>{unsubs.forEach(f=>f());unsubs=[]};
AUTH.onAuthStateChanged(u=>{$('login').hidden=!!u;$('panel').hidden=!u;stop();if(u){bootOrders();bootChats();$('bln').value=$('bln').value||new Date().toISOString().slice(0,7);loadRek()}});
$('login').onsubmit=e=>{e.preventDefault();$('err').textContent='';AUTH.signInWithEmailAndPassword($('em').value,$('pw').value).catch(()=>$('err').textContent='Email atau kata sandi salah.')};
$('out').onclick=()=>AUTH.signOut();
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x===b));['ord','rek','cht'].forEach(t=>$(t).hidden=t!==b.dataset.t)});

/* ===== Pesanan ===== */
let orders=[],first=true;
function bootOrders(){
  first=true;
  unsubs.push(DB.collection('orders').orderBy('createdAt','desc').limit(200).onSnapshot(s=>{
    if(!first&&s.docChanges().some(c=>c.type==='added'&&!c.doc.metadata.hasPendingWrites)){beep();toast('🔔 Pesanan baru masuk!')}
    first=false;orders=s.docs.map(d=>Object.assign({id:d.id},d.data()));renderOrders();
  },e=>toast('Gagal memuat: '+e.code)));
}
const norm=h=>{h=String(h).replace(/\D/g,'');return h.startsWith('0')?'62'+h.slice(1):h};
function renderOrders(){
  const f=$('fs').value,L=orders.filter(o=>!f||o.status===f);
  $('nb').textContent=orders.filter(o=>o.status==='baru').length||'';
  $('ol').innerHTML=L.length?L.map(o=>`<div class="oc"><div class="h"><b>${esc(o.kode)}</b><span class="st ${esc(o.status)}">${esc(o.status)}</span></div>
  <small>${esc(o.tgl)} ${esc(o.jam)} · ${o.metode==='ambil'?'Ambil sendiri':'Diantar'}${o.chatId?' · 🔔':''}</small>
  <div><b>${esc(o.nama)}</b> · ${esc(o.hp)}</div>${o.alamat?`<div>📍 ${esc(o.alamat)}</div>`:''}
  <div>${(o.items||[]).map(i=>`${esc(i.nama)} ×${+i.qty}`).join('<br>')}</div>${o.catatan?`<small>Catatan: ${esc(o.catatan)}</small>`:''}
  <div><b>${rp(o.total)}</b></div>
  <div class="a"><select class="sel" data-id="${o.id}">${ST.map(s=>`<option${s===o.status?' selected':''}>${s}</option>`).join('')}</select>
  <a class="btn wa mini" target="_blank" rel="noopener" href="https://wa.me/${norm(o.hp)}?text=${encodeURIComponent('Halo '+o.nama+', pesanan '+o.kode+' Anda berstatus: '+o.status+'.')}">💬 WA</a>
  <button class="btn mini" style="background:#64748b" data-del="${o.id}">Hapus</button></div></div>`).join(''):'<p class="small">Belum ada pesanan.</p>';
}
$('fs').onchange=renderOrders;
function notif(o,st){const n=o.nama,k=o.kode;
  return {diproses:`Halo ${n}, pesanan ${k} sedang kami siapkan 👩‍🍳`,
    dikirim:o.metode==='ambil'?`Halo ${n}, pesanan ${k} sudah siap diambil di toko ya 🛍️`:`Halo ${n}, pesanan ${k} sedang diantar ke alamat Anda 🛵`,
    selesai:`Pesanan ${k} sudah selesai. Terima kasih sudah memesan, ${n}! 🙏`,
    batal:`Mohon maaf ${n}, pesanan ${k} dibatalkan. Hubungi kami jika ada pertanyaan.`}[st]||null}
$('ol').addEventListener('change',e=>{
  const id=e.target.dataset.id;if(!id)return;const st=e.target.value,o=orders.find(x=>x.id===id);
  DB.collection('orders').doc(id).update({status:st}).then(()=>{
    const tx=o&&o.chatId&&$('auto').checked?notif(o,st):null;
    if(!tx)return toast('Status diperbarui'+(o&&!o.chatId?' (pelanggan tidak punya chat aktif)':''));
    return DB.collection('chats').doc(o.chatId).collection('msgs').add({from:'admin',text:tx,auto:true,t:firebase.firestore.FieldValue.serverTimestamp()})
      .then(()=>toast('Status diperbarui & pelanggan diberi tahu ✅'));
  }).catch(()=>toast('Gagal memperbarui'));
});
$('ol').addEventListener('click',e=>{const id=e.target.dataset.del;if(id&&confirm('Hapus pesanan ini?'))DB.collection('orders').doc(id).delete()});

/* ===== Rekap ===== */
let rek=[];
async function loadRek(){
  const m=$('bln').value;if(!m)return;
  const s=await DB.collection('orders').where('bulan','==',m).get().catch(e=>{toast('Gagal memuat rekap: '+e.code);return null});if(!s)return;
  rek=s.docs.map(d=>d.data());
  const ok=rek.filter(o=>o.status==='selesai'),omzet=ok.reduce((a,o)=>a+(o.total||0),0);
  $('stats').innerHTML=[['Omzet (selesai)',rp(omzet)],['Pesanan selesai',ok.length],['Rata-rata/pesanan',rp(ok.length?omzet/ok.length:0)],['Total pesanan',rek.length],['Dibatalkan',rek.filter(o=>o.status==='batal').length],['Masih berjalan',rek.filter(o=>['baru','diproses','dikirim'].includes(o.status)).length]].map(x=>`<div class="sc"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('');
  const [y,mo]=m.split('-').map(Number),n=new Date(y,mo,0).getDate(),day=Array(n).fill(0);
  ok.forEach(o=>{const d=+String(o.tgl).slice(8,10);if(d>=1&&d<=n)day[d-1]+=o.total||0});
  const mx=Math.max(1,...day);
  $('chart').innerHTML=day.map((v,i)=>`<div title="Tgl ${i+1}: ${rp(v)}" style="height:${Math.max(2,v/mx*100)}%;${v?'':'opacity:.25'}"></div>`).join('');
  $('axis').innerHTML=day.map((_,i)=>`<span>${(i+1)%5===0||i===0?i+1:''}</span>`).join('');
  const t={};ok.forEach(o=>(o.items||[]).forEach(i=>{const r=t[i.nama]||(t[i.nama]={q:0,v:0});r.q+=+i.qty;r.v+=i.qty*i.harga}));
  const rows=Object.entries(t).sort((a,b)=>b[1].q-a[1].q);
  $('top').innerHTML=rows.length?rows.map(([k,v])=>`<tr><td>${esc(k)}</td><td class="r">${v.q}</td><td class="r">${rp(v.v)}</td></tr>`).join(''):'<tr><td colspan="3">Belum ada penjualan selesai bulan ini.</td></tr>';
}
$('bln').onchange=loadRek;
$('dl').onclick=()=>{
  if(!rek.length){toast('Tidak ada data bulan ini');return}
  const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  const h=['Kode','Tanggal','Jam','Nama','HP','Metode','Alamat','Item','Subtotal','Ongkir','Total','Status'];
  const r=rek.map(o=>[o.kode,o.tgl,o.jam,o.nama,o.hp,o.metode,o.alamat,(o.items||[]).map(i=>i.nama+' x'+i.qty).join('; '),o.subtotal,o.ongkir,o.total,o.status].map(q).join(','));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+[h.map(q).join(',')].concat(r).join('\n')],{type:'text/csv'}));
  a.download='rekap-'+$('bln').value+'.csv';a.click();
};

/* ===== Live chat ===== */
let cur=null,unM=null,chats=[],firstC=true;
function bootChats(){
  firstC=true;
  unsubs.push(DB.collection('chats').orderBy('updatedAt','desc').limit(50).onSnapshot(s=>{
    if(!firstC&&s.docChanges().some(c=>c.doc.data().unread&&!c.doc.metadata.hasPendingWrites)){beep()}
    firstC=false;chats=s.docs.map(d=>Object.assign({id:d.id},d.data()));
    $('cb').textContent=chats.filter(c=>c.unread).length||'';
    $('cl').innerHTML=chats.length?chats.map(c=>`<div class="ci${c.id===cur?' on':''}${c.unread?' un':''}" data-id="${c.id}"><b>${esc(c.nama||'Pelanggan')}</b><small>${esc(c.last||'')}</small></div>`).join(''):'<p class="small" style="padding:12px">Belum ada percakapan.</p>';
  }));
  unsubs.push(()=>{if(unM){unM();unM=null}});
}
$('cl').onclick=e=>{const el=e.target.closest('[data-id]');if(!el)return;
  cur=el.dataset.id;const c=chats.find(x=>x.id===cur);$('ct').textContent=c?(c.nama||'Pelanggan'):'Chat';
  DB.collection('chats').doc(cur).update({unread:false}).catch(()=>{});
  if(unM)unM();
  unM=DB.collection('chats').doc(cur).collection('msgs').orderBy('t').onSnapshot(s=>{
    $('cm').innerHTML=s.docs.map(d=>{const x=d.data();return`<div class="mb ${x.from==='admin'?'c':'a'}">${esc(x.text)}</div>`}).join('');$('cm').scrollTop=$('cm').scrollHeight});
  [...$('cl').children].forEach(x=>x.classList.toggle('on',x.dataset.id===cur));
};
$('cf').onsubmit=async e=>{
  e.preventDefault();if(!cur)return toast('Pilih percakapan dulu');
  const text=$('ci').value.trim();if(!text)return;$('ci').value='';
  const ts=firebase.firestore.FieldValue.serverTimestamp();
  await DB.collection('chats').doc(cur).collection('msgs').add({from:'admin',text,t:ts});
  DB.collection('chats').doc(cur).update({last:'Anda: '+text,updatedAt:ts,unread:false}).catch(()=>{});
};
})();
