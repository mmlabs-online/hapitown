// Surveys, pay levels, and a chief named or removed by the GM.
const assert=require('node:assert/strict'),R=require('./rules')
const real=Date.now
let now,state
Date.now=()=>now
const at=(d,h='08:00')=>Date.parse('2026-'+d+'T'+h+':00+07:00')
try{
 now=at('07-01')
 let api=require('./live')(null,s=>state=s,'gm')
 const join=name=>{const {token}=api({a:'join', birth: '1999-03-03',name}).me;return (a='poll',b={})=>api({a,token,...b})}
 const gm=join('Gm'),people=['An','Bi','Chi','Dan'].map(join),[a,b,c,d]=people
 gm('gmLogin',{key:'gm'})
 const id=who=>who().me.id
 const appoint=n=>gm('appoint',{id:n})
 assert.throws(()=>a('appoint',{id:id(a)}),/GM/)
 assert.throws(()=>appoint(id(a)),/chỗ ở/)
 for(const who of people){
  gm('gmEdit',{id:id(who),previousCoins:who().me.coins,coins:5000})
  who('rent',{id:6,version:who().lots.find(l=>l.id===6).version,days:90,room:0})
 }
 for(const n of [0,999,undefined,'1'])assert.throws(()=>appoint(n))
 // Pay saved while nobody led becomes the new chief's budget at once.
 state.reserve=70;state.tax=500
 a('policy',{policy:{...a().me.policy,fine:R.policy.fine[2]}})
 appoint(id(a))
 assert.equal(a().chief,id(a));assert.equal(a().policy.fine,a().me.policy.fine)
 assert.deepEqual([a().tax,a().reserve],[570,0])
 assert.throws(()=>appoint(id(a)))
 // Survey: five stars per question, limited per term, one share per resident.
 const rate=(who,...stars)=>who('rateChief',{id:id(a),stars})
 assert.throws(()=>rate(a,5,5,5));assert.throws(()=>b('rateChief',{id:id(c),stars:[5,5,5]}))
 for(const stars of [[5,5],[5,5,6],[0,1,1],[5,5,'5'],[1.5,1,1],[5,5,5,5]])assert.throws(()=>rate(b,...stars))
 assert.throws(()=>b('rateChief',{id:id(a),value:1}))
 for(let i=0;i<3;i++)rate(b,5,5,5)
 assert.throws(()=>rate(b,5,5,5),/hết lượt/)
 let o=a().opinion
 assert.deepEqual([o.raters,o.percent,o.stars,o.tier,o.pay],[1,null,null,1,100])
 rate(c,3,4,5)
 rate(d,1,1,1)
 o=a().opinion
 // (5+4+1)/3 = 3.33 stars, although Bi answered three times.
 assert.deepEqual([o.raters,o.percent,o.tier],[3,66.7,1])
 assert.deepEqual(o.stars,[3,3.3,3.7])
 assert(!JSON.stringify(a().roster).includes('reviews'))
 assert.equal(a().roster.find(u=>u.id===id(a)).score.approval,Math.round(1+.5-1)) // 0.5 rounds up
 rate(d,5,5,5);rate(d,5,5,5)
 assert.deepEqual([a().opinion.percent,a().opinion.tier,a().opinion.pay],[84.4,2,200])
 // Levels are set by the GM and must rise.
 const set=cfg=>gm('config',{cfg:{...gm().cfg,...cfg}})
 assert.throws(()=>set({chiefMark1:80}),/tăng dần/)
 set({chiefMark3:80,chiefPay3:310,chiefReviews:4})
 assert.deepEqual([a().opinion.tier,a().opinion.pay],[3,310])
 rate(b,5,5,5)
 // Replaced after 10 of 31 days: paid for those days, and the survey starts again.
 now=at('07-11')
 let coins=a().me.coins,tax=gm().tax
 appoint(id(b))
 assert.equal(a().me.coins,coins+100);assert.equal(gm().tax,tax-100)
 assert.equal(a().opinion.raters,0);assert.deepEqual(b().me.reviews,[])
 assert.throws(()=>a('townSlogan',{text:'x'}),/đương nhiệm/)
 // Month end: 21 of 31 days at the ordinary level.
 coins=b().me.coins
 state.tax=1000
 for(const l of state.lots)state.policy={...state.policy,...(l.kind!=='hotel'&&{[l.kind]:0})}
 now=at('07-26');gm()
 for(const who of people)who('vote',{id:state.election.candidates[0].id})
 const elected=state.election.candidates[0].id
 now=at('08-01','00:01');gm()
 assert.deepEqual([state.history[0].salary,state.history[0].tier,state.history[0].percent],[Math.floor(100*21/31),1,null])
 assert.equal(state.history[0].fund,1000-67)
 assert.equal(state.chief,elected);assert.equal(state.chiefFrom,state.date)
 // An empty budget pays what it has. Removing the chief leaves the committee in charge.
 state.tax=5
 now=at('08-20');gm()
 state.tax=5
 coins=state.users.find(u=>u.id===elected).coins
 appoint(0)
 assert.equal(state.users.find(u=>u.id===elected).coins,coins+5)
 assert.deepEqual([gm().chief,gm().tax,gm().opinion],[0,0,null])
 assert.throws(()=>appoint(0));assert.throws(()=>rate(b,5,5,5))
 // Older saves: likes are dropped, everything else loads.
 const old=JSON.parse(JSON.stringify(state));delete old.chiefFrom;old.chief=id(a)
 for(const u of old.users){delete u.reviews;u.rating=1}
 old.cfg.chiefRate=25
 api=require('./live')(old,()=>{},'gm')
 assert.equal(b().opinion.raters,0);rate(b,4,4,4);assert.equal(b().me.reviews.length,1)
 console.log('Surveys, pay levels, appointing, handover and old saves OK')
}finally{Date.now=real}
