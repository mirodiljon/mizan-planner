const T = process.env.THEME || 'gul';
const st = 'localStorage.clear();localStorage.setItem("kunim.v1", JSON.stringify({v:1,name:"Muslima",city:{name:"Andijon",lat:40.7821,lng:72.3442,tz:5},theme:"' + T + '",agreed:1}));1';
const go = (v, extra) => '__kunim.sample();__kunim.act("go","' + v + '");' + (extra || '') + '1';
const only = (process.env.ONLY || '').split(',').filter(Boolean);
const all = [
 {name:"onboard-phone",w:390,h:844},
 {name:"today-phone",w:390,h:844,storage:st,js:go('today'),full:true},
 {name:"today-desk",w:1280,h:860,storage:st,js:go('today'),full:true},
 {name:"namoz-phone",w:390,h:844,storage:st,js:go('namoz'),full:true},
 {name:"duo-phone",w:390,h:844,storage:st,js:go('duo'),full:true},
 {name:"week-phone",w:390,h:844,storage:st,js:go('week'),full:true},
 {name:"men-phone",w:390,h:844,storage:st,js:go('men'),full:true},
 {name:"r-today",w:390,h:844,storage:st,js:go('today')},
 {name:"r-namoz",w:390,h:844,storage:st,js:go('namoz')},
 {name:"r-duo",w:390,h:844,storage:st,js:go('duo')},
 {name:"r-desk",w:1280,h:800,storage:st,js:go('today')}
];
module.exports = only.length ? all.filter(s => only.includes(s.name)) : all;
