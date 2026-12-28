// START=2027-12-31
const s=require('../../sim'),assert=require('node:assert/strict')
s.until(23)
for(const n of ['Dũng','Khoa']){
 const l=s.join(n).lots.find(l=>l.kind==='public')
 assert(s.call(n,'rent',{id:l.id,version:l.version,days:1,room:0}).me)
}
s.until(23+59/60)
const id=s.call('Dũng').me.id
let shift
for(let i=0;i<5&&!shift;i++){
 for(const n of ['Dũng','Khoa'])s.call(n,'move',{area:9,x:750,y:600})
 shift=s.call('Khoa','attack',{id}).me?.rehab
 if(!shift)s.advance(8000)
}
assert(shift)
s.until(24)
const v=s.call('Khoa')
assert.equal(v.me.rehab.end,shift.end)
s.advance(shift.end-s.now()+1000)
assert(!s.call('Khoa').me.rehab)
assert.equal(s.call('Dũng').level,'resident')
s.until(23.01)
assert.equal(s.call('Dũng').level,'shelter')
console.log('Qua năm giữ án, tự hết án và hết thuê đúng hạn')
