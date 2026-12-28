const s=require('../../sim'),assert=require('node:assert/strict')
s.join('An')
function measure(){
 const v=s.call('An')
 return [v.posts.length,JSON.stringify(v.posts).length,JSON.stringify(v).length]
}
const a=measure()
for(let i=0;i<60;i++)s.until(24)
const b=measure()
console.log(a,b)
assert(b[0]>a[0]&&b[1]>a[1])
