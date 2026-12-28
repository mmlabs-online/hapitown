const assert = require('node:assert/strict')
const R = require('./rules')
const create = require('./live')
const original = Date.now
let now = Date.parse('2026-07-03T12:00:00+07:00')
let state, api
function restart(){
  api=create(state && JSON.parse(JSON.stringify(state)), w=>state=w, 'test')
}
function join(name,skin=0){
 const {token}=api({a:'join', birth: '1999-03-03',name,skin}).me
 state?.users.forEach(u=>{u.base[4]=0})
 return (a='poll',data={})=>api({a,token,...data})
}
function rent(play){
 play('rent',{id:6,room:0,days:3,version:play().lots.find(l=>l.id===6).version})
}
try{
 Date.now=()=>now
 restart()
 const gm=join('GM')
 gm('gmLogin',{key:'test'})
 const configure=changes=>gm('config',{cfg:{...gm().cfg,...changes}})
 assert.throws(()=>configure({spawnT1:0}),/100%/)
 assert.throws(()=>configure({wildGrade2:0}),/100%/)
 assert.throws(()=>configure({catchT1:101}))
 assert.equal(gm().cfg.zooLimit,2)
 configure({start:500,welcome:0,parkSeconds:20,spawnT1:0,spawnT2:0,spawnT3:0,spawnT4:100,catchT4:0,
 wildGrade0:0,wildGrade1:0,wildGrade2:0,wildGrade3:0,wildGrade4:0,wildGrade5:100})
 assert.throws(()=>join('Sai',R.skins.length))
 const a=join('Mai',16),b=join('Lan')
 rent(a);rent(b)
 assert.equal(b().online.find(v=>v.id===a().me.id).skin,16)
 const me=a().me
 // Looks are changed at the make-up artist's, not on paper.
 assert.throws(()=>a('profile',{skin:1,name:me.name,age:me.age,fee:0}))
 assert.equal(a().me.skin,16)
 const ropes=play=>play().me.items.filter(o=>o.k==='lasso').length
 const zoo=play=>play('move',{area:9,...R.zoo})
 const park=play=>play('move',{area:19,x:400,y:250}).park
 const near=(play,target)=>{
  const [x,y]=R.parkSpots[target.spot]
  play('move',{area:19,x,y})
 }
 const first=park(a)
 assert.equal(first.animals.length,4)
 assert.deepEqual(park(b),first)
 assert(first.animals.every(o=>R.tierOf(o.k)===4&&o.grade===5))
 const target=first.animals[0],id=target.id
 assert.throws(()=>a('buy',{key:target.k,price:0}))
 assert.throws(()=>a('capture',{id,odds:0}),/đến gần/)
 near(a,target);near(b,target)
 assert.throws(()=>a('capture',{id,odds:0}),/dây thừng/)
 for(const play of [a,b,a]) play('buy',{key:'lasso',price:3})
 assert.throws(()=>a('capture',{id,odds:100}),/Tỉ lệ/)
 assert.equal(ropes(a),2)
 a('capture',{id,odds:0})
 assert.equal(ropes(a),1)
 assert.equal(a().park.animals.length,4)
 configure({catchT4:100})
 const caught=a('capture',{id,odds:100}).me.items.find(o=>o.k===target.k)
 assert.equal(ropes(a),0)
 assert(caught.pet.stats.every(n=>n>=49))
 assert.equal(new Set(caught.pet.buffs).size,5)
 assert.throws(()=>b('capture',{id,odds:100}),/rời đi/)
 assert.equal(ropes(b),1)
 const next=b().park.animals[0]
 near(b,next)
 now+=20000
 assert.throws(()=>b('capture',{id:next.id,odds:100}),/rời đi/)
 assert.equal(ropes(b),1)
 assert.equal(b().park.animals.length,4)
 gm('gmEdit',{id:me.id,key:'fox',grade:1,count:1})
 const fox=a().me.items.find(o=>o.k==='fox')
 a('equip',{id:fox.id})
 assert.equal(R.catchOdds('wolf',a().me.pet,a().cfg),40)
 assert.equal(R.catchOdds('wolf',a().me.pet,a().cfg,60),52)
 const board=(o,price=2)=>a('zooBoard',{id:o.id,minutes:16,price})
 assert.throws(()=>board(caught),/Sở thú/)
 zoo(a);zoo(b)
 assert.throws(()=>board(fox),/đang nghỉ/)
 assert.throws(()=>board(caught,1),/Phí/)
 a('equip',{id:fox.id})
 a('buy',{key:'cat',price:R.goods.cat[2]})
 const cat=a().me.items.find(o=>o.k==='cat')
 const start=a().me.coins,tax=a().tax
 const e=board(caught).zoo[0]
 board(fox)
 assert.equal(a().me.coins,start-4)
 assert.equal(a().tax,tax+4)
 assert.equal(a().me.usage[3],3)
 assert(!a().me.items.some(o=>o.id===caught.id))
 assert.throws(()=>board(cat),/giới hạn/)
 assert.throws(()=>a('equip',{id:caught.id}))
 assert.throws(()=>a('zooDonate',{id:e.id,amount:7}))
 assert.throws(()=>b('zooDonate',{id:e.id,amount:-1}))
 assert.throws(()=>b('zooDonate',{id:e.id,amount:10000}))
 configure({petLimit:3,zooLimit:1})
 assert.throws(()=>a('buy',{key:'cat',price:R.goods.cat[2]}),/Túi/)
 const donor=b().me.coins
 b('zooDonate',{id:'zoo',amount:9})
 b('zooDonate',{id:e.id,amount:7})
 assert.equal(b().me.coins,donor-16)
 assert.equal(a().me.coins,start+3)
 assert.equal(a().tax,tax+13)
 restart()
 assert.equal(a().zoo[0].tips,7)
 assert.equal(a().me.skin,16)
 now=e.end
 assert.throws(()=>b('zooDonate',{id:e.id,amount:5}))
 assert.equal(a().zoo.length,0)
 assert.deepEqual(a().me.items.find(o=>o.id===caught.id),caught)
 assert.equal(a().me.items.filter(o=>o.pet).length,3)
 restart()
 assert.equal(a().me.items.filter(o=>o.pet).length,3)
 console.log('Wildlife, skins, capture, zoo billing, donations and expiry OK')
}finally{Date.now=original}
