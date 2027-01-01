const { app, BrowserWindow } = require('electron');
app.whenReady().then(async () => {
  const w = new BrowserWindow({ width: 390, height: 844, show: true });
  await w.loadFile('/home/user/kunim/www/index.html');
  await w.webContents.executeJavaScript('localStorage.clear();localStorage.setItem("kunim.v1", JSON.stringify({v:1,name:"Muslima",city:{name:"Toshkent",lat:41.2995,lng:69.2401,tz:5},theme:"gul",agreed:1}));1');
  await new Promise(r => { w.webContents.once('did-finish-load', r); w.webContents.reload(); });
  await new Promise(r => setTimeout(r, 500));
  const out = await w.webContents.executeJavaScript(`new Promise(function(done){
    var got=[]; window.KunimNative.schedule=function(l){got.push(l);};
    var f=document.querySelector('form[data-f=compose]'); f.querySelector('input').value='ertaga soat 9 da matematika darsi, 2 stakan suv ichish, kechqurun Qur\\'on o\\'qish';
    f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
    for(var i=0;i<33;i++) document.querySelector('.tasbeh').click();
    var d=new Date(); var k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    document.querySelector('[data-a=pray][data-v="'+k+'|fajr"]').click();
    setTimeout(function(){
      var S=__kunim.S(); var l=got[got.length-1]||[];
      done(JSON.stringify({tasks:S.tasks.map(function(t){return [t.title,t.date,t.time,t.part,t.cat]}), water:S.water, dz:S.dz, prayed:S.prayed,
        rem:l.length, first:l.slice(0,4).map(function(n){return [n.id,new Date(n.at).toISOString(),n.title]}), kinds:l.reduce(function(a,n){a[n.kind]=(a[n.kind]||0)+1;return a},{}), toast:(document.querySelector('.toast')||{}).textContent}));
    },1500);
  })`);
  console.log('FUNC ' + out);
  app.quit();
});
