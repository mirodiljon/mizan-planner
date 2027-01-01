// minimal PrayTimes-like calc
const dtr=d=>d*Math.PI/180, rtd=r=>r*180/Math.PI;
const sin=d=>Math.sin(dtr(d)),cos=d=>Math.cos(dtr(d)),tan=d=>Math.tan(dtr(d));
const arcsin=x=>rtd(Math.asin(x)),arccos=x=>rtd(Math.acos(x)),arctan2=(y,x)=>rtd(Math.atan2(y,x)),arccot=x=>rtd(Math.atan(1/x));
const fix=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};
function julian(y,m,d){if(m<=2){y-=1;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sunPos(jd){const D=jd-2451545.0,g=fix(357.529+0.98560028*D,360),q=fix(280.459+0.98564736*D,360),L=fix(q+1.915*sin(g)+0.020*sin(2*g),360),e=23.439-0.00000036*D;const RA=arctan2(cos(e)*sin(L),cos(L))/15,eqt=q/15-fix(RA,24),decl=arcsin(sin(e)*sin(L));return{decl,eqt}}
function times(y,m,d,lat,lng,tz,fajrA,ishaA,asrF){
 const jd=julian(y,m,d)-lng/(15*24);
 const mid=t=>{const e=sunPos(jd+t).eqt;return fix(12-e,24)};
 const st=(angle,t,ccw)=>{const p=sunPos(jd+t),noon=mid(t);const tt=1/15*arccos((-sin(angle)-sin(p.decl)*sin(lat))/(cos(p.decl)*cos(lat)));return noon+(ccw?-tt:tt)};
 const asr=(f,t)=>{const dcl=sunPos(jd+t).decl;const ang=-arccot(f+tan(Math.abs(lat-dcl)));return st(ang,t)};
 let T={fajr:5/24,sunrise:6/24,dhuhr:12/24,asr:13/24,sunset:18/24,isha:18/24};
 for(let i=0;i<2;i++){T={fajr:st(fajrA,T.fajr,1)/24,sunrise:st(0.833,T.sunrise,1)/24,dhuhr:mid(T.dhuhr)/24,asr:asr(asrF,T.asr)/24,sunset:st(0.833,T.sunset)/24,isha:st(ishaA,T.isha)/24}}
 const out={};for(const k in T){let h=T[k]*24+tz-lng/15;out[k]=h}
 return out}
const fmt=h=>{h=fix(h+0.5/60,24);const H=Math.floor(h),M=Math.floor((h-H)*60);return String(H).padStart(2,'0')+':'+String(M).padStart(2,'0')};
const args=process.argv.slice(2).map(Number);
for(const [y,m,d] of (process.env.D?JSON.parse(process.env.D):[[2027,1,1],[2027,1,15],[2027,1,31]])){
 const t=times(y,m,d,41.2995,69.2401,5,args[0]||15,args[1]||15,2);
 console.log(y,m,d,Object.entries(t).map(([k,v])=>k+'='+fmt(v)).join(' '));
}
