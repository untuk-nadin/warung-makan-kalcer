(function(){
if(!window.FB_OK)return;
let id=localStorage.getItem('chatId');
if(!id){id=(crypto.randomUUID?crypto.randomUUID():Date.now()+Math.random().toString(36).slice(2));localStorage.setItem('chatId',id)}
const wrap=document.createElement('div');
wrap.innerHTML='<button id="chBtn" class="chbtn" aria-label="Live chat">💬<i id="chDot"></i></button>'+
'<div id="chBox" class="chbox"><div class="chh"><b>Live Chat</b><button id="chX" aria-label="Tutup">✕</button></div><div id="chMsgs" class="chm"></div>'+
'<form id="chF" class="chf"><input id="chI" placeholder="Tulis pesan…" autocomplete="off" required><button>Kirim</button></form></div>';
document.body.appendChild(wrap);
const $=s=>document.getElementById(s),box=$('chBox');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ref=DB.collection('chats').doc(id);
let ready=false;
ref.collection('msgs').orderBy('t').onSnapshot(s=>{
  const m=$('chMsgs');
  m.innerHTML='<div class="mb a">Halo! Ada yang bisa kami bantu? 😊</div>'+s.docs.map(d=>{const x=d.data();return`<div class="mb ${x.from==='admin'?'a':'c'}">${esc(x.text)}</div>`}).join('');
  m.scrollTop=m.scrollHeight;
  if(ready&&!box.classList.contains('open')&&s.docChanges().some(c=>c.type==='added'&&c.doc.data().from==='admin'))$('chDot').style.display='block';
  ready=true;
});
const open=()=>{box.classList.add('open');$('chDot').style.display='none';setTimeout(()=>$('chI').focus(),100)};
$('chBtn').onclick=()=>box.classList.contains('open')?box.classList.remove('open'):open();
$('chX').onclick=()=>box.classList.remove('open');
$('chF').onsubmit=async e=>{
  e.preventDefault();const text=$('chI').value.trim();if(!text)return;$('chI').value='';
  const nama=(localStorage.getItem('f_nm')||'Pelanggan');
  try{
    await ref.set({nama,last:text,updatedAt:firebase.firestore.FieldValue.serverTimestamp(),unread:true},{merge:true});
    await ref.collection('msgs').add({from:'cust',text,t:firebase.firestore.FieldValue.serverTimestamp()});
  }catch(err){alert('Pesan gagal terkirim. Coba lagi.')}
};
})();
