// First steps for new residents and the second lottery prize.
const assert=require('node:assert/strict'),R=require('./rules'),{yardGames,tasks,yardObjects}=require('./square')
const real=Date.now
let now=Date.parse('2026-07-01T08:00:00+07:00'),db
Date.now=()=>now
try{
 const save=v=>db=JSON.parse(JSON.stringify(v))
 let api=require('./live')(null,save,'gm')
 const join=name=>{const {token}=api({a:'join', birth: '1999-03-03',name}).me;return (a='poll',b={})=>api({a,token,...b})}
 const gm=join('Gm'),a=join('An')
 gm('gmLogin',{key:'gm'})
 assert.deepEqual(a().me.welcome,{met:[],done:[]})
 const start=a().me.coins
 // Greeting works before having a home; the same neighbour counts once and must exist.
 a('move',{area:9,x:240,y:196})
 assert.throws(()=>a('meet',{role:'nobody'}));assert.throws(()=>a('meet',{role:'constructor'}));assert.throws(()=>a('meet',{}))
 a('meet',{role:'shop'});a('meet',{role:'shop'});a('meet',{role:'mail'})
 assert.equal(a().me.coins,start)
 api=require('./live')(db,save,'gm')
 assert.deepEqual(a().me.welcome.met,['shop','mail'],'progress survives a restart')
 a('meet',{role:'homes'})
 assert.equal(a().me.coins,start+10)
 a('meet',{role:'police'})
 assert.equal(a().me.coins,start+10)
 const rent=a('rent',{id:6,version:a().lots.find(l=>l.id===6).version,days:1,room:0})
 assert.match(rent.feedback,/Chào phố/)
 let coins=a().me.coins
 a('work');now+=31000;a('work')
 assert.equal(a().me.coins,coins+3+10)
 a('work');now+=31000;a('work')
 assert.equal(a().me.coins,coins+6+10)
 const place=yardObjects.find(o=>o.id===tasks.catch[0])
 const play=()=>{
  a('move',{area:9,x:place.atX,y:place.atY})
  const {job}=a('beginTask',{task:'catch'});now+=tasks.catch[2]
  return a('finishTask',{job:job.id,moves:job.drops.map(d=>[yardGames.land(d)-50,d.kind==='worm'?(d.lane+1)%5:d.lane])})
 }
 coins=a().me.coins
 const last=play()
 assert.match(last.feedback,/Đã xong cả 4 bước/)
 assert.equal(a().me.coins,coins+2+10)
 play()
 assert.equal(a().me.coins,coins+4+10)
 assert.deepEqual([...a().me.welcome.done].sort(),Object.keys(R.welcomeSteps).sort())
 // Residents from an older save and test residents get nothing.
 const old=JSON.parse(JSON.stringify(db));for(const u of old.users)delete u.welcome
 api=require('./live')(old,save,'gm')
 coins=a().me.coins;a('work');now+=31000;a('work')
 assert.equal(a().me.coins,coins+3)

 // Lottery: every kind of result must add up exactly.
 const b=join('Bi'),c=join('Chi')
 gm('gmLogin',{key:'gm'})
 for(const who of [c,b])gm('gmEdit',{id:who().me.id,previousCoins:who().me.coins,coins:100000})
 c('rent',{id:6,version:c().lots.find(l=>l.id===6).version,days:60,room:0})
 b('rent',{id:6,version:b().lots.find(l=>l.id===6).version,days:60,room:0})
 gm('config',{cfg:gm().cfg})
 const base=JSON.stringify(db),morning=now
 let small=0,big=0,none=0,capped=0
 for(let i=0;i<120;i++){
  // Every round starts from the same morning, away from the month-end election.
  now=morning;const fresh=JSON.parse(base);fresh.cfg.lottoSmall=i%4===3?10000:i%4===2?0:10
  api=require('./live')(fresh,save,'gm')
  const pick=()=>[1,2,3].map(()=>1+Math.floor(Math.random()*9)).join('')
  const mine=[...new Set(Array.from({length:i%2?5:260},pick))]
  for(const number of mine)c('lotto',{number,price:2,count:1})
  b('lotto',{number:mine[0],price:2,count:3})
  const all=[...mine,mine[0],mine[0],mine[0]],wealth=c().me.coins+b().me.coins
  now=Date.parse(new Date(now+7*3600000).toISOString().slice(0,10)+'T17:00:01+07:00')
  b();const r=db.results[0]
  const match=n=>[0,1,2].filter(j=>n[j]===r.number[j]).length
  const near=all.filter(n=>match(n)===2).length,hit=all.filter(n=>match(n)===3).length
  assert.equal(r.count,hit);assert.equal(r.near,r.nearEach?near:0)
  assert(r.near*r.nearEach<=r.total/2)
  assert.equal(r.total,r.near*r.nearEach+r.count*r.each+db.carry,'no tem lost or made')
  assert.equal(c().me.coins+b().me.coins-wealth,r.near*r.nearEach+r.count*r.each,'winners were paid')
  if(!db.cfg.lottoSmall){assert.equal(r.nearEach,0);continue}
  if(near){small++;if(r.nearEach<db.cfg.lottoSmall)capped++}
  if(hit)big++
  if(!near&&!hit)none++
 }
 assert(small&&big&&none&&capped,JSON.stringify({small,big,none,capped}))
 console.log('Welcome steps, second lottery prize and exact pot OK')
}finally{Date.now=real}
