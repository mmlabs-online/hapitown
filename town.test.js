// The town's name, banner, bought effects and selling town property.
const assert=require('node:assert/strict'),R=require('./rules')
const real=Date.now
let now=Date.parse('2026-07-05T08:00:00+07:00'),db
Date.now=()=>now
try{
 const save=v=>db=JSON.parse(JSON.stringify(v))
 let state=null
 let api=require('./live')(null,s=>{state=s;save(s)},'gm')
 const join=name=>{const {token}=api({a:'join', birth: '1999-03-03',name}).me;return (a='poll',b={})=>api({a,token,...b})}
 const gm=join('Gm'),a=join('An'),b=join('Bi')
 const home=who=>who('rent',{id:6,version:who().lots.find(l=>l.id===6).version,days:4,room:0})
 for(const who of [a,b])home(who)
 // Only the GM names the town.
 assert.equal(R.townTitle(a().town),'Khu phố 2K')
 assert.throws(()=>a('townName',{name:'Của tôi'}),/GM/)
 gm('gmLogin',{key:'gm'})
 for(const name of ['','   ','khu phố','x'.repeat(17),5,undefined])assert.throws(()=>gm('townName',{name}))
 gm('townName',{name:'  Khu Phố   Hoa  Sữa '})
 assert.equal(R.townTitle(b().town),'Khu phố Hoa Sữa')
 assert(b().chat.some(m=>/Hoa Sữa/.test(m.msg)))
 assert.throws(()=>api({token:'none'}),e=>e.message==='join'&&e.town==='Khu phố Hoa Sữa')

 // Only the sitting chief changes the banner and spends the budget.
 for(const who of [b,a])assert.throws(()=>who('townSlogan',{text:'Vui'}),/đương nhiệm/)
 state.chief=a().me.id
 const at=who=>who('move',{area:9,x:R.contractor.x+45,y:R.contractor.y+8})
 a('townSlogan',{text:' tương thân   tương ái '})
 assert.equal(b().town.slogan,'tương thân tương ái')
 for(const text of ['x'.repeat(41),null,undefined,'tương thân tương ái'])assert.throws(()=>a('townSlogan',{text}))
 const price=k=>R.flairPrice(k,null,a().cfg),coins=a().me.coins
 const buy=(who,target,key,p=price(key))=>who('townFlairBuy',{target,key,price:p})
 at(a);at(b)
 assert.throws(()=>buy(a,'name','gold'),/không đủ/)
 state.tax=1000
 assert.throws(()=>buy(b,'name','gold'),/đương nhiệm/)
 a('move',{area:9,x:300,y:400});assert.throws(()=>buy(a,'name','gold'),/kiến trúc sư/i);at(a)
 for(const [target,key,p] of [['title','gold'],['name','constructor',1],['__proto__','gold'],['name','gold',1]])assert.throws(()=>buy(a,target,key,p))
 buy(a,'name','gold');buy(a,'name','glow');buy(a,'slogan','wave')
 let tax=1000-price('gold')-price('glow')-price('wave')
 assert.equal(a().tax,tax);assert.equal(a().me.coins,coins)
 assert.throws(()=>buy(a,'name','gold'),/đã có/)
 assert.deepEqual(b().town.name_look,['gold','glow']);assert.deepEqual(b().town.slogan_look,['wave'])
 assert.throws(()=>a('townFlairSet',{target:'slogan',key:'gold',on:true}))

 // A new chief inherits everything, also after a restart.
 api=require('./live')(db,s=>{state=s;save(s)},'gm')
 db.chief=b().me.id
 assert.deepEqual(b().town.owned,{name:['gold','glow'],slogan:['wave']})
 assert.equal(b().town.slogan,'tương thân tương ái')
 assert.throws(()=>a('townFlairSet',{target:'name',key:'gold',on:false}))
 // Selling: switched off first, right price, money to the budget.
 const sell=(key,p=R.townResale(price(key),b().cfg))=>b('townFlairSell',{target:'name',key,price:p})
 const pocket=b().me.coins
 assert.throws(()=>sell('gold'),/tắt/)
 b('townFlairSet',{target:'name',key:'gold',on:false})
 assert.throws(()=>sell('gold',999),/Giá/)
 sell('gold');tax+=48
 assert.equal(R.townResale(120,R.defaults),48)
 assert.equal(b().tax,tax);assert.equal(b().me.coins,pocket)
 assert.deepEqual(b().town.owned.name,['glow']);assert.throws(()=>sell('gold'))
 // Outdoor items follow the same rule and must be put away first.
 b('supplyBuy',{key:'bench',price:40});tax-=40
 const id=b().outdoors[0].id,offer=R.townResale(40,b().cfg)
 b('arrange',{outside:true,items:[[id,60,32,0]]})
 assert.throws(()=>b('townSell',{id,price:offer}),/cất/)
 b('arrange',{outside:true,items:[]})
 assert.throws(()=>a('townSell',{id,price:offer}));assert.throws(()=>b('townSell',{id,price:offer+1}))
 b('townSell',{id,price:offer});tax+=offer
 assert.throws(()=>b('townSell',{id,price:offer}))
 assert.equal(b().tax,tax);assert.equal(b().budget.resold,48+offer);assert.deepEqual(b().outdoors,[])
 assert.equal(b().budget.entries[0].amount,offer)
 // Several of a kind go at once, the one on the square stays.
 b('supplyBuy',{key:'bench',price:40,count:4});tax-=160
 const pile=b().outdoors.map(o=>o.id);b('arrange',{outside:true,items:[[pile[0],60,32,0]]})
 for(const count of [0,4,-1,1.5])assert.throws(()=>b('townSell',{id:pile[1],count,price:offer}))
 b('townSell',{id:pile[1],count:3,price:offer});tax+=offer*3
 assert.equal(b().tax,tax);assert.deepEqual(b().outdoors.map(o=>o.id),[pile[0]])
 // The GM can take a bad banner down.
 gm('gmLogin',{key:'gm'})
 gm('townName',{name:'Hoa Sữa',slogan:''});assert.equal(b().town.slogan,'');assert.equal(R.townTitle(b().town),'Khu phố Hoa Sữa')

 gm('townName',{name:'Hoa Sữa',slogan:' Sạch  đẹp '});assert.equal(b().town.slogan,'Sạch đẹp')
 gm('townName',{name:'Hoa Sữa'});assert.equal(b().town.slogan,'Sạch đẹp')
 assert.throws(()=>gm('townName',{name:'Hoa Sữa',slogan:'x'.repeat(41)}))

 // Month end: fixed pay, and effects stay.
 const before=b().me.coins
 now=Date.parse('2026-08-01T00:00:05+07:00')
 const last=a().history?.[0]||db.history[0]
 assert.equal(last.salary,R.defaults.chiefPay1)
 assert(b().me.coins>=before)
 assert.deepEqual(b().town.owned,{name:['glow'],slogan:['wave']})
 assert.equal(db.budget.resold,0)
 // Saves from before this feature start with the old name.
 const old=JSON.parse(JSON.stringify(db));delete old.town
 api=require('./live')(old,save,'gm')
 assert.equal(R.townTitle(a().town),'Khu phố 2K')
 console.log('Town name, banner, effects, succession and resale OK')
}finally{Date.now=real}
