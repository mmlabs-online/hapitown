// The five super-rare items: powers while worn, titles, the full set and daily limits.
const assert=require('node:assert/strict'),R=require('./rules'),{milestones}=require('./achievements'),{yardGames,tasks,yardObjects}=require('./square')
R.defaults.welcome=0 // covered in welcome.test.js
const real=Date.now
let now=Date.parse('2026-07-01T08:00:00+07:00'),db
Date.now=()=>now
try{
 assert.equal(R.relics.length,5)
 assert.equal(new Set(R.relics.map(k=>R.goods[k][4])).size,5,'all five can be worn together')
 assert.equal(new Set(R.relics.map(k=>R.goods[k][5])).size,5,'one for each stat')
 for(const k of R.relics){const [key,,text]=R.relicPowers[k];assert(R.config[key]&&R.relicTitles[k]&&text(2)&&R.depotQuote({k,grade:5},R.defaults))}
 const save=v=>db=JSON.parse(JSON.stringify(v))
 let api=require('./live')(null,save,'gm')
 const join=name=>{const {token}=api({a:'join', birth: '1999-03-03',name}).me;return (a='poll',b={})=>api({a,token,...b})}
 const gm=join('Gm'),a=join('An'),b=join('Bi')
 gm('gmLogin',{key:'gm'})
 for(const who of [a,b]){
  gm('gmEdit',{id:who().me.id,previousCoins:who().me.coins,coins:5000})
  who('rent',{id:6,version:who().lots.find(l=>l.id===6).version,days:60,room:0})
 }
 gm('config',{cfg:{...gm().cfg,batch:1,waves:1,quiz:2}})
 const give=(who,k)=>{
  gm('rain',{keys:[k],delay:0});const d=who().drops[0]
  who('move',{area:9,x:d.x,y:d.y});return who('pickup',{id:d.o.id}).me.items.find(o=>o.k===k)
 }
 const wear=(who,o)=>who('equip',{id:o.id,confirm:true})
 const task=(who,name,play)=>{
  const place=yardObjects.find(o=>o.id===tasks[name][0])
  who('move',{area:9,x:place.atX,y:place.atY})
  const {job}=who('beginTask',{task:name});now+=tasks[name][2]
  return who('finishTask',{job:job.id,...play(job)})
 }
 const moves=job=>({moves:job.drops.map(d=>[yardGames.land(d)-50,d.kind==='worm'?(d.lane+1)%5:d.lane])})
 const gain=(who,f)=>{const c=who().me.coins;f();return who().me.coins-c}

 // Without them.
 const plain=a()
 assert.equal(gain(a,()=>task(a,'catch',moves)),2)
 assert.equal(gain(a,()=>{a('work');now+=31000;a('work')}),3)
 const base=a().turns

 // Watch: more turns everywhere, only while worn, title when owned.
 const watch=give(a,'retroWatch')
 assert.equal(a().me.awards[R.relicTitles.retroWatch],4)
 assert.equal(a().me.awards[R.relicSetTitle],1)
 assert.deepEqual(a().turns,base)
 wear(a,watch)
 assert.equal(a().turns.dig,base.dig+3)
 assert.equal(a().petalTurns,plain.petalTurns-1+3)
 // Backpack: double stamps from games.
 wear(a,give(a,'dragonPack'))
 assert.equal(a().me.awards[R.relicSetTitle],2)
 assert.equal(gain(a,()=>task(a,'catch',moves)),4)
 while(now%2000!==1000)now++
 assert.equal(gain(a,()=>a('kick')),10)
 // Skates: double pay in half the time.
 wear(a,give(a,'windSkates'))
 assert.equal(gain(a,()=>{a('work');now+=15100;a('work')}),6)
 // Cassette: triple quiz reward.
 const quiz=answer=>b('quiz',{question:'Hỏi '+answer,answer}).quizzes[0].id
 const q1=quiz('mot')
 const once=gain(a,()=>a('solve',{id:q1,answer:'mot'}))
 const tape=give(a,'cassette');wear(a,tape)
 const q2=quiz('hai')
 const thrice=gain(a,()=>a('solve',{id:q2,answer:'hai'}))
 assert(thrice>=once*3&&thrice%3===0)
 // Phone: online stamps twice as fast.
 const phone=give(a,'flipPhone')
 const before=a().me.stats
 assert(!a().roster.find(u=>u.id===a().me.id).aura)
 const online=who=>gain(who,()=>{for(let i=0;i<5*60;i++){now+=2000;who()}})
 assert.equal(online(a),1)
 wear(a,phone)
 assert.equal(online(a),2)
 // Whole set: aura, stats and the top title.
 const me=a()
 assert(me.roster.find(u=>u.id===me.me.id).aura&&me.me.aura)
 assert(me.me.stats.every((n,i)=>n>=Math.min(before[i]+R.defaults.relicSet,100,me.me.base[i]+R.defaults.maxBonus)))
 assert.equal(me.me.awards[R.relicSetTitle],5)
 assert.equal(me.chat.filter(m=>/trọn bộ/.test(m.msg)).length+me.posts.filter(p=>/trọn bộ/.test(p.body)).length>0,true)
 assert(R.relics.every(k=>me.me.awards[R.relicTitles[k]]===4))
 // A second copy brings nothing new, titles stay after giving an item away.
 const medals=()=>a().me.items.filter(o=>o.k==='medal').length+(a().me.pending||[]).length
 const count=medals()
 wear(a,tape)
 assert(!a().roster.find(u=>u.id===a().me.id).aura)
 a('drop',{id:tape.id,place:'ground',confirm:true})
 assert.equal(medals(),count)
 assert.equal(a().me.awards[R.relicSetTitle],5)
 // Digging gives missing pieces first.
 gm('config',{cfg:{...gm().cfg,relicDig:1000,digTurns:50,digLevel:0,recovery:0}})
 const dig=()=>{
  const place=yardObjects.find(o=>o.id==='sand');b('move',{area:9,x:place.atX,y:place.atY})
  const {job}=b('beginTask',{task:'dig'})
  let cells=[...Array(25).keys()],last
  for(const cell of cells){last=b('digCell',{job:job.id,cell}).job;if(last.done)break}
  now+=tasks.dig[2];b('finishTask',{job:job.id})
 }
 for(let i=0;i<120&&(b().me.awards[R.relicSetTitle]||0)<5;i++){dig();if(i%40===39)now+=86400000}
 const found=b().me.items.concat(b().me.pending||[]).filter(o=>R.relics.includes(o.k)).map(o=>o.k)
 assert.equal(new Set(found.slice(0,5)).size,5)
 // Football and the memory fair stop paying after the daily limit.
 gm('config',{cfg:{...gm().cfg,kickTurns:1}})
 now+=20000;b('kick');now+=20000
 assert.equal(gain(b,()=>b('kick')),0)
 api=require('./live')(db,save,'gm')
 assert.equal(a().me.awards[R.relicSetTitle],5)
 assert(milestones.some(([title])=>title===R.relicSetTitle))
 console.log('Five super-rare items, powers, titles, full set and limits OK')
}finally{Date.now=real}
