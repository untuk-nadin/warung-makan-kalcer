(function(){
if(!window.FB_OK)return;
let id=localStorage.getItem('chatId');
if(!id){id=(crypto.randomUUID?crypto.randomUUID():Date.now()+Math.random().toString(36).slice(2));localStorage.setItem('chatId',id)}
const wrap=document.createElement('div');
wrap.innerHTML='<button id="chBtn" class="chbtn" aria-label="Live chat">💬<i id="chDot"></i></button><div id="chToast" class="chtoast"></div>'+
'<div id="chBox" class="chbox"><div class="chh"><b>Live Chat</b><button id="chX" aria-label="Tutup">✕</button></div><div id="chMsgs" class="chm"></div>'+
'<form id="chF" class="chf"><input id="chI" placeholder="Tulis pesan…" autocomplete="off" required><button>Kirim</button></form></div>';
document.body.appendChild(wrap);
const $=s=>document.getElementById(s),box=$('chBox');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ref=DB.collection('chats').doc(id);
let cnt=0,toasted=0,tt=null;
function showToast(t){const e=$('chToast');e.textContent='🔔 '+t;e.style.display='block';clearTimeout(tt);tt=setTimeout(()=>e.style.display='none',9000)}
ref.collection('msgs').orderBy('t').onSnapshot(s=>{
  const m=$('chMsgs');cnt=s.docs.length;
  m.innerHTML='<div class="mb a">Halo! Ada yang bisa kami bantu? 😊</div>'+s.docs.map(d=>{const x=d.data();return`<div class="mb ${x.from==='admin'?'a':'c'}">${esc(x.text)}</div>`}).join('');
  m.scrollTop=m.scrollHeight;
  if(box.classList.contains('open')){localStorage.setItem('chSeen',cnt);return}
  const last=cnt?s.docs[cnt-1].data():null;
  if(cnt>(+localStorage.getItem('chSeen')||0)&&last&&last.from==='admin'){
    $('chDot').style.display='block';
    if(toasted!==cnt){toasted=cnt;showToast(last.text)}
  }
});
const open=()=>{box.classList.add('open');$('chDot').style.display='none';$('chToast').style.display='none';localStorage.setItem('chSeen',cnt);setTimeout(()=>$('chI').focus(),100)};
$('chBtn').onclick=()=>box.classList.contains('open')?box.classList.remove('open'):open();
$('chToast').onclick=open;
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
