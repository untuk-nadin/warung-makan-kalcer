(function(){
const T=window.TOKO,M=window.MENU,$=id=>document.getElementById(id);
const rp=n=>'Rp'+Math.round(n).toLocaleString('id-ID');
let cart={},kat='Semua',q='';
try{cart=JSON.parse(localStorage.getItem('cart')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('cart',JSON.stringify(cart))}catch(e){}};

/* Info toko */
document.title=T.nama+' – Pesan Online';
$('nama').textContent=T.nama;$('tagline').textContent=T.tagline;
$('alamat').textContent=T.alamat;$('jam').textContent=T.jam;$('telp').textContent=T.telepon;
$('btnCall').href='tel:'+T.telepon;
$('btnWa').href='https://wa.me/'+T.whatsapp+'?text='+encodeURIComponent('Halo '+T.nama+', saya mau tanya menu.');
$('btnMap').href=T.peta;$('yr').textContent=new Date().getFullYear();$('fn').textContent=T.nama;

/* Menu */
const cats=['Semua',...new Set(M.map(m=>m.kategori))];
function renderCats(){$('kat').innerHTML='';cats.forEach(c=>{const b=document.createElement('button');b.className='cat'+(c===kat?' on':'');b.textContent=c;b.onclick=()=>{kat=c;renderCats();renderMenu()};$('kat').appendChild(b)})}
function ctrl(m){const n=cart[m.id]||0;return n?`<span class="qty"><button data-d="-1" data-id="${m.id}" aria-label="Kurangi">−</button><b>${n}</b><button data-d="1" data-id="${m.id}" aria-label="Tambah">+</button></span>`:`<button class="add" data-d="1" data-id="${m.id}">+ Tambah</button>`}
function renderMenu(){
  const list=M.filter(m=>(kat==='Semua'||m.kategori===kat)&&(m.nama+' '+m.desc).toLowerCase().includes(q));
  $('grid').innerHTML=list.length?list.map(m=>`<article class="card"><div class="em">${m.emoji}</div><div class="cb"><h3>${m.nama}</h3><p>${m.desc}</p><div class="row"><span class="price">${rp(m.harga)}</span><span id="c${m.id}">${ctrl(m)}</span></div></div></article>`).join(''):'<div class="empty">Menu tidak ditemukan 🙈</div>';
}
$('cari').oninput=e=>{q=e.target.value.toLowerCase().trim();renderMenu()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;change(+b.dataset.id,+b.dataset.d)});
function change(id,d){cart[id]=Math.max(0,(cart[id]||0)+d);if(!cart[id])delete cart[id];save();update()}

/* Keranjang */
const lines=()=>Object.keys(cart).map(id=>{const m=M.find(x=>x.id==id);return m&&{m,n:cart[id]}}).filter(Boolean);
const subtotal=()=>lines().reduce((s,l)=>s+l.m.harga*l.n,0);
const ongkir=()=>{const s=subtotal();if($('metode').value==='ambil'||!s)return 0;return(T.gratisOngkirMin&&s>=T.gratisOngkirMin)?0:T.ongkir};
function update(){
  renderMenu();
  const L=lines(),qty=L.reduce((s,l)=>s+l.n,0),sub=subtotal();
  $('fab').classList.toggle('show',qty>0);$('fabQty').textContent=qty+' item';$('fabTot').textContent=rp(sub);
  $('items').innerHTML=L.length?L.map(l=>`<div class="it"><div>${l.m.emoji} ${l.m.nama}<small>${rp(l.m.harga)} × ${l.n}</small></div><span class="qty"><button data-d="-1" data-id="${l.m.id}">−</button><b>${l.n}</b><button data-d="1" data-id="${l.m.id}">+</button></span></div>`).join(''):'<p class="small">Keranjang masih kosong.</p>';
  const o=ongkir();$('sub').textContent=rp(sub);$('ong').textContent=$('metode').value==='ambil'?'—':(o?rp(o):'Gratis');$('tot').textContent=rp(sub+o);
  $('lAlamat').style.display=$('metode').value==='ambil'?'none':'grid';$('al').required=$('metode').value!=='ambil';
  if(!L.length)closeDrawer();
}
const openDrawer=()=>{$('drawer').classList.add('open');$('scrim').classList.add('show')};
function closeDrawer(){$('drawer').classList.remove('open');$('scrim').classList.remove('show')}
$('fab').onclick=openDrawer;$('close').onclick=closeDrawer;$('scrim').onclick=closeDrawer;
$('metode').onchange=update;

/* Kirim via WhatsApp */
['nm','hp','al','ct'].forEach(k=>{try{const v=localStorage.getItem('f_'+k);if(v)$(k).value=v}catch(e){}});
$('form').onsubmit=e=>{
  e.preventDefault();
  const L=lines();if(!L.length){toast('Pilih menu dulu ya 🙂');return}
  const ambil=$('metode').value==='ambil',sub=subtotal(),o=ongkir();
  ['nm','hp','al','ct'].forEach(k=>{try{localStorage.setItem('f_'+k,$(k).value)}catch(e){}});
  const kode='PSN-'+Date.now().toString(36).toUpperCase().slice(-5)+Math.floor(Math.random()*90+10);
  let t=`*PESANAN ${kode} – ${T.nama}*\n\n`;
  L.forEach((l,i)=>{t+=`${i+1}. ${l.m.nama} x${l.n} = ${rp(l.m.harga*l.n)}\n`});
  t+=`\nSubtotal: ${rp(sub)}\n`;
  t+=ambil?`Metode: Ambil sendiri\n`:`Ongkir: ${o?rp(o):'Gratis'}\n`;
  t+=`*TOTAL: ${rp(sub+o)}*\n\n`;
  t+=`Nama: ${$('nm').value}\nNo. HP: ${$('hp').value}\n`;
  t+=ambil?`Metode: Ambil di toko\n`:`Alamat antar: ${$('al').value}\n`;
  if($('ct').value.trim())t+=`Catatan: ${$('ct').value}\n`;
  t+=`\nPantau status pesanan: ${location.origin}`;
  simpan(kode,L,sub,o,ambil);
  window.open('https://wa.me/'+T.whatsapp+'?text='+encodeURIComponent(t),'_blank');
  toast('Membuka WhatsApp…');
};
function simpan(kode,L,sub,o,ambil){
  if(!window.FB_OK)return;
  const d=new Date(),p=n=>String(n).padStart(2,'0'),tgl=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
  DB.collection('orders').add({kode,chatId:localStorage.getItem('chatId')||'',nama:$('nm').value,hp:$('hp').value,metode:ambil?'ambil':'antar',alamat:ambil?'':$('al').value,catatan:$('ct').value,
    items:L.map(l=>({nama:l.m.nama,qty:l.n,harga:l.m.harga})),subtotal:sub,ongkir:o,total:sub+o,status:'baru',tgl,bulan:tgl.slice(0,7),
    jam:p(d.getHours())+':'+p(d.getMinutes()),createdAt:firebase.firestore.FieldValue.serverTimestamp()}).catch(()=>{});
}
function toast(s){const t=$('toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}

renderCats();update();
})();
