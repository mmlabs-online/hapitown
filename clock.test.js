// Town calendar speed, daily limits, month-end order, empty elections and the reserve fund.
const assert=require('node:assert/strict'),sky=require('./sky'),R=require('./rules'),{yardGames,tasks,yardObjects}=require('./square')
const MIN=60000,HOUR=60*MIN,DAY=24*HOUR
const real=Date.now
let now
const at=(day,time='08:00')=>Date.parse('2026-'+day+'T'+time+':00+07:00')
function town(start,names=['A','B']){
 now=start;Date.now=()=>now
 let db
 const save=v=>db=JSON.parse(JSON.stringify(v))
 let api=require('./live')(null,save,'gm')
 const people=names.map(name=>{const {token}=api({a:'join', birth: '1999-03-03',name}).me;return (a='poll',b={})=>api({a,token,...b})})
 const [gm]=people
 gm('gmLogin',{key:'gm'})
 for(const who of people)gm('gmEdit',{id:who().me.id,previousCoins:who().me.coins,coins:3000})
 const rent=(who,days=40)=>who('rent',{id:6,version:who().lots.find(l=>l.id===6).version,days,room:0})
 return {gm,people,rent,get db(){return db},settle:()=>api.settle(),config:c=>gm('config',{cfg:{...gm().cfg,...c}}),
  restart(){api=require('./live')(db,save,'gm');gm('gmLogin',{key:'gm'})}}
}
const today=t=>{const d=sky.parts(sky.toGame(t.gm().clock,now));return d.month+'/'+d.day}
try{
 // Seasons and daylight.
 assert.deepEqual([1,2,5,8,11,12].map(sky.seasonOf),['winter','spring','summer','autumn','winter','winter'])
 for(const m of [1,6,12])assert(sky.darkness(12,m)===0&&sky.darkness(0,m)===1)
 assert(sky.darkness(18.3,6)<sky.darkness(18.3,12))
 for(let h=0;h<24;h+=.25)assert(sky.darkness(h,4)>=0&&sky.darkness(h,4)<=1)

 // One minute a day: rent and the calendar speed up, chores do not.
 let t=town(at('07-01'))
 const [a,b]=t.people
 t.rent(a,3);t.rent(b)
 assert.throws(()=>t.config({dayMinutes:0}))
 t.config({dayMinutes:1})
 assert.equal(today(t),'7/1')
 a('work')
 now+=MIN/2
 assert(a('work').feedback.includes('Đã nhận'),'chores still take 30 real seconds')
 now+=MIN/2;t.settle()
 assert.equal(today(t),'7/2')
 now+=3*MIN;t.settle()
 assert.equal(today(t),'7/5')
 assert.equal(a().level,'shelter')
 assert.equal(b().level,'resident')
 assert.equal(t.db.results.length,4)
 // The fast calendar waits while the server is off, then keeps its date at normal speed.
 now+=5*HOUR;t.restart()
 assert.equal(today(t),'7/5')
 t.config({dayMinutes:1440})
 assert.equal(today(t),'7/5')
 now+=DAY;t.settle()
 assert.equal(today(t),'7/6')
 now+=2*DAY;t.restart()
 assert.equal(today(t),'7/8')
 // A year passes without trouble.
 t.config({dayMinutes:1})
 for(let i=0;i<370;i++){now+=MIN;t.settle()}
 assert.equal(sky.parts(sky.toGame(t.gm().clock,now)).year,2027)

 // A sale that ends after midnight belongs to the new month, even if the server slept through it.
 for(const restart of [false,true]){
  t=town(at('07-31','23:50'))
  const [x,y]=t.people
  t.rent(x);t.rent(y)
  const cake=x('buy',{key:'cake',price:R.goods.cake[2]}).me.items.find(o=>o.k==='cake')
  const sale=x('sell',{id:cake.id,minutes:30,price:100}).listings.find(l=>l.o?.id===cake.id)
  y('trade',{id:sale.id,action:'bid',price:100})
  if(!restart){now=at('08-01','00:00');t.settle()}
  now=at('08-01','00:25')
  if(restart)t.restart()
  t.settle();t.gm()
  assert.deepEqual([t.db.history[0].income,t.db.tax,t.db.users[0].month.revenue],[2,3,100],'restart '+restart)
 }

 // Nobody votes: the committee stays. The saved salary waits for the next elected chief.
 t=town(at('07-25'))
 t.people.forEach(p=>t.rent(p,90))
 t.gm('donate',{amount:500,budget:true})
 for(const d of ['07-26','07-31']){now=at(d,'17:30');t.settle()}
 assert(t.db.election.void&&!t.db.election.winner)
 now=at('08-01','01:00');t.settle()
 assert.equal(t.db.chief,0)
 assert.equal(t.db.reserve,100)
 now=at('08-26');t.settle()
 const id=t.db.election.candidates[0].id
 t.people.forEach(p=>p('vote',{id}))
 now=at('08-31','17:30');t.settle()
 now=at('09-01','01:00');t.settle();t.gm()
 assert.equal(t.db.chief,id)
 assert.equal(t.db.reserve,0)
 assert.equal(t.db.tax,100)
 assert.equal(t.gm().budget.opening,100)
 now=at('10-01','01:00');t.settle();t.gm()
 assert.equal(t.db.history[0].income,0,'the reserve is not new income')

 // Daily limits during an autumn morning at the well.
 t=town(at('08-01'))
 const [p]=t.people
 t.rent(p)
 t.config({workTurns:2,wellTurns:1,searchTurns:1})
 for(let i=0;i<2;i++){p('work');now+=MIN;p('work')}
 assert.throws(()=>p('work'),/đủ lượt/)
 p('move',{area:9,x:800,y:504});p('well',{at:now});now+=4000
 assert.equal(p().turns.well,0)
 const coins=p().me.coins
 assert.throws(()=>p('well',{at:now}),/hết lượt/)
 assert.equal(p().me.coins,coins)
 const bin=yardObjects.find(o=>o.id==='bin')
 const sort=()=>{
  p('move',{area:9,x:bin.atX,y:bin.atY})
  const {job}=p('beginTask',{task:'search'})
  now+=tasks.search[2]
  return p('finishTask',{job:job.id,answers:job.pieces.map(k=>yardGames.rubbish[k][1])})
 }
 assert(sort().job.item)
 const again=sort()
 assert(!again.job.item&&/đủ quà/.test(again.feedback))
 now+=DAY
 assert.deepEqual([p().turns.work,p().turns.well,p().turns.search],[2,1,1])
 t.config({inviteCount:4})
 assert.throws(()=>t.config({inviteCount:0}))
 console.log('Calendar speed, seasons, daily limits, month end and empty elections OK')
}finally{Date.now=real}
