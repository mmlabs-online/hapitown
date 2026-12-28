const s=require('../../sim'),assert=require('node:assert/strict')
for(const name of ['An','Hà']){
 const l=s.join(name).lots.find(l=>l.kind==='public')
 assert(s.call(name,'rent',{id:l.id,version:l.version,room:0,days:1}).me)
}
const id=s.call('Hà').me.id
for(let i=0;i<120;i++){
 s.advance(60000)
 assert(s.call('An','letter',{id,text:'Hẹn gặp ở sân lúc '+s.stamp()}).me)
}
s.until(24)
for(const n of ['An','Hà']){
 const v=s.call(n)
 console.log(n,v.me.mail.length,JSON.stringify(v.me.mail).length)
 assert(v.me.mail.length>=120)
}
