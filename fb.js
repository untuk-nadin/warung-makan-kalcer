(function(){
  const c=window.FIREBASE_CONFIG;
  window.FB_OK=!!(c&&c.apiKey&&!/ISI_/.test(c.apiKey)&&window.firebase);
  if(!window.FB_OK)return;
  firebase.initializeApp(c);
  window.DB=firebase.firestore();window.AUTH=firebase.auth();
})();
